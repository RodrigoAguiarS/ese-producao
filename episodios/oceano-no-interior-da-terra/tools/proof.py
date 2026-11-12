from common import *
from PIL import Image,ImageOps,ImageDraw,ImageFont
T=read('timeline.json'); samples=[]
for s in T['scenes']:
    length=min(s['t1'],61)-s['t0'];samples.extend([round(s['t0']+min(1.8,length*.3),3),round(s['t0']+length*.72,3)])
key=[2.7,19.8,40.6]
critical={}
for i,s in enumerate(T['scenes'][1:],1):critical[f'press-{i}']=[round(s['t0']-.2+k*.2,3) for k in range(5)]
critical['wash']=[round(T['scenes'][2]['t0']+2.4+k*.2,3) for k in range(9)]
critical['melt']=[round(T['scenes'][5]['t0']+2.8+k*.2,3) for k in range(10)]
critical['loupe']=[round(T['scenes'][3]['t0']+1.1+k*.2,3) for k in range(10)]
critical['outro']=[round(60.8+k*.2,3) for k in range(16)]
times=sorted(set(samples+key+[0,61,63.95]+[x for v in critical.values() for x in v]))
run([ENV['node'],LIB/'core/render/still.mjs',P,*[f'{t:.3f}' for t in times],'--size','1080x1920','--out',P/'stills/proof','--prefix','f_'])
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',22)
def f(t):return P/'stills/proof'/f'f_{t:.3f}.jpg'
def sheet(files,out,cols=4,w=270,labels=None):
    imgs=[Image.open(x).convert('RGB') for x in files];h=max(round(im.height*w/im.width) for im in imgs)+35
    canvas=Image.new('RGB',(cols*w,((len(imgs)+cols-1)//cols)*h),'#eee6d2');d=ImageDraw.Draw(canvas)
    for i,im in enumerate(imgs):
        im=ImageOps.contain(im,(w,h-35));x=i%cols*w;y=i//cols*h;canvas.paste(im,(x,y));d.text((x+8,y+h-30),labels[i] if labels else f'{i+1}',font=font,fill='#251b16')
    canvas.save(P/out,quality=93)
sheet([f(t) for t in samples],'contact-sheet.jpg',4,270,[f'S{i//2+1} | {t:.2f}s' for i,t in enumerate(samples)])
sheet([f(t) for t in key],'style-proof.jpg',3,540,[f'{t}s' for t in key])
prev=M['previous_episodes'];refs=[P/'contact-sheet.jpg',LIB/'styles/engraving/poster.jpg']+[Path(x['proof']) for x in prev]
sheet(refs,'comparacao.jpg',2,780,['Episódio atual','Demo: gravura',prev[0]['slug'],prev[1]['slug']])
(P/'strips').mkdir(exist_ok=True)
for name,tt in critical.items():sheet([f(t) for t in tt],f'strips/{name}.jpg',min(len(tt),8),216,[f'{t:.2f}s' for t in tt])
run([ENV['node'],P/'tools/check_page.mjs'])
write('validation/proof-index.json',{'samples':samples,'style_frames':key,'critical_strips':critical,'source_hashes':{str(x.relative_to(P)):sha(x) for x in [P/'timeline.json',P/'src/main.js',P/'src/drawings.js',P/'outro.json']},'outputs':{str(x.relative_to(P)):sha(x) for x in [P/'contact-sheet.jpg',P/'style-proof.jpg',P/'comparacao.jpg',*sorted((P/'strips').glob('*.jpg'))]}})
print('Provas reais: 16 quadros, 3 de estilo, comparação, 11 tiras críticas e 9 frames determinísticos.')
