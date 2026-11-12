import math, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *
SR=48000; total=64.; D=read('audio/voice/dur.json'); L=read('lines.json')
titles=['O oceano sem ondas','A zona de transição','Água na estrutura','A prova brasileira','Capacidade e quantidade','Mudança de fase','O limite da hipótese','Uma pedra, outro mundo']
# Minimum real speech plus readable tails, expanded on the original 80-bpm quarter-beat grid.
mins=[7.125,7.5,8.25,8.25,7.5,6,7.125]
lengths=[max(v,math.ceil((D[L[i]['id']]+1.2)/.1875)*.1875) for i,v in enumerate(mins)]
if sum(lengths)>52.5: raise ValueError('Encurtar roteiro; não acelerar voz.')
scenes=[]; cues=[]; voice=np.zeros((int(total*SR),2),np.float64); cursor=0
def place(line,at,scene,display='subtitle'):
    x,sr=sf.read(P/'audio/voice'/f'{line["id"]}.wav',always_2d=True)
    if sr!=SR: x=resample_poly(x,SR,sr)
    if x.shape[1]==1: x=np.repeat(x,2,axis=1)
    # Keep all original samples; speech_end is measured from voice energy, not subtitle tail.
    mono=x.mean(1); win=480
    rms=np.array([np.sqrt(np.mean(mono[k:k+win]**2)+1e-15) for k in range(0,len(mono),win)])
    hit=np.where(rms>10**(-48/20))[0]
    if not len(hit): raise ValueError('Tomada silenciosa')
    onset=hit[0]*.01; offset=min(len(x)/SR,(hit[-1]+1)*.01)
    # Cue placed at measured onset, guaranteeing caption/audio sync.
    start=round((at-onset)*SR); voice[start:start+len(x)]+=x
    end=at+(offset-onset)
    cue=dict(id=line['id'],scene=scene,t0=round(at,6),speech_end=round(end,6),t1=round(max(end+.65,at+1.8),6),text=line['text'],display=display,take_duration=len(x)/SR,source_onset=onset)
    cues.append(cue)
    return cue
for i,length in enumerate(lengths):
    scenes.append(dict(id=f's{i+1:02}',title=titles[i],t0=cursor,t1=cursor+length))
    c=place(L[i],cursor+.375,f's{i+1:02}')
    if c['t1']>cursor+length-.25: raise ValueError('Legenda sem cauda segura')
    cursor+=length
scenes.append(dict(id='s08',title=titles[7],t0=cursor,t1=total))
question_at=53.25
if cursor>question_at-.5: question_at=cursor+.75
place(L[7],question_at,'s08','question')
c=place(L[8],57.0,'s08')
if c['speech_end']>61.25 or c['t1']>61.3: raise ValueError('Convite invade assinatura/visual da vinheta')
plan=__import__('json').loads(run([ENV['node'],LIB/'core/branding/ese-outro/tools/plan.mjs','--total','64','--voice-end',str(c['speech_end'])]).stdout)
outro={'enabled':True,'duration':3,'t0':61,'question':L[7]['text']}
write('timeline.json',dict(duration=total,fps=30,scenes=scenes,cues=cues,outro=outro,tempo={'bpm':80,'beat':.75,'subdivision':.1875},outro_plan=plan))
write('outro.json',{'question':{'text':L[7]['text'],'lead':61-question_at,'highlight':'last'},'voiceEnd':c['speech_end']})
sf.write(P/'audio/narracao-raw.wav',voice,SR,subtype='PCM_24')
print('Timeline real: 8 cenas, 64 s; voz termina',c['speech_end'],'; vinheta 61–64 s.')
