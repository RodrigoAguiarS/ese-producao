"""Catálogo local dos estilos disponíveis, gerado do índice oficial do Lemo (somente leitura).

    python tools/catalogo.py            # regenera config/catalogo-estilos.json
    python tools/catalogo.py --check    # falha se o catálogo divergir das pastas styles/*/STYLE.md

O catálogo editorial do Lemo (output/CATALOGO-ESTILOS-E-SE.md) cobre só parte dos estilos; aqui cada estilo aparece com a
categoria oficial, o demo e a marca `recomendacao_editorial` (se o catálogo do Lemo já tem atalhos por assunto para ele).
Estilos sem recomendação editorial continuam elegíveis: exigem leitura inteira do STYLE.md antes de entrar no tratamento.
"""
import json
import re
import sys
from pathlib import Path

from cache import atomic_json, read_json, digest_file, inside

ROOT = Path(__file__).resolve().parents[1]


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


def check(root, lib):
    """(ok, evidência): o catálogo local lista exatamente os estilos existentes."""
    path = Path(root) / 'config/catalogo-estilos.json'
    if not path.is_file():
        return False, 'config/catalogo-estilos.json ausente; rodar python tools/catalogo.py'
    have = {s['slug'] for s in read_json(path)['estilos']}
    want = {p.parent.name for p in (Path(lib) / 'styles').glob('*/STYLE.md') if not p.parent.name.startswith('_')}
    if have != want:
        return False, f'catálogo desatualizado: faltam {sorted(want - have)[:5]}, sobram {sorted(have - want)[:5]}'
    return True, f'{len(have)} estilos'


NOBEL_COLUMNS = ('Nº', 'ID', 'Ano', 'Premiados', 'Contribuição', 'Título', 'Conteúdo',
                 'Fontes', 'Status', 'Manifesto', 'Vídeo', 'Publicação', 'Evidência')
NOBEL_STATUSES = {'PENDENTE', 'EM PRODUÇÃO', 'PRODUZIDO', 'PUBLICADO'}


def nobel_table(text):
    match = re.search(r'^## Catálogo cronológico\n(.*?)(?=^## |\Z)', text, re.M | re.S)
    if not match:
        raise ValueError('Seção Catálogo cronológico ausente.')
    return match


def nobel_read(root):
    """O Markdown é a base editorial; não há uma segunda base de episódios."""
    text = (Path(root) / 'NOBEL-FISICA.md').read_text(encoding='utf-8')
    rows = []
    for line in nobel_table(text).group(1).splitlines():
        if not re.match(r'^\| \d+ \|', line):
            continue
        values = [v.strip() for v in line.strip().strip('|').split('|')]
        if len(values) != len(NOBEL_COLUMNS):
            raise ValueError('Colunas inválidas no catálogo Nobel: ' + line[:100])
        rows.append(dict(zip(NOBEL_COLUMNS, values)))
    if not rows:
        raise ValueError('Catálogo Nobel vazio.')
    ids, manifests = set(), set()
    for number, row in enumerate(rows, 1):
        if row['ID'] in ids or int(row['Nº']) != number:
            raise ValueError('ID duplicado ou numeração inválida: ' + row['ID'])
        ids.add(row['ID'])
        if row['Status'] not in NOBEL_STATUSES or not row['Título'].startswith('E se...?'):
            raise ValueError('Status ou título inválido: ' + row['ID'])
        if not row['Fontes'].startswith('[Nobel]('):
            raise ValueError('Fonte primária ausente: ' + row['ID'])
        if row['Manifesto'] != '—':
            if row['Manifesto'] in manifests:
                raise ValueError('Mesmo manifesto em dois episódios: ' + row['Manifesto'])
            manifests.add(row['Manifesto'])
            nobel_path(root, row['Manifesto'])
        if row['Vídeo'] != '—':
            nobel_path(root, row['Vídeo'])
        if row['Publicação'] != '—' and not re.fullmatch(r'https?://\S+', row['Publicação']):
            raise ValueError('URL de publicação inválida: ' + row['ID'])
        if row['Status'] == 'PUBLICADO' and row['Publicação'] == '—':
            raise ValueError('PUBLICADO exige URL explícita: ' + row['ID'])
    if [int(r['Ano']) for r in rows] != sorted(int(r['Ano']) for r in rows):
        raise ValueError('Catálogo Nobel fora da ordem cronológica.')
    return text, rows


def nobel_path(root, value):
    path = (Path(root) / value).resolve()
    if not inside(path, Path(root) / 'episodios'):
        raise ValueError('Caminho Nobel fora de episodios/: ' + value)
    return path


def nobel_prepare(root, key):
    """Valida antes de criar pasta ou manifesto; nunca inicia uma produção."""
    text, rows = nobel_read(root)
    row = next((r for r in rows if r['ID'] == key), None)
    if not row:
        raise ValueError('ID Nobel desconhecido: ' + key)
    if row['Status'] != 'PENDENTE' or row['Manifesto'] != '—':
        raise ValueError('Episódio Nobel já vinculado; retome-o em vez de duplicar: ' + key)
    for path in (Path(root) / 'episodios').glob('*/episode.json'):
        series = read_json(path).get('serie', {})
        if isinstance(series, dict) and series.get('id') == 'a-fisica-do-nobel' and series.get('episodio') == key:
            raise ValueError('Episódio Nobel já vinculado em manifesto; sincronize e retome: ' + key)
    directions = re.search(r'^## Diretrizes permanentes da série\n(.*?)(?=^## |\Z)', text, re.M | re.S)
    if not directions:
        raise ValueError('Diretrizes permanentes da série ausentes no catálogo.')
    return {**row, '_diretrizes': directions.group(1).strip()}


def nobel_proof(root, row, episode, historical=False):
    """Lê checkpoints e hashes, sem registrar aprovações ou executar validadores."""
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
    from pipeline import Pipeline
    p = Pipeline(root, episode)
    memo = {}
    if any(s not in p.by_id or p.inspect(s, memo)['status'] != 'passed' for s in ('validate', 'deliver')):
        return None
    return video, 'pipeline:' + sha


def nobel_sync(root, import_history=False):
    """Atualiza apenas vínculo/status/evidência; preserva texto e decisões editoriais."""
    from pipeline import lock
    root = Path(root)
    if not (root / 'NOBEL-FISICA.md').exists():
        return None
    with lock(root):
        original, rows = nobel_read(root)
        by_id = {r['ID']: r for r in rows}
        for manifest in sorted((root / 'episodios').glob('*/episode.json')):
            series = read_json(manifest).get('serie', {})
            if not isinstance(series, dict) or series.get('id') != 'a-fisica-do-nobel':
                continue
            key = series.get('episodio')
            if key not in by_id:
                raise ValueError('Manifesto com ID Nobel desconhecido: ' + str(key))
            row = by_id[key]
            relative = manifest.relative_to(root).as_posix()
            if row['Manifesto'] not in ('—', relative):
                raise ValueError('Dois manifestos para o mesmo episódio Nobel: ' + key)
            row['Manifesto'] = relative
        for row in rows:
            if row['Manifesto'] == '—':
                if row['Status'] != 'PENDENTE':
                    raise ValueError('Status sem manifesto: ' + row['ID'])
                continue
            manifest = nobel_path(root, row['Manifesto'])
            if not manifest.is_file():
                raise ValueError('Manifesto Nobel ausente: ' + str(manifest))
            proof = nobel_proof(root, row, manifest.parent, historical=import_history)
            if proof:
                video, evidence = proof
                row.update({'Status': 'PUBLICADO' if row['Publicação'] != '—' else 'PRODUZIDO',
                            'Vídeo': video.relative_to(root).as_posix(), 'Evidência': evidence})
            else:
                row.update({'Status': 'EM PRODUÇÃO', 'Evidência': 'validação/entrega pendente'})
                # O caminho de mídia prévia permanece documentado, sem declarar conclusão.
        table = '\n'.join('| ' + ' | '.join(r[c] for c in NOBEL_COLUMNS) + ' |' for r in rows)
        section = nobel_table(original)
        body = re.sub(r'(?m)^\| \d+ \|.*(?:\n\| \d+ \|.*)*', lambda _: table, section.group(1))
        updated = original[:section.start(1)] + body + original[section.end(1):]
        if updated != original:
            import os
            import tempfile
            fd, name = tempfile.mkstemp(prefix='NOBEL-FISICA.', suffix='.tmp', dir=root)
            try:
                with os.fdopen(fd, 'w', encoding='utf-8', newline='\n') as out:
                    out.write(updated)
                    out.flush(); os.fsync(out.fileno())
                os.replace(name, root / 'NOBEL-FISICA.md')
            finally:
                if os.path.exists(name):
                    os.unlink(name)
        return nobel_summary(rows)


def nobel_summary(rows):
    return {'serie': 'A Física do Nobel', 'episodios': len(rows),
            'status': {s: sum(r['Status'] == s for r in rows) for s in sorted(NOBEL_STATUSES)},
            'proximo': next(({k: r[k] for k in ('Nº', 'ID', 'Ano', 'Título')}
                             for r in rows if r['Status'] == 'PENDENTE'), None),
            'em_producao': [r['ID'] for r in rows if r['Status'] == 'EM PRODUÇÃO']}


if __name__ == '__main__':
    lib = Path(read_json(ROOT / 'config/ambiente.local.json')['lemo_root'])
    if '--check' in sys.argv:
        ok, evidence = check(ROOT, lib)
        print(('OK ' if ok else 'FALHA ') + evidence)
        sys.exit(0 if ok else 1)
    catalog = build(ROOT, lib)
    atomic_json(ROOT / 'config/catalogo-estilos.json', catalog)
    print(f'Catálogo: {catalog["total"]} estilos ({catalog["com_recomendacao_editorial"]} com recomendação editorial).')
