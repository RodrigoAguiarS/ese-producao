"""New three-voice dungeon score, water, mechanisms and coordinated battle foley."""
from pathlib import Path
import sys,json
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt
E=Path(__file__).resolve().parents[1];R=E.parents[2]
sys.path.insert(0,str(R/'tools'));from chip_audio import Synth
env=json.loads((R/'config/ambiente.local.json').read_text(encoding='utf-8-sig'));LIB=Path(env['lemo_root'])
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'));import ese_outro_audio as eo
T=json.loads((E/'timeline.json').read_text());EV=json.loads((E/'events.json').read_text())['ev']
S=Synth(T['duration']);SR=S.sr;N=S.n;put=S.put;tone=S.tone;noise=S.noise
raw,_=sf.read(E/'audio/narracao-raw.wav',dtype='float32',always_2d=True);voice=np.tanh(raw*2.2).astype(np.float32);voice*=.65/(np.abs(voice).max()+1e-9)
music=S.empty();fx=S.empty();amb=S.empty();score=[]
def note(t,n,d,kind,g=.18,pan=0):
    put(music,tone(n,d,kind),t,g,pan);score.append({'t':round(t,6),'note':n,'duration':d,'instrument':kind,'gain':g,'pan':pan})
# Four-bar calls, answered in separate registers by hunter and shaman.
# New rhythm/voicing; no previous score or MIDI is consumed.
call=[62,None,69,72,None,76,72,None,65,None,69,74,None,72,69,None]
for si,s in enumerate(T['scenes']):
    end=min(s['narrative_end'],T['outro']['t0']);start=s['t0']+(.5 if si in (4,6) else .1)
    if si==5:
        for k,n in enumerate([62,65,69,74,76,81]):note(start+k*.125,n,.28,'triangle',.22,(-.2 if k%2 else .2))
    for k,t in enumerate(np.arange(start,end-.25,.25)):
        if si>=6:
            if k%8==0:note(t,[38,45,48][k//8%3],1.1,'triangle',.24)
            if k%12==6:note(t,74+(k//12%2)*3,.45,'wave',.12,.35)
            continue
        n=call[k%16]
        if n is not None:
            note(t,n,.18 if si==4 else .26,'pulse',.19,-.28)
            if si>=2 and k%4==2:note(t+.125,n+12,.17,'wave',.11,.33)
        if k%4==0:note(t,[38,41,45,43][k//16%4],.65,'triangle',.32)
        if si in (3,4) and k%2==1:put(music,S.lfsr(),t,.08,.1)
        if si==4 and k%8==7:note(t,57,.35,'wave',.14,.3)
S.echo(music)
for e in EV:
    t=e['t'];k=e['type']
    if k.startswith('ese-') or k=='scene':continue
    if k=='text-blip':put(fx,tone(81,.018),t,.014,-.1)
    elif k=='step':put(fx,noise(.05,700,65),t,.3,(-.25 if round(t*8)%2 else .25))
    elif k=='recruit':
        for j,n in enumerate([69,74,81]):put(fx,tone(n,.12,'triangle'),t+j*.075,.28,.2)
    elif k=='shard':put(fx,noise(.13,3700,28),t,.6,-.1)
    elif k=='heal':
        for j,n in enumerate([74,77,81,86]):put(fx,tone(n,.18,'wave'),t+j*.085,.33,-.25)
    elif k=='arrow':
        put(fx,noise(.12,4300,22),t,.36,.2);put(fx,tone(81,.035),t+.06,.12)
    elif k=='rope':put(fx,noise(.08,1800,45),t,.5)
    elif k=='counterweight':
        for j in range(11):put(fx,noise(.1,800,30),t+j*.13,.38,(j%3-1)*.2)
    elif k=='bridge':put(fx,noise(.25,600,18),t,.7);put(fx,tone(38,.3,'triangle'),t,.23)
    elif k in ('rise','collapse'):
        put(fx,noise(1.0,440,4),t,.55);put(fx,tone(33,.6,'triangle'),t,.24)
    elif k=='guard':
        put(fx,tone(86,.08),t,.3);put(fx,tone(50,.13,'triangle'),t,.4)
    elif k=='sword':
        put(fx,noise(.17,2700,30),t,.65,-.2);put(fx,tone(45,.1,'triangle'),t,.25)
    elif k=='lightning':
        for j in range(4):put(fx,noise(.07,4800,35),t+j*.045,.5,.25)
        put(fx,tone(43,.22,'triangle'),t,.22)
    elif k in ('level','map'):
        for j,n in enumerate([74,81,86,89] if k=='level' else [69,74,81]):put(fx,tone(n,.18,'triangle'),t+j*.09,.3)
    elif k=='breath':
        tt=np.arange(round(1.7*SR))/SR;y=(np.sin(2*np.pi*43*tt)+noise(1.7,370,.8))*np.sin(np.pi*tt/1.7)**2
        put(fx,y.astype(np.float32),t,.45)
        for dt in (0,.28,1.1,1.38):put(fx,tone(31,.16,'triangle'),t+dt,.35)
# Subterranean air and droplets. L-cut water continues across recruitment/bridge;
# breath begins behind wall and carries into the last shot without revealing it.
air=sosfilt(butter(2,[90,600],btype='bandpass',fs=SR,output='sos'),S.rng.normal(size=N)).astype(np.float32)
amb[:,0]=air*.45;amb[:,1]=np.roll(air,213)*.45
for t in np.arange(.45,T['outro']['t0'],1.3):
    put(amb,tone(83+int(t)%4,.07,'triangle'),t,.06,(-.6 if int(t)%2 else .6))
vr,rms=S.balance(voice,music,fx,amb,T['cues'])
outenv=eo.music_envelope(N,SR,T['outro']['t0'],3);music*=outenv[:,None];amb*=outenv[:,None]
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=vr)
for a,b in T['silences']:
    for buf in (voice,music,fx,amb):buf[round(a*SR):round(b*SR)]=0
mix=voice+music+fx+amb;peak=float(np.abs(mix).max())
if peak>=.95:
    for buf in (voice,music,fx,amb,mix):buf*=.94/peak
for n,b in [('narracao',voice),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)]:sf.write(E/f'audio/{n}.wav',b,SR,subtype='PCM_24')
(E/'audio/score-events.json').write_text(json.dumps(score,indent=2))
(E/'validation/sound-metrics.json').write_text(json.dumps({'sample_rate':SR,'duration':N/SR,'speech_rms':{n:rms(b) for n,b in [('voice',voice),('music',music),('effects',fx),('ambience',amb)]},'silences':T['silences'],'subjective_listening':False},indent=2))
print('Nova partitura e foley da masmorra:5stems integrais,2silêncios reais. Audição não alegada.')
