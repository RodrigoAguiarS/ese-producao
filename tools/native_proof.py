"""Capture the actual episode page, critical motion strips and comparisons."""
# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('native_proof.py', via_runner=True)
from pathlib import Path
import json
import os
import subprocess
from PIL import Image,ImageOps,ImageDraw

import sys
ROOT=Path(sys.argv[1]).resolve();EP=Path(sys.argv[2]).resolve();ST=json.loads((EP/'src/story.json').read_text(encoding='utf-8'))
sys.path.insert(0,str(Path(__file__).resolve().parent));import ambiente;E=ambiente.read_config(ROOT);LIB=Path(E['lemo_root'])
T=json.loads((EP/'timeline.json').read_text(encoding='utf-8'));OUT=EP/'stills/proof';OUT.mkdir(parents=True,exist_ok=True)
times=[];pairs=[]
for s in T['scenes']:
    end=s.get('narrative_end',s['t1']);d=end-s['t0']
    ts=[round(s['t0']+d*.28,3),round(s['t0']+d*.73,3)];times+=ts;pairs.append(ts)
critical=[]
for si in ST['critical']:
    frac=.5
    s=T['scenes'][si];at=s['t0']+(s['narrative_end']-s['t0'])*frac
    begin=s['t0']+.04;end=s['narrative_end']-.05
    seq=[round(begin+j*.2,3) for j in range(int((end-begin)/.2)+1)]
    times+=seq;critical.append((si,seq))
times+=[round(T['duration']-.05,3),round(T['outro']['t0']+.8,3)]+[round(T['scenes'][i]['t0']+(T['scenes'][i]['narrative_end']-T['scenes'][i]['t0'])*f,3) for i,f in ST['style_frames']]
cmd=[E['node'],str(LIB/'core/render/still.mjs'),str(EP),*[f'{t:.3f}' for t in sorted(set(times))],'--size','1080x1920','--out',str(OUT),'--prefix','p_']
subprocess.run(cmd,check=True,env=os.environ.copy())
def path(t):return OUT/f'p_{t:.3f}.jpg'
def sheet(entries,name,cols=4,w=270):
    h=round(w*16/9)+28;rows=(len(entries)+cols-1)//cols
    im=Image.new('RGB',(cols*w,rows*h),'#10121c');d=ImageDraw.Draw(im)
    for i,(p,caption) in enumerate(entries):
        a=Image.open(p).convert('RGB');a.thumbnail((w,h-28));x=i%cols*w;y=i//cols*h
        im.paste(a,(x+(w-a.width)//2,y));d.text((x+8,y+h-23),caption,fill='#edc9af')
    im.save(EP/name,quality=93)
sheet([(path(t),f'CENA {i+1} / {t:.3f}s') for i,ts in enumerate(pairs) for t in ts],'contact-sheet.jpg')
style=[round(T['scenes'][i]['t0']+(T['scenes'][i]['narrative_end']-T['scenes'][i]['t0'])*f,3) for i,f in ST['style_frames']]
sheet([(path(t),f'QUADRO REAL / {t:.3f}s') for t in style],'style-proof.jpg',cols=3,w=360)
(EP/'strips').mkdir(exist_ok=True)
for si,seq in critical:sheet([(path(t),f'{t:.3f}s') for t in seq],f'strips/s{si+1}.jpg',4,270)
comparisons=[(path(style[1]),'PARTE3 / SELO RESTAURADO'),(EP.parent/'parte-2/contact-sheet.jpg','ANTERIOR / PARTE2'),(LIB/'styles/pixel-rpg/poster.jpg','DEMO / GRAMATICA'),(EP.parent/'parte-1/contact-sheet.jpg','ANTERIOR / PARTE1')]
sheet(comparisons,'comparacao.jpg',4,270)
small=Image.open(path(pairs[2][1]));small.resize((270,480),Image.Resampling.NEAREST).save(EP/'stills/mobile-270.png')
(EP/'validation/proof-index.json').write_text(json.dumps({'pairs':pairs,'signature':style[1],'critical':critical,'outro_frames':[round(T['duration']-.05,3),round(T['outro']['t0']+.8,3)],'actual_page':True},indent=2),encoding='utf-8')
print('3 style frames, 16 scene frames, critical strips and comparisons captured from actual code.')

subprocess.run([E['node'],str(Path(__file__).with_name('native_page_v2.mjs')),str(EP)],check=True,env=os.environ.copy())
