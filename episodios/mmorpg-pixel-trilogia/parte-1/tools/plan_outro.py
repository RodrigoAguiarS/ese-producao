"""Call the official timing planner without modifying the library."""
import json
import os
from pathlib import Path
import subprocess
import sys

here = Path(__file__).resolve().parents[1]
root = here.parents[2]
env = json.loads((root / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
manifest = json.loads((here / 'episode.json').read_text(encoding='utf-8-sig'))
params = manifest['params']
timeline = json.loads((here / 'timeline.json').read_text(encoding='utf-8'))
command = [env['node'], str(Path(env['lemo_root']) / 'core/branding/ese-outro/tools/plan.mjs'),
           '--total', str(timeline['duration']), '--duration', str(params['outro_duration']),
           '--voice-end', str(max(c['speech_end'] for c in timeline['cues']))]
result = subprocess.run(command, capture_output=True, text=True, encoding='utf-8', env=os.environ.copy())
if result.returncode:
    print(result.stderr, file=sys.stderr)
    raise SystemExit(result.returncode)
data = json.loads(result.stdout)
(here / 'validation/outro-plan.json').write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
print('Planejamento oficial atualizado pela timeline e pelo fim real da voz. Não é validação do formato.')
