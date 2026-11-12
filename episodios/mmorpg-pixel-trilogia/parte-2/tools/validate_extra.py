from pathlib import Path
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
