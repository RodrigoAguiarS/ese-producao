"""User revision: narration and official outro only; music/transition noise removed."""
import sys, numpy as np, soundfile as sf
from common import *
sys.path.insert(0,str(LIB/'core/branding/ese-outro/audio'))
import ese_outro_audio as eo
SR=48000;T=read('timeline.json'); EV=read('events.json')['ev'];CHANGE=read('audio-change.json');N=round(T['duration']*SR)
v,sr=sf.read(P/'audio/narracao-raw.wav',always_2d=True)
assert sr==SR and len(v)==N
assert CHANGE['policy']=='narration-and-official-outro-only'
v=np.tanh(v*2.2)/2.2
mask=np.zeros(N,dtype=bool)
for c in T['cues']:mask[round(c['t0']*SR):round(c['speech_end']*SR)]=True
def rms(x):return float(np.sqrt(np.mean(x*x)+1e-20))
v*=.135/rms(v[mask]);vr=rms(v[mask])
music=np.zeros((N,2));fx=np.zeros_like(music);amb=np.zeros_like(music)
eo.add_outro_sounds(fx,[e for e in EV if e['type'].startswith('ese-')],SR,voice_rms=vr)
mix=v+fx
if float(np.abs(mix).max())>.86:raise ValueError('Rever pico sem modificar a narração original.')
for name,buf in [('narracao',v),('musica',music),('efeitos',fx),('ambiencia',amb),('mix',mix)]:sf.write(P/'audio'/f'{name}.wav',buf,SR,subtype='PCM_24')
if sha(P/'audio/narracao.wav')!=CHANGE['previous_narration_sha256']:raise ValueError('Narração alterada inesperadamente.')
if sha(P/'video-silent.mp4')!=CHANGE['silent_video_sha256']:raise ValueError('Imagem alterada inesperadamente.')
sound=dict(policy=CHANGE['policy'],silences=[],stems_during_speech_db={name:20*np.log10(rms(buf[mask])/rms(v[mask])) for name,buf in [('music',music),('effects',fx),('ambience',amb)]},bridges=[],suppressed_events=[e for e in EV if not e['type'].startswith('ese-')],retained_events=[e for e in EV if e['type'].startswith('ese-')],voice_peak=float(np.abs(v).max()),mix_peak=float(np.abs(mix).max()),music_max=float(np.abs(music).max()),ambience_max=float(np.abs(amb).max()),effects_before_outro_max=float(np.abs(fx[:61*SR]).max()),narration_identical=True,silent_video_identical=True,audio_sha256={name:sha(P/'audio'/f'{name}.wav') for name in ['narracao','musica','efeitos','ambiencia','mix']})
for i in [3,5]:
    a=T['cues'][i]['speech_end']+.20;b=T['scenes'][i+1]['t0']-.4;aa,bb=round(a*SR),round(b*SR)
    sound['silences'].append({'t0':a,'t1':b,'voice_dbfs':20*np.log10(rms(v[aa:bb])),'mix_dbfs':20*np.log10(rms(mix[aa:bb])),'nonvoice_max':float(np.abs(fx[aa:bb]).max())})
write('validation/sound-metrics.json',sound);write('audio/score-events.json',[])
print('Música, ambiência e efeitos de transição zerados. Narração idêntica por SHA-256; somente vinheta oficial no stem de efeitos.')
