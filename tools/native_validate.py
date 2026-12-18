"""Run unchanged official validators, classify only authorized profile mismatches."""
# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('native_validate.py', via_runner=True)
from pathlib import Path
import json
import os
import subprocess
import sys

ROOT=Path(sys.argv[1]).resolve();EP=Path(sys.argv[2]).resolve()
sys.path.insert(0,str(Path(__file__).resolve().parent))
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
    raw={'completed':False,'mp4_sha256':digest_file(EP/(EP.name+'.mp4')),'source':'verbatim PASS/FAIL rows from integration-official.log',
         'reason':'Official final-frame extraction uses -sseof -0.04, shorter than one 24fps frame; script crashed before JSON output.',
         'checks':rows,'unexecuted':'Official final-frame image checks; replaced by measured native checks, never marked official passes.'}
    atomic_json(raw_path,raw)
else:raise SystemExit('Validador oficial não produziu relatório; diagnosticar log, sem aprovação presumida.')
if statuses['layout']!=0:raise SystemExit('Layout oficial dos Shorts reprovado; corrigir geometria.')
allowed_prefix=('vídeo 1080','loudness integrado')
bad=[c for c in raw['checks'] if not c['ok']]
unexpected=[c for c in bad if not c['check'].startswith(allowed_prefix)]
if unexpected:raise SystemExit('Falhas oficiais além do perfil: '+json.dumps(unexpected,ensure_ascii=False))
r=subprocess.run([p.env['python'],'-B',str(EP/'tools/validate_extra.py')],env=p.environment())
if r.returncode:raise SystemExit(r.returncode)
extra=json.loads((EP/'validation/extra-checks.json').read_text(encoding='utf-8'))
if not extra['checks'] or not all(c['ok'] for c in extra['checks']):raise SystemExit('Checks nativos reprovados')
report={'ok':True,'profile':'pixel-rpg-shorts','official_approved':all(v==0 for v in statuses.values()) and raw.get('completed',True),
        'official_exit_codes':statuses,'official_exceptions':bad,'official':raw,'extra':extra,
        'mp4_sha256':digest_file(EP/(EP.name+'.mp4')),'note':'Perfil do estilo autorizado pelo usuário. Não é aprovação do perfil vertical oficial. Escuta e revisão final são registros separados.'}
atomic_json(EP/'validation/technical-checks.json',report)
passed=sum(c['ok'] for c in extra['checks']);total=len(extra['checks'])
partial=sum(c['ok'] for c in raw['checks']);nraw=len(raw['checks'])
layout=json.loads((EP/'validation/layout-official.json').read_text(encoding='utf-8'))
summary=f'''# Validação da {EP.name}

Master: {EP.name}.mp4. SHA256 `{report['mp4_sha256']}`.

Resultado do perfil autorizado pixel-rpg-shorts: {passed}/{total} checks nativos passaram. MP4 H264,1080×1920,24fps,AAC48kHz; duração {extra['duration']:.3f}s, 8 a 12 capítulos/cenas, loudness {extra['lufs']}LUFS, true peak {extra['true_peak']}dBTP. Fontes narrativas180×320×6; cores,pixels,determinismo,legibilidade e zonas seguras verificados na página real. Todos os WAVs finitos,sem clipping e com duração integral. SRT deriva dos mesmos cues; silêncio real inclui as caudas.

Layout oficial: {sum(e['ok'] for e in layout['elements'])}/{len(layout['elements'])} elementos passaram. Integração oficial: {partial}/{nraw} medições emitidas positivas, relatório concluído={raw.get('completed',True)}. Exceções reais: {', '.join(c['check'] for c in bad)}. O validador intacto fixa30fps/−16LUFS e seu seek final−0,04s pode não conter um frame24fps. Logs, resultados parciais e erro são preservados em validation/integration-official.log e integration-checks.json; não são aprovação oficial completa. Conferência independente do último quadro usa duration−0,05s e compara duration−0,4s.

ASR por tomada e da voz/mix pósAAC executados, com hashes atuais. Diagnóstico numérico/lexical em validation/voice-diagnosis.md. Provas reais e tiras em0,2s, folha do MP4 em intervalos2s e último quadro extraídos para revisão. P1 canônica preservada por SHA256.

Alcance: aprovação técnica do perfil solicitado; não é aprovação estética do usuário. Revisões visual/audio/final são documentos separados e identificam o que foi realmente inspecionado. Não houve escuta humana nem reprodução contínua com som. Audição do MP4 permanece pendente antes de publicar.

Relatórios: validation/extra-checks.json,technical-checks.json,page-checks.json,layout-official.json,readcheck.json,audio-checks.json,full-transcriptions.json. Logs completos em logs/. Fontes, créditos e reconstrução acompanham a entrega.
'''
(EP/'VALIDATION.md').write_text(summary,encoding='utf-8')
print('Verificações nativas concluídas; resultados oficiais incompatíveis preservados e classificados.')
