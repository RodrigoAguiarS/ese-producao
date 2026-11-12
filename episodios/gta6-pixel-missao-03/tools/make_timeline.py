"""Medições reais de tomadas e agenda de64s; não altera as vozes para caber."""
import numpy as np,soundfile as sf
from scipy.signal import resample_poly
from common import *
SR=48000;L=read('lines.json');BY={l['id']:l for l in L};WORDS=read('audio/voice/words-pt.json');voice=np.zeros((64*SR,2));cues=[]
edges=[0,8,14,21,28,36,43,50,64];titles=['A previsão','A perseguição','O trem em movimento','Entrada no vagão','Os servidores','A descoberta','A previsão 003','O observador']
scenes=[dict(id=f's0{i+1}',title=titles[i],t0=edges[i],t1=edges[i+1]) for i in range(8)]
def bounds(lid):
 x,sr=sf.read(P/'audio/voice'/f'{lid}.wav',always_2d=True)
 if sr!=SR:x=resample_poly(x,SR,sr)
 if x.shape[1]==1:x=np.repeat(x,2,axis=1)
 rms=np.array([np.sqrt(np.mean(x[k:k+480]**2)+1e-15) for k in range(0,len(x),480)]);hit=np.where(rms>10**(-48/20))[0]
 return x,hit[0]*.01,min(len(x)/SR,(hit[-1]+1)*.01)
B={lid:bounds(lid) for lid in BY}
def place(lid,at,scene,display='subtitle'):
 x,on,off=B[lid];start=round((at-on)*SR);voice[start:start+len(x)]+=x;end=at+off-on
 c=dict(id=lid,scene=scene,t0=round(at,6),speech_end=round(end,6),t1=round(max(end+.6,at+1.8),6),text=BY[lid]['text'],display=display,take_duration=len(x)/SR,source_onset=float(on),voice_start=float(at-on),words=[dict(word=w['word'],start=round(at-on+w['start'],4),end=round(at-on+w['end'],4)) for w in WORDS[lid]])
 cues.append(c);return c
for i in range(1,8):
 c=place(f's0{i}',edges[i-1]+.35,f's0{i}');assert c['t1']<edges[i],c
ids=['s08h','s08q','s08c'];at=60.85-sum(B[lid][2]-B[lid][1] for lid in ids)-1.24;assert at>=50.2,at
for lid in ids:c=place(lid,at,'s08','question' if lid=='s08q' else 'subtitle');at=c['t1']+.02
q=next(c for c in cues if c['id']=='s08q');last=cues[-1]
plan=json.loads(run([ENV['node'],LIB/'core/branding/ese-outro/tools/plan.mjs','--total','64','--voice-end',str(last['speech_end'])]).stdout)
write('timeline.json',dict(duration=64,fps=30,scenes=scenes,cues=cues,outro=dict(enabled=True,duration=3,t0=61,question=BY['s08q']['text']),tempo=dict(bpm=120,beat=.5,subdivision=.125),sync={},outro_plan=plan))
write('outro.json',dict(question=dict(text=BY['s08q']['text'],lead=round(61-q['t0'],4),highlight='last'),voiceEnd=last['speech_end']))
sf.write(P/'audio/narracao-raw.wav',voice,SR,subtype='PCM_24');print('64s;8cenas;fim de voz',last['speech_end'],';pergunta',q['t0'],';cues',[(c['id'],c['t0'],c['speech_end']) for c in cues])
