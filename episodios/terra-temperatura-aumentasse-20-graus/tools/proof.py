from common import *
from PIL import Image,ImageOps,ImageDraw,ImageFont
T=read('timeline.json');samples=[]
for s in T['scenes']:
 end=min(s['t1'],61);samples += [round(s['t0']+min(1.3,(end-s['t0'])*.25),3),round(s['t0']+(end-s['t0'])*.7,3)]
keys=[3.2,25.5,42.8];critical={'salto-termico':[.2+i*.2 for i in range(22)],'cidade-50c':[7.4+i*.2 for i in range(22)],'rede-apaga':[14.8+i*.2 for i in range(34)],'calor-umidade':[22.8+i*.2 for i in range(25)],'natureza':[30.8+i*.2 for i in range(32)],'oceano':[38.8+i*.2 for i in range(38)],'crise-global':[47.6+i*.2 for i in range(38)],'outro':[60.8+i*.2 for i in range(16)]}
times=sorted(set(samples+keys+[0,61,63.95]+[round(x,3) for v in critical.values() for x in v]))
run([ENV['node'],LIB/'core/render/still.mjs',P,*[f'{x:.3f}' for x in times],'--size','1080x1920','--out',P/'stills/proof','--prefix','f_'])
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',20)
def f(t):return P/'stills/proof'/f'f_{t:.3f}.jpg'
def sheet(files,out,cols=4,w=270,labels=None):
 imgs=[Image.open(x).convert('RGB') for x in files];h=round(1920*w/1080)+32;cv=Image.new('RGB',(cols*w,((len(imgs)+cols-1)//cols)*h),'#eee9dc');d=ImageDraw.Draw(cv)
 for i,im in enumerate(imgs):
  im=ImageOps.contain(im,(w,h-32));x=i%cols*w;y=i//cols*h;cv.paste(im,(x,y));d.text((x+6,y+h-26),labels[i] if labels else str(i+1),font=font,fill='#243044')
 cv.save(P/out,quality=92)
sheet([f(t) for t in samples],'contact-sheet.jpg',4,270,[f'S{i//2+1} | {t:.2f}s' for i,t in enumerate(samples)])
sheet([f(t) for t in keys],'style-proof.jpg',3,360,[f'{t:.1f}s' for t in keys])
refs=[P/'contact-sheet.jpg',LIB/'styles/iso-infographic/poster.jpg',Path(M['previous_episodes'][0]['path'])/'contact-sheet.jpg',Path(M['previous_episodes'][1]['path'])/'contact-sheet.jpg']
sheet(refs,'comparacao.jpg',2,540,['Atual','Demo iso (gramática)',M['previous_episodes'][0]['slug'],M['previous_episodes'][1]['slug']])
for name,tt in critical.items():sheet([f(round(t,3)) for t in tt],f'strips/{name}.jpg',min(8,len(tt)),180,[f'{t:.1f}' for t in tt])
inputs=['timeline.json','outro.json','src/main.js','src/film.js','src/engine.js','index.html'];outputs=['contact-sheet.jpg','style-proof.jpg','comparacao.jpg']+[f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json',{'samples':samples,'style_frames':keys,'critical_strips':critical,'source_hashes':{x:sha(P/x) for x in inputs},'outputs':{x:sha(P/x) for x in outputs}})
print('Provas reais: 16 quadros, 3 style frames, comparação e 8 tiras de 0,2 s.')
