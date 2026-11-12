"""Capture the actual episode page, critical motion strips and comparisons."""
from pathlib import Path
import json
import os
import subprocess
from PIL import Image,ImageOps,ImageDraw

EP=Path(__file__).resolve().parents[1];ROOT=EP.parents[2]
E=json.loads((ROOT/'config/ambiente.local.json').read_text(encoding='utf-8-sig'));LIB=Path(E['lemo_root'])
T=json.loads((EP/'timeline.json').read_text(encoding='utf-8'));OUT=EP/'stills/proof';OUT.mkdir(parents=True,exist_ok=True)
times=[];pairs=[]
for s in T['scenes']:
    end=s.get('narrative_end',s['t1']);d=end-s['t0']
    ts=[round(s['t0']+d*.28,3),round(s['t0']+d*.73,3)];times+=ts;pairs.append(ts)
critical=[]
for si,frac in ((2,.5),(3,.5),(4,.5),(6,.5)):
    s=T['scenes'][si];at=s['t0']+(s['narrative_end']-s['t0'])*frac
    begin=s['t0']+.04;end=s['narrative_end']-.05
    seq=[round(begin+j*.2,3) for j in range(int((end-begin)/.2)+1)]
    times+=seq;critical.append((si,seq))
times+=[round(T['duration']-.05,3),round(T['outro']['t0']+.8,3)]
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
style=[pairs[3][1],pairs[4][0],pairs[6][1]]
sheet([(path(t),f'QUADRO REAL / {t:.3f}s') for t in style],'style-proof.jpg',cols=3,w=360)
(EP/'strips').mkdir(exist_ok=True)
for si,seq in critical:sheet([(path(t),f'{t:.3f}s') for t in seq],f'strips/s{si+1}.jpg',4,270)
comparisons=[(path(pairs[4][0]),'PARTE2 / NOVA MASMORRA'),(EP.parent/'parte-1/contact-sheet.jpg','ANTERIOR / PARTE1'),(LIB/'styles/pixel-rpg/poster.jpg','DEMO / GRAMATICA'),(ROOT/'episodios/buraco-negro-sistema-solar/contact-sheet.jpg','ANTERIOR / BLUEPRINT')]
sheet(comparisons,'comparacao.jpg',4,270)
small=Image.open(path(pairs[2][1]));small.resize((270,480),Image.Resampling.NEAREST).save(EP/'stills/mobile-270.png')
(EP/'validation/proof-index.json').write_text(json.dumps({'pairs':pairs,'signature':pairs[5][1],'critical':critical,'outro_frames':times[-2:],'actual_page':True},indent=2),encoding='utf-8')
print('3 style frames, 16 scene frames, critical strips and comparisons captured from actual code.')

subprocess.run([E['node'],str(ROOT/'tools/native_page.mjs'),str(EP)],check=True,env=os.environ.copy())
