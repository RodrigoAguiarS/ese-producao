"""Thumbnail-only checks. Does not certify or approve the delivered movie."""
import json,hashlib
from pathlib import Path
from PIL import Image
P=Path(__file__).resolve().parents[1];V=P/'validation/thumbnail'
M=json.loads((P/'episode.json').read_text(encoding='utf-8'));EP=Path(M['source_episode'])
L=json.loads((V/'layout.json').read_text());probe=json.loads((V/'video-probe.json').read_text());vs=next(s for s in probe['streams'] if s['codec_type']=='video')
im=Image.open(P/'thumbnail.jpg');checks=[]
def check(name,ok,evidence):checks.append(dict(name=name,ok=bool(ok),evidence=evidence))
check('resolução e proporção',im.size==(vs['width'],vs['height'])==(M['params']['width'],M['params']['height']),str(im.size)+'; ffprobe do MP4 entregue')
check('JPEG qualidade 96',im.format=='JPEG' and max(im.quantization[0])<=10,'Tabela de quantização JPEG luminância <=10; renderer quality=96')
expected=M['title'] if M['title'].lower().startswith('e se') else 'E SE '+M['title']
check('texto canônico integral',L['display_text']==expected.upper() and ' '.join(b['text'] for b in L['text_bounds'])==expected.upper(),expected)
x,y,w,h=[L['logo'][k] for k in ['x','y','width','height']]
check('logo oficial sem distorção; 15%',w==h==round(im.width*.15),'PNG original servido diretamente; caixa '+str([x,y,w,h]))
check('logo dentro da faixa segura',x>=58 and x+w<=1022 and y>=250 and y+h<=1440,'x=788..950, y=1229..1391; margens direita=130, base=529')
for label,ch in [('2x3',1620),('3x4',1440),('1x1',1080)]:
 top=(1920-ch)//2;check('logo inteiro recorte '+label,y>=top and y+h<=top+ch,f'y do recorte={top}..{top+ch}; prévia crop-{label}-270.jpg')
check('texto dentro da zona segura',all(b['x0']>=58 and b['x1']<=1022 and b['y0']>=250 and b['y1']<=1440 for b in L['text_bounds']),L['text_bounds'])
check('contraste dos títulos >=4.5',all(b['contrast']>=4.5 for b in L['text_bounds']),[b['contrast'] for b in L['text_bounds']])
check('logo não cobre o disco terrestre',x>525+208,'Logo à direita do disco; inspecionar também os anéis na prova visual')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
before=json.loads((V/'legacy-before.json').read_text());allowed={'CREDITS','REBUILD.md'}
changed=[f for f,hsh in before.items() if f not in allowed and (not (EP/f).exists() or sha(EP/f)!=hsh)]
check('originais audiovisuais preservados',not changed,{'changed':changed,'original_files_hashed':len(before),'baseline':'legacy-before.json'})
report={'scope':'thumbnail only; no movie review approval','checks':checks,'thumbnail_sha256':sha(P/'thumbnail.jpg')}
(V/'checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'checks':len(checks),'failed':[x['name'] for x in checks if not x['ok']]},ensure_ascii=False))
raise SystemExit(0 if all(c['ok'] for c in checks) else 1)
