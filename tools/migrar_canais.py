"""Move o canal E SE...? da raiz para canais/e_se. Uso único; sem --aplicar apenas simula.

    python -B tools/migrar_canais.py            # lista o que mudaria
    python -B tools/migrar_canais.py --aplicar  # move e ajusta caminhos

Só troca caminhos: hashes, status e aprovações dos checkpoints não são recalculados. Arquivos registrados como saída
de alguma etapa não são editados. Os originais editados vão para um zip em canais/e_se/backups/.
"""
import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET = 'canais/e_se'
DIRS = ('episodios', 'cache', 'backups', 'desempenho', 'historico', 'assets', 'logs', '.youtube')
FILES = ('MOMENTOS-HISTORICOS.md', 'YOUTUBE.md', 'PROMPT-VIDEO.md', 'PROMPT-ENVIO.md', 'PROMPT-COMENTARIOS.md',
         'client_secrets.json', 'client_secrets.json.json',
         'config/canal.json', 'config/catalogo-estilos.json', 'config/ganchos-exemplo.json',
         'config/pipeline-template.json', 'config/voice.md', 'config/yt-script.json')
COPIES = ('config/ambiente.local.json',)  # o motor mantém o seu; scripts antigos leem o do canal
CODE = {'.py', '.mjs', '.js', '.cjs', '.ps1'}

SEP = r'(?:\\\\|\\|/)'
MOVED = r'(?:(?:episodios|cache|backups|desempenho|historico|assets|logs)(?![\w.-]))'
ABSOLUTE = re.compile('(' + re.escape(ROOT.drive) + SEP + '+' + SEP.join(map(re.escape, ROOT.parts[1:])) + ')'
                      + '(' + SEP + '+)(?=' + MOVED + ')', re.I)
EPISODE_PARENT = re.compile(r'(\bP\.parents\[)1(\]\s*/\s*[\'"]tools\b)')
ROOT_TOOLS = re.compile(r'\b(ROOT|R)(\s*/\s*[\'"]tools\b)')


def adjust(text, code):
    text = ABSOLUTE.sub(lambda m: m[1] + m[2] + 'canais' + m[2] + 'e_se' + m[2], text)
    if code:
        # Só em scripts de episódio: tools/ ficou dois níveis acima da raiz do canal.
        text = EPISODE_PARENT.sub(r'\g<1>3\2', text)
        text = ROOT_TOOLS.sub(r'\1.parents[1]\2', text)
    return text


def output_files(episodes):
    """Saídas registradas em algum checkpoint: o hash delas é evidência e não pode mudar."""
    found = set()
    for state in episodes.glob('**/production-state.json'):
        for record in json.loads(state.read_text(encoding='utf-8')).get('steps', {}).values():
            found.update(os.path.normcase(os.path.normpath(p)) for p in record.get('outputs') or {})
    return found


def rewrites(episodes):
    """(arquivo, texto novo em bytes) e os que mudariam mas são saídas registradas."""
    outputs, changes, kept = output_files(episodes), [], []
    for file in sorted(episodes.rglob('*')):
        suffix = file.suffix.lower()
        state = file.name in ('production-state.json', 'episode.json')
        if not file.is_file() or not (state or suffix in CODE) or 'logs' in file.relative_to(episodes).parts:
            continue
        raw = file.read_bytes()
        try:
            text = raw.decode('utf-8')
        except UnicodeDecodeError:
            continue
        new = adjust(text, suffix in CODE)
        if new == text:
            continue
        if file.name != 'production-state.json' and os.path.normcase(os.path.normpath(str(file))) in outputs:
            kept.append(file)
        else:
            changes.append((file, new.encode('utf-8')))
    return changes, kept


def tracked(name):
    return bool(subprocess.run(['git', 'ls-files', '--', name], cwd=ROOT, capture_output=True, text=True,
                               check=True).stdout.strip())


def move(name, apply):
    source, target = ROOT / name, ROOT / TARGET / name
    if not source.exists():
        return
    if target.exists():
        raise ValueError(f'Destino já existe; conferir antes de continuar: {TARGET}/{name}')
    by_git = tracked(name)
    print(('git mv   ' if by_git else 'mover    ') + name)
    if apply:
        target.parent.mkdir(parents=True, exist_ok=True)
        if by_git:
            subprocess.run(['git', 'mv', '--', name, f'{TARGET}/{name}'], cwd=ROOT, check=True)
        else:
            os.rename(source, target)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--aplicar', action='store_true')
    args = parser.parse_args()
    sys.stdout.reconfigure(encoding='utf-8')
    for name in DIRS + FILES:
        move(name, args.aplicar)
    for name in COPIES:
        if (ROOT / name).is_file() and not (ROOT / TARGET / name).exists():
            print('copiar   ' + name)
            if args.aplicar:
                data = json.loads((ROOT / name).read_text(encoding='utf-8-sig'))
                data['shared_root'] = str(ROOT)
                (ROOT / TARGET / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    episodes = ROOT / TARGET / 'episodios'
    if not episodes.is_dir():
        episodes = ROOT / 'episodios'
    # Na simulação as saídas registradas ainda usam os caminhos antigos, iguais aos arquivos no lugar atual.
    changes, kept = rewrites(episodes)
    by_name = {}
    for file, _ in changes:
        key = file.name if file.suffix == '.json' else file.suffix
        by_name[key] = by_name.get(key, 0) + 1
    print(f'ajustar caminhos em {len(changes)} arquivo(s): {by_name}')
    print(f'sem editar (saída registrada de etapa): {len(kept)}')
    for file in kept:
        print('  ' + file.relative_to(episodes).as_posix())
    if args.aplicar and changes:
        backup = ROOT / TARGET / 'backups' / f'migracao-canais-{dt.datetime.now():%Y%m%d-%H%M%S}.zip'
        backup.parent.mkdir(exist_ok=True)
        with zipfile.ZipFile(backup, 'x', zipfile.ZIP_DEFLATED) as archive:
            for file, _ in changes:
                archive.write(file, file.relative_to(episodes).as_posix())
        for file, data in changes:
            stat = file.stat()
            file.write_bytes(data)
            os.utime(file, ns=(stat.st_atime_ns, stat.st_mtime_ns))  # o hook escolhe o episódio pela data
        print('originais: ' + backup.relative_to(ROOT).as_posix())
    if not args.aplicar:
        print('Simulação: nada foi alterado.')


if __name__ == '__main__':
    main()
