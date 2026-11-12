"""Autoria do manifesto, mantém o runner revisão 2 e contratos existentes."""
import json, shutil
from pathlib import Path
P=Path(__file__).resolve().parents[1]; ROOT=P.parents[1]; OLD=ROOT/'episodios/gta6-pixel-missao-01'
(P/'sources/continuity').mkdir(parents=True,exist_ok=True)
shutil.copy2(OLD/'tools/common.py', P/'tools/common.py')
m=json.loads((OLD/'episode.json').read_text(encoding='utf-8-sig'))
m['title']='Missão 02 — A Ligação do Amanhã'
m['editorial_order']='Após Missão 01 — O Último Carregamento; antecedente editorial anterior: parte-3. Cronologia ficcional: 23:03–23:06 da noite da Parte 1.'
m['previous_episodes']=[{'slug':slug,'style':'pixel-rpg','record':str(folder/'TREATMENT.md'),'proof':str(folder/'contact-sheet.jpg'),'external':False} for slug,folder in [('gta6-pixel-missao-01',OLD),('parte-3',ROOT/'episodios/gta6-pixel-trilogia/parte-3')]]
m['params']['asr_prompt']='Português brasileiro. Beto, Porto Coral, Corvos, Brisa, caminhão vermelho, ponte, três minutos, experimento secreto, Projeto Oráculo, trem, previsão. Canal E Se.'
for x in m['exceptions']:
    if x['item']=='estilo repetido': x['decision']='pixel-rpg exigido para a Missão 02, sequência da Missão 01.'
m['dependencies']['artwork']='Primitivas e sprites da Missão 01 (proveniência sources/reuse.json), novas tomadas originais; caminhão/ponte/racks/trem em src/mission.js; nenhum ativo externo de jogos.'
by={x['id']:x for x in m['steps']}
prepare={'id':'prepare','deps':['direction'],'inputs':['tools/prepare.py','tools/common.py',*[str(OLD/'src/shared'/f'{n}.js') for n in ['px','font','ui','sprites','extra']],*[str(OLD/'src/scenes'/f'{n}.js') for n in ['lot','chase','orla','alley']],str(OLD/'tools/make_audio.py')], 'outputs':['src/shared','src/scenes','sources/reuse.json'],'command':['{python}','-B','tools/prepare.py'],'cache':{'params':[],'env':['python'],'manifest':[]}}
m['steps'].insert(1,prepare)
by['preflight']['deps']=['prepare']
by['proof']['inputs']=[x for x in by['proof']['inputs'] if not any(n in x for n in ['parte-3/contact','parte-2/contact','sources/dependencies'])]+[v['proof'] for v in m['previous_episodes']]+['C:/Windows/Fonts/arial.ttf','tools/sheets.py']
by['proof']['outputs']+=['validation/page-checks.json','validation/proof-index.json','strips','model-sheet.jpg']
by['audio']['inputs']=[x for x in by['audio']['inputs'] if x not in ['src/shared/score.json','sources/dependencies.json']]+['src/shared/chip.py','audio/voice/words-pt.json']
by['audio']['outputs']+=['validation/sound-metrics.json','audio/score-events.json']
by['validate']['inputs']=[x for x in by['validate']['inputs'] if x!='sources/dependencies.json']+['tools/sheets.py','sources/reuse.json','sources/preservation.json','C:/Windows/Fonts/arial.ttf']
for n in ['SERIES_BIBLE.md','CONTINUIDADE.md','PERSONAGENS.md','CIDADE.md','ESTILO-VISUAL.md','RECURSOS-REUTILIZAVEIS.md']:
    shutil.copy2(ROOT/'episodios/gta6-pixel-trilogia'/n,P/'sources/continuity'/n)
by['direction']['inputs'] += ['sources/continuity',str(OLD/'TREATMENT.md'),str(OLD/'VALIDATION.md')]
by['deliver']['inputs']+=['RESUMO.md','sources/reuse.json']
for step in m['steps']:
    step['inputs']=[x for x in step['inputs'] if x!='sources/dependencies.json']
    if step['id'] in ['events','readcheck','proof','render','validate']:
        step['inputs']+=['sources/reuse.json']
(P/'episode.json').write_text(json.dumps(m,ensure_ascii=False,indent=2),encoding='utf-8')
# Baseline inviolável: fontes e entregas dos episódios anteriores, docs compartilhados registrados separadamente.
import hashlib
files=[p for f in [OLD,ROOT/'episodios/gta6-pixel-trilogia/parte-1',ROOT/'episodios/gta6-pixel-trilogia/parte-2',ROOT/'episodios/gta6-pixel-trilogia/parte-3'] for p in f.rglob('*') if p.is_file() and p.suffix in ['.js','.py','.html','.json','.mp4','.md'] and 'logs' not in p.parts]
(P/'sources/preservation.json').write_text(json.dumps({str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in files},indent=2),encoding='utf-8')
print('Manifesto autorado; baseline preservado:',len(files),'arquivos.')
