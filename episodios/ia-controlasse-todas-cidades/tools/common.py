import json, os, subprocess, hashlib
from pathlib import Path
P=Path(__file__).resolve().parents[1]
ROOT=next(p for p in P.parents if (p/'config/ambiente.local.json').is_file())
ENV=json.loads((ROOT/'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB=Path(os.environ.get('LEMO_OPUSCAR_HOME',ENV['lemo_root']))
M=json.loads((P/'episode.json').read_text(encoding='utf-8-sig'))
def read(name): return json.loads((P/name).read_text(encoding='utf-8-sig'))
def write(name,obj):
 out=P/name;out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf-8')
def run(args,**kw):
 r=subprocess.run([str(x) for x in args],cwd=P,capture_output=True,text=True,encoding='utf-8',errors='replace',**kw)
 if r.returncode: print(r.stdout);print(r.stderr);raise RuntimeError('Falha: '+str(args[0]))
 return r
def sha(path): return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def rms(x):
 import numpy as np
 return float(np.sqrt(np.mean(x*x)+1e-20))
def db(x):
 import numpy as np
 return float(20*np.log10(max(x,1e-12)))
def add(buf,snd,at,gain=1,pan=0):
 import numpy as np
 a=round(at*48000);b=min(len(buf),a+len(snd))
 if b>a:
  lr=np.array([np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)])
  buf[a:b]+=snd[:b-a,None]*lr*gain
def tone(freq,dur,kind='sine',sr=48000):
 import numpy as np
 t=np.arange(round(dur*sr))/sr;ph=2*np.pi*freq*t
 x=np.sin(ph) if kind=='sine' else 2/np.pi*np.arcsin(np.sin(ph))
 env=np.minimum(1,t/.02)*np.minimum(1,(dur-t)/.08)
 return x*env
def noise(dur,seed=1,sr=48000):
 import numpy as np
 rng=np.random.default_rng(seed);x=rng.standard_normal(round(dur*sr));x=np.convolve(x,np.ones(32)/32,mode='same');t=np.arange(len(x))/sr
 return x*np.minimum(1,t/.01)*np.minimum(1,(dur-t)/.08)
def scale_relative(buf,voice,mask,target_db):
 b=rms(buf[mask]);v=rms(voice[mask])
 if b>1e-12:buf*=v*10**(target_db/20)/b
 return buf
def voice_mask(T,N,sr=48000):
 import numpy as np
 m=np.zeros(N,dtype=bool)
 for c in T['cues']:m[round(c['t0']*sr):round(c['speech_end']*sr)]=True
 return m
def safe_peak(x):
 import numpy as np
 return float(np.max(np.abs(x))) if len(x) else 0
def save_wav(name,x,sr=48000):
 import soundfile as sf
 sf.write(P/name,x,sr,subtype='PCM_24')
def ffprobe_path():
 f=Path(ENV['ffmpeg']);return f.with_name('ffprobe.exe' if os.name=='nt' else 'ffprobe')
def probe(path):return json.loads(run([ffprobe_path(),'-v','error','-show_streams','-show_format','-of','json',path]).stdout)
def require(ok,msg):
 if not ok:raise ValueError(msg)
def validate_timeline(T):
 require(T['duration']==64,'Duração deve ser 64 s');require(len(T['scenes'])==8,'Exatamente oito cenas');require(T['outro']['t0']==61,'Vinheta deve iniciar em 61 s')
for d in ['sources','stills/proof','stills/final','strips','validation','audio','src','tools','logs']:(P/d).mkdir(parents=True,exist_ok=True)
# Helpers locais genéricos; nenhuma composição anterior é copiada e a biblioteca permanece somente leitura.
