from common import *
from PIL import Image,ImageOps,ImageDraw,ImageFont
T=read('timeline.json');samples=[]
for s in T['scenes']:
 end=min(s['t1'],61);samples+=[round(s['t0']+min(1.4,(end-s['t0'])*.28),3),round(s['t0']+(end-s['t0'])*.74,3)]
B={s['id']:s['t0'] for s in T['scenes']}
keys=[round(B['s03']+5.4,3),round(B['s05']+1.8,3),round(B['s07']+2.6,3)]
def span(start,n):return [round(start+i*.2,3) for i in range(n)]
critical={'primeiro-pingo':span(.4,24),'rua-alaga':span(B['s02']+.4,30),'deslizamento':span(B['s03']+2.9,24),'ponte-cede':span(B['s04']+3.8,20),'lavoura':span(B['s05']+.4,30),'apagao-corte':span(B['s06']+.6,32),'contramao':span(B['s07']+.4,26),'mare-transicoes':sorted(round(b+d,3) for b in [s['t0'] for s in T['scenes'][1:]] for d in (-.3,-.2,-.1,0,.1,.2,.3)),'outro':span(60.8,16)}
times=sorted(set(samples+keys+[0,61,63.95]+[x for v in critical.values() for x in v]))
run([ENV['node'],LIB/'core/render/still.mjs',P,*[f'{x:.3f}' for x in times],'--size','1080x1920','--out',P/'stills/proof','--prefix','f_'])
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',20)
def f(t):return P/'stills/proof'/f'f_{t:.3f}.jpg'
def sheet(files,out,cols=4,w=270,labels=None):
 imgs=[Image.open(x).convert('RGB') for x in files];h=round(1920*w/1080)+32;cv=Image.new('RGB',(cols*w,((len(imgs)+cols-1)//cols)*h),'#E8EDF0');d=ImageDraw.Draw(cv)
 for i,im in enumerate(imgs):
  im=ImageOps.contain(im,(w,h-32));x=i%cols*w;y=i//cols*h;cv.paste(im,(x,y));d.text((x+6,y+h-26),labels[i] if labels else str(i+1),font=font,fill='#20303F')
 cv.save(P/out,quality=92)
sheet([f(t) for t in samples],'contact-sheet.jpg',4,270,[f'S{i//2+1} | {t:.2f}s' for i,t in enumerate(samples)])
sheet([f(t) for t in keys],'style-proof.jpg',3,360,[f'{t:.1f}s' for t in keys])
refs=[P/'contact-sheet.jpg',LIB/'styles/iso-infographic/poster.jpg',Path(M['previous_episodes'][0]['path'])/'contact-sheet.jpg',Path(M['previous_episodes'][1]['path'])/'contact-sheet.jpg']
sheet(refs,'comparacao.jpg',2,540,['Atual','Demo iso (gramática)',M['previous_episodes'][0]['slug'],M['previous_episodes'][1]['slug']])
(P/'strips').mkdir(exist_ok=True)
for name,tt in critical.items():sheet([f(round(t,3)) for t in tt],f'strips/{name}.jpg',min(8,len(tt)),180,[f'{t:.2f}' for t in tt])
inputs=['timeline.json','outro.json','src/main.js','src/film.js','src/engine.js','index.html'];outputs=['contact-sheet.jpg','style-proof.jpg','comparacao.jpg']+[f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json',{'samples':samples,'style_frames':keys,'critical_strips':critical,'source_hashes':{x:sha(P/x) for x in inputs},'outputs':{x:sha(P/x) for x in outputs}})
print('Provas reais: 16 quadros, 3 style frames, comparação e',len(critical),'tiras de 0,2 s.')
