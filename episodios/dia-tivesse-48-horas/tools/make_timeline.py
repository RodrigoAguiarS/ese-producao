"""Timeline a partir das tomadas reais, em grade de 120 BPM (batida 0,5 s; compasso 2 s).
Cada cue: t0 (início audível), speech_end (fim real da fala), t1 (fim da legenda). Cenas só na grade."""
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from common import *

T_TOTAL = 111.0
O_T0 = 108.0
FPS = 30
BEAT = .5
TITLES = ['PRAÇA DO RELÓGIO', 'O SOL LENTO', 'TARDE LONGA', 'PLANETA MENOS ACHATADO', 'VENTOS E NUVENS',
          'MARÉS E CALENDÁRIO', 'NOITE LONGA', 'RELÓGIOS DA VIDA', 'O NOSSO RELÓGIO', 'O SEGUNDO AMANHECER']
BOUNDS = [0, 8, 16, 29.5, 41, 52.5, 63, 69.5, 79.5, 92, 111]
SILENCES = [(79.4, 80.3), (107.8, 108.3)]   # tape-stop antes da virada; respiração depois da pergunta
QUESTION_AT = 103.2
ANCHOR = {'S01A': .5, 'S02A': 8.3, 'S03A': 16.3, 'S04A': 29.8, 'S05A': 41.3, 'S06A': 52.8, 'S07A': 63.3,
          'S08A': 69.8, 'S09A': 80.5, 'S10A': 92.3, 'S10C': QUESTION_AT + .2}
GAP = .36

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
    a, b = hit[0] * 480, min(len(x), (hit[-1] + 1) * 480)
    y = x[a:b].copy()
    fade = 240
    y[:fade] *= np.linspace(0, 1, fade)[:, None]
    y[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return y, len(y) / SR


TK = {l['id']: take(l) for l in L}
starts, t = {}, 0.0
for l in L:
    k = l['id']
    starts[k] = round(ANCHOR.get(k, t + GAP), 6)
    require(t <= starts[k] + .02, f'Fala {k} em {starts[k]} sobrepõe a anterior (termina {t:.2f})')
    t = starts[k] + TK[k][1]
cues = []
for l in L:
    k = l['id']
    x, d = TK[k]
    a = round(starts[k] * SR)
    voice[a:a + len(x)] += x
    end = starts[k] + d
    sn = int(k[1:3])
    require(end < BOUNDS[sn] - .15, f'Fala {k} não cabe na cena {sn}: termina {end:.2f}, cena termina {BOUNDS[sn]}')
    for s0, s1 in SILENCES:
        require(end <= s0 or starts[k] >= s1, f'Fala {k} invade silêncio {s0}')
    cues.append({'id': k, 'scene': f's{sn:02}', 't0': round(starts[k] - .1, 6), 'speech_start': round(starts[k], 6),
                 'speech_end': round(end, 6), 't1': round(max(end + .6, starts[k] + 1.85), 6), 'text': l['text'],
                 'display': 'question' if k == 'S10C' else 'subtitle', 'words': W.get(k, [])})
# início audível real de cada cue (energia da voz em janelas de 10 ms)
vm = np.zeros(len(voice), bool)
for c in cues:
    vm[round(c['speech_start'] * SR):round(c['speech_end'] * SR)] = True
vg = voice * (10 ** (-19 / 20) / max(float(np.sqrt(np.mean(voice[vm] ** 2))), 1e-9))
vmono = vg.mean(1)
e10 = 20 * np.log10(np.array([np.sqrt(np.mean(vmono[i:i + 480] ** 2) + 1e-12) for i in range(0, len(vmono) - 480, 480)]))
for c in cues:
    i0 = max(0, int((c['speech_start'] - .2) * 100))
    hit = np.where(e10[i0:int((c['speech_start'] + .6) * 100)] > -42)[0]
    require(len(hit) > 0, f"Sem início audível: {c['id']}")
    c['t0'] = round((i0 + hit[0]) / 100, 6)
for c, nx in zip(cues[:-1], cues[1:]):
    lim = nx['t0'] - .04
    if nx['display'] == 'question':
        lim = QUESTION_AT - .1
    c['t1'] = round(min(c['t1'], lim, BOUNDS[int(c['id'][1:3])] - .02), 6)
    require(c['t1'] - c['t0'] >= 1.8, f"Cue curto: {c['id']} {c['t1'] - c['t0']:.2f}")
    require(c['t1'] >= c['speech_end'] - 1e-6, f"Legenda sai antes da fala: {c['id']}")
cues[-1]['t1'] = round(min(cues[-1]['speech_end'] + .45, O_T0 - .1), 6)
require(cues[-1]['speech_end'] <= O_T0 + .2, 'Pergunta longa demais')

scenes = [{'id': f's{i + 1:02}', 'title': TITLES[i], 't0': float(BOUNDS[i]), 't1': float(BOUNDS[i + 1])} for i in range(10)]
for s in scenes:
    require(abs((s['t0'] / BEAT) - round(s['t0'] / BEAT)) < 1e-6, f'Cena fora da grade: {s["id"]}')
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', str(T_TOTAL),
                       '--voice-end', str(cues[-1]['speech_end'])]).stdout)
if plan['warnings']:
    raise ValueError(str(plan['warnings']))
q = cues[-1]['text']
write('timeline.json', {'duration': T_TOTAL, 'fps': FPS, 'scenes': scenes, 'cues': cues,
                        'outro': {'enabled': True, 'duration': 3, 't0': O_T0, 'question': q}, 'outro_plan': plan,
                        'tempo': {'bpm': 120, 'beat': BEAT, 'grid_zero': 0.0}, 'silences': SILENCES,
                        'question_at': QUESTION_AT, 'asr_words_present': bool(W)})
write('outro.json', {'question': {'text': q, 'lead': round(O_T0 - QUESTION_AT, 3), 'highlight': 'last'},
                     'voiceEnd': cues[-1]['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print(f'Timeline {T_TOTAL} s; fala {sum(v[1] for v in TK.values()):.2f} s; {len(cues)} cues; pergunta termina {cues[-1]["speech_end"]:.2f}')
for c in cues:
    print(c['id'], c['t0'], round(c['speech_end'], 2), c['t1'])
