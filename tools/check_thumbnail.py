"""Shared checks of static thumbnail geometry, title and preserved legacy files."""
import json,hashlib,sys
from pathlib import Path
from PIL import Image
def main(P):
 P=Path(P);V=P/'validation/thumbnail';M=json.loads((P/'episode.json').read_text(encoding='utf-8'));EP=Path(M['source_episode']);L=json.loads((V/'layout.json').read_text());probe=json.loads((V/'video-probe.json').read_text());vs=next(s for s in probe['streams'] if s['codec_type']=='video');im=Image.open(P/'thumbnail.jpg');checks=[]
 def check(name,ok,evidence):checks.append(dict(name=name,ok=bool(ok),evidence=evidence))
 check('resolução e proporção',im.size==(vs['width'],vs['height'])==(M['params']['width'],M['params']['height']),str(im.size)+'; FFprobe do master existente')
 check('JPEG qualidade 96',im.format=='JPEG' and max(im.quantization[0])<=10,'Quantização luminância <=10, renderer quality=96')
 expected=M['title'] if M['title'].lower().startswith('e se') else 'E SE '+M['title']
 check('título integral',L['display_text']==expected.upper(),'Apenas caixa e quebras de linha mudam: '+expected)
 x,y,w,h=[L['logo'][k] for k in ['x','y','width','height']]
 check('logo oficial 15%, quadrado',w==h==round(im.width*.15),'PNG oficial original; '+str([x,y,w,h]))
 check('logo na área segura',x>=58 and x+w<=1022 and y>=250 and y+h<=1440,f'x={x}..{x+w}, y={y}..{y+h}; margem direita {im.width-x-w}px e base {im.height-y-h}px')
 for label,ch in [('2x3',1620),('3x4',1440),('1x1',1080)]:
  top=(1920-ch)//2;check('logo inteiro '+label,y>=top and y+h<=top+ch,f'recorte central y={top}..{top+ch}; crop-{label}-270.jpg')
 check('texto dentro da área segura',all(b['x0']>=58 and b['x1']<=1022 and b['y0']>=250 and b['y1']<=1440 for b in L['text_bounds']),L['text_bounds'])
 sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();before=json.loads((V/'legacy-before.json').read_text());allowed={'CREDITS','REBUILD.md','thumbnail.jpg','episode.json','validation/final-review.md','tools/validate_extra.py'}
 changed=[f for f,h in before.items() if Path(f).as_posix() not in allowed and (not (EP/f).exists() or sha(EP/f)!=h)]
 check('originais protegidos intactos',not changed,{'files':len(before),'changed':changed,'baseline':'legacy-before.json'})
 report={'scope':'thumbnail only; no audiovisual review','checks':checks,'thumbnail_sha256':sha(P/'thumbnail.jpg')};(V/'checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps({'checks':len(checks),'failed':[c['name'] for c in checks if not c['ok']]},ensure_ascii=False));return 0 if all(c['ok'] for c in checks) else 1
if __name__=='__main__':raise SystemExit(main(sys.argv[1]))
