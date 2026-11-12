"""Ajudantes locais do episódio. A biblioteca é localizada por LEMO_OPUSCAR_HOME ou pela configuração (somente leitura)."""
import hashlib
import json
import os
import subprocess
from pathlib import Path

P = Path(__file__).resolve().parents[1]
ROOT = next(p for p in P.parents if (p / 'config/ambiente.local.json').is_file())
ENV = json.loads((ROOT / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB = Path(os.environ.get('LEMO_OPUSCAR_HOME', ENV['lemo_root']))
M = json.loads((P / 'episode.json').read_text(encoding='utf-8-sig'))
SR = 48000


def read(name):
    return json.loads((P / name).read_text(encoding='utf-8-sig'))


def write(name, obj):
    out = P / name
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding='utf-8')


def run(args, **kw):
    r = subprocess.run([str(x) for x in args], cwd=P, capture_output=True, text=True, encoding='utf-8', errors='replace', **kw)
    if r.returncode:
        print(r.stdout[-3000:])
        print(r.stderr[-3000:])
        raise RuntimeError('Falha: ' + ' '.join(str(a) for a in args[:3]))
    return r


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def probe(path):
    f = Path(ENV['ffmpeg'])
    fp = f.with_name('ffprobe.exe' if os.name == 'nt' else 'ffprobe')
    return json.loads(run([fp, '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]).stdout)
