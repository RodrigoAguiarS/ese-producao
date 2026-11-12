"""Original pulse/triangle/LFSR score and event-driven foley, separate stems."""
from pathlib import Path
import json
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt

EP=Path(__file__).resolve().parents[1];ROOT=EP.parents[2]
ENV=json.loads((ROOT/'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB=Path(ENV['lemo_root'])
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'))
import ese_outro_audio as eo
T=json.loads((EP/'timeline.json').read_text(encoding='utf-8'))
EV=json.loads((EP/'events.json').read_text(encoding='utf-8'))['ev']
SR=48000;N=round(T['duration']*SR);rng=np.random.default_rng(81995)
raw,_=sf.read(EP/'audio/narracao-raw.wav',dtype='float32',always_2d=True)
voice=np.tanh(raw*2.2).astype(np.float32)
voice*=.65/(np.max(np.abs(voice))+1e-9)
music=np.zeros((N,2),np.float32);fx=np.zeros_like(music);amb=np.zeros_like(music)
score=[]

def put(buf,y,t,gain=1,pan=0):
    if y.ndim==1:y=np.stack([y*np.sqrt((1-pan)/2),y*np.sqrt((1+pan)/2)],axis=1)
    a=round(t*SR);b=min(N,a+len(y))
    if a<0 or b<=a:return
    buf[a:b]+=y[:b-a]*gain

def tone(note,d=.2,kind='pulse',duty=.25):
    t=np.arange(round(d*SR))/SR;f=440*2**((note-69)/12);phase=(t*f)%1
    y=np.where(phase<duty,1.,-1.) if kind=='pulse' else np.round((1-4*np.abs(phase-.5))*7)/7
    env=np.minimum(t/.008,1)*np.minimum((d-t)/.025,1)*np.exp(-t*.7)
    return (y*env).astype(np.float32)

def noise(d,cut=1600,decay=25):
    t=np.arange(round(d*SR))/SR;y=rng.normal(size=len(t))
    y=sosfilt(butter(2,cut,fs=SR,output='sos'),y)
    return (y*np.exp(-t*decay)*np.minimum(t/.003,1)).astype(np.float32)

# Original motif and harmony. No MIDI or samples from any game.
motif=[62,69,72,76,74,69,65,69,62,67,72,69,64,69,72,73]
for i,t in enumerate(np.arange(.8,T['outro']['t0'],.25)):
    scene=next((j for j,s in enumerate(T['scenes']) if s['t0']<=t<s['t1']),7)
    note=motif[i%16]+(0 if scene<5 else -12)
    if scene>=5 and i%4!=0:continue
    duration=.16 if scene in (3,4) else .28
    put(music,tone(note,duration,'pulse',.125 if i%4 else .25),t,.24,-.25 if i%2 else .25)
    score.append({'t':float(t),'note':note,'duration':duration,'instrument':'pulse-12.5/25'})
    if i%4==0:
        bass=[38,41,43,45][(i//16)%4]
        put(music,tone(bass,.75,'triangle'),t,.4,0)
        score.append({'t':float(t),'note':bass,'duration':.75,'instrument':'4-bit-triangle'})
    if scene in (2,3,4) and i%2==0:
        # 15-bit linear feedback register, not recorded percussion.
        nn=round(.07*SR);reg=0x5A3D;y=np.zeros(nn,np.float32)
        for k in range(nn):
            if k%4==0:reg=(reg>>1)|(((reg^(reg>>1))&1)<<14)
            y[k]=(1 if reg&1 else -1)*np.exp(-k/SR*55)
        put(music,y,t,.1,.1)
# Stereo filtered echo with decaying feedback taps; stays inside its stem.
dry=music.copy()
for delay,gain in ((.18,.28),(.29,.18),(.37,.11),(.55,.06)):
    off=round(delay*SR)
    tail=sosfilt(butter(2,3200,fs=SR,output='sos'),dry[:-off,::-1],axis=0)
    music[off:]+=tail*gain

for e in EV:
    t=e['t'];k=e['type']
    if k.startswith('ese-'):continue
    if k=='step':put(fx,noise(.04,900,65),t,.4,(-.2 if round(t*3)%2 else .2))
    elif k=='text-blip':put(fx,tone(79,.018),t,.014,-.1)
    elif k in ('select','power'):put(fx,tone(74+e.get('choice',0)*3,.09),t,.28)
    elif k=='hit':
        put(fx,noise(.16,2600,25),t,.7,-.25)
        put(fx,tone(43,.12,'triangle'),t,.25)
        for dt,nn in ((.08,64),(.12,60)):put(fx,tone(nn,.025),t+dt,.12)
    elif k in ('xp','equip','level'):
        notes=[74,78,81,86] if k=='level' else [74,81,86]
        for j,note in enumerate(notes):put(fx,tone(note,.18,'triangle'),t+j*.09,.35,.15)
    elif k=='quake':
        tt=np.arange(round(.65*SR))/SR
        put(fx,(np.sin(2*np.pi*(48*tt-12*tt*tt))*np.exp(-tt*5)).astype(np.float32),t,.8)
        put(fx,noise(.7,420,5),t,.6)
    elif k=='door':
        y=noise(5.8,1150,.2);tt=np.arange(len(y))/SR
        y*=.4+.6*np.sin(2*np.pi*8*tt)**2
        y*=np.minimum((5.8-tt)/.6,1)
        put(fx,y,t,.4,.1)
        for dt in (.1,1.4,2.7,4.3,5.5):put(fx,noise(.18,650,20),t+dt,.4)

# Procedural air bed and occasional triangular bird calls.
air=sosfilt(butter(2,[170,800],btype='bandpass',fs=SR,output='sos'),rng.normal(size=N)).astype(np.float32)
amb[:,0]=air;amb[:,1]=np.roll(air,171)
for t in (17.1,19.5,23.1,26.7,44.3):
    for dt,nn in ((0,93),(.1,96),(.25,91)):put(amb,tone(nn,.06,'triangle'),t+dt,.12,.5)

mask=np.zeros(N,bool)
duck=np.ones(N,np.float32)
for cue in T['cues']:
    a=round(cue['t0']*SR);b=round(cue['speech_end']*SR);mask[a:b]=True
    aa=max(0,a-round(.06*SR));bb=min(N,b+round(.35*SR))
    env=np.ones(bb-aa,np.float32)
    if a>aa:env[:a-aa]=np.linspace(1,10**(-7.5/20),a-aa)
    env[a-aa:b-aa]=10**(-7.5/20)
    if bb>b:env[b-aa:]=np.linspace(10**(-7.5/20),1,bb-b)
    duck[aa:bb]=np.minimum(duck[aa:bb],env)
music*=duck[:,None]
def rms(y):return float(np.sqrt(np.mean(y[mask].astype(np.float64)**2)+1e-14))
vr=rms(voice)
for buf,relative in ((music,-20),(fx,-15),(amb,-22)):
    buf*=vr*10**(relative/20)/(rms(buf)+1e-9)
# Respect the shared component's envelope and original signature assets.
outenv=eo.music_envelope(N,SR,T['outro']['t0'],3)
music*=outenv[:,None];amb*=outenv[:,None]
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=vr)
for a,b in T['silences']:
    for buf in (voice,music,fx,amb):buf[round(a*SR):round(b*SR)]=0
mix=voice+music+fx+amb
peak=float(np.max(np.abs(mix)))
if peak>=.95:
    for buf in (voice,music,fx,amb,mix):buf*=.94/peak
for name,buf in (('narracao',voice),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)):
    sf.write(EP/f'audio/{name}.wav',buf,SR,subtype='PCM_24')
(EP/'audio/score-events.json').write_text(json.dumps(score,indent=2),encoding='utf-8')
(EP/'validation/sound-metrics.json').write_text(json.dumps({'sample_rate':SR,'duration':N/SR,'speech_rms':{n:rms(b) for n,b in [('voice',voice),('music',music),('effects',fx),('ambience',amb)]},'silences':T['silences'],'subjective_listening':False},indent=2),encoding='utf-8')
print('Cinco stems de duração integral, partitura original e assinatura oficial gerados. Audição não alegada.')
