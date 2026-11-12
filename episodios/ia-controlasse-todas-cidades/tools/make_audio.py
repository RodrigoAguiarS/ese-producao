import sys, numpy as np, soundfile as sf
from common import *
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'));import ese_outro_audio as eo
SR=48000;T=read('timeline.json');EV=read('events.json')['ev'];N=round(T['duration']*SR);validate_timeline(T)
voice,sr=sf.read(P/'audio/narracao-raw.wav',always_2d=True);require(sr==SR and len(voice)==N,'Narração incompatível');voice=np.tanh(voice*1.8)/1.8
mask=voice_mask(T,N);voice*=.13/rms(voice[mask]);music=np.zeros_like(voice);fx=np.zeros_like(voice);amb=np.zeros_like(voice);t=np.arange(N)/SR
# Partitura procedural própria: pulso organizado, tensão crescente e descontinuidade final.
for beat in np.arange(0,61,.625):
 scene=max(i for i,s in enumerate(T['scenes']) if beat>=s['t0']);base=[55,62,65,49,46,43,41,38][scene];add(music,tone(base,0.46,'sine'),beat,.24);add(music,tone(base*2,0.15,'triangle'),beat+.31,.08)
for at,note in [(0,220),(7,247),(14,262),(22.5,196),(30.5,185),(38,165),(47,147),(55,131)]:
 for k in [1,1.25,1.5]:add(music,tone(note*k,2.7,'sine'),at+.2,.035)
amb[:,0]=.018*np.sin(2*np.pi*32*t);amb[:,1]=.018*np.sin(2*np.pi*32.2*t)
foley=[]
for e in EV:
 if e['type'].startswith('ese-'):continue
 at=e['t'];typ=e['type'];foley.append({'t':at,'type':typ})
 if typ in ('route','flow'):add(fx,tone(660,.22,'triangle'),at,.15)
 elif typ in ('scan','relay','deny'):add(fx,tone(180 if typ=='deny' else 420,.3,'triangle'),at,.16)
 elif typ in ('cascade','blackout'):add(fx,noise(.8,round(at*10)),at,.16);add(fx,tone(65,.9),at,.2)
 else:add(fx,tone(320,.18,'triangle'),at,.1)
# Transições breves e vinculadas aos cortes.
for e in EV:
 if e['type']=='transition':add(fx,noise(.22,round(e['t']*10)),e['t'],.06)
# Ducking de música sob fala e vinheta.
duck=np.ones(N)
for c in T['cues']:
 a=max(0,round((c['t0']-.12)*SR));b=min(N,round((c['speech_end']+.15)*SR));duck[a:b]*=.62
music*=duck[:,None];amb*=duck[:,None]**.4;env=eo.music_envelope(N,SR,61,3);music*=env[:,None];amb*=env[:,None]
scale_relative(music,voice,mask,-20);scale_relative(fx,voice,mask,-15);scale_relative(amb,voice,mask,-22)
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=rms(voice[mask]))
mix=voice+music+fx+amb;pk=safe_peak(mix)
if pk>.9:
 for b in (voice,music,fx,amb,mix):b*=.9/pk
for n,b in [('narracao',voice),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)]:save_wav('audio/'+n+'.wav',b)
metrics={'method':'RMS nos intervalos reais t0..speech_end; medições não são audição','stems_during_speech_db':{n:db(rms(b[mask])/rms(voice[mask])) for n,b in [('music',music),('effects',fx),('ambience',amb)]},'voice_peak':safe_peak(voice),'mix_peak':safe_peak(mix),'score_events':int(61/.625),'foley_events':foley,'outro_events':[e for e in EV if e['type'].startswith('ese-')],'audio_sha256':{n:sha(P/'audio'/f'{n}.wav') for n in ['narracao','musica','efeitos','ambiencia','mix']},'subjective_listening':False};write('validation/sound-metrics.json',metrics);write('audio/score-events.json',foley)
print('Cinco stems de 64 s; níveis dB relativos',metrics['stems_during_speech_db'],'; pico',round(metrics['mix_peak'],3),'. Audição não alegada.')
