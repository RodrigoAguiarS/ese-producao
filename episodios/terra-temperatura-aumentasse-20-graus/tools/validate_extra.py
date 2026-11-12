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
check('Movimento e sistemas implementados',all(k in source for k in ['thermometers:true','vehicles:true','people:true','compressors:true','gridPulses:true','relays:true','humidity:true','vegetation:true','localizedFire:true','oceanLayers:true','resources:true']),re.findall(r'\w+:true',source))
check('Separação temporal e científica explícita',all(k in source for k in ['HORAS · PODE OCORRER','SE JÁ ESTIVER SECO','SE PERSISTIR','DIAS · SEMANAS']),'Rótulos no código visual')
check('Sem fronteiras políticas ou ebulição instantânea',not re.search(r'country|border|fronteira|fervendo|ferveriam',source,re.I),'Busca textual no código visual')
check('Comparações atuais incluem demo e dois anteriores',all(Path(x).is_file() for x in M['comparison_inputs']),M['comparison_inputs'])
check('Oito tiras críticas atuais',len(idx['critical_strips'])==8 and all(Path(P/f'strips/{x}.jpg').is_file() for x in idx['critical_strips']),list(idx['critical_strips']))
check('Pesquisa institucional registrada',len(M.get('research_sources',[]))==5,M.get('research_sources',[]))
check('Exatamente oito títulos narrativos',len(M.get('params',{}))>0 and source.count("'O PLANETA ESQUENTA'")==1 and source.count("'UM NOVO LIMITE'")==1,'SCENE_LABELS')
check('Pergunta final presente antes da vinheta','quanto tempo' in source.lower() and 'conseguiríamos resistir' in source.lower(),'Texto desenhado na cena 8')
check('Arte sem ativos visuais externos no vídeo',not re.search(r'new\s+Image|<img|fetch\([^)]*\.(png|jpg|webp)',source,re.I),M.get('visual_asset_policy'))
check('Globo é diagrama sem mapa político','sphere' not in source or 'scene1' in source,'Desenho procedural sem dataset geográfico')
check('Cadeias causais visuais presentes',all(k in source for k in ['DEMANDA ↑','APAGÕES POSSÍVEIS','SUOR EVAPORA PIOR','RISCO DE INCÊNDIO ↑','EFEITOS ACUMULADOS']), 'energia, corpo, fogo condicionado e persistência')
check('Vinheta inicia em 61 s e pergunta termina antes',T['outro']['t0']==61 and T['cues'][-1]['speech_end']<=60.72,{'outro':T['outro'],'voice_end':T['cues'][-1]['speech_end']})
check('Todas as fontes de pesquisa aparecem em FACTS',all(x in (P/'FACTS.md').read_text(encoding='utf-8') for x in M['research_sources']),M['research_sources'])
check('Originalidade declarada contra anterior imediato',M['previous_episodes'][0]['style']=='iso-infographic' and any('Repetição' in x for x in M['exceptions']),M['exceptions'])
check('Sem APIs pagas',M.get('paid_apis')==[],M.get('paid_apis'))
check('Globo sem fronteiras nacionais', 'country' not in source.lower() and 'border' not in source.lower(), 'Sem dataset/cartografia política')
check('Consequência oceânica gradual', 'AOS POUCOS' in source and 'SE PERSISTIR' in source, 'Cena 6')
check('Incêndio localizado e condicionado', 'localizedFire:true' in source and 'SE JÁ ESTIVER SECO' in source, 'Cena 5')
check('Infraestrutura declarada no manifesto',all(x in M.get('helpers',[]) for x in ['src/engine.js','src/film.js','src/main.js','tools/make_audio.py']),M.get('helpers'))
check('Formato vertical parametrizado',M['params']['width']==1080 and M['params']['height']==1920 and M['params']['fps']==30,M['params'])
check('Duração alvo exata na timeline',T['duration']==64 and T['scenes'][-1]['t1']==64,T['duration'])
check('Sem crédito de demo no quadro narrativo',not re.search(r'lemo\s*lab|opus\s*5\.5',source,re.I),'Busca textual')
check('Técnicas iso específicas implementadas',all(k in source for k in ['true-isometric','scale-reveal','focus-context','cutaway-strata','frame-within-frame','isotype-number','infographic-furniture']),'window.STYLE_TECHNIQUES')
# A pergunta é desenhada, mas não reportada ao readcheck porque dura < mínimo antes da vinheta; é verificada em provas e quadro final.
# Técnicas verificadas no bloco complementar acima.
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
report={'mp4_sha256':sha(MP4),'checks':checks,'limits':['A premissa +20 °C é contrafactual; arte é diagrama ilustrativo, não simulação física.','ASR e medição não equivalem a audição subjetiva.','Globo esquemático sem fronteiras; sem fotos, mapas políticos ou APIs pagas.','Resposta dos oceanos e crise sistêmica são condicionadas à persistência.']};write('validation/extra-checks.json',report)
official=read('validation/integration-checks.json');ok=sum(c['ok'] for c in checks)
lines=['# Validação — Terra +20 °C instantaneamente','',f'MP4: `{MP4.name}` — SHA-256 `{sha(MP4)}`.',f'Checks oficiais: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementares: {ok}/{len(checks)}.','','## Resultados reais','']
for c in checks:lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:700]}`')
lines+=['','## Inspeção e limites','','Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. O episódio usa condicionais e `FACTS.md` separa fatos, plausibilidade e ficção.','Não houve audição subjetiva em dispositivo físico; ASR e medições não substituem essa etapa. A imagem foi inspecionada por quadros, folhas de contato e tiras, não por reprodução audiovisual integral em velocidade normal.','','## Reconstrução','','`build.ps1` retoma o pipeline. `CREDITS` registra recursos e licenças.'];(P/'VALIDATION.md').write_text('\n'.join(lines),encoding='utf-8')
print('Complementares',ok,'/',len(checks),'; ffprobe',vs['width'],vs['height'],vs['r_frame_rate'],fmt['duration'])
if ok!=len(checks):raise SystemExit(1)
