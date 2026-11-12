"""Original final movement: wrong strike, three responses, return and cadence inD."""
from pathlib import Path
import json,sys
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt
E=Path(__file__).resolve().parents[1];R=E.parents[2];env=json.loads((R/'config/ambiente.local.json').read_text(encoding='utf-8-sig'));LIB=Path(env['lemo_root'])
sys.path.insert(0,str(R/'tools'));from chip_audio import Synth
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'));import ese_outro_audio as eo
T=json.loads((E/'timeline.json').read_text());EV=json.loads((E/'events.json').read_text())['ev'];S=Synth(T['duration'],seed=36815);SR=S.sr;N=S.n;put=S.put;tone=S.tone;noise=S.noise
raw,_=sf.read(E/'audio/narracao-raw.wav',dtype='float32',always_2d=True);voice=np.tanh(raw*2.2).astype(np.float32);voice*=.65/(np.abs(voice).max()+1e-9)
music=S.empty();fx=S.empty();amb=S.empty();score=[];foley=[]
def note(t,n,d,kind='pulse',g=.18,pan=0):
    put(music,tone(n,d,kind),t,g,pan);score.append({'t':round(t,6),'note':n,'duration':d,'instrument':kind,'gain':g,'pan':pan})
for si,sc in enumerate(T['scenes']):
    a=sc['t0'];end=min(sc['narrative_end'],T['outro']['t0']);dur=end-a
    if si==0:
        note(a+.12,62,.7,'wave',.2,-.2);note(a+.95,69,.35,'pulse',.14,.2);note(a+2.1,72,.25,'pulse',.12);note(a+2.55,76,.2,'pulse',.1)
        note(a+dur*.57,37,.6,'triangle',.25)
    elif si==1:
        for j,t in enumerate(np.arange(a+.5,end-.5,1.0)):
            note(t,[50,57,60][j%3],.8,'wave',.14,(j%3-1)*.3)
            if j%2==0:note(t,38,.55,'triangle',.27)
    elif si==2:
        for j,t in enumerate(np.arange(a+.12,end-.2,.5)):
            note(t,[74,81,84,88,86,81,77,74][j%8],.18,'pulse',.19,.25);note(t+.25,62+(j%2)*5,.12,'wave',.12,-.3)
            if j%4==0:note(t,[38,43][j//4%2],.7,'triangle',.28)
    elif si==3:
        for j,t in enumerate(np.arange(a+.15,end-.2,.5)):
            note(t,[38,45,41,43][j%4],.26,'triangle',.28);put(music,S.lfsr(.08),t,.08,-.2)
    elif si==4:
        for j,t in enumerate(np.arange(a+.1,end-.3,.375)):
            note(t,[76,72,69,74,77,81][j%6],.17,'wave',.19,-.3)
            if j%4==0:note(t,50,.5,'triangle',.24,.2)
    elif si==5:
        # Three visible commands supply their own musical downbeats.
        for typ,n,p in [('sync-guard',62,-.3),('sync-arrow',69,0),('sync-ray',72,.3)]:
            e=next(e for e in EV if e['type']==typ);note(e['t'],n,.5,'wave',.28,p);note(e['t'],n-24,.55,'triangle',.27)
        e=next(e for e in EV if e['type']=='seal')
        for dt,n in [(0,76),(.18,69),(.36,65),(.54,62)]:note(e['t']+dt,n,.4,'pulse',.2)
    else:
        motif=[74,77,81,76,74,69,65,62] if si==6 else [74,69,65,62]
        for j,t in enumerate(np.arange(a+.15,end-.3,.5 if si==6 else 1.0)):
            note(t,motif[j%len(motif)],.35 if si==6 else .8,'wave',.18,(-.25 if j%2 else .25))
            if j%2==0:
                note(t,38,.8,'triangle',.25)
                for n in [62,65,69]:note(t+.04,n,.6,'triangle',.05)
S.echo(music)
for e in EV:
    t=e['t'];k=e['type'];handled=True
    if k.startswith('ese-') or k=='scene':continue
    if k=='text-blip':put(fx,tone({'nilo':79,'iara':84,'bren':76}.get(e.get('speaker'),79),.018),t,.014,-.1)
    elif k=='step':put(fx,noise(.055,680,65),t,.32,(-.2 if round(t*8)%2 else .2))
    elif k=='sword':put(fx,noise(.15,2900,29),t,.65,-.2);put(fx,tone(45,.1,'triangle'),t,.24)
    elif k=='rebound':
        tt=np.arange(round(.7*SR))/SR;put(fx,(np.sin(2*np.pi*(53*tt-16*tt*tt))*np.exp(-tt*5)).astype(np.float32),t,.55);put(fx,noise(.7,480,5),t,.6)
    elif k in ('arrow','sync-arrow'):
        put(fx,noise(.13,4400,23),t,.4,.25);put(fx,tone(81,.04),t+.065,.14)
    elif k=='sluice':
        for j in range(8):put(fx,noise(.13,710,20),t+j*.1,.33,-.2+j*.05)
    elif k in ('guard','sync-guard'):
        put(fx,tone(50,.17,'triangle'),t,.43);put(fx,tone(86,.06),t+.025,.26);put(fx,noise(.11,1400,32),t,.26)
    elif k in ('lightning','sync-ray'):
        for j in range(5):put(fx,noise(.06,4700,33),t+j*.04,.44,.25)
        put(fx,tone(43,.2,'triangle'),t,.24)
    elif k=='heal':
        for j,n in enumerate([74,77,81,86]):put(fx,tone(n,.22,'wave'),t+j*.09,.32,-.3)
    elif k=='seal':
        for j,n in enumerate([62,65,69,74]):put(fx,tone(n,.26,'triangle'),t+j*.11,.3,(j-1.5)*.15)
        put(fx,noise(.9,1400,2),t,.17)
    elif k in ('breath','sleep'):
        d=1.7 if k=='breath' else 1.2;tt=np.arange(round(d*SR))/SR;y=noise(d,420,.7)*np.sin(np.pi*tt/d)**2
        put(fx,y,t,.5);put(fx,tone(33,.22,'triangle'),t+.18,.2)
    elif k in ('water-jcut','water-lcut'):
        y=noise(1.7,1800,.8);put(fx,y,t,.13,-.3 if k=='water-jcut' else .3)
    elif k=='key':put(fx,tone(89,.09,'triangle'),t,.33);put(fx,tone(93,.13,'triangle'),t+.1,.24)
    elif k=='save':
        for j,n in enumerate([74,81,86]):put(fx,tone(n,.13),t+j*.095,.26)
    else:handled=False
    if handled:foley.append({'t':t,'type':k,'synthesised':True})
# Water bed follows restored geography, with delayed reflections in the cave.
air=sosfilt(butter(2,[130,1100],btype='bandpass',fs=SR,output='sos'),S.rng.normal(size=N)).astype(np.float32)
tt=np.arange(N)/SR;watergain=np.where(tt<T['scenes'][2]['t0'],.22,np.where(tt<T['scenes'][5]['t0'],.5,.8)).astype(np.float32)
amb[:,0]=air*watergain;amb[:,1]=np.roll(air,187)*watergain
for t in np.arange(T['scenes'][6]['t0']+2.2,T['outro']['t0'],1.8):
    for dt,n in [(0,93),(.12,96),(.25,91)]:put(amb,tone(n,.07,'triangle'),t+dt,.07,.6)
vr,rms=S.balance(voice,music,fx,amb,T['cues']);outenv=eo.music_envelope(N,SR,T['outro']['t0'],3);music*=outenv[:,None];amb*=outenv[:,None]
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=vr)
for a,b in T['silences']:
    for buf in (voice,music,fx,amb):buf[round(a*SR):round(b*SR)]=0
mix=voice+music+fx+amb;peak=float(np.abs(mix).max())
if peak>=.95:
    for buf in (voice,music,fx,amb,mix):buf*=.94/peak
for n,b in [('narracao',voice),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)]:sf.write(E/f'audio/{n}.wav',b,SR,subtype='PCM_24')
(E/'audio/score-events.json').write_text(json.dumps(score,indent=2));(E/'audio/foley-events.json').write_text(json.dumps(foley,indent=2))
(E/'validation/sound-metrics.json').write_text(json.dumps({'sample_rate':SR,'duration':N/SR,'speech_rms':{n:rms(b) for n,b in [('voice',voice),('music',music),('effects',fx),('ambience',amb)]},'silences':T['silences'],'subjective_listening':False},indent=2))
print('Final musical original emRé;5stems,foley por eventos e2silêncios reais. Sem alegar audição.')
