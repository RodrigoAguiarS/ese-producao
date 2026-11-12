import math,re,numpy as np,soundfile as sf
from PIL import Image,ImageOps,ImageDraw,ImageFont
from common import *
T=read('timeline.json');EV=read('events.json')['ev'];MP4=P/(P.name+'.mp4');checks=[]
def check(name,ok,evidence):checks.append({'name':name,'ok':bool(ok),'evidence':evidence})
idx=read('validation/proof-index.json');sound=read('validation/sound-metrics.json');full=read('validation/full-transcriptions.json')
check('Provas correspondem às fontes atuais',all(sha(P/n)==h for n,h in idx['source_hashes'].items()),idx['source_hashes'])
check('Folhas/tiras correspondem às provas',all(sha(P/n)==h for n,h in idx['outputs'].items()),list(idx['outputs']))
check('Exatamente oito cenas contíguas',len(T['scenes'])==8 and T['scenes'][0]['t0']==0 and T['scenes'][-1]['t1']==64 and all(a['t1']==b['t0'] for a,b in zip(T['scenes'],T['scenes'][1:])),T['scenes'])
check('Vinheta oficial nos últimos três segundos da cena 8',T['outro']['t0']==61 and T['scenes'][-1]['t0']<61 and T['scenes'][-1]['t1']==64,T['outro'])
check('Legendas com cauda após fala',all(c['t1']>c['speech_end'] and c['t1']<=61 for c in T['cues']),[(c['id'],c['t0'],c['speech_end'],c['t1']) for c in T['cues']])
source='\n'.join((P/x).read_text(encoding='utf-8') for x in ['src/main.js','src/film.js','index.html'])
check('Movimento urbano implementado',all(k in source for k in ['vehicles:true','signals:true','pulses:true','utilities:true','people:true','cascade:true']),re.findall(r'\w+:true',source))
check('Técnicas iso específicas implementadas',all(k in source for k in ['true-isometric','scale-reveal','focus-context','cutaway-strata','tracked-route','infographic-furniture']),'window.STYLE_TECHNIQUES')
for name,h in sound['audio_sha256'].items():check('Stem atual: '+name,sha(P/'audio'/f'{name}.wav')==h,h)
stems=[]
for n in ['narracao','musica','efeitos','ambiencia']:
 x,sr=sf.read(P/'audio'/f'{n}.wav',always_2d=True);stems.append(x)
mix,sr=sf.read(P/'audio/mix.wav',always_2d=True);err=float(np.max(np.abs(sum(stems)-mix)))
check('Mix corresponde à soma dos quatro stems',err<1e-5,err)
check('ASR atual da voz e mix',full['voice']['audio_sha256']==sha(P/'audio/narracao.wav') and full['mix']['audio_sha256']==sha(P/'audio/mix-final-aac.wav'),{k:v['similarity'] for k,v in full.items()})
probe_data=probe(MP4);vs=next(x for x in probe_data['streams'] if x['codec_type']=='video');fmt=probe_data['format'];check('ffprobe: 1080×1920, 30 fps, 64 s',vs['width']==1080 and vs['height']==1920 and vs['r_frame_rate']=='30/1' and abs(float(fmt['duration'])-64)<.06,{'width':vs['width'],'height':vs['height'],'fps':vs['r_frame_rate'],'duration':fmt['duration']})
# Extrair quadros reais do MP4, inclusive a vinheta.
fdir=P/'stills/final';times=[0,4,8,12,16,20,24,28,32,36,40,44,48,52,56,60,61,62,63.95];files=[]
for t in times:
 f=fdir/f'{t:.2f}.jpg';run([ENV['ffmpeg'],'-y','-v','error','-ss',t,'-i',MP4,'-frames:v','1',f]);files.append(f)
w=216;h=414;cv=Image.new('RGB',(w*5,h*math.ceil(len(files)/5)),'#eee9dc');d=ImageDraw.Draw(cv);font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18)
for i,(f,t) in enumerate(zip(files,times)):
 im=ImageOps.contain(Image.open(f).convert('RGB'),(w,384));x=i%5*w;y=i//5*h;cv.paste(im,(x,y));d.text((x+5,y+387),f'{t:.2f}s',font=font,fill='#243044')
cv.save(P/'validation/final-sheet.jpg',quality=93);check('Quadros finais verticais extraídos do MP4',all(Image.open(f).size==(1080,1920) for f in files),times)
check('Sem crédito de demo no código narrativo',not re.search(r'lemo\s*lab|opus\s*5\.5',source,re.I),'Busca textual')
report={'mp4_sha256':sha(MP4),'checks':checks,'limits':['Arte é diagrama ilustrativo, não simulação física.','ASR e medição não equivalem a audição subjetiva.','Sem mapas geográficos, fotos ou APIs pagas.']};write('validation/extra-checks.json',report)
official=read('validation/integration-checks.json');ok=sum(c['ok'] for c in checks)
lines=['# Validação — IA controlando todas as cidades','',f'MP4: `{MP4.name}` — SHA-256 `{sha(MP4)}`.',f'Checks oficiais: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementares: {ok}/{len(checks)}.','','## Resultados reais','']
for c in checks:lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:700]}`')
lines+=['','## Inspeção e limites','','Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. O episódio usa condicionais e `FACTS.md` separa fatos, plausibilidade e ficção.','Não houve audição subjetiva em dispositivo físico; ASR e medições não substituem essa etapa. A imagem foi inspecionada por quadros, folhas de contato e tiras, não por reprodução audiovisual integral em velocidade normal.','','## Reconstrução','','`build.ps1` retoma o pipeline. `CREDITS` registra recursos e licenças.'];(P/'VALIDATION.md').write_text('\n'.join(lines),encoding='utf-8')
print('Complementares',ok,'/',len(checks),'; ffprobe',vs['width'],vs['height'],vs['r_frame_rate'],fmt['duration'])
if ok!=len(checks):raise SystemExit(1)
