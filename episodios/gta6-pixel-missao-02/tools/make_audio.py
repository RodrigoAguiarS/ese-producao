"""Partitura e agenda novas; instrumentos chip originais preservados via prepare."""
import sys
from common import *
sys.path.insert(0,str(P/'src/shared'))
from chip import *
import soundfile as sf
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'))
import ese_outro_audio as eo
T=read('timeline.json');EV=read('events.json')['ev'];N=round(48000*T['duration']);SR=48000
v,sr=sf.read(P/'audio/narracao-raw.wav',always_2d=True);assert sr==SR
phone=next(c for c in T['cues'] if c['id']=='s01v');a,b=[round(phone[k]*SR) for k in ['t0','speech_end']]
v[a:b]=bp(v[a:b],350,3400)*1.35
v=np.tanh(v*2)/2
mask=np.zeros(N,dtype=bool)
for c in T['cues']:mask[round(c['t0']*SR):round(c['speech_end']*SR)]=True
def rms(x):return float(np.sqrt(np.mean(x*x)+1e-20))
v*=.135/rms(v[mask]);vr=rms(v[mask]);music=np.zeros((N,2));lead=np.zeros_like(music);fx=np.zeros_like(music);amb=np.zeros_like(music);score=[]
mel=[69,76,72,71,64,67,71,74,72,69,67,64,65,69,71,68]
roots=[45,41,48,40]
for k in range(244):
 at=k*.25
 if at>=61:break
 scene=next(s for s in T['scenes'] if s['t0']<=at<s['t1'])['id']
 density={'s01':.25,'s02':.8,'s03':1,'s04':1.15,'s05':1.05,'s06':.22,'s07':.35,'s08':.45}[scene]
 root=roots[(k//16)%4] if at<43 else 40
 if k%2==0:put(music,tri4(mid(root+(12 if k%4==2 else 0)),.44,v=.3)*density,at,pan=-.12)
 if k%2==0 and scene not in ['s01','s06']:
  note=mel[(k//2)%16] if at<43 else [64,69,71,74][(k//2)%4]
  put(lead,pulse(mid(note),.28,duty=.25,v=.19,vib=.002)*density,at,pan=.24)
  score.append(dict(t=at,note=note,instrument='pulse25',scene=scene))
 if scene in ['s02','s03','s04','s05']:
  if k%4==0:put(music,kick(.2)*density,at)
  if k%4==2:put(music,snare(.12)*density,at)
  put(music,hat(.045)*density,at,pan=(-1 if k%2 else 1)*.35)
music+=echo_snes(lead,.34)
for j,n in enumerate([40,57,59,62,64]):put(music,pulse(mid(n),10.8,duty=.125 if j%2 else .5,v=.03,rel=.6),50+j*.125,pan=(j-2)*.18)
r=rng_for('mission02fx')
for e in EV:
 at=e['t'];ty=e['type'];d=e.get('dur',.4);x=None;g=1
 if ty.startswith('ese-') or ty=='silence':continue
 if ty=='ring':x=sumx(blip(690,.16,.19),np.pad(blip(920,.16,.17),(int(.17*SR),0)))
 elif ty in ['click','door','ui-open']:x=plastic_clack(.18) if ty=='click' else thunk(.22,170)
 elif ty=='drive':x=engine(d,v=.11,speed=1.15)
 elif ty=='honk':x=sumx(blip(330,.18,.13),blip(415,.18,.1))
 elif ty in ['swerve','brake']:
  d=1.4 if ty=='brake' else .35;tm=tt(d);x=crush(bp(r.standard_normal(len(tm)),1600,4100),6)*.15*np.sin(np.pi*np.minimum(1,tm/d))
 elif ty=='step':x=step_snd(r,.3)
 elif ty=='metal':x=sumx(thunk(.25,100),crush(bp(r.standard_normal(int(.8*SR)),400,4500),5)*np.exp(-tt(.8)*4)*.18)
 elif ty=='breath':x=breath(.65,.15,r)
 elif ty in ['scan','sting','alert']:x=fanfare(.14) if ty=='scan' else sweep(440,880,.23,.16)
 elif ty=='whoosh':x=crush(bp(r.standard_normal(int(.24*SR)),500,3500),6)*np.sin(np.pi*tt(.24)/.24)*.1
 elif ty=='rail':
  x=np.zeros(int(4*SR));snd=thunk(.12,120)
  for n in range(12):
   a=round(n*.31*SR);x[a:a+min(len(snd),len(x)-a)]+=snd[:min(len(snd),len(x)-a)]
 elif ty=='blast':
  tm=tt(1.5);x=crush(lp(r.standard_normal(len(tm)),1100),5)*np.exp(-tm*3)*.55+np.sin(2*np.pi*53*tm)*np.exp(-tm*6)*.2
 if x is None:raise ValueError('Evento sem implementação: '+ty)
 put(fx,x,at,g,pan=.06)
tm=np.arange(N)/SR
sea=lp(r.standard_normal(N),650)*(.5+.5*np.sin(tm*.7))
traffic=lp(r.standard_normal(N),190)
hum=np.sin(2*np.pi*60*tm)*.4+np.sin(2*np.pi*180*tm)*.1
mono=sea*.06+traffic*.05+hum*.01
mono[36*SR:50*SR]+=hum[36*SR:50*SR]*.08
amb[:,0]=mono;amb[:,1]=mono*.9+np.roll(mono,37)*.1
duck=np.ones(N)
for c in T['cues']:
 a,b=round(c['t0']*SR),round(c['speech_end']*SR);a0=max(0,a-int(.15*SR));b1=min(N,b+int(.4*SR));low=10**(-7.5/20)
 duck[a0:a]=np.minimum(duck[a0:a],np.linspace(1,low,a-a0));duck[a:b]=np.minimum(duck[a:b],low);duck[b:b1]=np.minimum(duck[b:b1],np.linspace(low,1,b1-b))
music*=duck[:,None];amb*=duck[:,None]**.3
env=eo.music_envelope(N,SR,61,3);music*=env[:,None];amb*=env[:,None]
for buf,db in [(music,-20.5),(fx,-15.5),(amb,-22.5)]:buf*=vr*10**(db/20)/rms(buf[mask])
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=vr)
silences=[]
for e in EV:
 if e['type']!='silence':continue
 a,b=round(e['t']*SR),round((e['t']+e['dur'])*SR);assert not mask[a:b].any()
 for buf in [v,music,fx,amb]:
  ramp=min(int(.02*SR),a);buf[a-ramp:a]*=np.linspace(1,0,ramp)[:,None];buf[a:b]=0;buf[b:b+int(.02*SR)]*=np.linspace(0,1,int(.02*SR))[:,None]
 silences.append(dict(t0=e['t'],t1=e['t']+e['dur']))
mix=v+music+fx+amb;pk=float(np.abs(mix).max())
assert pk<.96,pk
for name,buf in [('narracao',v),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)]:sf.write(P/'audio'/f'{name}.wav',buf,SR,subtype='PCM_24')
db=lambda x:float(20*np.log10(max(x,1e-12)))
metrics=dict(method='RMS coincidente t0..speech_end; nenhum ASR é audição',stems_during_speech_db={n:db(rms(buf[mask])/vr) for n,buf in [('music',music),('effects',fx),('ambience',amb)]},silences=[dict(**s,peak=float(np.abs(mix[round(s['t0']*SR):round(s['t1']*SR)]).max())) for s in silences],voice_peak=float(np.abs(v).max()),mix_peak=pk,score_events=len(score),foley_events=len(EV),phone_voice=dict(cues=['s01v'],processing='banda 350–3400 Hz'),organic_sound='respiração sintetizada sem crush; não é gravação humana',outro_events=[e for e in EV if e['type'].startswith('ese-')],audio_sha256={n:sha(P/'audio'/f'{n}.wav') for n in ['narracao','musica','efeitos','ambiencia','mix']})
write('validation/sound-metrics.json',metrics);write('audio/score-events.json',score)
print('Mix:',pk,'; balanço:',metrics['stems_during_speech_db'],'; silêncios:',metrics['silences'])
