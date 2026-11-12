"""Timeline a partir das tomadas reais: 96 BPM, compasso de 2,5 s; 10 cenas cortadas em compasso; vinheta em 102 s.

Cada fala tem um instante fixo de início (âncora no beat) escolhido pelo tratamento; speech_end é o fim real da fala
medido por energia na tomada. A legenda dura max(fala + 0,6 s, 1,9 s) e nunca atravessa o corte da cena.
"""
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from common import *

T_TOTAL, O_T0, FPS, BPM = 105.0, 102.0, 30, 96
BAR = 60 / BPM * 4
BOUNDS = [0, 10, 20, 30, 37.5, 47.5, 57.5, 70, 80, 90, 105]
TITLES = ['A CHEGADA', 'A AMEAÇA', 'O CONFRONTO', 'PRIMEIRO ATAQUE', 'COLISÃO', 'VELOCIDADE CONTRA FORÇA',
          'COMBATE AÉREO', 'A FALSA CALMARIA', 'O ATAQUE FATAL', 'A QUEDA']
ANCHOR = {'S01A': 2.5, 'S02A': 13.125, 'S03A': 24.375, 'S06A': 49.375, 'S10A': 91.25, 'S10B': 97.5}
QUESTION = 'S10B'

L = read('lines.json')
WD = read('audio/voice/words-pt.json') if (P / 'audio/voice/words-pt.json').is_file() else {}
voice = np.zeros((round(T_TOTAL * SR), 2))


def take(k):
    x, sr = sf.read(P / 'audio/voice' / f'{k}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr, axis=0)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    m = x.mean(1)
    r = np.array([np.sqrt(np.mean(m[i:i + 480] ** 2) + 1e-15) for i in range(0, len(m), 480)])
    hit = np.where(r > 10 ** (-48 / 20))[0]
    return x, hit[0] * .01, min(len(x) / SR, (hit[-1] + 1) * .01)


cues = []
for l in L:
    k = l['id']
    require(k in ANCHOR, f'Fala sem âncora: {k}')
    x, on, off = take(k)
    t0 = ANCHOR[k]
    a = round((t0 - on) * SR)
    require(a >= 0 and a + len(x) <= len(voice), f'Tomada fora da duração: {k}')
    voice[a:a + len(x)] += x
    end = t0 + (off - on)
    sn = int(k[1:3])
    require(BOUNDS[sn - 1] <= t0 and end < BOUNDS[sn] - .2, f'Fala {k} fora da cena {sn}: {t0:.2f}–{end:.2f}')
    t1 = min(max(end + .6, t0 + 1.9), BOUNDS[sn] - .05)
    cues.append({'id': k, 'scene': f's{sn:02}', 't0': round(t0, 6), 'speech_end': round(end, 6), 't1': round(t1, 6), 'text': l['text'],
                 'display': 'question' if k == QUESTION else 'subtitle', 'words': WD.get(k, [])})
for c, nx in zip(cues, cues[1:]):
    c['t1'] = round(min(c['t1'], nx['t0'] - .05), 6)
for c in cues:
    require(c['t1'] - c['t0'] >= 1.8, f"Cue curto: {c['id']} {c['t1'] - c['t0']:.2f}")
q = cues[-1]
require(q['id'] == QUESTION, 'A pergunta precisa ser a última fala')
q['t1'] = round(min(q['speech_end'] + .6, O_T0 + .3), 6)
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', str(T_TOTAL), '--voice-end', str(q['speech_end'])]).stdout)
require(not plan['warnings'], str(plan['warnings']))
scenes = [{'id': f's{i + 1:02}', 'title': TITLES[i], 't0': float(BOUNDS[i]), 't1': float(BOUNDS[i + 1])} for i in range(10)]
for s in scenes:
    require(abs(s['t0'] / BAR - round(s['t0'] / BAR)) < 1e-6, f"Corte fora do compasso: {s['id']}")
write('timeline.json', {'duration': T_TOTAL, 'fps': FPS, 'scenes': scenes, 'cues': cues,
                        'outro': {'enabled': True, 'duration': 3, 't0': O_T0, 'question': q['text']}, 'outro_plan': plan,
                        'tempo': {'bpm': BPM, 'bar': BAR, 'beat': BAR / 4, 'grid_zero': 0.0}, 'asr_words_present': bool(WD)})
write('outro.json', {'question': {'text': q['text'], 'lead': round(O_T0 - q['t0'] + .05, 3), 'highlight': 'last'}, 'voiceEnd': q['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print(f"Timeline {T_TOTAL} s; {len(cues)} falas; fala total {sum(c['speech_end'] - c['t0'] for c in cues):.2f} s; pergunta termina {q['speech_end']:.2f}")
