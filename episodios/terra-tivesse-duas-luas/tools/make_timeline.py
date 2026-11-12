"""Timeline a partir da fala real, em grade de 120 BPM (batida 0,5 s). Cenas só na grade."""
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from common import *

T_TOTAL = 100.0
O_T0 = 97.0
FPS = 30
BEAT = .5
TITLES = ['DUAS LUAS', 'EQUILÍBRIO GRAVITACIONAL', 'MARÉS', 'CÉU', 'NOITES', 'DANÇA ORBITAL', 'COSTAS E DIAS',
          'INSTABILIDADE', 'DESTINOS', 'O SISTEMA']
BOUNDS = [0, 8, 17, 26, 38, 48, 57, 65, 77, 87, 100]
SILENCES = [(34.0, 34.5), (71.0, 71.5)]   # uma batida de silêncio digital: totalidade (S4) e antes da ressonância (S8)
QUESTION_AT = 90.8
ANCHOR = {'S01A': .35, 'S02A': 8.3, 'S03A': 17.3, 'S04A': 26.1, 'S04B': 31.3, 'S04C': 34.55, 'S05A': 38.3, 'S06A': 48.3,
          'S07A': 57.3, 'S08A': 65.2, 'S08B': 71.55, 'S09A': 77.3, 'S10A': 86.9, 'S10B': QUESTION_AT + .15}
GAP = .34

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
    y = x[a:b].copy()   # recorta o silêncio das pontas: o silêncio digital das batidas fica realmente vazio
    fade = 240
    y[:fade] *= np.linspace(0, 1, fade)[:, None]; y[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return y, len(y) / SR


TK = {l['id']: take(l) for l in L}
starts, t = {}, 0.0
for l in L:
    k = l['id']
    starts[k] = round(ANCHOR.get(k, t + GAP), 6)
    require(k not in ANCHOR or t <= starts[k] + .02, f'Fala {k} em {starts[k]} sobrepõe a anterior (termina {t:.2f})')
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
    cues.append({'id': k, 'scene': f's{sn:02}', 't0': round(starts[k] - .1, 6), 'speech_start': round(starts[k], 6), 'speech_end': round(end, 6),
                 't1': round(max(end + .6, starts[k] + 1.85), 6), 'text': l['text'],
                 'display': 'question' if k == 'S10B' else 'subtitle', 'words': W.get(k, [])})
vm = np.zeros(len(voice), bool)
for c in cues:
    vm[round(c['speech_start'] * SR):round(c['speech_end'] * SR)] = True
vg = voice * (10 ** (-19 / 20) / max(float(np.sqrt(np.mean(voice[vm] ** 2))), 1e-9))   # mesmo ganho do make_audio
vmono = vg.mean(1) if vg.ndim > 1 else vg
e10 = 20 * np.log10(np.array([np.sqrt(np.mean(vmono[i:i + 480] ** 2) + 1e-12) for i in range(0, len(vmono) - 480, 480)]))
for c in cues:
    i0 = max(0, int((c['speech_start'] - .2) * 100)); hit = np.where(e10[i0:int((c['speech_start'] + .6) * 100)] > -42)[0]
    require(len(hit) > 0, f"Sem início audível: {c['id']}")
    c['t0'] = round((i0 + hit[0]) / 100, 6)
for c, nx in zip(cues[:-1], cues[1:]):
    lim = nx['t0'] - .04
    if nx['display'] == 'question':
        lim = QUESTION_AT - .1   # a legenda sai antes da pergunta aparecer
    c['t1'] = round(min(c['t1'], lim, BOUNDS[int(c['id'][1:3])]), 6)
    require(c['t1'] - c['t0'] >= 1.8, f"Cue curto: {c['id']} {c['t1'] - c['t0']:.2f}")
    require(c['t1'] >= c['speech_end'] - 1e-6, f"Legenda sai antes da fala: {c['id']}")
cues[-1]['t1'] = round(min(cues[-1]['speech_end'] + .45, O_T0 - .1), 6)
require(cues[-1]['speech_end'] <= O_T0 + .2, 'Pergunta longa demais')

scenes = [{'id': f's{i + 1:02}', 'title': TITLES[i], 't0': float(BOUNDS[i]), 't1': float(BOUNDS[i + 1])} for i in range(10)]
for s in scenes:
    require(abs((s['t0'] / BEAT) - round(s['t0'] / BEAT)) < 1e-6, f'Cena fora da grade: {s["id"]}')
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '100', '--voice-end', str(cues[-1]['speech_end'])]).stdout)
if plan['warnings']:
    raise ValueError(str(plan['warnings']))
q = cues[-1]['text']
write('timeline.json', {'duration': T_TOTAL, 'fps': FPS, 'scenes': scenes, 'cues': cues,
                        'outro': {'enabled': True, 'duration': 3, 't0': O_T0, 'question': q}, 'outro_plan': plan,
                        'tempo': {'bpm': 120, 'beat': BEAT, 'grid_zero': 0.0}, 'silences': SILENCES, 'question_at': QUESTION_AT,
                        'asr_words_present': bool(W)})
write('outro.json', {'question': {'text': q, 'lead': round(O_T0 - QUESTION_AT, 3), 'highlight': 'last'}, 'voiceEnd': cues[-1]['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print(f'Timeline {T_TOTAL} s; fala {sum(v[1] for v in TK.values()):.2f} s; {len(cues)} cues; pergunta termina {cues[-1]["speech_end"]:.2f}')
for c in cues: print(c['id'], c['t0'], round(c['speech_end'], 2), c['t1'])
