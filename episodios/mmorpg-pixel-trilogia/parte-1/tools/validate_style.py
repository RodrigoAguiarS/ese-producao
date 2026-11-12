"""Run unchanged official validators, classify only authorized profile mismatches."""
from pathlib import Path
import json
import os
import subprocess
import sys

EP=Path(__file__).resolve().parents[1];ROOT=EP.parents[2]
sys.path.insert(0,str(ROOT/'tools'))
from cache import atomic_json,digest_file
from pipeline import Pipeline
p=Pipeline(ROOT,EP)
profile=p.manifest['validation_profile']
if profile['id']!='pixel-rpg-shorts' or digest_file(EP/profile['decision'])!=profile['decision_sha256']:
    raise SystemExit('Decisão de perfil ausente ou alterada.')
full=json.loads((EP/'validation/full-transcriptions.json').read_text(encoding='utf-8'))
for key,file in [('voice','audio/narracao.wav'),('mix','audio/mix-final-aac.wav')]:
    if full[key]['audio_sha256']!=digest_file(EP/file):raise SystemExit('ASR desatualizado')
official=p.lib/'core/branding/ese-outro/tools'
commands=[('integration',[p.env['python'],'-B',str(official/'validate_integration.py'),str(EP)]),
          ('layout',[p.env['node'],str(official/'check_layout.mjs'),str(EP),'--size','1080x1920','--json',str(EP/'validation/layout-official.json')])]
statuses={}
for name,args in commands:
    r=subprocess.run(args,capture_output=True,text=True,encoding='utf-8',errors='replace',env=p.environment())
    (EP/f'validation/{name}-official.log').write_text(r.stdout+'\n'+r.stderr,encoding='utf-8')
    statuses[name]=r.returncode
    if r.returncode not in (0,1):raise SystemExit(f'Erro executando {name}; ver log')
raw_path=EP/'validation/integration-checks.json'
log=(EP/'validation/integration-official.log').read_text(encoding='utf-8')
tail_incompatible=('FileNotFoundError' in log and 'fin = frame(last=True)' in log and 'f.png' in log)
if raw_path.exists() and not tail_incompatible:
    raw=json.loads(raw_path.read_text(encoding='utf-8'))
elif tail_incompatible:
    # The unchanged official script asks ffmpeg for the final 0.04s. At 24fps
    # that interval can contain no PTS, so it crashes before writing JSON.
    # Preserve the crash and only transcribe its actually emitted PASS/FAIL rows.
    rows=[]
    for line in log.splitlines():
        if line.startswith(('PASS ','FAIL ')):
            verdict,body=line.split(' ',1)
            name,sep,detail=body.partition('  [')
            rows.append({'check':name,'ok':verdict=='PASS','detail':detail.rstrip(']') if sep else ''})
    if not rows:raise SystemExit('Validador interrompido sem medições parciais; investigar.')
    raw={'completed':False,'mp4_sha256':digest_file(EP/'parte-1.mp4'),'source':'verbatim PASS/FAIL rows from integration-official.log',
         'reason':'Official final-frame extraction uses -sseof -0.04, shorter than one 24fps frame; script crashed before JSON output.',
         'checks':rows,'unexecuted':'Official final-frame image checks; replaced by measured native checks, never marked official passes.'}
    atomic_json(raw_path,raw)
else:raise SystemExit('Validador oficial não produziu relatório; diagnosticar log, sem aprovação presumida.')
if statuses['layout']!=0:raise SystemExit('Layout oficial dos Shorts reprovado; corrigir geometria.')
allowed_prefix=('vídeo 1080','loudness integrado','pergunta final visível antes da vinheta')
bad=[c for c in raw['checks'] if not c['ok']]
unexpected=[c for c in bad if not c['check'].startswith(allowed_prefix)]
if unexpected:raise SystemExit('Falhas oficiais além do perfil: '+json.dumps(unexpected,ensure_ascii=False))
r=subprocess.run([p.env['python'],'-B',str(EP/'tools/validate_extra.py')],env=p.environment())
if r.returncode:raise SystemExit(r.returncode)
extra=json.loads((EP/'validation/extra-checks.json').read_text(encoding='utf-8'))
if not extra['checks'] or not all(c['ok'] for c in extra['checks']):raise SystemExit('Checks nativos reprovados')
report={'ok':True,'profile':'pixel-rpg-shorts','official_approved':all(v==0 for v in statuses.values()) and raw.get('completed',True),
        'official_exit_codes':statuses,'official_exceptions':bad,'official':raw,'extra':extra,
        'mp4_sha256':digest_file(EP/'parte-1.mp4'),'note':'Perfil do estilo autorizado pelo usuário. Não é aprovação do perfil vertical oficial. Escuta e revisão final são registros separados.'}
atomic_json(EP/'validation/technical-checks.json',report)
print('Verificações nativas concluídas; resultados oficiais incompatíveis preservados e classificados.')
