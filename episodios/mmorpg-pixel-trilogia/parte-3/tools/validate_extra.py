"""Story evidence sampled from the actual page, audio ledger and immutable predecessors."""
from pathlib import Path
import json,sys,subprocess,hashlib
E=Path(__file__).resolve().parents[1];R=E.parents[2];checks=[]
def load(p):return json.loads((E/p).read_text(encoding='utf-8'))
def ck(n,o,e):checks.append({'name':n,'ok':bool(o),'evidence':e})
st=load('validation/state-samples.json');end=st['final'];ev=load('events.json')['ev']
ck('estado final medido da página coincide com tratamento',st['ok'] and end['nilo']['hp']==50 and end['nilo']['vg']==23 and end['iara']['fo']==20 and end['bren']['ma']==22,end)
guards=[e for e in ev if e['type']=='guard'];ck('duas guardas causais com8HP e3VG de custo',len(guards)==2 and all(e['delta']['nilo']=={'hp':-8,'vg':-3} for e in guards),guards)
cmd=[e for e in ev if e['type'].startswith('sync-')];seal=next(e for e in ev if e['type']=='seal')
ck('três comandos precedem o selo e sono',len(cmd)==3 and [e['flags']['pulses'] for e in cmd]==[1,3,7] and max(e['t'] for e in cmd)<seal['t'] and end['asleep'],cmd)
key=next(e for e in ev if e['type']=='key');save=next(e for e in ev if e['type']=='save');ck('chave devolvida antes do arquivo salvo',key['t']<save['t'] and not end['key'] and end['saved'],{'key':key,'save':save})
fx=load('audio/foley-events.json');ck('toda ação com estado possui foley sintetizado no mesmo instante',all(any(f['type']==e['type'] and abs(f['t']-e['t'])<1e-6 for f in fx) for e in ev if e.get('delta') or e.get('flags')),'audio/foley-events.json comparado com eventos reais')
for i,h in [(1,'22d01eacdeb3d0a8dd7f11c7c23882b03f771d93a93862477471011e904c8816'),(2,'1ef1f753d53b07d1fc0e49ed4fce070a263ec16387a32c64ee85a0f878034371')]:
    got=hashlib.sha256((E.parent/f'parte-{i}/parte-{i}.mp4').read_bytes()).hexdigest();ck(f'Parte{i} canônica preservada',got==h,got)
(E/'validation/story-checks.json').write_text(json.dumps({'checks':checks},ensure_ascii=False,indent=2),encoding='utf-8')
raise SystemExit(subprocess.run([sys.executable,'-B',str(R/'tools/native_extra_v2.py'),str(R),str(E)]).returncode)
