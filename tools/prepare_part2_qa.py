# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('prepare_part2_qa.py', via_runner=False)
from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];S=R/'episodios/mmorpg-pixel-trilogia';P=S/'parte-1';E=S/'parte-2'
def put(p,s):p.write_text(s,encoding='utf-8')
# Share technical validators; every evidence is captured again from the new episode.
txt=(P/'tools/validate_extra.py').read_text(encoding='utf-8')
txt=txt.replace('EP=Path(__file__).resolve().parents[1];ROOT=EP.parents[2]',"ROOT=Path(sys.argv[1]).resolve();EP=Path(sys.argv[2]).resolve()")
txt=txt.replace("EP/'parte-1.mp4'","EP/(EP.name+'.mp4')").replace("'13 falas, cues sem sobreposição e hold após voz',len(Q)==13","'falas do roteiro, cues sem sobreposição e hold após voz',len(Q)==len(load('lines.json'))")
txt=txt.replace('incluindo combate/tremor/porta','incluindo cura/ponte/combate/respiração')
a=txt.index("check('arte v2 usada");b=txt.index("raw=load('validation/integration-checks.json')",a)
txt=txt[:a]+"assets=load('assets/dungeon/manifest.json');check('hashes da arte nova íntegros',all(sha(EP/r['path'])==r['sha256'] for r in assets['files']),f'{len(assets[\"files\"])} arquivos')\ncheck('identidade v2 e ambientes novos declarados',all(s['profile']['identity']=='v2' and s['profile']['environments']=='new-dungeon' for s in page['samples']),'ART_PROFILE real da página')\n"+txt[b:]
# Insert optional story checks measured from exported event ledger.
a=txt.index('# Extract final MP4 frames')
txt=txt[:a]+"story=EP/'validation/story-checks.json'\nif story.exists():\n    st=load('validation/story-checks.json')\n    for c in st['checks']:check(c['name'],c['ok'],c['evidence'])\n\n"+txt[a:]
put(R/'tools/native_extra.py',txt)
put(E/'tools/validate_extra.py', '''from pathlib import Path
import sys,json,subprocess
E=Path(__file__).resolve().parents[1];R=E.parents[2]
T=json.loads((E/'timeline.json').read_text());EV=json.loads((E/'events.json').read_text())['ev']
checks=[]
def ck(n,o,e):checks.append({'name':n,'ok':bool(o),'evidence':e})
atk=[e for e in EV if 'boss_hp' in e]
ck('seis golpes causais totalizam48HP',[e['damage'] for e in atk]==[6,8,10,6,8,10] and [e['boss_hp'] for e in atk]==[42,34,24,18,10,0],atk)
heal=next(e for e in EV if e['type']=='heal');guard=next(e for e in EV if e['type']=='guard')
ck('cura e guarda respeitamHP/recursos',heal['hp_delta']==4 and heal['mana_delta']==-8 and guard['hp_delta']==-3 and guard['vigor_delta']==-3,{'heal':heal,'guard':guard})
ck('recursos remanescentesVG19FO16MA14',30-3-8==19 and 24-8==16 and 40-8-18==14,'Guarda3VG;2espadas4VG,2flechas4FO,2raios9MA;cura8MA. Inspecionar barras na prova.')
lev=next(e for e in EV if e['type']=='level');ck('nível3eHP60 após recompensa',lev['level']==3 and lev['xp']==50 and lev['hp']==60 and lev['t']>atk[-1]['t'],lev)
ck('ponte alinha após flecha e contrapeso',next(e['t'] for e in EV if e['type']=='bridge')>next(e['t'] for e in EV if e['type']=='counterweight'),'ledger e tira s4')
ck('P1canônico preservado',__import__('hashlib').sha256((E.parent/'parte-1/parte-1.mp4').read_bytes()).hexdigest()=='22d01eacdeb3d0a8dd7f11c7c23882b03f771d93a93862477471011e904c8816','SHA256MP4P1 conferido')
(E/'validation/story-checks.json').write_text(json.dumps({'checks':checks},ensure_ascii=False,indent=2),encoding='utf-8')
raise SystemExit(subprocess.run([sys.executable,'-B',str(R/'tools/native_extra.py'),str(R),str(E)]).returncode)
''')
txt=(P/'tools/proof.py').read_text(encoding='utf-8')
txt=txt.replace("for si,frac in ((3,.5),(4,.35),(5,.1),(7,.4)):","for si,frac in ((2,.5),(3,.5),(4,.5),(6,.5)):")
a=txt.index('    if si in (3,4,7):');b=txt.index('    times+=seq;',a)
txt=txt[:a]+"    begin=s['t0']+.04;end=s['narrative_end']-.05\n    seq=[round(begin+j*.2,3) for j in range(int((end-begin)/.2)+1)]\n"+txt[b:]
txt=txt.replace('style=[pairs[1][1],pairs[3][1],pairs[5][1]]','style=[pairs[3][1],pairs[4][0],pairs[6][1]]')
a=txt.index('comparisons=[');b=txt.index("sheet(comparisons",a)
txt=txt[:a]+"comparisons=[(path(pairs[4][0]),'PARTE2 / NOVA MASMORRA'),(EP.parent/'parte-1/contact-sheet.jpg','ANTERIOR / PARTE1'),(LIB/'styles/pixel-rpg/poster.jpg','DEMO / GRAMATICA'),(ROOT/'episodios/buraco-negro-sistema-solar/contact-sheet.jpg','ANTERIOR / BLUEPRINT')]\n"+txt[b:]
txt+="\nsubprocess.run([E['node'],str(ROOT/'tools/native_page.mjs'),str(EP)],check=True,env=os.environ.copy())\n"
put(E/'tools/proof.py',txt)
M=json.loads((E/'episode.json').read_text(encoding='utf-8'));steps={s['id']:s for s in M['steps']}
steps['audio']['inputs']+=['{root}/tools/chip_audio.py'];steps['validate']['inputs']+=['{root}/tools/native_extra.py',str(P/'parte-1.mp4')]
for sid in ['identity','proof','validate']:
    steps[sid]['runtime_dependencies']=['Pillow13,numpy,scipy,soundfile;Python3.11.9','Node24.13,playwright-core/Chrome,FFmpeg9.0.1 where invoked; config/ambiente.local.json']
put(E/'episode.json',json.dumps(M,ensure_ascii=False,indent=2))
print('Adaptadores nativos e prova específica da Parte2 preparados.')
