"""Painel local: leitura do acervo e travas de envio, sem rede, sem mídia real e sem executar comandos do motor."""
import datetime as dt
import json
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request
from pathlib import Path
from unittest import mock

ENGINE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ENGINE / 'painel'))

import dados  # noqa: E402
import operacoes  # noqa: E402
import servidor  # noqa: E402

AGORA = dt.datetime(2026, 12, 22, 12, tzinfo=dt.timezone.utc)


def gravar(path, conteudo):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(conteudo if isinstance(conteudo, str) else json.dumps(conteudo, ensure_ascii=False), encoding='utf-8')


def episodio(root, slug, titulo, publicacao=None, entregue=True, etapas=('validate', 'deliver')):
    pasta = root / 'episodios' / slug
    manifesto = {'title': titulo, 'steps': [{'id': e} for e in etapas]}
    if publicacao:
        manifesto['youtube'] = {'publication': publicacao}
    gravar(pasta / 'episode.json', manifesto)
    gravar(pasta / 'production-state.json', {'steps': {e: {'status': 'passed'} for e in etapas} if entregue else {}})
    nome = pasta.name
    for arquivo in (nome + '.mp4', nome + '.srt', 'thumbnail.jpg', 'youtube.md'):
        gravar(pasta / arquivo, '0123456789')
    return pasta


class Base(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.engine = Path(temp.name).resolve()
        self.root = self.engine / 'canais' / 'e_se'
        gravar(self.root / 'config/canal.json', {})
        linha = '| MH-001 | E se algo? | Algo | — | PENDENTE | — | — | — | — |'
        gravar(self.root / 'MOMENTOS-HISTORICOS.md', linha + '\n')

    def por_slug(self):
        return {e['slug']: e for e in dados.carregar(self.root, AGORA)['episodios']}


class Leitura(Base):
    def test_situacoes_pelo_registro_local(self):
        def pub(quando):
            return {'video_id': 'abcdefghijk', 'requested_status': {'privacyStatus': 'private', 'publishAt': quando}}
        episodio(self.root, 'pronto', 'E se A?')
        episodio(self.root, 'futuro', 'E se B?', pub('2026-12-30T11:00:00Z'))
        episodio(self.root, 'vencido', 'E se C?', pub('2026-12-01T11:00:00Z'))
        episodio(self.root, 'fazendo', 'E se D?', entregue=False)
        episodio(self.root, 'antigo', 'E se E?', etapas=('master',))
        itens = self.por_slug()
        self.assertEqual({k: v['situacao'] for k, v in itens.items()},
                         {'pronto': 'pronto', 'futuro': 'agendado', 'vencido': 'previsto',
                          'fazendo': 'producao', 'antigo': 'legado'})

    def test_inventario_prevalece_e_titulo_parecido_so_alerta(self):
        episodio(self.root, 'exato', 'E se o gelo derretesse?')
        episodio(self.root, 'quase', 'E se a matemática previsse a antimatéria?')
        dados.salvar_inventario(self.root, {'videos': [
            {'video_id': 'aaaaaaaaaaa', 'title': 'E se o gelo derretesse?', 'privacy': 'public', 'availability': 'available'},
            {'video_id': 'bbbbbbbbbbb', 'title': 'E se a matemática previsse a antimatéria? Nobel 1933',
             'privacy': 'public', 'availability': 'available'}]})
        itens = self.por_slug()
        self.assertEqual(itens['exato']['situacao'], 'publicado')
        self.assertEqual(itens['quase']['situacao'], 'pronto')
        self.assertEqual(len(itens['quase']['parecidos']), 1)

    def test_inventario_antigo_nao_confirma_privado(self):
        episodio(self.root, 'agendado', 'E se o relógio parasse?')
        video = {'video_id': 'ccccccccccc', 'title': 'E se o relógio parasse?', 'privacy': 'private',
                 'publish_at': '2026-12-22T11:00:00Z', 'availability': 'available'}
        dados.salvar_inventario(self.root, {'fetched_at': '2026-12-21T12:00:00+00:00', 'videos': [video]})
        self.assertEqual(self.por_slug()['agendado']['situacao'], 'previsto')
        dados.salvar_inventario(self.root, {'fetched_at': '2026-12-22T11:30:00+00:00', 'videos': [video]})
        self.assertEqual(self.por_slug()['agendado']['situacao'], 'privado')

    def test_midia_so_de_episodio_descoberto(self):
        episodio(self.root, 'grupo/um', 'E se?')
        self.assertEqual(dados.arquivo_midia(self.root, 'grupo/um', 'video')[0].name, 'um.mp4')
        for slug, tipo in (('..', 'video'), ('../../config', 'capa'), ('grupo/um', 'token')):
            with self.assertRaises(ValueError):
                dados.arquivo_midia(self.root, slug, tipo)


class Envio(Base):
    def setUp(self):
        super().setUp()
        episodio(self.root, 'pronto', 'E se A?')
        falso = mock.patch.object(servidor, 'python_de', lambda *a, **k: 'python')  # sem ambiente local nos testes
        falso.start()
        self.addCleanup(falso.stop)
        self.chamadas, self.plano = [], {'slug': 'pronto', 'size': 1}

        def rodar(argv, log):
            self.chamadas.append(argv)
            if 'status' in argv:
                return 0, json.dumps({'channel': {'id': 'c', 'title': 'Canal'}}), ''
            return 0, json.dumps(self.plano), ''

        self.painel = servidor.Painel(self.engine, rodar)
        self.pedido = {'slug': 'pronto', 'modo': 'publico', 'categoria': 'Educação', 'infantil': 'no',
                       'sintetico': 'yes', 'promocao': 'no'}

    def concluir(self, ident):
        for _ in range(200):
            item = self.painel.tarefas.itens[ident]
            if item['estado'] in ('concluída', 'falhou'):
                return item
            time.sleep(0.01)
        self.fail('tarefa não terminou')

    def envios_reais(self):
        return [c for c in self.chamadas if 'upload' in c and '--dry-run' not in c]

    def planejar(self):
        return self.concluir(self.painel.acao('e_se', {'acao': 'planejar', **self.pedido}))['resultado']

    def executar(self, plano, frase):
        return self.painel.acao('e_se', {'acao': 'enviar', 'plano_id': plano['plano_id'], 'confirmacao': frase})

    def test_declaracoes_sao_obrigatorias(self):
        for chave in ('categoria', 'infantil', 'sintetico', 'promocao', 'modo'):
            with self.assertRaises(ValueError):
                self.painel.acao('e_se', {'acao': 'planejar', **self.pedido, chave: ''})
        self.assertEqual(self.chamadas, [])

    def test_so_envia_com_a_frase_exata_e_uma_vez(self):
        plano = self.planejar()
        self.assertEqual(plano['frase'], 'PUBLICAR pronto')
        with self.assertRaises(ValueError):
            self.executar(plano, 'publicar pronto')
        self.assertEqual(self.envios_reais(), [])
        self.assertEqual(self.concluir(self.executar(plano, 'PUBLICAR pronto'))['estado'], 'concluída')
        self.assertEqual(len(self.envios_reais()), 1)
        self.assertIn('--approval-note', self.envios_reais()[0])
        with self.assertRaises(ValueError):
            self.executar(plano, 'PUBLICAR pronto')

    def test_plano_alterado_nao_envia(self):
        plano = self.planejar()
        self.plano = {'slug': 'pronto', 'size': 2}
        self.assertEqual(self.concluir(self.executar(plano, 'PUBLICAR pronto'))['estado'], 'falhou')
        self.assertEqual(self.envios_reais(), [])

    def test_vinculo_feito_depois_do_plano_bloqueia_upload_duplicado(self):
        plano = self.planejar()
        linha = ('| MH-001 | E se algo? | Algo | — | PUBLICADO | episodios/pronto/episode.json | — | '
                 'https://www.youtube.com/watch?v=abcdefghijk | — |\n')
        gravar(self.root / 'MOMENTOS-HISTORICOS.md', linha)
        tarefa = self.concluir(self.executar(plano, plano['frase']))
        self.assertEqual(tarefa['estado'], 'falhou')
        self.assertIn('já tem um vídeo vinculado', tarefa['erro'])
        self.assertEqual(self.envios_reais(), [])

    def test_retomada_recupera_opcoes_e_exige_confirmacao(self):
        self.plano = {'slug': 'pronto', 'operation': 'upload', 'size': 100, 'inputs': {'original.mp4': 'hash'},
                      'body': {'snippet': {'categoryId': '27'}, 'status': {'privacyStatus': 'public',
                               'selfDeclaredMadeForKids': False, 'containsSyntheticMedia': True}}}
        registro = {'plan': {**self.plano, 'channel': {'id': 'c', 'title': 'Canal'}},
                    'phase': 'uploading', 'bytes_sent': 25, 'session': 'URL secreta'}
        with mock.patch.object(operacoes, 'envios_pendentes', return_value={'pronto': [registro]}):
            dados_painel = self.painel.dados('e_se')
            self.assertEqual(dados_painel['episodios'][0]['retomada']['bytes'], 25)
            self.assertNotIn('URL secreta', json.dumps(dados_painel))
            self.assertEqual(self.concluir(self.painel.acao('e_se', {'acao': 'planejar', **self.pedido}))['estado'], 'falhou')
            tarefa = self.painel.acao('e_se', {'acao': 'planejar_retomada', 'slug': 'pronto'})
            r = self.concluir(tarefa)['resultado']
            self.assertTrue(r['retomada'])
            self.assertEqual(r['frase'], 'PUBLICAR pronto')
            with self.assertRaises(ValueError):
                self.executar(r, 'ENVIAR pronto')
            self.assertEqual(self.envios_reais(), [])
            self.assertEqual(self.concluir(self.executar(r, r['frase']))['estado'], 'concluída')
            args = self.envios_reais()[0]
            self.assertIn('--video=original.mp4', args)
            self.assertEqual(args[args.index('--category') + 1], '27')
            self.assertNotIn('--paid-promotion', args)

    def test_vinculo_exige_simulacao_e_frase_do_id_revisado(self):
        with mock.patch.object(dados, 'carregar', return_value={'episodios': [{'slug': 'pronto', 'catalogo_id': 'MH-001'}]}), \
                mock.patch.object(operacoes, 'vinculo', return_value={'entrada': {'state': 'ready'}, 'prova': 'hash'}) as vinculo:
            pedido = {'acao': 'simular_vinculo', 'slug': 'pronto', 'referencia': 'abcdefghijk'}
            r = self.concluir(self.painel.acao('e_se', pedido))['resultado']
            pedido = {'acao': 'aplicar_vinculo', 'vinculo_id': r['vinculo_id'], 'confirmacao': 'VINCULAR MH-002'}
            with self.assertRaises(ValueError):
                self.painel.acao('e_se', pedido)
            self.assertEqual(vinculo.call_count, 1)
            pedido['confirmacao'] = r['frase']
            self.assertEqual(self.concluir(self.painel.acao('e_se', pedido))['estado'], 'concluída')
            vinculo.assert_called_with(self.root, 'MH-001', 'abcdefghijk', 'hash')

    def test_privado_nao_registra_aprovacao_publica(self):
        self.pedido['modo'] = 'privado'
        self.concluir(self.executar(self.planejar(), 'ENVIAR pronto'))
        self.assertNotIn('--approval-note', self.envios_reais()[0])

    def test_tirar_do_ar_exige_frase_propria_e_publicado_nao_reagenda(self):
        episodio(self.root, 'noar', 'E se B?', {'video_id': 'abcdefghijk', 'requested_status': {'privacyStatus': 'public'}})
        self.pedido.update(slug='noar', modo='privado', atualizar=True)
        plano = self.planejar()
        self.assertEqual((plano['frase'], plano['efeito']), ('TORNAR PRIVADO noar', 'O vídeo sai do ar.'))
        with self.assertRaises(ValueError):
            self.executar(plano, 'ENVIAR noar')
        with self.assertRaises(ValueError):
            self.painel.acao('e_se', {'acao': 'planejar', **self.pedido, 'modo': 'agendar', 'quando': '2099-01-01T08:00'})
        self.assertEqual(self.envios_reais(), [])

    def test_resposta_e_catalogo_exigem_confirmacao(self):
        for pedido in ({'acao': 'momentos_aplicar'}, {'acao': 'responder', 'draft_id': 'x', 'confirmacao': 'RESPONDER'},
                       {'acao': 'recursos', 'slug': 'pronto'}, {'acao': 'apagar'}):
            with self.assertRaises(ValueError):
                self.painel.acao('e_se', pedido)
        self.assertEqual(self.chamadas, [])


class Http(Base):
    def setUp(self):
        super().setUp()
        episodio(self.root, 'pronto', 'E se A?')
        self.servidor = servidor.criar(0, servidor.Painel(self.engine, lambda *a: self.fail('não executar')))
        threading.Thread(target=self.servidor.serve_forever, daemon=True).start()
        self.addCleanup(self.servidor.server_close)
        self.addCleanup(self.servidor.shutdown)
        self.base = f'http://127.0.0.1:{self.servidor.server_address[1]}'

    def pedir(self, caminho, **kwargs):
        try:
            with urllib.request.urlopen(urllib.request.Request(self.base + caminho, **kwargs), timeout=5) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as exc:
            return exc.code, exc.read()

    def test_segunda_instancia_na_mesma_porta_falha(self):
        with self.assertRaises(OSError):
            servidor.criar(self.servidor.server_address[1], self.servidor.RequestHandlerClass.painel)

    def test_origem_token_e_faixa_de_video(self):
        self.assertEqual(self.pedir('/api/dados?canal=e_se', headers={'Host': 'exemplo.test'})[0], 403)
        corpo = json.dumps({'canal': 'e_se', 'acao': 'atualizar'}).encode()
        self.assertEqual(self.pedir('/api/acao', data=corpo)[0], 403)
        self.assertEqual(self.pedir('/api/acao', data=corpo, headers={'X-Painel-Token': 'errado'})[0], 403)
        midia = '/midia?canal=e_se&slug=pronto&tipo=video'
        self.assertEqual(self.pedir(midia, headers={'Range': 'bytes=2-4'}), (206, b'234'))
        self.assertEqual(self.pedir('/midia?canal=e_se&slug=..&tipo=video')[0], 400)
        self.assertEqual(self.pedir('/../dados.py')[0], 404)


class Operacoes(Base):
    def test_reconexao_de_outro_canal_preserva_credencial(self):
        dados.salvar_inventario(self.root, {'channel': {'id': 'esperado'}})
        token = self.root / '.youtube' / 'token.dpapi'
        gravar(token, 'credencial anterior')
        cliente = mock.Mock(token_name='token')
        cliente.return_value.channel.return_value = {'id': 'outro', 'title': 'Canal diferente'}
        with mock.patch.dict(operacoes.CONEXOES, youtube=cliente):
            gravar(self.root / 'client_secrets.json', {})
            with self.assertRaisesRegex(ValueError, 'diferente do canal deste projeto'):
                operacoes.conexao(self.root, 'youtube', True)
        self.assertEqual(token.read_text(), 'credencial anterior')
        self.assertFalse(operacoes.estado_conexoes(self.root)['analytics']['salva'])

    def test_vinculo_grava_so_a_linha_revisada_e_bloqueia_mudanca(self):
        canal = {'id': 'canal', 'title': 'E SE...?'}
        entradas = [{'id': 'MH-001', 'state': 'ready', 'video_id': 'abcdefghijk'},
                    {'id': 'MH-002', 'state': 'ready', 'video_id': 'lmnopqrstuv'}]
        plano = {'channel': canal, 'catalog_sha256': 'hash', 'applied': []}
        with mock.patch.object(operacoes, 'Client'), mock.patch.object(operacoes, 'inventory', return_value={'channel': canal}), \
                mock.patch.object(operacoes, 'catalog_plan', side_effect=lambda *a: {**plano, 'entries': entradas[:]}), \
                mock.patch.object(operacoes, 'revalidate_public') as verificar, mock.patch.object(operacoes, 'apply_catalog') as aplicar:
            prev = operacoes.vinculo(self.root, 'MH-001', 'abcdefghijk')
            aplicar.assert_not_called()
            with self.assertRaisesRegex(ValueError, 'mudou desde a revisão'):
                operacoes.vinculo(self.root, 'MH-001', 'abcdefghijk', 'prova desatualizada')
            verificar.assert_not_called()
            operacoes.vinculo(self.root, 'MH-001', 'abcdefghijk', prev['prova'])
            self.assertEqual(verificar.call_args.args[1]['entries'], entradas[:1])
            self.assertEqual(aplicar.call_args.args[1]['entries'], entradas[:1])


if __name__ == '__main__':
    unittest.main()
