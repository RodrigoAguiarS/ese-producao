"""Timeline a partir da fala real, em grade de 120 BPM (batida = 15 quadros). Cortes só na grade."""
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from common import *

T_TOTAL = 105.0
O_T0 = 102.0
FPS = 30
BEAT = .5
TITLES = ['AS CARAVELAS QUE NÃO CHEGAM', 'POVOS ORIGINÁRIOS', 'ALIANÇAS E DISPUTAS', 'CENTROS URBANOS', 'CIÊNCIA E SABERES',
          'CONTATOS E RISCOS', 'VÁRIAS NAÇÕES', '2026 IMAGINADO', 'O QUE ACONTECEU', 'AUTONOMIA']
BOUNDS = [0, 8, 17, 26, 35, 46, 60, 68, 78, 92, 105]
BRAKE = (51.0, 60.0)
HARD_STOP = 78.0
QUOTE = (78.6, 82.9)
QUESTION_AT = 98.4
# Instantes fixos de início de fala; as demais seguem a anterior com GAP.
ANCHOR = {'S01A': .3, 'S02A': 8.35, 'S03A': 17.4, 'S04A': 26.35, 'S05A': 35.4, 'S06B': 46.4, 'S06C': 51.25, 'S07A': 60.7,
          'S08A': 68.6, 'S09A': 83.1, 'S10A': 92.1, 'S10B': QUESTION_AT}
GAP = .32

L = read('lines.json')
W = read('audio/voice/words-pt.json') if (P / 'audio/voice/words-pt.json').is_file() else {}
voice = np.zeros((round(T_TOTAL * SR), 2), np.float64)


def take(line):
    x, sr = sf.read(P / 'audio/voice' / f'{line["id"]}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr, axis=0)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    mono = x.mean(1)
    r = np.array([np.sqrt(np.mean(mono[k:k + 480] ** 2) + 1e-15) for k in range(0, len(mono), 480)])
    hit = np.where(r > 10 ** (-48 / 20))[0]
    return x, hit[0] * .01, min(len(x) / SR, (hit[-1] + 1) * .01)


TK = {l['id']: take(l) for l in L}
spk = lambda k: TK[k][2] - TK[k][1]
starts, t = {}, 0.0
for l in L:
    k = l['id']
    starts[k] = round(ANCHOR.get(k, t + GAP), 6)
    require(k not in ANCHOR or t <= starts[k] + .02, f'Fala {k} em {starts[k]} sobrepõe a anterior (termina {t:.2f})')
    t = starts[k] + spk(k)
cues = []
for l in L:
    k = l['id']
    x, onset, _ = TK[k]
    a = round((starts[k] - onset) * SR)
    require(0 <= a and a + len(x) <= len(voice), f'Tomada fora: {k}')
    voice[a:a + len(x)] += x
    end = starts[k] + spk(k)
    sn = int(k[1:3])
    require(end < BOUNDS[sn] - .15, f'Fala {k} não cabe na cena {sn}: termina {end:.2f}, cena termina {BOUNDS[sn]}')
    cues.append({'id': k, 'scene': f's{sn:02}', 't0': round(starts[k], 6), 'speech_end': round(end, 6),
                 't1': round(max(end + .45, starts[k] + 1.85), 6), 'text': l['text'],
                 'display': 'question' if k == 'S10B' else 'subtitle', 'words': W.get(k, [])})
for c, nx in zip(cues[:-1], cues[1:]):
    c['t1'] = round(min(c['t1'], nx['t0'] - .04), 6)
    require(c['t1'] - c['t0'] >= 1.8, f"Cue curto: {c['id']} {c['t1'] - c['t0']:.2f}")
for c in cues[:-1]:
    c['t1'] = round(min(c['t1'], BOUNDS[int(c['id'][1:3])], BRAKE[0] if c['t0'] < BRAKE[0] else 1e9), 6)  # legenda não atravessa o corte
    require(c['t1'] - c['t0'] >= 1.8, f"Cue curto: {c['id']}")
cues[-1]['t1'] = round(min(cues[-1]['speech_end'] + .45, O_T0 - .15), 6)
require(cues[-1]['speech_end'] <= O_T0 - .1, 'Pergunta longa demais')
require(not any(BRAKE[0] < c['t0'] < BRAKE[0] + .2 for c in cues), 'Sem fala no golpe do freio')

scenes = [{'id': f's{i + 1:02}', 'title': TITLES[i], 't0': float(BOUNDS[i]), 't1': float(BOUNDS[i + 1])} for i in range(10)]
for s in scenes:
    require(abs((s['t0'] / BEAT) - round(s['t0'] / BEAT)) < 1e-6, f'Cena fora da grade: {s["id"]}')
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '105', '--voice-end', str(cues[-1]['speech_end'])]).stdout)
if plan['warnings']:
    raise ValueError(str(plan['warnings']))
q = cues[-1]['text']
write('timeline.json', {'duration': T_TOTAL, 'fps': FPS, 'scenes': scenes, 'cues': cues,
                        'outro': {'enabled': True, 'duration': 3, 't0': O_T0, 'question': q}, 'outro_plan': plan,
                        'tempo': {'bpm': 120, 'beat': BEAT, 'grid_zero': 0.0}, 'brake': list(BRAKE), 'hard_stop': HARD_STOP,
                        'quote': {'t0': QUOTE[0], 't1': QUOTE[1], 'text': 'querendo-a aproveitar, dar-se-á nela tudo'},
                        'asr_words_present': bool(W)})
write('outro.json', {'question': {'text': q, 'lead': round(O_T0 - QUESTION_AT + .05, 3), 'highlight': 'last'}, 'voiceEnd': cues[-1]['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
fala = sum(spk(l['id']) for l in L)
print(f'Timeline {T_TOTAL} s; fala {fala:.2f} s; {len(cues)} cues; pergunta termina {cues[-1]["speech_end"]:.2f}')
print('Cenas', BOUNDS)
