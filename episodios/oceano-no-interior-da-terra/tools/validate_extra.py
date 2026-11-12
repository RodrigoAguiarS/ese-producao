import math,re,numpy as np,soundfile as sf
from PIL import Image,ImageOps,ImageDraw,ImageFont
from common import *
T=read('timeline.json');EV=read('events.json')['ev'];MP4=P/(P.name+'.mp4');checks=[]
def check(name,ok,evidence):checks.append(dict(name=name,ok=bool(ok),evidence=evidence))
idx=read('validation/proof-index.json');page=read('validation/page-checks.json');sound=read('validation/sound-metrics.json')
check('Provas correspondem às fontes atuais',all(sha(P/n)==h for n,h in idx['source_hashes'].items()),idx['source_hashes'])
check('Tiras e folhas correspondem às provas inspecionáveis',all(sha(P/n)==h for n,h in idx['outputs'].items()),list(idx['outputs']))
check('Determinismo visual em ordem inversa',len(page['determinism'])==9 and all(x['ok'] for x in page['determinism']),page['determinism'])
check('Tipografias de estilo carregadas',all(x['loaded'] for x in page['fonts']),page['fonts'])
check('Legendas em até duas linhas e zonas móveis',all(len(x['lines'])<=2 and x['x0']>=58 and x['x1']<=960 and x['y1']<=1440 for x in page['subtitles']),page['subtitles'])
check('Legendas retêm 0,6 s após fala e duram ≥1,8 s',all(c['t1']-c['speech_end']>=.599 and c['t1']-c['t0']>=1.799 for c in T['cues']),[(c['id'],c['t1']-c['speech_end']) for c in T['cues']])
check('Vinheta oficial dentro da oitava cena e sem avisos',T['outro']['t0']==61 and T['scenes'][-1]['t0']<61 and T['scenes'][-1]['t1']==64 and not page['outro']['warnings'],page['outro'])
check('Pergunta sincronizada na imagem oficial',abs(page['outro']['questionStart']-next(c['t0'] for c in T['cues'] if c['display']=='question'))<1/30,page['outro']['questionStart'])
for name,h in sound['audio_sha256'].items():check('Stem atual: '+name,sha(P/'audio'/f'{name}.wav')==h,h)
stems=[sf.read(P/'audio'/f'{name}.wav',always_2d=True)[0] for name in ['narracao','musica','efeitos','ambiencia']];mix,sr=sf.read(P/'audio/mix.wav',always_2d=True)
err=float(np.max(np.abs(sum(stems)-mix)))
check('Mix corresponde à soma dos quatro stems',err<8/2**23,{'max_absolute_error':err})
check('Dois silêncios reais de mix',len(sound['silences'])>=2 and all(s['mix_dbfs']<-90 and s['t1']-s['t0']>.38 for s in sound['silences']),sound['silences'])
change=read('audio-change.json')
check('Música de fundo em silêncio digital',float(np.abs(stems[1]).max())==0,{'max_sample':float(np.abs(stems[1]).max())})
check('Ambiência em silêncio digital',float(np.abs(stems[3]).max())==0,{'max_sample':float(np.abs(stems[3]).max())})
check('Sem ruídos ou efeitos antes da vinheta',float(np.abs(stems[2][:61*sr]).max())==0,{'max_sample_before_61':float(np.abs(stems[2][:61*sr]).max())})
check('Mix narrativa contém exclusivamente a voz',float(np.abs(mix[:61*sr]-stems[0][:61*sr]).max())==0,'Comparação de todas as amostras de0 a61 s nos WAVs PCM24.')
check('Narração original e imagem silenciosa preservadas',sha(P/'audio/narracao.wav')==change['previous_narration_sha256'] and sha(P/'video-silent.mp4')==change['silent_video_sha256'],{'voice_sha256':sha(P/'audio/narracao.wav'),'silent_video_sha256':sha(P/'video-silent.mp4')})
check('Partitura retirada e assinatura oficial preservada',read('audio/score-events.json')==[] and float(np.abs(stems[2][61*sr:]).max())>0 and all(e['type'].startswith('ese-') for e in sound['retained_events']),{'score_events':0,'outro_events':sound['retained_events']})
at=19.8;run([ENV['ffmpeg'],'-y','-v','error','-ss',at,'-i',MP4,'-frames:v','1',P/'poster.jpg'])
fdir=P/'stills/final';fdir.mkdir(parents=True,exist_ok=True)
tt=sorted(set([0,*[i*2 for i in range(1,31)],61,61.6,62,62.8,63.95]))
files=[]
for t in tt:
    f=fdir/f'{t:.2f}.jpg';run([ENV['ffmpeg'],'-y','-v','error','-ss',t,'-i',MP4,'-frames:v','1',f]);files.append(f)
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18);w=216;h=414;sheet=Image.new('RGB',(w*6,h*math.ceil(len(files)/6)),'#eee6d2');d=ImageDraw.Draw(sheet)
for i,(f,t) in enumerate(zip(files,tt)):
    im=Image.open(f).convert('RGB');im=ImageOps.contain(im,(w,384));x=i%6*w;y=i//6*h;sheet.paste(im,(x,y));d.text((x+6,y+387),f'{t:.2f} s',font=font,fill='black')
sheet.save(P/'validation/final-sheet.jpg',quality=94)
check('Quadros finais extraídos do MP4 atual',all(Image.open(f).size==(1080,1920) for f in files),{'times':tt,'mp4_sha256':sha(MP4)})
source='\n'.join(p.read_text(encoding='utf-8') for p in [P/'src/main.js',P/'src/drawings.js',P/'index.html'])
check('Sem créditos de demo na imagem/código narrativo',not re.search(r'lemo\s*lab|opus\s*5\.5',source,re.I),'Busca textual nos três arquivos autorais; último quadro requer inspeção real.')
report={'mp4_sha256':sha(MP4),'checks':checks,'limits':['Medições e transcrição não equivalem a audição subjetiva.','Ciência e originalidade dependem da inspeção registrada, não de flags de código.','Sem fumaça, lava, explosões ou mapas geográficos: tiras desses fenômenos não se aplicam.']}
write('validation/extra-checks.json',report)
official=read('validation/integration-checks.json');ok=sum(c['ok'] for c in checks)
lines=['# Validação — O oceano sem ondas','',f'MP4 SHA-256: `{sha(MP4)}`.',f'Oficial: {sum(c["ok"] for c in official["checks"])}/{len(official["checks"])}. Complementar: {ok}/{len(checks)}.','', 'Formato: 1080 × 1920, 30 fps, H.264/AAC 48 kHz; 64 s, oito cenas. Vinheta 61–64 s.','', '## Evidências técnicas','']
for c in checks:lines.append(f'- {"PASS" if c["ok"] else "FAIL"} — {c["name"]}: `{str(c["evidence"])[:500]}`')
lines+=['','## Inspeções e limites','','Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência: `FACTS.md`. Originalidade: comparação lado a lado e teste dos seis aspectos na revisão visual. Nenhum check automático declara audição.','A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.','Sem simulação física validada; rede e seção são ilustrações. Não há fotos de amostras reais, fumaça, lava ou mapas.','', '## Reconstrução','','`build.ps1` retoma o pipeline; `REBUILD.md` identifica runtime e dependências. `CREDITS` lista fontes, licenças e marca.']
(P/'VALIDATION.md').write_text('\n'.join(lines),encoding='utf-8')
print(f'Complementares: {ok}/{len(checks)}. Nenhuma audição declarada.')
if ok!=len(checks):raise SystemExit(1)
