"""Author manifest (not production state). Run once while authoring, before approvals."""
import json
from pathlib import Path
P = Path(__file__).resolve().parents[1]
ROOT = P.parents[1]
m = json.loads((ROOT/'config/pipeline-template.json').read_text(encoding='utf-8-sig'))
m['params'] = json.loads((P/'episode.json').read_text(encoding='utf-8-sig'))['params']
m.update(title='E se descobríssemos um oceano gigantesco escondido no interior da Terra?', style='engraving',
    editorial_order='após campo-magnetico-desaparecesse; antes dele, satelites-param-de-funcionar conforme relação explícita no TREATMENT externo (terra-com-aneis o precede); sem uso de mtime',
    previous_episodes=[
        dict(slug='campo-magnetico-desaparecesse',style='paper-lantern',record=str(ROOT/'episodios/campo-magnetico-desaparecesse/TREATMENT.md'),proof=str(ROOT/'episodios/campo-magnetico-desaparecesse/contact-sheet.jpg'),external=False),
        dict(slug='satelites-param-de-funcionar',style='cel-anime-80s',record='G:/lemo-opuscar/lemo-opuscar/output/satelites-param-de-funcionar/TREATMENT.md',proof='G:/lemo-opuscar/lemo-opuscar/output/satelites-param-de-funcionar/contact-sheet.jpg',external=True)],
    exceptions=[dict(item='loudness',decision='−16 LUFS pelo contrato oficial do canal; STYLE cita −14. Pico ≤ −1 dBTP.',reason='Divergência registrada explicitamente no tratamento; configuração padrão solicitada pelo usuário.')])
m['params'].update(width=1080,height=1920,fps=30,preferred_duration=64,scenes=8,lufs=-16,voice='pt-BR-AntonioNeural',rate='+0%',pitch='-2Hz',asr_model='small',asr_prompt='Português brasileiro. Ringwoodita, wadsleyita, hidrogênio, estrutura cristalina, minerais hidratados, fusão parcial, diamante brasileiro. Canal E Se.')
steps={s['id']:s for s in m['steps']}
assets=dict(id='assets',deps=['preflight'],inputs=['tools/prepare_assets.py'],outputs=['fonts/BodoniModa.ttf','fonts/BodoniModa-Italic.ttf','fonts/PinyonScript.ttf','fonts/OFL-bodoni.txt','fonts/OFL-pinyon.txt','sources/dependencies.json'],command=['{python}','-B','tools/prepare_assets.py'],cache={'params':[],'env':['python','node','ffmpeg'],'manifest':[]})
m['steps'].insert(3,assets)
steps['direction']['inputs'] += ['lines.json','{root}/PRODUCAO.md','{lib}/AGENTS.md','{lib}/DIRECTOR.md','{lib}/output/CATALOGO-ESTILOS-E-SE.md','{lib}/core/branding/ese-outro/README.md']+[v['record'] for v in m['previous_episodes']]
steps['direction']['cache']['params']=['preferred_duration','fps','rate','lufs']
steps['events']['deps'] += ['assets']
steps['timeline']['inputs'] += ['tools/common.py','{lib}/core/branding/ese-outro/ese-outro.js','{lib}/core/branding/ese-outro/ese-outro.config.json']
steps['timeline']['cache']['params'] += ['preferred_duration']
visual=['outro.json','fonts','{lib}/styles/engraving/demo/engine/burin.js','{lib}/styles/engraving/demo/engine/plate.js','{lib}/styles/engraving/demo/engine/wash.js','{lib}/core/branding/ese-outro/ese-outro.js','{lib}/core/branding/ese-outro/ese-outro.config.json','{lib}/core/branding/ese-outro/fonts','{lib}/assets/branding/logo-ese.png']
for sid in ['events','readcheck','proof','render']:
    steps[sid]['inputs'] += visual
steps['proof']['inputs'] += ['tools/common.py','tools/check_page.mjs','{lib}/styles/engraving/DEMO.md','{lib}/styles/engraving/STYLE.md'] + [v['proof'] for v in m['previous_episodes']]
steps['proof']['outputs'] += ['strips','validation/page-checks.json','validation/proof-index.json']
steps['visual-review']['inputs'] += ['strips','validation/page-checks.json','validation/proof-index.json']
steps['audio']['inputs'] += ['tools/common.py','{lib}/core/branding/ese-outro/audio/ese_outro_audio.py','sources/dependencies.json']
steps['audio']['outputs'] += ['validation/sound-metrics.json','audio/score-events.json']
steps['audio-review']['inputs'] += ['validation/sound-metrics.json','validation/takes-asr.json']
steps['validate']['inputs'] += ['tools/common.py','sources/dependencies.json','validation/page-checks.json','validation/proof-index.json','validation/sound-metrics.json','strips','validation/visual-review.md','{lib}/styles/engraving/STYLE.md']
steps['deliver']['inputs'] += ['validation/final-sheet.jpg']
m['dependencies']={'picture':'Canvas2D, burin.js + plate.js + wash.js imported read-only; no demo film/subjects/score imported','audio':'numpy, scipy.signal, soundfile, shared ese_outro_audio; original synthesis','voice':'edge-tts via shared voz.py','asr':'faster-whisper small int8 via shared tecnico.py; versions in sources/dependencies.json','render':'Node + playwright-core + Chrome from shared core/render; no new packages installed','fonts':'Bodoni Moda normal/italic + Pinyon Script from Google Fonts, SIL OFL, self hosted','artwork':'all original code; logo official channel asset only'}
for s in m['steps']:
    if 'cache' in s:
        for key in s['cache']:s['cache'][key]=list(dict.fromkeys(s['cache'][key]))
(P/'episode.json').write_text(json.dumps(m,ensure_ascii=False,indent=2),encoding='utf-8')
print('Manifesto autorado; nenhuma aprovação ou estado alterado.')
