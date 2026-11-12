"""Monta tomadas e timeline real: oito cenas contíguas na grade de 96 bpm, cues com speech_end medido, plano da vinheta."""
import math, json
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *

SR = 48000
TOTAL = 64.0
BPM = 96
BEAT = 60 / BPM            # 0,625 s
Q = BEAT / 4               # subdivisão: 0,15625 s
D = read('audio/voice/dur.json')
L = read('lines.json')
WORDS = read('audio/voice/words-pt.json')
titles = ['A camada azul', 'O fundo exposto', 'A vida apaga', 'O ciclo da água', 'O calor', 'As rotas', 'A Terra continua', 'Planeta sem azul']
NARR_END = 52.5            # fim da cena 7 = início da cena 8 (336 subdivisões exatas)
LEAD = .4375               # a fala de cada cena começa 0,4375 s depois do início da cena (o ataque do foley vem antes)
narr = L[:7]

# comprimentos de cena em subdivisões inteiras; nenhuma fala é acelerada para caber
q = [math.ceil((D[l['id']] + LEAD + 1.55) / Q) for l in narr]
total_q = round(NARR_END / Q)
if sum(q) > total_q:
    raise ValueError('Roteiro longo demais para 52,5 s; encurtar o texto, nunca acelerar a voz.')
i = 0
while sum(q) < total_q:          # reparte as subdivisões que sobram, começando pelas falas mais longas
    order = sorted(range(7), key=lambda k: -D[narr[k]['id']])
    q[order[i % 7]] += 1
    i += 1
lens = [x * Q for x in q]

voice = np.zeros((int(TOTAL * SR), 2), np.float64)
cues, scenes = [], []


def place(line, at, scene, display='subtitle'):
    x, sr = sf.read(P / 'audio/voice' / f'{line["id"]}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    mono = x.mean(1)
    win = 480
    rms = np.array([np.sqrt(np.mean(mono[k:k + win] ** 2) + 1e-15) for k in range(0, len(mono), win)])
    hit = np.where(rms > 10 ** (-48 / 20))[0]
    if not len(hit):
        raise ValueError('Tomada silenciosa: ' + line['id'])
    onset = hit[0] * .01
    offset = min(len(x) / SR, (hit[-1] + 1) * .01)
    start = round((at - onset) * SR)
    voice[start:start + len(x)] += x
    end = at + (offset - onset)
    cue = dict(id=line['id'], scene=scene, t0=round(at, 6), speech_end=round(end, 6), t1=round(max(end + .65, at + 1.8), 6),
               text=line['text'], display=display, take_duration=len(x) / SR, source_onset=onset, voice_start=round(at - onset, 6))
    cues.append(cue)
    return cue, at - onset


starts = {}
cursor = 0.0
for i, ln in enumerate(narr):
    sid = f's{i + 1:02}'
    scenes.append(dict(id=sid, title=titles[i], t0=round(cursor, 6), t1=round(cursor + lens[i], 6)))
    c, st = place(ln, cursor + LEAD, sid)
    starts[ln['id']] = st
    if c['t1'] > cursor + lens[i] - .2:
        raise ValueError(f'Legenda sem cauda segura na cena {sid}')
    cursor += lens[i]
scenes.append(dict(id='s08', title=titles[7], t0=round(cursor, 6), t1=TOTAL))
question_at = 53.0
if cursor > question_at - .5:
    question_at = cursor + .75
cq, st = place(L[7], question_at, 's08', 'question'); starts[L[7]['id']] = st
cc, st = place(L[8], 57.05, 's08'); starts[L[8]['id']] = st
if cc['speech_end'] > 61.25 or cc['t1'] > 61.5 or cq['t1'] > 57.05 - .02:
    raise ValueError('Pergunta/convite invadem a assinatura ou se sobrepõem')


def word_time(line_id, prefix):
    """Instante absoluto (no filme) do início da palavra que começa por `prefix`, medido pelo ASR por tomada."""
    import unicodedata
    for w in WORDS[line_id]:
        s = ''.join(ch for ch in unicodedata.normalize('NFD', w['word'].lower()) if ch.isalpha() and ord(ch) < 128)
        if s.startswith(prefix):
            return round(starts[line_id] + w['start'], 3)
    raise ValueError(f'Palavra {prefix} não encontrada em {line_id}')


sync = dict(evap=word_time('s01', 'evapora'), planicies=word_time('s02', 'plan'), colapso=word_time('s03', 'colap'),
            nuvens=word_time('s04', 'nuvens'), calor=word_time('s05', 'calor'), rotas=word_time('s06', 'rotas'), azul=word_time('s07', 'azul'),
            fim_pergunta=round(cq['speech_end'], 3))
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '64', '--voice-end', str(cc['speech_end'])]).stdout)
outro = {'enabled': True, 'duration': 3, 't0': 61, 'question': L[7]['text']}
write('timeline.json', dict(duration=TOTAL, fps=30, scenes=scenes, cues=cues, outro=outro, tempo={'bpm': BPM, 'beat': BEAT, 'subdivision': Q},
                            sync=sync, outro_plan=plan))
write('outro.json', {'question': {'text': L[7]['text'], 'lead': 61 - question_at, 'highlight': 'last'}, 'voiceEnd': cc['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print('Timeline real: 8 cenas, 64 s; cenas 1–7 até', NARR_END, '; voz termina', cc['speech_end'], '; vinheta 61–64 s; sync', sync)
