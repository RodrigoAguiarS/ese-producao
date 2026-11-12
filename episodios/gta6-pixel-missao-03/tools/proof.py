from sheets import *
T=read('timeline.json');samples=[]
for s in T['scenes']:
 d=min(s['t1'],61)-s['t0'];samples += [round(s['t0']+d*.26,3),round(s['t0']+d*.76,3)]
critical={'moto':[round(8+k*.2,3) for k in range(11)],'aproximacao':[round(16.6+k*.2,3) for k in range(19)],'embarque':[round(21.8+k*.2,3) for k in range(24)],'servidores':[round(28.6+k*.2,3) for k in range(13)],'registro':[round(36.6+k*.2,3) for k in range(12)],'ameaca':[round(45.2+k*.2,3) for k in range(14)],'observador':[round(50.2+k*.2,3) for k in range(16)],'vinheta':[round(60.8+k*.2,3) for k in range(16)]}
for s in T['scenes'][1:]:critical['corte-'+s['id']]=[round(s['t0']-.3+k*.1,3) for k in range(7)]
key=[18.4,23.6,46.4];times=sorted(set(samples+key+[0,60,63.95]+[t for ts in critical.values() for t in ts]))
run([ENV['node'],LIB/'core/render/still.mjs',P,*[f'{t:.3f}' for t in times],'--size','1080x1920','--out',P/'stills/proof','--prefix','f_'])
f=lambda t:P/'stills/proof'/f'f_{t:.3f}.jpg'
sheet([f(t) for t in samples],'contact-sheet.jpg',4,270,[f'S{i//2+1} | {t:.2f}s' for i,t in enumerate(samples)])
sheet([f(t) for t in key],'style-proof.jpg',3,540,[f'{t:.2f}s' for t in key])
sheet([P/'contact-sheet.jpg',LIB/'styles/pixel-rpg/poster.jpg',*[Path(x['proof']) for x in M['previous_episodes']]],'comparacao.jpg',2,780,['Missão03','Demo pixel-rpg','Missão02','Missão01'])
(P/'strips').mkdir(exist_ok=True)
for name,ts in critical.items():sheet([f(t) for t in ts],f'strips/{name}.jpg',min(8,len(ts)),216,[f'{t:.2f}s' for t in ts])
run([ENV['node'],LIB/'core/render/still.mjs',P,'0','--q','sheet=1','--size','1080x1920','--out',P/'stills/model','--prefix','model_'])
Image.open(P/'stills/model/model_0.jpg').save(P/'model-sheet.jpg',quality=95)
run([ENV['node'],P/'tools/check_page.mjs'])
write('validation/proof-index.json',dict(samples=samples,style_frames=key,critical_strips=critical,source_hashes={str(p.relative_to(P)):sha(p) for p in [P/'timeline.json',P/'outro.json',*sorted((P/'src').rglob('*.*'))]},output_hashes={str(p.relative_to(P)):sha(p) for p in [P/'contact-sheet.jpg',P/'style-proof.jpg',P/'comparacao.jpg',P/'model-sheet.jpg',*sorted((P/'strips').glob('*.jpg'))]}))
print('Provas reais:',len(samples),'quadros por cenas;',len(times),'quadros totais;',len(critical),'tiras.')
