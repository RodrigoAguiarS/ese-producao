"""Timeline derivada da fala real, em grade de 120 BPM ancorada no fim do sting."""
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from common import *

T_TOTAL = 102.0
O_T0 = 99.0
FPS = 30
BEAT = 0.5
STING_START = 4.8
STING_END = 6.3
QUESTION_AT = 94.8
FIRST = 0.35

L = read('lines.json')
LINES = {l['id']: l for l in L}
words_path = P / 'audio/voice/words-pt.json'
W = read('audio/voice/words-pt.json') if words_path.is_file() else {}
TITLES = ['A NAVE', 'O MESMO CÉU', 'TRÊS HIPÓTESES', 'ALERTA', 'O SILÊNCIO', 'CRISE', 'O SINAL', 'DECODIFICAÇÃO', 'O AVISO', 'A PERGUNTA']
voice = np.zeros((round(T_TOTAL * SR), 2), np.float64)


def take(line):
    x, sr = sf.read(P / 'audio/voice' / f'{line["id"]}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr, axis=0)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    mono = x.mean(1)
    win = 480
    r = np.array([np.sqrt(np.mean(mono[k:k + win] ** 2) + 1e-15) for k in range(0, len(mono), win)])
    hit = np.where(r > 10 ** (-48 / 20))[0]
    return x, hit[0] * .01, min(len(x) / SR, (hit[-1] + 1) * .01)


TK = {k: take(v) for k, v in LINES.items()}
speech = lambda k: TK[k][2] - TK[k][1]
scene_no = lambda k: int(k[1:3])
order = list(LINES)
# Primeira fala antes do sting; demais a partir do corte para a primeira matéria.
start_after_sting = STING_END + .1
fixed = {('S05A', 'S05B'): .45, ('S05B', 'S05C'): .55, ('S05C', 'S05D'): .55, ('S08C', 'S09A'): .7, ('S09C', 'S09D'): .95}
body = order[1:-1]  # S01B ... S10A
joints = list(zip(body, body[1:]))
# Fala muito curta ganha respiro para que a legenda respeite o mínimo de 1,8 s.
for j in joints:
    need = 1.9 - speech(j[0])
    if need > .3:
        fixed[j] = max(fixed.get(j, 0), need)
fix_sum = sum(fixed.get(j, 0) for j in joints)
weights = [0 if j in fixed else (1.7 if scene_no(j[0]) != scene_no(j[1]) else 1.0) for j in joints]
free = QUESTION_AT - .75 - start_after_sting - sum(speech(k) for k in body) - fix_sum
unit = free / sum(weights)
require(unit >= .12, f'Respiro insuficiente: {unit:.3f}')
starts = {order[0]: FIRST}
at = start_after_sting
for k, j, w in zip(body, joints + [None], weights + [0]):
    starts[k] = round(at, 6)
    if j:
        at += speech(k) + (fixed[j] if j in fixed else unit * w)
starts[order[-1]] = QUESTION_AT
require(FIRST + speech(order[0]) <= STING_START + .05, 'Primeira fala invade o sting')

cues = []
for k, line in LINES.items():
    x, onset, offset = TK[k]
    a = round((starts[k] - onset) * SR)
    require(a >= 0 and a + len(x) <= len(voice), f'Tomada fora: {k}')
    voice[a:a + len(x)] += x
    end = starts[k] + speech(k)
    cues.append({'id': k, 'scene': f's{scene_no(k):02}', 't0': round(starts[k], 6), 'speech_end': round(end, 6), 't1': round(max(end + .45, starts[k] + 1.85), 6),
                 'text': line['text'], 'display': 'question' if k == order[-1] else 'subtitle', 'words': W.get(k, [])})
for c, nx in zip(cues[:-1], cues[1:]):
    c['t1'] = round(min(c['t1'], nx['t0'] - .04), 6)
    if c['t1'] - c['t0'] < 1.8:
        raise ValueError(f"Cue curto: {c['id']} {c['t1'] - c['t0']:.2f}")
cues[-1]['t1'] = round(min(cues[-1]['speech_end'] + .45, O_T0 - .15), 6)
require(cues[-1]['speech_end'] <= O_T0 - .1, 'Pergunta longa demais')


def snap(t):
    return round(round(np.floor((t - .05 - STING_END) / BEAT) * BEAT + STING_END, 6) * FPS) / FPS


heads = [next(c for c in cues if c['id'].startswith(f'S{n:02}'))['t0'] for n in range(2, 11)]
bounds = [0.0] + [round(snap(h), 6) for h in heads] + [T_TOTAL]
require(len(bounds) == 11 and all(b > a + 4.5 for a, b in zip(bounds, bounds[1:])), f'Cena curta: {bounds}')
scenes = [{'id': f's{i + 1:02}', 'title': TITLES[i], 't0': bounds[i], 't1': bounds[i + 1]} for i in range(10)]
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '102', '--voice-end', str(cues[-1]['speech_end'])]).stdout)
if plan['warnings']:
    raise ValueError(str(plan['warnings']))
q = cues[-1]['text']
write('timeline.json', {'duration': T_TOTAL, 'fps': FPS, 'scenes': scenes, 'cues': cues,
                        'outro': {'enabled': True, 'duration': 3, 't0': O_T0, 'question': q}, 'outro_plan': plan,
                        'tempo': {'bpm': 120, 'beat': BEAT, 'grid_zero': STING_END, 'sting_start': STING_START, 'sting_end': STING_END},
                        'asr_words_present': bool(W)})
write('outro.json', {'question': {'text': q, 'lead': round(O_T0 - QUESTION_AT + .05, 3), 'highlight': 'last'}, 'voiceEnd': cues[-1]['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print('Timeline 102 s; fala', round(sum(speech(k) for k in order), 2), 's; unidade de respiro', round(unit, 3), 's; palavras ASR:', bool(W))
print('Cenas', bounds)
