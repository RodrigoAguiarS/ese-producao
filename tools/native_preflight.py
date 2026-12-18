"""Episode policy adapter: preserve the shared diagnostic and apply user decision."""
# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('native_preflight.py', via_runner=True)
import json
from pathlib import Path
import sys

ROOT=Path(sys.argv[1]).resolve();HERE=Path(sys.argv[2]).resolve()
sys.path.insert(0,str(Path(__file__).resolve().parent))
from cache import atomic_json, digest_file
from pipeline import Pipeline
from preflight import preflight

p=Pipeline(ROOT,HERE)
try:
    preflight(p)
except ValueError as exc:
    print('Diagnóstico oficial preservado:',exc)
raw=json.loads((HERE/'validation/preflight.json').read_text(encoding='utf-8'))
atomic_json(HERE/'validation/preflight-official.json',raw)
allowed={'FPS compatível com o validador oficial','formato compatível com o validador oficial','alvo de loudness compatível com o validador oficial'}
bad=[c for c in raw['checks'] if not c['ok']]
profile=p.manifest.get('validation_profile',{})
decision=HERE/profile.get('decision','sources/decisao-shorts-v3.md')
authorized=(profile.get('id')=='pixel-rpg-shorts' and profile.get('decision_sha256')==digest_file(decision))
params=p.manifest['params']
style_ok=(params['width'],params['height'],params['fps'],params['lufs'])==(1080,1920,24,-14)
ok=authorized and style_ok and all(c['name'] in allowed for c in bad)
report={'ok':ok,'profile':'pixel-rpg-shorts','official_compatible':raw['ok'],
        'official_report':'validation/preflight-official.json','authorized_exceptions':bad,
        'checks':[{'name':'decisão explícita atual e íntegra','ok':authorized},
                  {'name':'Shorts vertical e cadência/paleta do estilo','ok':style_ok},
                  {'name':'demais verificações oficiais sem falha','ok':all(c['name'] in allowed for c in bad)}],
        'limits':raw['limits']+['Não representa aprovação do perfil vertical oficial; exceção explícita do usuário.']}
atomic_json(HERE/'validation/preflight.json',report)
if not ok: raise SystemExit('Perfil do estilo reprovado: decisão, parâmetros ou dependências divergentes.')
print('Perfil pixel-rpg-shorts autorizado e conferido; diferenças de FPS/loudness continuam registradas.')
