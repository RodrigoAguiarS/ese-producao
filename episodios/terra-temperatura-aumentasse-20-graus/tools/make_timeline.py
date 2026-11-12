import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *
SR=48000;T=64.;L=read('lines.json');W=read('audio/voice/words-pt.json')
titles=['O PLANETA ESQUENTA','O CALOR INSUPORTÁVEL','O COLAPSO ELÉTRICO','O PERIGO INVISÍVEL','A NATUREZA SOB PRESSÃO','OS OCEANOS','A CRISE GLOBAL','UM NOVO LIMITE']
bounds=[0,6,14,22,29.5,38,47.5,55.5,64]
scenes=[{'id':f's{i+1:02}','title':titles[i],'t0':bounds[i],'t1':bounds[i+1]} for i in range(8)]
voice=np.zeros((round(T*SR),2),np.float64);cues=[]
def place(line,at,scene,display='subtitle',tail=.55):
 x,sr=sf.read(P/'audio/voice'/f'{line["id"]}.wav',always_2d=True)
 if sr!=SR:x=resample_poly(x,SR,sr,axis=0)
 if x.shape[1]==1:x=np.repeat(x,2,axis=1)
 mono=x.mean(1);win=480;r=np.array([np.sqrt(np.mean(mono[k:k+win]**2)+1e-15) for k in range(0,len(mono),win)]);hit=np.where(r>10**(-48/20))[0]
 onset=hit[0]*.01;offset=min(len(x)/SR,(hit[-1]+1)*.01);start=round((at-onset)*SR)
 require(start>=0 and start+len(x)<=len(voice),f'Tomada fora da timeline: {line["id"]}')
 voice[start:start+len(x)]+=x;end=at+(offset-onset)
 cue={'id':line['id'],'scene':scene,'t0':round(at,6),'speech_end':round(end,6),'t1':round(max(end+tail,at+1.8),6),'text':line['text'],'display':display,'words':W[line['id']]};cues.append(cue);return cue
starts=[.25,6.25,14.20,22.20,29.70,38.20,47.70,55.70]
for i,line in enumerate(L):
 c=place(line,starts[i],scenes[i]['id'],'question' if i==7 else 'subtitle',.45 if i==7 else .6)
 limit=60.72 if i==7 else scenes[i]['t1']-.12
 if c['speech_end']>limit:raise ValueError(f'Fala {line["id"]} excede cena: {c["speech_end"]:.2f}>{limit:.2f}')
 c['t1']=round(min(c['t1'],60.8 if i==7 else scenes[i]['t1']-.1),6)
plan=__import__('json').loads(run([ENV['node'],LIB/'core/branding/ese-outro/tools/plan.mjs','--total','64','--voice-end',str(cues[-1]['speech_end'])]).stdout)
if plan['warnings']:raise ValueError(str(plan['warnings']))
outro={'enabled':True,'duration':3,'t0':61,'question':L[-1]['text']}
write('timeline.json',{'duration':T,'fps':30,'scenes':scenes,'cues':cues,'outro':outro,'outro_plan':plan,'tempo':{'bpm':102,'beat':60/102}})
write('outro.json',{'question':{'text':L[-1]['text'],'lead':61-starts[-1],'highlight':'last'},'voiceEnd':cues[-1]['speech_end']})
sf.write(P/'audio/narracao-raw.wav',voice,SR,subtype='PCM_24')
print('Timeline: 8 cenas, 64 s; voz final',round(cues[-1]['speech_end'],3),'s; vinheta 61–64 s.')
