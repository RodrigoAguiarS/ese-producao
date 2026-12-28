"""Respostas a comentários do Instagram com a API simulada: sem rede, sem chave real e sem publicar nada."""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'tools'))
import instagram_api as ig  # noqa: E402
from youtube_api import UserError  # noqa: E402

CHAVE = 'IGAA' + 'x' * 60
EU = {'id': '99000001', 'user_id': '17840000000000001', 'username': 'canal.ese', 'account_type': 'Business'}
POST, OUTRO = '18000000000000001', '18000000000000002'
CHAVE_UNIFICADA = 'EAA' + 'x' * 60
NOTA = 'Usuário autorizou este texto e alvo.'


class Resposta:
    def __init__(self, dados, status=200):
        self.dados, self.status_code = dados, status

    def json(self):
        if self.dados is None:
            raise ValueError
        return self.dados


def comentario(ident, texto, nome='pessoa', **extra):
    return {'id': ident, 'text': texto, 'username': nome, 'timestamp': '2026-12-20T10:00:00+0000', **extra}


class Falso:
    """Servidor mínimo: publicações, comentários e respostas em memória."""
    RequestException = ConnectionError

    def __init__(self):
        self.chamadas, self.posts_feitos, self.post = [], [], None
        self.midias = [{'id': POST, 'caption': 'E se A?\nresto', 'permalink': 'https://www.instagram.com/reel/AbC_123/',
                        'timestamp': '2026-12-19T10:00:00+0000', 'username': 'canal.ese', 'comments_count': 4},
                       {'id': OUTRO, 'permalink': 'https://www.instagram.com/p/ZZZZZ/', 'username': 'canal.ese',
                        'comments_count': 0}]
        self.comentarios = {POST: [comentario('10001', 'Dúvida?'), comentario('10002', 'Boa'),
                                   comentario('10003', 'Meu aviso', 'canal.ese')], OUTRO: []}
        self.respostas = {'10002': [comentario('20001', 'Obrigado!', 'canal.ese')]}
        self.contas = [{'id': EU['user_id'], 'username': EU['username']}]
        self.renovacao = Resposta({'access_token': CHAVE + 'nova', 'expires_in': 5184000})

    def request(self, metodo, url, params, json, timeout, allow_redirects):
        # Cada tipo de chave só pode ir para o servidor do seu login.
        api = ig.API if params['access_token'].startswith('IGAA') else ig.API_UNIFICADA
        assert not allow_redirects
        self.chamadas.append((metodo, url, params, json))
        if url.endswith('/refresh_access_token'):
            return self.renovacao
        assert url.startswith(api)
        partes = url[len(api):].split('/')
        if metodo == 'POST':
            self.posts_feitos.append((partes, json))
            if isinstance(self.post, Exception):
                raise self.post
            if self.post:
                return self.post
            novo = comentario('30001', json['message'], 'canal.ese')
            assert partes[1] == 'replies'  # só respostas: nenhum comentário novo na publicação
            self.respostas.setdefault(partes[0], []).append(novo)
            return Resposta({'id': '30001'})
        if partes == ['me', 'assigned_instagram_accounts'] and api == ig.API_UNIFICADA:
            return Resposta({'data': self.contas})
        if partes == ['me']:
            assert api == ig.API  # no login unificado, /me não é o perfil
            return Resposta(EU)
        if partes[-1] == 'media':
            return self.pagina(self.midias, params)
        if partes[-1] == 'comments':
            return self.pagina([{**c, **({'replies': {'data': self.respostas[c['id']]}} if c['id'] in self.respostas else {})}
                                for c in self.comentarios[partes[0]]], params)
        if partes[-1] == 'replies':
            return self.pagina(self.respostas.get(partes[0], []), params)
        for post, itens in self.comentarios.items():
            for c in itens:
                if c['id'] == partes[0]:
                    return Resposta({**c, 'media': {'id': post}})
        midia = next((m for m in self.midias if m['id'] == partes[0]), None)
        return Resposta(midia) if midia else Resposta({'error': {'code': 100, 'message': 'x ' + params['access_token']}}, 400)

    @staticmethod
    def pagina(itens, params, tamanho=2):
        inicio = int(params.get('after', 0))
        fim = inicio + tamanho
        paging = {'cursors': {'after': str(fim)}, 'next': 'https://graph.instagram.com/x?access_token=segredo'} \
            if fim < len(itens) else {'cursors': {'after': str(fim)}}
        return Resposta({'data': itens[inicio:fim], 'paging': paging})


class Base(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory(prefix='ese-instagram-')
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.http = Falso()
        self.vault = mock.Mock(spec=['read', 'write'])
        self.client = ig.Client(self.vault, token=CHAVE, http=self.http)
        self.journal, self.salvos = {'drafts': {}}, []

    def salvar(self):
        self.salvos.append(json.loads(json.dumps(self.journal)))

    def rascunho(self, comentario_id='10001', texto='Resposta.'):
        return ig.preparar(self.client, POST, comentario_id, texto, self.journal)

    def publicar(self, rascunho, nota=NOTA):
        return ig.publicar(self.client, rascunho, self.journal, self.salvar, nota)


class Consulta(Base):
    def test_lista_so_o_que_falta_responder_em_todas_as_paginas(self):
        r = ig.listar(self.client, limite=0, sem_resposta=True)
        self.assertEqual([c['comment_id'] for c in r['comments']], ['10001'])
        self.assertEqual((r['scanned'], r['partial'], r['warnings'], len(r['posts'])), (3, False, [], 2))
        self.assertEqual(r['comments'][0]['published_at'], '2026-12-20T10:00:00+00:00')
        self.assertEqual(r['comments'][0]['media_title'], 'E se A?')
        self.assertNotIn(CHAVE, json.dumps(r))
        estados = {c['comment_id']: c['reply_state'] for c in ig.listar(self.client, limite=0)['comments']}
        self.assertEqual(estados, {'10001': 'unanswered', '10002': 'answered', '10003': 'own-comment'})

    def test_respostas_alem_da_primeira_pagina_e_autoria_ausente(self):
        self.http.respostas['10001'] = [comentario('21', 'a'), comentario('22', 'b'), comentario('23', 'c', 'canal.ese')]
        itens = [{**self.http.comentarios[POST][0], 'replies': {'data': [], 'paging': {'next': 'https://x'}}}]
        with mock.patch.object(Falso, 'pagina', wraps=Falso.pagina) as pagina:
            pagina.side_effect = lambda dados, params: Resposta({'data': itens}) if 'replies{' in params['fields'] \
                else mock.DEFAULT
            r = ig.listar(self.client, POST)
        self.assertEqual(r['comments'][0]['account_reply_ids'], ['23'])
        self.assertEqual(ig.situacao([{'id': '1', 'text': 'sem autor'}], EU | {'app_id': '99000001'})[0], 'unknown')

    def test_limite_avisa_consulta_parcial_e_faltas_sao_informadas(self):
        self.assertTrue(ig.listar(self.client, limite=1)['partial'])
        self.http.comentarios[POST] = []
        r = ig.listar(self.client, limite=0, sem_resposta=True)
        self.assertEqual((r['not_delivered'], r['partial']), (4, False))
        self.assertIn('app está publicado', r['warnings'][0])

    def test_paginacao_repetida_nao_vira_lista_completa(self):
        presa = Resposta({'data': [], 'paging': {'next': 'x', 'cursors': {'after': 'igual'}}})
        with mock.patch.object(self.http, 'request', side_effect=[Resposta(EU), presa, presa]):
            with self.assertRaisesRegex(UserError, 'incompleta'):
                ig.listar(self.client)

    def test_alvo_por_url_ou_id_so_do_proprio_perfil(self):
        for alvo in (POST, 'https://www.instagram.com/reel/AbC_123/?igsh=x', 'https://www.instagram.com/canal.ese/p/AbC_123/'):
            self.assertEqual(ig.publicacao(self.client, alvo)['media_id'], POST)
        self.http.midias[0]['username'] = 'outra.conta'
        for alvo in (POST, 'https://www.instagram.com/p/naotem/', 'https://golpe.example/p/AbC_123/', 'http://instagram.com/p/AbC_123/'):
            with self.subTest(alvo), self.assertRaises(UserError):
                ig.publicacao(self.client, alvo)

    def test_erros_nunca_mostram_a_chave(self):
        with self.assertRaises(UserError) as erro:
            self.client.get('123456')
        self.assertNotIn(CHAVE, str(erro.exception))
        self.assertIn('[chave]', str(erro.exception))
        with mock.patch.object(self.http, 'request', side_effect=ConnectionError('https://x?access_token=' + CHAVE)):
            with self.assertRaises(UserError) as erro:
                self.client.get('me')
        self.assertNotIn(CHAVE, str(erro.exception))
        self.assertIsNone(erro.exception.__cause__)


class Publicacao(Base):
    def test_responde_uma_vez_registrando_antes_do_envio(self):
        r = self.rascunho()
        self.assertEqual((r['state'], self.http.posts_feitos), ('draft', []))
        self.assertEqual(self.publicar(r)['state'], 'published')
        self.assertEqual(self.http.posts_feitos, [(['10001', 'replies'], {'message': 'Resposta.'})])
        self.assertEqual([next(iter(s['drafts'].values()))['state'] for s in self.salvos], ['sending', 'published'])
        self.publicar(r)
        self.assertEqual(len(self.http.posts_feitos), 1)

    def test_sem_autorizacao_nada_sai(self):
        r = self.rascunho()
        for nota in (None, 'curta'):
            with mock.patch.object(sys, 'stdin', io.StringIO()), self.assertRaises(UserError):
                self.publicar(r, nota)
        r['plan']['text'] = 'Trocado depois da revisão'
        with self.assertRaisesRegex(UserError, 'alterado'):
            self.publicar(r)
        self.assertEqual(self.http.posts_feitos, [])

    def test_envio_incerto_bloqueia_repeticao_e_reconcilia(self):
        r = self.rascunho()
        self.http.post = ConnectionError('queda')
        with self.assertRaisesRegex(UserError, 'incerto'):
            self.publicar(r)
        self.assertEqual(r['state'], 'sending')
        self.http.post = None
        for outro in (r, self.rascunho(texto='Outra resposta')):
            with self.assertRaisesRegex(UserError, 'nenhum envio repetido'):
                self.publicar(outro)
        self.http.respostas['10001'] = [comentario('30009', 'Resposta.', 'canal.ese')]
        self.assertEqual(self.publicar(r)['published_id'], '30009')
        self.assertEqual(len(self.http.posts_feitos), 1)

    def test_recusa_definitiva_permite_nova_tentativa_e_500_nao(self):
        r = self.rascunho()
        self.http.post = Resposta({'error': {'code': 10}}, 400)
        with self.assertRaisesRegex(UserError, 'permissão'):
            self.publicar(r)
        self.assertEqual(r['state'], 'failed')
        self.http.post = Resposta(None, 500)
        with self.assertRaises(UserError):
            self.publicar(r)
        self.assertEqual(r['state'], 'sending')

    def test_mudancas_no_alvo_bloqueiam(self):
        r = self.rascunho()
        self.http.comentarios[POST][0]['text'] = 'Editado'
        with self.assertRaisesRegex(UserError, 'mudou'):
            self.publicar(r)
        self.client.conta = {**self.client.perfil(), 'id': '17840000000000009'}
        with self.assertRaisesRegex(UserError, 'outro'):
            self.publicar(r)
        self.assertEqual(self.http.posts_feitos, [])

    def test_alvos_recusados_no_rascunho(self):
        self.http.comentarios[OUTRO] = [comentario('10009', 'De outra publicação')]
        self.http.comentarios[POST] += [comentario('10004', 'oculto', hidden=True), comentario('10005', 'filho', parent_id='10001')]
        for alvo in ('10002', '10003', '10004', '10005', '10009', '../me', None):
            with self.subTest(alvo), self.assertRaises(UserError):
                self.rascunho(alvo)
        for texto in ('', ' ', 'x' * 2201, 'a\x00b'):
            with self.subTest(repr(texto[:5])), self.assertRaises(UserError):
                self.rascunho(texto=texto)
        self.assertEqual(self.journal['drafts'], {})


@unittest.skipUnless(sys.platform == 'win32', 'DPAPI só existe no Windows')
class Conexao(Base):
    def test_guarda_cifrado_e_nao_troca_de_perfil_sem_confirmar(self):
        self.assertEqual(ig.conectar(self.root, f' {CHAVE}\n', http=self.http)['username'], 'canal.ese')
        cofre = self.root / '.instagram/token.dpapi'
        self.assertNotIn(CHAVE.encode(), cofre.read_bytes())
        antes = cofre.read_bytes()
        with mock.patch.dict(EU, user_id='17840000000000009', username='outra'):
            with self.assertRaisesRegex(UserError, 'troca de perfil'):
                ig.conectar(self.root, CHAVE, http=self.http)
            self.assertEqual(cofre.read_bytes(), antes)
            self.assertEqual(ig.conectar(self.root, CHAVE, trocar=True, http=self.http)['username'], 'outra')
        with self.assertRaises(UserError):
            ig.conectar(self.root, 'curta', http=self.http)

    def test_renova_chave_velha_e_segue_com_a_atual_se_falhar(self):
        ig.conectar(self.root, CHAVE, http=self.http)
        vault = ig.Vault(self.root)
        self.assertEqual(ig.Client(vault, http=self.http).token, CHAVE)
        vault.write('token', {**vault.read('token'), 'salva_em': '2026-01-01T00:00:00+00:00'})
        certa, self.http.renovacao = self.http.renovacao, Resposta({'error': {'code': 190}}, 400)
        self.assertEqual(ig.Client(vault, http=self.http).token, CHAVE)
        self.http.renovacao = certa
        self.assertEqual(ig.Client(vault, http=self.http).token, CHAVE + 'nova')
        self.assertEqual(vault.read('token')['access_token'], CHAVE + 'nova')

    def test_login_unificado_conecta_lista_e_responde(self):
        with mock.patch.object(ig.Vault, 'write') as grava, mock.patch.object(ig.Vault, 'read', return_value=None):
            conta = ig.conectar(self.root, CHAVE_UNIFICADA, http=self.http)
        self.assertEqual((conta['id'], conta['username']), (EU['user_id'], 'canal.ese'))
        salva = grava.call_args.args[1]
        self.assertIsNone(salva['vence_em'])  # validade não informada pela Meta: não inventar
        self.vault.read.return_value = {**salva, 'salva_em': '2020-01-01T00:00:00+00:00'}
        self.client = ig.Client(self.vault, http=self.http)
        self.assertEqual([c['comment_id'] for c in ig.listar(self.client, limite=0, sem_resposta=True)['comments']], ['10001'])
        self.assertEqual(self.publicar(self.rascunho())['state'], 'published')
        self.assertEqual(self.http.posts_feitos, [(['10001', 'replies'], {'message': 'Resposta.'})])
        self.assertTrue(all(url.startswith(ig.API_UNIFICADA) for _, url, _, _ in self.http.chamadas))
        self.assertFalse(any('refresh' in url for _, url, _, _ in self.http.chamadas))

    def test_login_unificado_exige_exatamente_um_perfil(self):
        for contas, texto in (([], 'nenhum perfil'), (self.http.contas * 2, 'mais de um perfil')):
            self.http.contas = contas
            with self.subTest(texto), self.assertRaisesRegex(UserError, texto):
                ig.Client(self.vault, token=CHAVE_UNIFICADA, http=self.http).perfil()

    def test_linha_de_comando_nao_expoe_a_chave(self):
        ig.conectar(self.root, CHAVE, http=self.http)
        saida = io.StringIO()
        with contextlib.redirect_stdout(saida):
            ig.main(['--root', str(self.root), 'status'])
        self.assertNotIn(CHAVE, saida.getvalue())
        self.assertEqual(json.loads(saida.getvalue())['account']['username'], 'canal.ese')
        with contextlib.redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):  # rascunho exige o comentário
            ig.main(['--root', str(self.root), 'comments', 'draft', POST, '--text', 'Oi'])
        with mock.patch.object(sys, 'stdin', io.StringIO()), self.assertRaisesRegex(UserError, 'você mesmo'):
            ig.main(['--root', str(self.root), 'auth'])


if __name__ == '__main__':
    unittest.main()
