"""Painel local de envios: servidor HTTP em 127.0.0.1 que reaproveita o motor do projeto.

Os comandos do motor são subprocessos. Autorizações usam os clientes e o cofre do motor.
Envios exigem plano (dry-run) revisado e a frase digitada pelo usuário na tela.
"""
import argparse
import datetime as dt
import http.server
import json
import os
import queue
import re
import secrets
import subprocess
import sys
import tempfile
import threading
import uuid
import webbrowser
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import dados
import operacoes
from dados import ENGINE

import ambiente  # noqa: E402  (tools/ entra no caminho em dados.py)
from youtube_api import CATEGORIES  # noqa: E402

WEB = Path(__file__).resolve().parent / 'web'
ESTATICOS = {'/': ('index.html', 'text/html'), '/estilo.css': ('estilo.css', 'text/css'),
             '/app.js': ('app.js', 'text/javascript')}
FORTALEZA = dt.timezone(dt.timedelta(hours=-3))
ID_YOUTUBE = re.compile(r'[A-Za-z0-9_-]{11}')
ID_COMENTARIO = re.compile(r'[A-Za-z0-9_.-]{10,80}')
MAX_CORPO = 64 * 1024
EFEITOS = {('publicado', 'privado'): 'O vídeo sai do ar.',
           ('agendado', 'privado'): 'O agendamento é cancelado; o vídeo não será publicado.',
           ('agendado', 'publico'): 'O vídeo é publicado agora, sem esperar a data agendada.',
           ('agendado', 'agendar'): 'A data de publicação é substituída.'}


def python_de(root, youtube=False):
    venv = ENGINE / '.venv-youtube' / 'Scripts' / 'python.exe'
    if youtube and venv.is_file():
        return str(venv)
    return ambiente.resolve(root)['python']


def comando(root, script, *args):
    """argv de um script do motor para o canal de `root` (mesmo Python que os atalhos .ps1 usam)."""
    canal = [] if Path(root) == ENGINE else ['--canal', Path(root).name]
    return [python_de(root, script == 'youtube_api.py'), '-B', str(ENGINE / 'tools' / script), *args, *canal]


def executar(argv, log):
    env = dict(os.environ, PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1', PYTHONUNBUFFERED='1')
    proc = subprocess.Popen(argv, cwd=ENGINE, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE, text=True, encoding='utf-8', errors='replace')
    proc.stdin.close()  # sem terminal: os comandos nunca ficam esperando confirmação interativa
    erros = []
    leitor = threading.Thread(target=lambda: erros.extend(proc.stderr), daemon=True)
    leitor.start()
    saida = []
    for linha in proc.stdout:
        saida.append(linha)
        log(linha)
    proc.wait()
    leitor.join()
    for linha in erros:
        log(linha)
    return proc.returncode, ''.join(saida), ''.join(erros)


def primeiro_json(texto):
    decoder = json.JSONDecoder()
    for achado in re.finditer(r'^[\[{]', texto, re.M):
        try:
            return decoder.raw_decode(texto, achado.start())[0]
        except ValueError:
            continue
    raise ValueError('O comando não devolveu JSON.')


class Falha(Exception):
    pass


class Tarefas:
    """Uma fila por recurso: comandos do YouTube em série (o cofre tem trava exclusiva), locais à parte."""

    def __init__(self):
        self.itens, self.filas, self.trava = {}, {}, threading.Lock()

    def nova(self, fila, nome, funcao, chave=None):
        ident = uuid.uuid4().hex
        item = {'id': ident, 'nome': nome, 'estado': 'na fila', 'log': [], 'resultado': None, 'erro': None,
                'criada': dt.datetime.now(FORTALEZA).isoformat(timespec='seconds')}
        with self.trava:
            if chave:
                for anterior in self.itens.values():
                    if anterior.get('chave') == chave and anterior['estado'] in ('na fila', 'executando'):
                        return anterior['id']
                item['chave'] = chave
            self.itens[ident] = item
            if fila not in self.filas:
                self.filas[fila] = queue.Queue()
                threading.Thread(target=self._rodar, args=(self.filas[fila],), daemon=True).start()
        self.filas[fila].put((item, funcao))
        return ident

    @staticmethod
    def _rodar(fila):
        while True:
            item, funcao = fila.get()
            item['estado'] = 'executando'

            def log(linha, item=item):
                item['log'].append(linha.rstrip('\n'))
                del item['log'][:-200]

            try:
                item['resultado'] = funcao(log)
                item['estado'] = 'concluída'
            except (Falha, ValueError, OSError) as exc:
                item.update(erro=str(exc), estado='falhou')
            except Exception as exc:  # nunca derrubar a fila
                item.update(erro='Erro interno: ' + type(exc).__name__, estado='falhou')


class Painel:
    def __init__(self, engine=ENGINE, rodar=executar):
        self.engine, self.rodar = Path(engine), rodar
        self.tarefas, self.planos, self.rascunhos, self.vinculos = Tarefas(), {}, {}, {}

    def raiz(self, canal):
        return dados.raiz(canal, self.engine)

    def dados(self, canal):
        root = self.raiz(canal)
        resposta = dados.carregar(root)
        try:
            pendentes = operacoes.envios_pendentes(root)
            ativos = {tuple(t['chave'][1:]) for t in self.tarefas.itens.copy().values()
                      if t.get('chave', (None,))[0] == 'envio' and t['estado'] in ('na fila', 'executando')}
            for e in resposta['episodios']:
                if e.get('envio') or e.get('origem') == 'catálogo' or not (registros := pendentes.get(e['slug'])):
                    continue
                e['retomada'] = {**operacoes.resumo_envio(registros), 'ativa': (canal, e['slug']) in ativos}
        except (OSError, ValueError, TypeError, KeyError):
            resposta['erro_envios'] = 'Não foi possível ler o histórico de uploads deste canal.'
        return {**resposta, 'conexoes': operacoes.estado_conexoes(root)}

    def chamar(self, root, log, script, *args, json_=True):
        codigo, saida, erros = self.rodar(comando(root, script, *args), log)
        if codigo:
            linhas = [x for x in (erros or saida).strip().splitlines() if x.strip()]
            raise Falha(linhas[-1] if linhas else f'Comando terminou com código {codigo}.')
        return primeiro_json(saida) if json_ else saida

    @staticmethod
    def vinculo_atual(root, slug):
        linhas, _ = dados.catalogo_do_canal(root)
        manifesto = dados.pasta_episodio(root, slug) / 'episode.json'
        return any(r['Publicação'] != '—' and (root / r['Manifesto']).resolve() == manifesto
                   for r in linhas if r['Manifesto'] != '—')

    # ---- planejamento e envio -------------------------------------------------------------------------------------
    def argumentos_envio(self, root, pedido):
        slug = pedido.get('slug')
        dados.pasta_episodio(root, slug)
        modo = pedido.get('modo')
        if modo not in ('privado', 'publico', 'agendar'):
            raise ValueError('Escolha o modo: privado, público ou agendado.')
        categoria = pedido.get('categoria')
        if categoria not in CATEGORIES:
            raise ValueError('Escolha a categoria.')
        escolhas = []
        for chave, opcao, rotulo in (('infantil', '--made-for-kids', 'conteúdo para crianças'),
                                     ('sintetico', '--synthetic-media', 'conteúdo sintético'),
                                     ('promocao', '--paid-promotion', 'promoção paga')):
            if pedido.get(chave) not in ('yes', 'no'):
                raise ValueError('Responda sim ou não: ' + rotulo + '.')
            escolhas += [opcao, pedido[chave]]
        args = ['schedule' if modo == 'agendar' else 'upload', slug, '--category', categoria, *escolhas]
        quando = None
        if modo == 'agendar':
            try:
                local = dt.datetime.strptime(str(pedido.get('quando')), '%Y-%m-%dT%H:%M').replace(tzinfo=FORTALEZA)
            except ValueError:
                raise ValueError('Informe a data e a hora do agendamento.') from None
            if local <= dt.datetime.now(FORTALEZA) + dt.timedelta(minutes=5):
                raise ValueError('O agendamento precisa estar pelo menos 5 minutos no futuro.')
            quando = local.isoformat()
            args += ['--at', quando]
        else:
            args += ['--privacy', 'public' if modo == 'publico' else 'private']
        if pedido.get('atualizar'):
            args.append('--update-existing')
        return slug, args, modo != 'privado', quando

    def planejar(self, canal, pedido, retomada=False):
        root = self.raiz(canal)
        slug = pedido.get('slug')
        atualizar = not retomada and bool(pedido.get('atualizar'))
        dados.pasta_episodio(root, slug)
        episodio = next((e for e in dados.carregar(root)['episodios'] if e['slug'] == slug), {})
        atual = episodio.get('situacao')
        anterior = None
        if retomada:
            if episodio.get('envio') or episodio.get('origem') == 'catálogo':
                raise ValueError('Este episódio já tem um vídeo vinculado.')
            anterior = operacoes.plano_pendente(root, slug)
            args, publico, quando = operacoes.argumentos_retomada(anterior)
        else:
            slug, args, publico, quando = self.argumentos_envio(root, pedido)
        if atualizar and pedido['modo'] == 'agendar' and atual == 'publicado':
            raise ValueError('Um vídeo já publicado não pode ser agendado.')

        def fazer(log):
            if not atualizar and self.vinculo_atual(root, slug):
                raise Falha('Este episódio já tem um vídeo vinculado no catálogo.')
            if not retomada and not atualizar and slug in operacoes.envios_pendentes(root):
                raise Falha('Já existe uma tentativa para este episódio. Use Revisar retomada na fila.')
            plano = self.chamar(root, log, 'youtube_api.py', *args, '--dry-run')
            destino = self.chamar(root, lambda _: None, 'youtube_api.py', 'status', slug, '--remote').get('channel')
            if not destino:
                raise Falha('Não foi possível confirmar o canal de destino. Confira em Conexões.')
            registradas = dados.ler(dados.pasta_painel(root) / 'conexoes.json', {})
            operacoes.conferir_canal(root, destino, registradas)
            if retomada and (destino != anterior.get('channel') or {**plano, 'channel': destino} != anterior):
                raise Falha('O canal, os arquivos ou as opções diferem da sessão original. Confira a tentativa antes de retomar.')
            ident = uuid.uuid4().hex
            efeito = None
            frase = ('PUBLICAR ' if publico else 'ENVIAR ') + slug
            if atualizar:
                efeito = EFEITOS.get((atual, pedido['modo']))
                if pedido['modo'] == 'privado':
                    frase = 'TORNAR PRIVADO ' + slug
            self.planos[ident] = {'canal': canal, 'slug': slug, 'args': args, 'plano': plano, 'frase': frase,
                                  'publico': publico, 'destino': destino, 'anterior': anterior}
            return {'plano_id': ident, 'plano': plano, 'destino': destino, 'frase': frase, 'quando': quando,
                    'efeito': efeito, 'retomada': retomada}

        return self.tarefas.nova('youtube', 'Plano de envio: ' + slug, fazer)

    def enviar(self, canal, pedido):
        guardado = self.planos.get(pedido.get('plano_id'))
        if not guardado or guardado['canal'] != canal:
            raise ValueError('Plano expirado; gere outro.')
        if pedido.get('confirmacao') != guardado['frase']:
            raise ValueError('Digite exatamente: ' + guardado['frase'])
        del self.planos[pedido['plano_id']]  # um plano revisado vale uma execução
        root = self.raiz(canal)
        args, slug = guardado['args'], guardado['slug']

        def fazer(log):
            if '--update-existing' not in args and self.vinculo_atual(root, slug):
                raise Falha('Este episódio já tem um vídeo vinculado no catálogo.')
            atual = self.chamar(root, log, 'youtube_api.py', *args, '--dry-run')
            if atual != guardado['plano']:
                raise Falha('Arquivos ou opções mudaram desde a revisão. Gere o plano novamente; nada foi enviado.')
            destino = self.chamar(root, lambda _: None, 'youtube_api.py', 'status', slug, '--remote').get('channel')
            if not destino or destino['id'] != guardado['destino']['id']:
                raise Falha('O canal de destino mudou desde a revisão. Gere o plano novamente.')
            if guardado['anterior'] and operacoes.plano_pendente(root, slug) != guardado['anterior']:
                raise Falha('A sessão de upload mudou desde a revisão. Confira a fila.')
            extra = []
            if guardado['publico']:
                agora = dt.datetime.now(FORTALEZA).strftime('%d/%m/%Y %H:%M')
                extra = ['--approval-note',
                         f'Usuário digitou "{guardado["frase"]}" no painel local em {agora} (Fortaleza), após revisar '
                         f'o plano para o canal {guardado["destino"].get("title")}.']
            try:
                self.chamar(root, log, 'youtube_api.py', *args, *extra, json_=False)
            finally:
                manifest = dados.ler(dados.pasta_episodio(root, slug) / 'episode.json', {})
                dados.esquecer_video(root, ((manifest.get('youtube') or {}).get('publication') or {}).get('video_id'))
            return {'enviado': slug}

        rotulo = 'Retomar envio: ' if guardado['anterior'] else 'Envio: '
        return self.tarefas.nova('youtube', rotulo + slug, fazer, chave=('envio', canal, slug))

    def vincular(self, canal, pedido, aplicar):
        root = self.raiz(canal)
        if aplicar:
            ident = pedido.get('vinculo_id')
            guardado = self.vinculos.get(ident) if isinstance(ident, str) else None
            if not guardado or guardado['canal'] != canal:
                raise ValueError('Simulação expirada. Faça outra simulação.')
            if pedido.get('confirmacao') != guardado['frase']:
                raise ValueError('Digite exatamente: ' + guardado['frase'])
            del self.vinculos[ident]
            pauta, referencia = guardado['pauta'], guardado['referencia']
        else:
            slug = pedido.get('slug')
            dados.pasta_episodio(root, slug)
            episodio = next((e for e in dados.carregar(root)['episodios'] if e['slug'] == slug), {})
            pauta = episodio.get('catalogo_id')
            if not pauta or episodio.get('envio'):
                raise ValueError('O vínculo manual exige uma pauta no catálogo sem registro de envio do projeto.')
            referencia = str(pedido.get('referencia') or '').strip()
            if not referencia or len(referencia) > 500:
                raise ValueError('Informe o ID ou a URL do vídeo no YouTube.')

        def fazer(log):
            resultado = operacoes.vinculo(root, pauta, referencia, guardado['prova'] if aplicar else None)
            if not aplicar and resultado['entrada']['state'] == 'ready':
                ident = uuid.uuid4().hex
                frase = 'VINCULAR ' + pauta
                self.vinculos[ident] = {'canal': canal, 'pauta': pauta, 'referencia': referencia,
                                        'prova': resultado['prova'], 'frase': frase}
                resultado.update(vinculo_id=ident, frase=frase)
            return {k: v for k, v in resultado.items() if k != 'prova'}

        return self.tarefas.nova('youtube', ('Gravar vínculo: ' if aplicar else 'Simular vínculo: ') + pauta, fazer)

    # ---- demais ações ---------------------------------------------------------------------------------------------
    def acao(self, canal, pedido):
        nome = pedido.get('acao')
        if nome in ('planejar', 'planejar_retomada'):
            return self.planejar(canal, pedido, nome == 'planejar_retomada')
        if nome == 'enviar':
            return self.enviar(canal, pedido)
        if nome in ('simular_vinculo', 'aplicar_vinculo'):
            return self.vincular(canal, pedido, nome == 'aplicar_vinculo')
        root = self.raiz(canal)
        tarefa = self.tarefas.nova
        if nome in ('conectar', 'verificar_conexao'):
            tipo = pedido.get('tipo')
            if not isinstance(tipo, str) or tipo not in operacoes.CONEXOES:
                raise ValueError('Escolha YouTube ou Analytics.')
            autorizar = nome == 'conectar'
            servico = 'YouTube' if tipo == 'youtube' else 'Analytics'

            def fazer(log):
                if autorizar:
                    log('Conclua a autorização na janela do Google.')
                return operacoes.conexao(root, tipo, autorizar)

            return tarefa('youtube', ('Conectar ' if autorizar else 'Verificar ') + servico, fazer,
                          chave=(canal, tipo, nome))
        if nome == 'atualizar':
            def fazer(log):
                inv = self.chamar(root, lambda _: None, 'youtube_api.py', 'videos', 'list', '--all')
                registradas = dados.ler(dados.pasta_painel(root) / 'conexoes.json', {})
                operacoes.conferir_canal(root, inv['channel'], registradas)
                dados.salvar_inventario(root, inv)
                log(f'{len(inv.get("videos", []))} vídeos lidos do canal {inv.get("channel", {}).get("title")}.')
                return {'videos': len(inv.get('videos', []))}
            return tarefa('youtube', 'Atualizar do YouTube', fazer)
        if nome in ('status_remoto', 'recursos', 'retencao', 'conferir'):
            slug = pedido.get('slug')
            dados.pasta_episodio(root, slug)
            if nome == 'status_remoto':
                return tarefa('youtube', 'Consultar no YouTube: ' + slug, lambda log: self.chamar(
                    root, log, 'youtube_api.py', 'status', slug, '--remote'))
            if nome == 'recursos':
                if pedido.get('confirmacao') != 'sim':
                    raise ValueError('Confirme o reenvio de legenda e capa.')
                return tarefa('youtube', 'Legenda e capa: ' + slug, lambda log: self.chamar(
                    root, log, 'youtube_api.py', 'assets', slug, json_=False) and {'enviado': slug})
            if nome == 'retencao':
                extra = ['--sobrescrever'] if pedido.get('sobrescrever') else []
                return tarefa('youtube', 'Retenção: ' + slug, lambda log: self.chamar(
                    root, log, 'youtube_api.py', 'analytics', 'retencao', slug, *extra))
            return tarefa('local', 'Conferir aprovações: ' + slug, lambda log: self.chamar(
                root, lambda _: None, 'pipeline.py', 'status', slug, '--json'))
        if nome == 'momentos_plano':
            return tarefa('youtube', 'Conciliar catálogo (simulação)', lambda log: self.chamar(
                root, lambda _: None, 'youtube_api.py', 'videos', 'sync-momentos', '--dry-run'))
        if nome == 'momentos_aplicar':
            if pedido.get('confirmacao') != 'APLICAR':
                raise ValueError('Digite APLICAR para gravar no catálogo.')
            return tarefa('youtube', 'Conciliar catálogo (gravar)', lambda log: self.chamar(
                root, lambda _: None, 'youtube_api.py', 'videos', 'sync-momentos', '--apply'))
        if nome == 'recomendar':
            return tarefa('local', 'Recomendar pautas', lambda log: self.chamar(
                root, log, 'youtube.py', 'recomendar', '--json'))
        if nome == 'comentarios':
            return tarefa('youtube', 'Comentários sem resposta', lambda log: self.chamar(
                root, lambda _: None, 'youtube_api.py', 'comments', 'list', '--unanswered', '--all'))
        if nome == 'rascunho':
            return self.rascunho(canal, root, pedido)
        if nome == 'responder':
            return self.responder(canal, root, pedido)
        raise ValueError('Ação desconhecida.')

    def rascunho(self, canal, root, pedido):
        video, comentario = str(pedido.get('video_id')), str(pedido.get('comment_id'))
        texto = str(pedido.get('texto') or '').strip()
        if not ID_YOUTUBE.fullmatch(video) or not ID_COMENTARIO.fullmatch(comentario) or comentario.startswith('-') \
                or video.startswith('-'):
            raise ValueError('Identificador de vídeo ou comentário inválido.')
        if not 0 < len(texto) <= 10000:
            raise ValueError('Escreva a resposta (até 10000 caracteres).')

        def fazer(log):
            with tempfile.TemporaryDirectory() as pasta:
                arquivo = Path(pasta) / 'resposta.txt'
                arquivo.write_text(texto, encoding='utf-8')
                draft = self.chamar(root, lambda _: None, 'youtube_api.py', 'comments', 'draft', video,
                                    '--comment', comentario, '--text-file', str(arquivo))
            self.rascunhos[draft['draft_id']] = canal
            return draft

        return self.tarefas.nova('youtube', 'Salvar rascunho', fazer)

    def responder(self, canal, root, pedido):
        ident = pedido.get('draft_id')
        if self.rascunhos.get(ident) != canal:
            raise ValueError('Rascunho desconhecido nesta sessão; salve novamente para revisar.')
        if pedido.get('confirmacao') != 'RESPONDER':
            raise ValueError('Digite RESPONDER para publicar.')
        del self.rascunhos[ident]
        agora = dt.datetime.now(FORTALEZA).strftime('%d/%m/%Y %H:%M')
        nota = f'Usuário digitou "RESPONDER" no painel local em {agora} (Fortaleza) após revisar o texto e o alvo.'
        return self.tarefas.nova('youtube', 'Publicar resposta', lambda log: self.chamar(
            root, log, 'youtube_api.py', 'comments', 'publish', ident, '--approval-note', nota, json_=False) and {})


class Manipulador(http.server.BaseHTTPRequestHandler):
    painel, token = None, None

    def log_message(self, formato, *args):
        pass

    def permitido(self):
        porta = self.server.server_address[1]
        hosts = {f'127.0.0.1:{porta}', f'localhost:{porta}'}
        origem = self.headers.get('Origin')
        return self.headers.get('Host') in hosts and (not origem or urlparse(origem).netloc in hosts)

    def responder(self, codigo, corpo, tipo='application/json; charset=utf-8'):
        if not isinstance(corpo, bytes):
            corpo = json.dumps(corpo, ensure_ascii=False).encode('utf-8')
        self.send_response(codigo)
        self.send_header('Content-Type', tipo)
        self.send_header('Content-Length', str(len(corpo)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(corpo)

    def midia(self, caminho, tipo):
        tamanho = caminho.stat().st_size
        inicio, fim, codigo = 0, tamanho - 1, 200
        faixa = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range') or '')
        if faixa and any(faixa.groups()):
            a, b = faixa.groups()
            inicio = int(a) if a else max(0, tamanho - int(b))
            fim = min(int(b), tamanho - 1) if a and b else tamanho - 1
            if inicio > fim:
                return self.responder(416, {'erro': 'Faixa inválida.'})
            codigo = 206
        self.send_response(codigo)
        self.send_header('Content-Type', tipo)
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Length', str(fim - inicio + 1))
        if codigo == 206:
            self.send_header('Content-Range', f'bytes {inicio}-{fim}/{tamanho}')
        self.end_headers()
        if self.command == 'HEAD':
            return
        try:
            with caminho.open('rb') as stream:
                stream.seek(inicio)
                resta = fim - inicio + 1
                while resta > 0:
                    bloco = stream.read(min(256 * 1024, resta))
                    if not bloco:
                        break
                    self.wfile.write(bloco)
                    resta -= len(bloco)
        except (ConnectionError, OSError):
            pass  # o navegador interrompe o vídeo ao trocar de posição

    def do_GET(self):
        if not self.permitido():
            return self.responder(403, {'erro': 'Origem não permitida.'})
        url = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(url.query).items()}
        try:
            if url.path in ESTATICOS:
                nome, tipo = ESTATICOS[url.path]
                corpo = (WEB / nome).read_bytes().replace(b'{{TOKEN}}', self.token.encode())
                return self.responder(200, corpo, tipo + '; charset=utf-8')
            painel = self.painel
            if url.path == '/api/canais':
                return self.responder(200, {'canais': dados.lista_canais(painel.engine),
                                            'categorias': list(CATEGORIES)})
            if url.path == '/api/dados':
                return self.responder(200, painel.dados(q.get('canal')))
            if url.path == '/api/textos':
                return self.responder(200, dados.textos(painel.raiz(q.get('canal')), q.get('slug')))
            if url.path == '/api/tarefa':
                item = painel.tarefas.itens.get(q.get('id'))
                return self.responder(200 if item else 404, item or {'erro': 'Tarefa desconhecida.'})
            if url.path == '/midia':
                return self.midia(*dados.arquivo_midia(painel.raiz(q.get('canal')), q.get('slug'), q.get('tipo')))
            return self.responder(404, {'erro': 'Não encontrado.'})
        except ValueError as exc:
            return self.responder(400, {'erro': str(exc)})
        except OSError as exc:
            return self.responder(500, {'erro': type(exc).__name__})

    do_HEAD = do_GET

    def do_POST(self):
        if not self.permitido() or not secrets.compare_digest(self.headers.get('X-Painel-Token') or '', self.token):
            return self.responder(403, {'erro': 'Sessão inválida; recarregue a página.'})
        try:
            tamanho = int(self.headers.get('Content-Length') or 0)
            if not 0 < tamanho <= MAX_CORPO:
                raise ValueError('Pedido vazio ou grande demais.')
            pedido = json.loads(self.rfile.read(tamanho).decode('utf-8'))
            if not isinstance(pedido, dict):
                raise ValueError('Pedido inválido.')
            canal = pedido.get('canal')
            if self.path == '/api/acao':
                return self.responder(200, {'tarefa': self.painel.acao(canal, pedido)})
            if self.path == '/api/ignorar':
                root = self.painel.raiz(canal)
                dados.pasta_episodio(root, pedido.get('slug'))
                dados.ignorar(root, pedido['slug'], bool(pedido.get('ignorar')))
                return self.responder(200, {'ok': True})
            return self.responder(404, {'erro': 'Não encontrado.'})
        except (ValueError, KeyError) as exc:
            return self.responder(400, {'erro': str(exc)})
        except OSError as exc:
            return self.responder(500, {'erro': type(exc).__name__})


class Servidor(http.server.ThreadingHTTPServer):
    allow_reuse_address = False  # no Windows, o reuso deixaria dois painéis na mesma porta
    daemon_threads = True


def criar(porta, painel=None):
    handler = type('H', (Manipulador,), {'painel': painel or Painel(), 'token': secrets.token_urlsafe(24)})
    return Servidor(('127.0.0.1', porta), handler)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--porta', type=int, default=8765)
    cli.add_argument('--sem-navegador', action='store_true')
    args = cli.parse_args()
    try:
        servidor = criar(args.porta)
    except OSError:
        sys.exit(f'Porta {args.porta} ocupada. O painel já está aberto? Use --porta N.')
    url = f'http://127.0.0.1:{servidor.server_address[1]}/'
    print('Painel em ' + url + ' (Ctrl+C encerra).', flush=True)
    if not args.sem_navegador:
        webbrowser.open(url)
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        servidor.server_close()


if __name__ == '__main__':
    main()
