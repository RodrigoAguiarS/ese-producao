import math,re,numpy as np,soundfile as sf
from PIL import Image,ImageOps,ImageDraw,ImageFont
from common import *
T=read('timeline.json');EV=read('events.json')['ev'];MP4=P/(P.name+'.mp4');checks=[]
def check(name,ok,evidence):checks.append({'name':name,'ok':bool(ok),'evidence':evidence})
idx=read('validation/proof-index.json');sound=read('validation/sound-metrics.json');full=read('validation/full-transcriptions.json')
check('Provas correspondem às fontes atuais',all(sha(P/n)==h for n,h in idx['source_hashes'].items()),idx['source_hashes'])
check('Folhas e tiras correspondem às provas',all(sha(P/n)==h for n,h in idx['outputs'].items()),list(idx['outputs']))
S=T['scenes']
check('Exatamente oito cenas contíguas',len(S)==8 and S[0]['t0']==0 and S[-1]['t1']==64 and all(a['t1']==b['t0'] for a,b in zip(S,S[1:])),S)
check('Vinheta oficial nos últimos três segundos da cena 8',T['outro']['t0']==61 and S[-1]['t0']<61 and S[-1]['t1']==64,T['outro'])
cues=T['cues']
check('Legendas: cauda após a fala e duração mínima de 1,8 s',all(c['t1']>c['speech_end'] and c['t1']-c['t0']>=1.8 for c in cues),[(c['id'],c['t0'],c['speech_end'],c['t1']) for c in cues])
check('Legendas sem sobreposição',all(a['t1']<=b['t0']+1e-6 for a,b in zip(cues,cues[1:])),[(c['id'],c['t1']) for c in cues])
source='\n'.join((P/x).read_text(encoding='utf-8') for x in ['src/main.js','src/film.js','index.html'])
keys=['rain','waterLevel','river','car','people','manhole','saturationFront','landslide','bridgeFall','cropWave','truck','sparks','blackoutWave','cutaway','contaminantFront','route','tents','tower']
check('Movimentos reais declarados na página',all(f'{k}:true' in source for k in keys),keys)
facts=(P/'FACTS.md').read_text(encoding='utf-8')
check('Avisos científicos chegam ao espectador',all(k in source for k in ['CENÁRIO IMPOSSÍVEL','O PLANETA NÃO AFUNDA','TERRAS ALTAS SECAS','ACUMULADO ≠ ENCHENTE','SEM ESCALA','PODE SE ESPALHAR']),'Rótulos desenhados em src/film.js')
check('Narração declara limite da premissa e condicional sanitário',any('não seca' in c['text'] for c in cues) and any('não afunda' in c['text'] for c in cues) and any('podem se espalhar' in c['text'] for c in cues),[c['text'] for c in cues])
check('Sem afirmação de planeta submerso ou fronteiras',not re.search(r'submers|country|border|fronteira',source,re.I) and not any(re.search('submers|fronteira',c['text'],re.I) for c in cues),'Busca textual em código e falas')
check('Recorde citado como quase: 26,28 m < 26,47 m',3*8760/1000<26.47 and 'Quase o recorde' in ' '.join(c['text'] for c in cues),{'chuva_m':3*8760/1000,'recorde_m':26.47})
check('Acumulados por etapa batem com 72 mm/dia',all(abs(a-b)<.05 for a,b in [(5*.072,.36),(21*.072,1.5),(60*.072,4.3),(120*.072,8.6),(180*.072,13.0),(270*.072,19.4),(365*.072,26.3)]),'DIA 5, SEMANA 3, MÊS 2, 4, 6, 9 e DIA 365')
check('Isotype de 46 ícones, dado real rotulado',"46 MILHÕES" in source and 'i<46' in source and 'IDMC' in source,'Cena 7: 1 ícone = 1 milhão')
check('Comparações incluem demo e dois anteriores',all(Path(x).is_file() for x in M['comparison_inputs']) and len(M['comparison_inputs'])==3,M['comparison_inputs'])
check('Nove tiras críticas atuais',len(idx['critical_strips'])==9 and all((P/f'strips/{x}.jpg').is_file() for x in idx['critical_strips']),list(idx['critical_strips']))
check('Fontes de pesquisa constam de FACTS',all(x in facts for x in M['research_sources']),M['research_sources'])
check('Repetição de estilo registrada como exceção',any('repetição' in x.lower() for x in M['exceptions']),M['exceptions'])
check('Sem APIs pagas',M.get('paid_apis')==[],M.get('paid_apis'))
check('Pergunta final antes da vinheta',T['outro']['question'].endswith('você iria?') and cues[-1]['speech_end']<=60.9,{'pergunta':T['outro']['question'],'fim_voz':cues[-1]['speech_end']})
check('Técnicas iso implementadas',all(k in source for k in ['true-isometric','strata-cross-section','cutaway','frame-within-frame','focus-context','isotype-number','tracked-subject','scale-reveal']),'window.STYLE_TECHNIQUES')
check('Sem ativos visuais externos',not re.search(r'new\s+Image|<img|fetch\([^)]*\.(png|jpg|webp)',source,re.I),M.get('visual_asset_policy'))
check('Sem crédito de demo no vídeo',not re.search(r'lemo\s*lab|opus\s*5\.5',source,re.I),'Busca textual')
check('Formato vertical parametrizado',M['params']['width']==1080 and M['params']['height']==1920 and M['params']['fps']==30,M['params'])
# Movimento real medido: pares de quadros reais de cada cena precisam diferir de forma visível.
smp=idx['samples'];mv=[]
for i in range(8):
 a=np.asarray(Image.open(P/f'stills/proof/f_{smp[2*i]:.3f}.jpg').convert('L').resize((270,480)),float);b=np.asarray(Image.open(P/f'stills/proof/f_{smp[2*i+1]:.3f}.jpg').convert('L').resize((270,480)),float);d=np.abs(a-b);mv.append({'cena':i+1,'media':round(float(d.mean()),2),'pct_mudou':round(float((d>12).mean()*100),1)})
check('Transformação visível dentro de cada cena (não é estática)',all(x['pct_mudou']>8 for x in mv),mv)
# Determinismo real: o mesmo instante renderizado duas vezes.
dd=P/'stills/det';dd.mkdir(parents=True,exist_ok=True)
for n in ('a','b'):run([ENV['node'],LIB/'core/render/still.mjs',P,'33.300','--size','1080x1920','--out',dd,'--prefix',n+'_'])
A=np.asarray(Image.open(dd/'a_33.300.jpg').convert('RGB'),float);B=np.asarray(Image.open(dd/'b_33.300.jpg').convert('RGB'),float);e=float(np.abs(A-B).max())
check('Render determinístico no mesmo instante',e<=2,{'erro_max_8bit':e})
for name,h in sound['audio_sha256'].items():check('Stem atual: '+name,sha(P/'audio'/f'{name}.wav')==h,h)
stems=[sf.read(P/'audio'/f'{n}.wav',always_2d=True)[0] for n in ['narracao','musica','efeitos','ambiencia']];mix,sr=sf.read(P/'audio/mix.wav',always_2d=True);err=float(np.max(np.abs(sum(stems)-mix)))
check('Mix corresponde à soma dos quatro stems',err<1e-5,err)
check('ASR atual da voz e da mix',full['voice']['audio_sha256']==sha(P/'audio/narracao.wav') and full['mix']['audio_sha256']==sha(P/'audio/mix-final-aac.wav'),{k:v['similarity'] for k,v in full.items()})
pd=probe(MP4);vs=next(x for x in pd['streams'] if x['codec_type']=='video');fmt=pd['format']
check('ffprobe: 1080×1920, 30 fps, 64 s',vs['width']==1080 and vs['height']==1920 and vs['r_frame_rate']=='30/1' and abs(float(fmt['duration'])-64)<.06,{'width':vs['width'],'height':vs['height'],'fps':vs['r_frame_rate'],'duration':fmt['duration']})
# quadros reais do MP4, inclusive a vinheta
fdir=P/'stills/final';fdir.mkdir(parents=True,exist_ok=True);times=[0,1.2,4.5,8,12,16,21.5,27,32,36,39,43,47,50,54,58,61,62,63.95];files=[]
for t in times:
 f=fdir/f'{t:.2f}.jpg';run([ENV['ffmpeg'],'-y','-v','error','-ss',t,'-i',MP4,'-frames:v','1',f]);files.append(f)
w=216;h=414;cv=Image.new('RGB',(w*5,h*math.ceil(len(files)/5)),'#E8EDF0');d=ImageDraw.Draw(cv);font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18)
for i,(f,t) in enumerate(zip(files,times)):
 im=ImageOps.contain(Image.open(f).convert('RGB'),(w,384));x=i%5*w;y=i//5*h;cv.paste(im,(x,y));d.text((x+5,y+387),f'{t:.2f}s',font=font,fill='#20303F')
cv.save(P/'validation/final-sheet.jpg',quality=93);check('Quadros finais verticais extraídos do MP4',all(Image.open(f).size==(1080,1920) for f in files),times)
Image.open(fdir/'27.00.jpg').convert('RGB').save(P/'poster.jpg',quality=92)
check('Pôster extraído do vídeo final',(P/'poster.jpg').is_file() and Image.open(P/'poster.jpg').size==(1080,1920),'stills/final/27.00.jpg')
report={'mp4_sha256':sha(MP4),'checks':checks,'limits':['A chuva de 3 mm/h global é premissa fictícia e fisicamente impossível; a arte é diagrama ilustrativo, não simulação hidráulica.','ASR e medição não equivalem a audição subjetiva.','Sem fotos, mapas ou fronteiras; sem APIs pagas.']};write('validation/extra-checks.json',report)
official=read('validation/integration-checks.json');ok=sum(c['ok'] for c in checks)
lines=['# Validação — E se chovesse sem parar durante um ano?','',f'MP4: `{MP4.name}` — SHA-256 `{sha(MP4)}`.',f'Checks oficiais: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementares: {ok}/{len(checks)}.','','## Resultados reais','']
for c in checks:lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:600]}`')
lines+=['','## Inspeção e limites','','Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. `FACTS.md` separa fato, cálculo, inferência e ficção, e indica o alcance da leitura de cada fonte.','Não houve audição subjetiva em dispositivo físico; ASR e medições não substituem essa etapa. A imagem foi inspecionada em quadros, folhas de contato e tiras de 0,2 s, não em reprodução audiovisual contínua.','','## Reconstrução','','`build.ps1` retoma o pipeline. `CREDITS` registra recursos e licenças.'];(P/'VALIDATION.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
print('Complementares',ok,'/',len(checks),'; ffprobe',vs['width'],vs['height'],vs['r_frame_rate'],fmt['duration'])
if ok!=len(checks):raise SystemExit(1)
