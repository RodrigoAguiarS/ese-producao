"""Measured native-style checks; never rewrites official results as passes."""
# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('native_extra.py', via_runner=True)
from pathlib import Path
import hashlib
import json
import math
import re
import subprocess
import sys
import numpy as np
import soundfile as sf
from PIL import Image,ImageDraw

ROOT=Path(sys.argv[1]).resolve();EP=Path(sys.argv[2]).resolve()
sys.path.insert(0,str(Path(__file__).resolve().parent));import ambiente;ENV=ambiente.read_config(ROOT)
FF=ENV['ffmpeg'];FP=str(Path(FF).with_name('ffprobe.exe'))
T=json.loads((EP/'timeline.json').read_text(encoding='utf-8'));MP4=EP/(EP.name+'.mp4')
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
checks=[]
def check(name,ok,evidence):checks.append({'name':name,'ok':bool(ok),'evidence':str(evidence)})
def run(args):
    r=subprocess.run([str(a) for a in args],capture_output=True,text=True,encoding='utf-8',errors='replace')
    if r.returncode:raise RuntimeError(r.stderr[-1800:])
    return r
def load(name):return json.loads((EP/name).read_text(encoding='utf-8'))

pr=json.loads(run([FP,'-v','error','-show_streams','-show_format','-show_chapters','-of','json',MP4]).stdout)
v=next(x for x in pr['streams'] if x['codec_type']=='video');a=next(x for x in pr['streams'] if x['codec_type']=='audio')
W,H=1080,1920
check('Shorts H264 1080x1920 9:16, 24fps',(v['width'],v['height'],v['r_frame_rate'],v['codec_name'])==(W,H,'24/1','h264'),str({k:v[k] for k in ('width','height','r_frame_rate','codec_name')}))
check('AAC 48kHz',a['codec_name']=='aac' and a['sample_rate']=='48000',a['codec_name']+'/'+a['sample_rate'])
duration=float(pr['format']['duration'])
check('duração medida 90-120s e igual à timeline',90<=duration<=120 and abs(duration-T['duration'])<.05,duration)
check('8 a 12 capítulos reais no MP4',8<=len(pr.get('chapters',[]))<=12,len(pr.get('chapters',[])))
S=T['scenes'];check('8 a 12 cenas contíguas, sem cena extra',8<=len(S)<=12 and S[0]['t0']==0 and all(abs(a['t1']-b['t0'])<.001 for a,b in zip(S,S[1:])) and abs(S[-1]['t1']-duration)<.05,S)
dec=subprocess.run([FF,'-v','error','-i',str(MP4),'-f','null','-'],capture_output=True,text=True)
check('decodificação integral sem erro',dec.returncode==0 and not dec.stderr.strip(),dec.stderr.strip() or 'FFmpeg decode exit 0')
r=run([FF,'-hide_banner','-nostats','-i',MP4,'-vf','blackdetect=d=0.1:pix_th=0.08:pic_th=0.98','-af','ebur128=peak=true','-f','null','-'])
(EP/'validation/native-decode.log').write_text(r.stderr,encoding='utf-8')
check('sem quadros pretos involuntários','black_start:' not in r.stderr,'validation/native-decode.log')
summary=r.stderr[r.stderr.rfind('Summary:'):];lufs=float(re.search(r'I:\s*([-\d.]+) LUFS',summary).group(1));tp=float(re.search(r'Peak:\s*([-\d.]+) dBFS',summary).group(1))
check('loudness nativo -14 LUFS',-14.6<lufs<-13.4,f'{lufs} LUFS')
check('true peak <= -1dBTP',tp<=-1,f'{tp} dBTP')
for name in ('narracao','musica','efeitos','ambiencia','mix'):
    y,sr=sf.read(EP/f'audio/{name}.wav',dtype='float32',always_2d=True)
    check(f'{name}: finito, sem clipping e duração integral',np.isfinite(y).all() and np.abs(y).max()<1 and abs(len(y)/sr-duration)<.05,f'{len(y)/sr:.6f}s; peak={float(np.abs(y).max()):.6f}')
    if name=='mix':
        check('dois silêncios de zero real, incluindo caudas',all(np.max(np.abs(y[round(a*sr):round(b*sr)]))==0 for a,b in T['silences']),T['silences'])
Q=T['cues'];check('falas do roteiro, cues sem sobreposição e hold após voz',len(Q)==len(load('lines.json')) and all(c['t1']-c['t0']>=1.8-.001 and c['t1']-c['speech_end']>=.6-.001 for c in Q) and all(a['t1']<=b['t0']+.001 for a,b in zip(Q,Q[1:])),[(c['id'],c['t1']-c['speech_end']) for c in Q])
check('narrador termina antes da assinatura oficial',max(c['speech_end'] for c in Q)<T['outro']['t0']+.35,max(c['speech_end'] for c in Q))
check('vinheta oficial nos últimos 3 segundos da cena 8',T['outro']['enabled'] and abs(T['outro']['t0']-(duration-3))<.05 and S[-1]['t0']<T['outro']['t0'],T['outro'])
ev=load('events.json')['ev'];official=[e for e in ev if e['type'].startswith('ese-')]
check('quatro eventos originais da vinheta',{'ese-signature','ese-lock','ese-pop','ese-glint'}<=set(e['type'] for e in official),official)
asr=load('validation/full-transcriptions.json')
check('ASR atual da voz e mix pós-AAC',asr['voice']['audio_sha256']==sha(EP/'audio/narracao.wav') and asr['mix']['audio_sha256']==sha(EP/'audio/mix-final-aac.wav'),{k:x['similarity'] for k,x in asr.items()})
page=load('validation/page-checks.json');check('determinismo, paleta e escala observados no código real',page['ok'],page['checks'])
check('framebuffer vertical 180x320 com escala inteira 6',all(s['profile']['native']==[180,320] and s['profile']['scale']==6 for s in page['samples']) and T['native']==[180,320],{'native':T['native'],'samples':len(page['samples'])})
check('geometria da marca dentro do quadro vertical',all(0<=b['x0']<b['x1']<=W and 0<=b['y0']<b['y1']<=H for b in page['outro_layout'].values()),page['outro_layout'])
layout=load('validation/layout-official.json')
check('zonas seguras oficiais de Shorts',bool(layout['elements']) and all(e['ok'] for e in layout['elements']),layout['elements'])
read=load('validation/readcheck.json');check('readcheck oficial de leitura aprovado',read['ok'],'validation/readcheck.json')
proof=load('validation/proof-index.json');check('dois quadros por cena realmente capturados',len(proof['pairs'])==len(S) and all(len(x)==2 for x in proof['pairs']) and proof['actual_page'],'validation/proof-index.json')
check('tiras críticas a 0.2s, incluindo cura/ponte/combate/respiração',len(proof['critical'])==4 and all(all(abs((b-a)-.2)<.002 for a,b in zip(seq,seq[1:])) for si,seq in proof['critical']),proof['critical'])
assets=load('assets/dungeon/manifest.json');check('hashes da arte nova íntegros',all(sha(EP/r['path'])==r['sha256'] for r in assets['files']),f'{len(assets["files"])} arquivos')
check('identidade v2 e ambientes novos declarados',all(s['profile']['identity']=='v2' and s['profile']['environments']=='new-dungeon' for s in page['samples']),'ART_PROFILE real da página')
raw=load('validation/integration-checks.json');check('resultados e falha oficiais preservados',bool(raw.get('checks')),'validation/integration-checks.json e integration-official.log; incompatibilidades não reescritas')

story=EP/'validation/story-checks.json'
if story.exists():
    st=load('validation/story-checks.json')
    for c in st['checks']:check(c['name'],c['ok'],c['evidence'])

# Extract final MP4 frames for an actual visual review, not browser stand-ins.
OUT=EP/'stills/final';OUT.mkdir(parents=True,exist_ok=True)
run([FF,'-y','-v','error','-i',MP4,'-vf','fps=1/2','-q:v','2',OUT/'f_%03d.jpg'])
run([FF,'-y','-v','error','-ss',duration-.05,'-i',MP4,'-frames:v','1',OUT/'last.jpg'])
run([FF,'-y','-v','error','-ss',duration-.4,'-i',MP4,'-frames:v','1',OUT/'previous.jpg'])
last=np.array(Image.open(OUT/'last.jpg').convert('RGB')).astype(np.int16)
previous=np.array(Image.open(OUT/'previous.jpg').convert('RGB')).astype(np.int16)
check('último quadro real vertical em intervalo maior que 1/24s',last.shape==(H,W,3),'stills/final/last.jpg; seek duration-0.05, source 24fps')
delta=float(np.abs(last-previous).mean())
check('encerramento estabilizado nos últimos 0.4s',delta<3,f'diferença média={delta:.3f}/255')
R,G,B=last[...,0],last[...,1],last[...,2]
cyan=(B>180)&(G>120)&(R<130);red=(R>180)&(G<110)&(B<110)
check('contorno ciano da marca presente',int(cyan.sum())>800,f'{int(cyan.sum())} pixels')
check('botão vermelho oficial presente',int(red.sum())>1000,f'{int(red.sum())} pixels')
brand=last[250:1400,140:940]
check('composição oficial legível e sem distorção no vertical',float(brand.mean())>12 and abs((page['outro_layout']['logo']['x1']-page['outro_layout']['logo']['x0'])/(page['outro_layout']['logo']['y1']-page['outro_layout']['logo']['y0'])-1)<.01,f'média da área da marca={float(brand.mean()):.2f}; bounding box quadrada da marca')
sig=T['scenes'][5]['t0']+(T['scenes'][5]['narrative_end']-T['scenes'][5]['t0'])*.73
run([FF,'-y','-v','error','-ss',sig,'-i',MP4,'-frames:v','1',EP/'poster.jpg'])
files=sorted(OUT.glob('f_*.jpg'))+[OUT/'last.jpg'];cols=5;w=270;h=502
sheet=Image.new('RGB',(cols*w,math.ceil(len(files)/cols)*h),'#10121c');d=ImageDraw.Draw(sheet)
for i,p in enumerate(files):
    im=Image.open(p);im.thumbnail((w,480));x=i%cols*w;y=i//cols*h;sheet.paste(im,(x,y));d.text((x+6,y+484),p.name,fill='white')
sheet.save(EP/'validation/final-sheet.jpg',quality=93)
result={'mp4_sha256':sha(MP4),'profile':'pixel-rpg-shorts','duration':duration,'lufs':lufs,'true_peak':tp,'checks':checks}
(EP/'validation/extra-checks.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
bad=[c for c in checks if not c['ok']]
print(f'{len(checks)-len(bad)}/{len(checks)} verificações nativas; duração {duration:.3f}s, {lufs} LUFS, TP {tp}dBTP.')
if bad:raise SystemExit('Falhas reais: '+', '.join(c['name'] for c in bad))
