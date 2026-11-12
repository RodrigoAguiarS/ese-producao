"""Timeline fixa vertical de 64 s, cues e palavras medidos das tomadas reais."""
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *
SR=48000; TOTAL=64; OT=61
L=read('lines.json');BY={x['id']:x for x in L};WORDS=read('audio/voice/words-pt.json')
voice=np.zeros((TOTAL*SR,2));cues=[]
edges=[0,8,14,21,28,36,43,50,64]
titles=['A ligação','A corrida','O bloqueio','Os perseguidores','A ponte','A carga','Projeto Oráculo','A próxima previsão']
scenes=[dict(id=f's0{i+1}',title=titles[i],t0=edges[i],t1=edges[i+1]) for i in range(8)]
def bounds(lid):
 x,sr=sf.read(P/'audio/voice'/f'{lid}.wav',always_2d=True)
 if sr!=SR:x=resample_poly(x,SR,sr)
 if x.shape[1]==1:x=np.repeat(x,2,axis=1)
 rms=np.array([np.sqrt(np.mean(x[k:k+480]**2)+1e-15) for k in range(0,len(x),480)])
 hit=np.where(rms>10**(-48/20))[0]
 return x,float(hit[0]*.01),min(len(x)/SR,float((hit[-1]+1)*.01))
B={lid:bounds(lid) for lid in BY}
def place(lid,at,scene,display='subtitle'):
 x,on,off=B[lid];start=round((at-on)*SR);voice[start:start+len(x)]+=x;end=at+off-on
 c=dict(id=lid,scene=scene,t0=round(at,6),speech_end=round(end,6),t1=round(max(end+.6,at+1.8),6),text=BY[lid]['text'],display=display,take_duration=len(x)/SR,source_onset=on,voice_start=at-on,words=[dict(word=w['word'],start=round(at-on+w['start'],4),end=round(at-on+w['end'],4)) for w in WORDS[lid]])
 cues.append(c);return c
c=place('s01',.25,'s01');v=place('s01v',c['t1']+.02,'s01')
assert v['t1']<8,('s01',v)
for i in range(2,8):
 c=place(f's0{i}',edges[i-1]+.35,f's0{i}');assert c['t1']<edges[i],c
# 50–61: previsão, pergunta e convite; fim da fala 60,85 deixa assinatura livre.
duration=lambda lid:B[lid][2]-B[lid][1]
ids=['s08h','s08q','s08c'];at=60.85-sum(duration(lid) for lid in ids)-1.24
assert at>=50.2,at
for lid in ids:
 c=place(lid,at,'s08','question' if lid=='s08q' else 'subtitle');at=c['t1']+.02
q=next(c for c in cues if c['id']=='s08q');last=cues[-1]
plan=json.loads(run([ENV['node'],LIB/'core/branding/ese-outro/tools/plan.mjs','--total','64','--voice-end',str(last['speech_end'])]).stdout)
write('timeline.json',dict(duration=64,fps=30,scenes=scenes,cues=cues,outro=dict(enabled=True,duration=3,t0=61,question=BY['s08q']['text']),tempo=dict(bpm=120,beat=.5,subdivision=.125),sync={},outro_plan=plan))
write('outro.json',dict(question=dict(text=BY['s08q']['text'],lead=round(61-q['t0'],4),highlight='last'),voiceEnd=last['speech_end']))
sf.write(P/'audio/narracao-raw.wav',voice,SR,subtype='PCM_24')
print('64 s, 8 cenas; fala final:',last['speech_end'],'; vinheta 61–64. Cues:',[(c['id'],c['t0'],c['speech_end'],c['t1']) for c in cues])
