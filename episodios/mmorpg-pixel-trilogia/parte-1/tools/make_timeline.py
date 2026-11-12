"""Measured takes -> contiguous scenes, subtitle cues and a full voice stem."""
from pathlib import Path
import json
import math
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

EP=Path(__file__).resolve().parents[1]
M=json.loads((EP/'episode.json').read_text(encoding='utf-8'))
L=json.loads((EP/'lines.json').read_text(encoding='utf-8'))
SR=48000
lengths=[];audio={}
for line in L:
    y,sr=sf.read(EP/'audio/voice'/f'{line["id"]}.wav',dtype='float32',always_2d=True)
    if sr!=SR:
        g=math.gcd(sr,SR);y=resample_poly(y,SR//g,sr//g).astype(np.float32)
    y=y.mean(axis=1)
    hit=np.flatnonzero(np.abs(y)>.001)
    if not len(hit):raise ValueError('Tomada sem voz: '+line['id'])
    # Keep original take duration for placement; measured last audible sample for speech_end.
    audio[line['id']]=(y,(hit[-1]+1)/SR)
    reading=sum(not c.isspace() for c in line['text'])/15+1.5
    # Round UP and retain >=2 sample steps of the readcheck (40ms) as margin.
    lengths.append(math.ceil(max(1.8,len(y)/SR+.6,reading)*24)/24+.083333333)
groups=[[i for i,l in enumerate(L) if l['scene']==s] for s in range(1,9)]
minimum=[sum(lengths[i] for i in g)+(.5 if s in (5,7) else .08) for s,g in enumerate(groups)]
targets=[10,6,6,6,7,6,9,11]
scene_lengths=[max(targets[s],math.ceil(minimum[s]*4)/4) for s in range(8)]
total=max(64,math.ceil((sum(scene_lengths)+3)*24)/24)
if total>70:raise ValueError(f'Roteiro não cabe sem acelerar: {total:.3f}s')
scene_lengths[-1]+=total-3-sum(scene_lengths)
N=round(total*SR);voice=np.zeros((N,2),np.float32)
scenes=[];cues=[];start=0
titles=['O console impossível','A escolha','Vila das Eclusas','Bosque das Nervuras','A primeira recompensa','O pulso vermelho','A guardiã','O limiar']
for s,g in enumerate(groups):
    t0=start;t1=t0+scene_lengths[s];cursor=t0+(.5 if s in (5,7) else .04)
    for i in g:
        line=L[i];y,end=audio[line['id']]
        at=round(cursor*SR)
        voice[at:at+len(y)]+=y[:,None]
        cue={'id':line['id'],'scene':s+1,'t0':round(cursor,6),'speech_end':round(cursor+end,6),'t1':round(cursor+lengths[i],6),'text':line['text']}
        cues.append(cue);cursor+=lengths[i]
    if cursor>t1+.01:raise ValueError('Fala ultrapassa cena')
    scenes.append({'id':f's{s+1}','title':titles[s],'t0':round(t0,6),'t1':round(t1 if s<7 else total,6),'narrative_end':round(t1,6)})
    start=t1
if cues[-1]['speech_end']>total-2.75:raise ValueError('Convite encobre assinatura')
T={'duration':total,'fps':24,'native':[M['params'].get('native_width',180),M['params'].get('native_height',320)],'scenes':scenes,'cues':cues,
   'outro':{'enabled':True,'duration':3,'t0':total-3,'question':'Você vem descobrir na Parte 2?'},
   'silences':[[scenes[5]['t0'],scenes[5]['t0']+.45],[scenes[7]['t0'],scenes[7]['t0']+.45]],
   'music':{'bpm':120,'beat':.5,'motif':[62,69,72,76]},
   'source':'Actual take samples; speech_end is last audible sample, never subtitle end.'}
(EP/'timeline.json').write_text(json.dumps(T,ensure_ascii=False,indent=2),encoding='utf-8')
(EP/'outro.json').write_text(json.dumps({'enabled':True,'duration':3,'question':{'text':''}},indent=2),encoding='utf-8')
sf.write(EP/'audio/narracao-raw.wav',voice,SR,subtype='PCM_24')
print(f'{total:.3f}s; {len(scenes)} cenas; {len(cues)} cues; fim da voz {cues[-1]["speech_end"]:.3f}s; vinheta {total-3:.3f}s.')
