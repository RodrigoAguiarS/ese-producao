"""Declare consumed infrastructure and runtime provenance without changing content/state."""
import json
from pathlib import Path
P=Path(__file__).resolve().parents[1];m=json.loads((P/'episode.json').read_text(encoding='utf-8-sig'))
steps={s['id']:s for s in m['steps']}
for sid in ['events','readcheck','proof','render','validate']:
    steps[sid]['inputs']+=['{lib}/core/render/*.mjs','{lib}/node_modules/playwright-core/package.json','{lib}/node_modules/playwright-core/lib','{lib}/core/branding/ese-outro/ese-outro.config.json','{lib}/core/branding/ese-outro/fonts','{lib}/assets/branding/logo-ese.png']
for sid in ['timeline','audio','proof','validate']:
    steps[sid]['inputs']+=['tools/common.py','sources/dependencies.json']
steps['timeline']['deps']+=['assets']
steps['assets']['inputs']+=['{lib}/node_modules/playwright-core/package.json']
steps['validate']['outputs']+=['validation/final-sheet.jpg','stills/final']
for sid in steps:
    deps=[]
    if sid in ['voice','voice-check','final-asr']:deps+=['edge-tts' if sid=='voice' else 'faster-whisper + ctranslate2 + Whisper small']
    if sid in ['timeline','audio','audio-check','validate']:deps+=['numpy 2.4.6','scipy 1.17.1','soundfile 0.14.0']
    if sid in ['proof','validate']:deps+=['Pillow 13.0.0','Arial installed Windows (QA only)']
    if sid in ['events','readcheck','proof','render','validate']:deps+=['Node 24.13.0','playwright-core 1.63.0','Chrome resolved by core/render/browser.mjs','Canvas2D','Bodoni Moda + Pinyon Script + Barlow Condensed (official outro)']
    if sid in ['voice','timeline','audio-check','master','validate']:deps+=['FFmpeg 9.0.1 + ffprobe']
    steps[sid]['runtime_dependencies']=deps
    steps[sid]['inputs']=list(dict.fromkeys(steps[sid]['inputs']))
    steps[sid]['outputs']=list(dict.fromkeys(steps[sid]['outputs']))
    if 'deps' in steps[sid]:steps[sid]['deps']=list(dict.fromkeys(steps[sid]['deps']))
(P/'episode.json').write_text(json.dumps(m,ensure_ascii=False,indent=2),encoding='utf-8')
print('Inputs e dependências por etapa completos; estado preservado.')
