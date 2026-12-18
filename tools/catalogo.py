"""Catálogo local dos estilos disponíveis, gerado do índice oficial do Lemo (somente leitura).

    python tools/catalogo.py            # regenera config/catalogo-estilos.json
    python tools/catalogo.py --check    # somente leitura: falha se algum campo divergir do que o Lemo gera hoje

O catálogo editorial do Lemo (output/CATALOGO-ESTILOS-E-SE.md) cobre só parte dos estilos; aqui cada estilo aparece com a
categoria oficial, o demo e a marca `recomendacao_editorial` (se o catálogo do Lemo já tem atalhos por assunto para ele).
Estilos sem recomendação editorial continuam elegíveis: exigem leitura inteira do STYLE.md antes de entrar no tratamento.
"""
import json
import re
import sys
from pathlib import Path

import ambiente
import canais
import episodios
from cache import atomic_json, read_json, digest_file, inside

ROOT = canais.default_root()


def build(root, lib):
    readme = (lib / 'styles/README.md').read_text(encoding='utf-8')
    editorial_file = lib / 'output/CATALOGO-ESTILOS-E-SE.md'
    editorial = set(re.findall(r'`([a-z0-9][a-z0-9_-]*)`', editorial_file.read_text(encoding='utf-8'))) if editorial_file.is_file() else set()
    styles, category = [], ''
    for line in readme.splitlines():
        if line.startswith('## '):
            category = line[3:].split('·')[0].strip()
        match = re.match(r'\|\s*([^|]+?)\s*\|\s*[^|]*\|\s*\[`([a-z0-9_-]+)`\][^|]*\|\s*\*?([^|*]*)\*?\s*\|', line)
        if match and (lib / 'styles' / match.group(2) / 'STYLE.md').is_file():
            styles.append({'slug': match.group(2), 'nome': match.group(1), 'categoria': category,
                           'demo': match.group(3).strip(), 'recomendacao_editorial': match.group(2) in editorial})
    folders = sorted(p.parent.name for p in (lib / 'styles').glob('*/STYLE.md') if not p.parent.name.startswith('_'))
    missing = sorted(set(folders) - {s['slug'] for s in styles})
    for slug in missing:  # pasta sem linha no índice: ainda é um estilo disponível
        styles.append({'slug': slug, 'nome': slug, 'categoria': 'sem categoria no índice', 'demo': '',
                       'recomendacao_editorial': slug in editorial})
    return {'schema_version': 1, 'fonte': 'styles/README.md do Lemo + pastas styles/*/STYLE.md', 'total': len(styles),
            'com_recomendacao_editorial': sum(s['recomendacao_editorial'] for s in styles),
            'estilos': sorted(styles, key=lambda s: s['slug'])}


STYLE_FIELDS = ('nome', 'categoria', 'demo', 'recomendacao_editorial')
TOP_FIELDS = ('schema_version', 'fonte', 'total', 'com_recomendacao_editorial')


def compare(stored, built):
    """Diferenças entre o catálogo gravado e o derivado do Lemo: conjunto de estilos e cada campo, em ordem estável."""
    diffs = []
    for key in TOP_FIELDS:
        if stored.get(key) != built.get(key):
            diffs.append(f'{key}: gravado {stored.get(key)!r}, esperado {built.get(key)!r}')
    have = {s.get('slug'): s for s in stored.get('estilos', []) if isinstance(s, dict)}
    want = {s['slug']: s for s in built['estilos']}
    if sorted(want.keys() - have.keys()):
        diffs.append(f'faltam estilos: {sorted(want.keys() - have.keys())}')
    if sorted(have.keys() - want.keys(), key=str):
        diffs.append(f'sobram estilos: {sorted(have.keys() - want.keys(), key=str)}')
    for slug in sorted(want.keys() & have.keys()):
        for field in STYLE_FIELDS:
            if have[slug].get(field) != want[slug][field]:
                diffs.append(f'{slug}.{field}: gravado {have[slug].get(field)!r}, esperado {want[slug][field]!r}')
    if not diffs and stored != built:
        diffs.append('ordem dos estilos ou campos adicionais diferem do formato gerado')
    return diffs


def check(root, lib):
    """(ok, evidência): o catálogo local é idêntico ao que `build` gera hoje a partir do Lemo. Não escreve nada."""
    path = Path(root) / 'config/catalogo-estilos.json'
    if not path.is_file():
        return False, 'config/catalogo-estilos.json ausente; rodar python tools/catalogo.py'
    try:
        stored = read_json(path)
    except ValueError:
        return False, 'config/catalogo-estilos.json ilegível; rodar python tools/catalogo.py'
    try:
        built = build(root, Path(lib))
    except OSError as exc:
        return False, f'não foi possível ler o índice de estilos do Lemo ({exc.__class__.__name__}: {exc.filename or exc})'
    diffs = compare(stored if isinstance(stored, dict) else {}, built)
    if diffs:
        shown = '; '.join(diffs[:5]) + (f' (+{len(diffs) - 5})' if len(diffs) > 5 else '')
        return False, f'catálogo desatualizado ({len(diffs)} diferença(s)): {shown}. Rodar python tools/catalogo.py'
    return True, f'{len(built["estilos"])} estilos, campos conferidos'


MOMENTOS_COLUMNS = ('ID', 'Título', 'Acontecimento', 'Fontes', 'Status', 'Manifesto',
                    'Vídeo', 'Publicação', 'Evidência')
MOMENTOS_STATUSES = {'A CONFIRMAR', 'PENDENTE', 'EM PRODUÇÃO', 'PRODUZIDO', 'PUBLICADO'}

# Catálogo editorial de cada canal. O E SE...? não declara nada em canal.json e usa este padrão (Momentos Históricos).
# Outro canal declara a chave "catalogo" em config/canal.json. Internamente toda linha usa as chaves do padrão (ID,
# Título, Acontecimento, Fontes, Status, Manifesto, Vídeo, Publicação, Evidência); "colunas" liga cada coluna da tabela
# a uma chave interna, e as chaves que começam com "_" são preservadas sem interpretação.
DEFAULT_SPEC = {
    'arquivo': 'MOMENTOS-HISTORICOS.md', 'rotulo': 'Momentos Históricos', 'prefixo_id': 'MH',
    'colunas': {name: name for name in MOMENTOS_COLUMNS}, 'titulo': 'Título', 'prefixo_titulo': 'E se',
    'status': ['A CONFIRMAR', 'PENDENTE', 'EM PRODUÇÃO', 'PRODUZIDO', 'PUBLICADO'],
    'sem_manifesto': ['PENDENTE', 'A CONFIRMAR'], 'serie': 'momentos-historicos',
    'diretrizes': 'Diretrizes permanentes da série', 'estilo_padrao': 'hd-2d', 'busca_sufixo': ' história',
    'tema': 'acontecimento',
}


def catalog_spec(root):
    """Catálogo do canal da raiz `root`: o declarado em config/canal.json ou o padrão do E SE...?."""
    path = Path(root) / 'config/canal.json'
    declared = read_json(path).get('catalogo') if path.is_file() else None
    if not declared:
        return DEFAULT_SPEC
    spec = {**DEFAULT_SPEC, **declared}
    required = ('ID', 'Fontes', 'Status', 'Manifesto', 'Vídeo', 'Publicação', 'Evidência')
    internal = list(spec['colunas'].values())
    if (not re.fullmatch(r'[A-Z]{2,5}', spec['prefixo_id']) or any(k not in internal for k in required)
            or spec['titulo'] not in internal + ['Título'] or len(set(internal)) != len(internal)):
        raise ValueError('config/canal.json: "catalogo" inválido (prefixo_id, colunas ou titulo).')
    return spec


def id_pattern(root):
    """Regex (sem grupos) de um ID do catálogo do canal, por exemplo MH-\\d{3}."""
    return re.escape(catalog_spec(root)['prefixo_id']) + r'-\d{3}'


def format_row(root, row):
    return '| ' + ' | '.join(row[key] for key in catalog_spec(root)['colunas'].values()) + ' |'


def momentos_read(root):
    """O Markdown é a base editorial; não há uma segunda base de episódios."""
    spec = catalog_spec(root)
    label = spec['rotulo']
    text = (Path(root) / spec['arquivo']).read_text(encoding='utf-8')
    rows, keys = [], list(spec['colunas'].values())
    for line in text.splitlines():
        if not line.startswith('| ' + spec['prefixo_id'] + '-'):
            continue
        values = [v.strip() for v in line.strip().strip('|').split('|')]
        if len(values) != len(keys):
            raise ValueError(f'Colunas inválidas no catálogo {label}: ' + line[:100])
        row = dict(zip(keys, values))
        row.setdefault('Título', row[spec['titulo']])  # sem coluna de título, vale o tema; nunca é regravado
        rows.append(row)
    if not rows:
        raise ValueError(f'Catálogo {label} vazio.')
    ids, manifests = set(), set()
    for row in rows:
        if not re.fullmatch(id_pattern(root), row['ID']) or row['ID'] in ids:
            raise ValueError('ID duplicado ou numeração inválida: ' + row['ID'])
        ids.add(row['ID'])
        if row['Status'] not in spec['status'] or not row['Título'].startswith(spec['prefixo_titulo'] or ''):
            raise ValueError('Status ou título inválido: ' + row['ID'])
        if row['Manifesto'] != '—':
            if row['Manifesto'] in manifests:
                raise ValueError('Mesmo manifesto em dois episódios: ' + row['Manifesto'])
            manifests.add(row['Manifesto'])
            momentos_path(root, row['Manifesto'])
        if row['Vídeo'] != '—':
            momentos_path(root, row['Vídeo'])
        if row['Publicação'] != '—' and not re.fullmatch(r'https?://\S+', row['Publicação']):
            raise ValueError('URL de publicação inválida: ' + row['ID'])
        if row['Status'] == 'PUBLICADO' and row['Publicação'] == '—':
            raise ValueError('PUBLICADO exige URL explícita: ' + row['ID'])
        if row['Status'] not in spec['sem_manifesto'] and row['Manifesto'] == '—':
            raise ValueError('Status sem manifesto: ' + row['ID'])
    return text, rows


def momentos_path(root, value):
    path = (Path(root) / value).resolve()
    if not inside(path, Path(root) / 'episodios'):
        raise ValueError(f'Caminho {catalog_spec(root)["rotulo"]} fora de episodios/: ' + value)
    return path


def momentos_prepare(root, key):
    """Valida antes de criar pasta ou manifesto; nunca inicia uma produção."""
    spec = catalog_spec(root)
    text, rows = momentos_read(root)
    row = next((r for r in rows if r['ID'] == key), None)
    if not row:
        raise ValueError(f'ID {spec["rotulo"]} desconhecido: ' + key)
    if row['Status'] != 'PENDENTE' or row['Manifesto'] != '—':
        raise ValueError('Entrada já vinculada ou a conciliar; retome/confira o histórico: ' + key)
    for folder in episodios.discover(root):
        manifest = read_json(folder / 'episode.json')
        if manifest.get('title', '').strip().casefold() == row['Título'].strip().casefold():
            raise ValueError('Título já existe no acervo; vincule o manifesto antes de produzir: ' + key)
        series = manifest.get('serie', {})
        if isinstance(series, dict) and series.get('id') == spec['serie'] and series.get('episodio') == key:
            raise ValueError(f'Episódio {spec["rotulo"]} já vinculado em manifesto; sincronize e retome: ' + key)
    directions = re.search(r'^## ' + re.escape(spec['diretrizes']) + r'\n(.*?)(?=^## |\Z)', text, re.M | re.S)
    if not directions:
        raise ValueError(f'"{spec["diretrizes"]}" ausente no catálogo.')
    return {**row, '_diretrizes': directions.group(1).strip()}


def momentos_legacy_receipt(root, row, episode):
    """Recebimento administrativo explícito de legado; não aprova a pipeline."""
    evidence = row.get('Evidência', '')
    if not evidence.startswith('recebido-legado:'):
        return None
    folder = Path(root) / 'historico/recebimentos-legados'
    receipt_file = folder / (row['ID'] + '.json')
    if not inside(receipt_file, folder) or not receipt_file.is_file() or digest_file(receipt_file) != evidence.split(':', 1)[1]:
        return None
    receipt = read_json(receipt_file)
    if (receipt.get('kind') != 'recebimento-legado-confirmado-pelo-usuario'
            or receipt.get('catalog_id') != row['ID'] or receipt.get('manifest') != row['Manifesto']
            or receipt.get('video') != row['Vídeo']
            or receipt.get('authorization', {}).get('explicit_user_confirmation') is not True
            or not receipt['authorization'].get('note')
            or receipt.get('pipeline_approvals_created') is not False):
        return None
    publication = receipt.get('publication', {})
    ident = publication.get('video_id', '')
    url = 'https://www.youtube.com/watch?v=' + ident
    if (not re.fullmatch(r'[A-Za-z0-9_-]{11}', ident)
            or publication.get('url') != url or row['Publicação'] != url
            or publication.get('privacy') != 'public' or publication.get('upload_status') != 'processed'
            or not publication.get('channel_id') or not publication.get('checked_at')):
        return None
    video = momentos_path(root, row['Vídeo'])
    if (not inside(video, episode) or video.suffix.lower() != '.mp4' or not video.is_file()
            or video.stat().st_size != receipt.get('video_size') or digest_file(video) != receipt.get('video_sha256')):
        return None
    return video, evidence


def momentos_proof(root, row, episode, historical=False):
    """Confere evidência local; recebimento legado não cria aprovações da pipeline."""
    if row.get('Evidência', '').startswith('recebido-legado:'):
        return momentos_legacy_receipt(root, row, episode)
    state_file = episode / 'production-state.json'
    if not state_file.is_file():
        return None
    state = read_json(state_file).get('steps', {})
    if any(state.get(s, {}).get('status') != 'passed' for s in ('master', 'validate', 'deliver')):
        return None
    master = state['master'].get('outputs', {})
    videos = [(Path(p), sha) for p, sha in master.items() if Path(p).suffix.lower() == '.mp4']
    if len(videos) != 1:
        return None
    video, sha = videos[0]
    if not inside(video, episode) or not video.is_file() or digest_file(video) != sha:
        return None
    # Não basta o MP4 existir ou uma flag estar "passed": conferir relatórios entregues.
    for sid in ('validate', 'deliver'):
        outputs = state[sid].get('outputs', {})
        if not outputs or any(not inside(p, episode) or not Path(p).is_file() or digest_file(p) != h
                              for p, h in outputs.items()):
            return None
    extra = episode / 'validation/extra-checks.json'
    if not extra.is_file() or read_json(extra).get('mp4_sha256') != sha:
        return None
    archive = 'histórico:' + sha
    if historical or row['Evidência'] == archive:
        return video, archive
    # Entrega já comprovada com esta mídia: mudanças posteriores em ferramentas ou guias não a desfazem.
    current = 'pipeline:' + sha
    if row['Evidência'] == current:
        return video, current
    from pipeline import Pipeline
    p = Pipeline(root, episode)
    memo = {}
    if any(s not in p.by_id or p.inspect(s, memo)['status'] != 'passed' for s in ('validate', 'deliver')):
        return None
    return video, current


def momentos_links(root, rows):
    """Concilia vínculos em memória e verifica arquivos; não escreve catálogo ou acervo."""
    root = Path(root)
    by_id = {r['ID']: r for r in rows}
    for manifest in (folder / 'episode.json' for folder in episodios.discover(root)):
        series = read_json(manifest).get('serie', {})
        if not isinstance(series, dict) or series.get('id') != catalog_spec(root)['serie']:
            continue
        key = series.get('episodio')
        if key not in by_id:
            raise ValueError(f'Manifesto com ID {catalog_spec(root)["rotulo"]} desconhecido: ' + str(key))
        row = by_id[key]
        relative = manifest.relative_to(root).as_posix()
        if row['Manifesto'] not in ('—', relative):
            raise ValueError(f'Dois manifestos para o mesmo episódio {catalog_spec(root)["rotulo"]}: ' + key)
        row['Manifesto'] = relative
    linked = [r['Manifesto'] for r in rows if r['Manifesto'] != '—']
    if len(linked) != len(set(linked)):
        raise ValueError('Mesmo manifesto em dois episódios do catálogo.')
    for row in rows:
        if row['Manifesto'] != '—' and not momentos_path(root, row['Manifesto']).is_file():
            raise ValueError(f'Manifesto {catalog_spec(root)["rotulo"]} ausente: ' + row['Manifesto'])
    return by_id


def momentos_sync(root, import_history=False):
    """Atualiza apenas vínculo/status/evidência; preserva texto e decisões editoriais."""
    from pipeline import lock
    root = Path(root)
    spec = catalog_spec(root)
    if not (root / spec['arquivo']).exists():
        raise ValueError(spec['arquivo'] + ' ausente.')
    with lock(root):
        original, rows = momentos_read(root)
        by_id = momentos_links(root, rows)
        for row in rows:
            if row['Manifesto'] == '—':
                if row['Status'] not in spec['sem_manifesto']:
                    raise ValueError('Status sem manifesto: ' + row['ID'])
                continue
            manifest = momentos_path(root, row['Manifesto'])
            if not manifest.is_file():
                raise ValueError(f'Manifesto {spec["rotulo"]} ausente: ' + str(manifest))
            proof = momentos_proof(root, row, manifest.parent, historical=import_history)
            if proof:
                video, evidence = proof
                row.update({'Status': 'PUBLICADO' if row['Publicação'] != '—' else 'PRODUZIDO',
                            'Vídeo': video.relative_to(root).as_posix(), 'Evidência': evidence})
            else:
                row.update({'Status': 'EM PRODUÇÃO', 'Evidência': 'validação/entrega pendente'})
                # O caminho de mídia prévia permanece documentado, sem declarar conclusão.
        # Atualizar cada linha pelo ID preserva categorias, ordem, cabeçalhos e notas.
        def replace_row(match):
            row = by_id[match.group(1)]
            return format_row(root, row)
        updated = re.sub(r'^\| (' + id_pattern(root) + r') \|[^\n]*', replace_row, original, flags=re.M)
        if updated != original:
            import os
            import tempfile
            fd, name = tempfile.mkstemp(prefix=Path(spec['arquivo']).stem + '.', suffix='.tmp', dir=root)
            try:
                with os.fdopen(fd, 'w', encoding='utf-8', newline='\n') as out:
                    out.write(updated)
                    out.flush(); os.fsync(out.fileno())
                os.replace(name, root / spec['arquivo'])
            finally:
                if os.path.exists(name):
                    os.unlink(name)
        return momentos_summary(rows, root)


def momentos_summary(rows, root=None):
    spec = catalog_spec(root) if root is not None else DEFAULT_SPEC
    return {'serie': spec['rotulo'], 'episodios': len(rows),
            'status': {s: sum(r['Status'] == s for r in rows) for s in sorted(spec['status'])},
            'proximo': next(({k: r[k] for k in ('ID', 'Título', 'Acontecimento')}
                             for r in rows if r['Status'] == 'PENDENTE'), None),
            'em_producao': [r['ID'] for r in rows if r['Status'] == 'EM PRODUÇÃO']}


if __name__ == '__main__':
    try:
        lib = Path(ambiente.load(ROOT)[0]['lemo_root'])
    except ValueError as exc:
        print('ERRO: ' + str(exc), file=sys.stderr)
        sys.exit(1)
    if '--check' in sys.argv:
        ok, evidence = check(ROOT, lib)
        print(('OK ' if ok else 'FALHA ') + evidence)
        sys.exit(0 if ok else 1)
    catalog = build(ROOT, lib)
    atomic_json(ROOT / 'config/catalogo-estilos.json', catalog)
    print(f'Catálogo: {catalog["total"]} estilos ({catalog["com_recomendacao_editorial"]} com recomendação editorial).')
