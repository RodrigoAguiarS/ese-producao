import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from common import *
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'));import ese_outro_audio as eo
# Mix autoral: kalimba por gota, marimba, baixo, woodblock e glockenspiel; tudo sintetizado localmente.
SR=48000;T=read('timeline.json');EV=read('events.json')['ev'];N=round(T['duration']*SR);validate_timeline(T)
voice,sr=sf.read(P/'audio/narracao-raw.wav',always_2d=True);require(sr==SR and len(voice)==N,'Narração incompatível')
voice=np.tanh(voice*1.75)/1.75;mask=voice_mask(T,N);voice*=.13/rms(voice[mask])
music=np.zeros_like(voice);fx=np.zeros_like(voice);amb=np.zeros_like(voice);t=np.arange(N)/SR
S=T['scenes'];rng=np.random.default_rng(23);BEAT=.625
def lp(x,fc,o=2,kind='low'):return sosfilt(butter(o,fc,kind,fs=SR,output='sos'),x)
def kal(f,d=.6):
 u=np.arange(round(d*SR))/SR;return (np.sin(2*np.pi*f*u)+.32*np.sin(2*np.pi*f*2.76*u)*np.exp(-u*18))*np.exp(-u*7)*np.minimum(1,u/.002)
def mar(f,d=.42):
 u=np.arange(round(d*SR))/SR;return (np.sin(2*np.pi*f*u)+.5*np.sin(2*np.pi*f*4*u)*np.exp(-u*30))*np.exp(-u*10)*np.minimum(1,u/.003)
def bass(f,d=.5):
 u=np.arange(round(d*SR))/SR;return np.sin(2*np.pi*f*u)*np.exp(-u*4)*np.minimum(1,u/.008)
def wood(f=1050):
 u=np.arange(round(.09*SR))/SR;return (np.sin(2*np.pi*f*u)+.5*np.sin(2*np.pi*f*1.6*u))*np.exp(-u*62)
def glock(f,d=1.1):
 u=np.arange(round(d*SR))/SR;return (np.sin(2*np.pi*f*u)+.25*np.sin(2*np.pi*f*2.76*u)*np.exp(-u*8))*np.exp(-u*3.4)*np.minimum(1,u/.002)
def shak():
 x=lp(rng.standard_normal(round(.07*SR)),5200,2,'high');u=np.arange(len(x))/SR;return x*np.exp(-u*55)
def thud(f=52,d=.55):
 u=np.arange(round(d*SR))/SR;fr=f*(1+.9*np.exp(-u*30));return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-u*8)
def hiss(d,fc,seed,kind='high'):
 r=np.random.default_rng(seed);x=lp(r.standard_normal(round(d*SR)),fc,2,kind);u=np.arange(len(x))/SR;return x*np.minimum(1,u/.008)*np.minimum(1,(d-u)/.05)
SC=[110,123.47,98,82.41,110,146.83,98,130.81];NOTES=[220,246.94,277.18,329.63,369.99,440,493.88,554.37]
STATE=[0,1,1,2,3,4,5,6]  # 0 gotas,1 marimba,2 grave,3 rarefaz,4 quase-silêncio,5 marcha,6 fim
for i,s in enumerate(S):
 a,b=s['t0'],min(s['t1'],61);st=STATE[i];r=SC[i];k=0
 for at in np.arange(a,b,BEAT/2):
  if st==1:
   if k%2==0:add(music,mar(NOTES[k%6]*.5),at,.10)
   if k%4==2:add(music,bass(r),at,.15)
   if k%2:add(music,shak(),at,.016)
  elif st==2:
   add(music,bass(r,.34),at,.13);add(music,mar(NOTES[(k*3)%5]*.5),at,.05)
   if k%8==0:add(music,thud(r*.5),at,.24)
  elif st==3:
   hold=1-(at-a)/(b-a)
   if k%2==0 and rng.random()<hold+.15:add(music,mar(NOTES[k%6]*.5),at,.09)
   if k%8==0:add(music,bass(r),at,.12)
  elif st==5:
   add(music,bass(r,.28),at,.15 if k%2==0 else .07);
   if k%2:add(music,wood(),at,.05)
   if k%4==0:add(music,mar(NOTES[k%6]*.5),at,.08)
  k+=1
# Cena 6: fim do glockenspiel (só depois do apagão); cena 8: uma nota por andar
c6=S[5]['t0']
for i,at in enumerate(np.arange(c6+1.7,S[5]['t1'],BEAT*2)):add(music,glock([659.25,587.33,523.25,587.33,493.88,523.25][i%6],1.0),at,.05)
# ambiência: chuva por trecho, grave limpo sob a voz e brilho reduzido
base=rng.standard_normal(N);low=lp(base,700);mid=lp(lp(base,700,2,'high'),2600);high=lp(base,3200,2,'high')
sc=np.zeros(N);bri=np.zeros(N);ga=[.2,.5,.42,.6,.36,.5,.55,.5];hb=[.1,.28,.22,.34,.18,.3,.32,.26]
for i,s in enumerate(S):
 a,b=round(s['t0']*SR),round(s['t1']*SR);sc[a:b]=ga[i];bri[a:b]=hb[i]
def smooth(x,w):
 c=np.cumsum(np.concatenate([[0.],x]));a=np.clip(np.arange(len(x))-w//2,0,len(x));b=np.clip(np.arange(len(x))+w//2,0,len(x));return (c[b]-c[a])/np.maximum(1,b-a)
sc=smooth(sc,int(.45*SR));bri=smooth(bri,int(.45*SR))
ramp=np.clip((t-.7)/3.2,0,1);sc*=ramp;bri*=ramp
# abertura em silêncio e dois quase-silêncios (apagão e pergunta)
quiet=np.ones(N)
for a,b,lv in [(c6+.93,c6+1.65,.04),(T['cues'][-1]['t0']-.55,T['cues'][-1]['t0']-.05,.14)]:
 x0,x1=round(a*SR),round(b*SR);quiet[x0:x1]=lv
quiet=smooth(quiet,int(.06*SR))
mono=(low*.9+mid*.55)*sc+high*bri*.4;amb[:,0]=mono*quiet;amb[:,1]=np.roll(mono,int(.011*SR))*quiet
music*=quiet[:,None]
# foley por material
foley=[]
for e in EV:
 ty=e['type'];at=e['t']
 if ty.startswith('ese-'):continue
 foley.append({'t':at,'type':ty})
 if ty=='drop':
  add(fx,hiss(.05,2400,int(at*99)),at,.08);add(fx,thud(420,.05),at,.05);add(music,kal(NOTES[e['i']%8],.55),at,.12)
 elif ty=='manhole':add(fx,lp(hiss(1.1,400,3,'low'),1600),at,.14)
 elif ty=='river-over':add(fx,lp(hiss(1.6,300,4,'low'),900),at,.16)
 elif ty=='car-stall':add(fx,thud(70,.3),at,.14)
 elif ty=='infiltrate':add(fx,lp(hiss(1.4,500,5,'low'),1200),at,.07)
 elif ty=='crack':add(fx,hiss(.08,2800,6),at,.11);add(fx,thud(150,.14),at,.16)
 elif ty=='slide':add(fx,lp(hiss(2.9,110,7,'low'),420),at,.48);add(fx,thud(46,.9),at,.3)
 elif ty=='mud-hit':add(fx,thud(58,.5),at,.3);add(fx,lp(hiss(.6,260,8,'low'),800),at,.16)
 elif ty=='current':add(fx,lp(hiss(3.5,220,9,'low'),700),at,.14)
 elif ty=='bridge':
  for k in range(4):add(fx,kal(180+k*73,.25)*np.exp(-np.arange(round(.25*SR))/SR*9),at+k*.06,.1)
  add(fx,thud(60,.7),at+.25,.22)
 elif ty=='bridge-splash':add(fx,lp(hiss(.9,380,10,'low'),1500),at,.3);add(fx,thud(52,.6),at,.28)
 elif ty=='crop':add(fx,lp(hiss(.8,500,11,'low'),1500),at,.08)
 elif ty=='truck-stuck':
  u=np.arange(round(1.5*SR))/SR;x=np.sin(2*np.pi*(84+22*np.sin(u*18))*u)*np.minimum(1,u/.05)*np.exp(-u*.9);add(fx,x,at,.09)
 elif ty=='crate':add(fx,thud(240,.09),at,.08)
 elif ty=='spark':
  for k in range(7):add(fx,hiss(.04,3000,20+k),at+k*.16+rng.random()*.08,.09)
 elif ty=='blackout':add(fx,thud(58,.5),at,.28)
 elif ty=='cut':add(fx,hiss(.24,1400,31),at,.07)
 elif ty=='crack-pipe':
  add(fx,thud(1200,.04),at,.1)
  for k in range(5):add(fx,thud(700+k*50,.05),at+.28+k*.31,.05)
 elif ty=='steps':
  for k in range(6):add(fx,lp(hiss(.05,700,50+k,'low'),900),at+k*.085,.06)
 elif ty=='floor':
  add(fx,thud(120-e['i']*6,.22),at+.24,.2);add(music,glock(NOTES[e['i']]*1.0,1.0),at+.2,.1)
 elif ty=='question-plate':add(music,glock(830.6,1.6),at,.09)
 elif ty=='tide':add(fx,lp(hiss(.55,260,70+int(at*10),'low'),1100),at,.13)
# ducking suave sob a voz (ataque 150 ms, liberação 420 ms)
duck=np.ones(N)
for c in T['cues']:
 a=max(0,round((c['t0']-.14)*SR));b=min(N,round((c['speech_end']+.3)*SR));duck[a:b]=.62
d2=np.zeros(N);d2[0]=duck[0];aa=np.exp(-1/(.15*SR));rr=np.exp(-1/(.42*SR))
for i in range(1,N):
 c=aa if duck[i]<d2[i-1] else rr;d2[i]=duck[i]+(d2[i-1]-duck[i])*c
music*=d2[:,None];amb*=(d2**.5)[:,None]
env=eo.music_envelope(N,SR,61,3);music*=env[:,None];amb*=env[:,None]
scale_relative(music,voice,mask,-20);scale_relative(fx,voice,mask,-15);scale_relative(amb,voice,mask,-22)
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=rms(voice[mask]))
music[:round(.5*SR)]*=0;amb[:round(.5*SR)]*=0
mix=voice+music+fx+amb;pk=safe_peak(mix)
if pk>.9:
 for b in (voice,music,fx,amb,mix):b*=.9/pk
for n,b in [('narracao',voice),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)]:save_wav('audio/'+n+'.wav',b)
metrics={'method':'RMS nos intervalos reais t0..speech_end; medições não são audição','stems_during_speech_db':{n:db(rms(b[mask])/rms(voice[mask])) for n,b in [('music',music),('effects',fx),('ambience',amb)]},'voice_peak':safe_peak(voice),'mix_peak':safe_peak(mix),'foley_events':foley,'outro_events':[e for e in EV if e['type'].startswith('ese-')],'audio_sha256':{n:sha(P/'audio'/f'{n}.wav') for n in ['narracao','musica','efeitos','ambiencia','mix']},'subjective_listening':False}
write('validation/sound-metrics.json',metrics);write('audio/score-events.json',foley)
print('Cinco stems de 64 s; dB relativos',metrics['stems_during_speech_db'],'; pico',round(metrics['mix_peak'],3),'. Audição não alegada.')
