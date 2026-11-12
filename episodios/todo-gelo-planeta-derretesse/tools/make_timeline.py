import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *
# Timeline derivada da fala real. Oito cenas, dois cues por cena; S8B (pergunta) pertence à cena 8.
SR = 48000; T = 90.; FPS = 30; O_T0 = 87.
L = read('lines.json')
WP = P / 'audio/voice/words-pt.json'
# Só um rascunho local roda sem o arquivo; no pipeline a etapa depende de voice-check aprovado.
W = read('audio/voice/words-pt.json') if WP.is_file() else {}
LINES = {l['id']: l for l in L}
titles = ['O GELO', 'O MAR SOBE', 'A COSTA CEDE', 'O NOVO MAPA', 'GERAÇÕES EM MARCHA', 'CORRENTES E CLIMA', 'VIDA E ABASTECIMENTO', 'OUTRO PLANETA']
voice = np.zeros((round(T * SR), 2), np.float64)


def take(line):
    x, sr = sf.read(P / 'audio/voice' / f'{line["id"]}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr, axis=0)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    mono = x.mean(1); win = 480
    r = np.array([np.sqrt(np.mean(mono[k:k + win] ** 2) + 1e-15) for k in range(0, len(mono), win)])
    hit = np.where(r > 10 ** (-48 / 20))[0]
    return x, hit[0] * .01, min(len(x) / SR, (hit[-1] + 1) * .01)


TK = {k: take(v) for k, v in LINES.items()}
speech = lambda k: TK[k][2] - TK[k][1]
FIRST = 1.1      # o título de gelo respira antes da primeira fala
S8B = 82.9       # pergunta precisa de >= 4 s em tela antes de 87 s
INNER = .3       # entre os dois cues da mesma cena
order = [k for k in LINES if k != 'S8B']
scene_of = lambda k: int(k[1]) - 1
total = sum(speech(k) for k in order)
inner_gaps = sum(1 for a, b in zip(order, order[1:]) if scene_of(a) == scene_of(b))
outer_gaps = len(order) - 1 - inner_gaps
free = S8B - .75 - FIRST - total - inner_gaps * INNER
OUTER = free / outer_gaps
require(OUTER >= .3, f'Respiro insuficiente entre cenas: {OUTER:.3f}')
starts = {}; at = FIRST
for a, b in zip(order, order[1:] + [None]):
    starts[a] = at
    at += speech(a) + (INNER if b and scene_of(a) == scene_of(b) else OUTER)
starts['S8B'] = S8B
cues = []
for k, line in LINES.items():
    x, onset, offset = TK[k]
    a = round((starts[k] - onset) * SR)
    require(a >= 0 and a + len(x) <= len(voice), f'Tomada fora da timeline: {k}')
    voice[a:a + len(x)] += x
    end = starts[k] + speech(k)
    cues.append({'id': k, 'scene': f's{scene_of(k) + 1:02}', 't0': round(starts[k], 6), 'speech_end': round(end, 6),
                 't1': round(end + .45, 6), 'text': line['text'], 'display': 'question' if k == 'S8B' else 'subtitle', 'words': W.get(k, [])})
frame = lambda x: round(round(x * FPS) / FPS, 6)
heads = [f'S{i}A' for i in range(2, 9)]
bounds = [0] + [frame(starts[k] - .22) for k in heads] + [T]
require(len(bounds) == 9 and all(b > a + 5 for a, b in zip(bounds, bounds[1:])), 'Cena curta demais')
scenes = [{'id': f's{i + 1:02}', 'title': titles[i], 't0': bounds[i], 't1': bounds[i + 1]} for i in range(8)]
for c, nx in zip(cues[:-1], cues[1:]):
    c['t1'] = round(min(c['t1'], nx['t0'] - .04), 6)
    require(c['t1'] - c['t0'] >= 1.8, 'Cue curto: ' + c['id'])
cues[-1]['t1'] = round(min(cues[-1]['speech_end'] + .45, O_T0 - .15), 6)
require(cues[-1]['speech_end'] <= O_T0 - .1, 'Pergunta longa demais')
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '90', '--voice-end', str(cues[-1]['speech_end'])]).stdout)
if plan['warnings']:
    raise ValueError(str(plan['warnings']))
q = LINES['S8B']['text']; beat = 60 / 84
write('timeline.json', {'duration': T, 'fps': FPS, 'scenes': scenes, 'cues': cues,
                        'outro': {'enabled': True, 'duration': 3, 't0': O_T0, 'question': q}, 'outro_plan': plan,
                        'tempo': {'bpm': 84, 'beat': beat}, 'asr_words_present': bool(W)})
write('outro.json', {'question': {'text': q, 'lead': round(O_T0 - S8B + .05, 3), 'highlight': 'last'}, 'voiceEnd': cues[-1]['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print('Timeline 90 s; fala', round(total, 2), 's; respiro entre cenas', round(OUTER, 3), 's; palavras ASR:', bool(W))
print('Cenas', bounds); print([(c['id'], round(c['speech_end'] - c['t0'], 2)) for c in cues])
