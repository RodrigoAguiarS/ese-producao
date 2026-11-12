import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *
# Timeline derivada da fala real. Oito cenas; o cue S8B (pergunta) pertence à cena 8.
SR=48000;T=64.;FPS=30;L=read('lines.json');W=read('audio/voice/words-pt.json')
LINES={l['id']:l for l in L}
titles=['COMEÇA A CHOVER','RUAS E RIOS','O CHÃO CEDE','A ÁGUA DESCE','SEM COLHEITA','APAGÃO E ÁGUA','A CONTRAMÃO','UM ANO DE CHUVA']
voice=np.zeros((round(T*SR),2),np.float64)
def take(line):
 x,sr=sf.read(P/'audio/voice'/f'{line["id"]}.wav',always_2d=True)
 if sr!=SR:x=resample_poly(x,SR,sr,axis=0)
 if x.shape[1]==1:x=np.repeat(x,2,axis=1)
 mono=x.mean(1);win=480;r=np.array([np.sqrt(np.mean(mono[k:k+win]**2)+1e-15) for k in range(0,len(mono),win)]);hit=np.where(r>10**(-48/20))[0]
 return x,hit[0]*.01,min(len(x)/SR,(hit[-1]+1)*.01)
TK={k:take(v) for k,v in LINES.items()}
speech=lambda k:TK[k][2]-TK[k][1]
FIRST=.65;S8A=50.55;S8B=56.1  # primeiro pingo em silêncio; pergunta precisa de >=4,2 s em tela antes de 61 s
order=[f'S{i}' for i in range(1,8)];free=S8A-FIRST-sum(speech(k) for k in order);gap=free/7
require(gap>=.3,f'Respiro insuficiente entre falas: {gap:.3f}')
at=FIRST;starts={}
for k in order:starts[k]=at;at+=speech(k)+gap
starts['S8A']=S8A;starts['S8B']=S8B
cues=[]
for i,(k,line) in enumerate(LINES.items()):
 x,onset,offset=TK[k];a=round((starts[k]-onset)*SR);require(a>=0 and a+len(x)<=len(voice),f'Tomada fora da timeline: {k}')
 voice[a:a+len(x)]+=x;end=starts[k]+speech(k)
 scene=min(i,7);q=k=='S8B'
 cues.append({'id':k,'scene':f's{scene+1:02}','t0':round(starts[k],6),'speech_end':round(end,6),'t1':round(end+.45,6),'text':line['text'],'display':'question' if q else 'subtitle','words':W[k]})
# Fronteiras no quadro; cada cena termina logo antes da fala seguinte.
frame=lambda x:round(round(x*FPS)/FPS,6)
bounds=[0]+[frame(starts[k]-.22) for k in order[1:]+['S8A']]+[64]
require(len(bounds)==9 and all(b>a+4 for a,b in zip(bounds,bounds[1:])),'Cena curta demais')
scenes=[{'id':f's{i+1:02}','title':titles[i],'t0':bounds[i],'t1':bounds[i+1]} for i in range(8)]
for c,s in zip(cues[:8],scenes):
 c['t1']=round(min(c['t1'],s['t1']-.04) if c['id']!='S8A' else min(c['t1'],S8B-.1),6)
 require(c['t1']-c['t0']>=1.8,'Cue curto: '+c['id'])
cues[-1]['t1']=round(min(cues[-1]['speech_end']+.45,60.85),6)
require(cues[-1]['speech_end']<=60.9,'Pergunta longa demais')
plan=__import__('json').loads(run([ENV['node'],LIB/'core/branding/ese-outro/tools/plan.mjs','--total','64','--voice-end',str(cues[-1]['speech_end'])]).stdout)
if plan['warnings']:raise ValueError(str(plan['warnings']))
q=LINES['S8B']['text'];beat=.625
write('timeline.json',{'duration':T,'fps':FPS,'scenes':scenes,'cues':cues,'outro':{'enabled':True,'duration':3,'t0':61,'question':q},'outro_plan':plan,'tempo':{'bpm':96,'beat':beat}})
write('outro.json',{'question':{'text':q,'lead':round(61-S8B+.05,3),'highlight':'last'},'voiceEnd':cues[-1]['speech_end']})
sf.write(P/'audio/narracao-raw.wav',voice,SR,subtype='PCM_24')
print('Timeline: 8 cenas, 64 s; respiro',round(gap,3),'s; voz final',round(cues[-1]['speech_end'],3),'s; fronteiras',bounds)
