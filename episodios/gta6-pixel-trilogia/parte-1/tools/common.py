import json, os, subprocess, hashlib
from pathlib import Path

P = Path(__file__).resolve().parents[1]
ROOT = next(p for p in P.parents if (p / 'config/ambiente.local.json').is_file())
ENV = json.loads((ROOT / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB = Path(os.environ.get('LEMO_OPUSCAR_HOME', ENV['lemo_root']))
M = json.loads((P / 'episode.json').read_text(encoding='utf-8-sig'))


def read(name):
    return json.loads((P / name).read_text(encoding='utf-8-sig'))


def write(name, obj):
    out = P / name
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding='utf-8')


def run(args, **kw):
    r = subprocess.run([str(x) for x in args], cwd=P, capture_output=True, text=True, encoding='utf-8', errors='replace', **kw)
    if r.returncode:
        print(r.stdout)
        print(r.stderr)
        raise RuntimeError('Falha: ' + str(args[0]))
    return r


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()
