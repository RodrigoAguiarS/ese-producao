"""Leitura do acervo para o painel. Somente leitura do motor; grava apenas em desempenho/painel/.

Fontes unidas por episódio: episode.json (youtube.publication), production-state.json, catálogo do canal e o último
inventário remoto salvo pelo painel (youtube videos list --all). Nada aqui confere hashes: o estado de produção é o
último registrado; a conferência real acontece no plano de envio (dry-run).
"""
import csv
import datetime as dt
import re
import sys
import unicodedata
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ENGINE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ENGINE / 'tools'))

import canais  # noqa: E402
import episodios  # noqa: E402
from cache import atomic_json, read_json  # noqa: E402
from catalogo import catalog_spec, momentos_read  # noqa: E402
from check_youtube import blocks  # noqa: E402
import temas  # noqa: E402

MIDIA = {'video': ('{nome}.mp4', 'video/mp4'), 'srt': ('{nome}.srt', 'text/plain; charset=utf-8'),
         'capa': ('thumbnail.jpg', 'image/jpeg'), 'poster': ('poster.jpg', 'image/jpeg')}


def lista_canais(engine=ENGINE):
    out = []
    for config in sorted(Path(engine).glob('canais/*/config/canal.json')):
        root = config.parents[1]
        spec = catalog_spec(root)
        out.append({'id': root.name, 'nome': 'E SE...?' if root.name == canais.DEFAULT else spec['rotulo']})
    return sorted(out, key=lambda c: c['id'] != canais.DEFAULT)


def raiz(canal, engine=ENGINE):
    if canal not in [c['id'] for c in lista_canais(engine)]:
        raise ValueError('Canal desconhecido: ' + str(canal))
    return canais.select(engine, canal)


def pasta_painel(root):
    return Path(root) / 'desempenho' / 'painel'


def ler(path, padrao):
    try:
        return read_json(path)
    except (OSError, ValueError):
        return padrao


def inventario(root):
    return ler(pasta_painel(root) / 'inventario.json', None)


def salvar_inventario(root, dados):
    atomic_json(pasta_painel(root) / 'inventario.json', dados)


def video_do_canal(root, video_id):
    """Vídeo disponível na última leitura do canal: é o que pode ser refeito."""
    for video in (inventario(root) or {}).get('videos', []):
        if video.get('video_id') == video_id and video.get('availability') == 'available':
            return video
    raise ValueError('Vídeo fora da lista do canal. Use “Atualizar do YouTube” e tente de novo.')


def esquecer_video(root, video_id):
    """Depois de um envio, o registro local é mais novo que o inventário salvo."""
    dados = inventario(root)
    if dados and video_id:
        dados['videos'] = [v for v in dados['videos'] if v.get('video_id') != video_id]
        salvar_inventario(root, dados)


def ignorados(root):
    return set(ler(pasta_painel(root) / 'ignorados.json', []))


def ignorar(root, slug, valor):
    atual = ignorados(root)
    atual.add(slug) if valor else atual.discard(slug)
    atomic_json(pasta_painel(root) / 'ignorados.json', sorted(atual))


def id_do_video(url):
    if not url or url == '—':
        return None
    parsed = urlparse(url)
    if parsed.hostname == 'youtu.be':
        ident = parsed.path.strip('/')
    elif parsed.path.startswith(('/shorts/', '/live/', '/embed/')):
        ident = parsed.path.split('/')[2]
    else:
        ident = parse_qs(parsed.query).get('v', [''])[0]
    return ident if len(ident) == 11 else None


def chave_titulo(texto):
    return ' '.join(unicodedata.normalize('NFKC', texto or '').casefold().split())


def palavras(texto):
    sem_acento = ''.join(c for c in unicodedata.normalize('NFKD', (texto or '').casefold())
                         if not unicodedata.combining(c))
    return {p for p in re.findall(r'[a-z0-9]+', sem_acento) if len(p) > 3 or p.isdigit()}


def segundos(iso):
    achado = re.fullmatch(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', iso or '')
    return sum(int(v or 0) * f for v, f in zip(achado.groups(), (3600, 60, 1))) if achado else None


def parecidos(titulo, duracao, videos):
    """Vídeos do canal que podem ser este episódio. Só alerta contra envio duplicado; nunca associa."""
    meu, out = palavras(titulo), []
    for video in videos:
        outro = palavras(video.get('title'))
        if not meu or not outro:
            continue
        comum = len(meu & outro) / min(len(meu), len(outro))
        remota = segundos(video.get('duration'))
        mesma_duracao = duracao and remota and abs(duracao - remota) <= 1.5
        if (comum >= 0.6 and len(meu & outro) >= 3) or (mesma_duracao and comum >= 0.4):
            out.append({'titulo': video.get('title'), 'url': video.get('url')})
    return out


def instante(valor):
    try:
        data = dt.datetime.fromisoformat(str(valor).replace('Z', '+00:00'))
    except ValueError:
        return None
    return data if data.tzinfo else data.replace(tzinfo=dt.timezone.utc)


def situacao_youtube(privacidade, agendado, agora, consultado):
    """(situação, data). `consultado`: quando o inventário remoto foi lido; None no registro feito no envio.

    Um privado só é afirmado como privado se a leitura for posterior à data agendada; antes disso é previsão.
    """
    quando = instante(agendado) if agendado else None
    if privacidade == 'public':
        return 'publicado', agendado
    if privacidade == 'unlisted':
        return 'nao_listado', agendado
    if quando:
        if quando > agora:
            return 'agendado', agendado
        return ('privado' if consultado and consultado >= quando else 'previsto'), agendado
    return ('privado' if privacidade == 'private' else 'desconhecido'), None


def producao(manifest, state):
    passos = [s.get('id') for s in manifest.get('steps', []) if s.get('id')]
    feitos = state.get('steps', {}) if isinstance(state, dict) else {}
    estados = {p: feitos.get(p, {}).get('status') for p in passos}
    proxima = next((p for p in passos if estados[p] != 'passed'), None)
    return {'total': len(passos), 'ok': sum(v == 'passed' for v in estados.values()), 'proxima': proxima,
            'estado_proxima': estados.get(proxima), 'entregue_em': feitos.get('deliver', {}).get('finished_at')
            or feitos.get('deliver', {}).get('approved_at'),
            'entregue': estados.get('deliver') == 'passed',
            'etapas': [{'id': p, 'estado': estados[p]} for p in passos]}


def catalogo_do_canal(root):
    try:
        _, rows = momentos_read(root)
    except (OSError, ValueError) as exc:
        return [], str(exc)
    return rows, None


def episodio(root, pasta, row, remoto, por_titulo, agora, fora, lido_em):
    slug = episodios.episode_id(root, pasta)
    nome = pasta.name
    item = {'slug': slug, 'titulo': nome, 'avisos': []}
    try:
        manifest = read_json(pasta / 'episode.json')
        if not isinstance(manifest, dict):
            raise ValueError('manifesto inválido')
    except (OSError, ValueError) as exc:
        item.update(situacao='erro', avisos=['episode.json ilegível: ' + type(exc).__name__])
        return item
    arquivos = {tipo: (pasta / modelo.format(nome=nome)).is_file() for tipo, (modelo, _) in MIDIA.items()}
    arquivos['youtube_md'] = (pasta / 'youtube.md').is_file()
    prod = producao(manifest, ler(pasta / 'production-state.json', {}))
    publicacao = (manifest.get('youtube') or {}).get('publication') or {}
    timeline = ler(pasta / 'timeline.json', {})
    item.update(titulo=manifest.get('title') or nome, estilo=manifest.get('style'), perfil=manifest.get('perfil'),
                arquivos=arquivos, producao=prod, ignorado=False,
                duracao=timeline.get('duration') if isinstance(timeline, dict) else None,
                catalogo_id=row['ID'] if row else None, catalogo_status=row['Status'] if row else None)

    video_id = publicacao.get('video_id') or id_do_video(row['Publicação'] if row else None)
    origem = 'registro do envio' if publicacao.get('video_id') else 'catálogo' if video_id else None
    if not video_id:
        candidatos = por_titulo.get(chave_titulo(item['titulo']), [])
        if len(candidatos) == 1 and prod['entregue']:
            video_id, origem = candidatos[0]['video_id'], 'título igual no YouTube'
        elif len(candidatos) > 1:
            item['avisos'].append('Há mais de um vídeo no canal com este título.')
    visto = remoto.get(video_id) if video_id else None
    if visto and visto.get('availability') == 'available':
        situacao, data = situacao_youtube(visto.get('privacy'), visto.get('publish_at'), agora, lido_em)
        if situacao == 'publicado':
            data = visto.get('publish_at') or visto.get('published_at')
        item.update(situacao=situacao, data=data, confirmado=situacao != 'previsto')
    elif publicacao:
        estado = publicacao.get('remote_status') or {}
        pedido = publicacao.get('requested_status') or {}
        situacao, data = situacao_youtube(estado.get('privacyStatus') or pedido.get('privacyStatus'),
                                          estado.get('publishAt') or pedido.get('publishAt'), agora, None)
        item.update(situacao=situacao, data=data or publicacao.get('uploaded_at'), confirmado=False)
    elif video_id:
        item.update(situacao='publicado', data=None, confirmado=False)
    elif prod['entregue'] and arquivos['video']:
        item.update(situacao='pronto', data=None)
        item['ignorado'] = slug in fora
        faltam = [rotulo for chave, rotulo in (('srt', 'legenda'), ('capa', 'capa'), ('youtube_md', 'youtube.md'))
                  if not arquivos[chave]]
        if faltam:
            item.update(situacao='incompleto')
            item['avisos'].append('Falta: ' + ', '.join(faltam))
    elif not any(x['id'] == 'deliver' for x in prod['etapas']):
        # Contratos antigos não têm entrega registrada e o envio por aqui exige validate e deliver.
        item.update(situacao='legado', data=None)
    else:
        item.update(situacao='producao', data=None)
    if video_id:
        item.update(video_id=video_id, url='https://www.youtube.com/watch?v=' + video_id, origem=origem,
                    visualizacoes=(visto or {}).get('views'))
    if publicacao:
        assets = publicacao.get('assets') or {}
        item['envio'] = {'enviado_em': publicacao.get('uploaded_at'),
                         'legenda': (assets.get('captions') or {}).get('state'),
                         'capa': (assets.get('thumbnail') or {}).get('state'),
                         'sintetico': (publicacao.get('requested_status') or {}).get('containsSyntheticMedia'),
                         'infantil': (publicacao.get('requested_status') or {}).get('selfDeclaredMadeForKids')}
        for chave, rotulo in (('legenda', 'Legenda'), ('capa', 'Capa')):
            if item['envio'][chave] != 'sent':
                item['avisos'].append(rotulo + ' sem confirmação de envio; use "Reenviar legenda e capa".')
    if item['situacao'] == 'previsto':
        item['avisos'].append('A data agendada já passou; atualize do YouTube para confirmar.')
    return item


def desempenho(root):
    out = []
    for arquivo in sorted(Path(root).glob('desempenho/*/analytics-*.json')):
        dados = ler(arquivo, None)
        if not isinstance(dados, dict):
            continue
        pontos = []
        try:
            with arquivo.with_suffix('.csv').open(encoding='utf-8', newline='') as stream:
                pontos = [[float(r['posicao_pct']), float(r['retencao_pct'])] for r in csv.DictReader(stream)]
        except (OSError, KeyError, ValueError):
            pass
        plano = dados.get('plan') or {}
        out.append({'slug': arquivo.parent.name, 'inicio': plano.get('inicio'), 'fim': plano.get('fim'),
                    'titulo': (dados.get('video') or {}).get('title'), 'metricas': dados.get('metrics'),
                    'pontos': pontos, 'limites': dados.get('limitations') or [], 'coletado_em': dados.get('fetched_at')})
    return out


def recomendacoes(root):
    arquivos = sorted(Path(root).glob('desempenho/recomendacoes/*/recomendacoes.json'))
    dados = ler(arquivos[-1], None) if arquivos else None
    if not isinstance(dados, dict):
        return None
    return {'coletado_em': dados.get('coletado_em'), 'pesquisados': dados.get('temas_pesquisados'),
            'sem_dados': len(dados.get('sem_dados') or []), 'sem_sinal': len(dados.get('sinais_limitados') or []),
            'itens': [{'id': r.get('id'), 'titulo': r.get('titulo'), 'acontecimento': r.get('acontecimento'),
                       'multiplo': r.get('multiplo_mediano'), 'canais': r.get('canais')}
                      for r in dados.get('recomendacoes', [])]}


def carregar(root, agora=None):
    root = Path(root)
    agora = agora or dt.datetime.now(dt.timezone.utc)
    rows, erro_catalogo = catalogo_do_canal(root)
    inv = inventario(root)
    lido_em = instante((inv or {}).get('fetched_at'))
    remoto = {v['video_id']: v for v in (inv or {}).get('videos', [])}
    por_titulo = {}
    for video in remoto.values():
        por_titulo.setdefault(chave_titulo(video.get('title')), []).append(video)
    por_pasta = {}
    for row in rows:
        if row['Manifesto'] != '—':
            por_pasta[(root / row['Manifesto']).resolve().parent] = row
    fora = ignorados(root)
    lista = [episodio(root, pasta, por_pasta.get(pasta), remoto, por_titulo, agora, fora, lido_em)
             for pasta in episodios.discover(root)]
    usados = {e.get('video_id') for e in lista}
    sobras = [v for ident, v in remoto.items() if ident not in usados and v.get('availability') == 'available']
    for item in lista:
        if item['situacao'] in ('pronto', 'incompleto'):
            item['parecidos'] = parecidos(item['titulo'], item.get('duracao'), sobras)
    externos = []
    for ident, video in remoto.items():
        if ident in usados:
            continue
        situacao, data = situacao_youtube(video.get('privacy'), video.get('publish_at'), agora, lido_em)
        externos.append({'video_id': ident, 'url': video.get('url'), 'titulo': video.get('title') or ident,
                         'visualizacoes': video.get('views'),
                         'situacao': situacao if video.get('availability') == 'available' else 'desconhecido',
                         'data': video.get('publish_at') or video.get('published_at') if situacao != 'privado' else None,
                         'confirmado': situacao != 'previsto', 'externo': True, 'avisos': []})
    return {'agora': agora.isoformat(), 'episodios': lista, 'externos': externos,
            'inventario': {k: inv.get(k) for k in ('fetched_at', 'partial', 'channel')} if inv else None,
            'catalogo': [{'id': r['ID'], 'titulo': r['Título'], 'acontecimento': r.get('Acontecimento'),
                          'status': r['Status'], 'url': r['Publicação'] if r['Publicação'] != '—' else None,
                          'slug': Path(r['Manifesto']).parent.relative_to('episodios').as_posix()
                          if r['Manifesto'] != '—' else None} for r in rows],
            'erro_catalogo': erro_catalogo, 'desempenho': desempenho(root), 'recomendacoes': recomendacoes(root),
            'temas': temas.sugestoes(root),
            'autenticado': (root / '.youtube' / 'token.dpapi').is_file()}


def pasta_episodio(root, slug):
    """Só identificadores descobertos no acervo; nunca caminhos livres vindos do navegador."""
    for pasta in episodios.discover(root):
        if episodios.episode_id(root, pasta) == slug:
            return pasta
    raise ValueError('Episódio desconhecido: ' + str(slug))


def arquivo_midia(root, slug, tipo):
    if tipo not in MIDIA:
        raise ValueError('Tipo de mídia desconhecido.')
    pasta = pasta_episodio(root, slug)
    modelo, mime = MIDIA[tipo]
    caminho = (pasta / modelo.format(nome=pasta.name)).resolve()
    if caminho.parent != pasta.resolve() or not caminho.is_file():
        raise ValueError('Arquivo indisponível.')
    return caminho, mime


def textos(root, slug):
    pasta = pasta_episodio(root, slug)
    try:
        return blocks((pasta / 'youtube.md').read_text(encoding='utf-8-sig'))
    except OSError:
        return {}
