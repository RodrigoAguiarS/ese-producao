"""Produção ao vivo: lê o que o motor e o Claude Code já gravam. Só leitura.

Do motor: episode.json, production-state.json e logs/ (formato do próprio projeto). Da sessão: os registros .jsonl do
Claude Code, cujo formato é interno e pode mudar numa atualização; sem eles a tela continua mostrando o motor. O
registro contém a conversa inteira, então daqui só saem campos escolhidos: modelo, contagens, lista de tarefas, uma
frase curta por ação (a descrição dada ou o nome do arquivo) e a pergunta que o Claude fez. Comandos, conteúdo de
arquivos e o resto das respostas não saem.
"""
import collections
import datetime as dt
import json
import os
import re
import threading
from pathlib import Path

import dados
from cache import read_json
import episodios

GRUPOS = [
    ('Roteiro e direção', ('script-check', 'direction')),
    ('Conferência inicial', ('preflight',)),
    ('Voz e linha do tempo', ('voice', 'voice-check', 'timeline', 'subtitles')),
    ('Cenas e som', ('events', 'audio', 'audio-check', 'audio-asr')),
    ('Provas e inspeção', ('readcheck', 'determinism', 'proof', 'visual-review')),
    ('Render e varredura', ('render', 'varredura')),
    ('Textos e capa', ('publicacao', 'publicacao-check')),
    ('Sua audição', ('audio-review',)),
    ('Finalização e entrega', ('master', 'final-asr', 'validate', 'deliver')),
]
# Só conta como "esta sessão produz este episódio" quem rodou o motor para ele; abrir arquivos não basta.
COMANDO = re.compile(r'(?:ese\.ps1|financas\.ps1|producao\.py)["\']?\s+(?:--channel\s+\S+\s+)?'
                     r'(?:new|run|decidir|approve)\s+([a-z0-9][a-z0-9-]{3,})')
PROGRESSO = re.compile(r'^(w\d+) (\d+)/(\d+)\s', re.M)
MAX_SESSOES = 15
# Arquivos que o usuário abre para revisar. Nunca .html nem .svg: na mesma origem, leriam o código de sessão do painel.
TIPOS = {'.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
         '.json': 'text/plain; charset=utf-8', '.srt': 'text/plain; charset=utf-8', '.wav': 'audio/wav',
         '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
         '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.webm': 'video/webm', '.ogv': 'video/ogg',
         '.ogg': 'audio/ogg'}
PASTAS_REVISAO, MAX_ARQUIVOS = ('.', 'audio', 'previa', 'editorial', 'sources', 'validation'), 80
# Material que a tela mostra aberto. As miniaturas de pesquisa ficam em pesquisa/, nunca em sources/: a conferência de
# alguns episódios identifica os originais autorizados pelo nome de qualquer arquivo de lá.
PASTAS_MATERIAL = {'pesquisa': ('pesquisa',), 'acervo': ('sources/acervo',),
                   'storyboard': ('storyboard', 'storyboard/quadros'), 'previa': ('previa',)}
MIDIA = {'.jpg': 'imagem', '.jpeg': 'imagem', '.png': 'imagem', '.webp': 'imagem', '.gif': 'imagem', '.mp4': 'video',
         '.webm': 'video', '.ogv': 'video', '.wav': 'audio', '.mp3': 'audio', '.m4a': 'audio', '.ogg': 'audio'}
MAX_GRUPO, MAX_ANEXOS = 60, 8
CITADO = re.compile(r'canais[\\/]([\w-]+)[\\/]episodios[\\/]([\w-]+)[\\/]([\w./\\-]+?\.(?:jpe?g|png|webp|gif|mp4|webm|ogv|wav|mp3|m4a|ogg|md|txt))\b', re.I)
FERRAMENTA_VELHA_S, ESPERA_VELHA_S = 30 * 60, 24 * 3600
_sessoes, _trava = {}, threading.Lock()


def instante(valor):
    try:
        return dt.datetime.fromisoformat(str(valor).replace('Z', '+00:00'))
    except ValueError:
        return None


def pasta_sessoes(engine):
    base = Path(os.environ.get('CLAUDE_CONFIG_DIR') or Path.home() / '.claude')
    return base / 'projects' / re.sub(r'[^A-Za-z0-9]', '-', str(Path(engine).resolve()))


def rotulo(nome, entrada):
    """Frase curta sobre uma ferramenta, sem o comando nem o conteúdo."""
    if nome.endswith('update_plan') or nome.startswith('Task') or nome in ('TodoWrite', 'ToolSearch'):
        return None
    if entrada.get('description'):
        return str(entrada['description'])[:140]
    arquivo = Path(str(entrada.get('file_path') or '')).name
    verbos = {'Read': 'Ler', 'Write': 'Escrever', 'Edit': 'Editar'}
    if nome in verbos:
        return f'{verbos[nome]} {arquivo}'.strip()
    if nome == 'Skill':
        return f'Usar a skill {entrada.get("skill", "")}'.strip()
    fixos = {'WebSearch': 'Pesquisar na web', 'WebFetch': 'Ler uma página da web', 'Grep': 'Procurar nos arquivos',
             'Glob': 'Listar arquivos', 'SendUserFile': 'Enviar arquivo para você',
             'AskUserQuestion': 'Fazer uma pergunta a você'}
    if nome in fixos:
        return fixos[nome]
    if 'Browser' in nome or 'chrome' in nome:
        return 'Conferir no navegador'
    return 'Usar uma ferramenta do aplicativo' if nome.startswith('mcp__') else nome


def limpar(texto, limite=400):
    """Tira a marcação para exibir como texto simples."""
    limpo = re.sub(r'\*\*|`|\[([^\]]*)\]\([^)]*\)', lambda m: m.group(1) or '', str(texto)).strip()
    return limpo if len(limpo) <= limite else limpo[:limite - 1].rstrip() + '…'


def pedido_ao_usuario(texto):
    # Sem corte curto: a tela mostra o texto longo numa caixa que dá para expandir.
    paragrafos = [limpar(p, 4000) for p in texto.split('\n\n') if p.strip()]
    avisos = [p for p in paragrafos if p.startswith('Parei')]
    if avisos:
        return avisos[0]
    return paragrafos[-1] if paragrafos and paragrafos[-1].endswith('?') else ''


class Sessao:
    """Acompanha um registro .jsonl, lendo a cada vez só o que foi acrescentado."""

    def __init__(self, caminho):
        self.caminho = Path(caminho)
        self.zerar()

    def zerar(self):
        self.posicao = 0
        self.modelo = self.esforco = self.inicio = self.ultima = self.fim_turno = None
        self.pedido = self.texto = ''
        self.falha = None
        self.uso, self.tokens, self.contexto = {}, 0, 0
        self.espera, self.compactacoes = 0.0, 0
        self.episodios, self.ultimo_episodio = collections.Counter(), None
        self.lista, self.pendentes = [], {}
        self.atividade = collections.deque(maxlen=6)

    def atualizar(self):
        tamanho = self.caminho.stat().st_size
        if tamanho < self.posicao:
            self.zerar()
        if tamanho == self.posicao:
            return
        with self.caminho.open('rb') as stream:
            stream.seek(self.posicao)
            for linha in stream:
                if not linha.endswith(b'\n'):
                    break  # linha ainda sendo escrita
                self.posicao += len(linha)
                if b'"type":"assistant"' in linha or b'"type":"user"' in linha or b'"compact_boundary"' in linha:
                    try:
                        self.ler(json.loads(linha))
                    except (ValueError, TypeError, AttributeError, KeyError):
                        continue  # formato desconhecido: ignora a linha, não derruba a tela

    def ler(self, registro):
        if registro.get('isSidechain'):
            return
        quando = instante(registro.get('timestamp'))
        if registro.get('subtype') == 'compact_boundary':
            self.compactacoes += 1
        if registro.get('type') not in ('assistant', 'user') or not quando:
            return
        self.inicio = self.inicio or quando
        self.ultima = quando
        mensagem = registro.get('message') or {}
        if registro['type'] == 'assistant':
            self.do_claude(registro, mensagem, quando)
        else:
            self.do_usuario(registro, mensagem.get('content'), quando)

    def do_claude(self, registro, mensagem, quando):
        sintetica = str(mensagem.get('model') or '').startswith('<')
        if registro.get('isApiErrorMessage') or sintetica:
            # Aviso do próprio Claude Code, não uma resposta: limite do plano, erro da API ou nada a responder.
            self.fim_turno = self.fim_turno or quando
            self.pendentes.clear()
            if registro.get('isApiErrorMessage'):
                texto = ' '.join(str(b.get('text', '')) for b in mensagem.get('content') or [] if isinstance(b, dict))
                self.falha = {'limite': registro.get('error') == 'rate_limit', 'texto': texto[:200]}
            return
        self.falha = None
        if mensagem.get('model'):
            self.modelo = mensagem['model']
            self.esforco = registro.get('effort') or self.esforco
        uso = mensagem.get('usage')
        if uso and mensagem.get('id'):
            entrada = sum(uso.get(k) or 0 for k in
                          ('input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens'))
            total = entrada + (uso.get('output_tokens') or 0)
            self.tokens += total - self.uso.get(mensagem['id'], 0)  # a mesma mensagem repete o uso a cada bloco
            self.uso[mensagem['id']] = total
            self.contexto = entrada or self.contexto
        for bloco in mensagem.get('content') or []:
            if bloco.get('type') == 'text':
                self.texto = bloco.get('text') or ''
            if bloco.get('type') != 'tool_use':
                continue
            nome, entrada = bloco.get('name') or '', bloco.get('input') or {}
            self.fim_turno = None
            self.planejar(nome, entrada)
            for slug in COMANDO.findall(str(entrada.get('command') or '')):
                self.episodios[slug] += 1
                self.ultimo_episodio = slug
            frase = rotulo(nome, entrada)
            if nome == 'AskUserQuestion':
                perguntas = entrada.get('questions') or [{}]
                frase = limpar(perguntas[0].get('question') or '') or frase
            if frase:
                self.atividade.append({'em': quando.isoformat(), 'o_que': frase})
                self.pendentes[bloco.get('id')] = {'em': quando.isoformat(), 'o_que': frase, 'nome': nome}
        if mensagem.get('stop_reason') not in (None, 'tool_use', 'pause_turn'):
            self.fim_turno = quando
            self.pedido = pedido_ao_usuario(self.texto)

    def do_usuario(self, registro, conteudo, quando):
        if registro.get('isMeta') or registro.get('isCompactSummary'):
            return
        blocos = conteudo if isinstance(conteudo, list) else []
        resultados = [b for b in blocos if isinstance(b, dict) and b.get('type') == 'tool_result']
        for bloco in resultados:
            feito = self.pendentes.pop(bloco.get('tool_use_id'), None)
            if feito and feito['nome'] == 'AskUserQuestion':
                self.espera += max(0.0, (quando - instante(feito['em'])).total_seconds())
        texto = conteudo if isinstance(conteudo, str) else ' '.join(
            str(b.get('text', '')) for b in blocos if isinstance(b, dict))
        if texto.startswith('[Request interrupted'):
            self.fim_turno, self.pedido = quando, ''
            self.pendentes.clear()
            return
        origem = (registro.get('origin') or {}).get('kind')
        humano = origem == 'human' or (origem is None and not resultados and texto and not texto.startswith('<'))
        if humano and self.fim_turno:
            self.espera += max(0.0, (quando - self.fim_turno).total_seconds())
        if humano:
            self.pendentes.clear()
            self.falha = None
        self.fim_turno = None

    def planejar(self, nome, entrada):
        """Lista de tarefas: a do aplicativo de desktop (update_plan) ou as do próprio Claude Code."""
        if nome.endswith('update_plan'):
            if entrada.get('items'):
                self.lista = [{'texto': i.get('content'), 'estado': i.get('status')} for i in entrada['items']]
                return
            for numero in entrada.get('done') or []:
                if 0 < numero <= len(self.lista):
                    self.lista[int(numero) - 1]['estado'] = 'completed'
            inicio = entrada.get('start')
            if entrada.get('advance'):
                atual = next((n for n, i in enumerate(self.lista) if i['estado'] == 'in_progress'), None)
                if atual is not None:
                    self.lista[atual]['estado'] = 'completed'
                    inicio = atual + 2 if atual + 1 < len(self.lista) else None
            if inicio and 0 < inicio <= len(self.lista):
                self.lista[int(inicio) - 1]['estado'] = 'in_progress'
        elif nome == 'TodoWrite':
            self.lista = [{'texto': i.get('content'), 'estado': i.get('status')} for i in entrada.get('todos') or []]
        elif nome == 'TaskCreate':
            self.lista.append({'texto': entrada.get('subject'), 'estado': 'pending', 'id': str(len(self.lista) + 1)})
        elif nome == 'TaskUpdate':
            for item in self.lista:
                if item.get('id') == str(entrada.get('taskId')):
                    item['estado'] = entrada.get('status') or item['estado']


def sessao_do_episodio(pasta, slug):
    try:
        arquivos = sorted(pasta.glob('*.jsonl'), key=lambda p: p.stat().st_mtime, reverse=True)[:MAX_SESSOES]
    except OSError:
        return None
    for arquivo in arquivos:
        sessao = _sessoes.get(arquivo) or _sessoes.setdefault(arquivo, Sessao(arquivo))
        try:
            sessao.atualizar()
        except OSError:
            continue
        if sessao.episodios[slug]:
            return sessao
    return None


def arquivos(pasta):
    base, achados = Path(pasta).resolve(), []
    for sub in PASTAS_REVISAO:
        for caminho in (base / sub).glob('*'):
            if caminho.suffix.lower() in TIPOS and caminho.is_file() and caminho.resolve().is_relative_to(base):
                achados.append((caminho.stat().st_mtime, caminho.relative_to(base).as_posix()))
    return [nome for _, nome in sorted(achados, reverse=True)[:MAX_ARQUIVOS]]


def disponivel(pasta, nome):
    """Arquivo de revisão: pasta conhecida, tipo conhecido e dentro do episódio. Nunca um caminho livre."""
    if not isinstance(nome, str) or nome != Path(nome).as_posix():
        return False
    pastas = {*PASTAS_REVISAO, *(p for grupo in PASTAS_MATERIAL.values() for p in grupo)}
    base, caminho = Path(pasta).resolve(), Path(pasta).resolve() / nome
    return (Path(nome).parent.as_posix() in pastas and Path(nome).suffix.lower() in TIPOS and caminho.is_file()
            and caminho.resolve().is_relative_to(base))


def arquivo_revisao(root, slug, nome):
    pasta = dados.pasta_episodio(root, slug)
    if not disponivel(pasta, nome):
        raise ValueError('Arquivo não disponível para revisão.')
    return pasta / nome, TIPOS[Path(nome).suffix.lower()]


def peca(pasta, nome, legenda=None):
    """versao muda quando o arquivo é refeito com o mesmo nome, para o navegador não mostrar o antigo."""
    return {'nome': nome, 'tipo': MIDIA.get(Path(nome).suffix.lower(), 'texto'),
            'versao': int((pasta / nome).stat().st_mtime * 1000), 'legenda': legenda}


def natural(nome):
    return [int(p) if p.isdigit() else p for p in re.split(r'(\d+)', nome.lower())]


def material(pasta, rodando=None):
    pasta = Path(pasta)
    legendas = dados.ler(pasta / 'pesquisa' / 'legendas.json', {})
    legendas = legendas if isinstance(legendas, dict) else {}
    grupos = {}
    for grupo, subpastas in PASTAS_MATERIAL.items():
        nomes = [c.relative_to(pasta).as_posix() for sub in subpastas for c in (pasta / sub).glob('*')
                 if c.suffix.lower() in MIDIA]
        # A folha geral vem antes dos quadros soltos de uma subpasta, e o áudio depois das imagens e vídeos.
        ordem = lambda n: (n.count('/'), MIDIA[Path(n).suffix.lower()] == 'audio', natural(n))
        nomes = sorted((n for n in nomes if disponivel(pasta, n)), key=ordem)[:MAX_GRUPO]
        grupos[grupo] = [peca(pasta, n, str(legendas[Path(n).name])[:200]
                              if grupo == 'pesquisa' and Path(n).name in legendas else None) for n in nomes]
    # Enquanto o render ou a masterização gravam o MP4, o arquivo está pela metade.
    video = f'{pasta.name}.mp4'
    pronto = (rodando or {}).get('id') not in ('render', 'master') and disponivel(pasta, video)
    grupos['final'] = [peca(pasta, n) for n in (video, 'thumbnail.jpg', f'{pasta.name}.srt', 'youtube.md')
                       if disponivel(pasta, n)] if pronto else []
    return grupos


def anexos(engine, texto):
    """Mídia ou texto de episódio citado pelo caminho numa mensagem do Claude, para aparecer dentro da conversa."""
    canais, achados, vistos = {c['id'] for c in dados.lista_canais(engine)}, [], set()
    for canal, slug, nome in CITADO.findall(str(texto)):
        nome = nome.replace('\\', '/')
        if len(achados) >= MAX_ANEXOS or canal not in canais or (canal, slug, nome) in vistos:
            continue
        vistos.add((canal, slug, nome))
        try:
            pasta = dados.pasta_episodio(dados.raiz(canal, engine), slug)
        except (ValueError, OSError):
            continue
        if disponivel(pasta, nome):
            achados.append({'canal': canal, 'slug': slug, **peca(pasta, nome)})
    return achados


def da_sessao(engine, sessao_id, pasta, sessoes=None):
    """A sessão do painel rodou o motor para este episódio?"""
    caminho = (sessoes or pasta_sessoes(engine)) / f'{sessao_id}.jsonl'
    with _trava:
        sessao = _sessoes.get(caminho) or _sessoes.setdefault(caminho, Sessao(caminho))
        try:
            sessao.atualizar()
        except OSError:
            return False
        return bool(sessao.episodios[Path(pasta).name])


def resumir(sessao, episodio, agora):
    fim = sessao.fim_turno or sessao.ultima
    return {'id': sessao.caminho.stem, 'modelo': sessao.modelo, 'esforco': sessao.esforco,
            'inicio': sessao.inicio.isoformat(), 'tokens': sessao.tokens, 'contexto': sessao.contexto,
            'chamadas': len(sessao.uso), 'compactacoes': sessao.compactacoes, 'espera_s': round(sessao.espera),
            'trabalho_s': max(0, round((fim - sessao.inicio).total_seconds() - sessao.espera)),
            'situacao': situacao(sessao, episodio, agora),
            'lista': [{'texto': i['texto'], 'estado': i['estado']} for i in sessao.lista if i['estado'] != 'deleted'],
            'atividade': list(sessao.atividade)[::-1]}


def progresso_render(log):
    try:
        with log.open('rb') as stream:
            stream.seek(max(0, log.stat().st_size - 6000))
            fim = stream.read().decode('utf-8', 'replace')
    except OSError:
        return None
    ultimos = {nome: (int(feito), int(total)) for nome, feito, total in PROGRESSO.findall(fim)}
    total = sum(t for _, t in ultimos.values())
    return {'feitos': sum(f for f, _ in ultimos.values()), 'total': total} if total else None


def log_da_execucao(logs, passo, inicio):
    """O log desta execução: <passo>-<10 hex>.log (audio não pega audio-check) e não mais antigo que o começo."""
    nome = re.compile(re.escape(passo) + r'-[0-9a-f]{10}\.log')
    achados = [(p.stat().st_mtime, p) for p in logs.glob(passo + '-*.log') if nome.fullmatch(p.name)]
    if not achados:
        return None
    escrito, log = max(achados)
    return log if not inicio or escrito >= inicio.timestamp() - 5 else None


def entrega_vale(feitos):
    """A entrega só conta se nenhuma etapa começou, terminou ou foi aprovada depois dela."""
    def ultimo(registro):
        marcas = [instante(registro.get(k)) for k in ('started_at', 'finished_at', 'approved_at') if registro.get(k)]
        return max((m for m in marcas if m), default=None)

    entrega = feitos.get('deliver', {})
    if entrega.get('status') != 'passed':
        return False
    quando = ultimo(entrega)
    return bool(quando) and all(not ultimo(r) or ultimo(r) <= quando for r in feitos.values())


def motor(pasta, agora):
    manifest = dados.ler(pasta / 'episode.json', {})
    state = dados.ler(pasta / 'production-state.json', {})
    passos = [s.get('id') for s in manifest.get('steps', []) if s.get('id')]
    feitos = state.get('steps', {}) if isinstance(state, dict) else {}
    conhecidos = {p for _, ids in GRUPOS for p in ids}
    grupos, rodando = [], None
    for nome, ids in GRUPOS + [('Outras etapas', tuple(p for p in passos if p not in conhecidos))]:
        ids = [p for p in passos if p in ids]
        if not ids:
            continue
        estados = [feitos.get(p, {}).get('status') for p in ids]
        situacao = ('falhou' if 'failed' in estados else 'rodando' if 'running' in estados else
                    'revisao' if {'review-pending', 'agent-reviewed'} & set(estados) else
                    'ok' if all(e == 'passed' for e in estados) else 'parcial' if 'passed' in estados else 'pendente')
        segundos = sum(feitos.get(p, {}).get('elapsed_seconds') or 0 for p in ids)
        grupos.append({'nome': nome, 'estado': situacao, 'etapas': len(ids), 'segundos': round(segundos, 1)})
    for passo in passos:
        registro = feitos.get(passo, {})
        if registro.get('status') != 'running':
            continue
        inicio = instante(registro.get('started_at'))
        log = log_da_execucao(pasta / 'logs', passo, inicio)
        escrito = dt.datetime.fromtimestamp(log.stat().st_mtime, dt.timezone.utc) if log else None
        ultimo = max((m for m in (inicio, escrito) if m), default=None)
        rodando = {'etapa': next((n for n, ids in GRUPOS if passo in ids), passo), 'id': passo,
                   'inicio': registro.get('started_at'),
                   'log_parado_min': max(0, int((agora - ultimo).total_seconds() // 60)) if ultimo else None,
                   'quadros': progresso_render(log) if passo == 'render' and log else None}
    repeticoes, falhas = collections.Counter(), 0
    try:
        for linha in (pasta / 'logs' / 'history.jsonl').read_text(encoding='utf-8').splitlines():
            evento = json.loads(linha)
            if evento.get('event') == 'completed':
                repeticoes[evento.get('step')] += 1
            falhas += evento.get('event') == 'failed'
    except (OSError, ValueError):
        pass
    return {'titulo': manifest.get('title') or pasta.name,
            'etapas_ok': sum(feitos.get(p, {}).get('status') == 'passed' for p in passos),
            'etapas_total': len(passos), 'entregue': entrega_vale(feitos),
            'grupos': grupos, 'rodando': rodando, 'falhas': falhas,
            'repetidas': [{'etapa': e, 'vezes': n} for e, n in repeticoes.most_common(3) if n > 1]}


def situacao(sessao, episodio, agora):
    """O que a sessão está fazendo agora, na melhor leitura que o registro permite."""
    def idade(marca):
        return (agora - marca).total_seconds()

    def caso(tipo, desde, detalhe=''):
        return {'tipo': tipo, 'desde': desde, 'detalhe': detalhe}

    rodando = episodio['rodando']
    motor_vivo = bool(rodando) and rodando['log_parado_min'] is not None and rodando['log_parado_min'] < 10
    pergunta = next((p for p in sessao.pendentes.values() if p['nome'] == 'AskUserQuestion'), None)
    if pergunta:
        tipo = 'encerrada' if idade(instante(pergunta['em'])) > ESPERA_VELHA_S else 'esperando'
        return caso(tipo, pergunta['em'], pergunta['o_que'])
    if sessao.fim_turno:
        desde = sessao.fim_turno.isoformat()
        if motor_vivo:
            return caso('motor', rodando['inicio'], rodando['etapa'])
        if idade(sessao.fim_turno) > ESPERA_VELHA_S:
            return caso('encerrada', desde)
        if sessao.falha:
            return caso('limite' if sessao.falha['limite'] else 'erro', desde, sessao.falha['texto'])
        if episodio['entregue']:
            return caso('encerrada', desde)
        return caso('esperando', desde, sessao.pedido)
    if sessao.pendentes:
        item = list(sessao.pendentes.values())[-1]
        velha = idade(instante(item['em'])) > FERRAMENTA_VELHA_S and not motor_vivo
        return caso('sem_atividade' if velha else 'ferramenta', item['em'], item['o_que'])
    return caso('sem_atividade' if idade(sessao.ultima) > 600 else 'trabalhando', sessao.ultima.isoformat())


def carregar(engine, root, slug=None, agora=None, sessoes=None, sessao_id=None, viva=True):
    """sessao_id: a sessão aberta pelo painel, que vale mesmo antes de existir episódio.

    "painel" na resposta diz de qual vídeo ela é, para a tela não pôr o cartão dela sobre outro.
    Fechada (viva=False), ela deixa de decidir qual vídeo a tela abre.
    """
    root = Path(root)
    agora = agora or dt.datetime.now(dt.timezone.utc)
    pastas = {}
    for pasta in episodios.discover(root):
        estado = pasta / 'production-state.json'
        arquivo = estado if estado.is_file() else pasta / 'episode.json'
        pastas[episodios.episode_id(root, pasta)] = (arquivo.stat().st_mtime, pasta)
    recentes = sorted(pastas, key=lambda s: pastas[s][0], reverse=True)
    if slug and slug not in pastas:
        raise ValueError('Episódio desconhecido: ' + str(slug))
    pasta_registros = sessoes or pasta_sessoes(engine)
    def listar(escolhido):
        return [{'slug': s, 'titulo': dados.ler(pastas[s][1] / 'episode.json', {}).get('title') or s}
                for s in dict.fromkeys(recentes[:10] + ([escolhido] if escolhido else []))]

    propria, painel = None, None
    if sessao_id:
        caminho = pasta_registros / f'{sessao_id}.jsonl'
        with _trava:
            propria = _sessoes.get(caminho) or _sessoes.setdefault(caminho, Sessao(caminho))
            try:
                propria.atualizar()
            except OSError:
                pass  # o registro ainda não foi criado
        do_painel = next((s for s, (_, p) in pastas.items() if p.name == propria.ultimo_episodio), None)
        # Sem episódio, só abre a tela se ainda está viva ou se é o trabalho mais recente.
        abre = not do_painel and bool(viva or (propria.ultima and (
            not recentes or propria.ultima.timestamp() > pastas[recentes[0]][0])))
        painel = {'slug': do_painel, 'abre': abre,
                  'entregue': bool(do_painel) and motor(pastas[do_painel][1], agora)['entregue']}
        if not slug and abre:  # pesquisa ainda sem episódio: não mostrar o vídeo anterior
            vazio = {'rodando': None, 'entregue': False}
            return {'agora': agora.isoformat(), 'episodios': listar(None), 'episodio': None, 'painel': painel,
                    'sessao': resumir(propria, vazio, agora) if propria.inicio else None}
        if not slug and viva:
            slug = do_painel
    escolhido = slug or (recentes[0] if recentes else None)
    if not escolhido:
        return {'agora': agora.isoformat(), 'episodios': [], 'episodio': None, 'painel': painel, 'sessao': None}
    pasta = pastas[escolhido][1]
    episodio = motor(pasta, agora)
    rows, _ = dados.catalogo_do_canal(root)
    episodio['slug'] = escolhido
    episodio['arquivos'] = arquivos(pasta)
    episodio['material'] = material(pasta, episodio.get('rodando'))
    episodio['catalogo_id'] = next((r['ID'] for r in rows if r['Manifesto'] != '—'
                                    and (root / r['Manifesto']).resolve().parent == pasta.resolve()), None)
    with _trava:
        sessao = (propria if painel and painel['slug'] == escolhido
                  else sessao_do_episodio(pasta_registros, pasta.name))
        resumo = resumir(sessao, episodio, agora) if sessao else None
    return {'agora': agora.isoformat(), 'episodios': listar(escolhido), 'episodio': episodio, 'painel': painel,
            'sessao': resumo}
