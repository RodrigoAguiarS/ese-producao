"""Partitura ferroviária nova, instrumentos preservados; foley da agenda real do jogo."""
import sys
from common import *
sys.path.insert(0,str(P/'src/shared'));from chip import *
import soundfile as sf
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'));import ese_outro_audio as eo
T=read('timeline.json');EV=read('events.json')['ev'];N=round(48000*T['duration']);SR=48000
v,sr=sf.read(P/'audio/narracao-raw.wav',always_2d=True);assert sr==SR;v=np.tanh(v*2)/2
mask=np.zeros(N,dtype=bool)
for c in T['cues']:mask[round(c['t0']*SR):round(c['speech_end']*SR)]=True
def rms(x):return float(np.sqrt(np.mean(x*x)+1e-20))
v*=.135/rms(v[mask]);vr=rms(v[mask]);music=np.zeros((N,2));lead=np.zeros_like(music);fx=np.zeros_like(music);amb=np.zeros_like(music);score=[]
mel=[64,67,68,71,72,68,67,64,59,64,67,71,68,65,64,59];roots=[45,45,41,40]
for k in range(488):
 at=k*.125
 if at>=61:break
 scene=next(s for s in T['scenes'] if s['t0']<=at<s['t1'])['id'];dense={'s01':.25,'s02':.85,'s03':1,'s04':1.1,'s05':.38,'s06':.3,'s07':.46,'s08':.2}[scene]
 root=roots[(k//32)%4] if at<43 else 40
 if k%4 in [0,3] and (scene in ['s02','s03','s04'] or k%8==0):put(music,tri4(mid(root+(12 if k%8==3 else 0)),.24,v=.29)*dense,at,pan=-.1)
 if k%4==1 and scene not in ['s06','s08']:
  note=mel[(k//4)%16];put(lead,pulse(mid(note),.2,duty=.125,v=.14,vib=.001)*dense,at,pan=.25);score.append(dict(t=at,note=note,instrument='pulse12',scene=scene))
 if scene in ['s02','s03','s04']:
  if k%8==0:put(music,kick(.19)*dense,at)
  if k%8==4:put(music,snare(.11)*dense,at)
  if k%2==0:put(music,hat(.04)*dense,at,pan=(-1 if k%4 else 1)*.3)
music+=echo_snes(lead,.34)
for j,n in enumerate([40,57,59,62,64]):put(music,pulse(mid(n),17.8,duty=.25,v=.022,rel=.6),43+j*.25,pan=(j-2)*.17)
r=rng_for('tremfantasma')
for e in EV:
 at=e['t'];ty=e['type'];d=e.get('dur',.4);x=None
 if ty.startswith('ese-') or ty=='silence':continue
 if ty in ['click','door']:x=plastic_clack(.18) if ty=='click' else thunk(.23,100)
 elif ty=='drive':x=engine(d,v=.095,speed=1.7)
 elif ty=='honk':x=sumx(blip(440,.13,.11),blip(550,.13,.08))
 elif ty=='step':x=step_snd(r,.26)
 elif ty=='metal':x=sumx(thunk(.22,130),crush(bp(r.standard_normal(int(.5*SR)),600,4200),6)*np.exp(-tt(.5)*6)*.13)
 elif ty=='jump':x=sweep(180,600,.22,.13)
 elif ty=='heart':x=heart(.2)
 elif ty=='servo':x=sweep(1100,440,.38,.08,duty=.125)
 elif ty=='scan':x=fanfare(.11)
 elif ty=='alert':x=sumx(blip(220,.24,.12),np.pad(blip(330,.2,.1),(round(.28*SR),0)))
 elif ty=='whoosh':x=crush(bp(r.standard_normal(int(.24*SR)),500,3500),6)*np.sin(np.pi*tt(.24)/.24)*.09
 elif ty=='rail':
  x=np.zeros(round(d*SR));snd=thunk(.1,135)
  for n in range(int(d/.29)):
   a=round(n*.29*SR);length=min(len(snd),len(x)-a);x[a:a+length]+=snd[:length]
 if x is None:raise ValueError('Evento sem foley:'+ty)
 put(fx,x,at,pan=.04)
tm=np.arange(N)/SR;hum=np.sin(2*np.pi*60*tm)*.25+np.sin(2*np.pi*180*tm)*.08;air=lp(r.standard_normal(N),800)
mono=air*.04+lp(r.standard_normal(N),160)*.06+hum*.035
mono[28*SR:50*SR]+=hum[28*SR:50*SR]*.07;amb[:,0]=mono;amb[:,1]=mono*.9+np.roll(mono,41)*.1
duck=np.ones(N)
for c in T['cues']:
 a,b=round(c['t0']*SR),round(c['speech_end']*SR);a0=max(0,a-int(.15*SR));b1=min(N,b+int(.4*SR));low=10**(-7.5/20)
 duck[a0:a]=np.minimum(duck[a0:a],np.linspace(1,low,a-a0));duck[a:b]=np.minimum(duck[a:b],low);duck[b:b1]=np.minimum(duck[b:b1],np.linspace(low,1,b1-b))
music*=duck[:,None];amb*=duck[:,None]**.3;env=eo.music_envelope(N,SR,61,3);music*=env[:,None];amb*=env[:,None]
for buf,db in [(music,-20.5),(fx,-15.5),(amb,-22.5)]:buf*=vr*10**(db/20)/rms(buf[mask])
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=vr)
sil=[]
for e in EV:
 if e['type']!='silence':continue
 a,b=round(e['t']*SR),round((e['t']+e['dur'])*SR);assert not mask[a:b].any()
 for buf in [v,music,fx,amb]:
  n=min(int(.02*SR),a);buf[a-n:a]*=np.linspace(1,0,n)[:,None];buf[a:b]=0;buf[b:b+int(.02*SR)]*=np.linspace(0,1,int(.02*SR))[:,None]
 sil.append(dict(t0=e['t'],t1=e['t']+e['dur']))
mix=v+music+fx+amb;pk=float(np.abs(mix).max());assert pk<.96,pk
for n,buf in [('narracao',v),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)]:sf.write(P/'audio'/f'{n}.wav',buf,SR,subtype='PCM_24')
db=lambda x:float(20*np.log10(max(x,1e-12)))
metrics=dict(method='RMS coincidente t0..speech_end; ASR não é audição',stems_during_speech_db={n:db(rms(buf[mask])/vr) for n,buf in [('music',music),('effects',fx),('ambience',amb)]},silences=[dict(**s,peak=float(np.abs(mix[round(s['t0']*SR):round(s['t1']*SR)]).max())) for s in sil],voice_peak=float(np.abs(v).max()),mix_peak=pk,score_events=len(score),foley_events=len(EV),outro_events=[e for e in EV if e['type'].startswith('ese-')],audio_sha256={n:sha(P/'audio'/f'{n}.wav') for n in ['narracao','musica','efeitos','ambiencia','mix']})
write('validation/sound-metrics.json',metrics);write('audio/score-events.json',score);print('Mix',pk,';balanço',metrics['stems_during_speech_db'],';silêncios',metrics['silences'])
