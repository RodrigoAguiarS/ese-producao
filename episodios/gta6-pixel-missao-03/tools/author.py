"""Autoria inicial do manifesto e contratos compartilhados; não executar numa retomada."""
from pathlib import Path
import json,shutil,hashlib
P=Path(__file__).resolve().parents[1];ROOT=P.parents[1];OLD=ROOT/'episodios/gta6-pixel-missao-02';SER=ROOT/'episodios/gta6-pixel-trilogia'
(P/'sources/continuity').mkdir(parents=True,exist_ok=True)
for n in ['common.py','sheets.py','check_page.mjs']:
 shutil.copy2(OLD/'tools'/n,P/'tools'/n)
for n in ['SERIES_BIBLE.md','CONTINUIDADE.md','PERSONAGENS.md','CIDADE.md','ESTILO-VISUAL.md','RECURSOS-REUTILIZAVEIS.md']:shutil.copy2(SER/n,P/'sources/continuity'/n)
m=json.loads((OLD/'episode.json').read_text(encoding='utf-8'));b={s['id']:s for s in m['steps']}
m['title']='Missão 03 — O Trem Fantasma';m['editorial_order']='Após Missão 02 e Missão 01; cronologia ficcional23:37–23:39, após Farol23:10 e antes da Parte2 às23:40.'
m['previous_episodes']=[dict(slug=f'gta6-pixel-missao-0{i}',style='pixel-rpg',record=str(ROOT/'episodios'/f'gta6-pixel-missao-0{i}'/'TREATMENT.md'),proof=str(ROOT/'episodios'/f'gta6-pixel-missao-0{i}'/'contact-sheet.jpg'),external=False) for i in [2,1]]
for x in m['exceptions']:
 if x['item']=='estilo repetido':x.update(decision='pixel-rpg exigido para a Missão03.',reason='Mesma série; novas tomadas de moto, infiltração ferroviária, registros e vigilância.')
m['exceptions'].append(dict(item='cronologia',decision='23:37–23:39; aviso de00:00 com23min de antecedência, após Farol e antes da Parte2.',reason='Preservar Missão02 às23:06, Farol23:10, Parte2 às23:40 e Fliperama23:58. O prazo não chega nesta missão.'))
m['params']['asr_prompt']='Português brasileiro. Beto, Humberto Aragão, Gaivota, trem sete, meia-noite, Projeto Oráculo, previsão três, milhares de pessoas, próxima missão, canal E Se.'
b['prepare']['inputs']=['tools/prepare.py','tools/common.py',*[str(OLD/'src/shared'/f) for f in ['px.js','font.js','ui.js','sprites.js','extra.js','chip.py']],str(OLD/'src/mission.js'),*[str(OLD/'src/scenes'/f) for f in ['alley.js','orla.js']]]
b['prepare']['outputs']=['src/shared','src/scenes','src/assets.js','sources/reuse.json']
b['direction']['inputs']=[x for x in b['direction']['inputs'] if not x.startswith('G:')]+[str(OLD/'TREATMENT.md'),str(OLD/'VALIDATION.md'),str(OLD/'validation/final-review.md')]
b['timeline']['inputs'] += ['audio/voice/words-pt.json']
b['proof']['inputs']=[x for x in b['proof']['inputs'] if not x.startswith('G:')]+[p['proof'] for p in m['previous_episodes']]
b['validate']['inputs']=[x for x in b['validate']['inputs'] if 'gta6-pixel-missao-01.mp4' not in x]+[str(OLD/'gta6-pixel-missao-02.mp4')]
b['validate']['outputs']=[x.replace('ffprobe-missao-01','ffprobe-missao-02') for x in b['validate']['outputs']]
b['continuity-check']['inputs']=['tools/continuity_check.py','tools/common.py','sources/continuity','{slug}.mp4',*[str(SER/n) for n in ['SERIES_BIBLE.md','CONTINUIDADE.md','PERSONAGENS.md','CIDADE.md','RECURSOS-REUTILIZAVEIS.md']]]
m['dependencies']['artwork']='Sprites, Gaivota, trem, racks, fontes, HUD e ambientes existentes reutilizados; novos interiores, terminal, câmera e silhueta originais; proveniência em sources/reuse.json.'
m['dependencies']['audio']='Instrumentos chip existentes, numpy/scipy/soundfile, assinatura oficial; partitura e agenda novas.'
(P/'episode.json').write_text(json.dumps(m,ensure_ascii=False,indent=2),encoding='utf-8')
files=[p for folder in [OLD,ROOT/'episodios/gta6-pixel-missao-01',*[SER/f'parte-{i}' for i in [1,2,3]]] for p in folder.rglob('*') if p.is_file() and p.suffix in ['.js','.py','.html','.json','.mp4','.md'] and not {'logs','stills'}.intersection(p.parts)]
(P/'sources/preservation.json').write_text(json.dumps({str(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in files},indent=2),encoding='utf-8')
shutil.copy2(Path(r'C:\Users\Rodri\.codex\attachments\8b151a29-6718-439b-b0df-6e0ffcc626e1\Texto colado.txt'),P/'sources/brief-original.txt')
print('Manifesto da Missão03 autorado; baseline',len(files),'arquivos anteriores.')
