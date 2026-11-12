import sys, numpy as np, soundfile as sf
from common import *
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'));import ese_outro_audio as eo
SR=48000;T=read('timeline.json');EV=read('events.json')['ev'];N=round(T['duration']*SR);validate_timeline(T)
voice,sr=sf.read(P/'audio/narracao-raw.wav',always_2d=True);require(sr==SR and len(voice)==N,'Narração incompatível');voice=np.tanh(voice*1.75)/1.75
mask=voice_mask(T,N);voice*=.13/rms(voice[mask]);music=np.zeros_like(voice);fx=np.zeros_like(voice);amb=np.zeros_like(voice);t=np.arange(N)/SR
# Partitura original: pulso térmico ascendente, rede nervosa, suspensão aquática e convergência final.
beat=60/102
for at in np.arange(0,61,beat):
 scene=max(i for i,s in enumerate(T['scenes']) if at>=s['t0']);base=[55,58,49,46,43,38,41,36][scene]
 gain=[.20,.19,.23,.15,.16,.12,.25,.08][scene];add(music,tone(base,.42,'sine'),at,gain);add(music,tone(base*2,.10,'triangle'),at+.28,gain*.35)
for at,note in [(0,220),(7,247),(14,196),(22,174),(30,165),(38,131),(47,147),(56,110)]:
 for k in [1,1.25,1.5]:add(music,tone(note*k,2.5,'sine'),at+.15,.032)
amb[:,0]=.014*np.sin(2*np.pi*31*t)+.006*np.sin(2*np.pi*63*t);amb[:,1]=.014*np.sin(2*np.pi*31.3*t)+.006*np.sin(2*np.pi*62.7*t)
foley=[]
for e in EV:
 if e['type'].startswith('ese-'):continue
 at=e['t'];typ=e['type'];foley.append({'t':at,'type':typ})
 if typ=='thermal-jump':add(fx,noise(.45,11),at,.14);add(fx,tone(72,.8),at,.22)
 elif typ in ('compressor','grid-load'):add(fx,tone(480,.22,'triangle'),at,.13)
 elif typ in ('relay','blackout'):add(fx,noise(.35,round(at*10)),at,.14);add(fx,tone(58,.6),at,.18)
 elif typ=='humidity':add(fx,tone(760,.18,'sine'),at,.10)
 elif typ=='fire-risk':add(fx,noise(.18,51),at,.09)
 elif typ=='ocean-layer':add(fx,tone(94,.9,'sine'),at,.10)
 elif typ=='global-pressure':add(fx,tone(52,.8),at,.20)
 else:add(fx,tone(330,.14,'triangle'),at,.07)
for e in EV:
 if e['type']=='transition':add(fx,noise(.20,round(e['t']*10)),e['t'],.05)
duck=np.ones(N)
for c in T['cues']:
 a=max(0,round((c['t0']-.12)*SR));b=min(N,round((c['speech_end']+.15)*SR));duck[a:b]*=.60
music*=duck[:,None];amb*=duck[:,None]**.45;env=eo.music_envelope(N,SR,61,3);music*=env[:,None];amb*=env[:,None]
scale_relative(music,voice,mask,-20);scale_relative(fx,voice,mask,-15);scale_relative(amb,voice,mask,-22)
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=rms(voice[mask]))
mix=voice+music+fx+amb;pk=safe_peak(mix)
if pk>.9:
 for b in (voice,music,fx,amb,mix):b*=.9/pk
for n,b in [('narracao',voice),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)]:save_wav('audio/'+n+'.wav',b)
metrics={'method':'RMS nos intervalos reais t0..speech_end; medições não são audição','stems_during_speech_db':{n:db(rms(b[mask])/rms(voice[mask])) for n,b in [('music',music),('effects',fx),('ambience',amb)]},'voice_peak':safe_peak(voice),'mix_peak':safe_peak(mix),'score_events':int(61/beat),'foley_events':foley,'outro_events':[e for e in EV if e['type'].startswith('ese-')],'audio_sha256':{n:sha(P/'audio'/f'{n}.wav') for n in ['narracao','musica','efeitos','ambiencia','mix']},'subjective_listening':False};write('validation/sound-metrics.json',metrics);write('audio/score-events.json',foley)
print('Cinco stems de 64 s; níveis dB relativos',metrics['stems_during_speech_db'],'; pico',round(metrics['mix_peak'],3),'. Audição não alegada.')
