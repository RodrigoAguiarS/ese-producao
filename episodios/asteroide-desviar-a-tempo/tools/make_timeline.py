"""Timeline a partir das tomadas reais (voz aparada pelo início/fim audível).
Falas em sequência com respiro padrão; pausas maiores são decisões de direção (apagada, painel, veredito).
Cada cue: t0 (início audível, mesmo critério do validador), speech_end (fim real), t1 (fim da legenda).
Cenas começam 0,35 s antes da primeira fala da cena; a vinheta ocupa os 3 s finais da cena 11."""
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

from common import *

FPS = 30
GAP = .38                      # respiro padrão entre falas (STYLE §4: 0,25–0,4 s)
EXTRA = {                      # pausas de direção antes da fala (s, somadas ao GAP)
    'S02A': .45,               # o 3,1 % é riscado como DESCARTADO antes da pergunta
    'S03A': .25,
    'S04A': .85,               # a única apagada roda no silêncio (feltro), depois "não destruir, desviar"
    'S04B': .1,
    'S05A': .3,
    'S06A': .9,              # o painel da frente desliza (rolagem + batente)
    'S07A': .45,
    'S08A': .7,               # chicote para a coluna da Terra
    'S08B': 1.0,              # veredito: a régua laranja marca 2.560 km em silêncio
    'S09A': .45,
    'S10A': .45,
    'S11A': .5,
    'S11B': .25,
    'S11C': .55,
}
START = .9                     # a abertura já tem giz escrevendo antes da primeira palavra
LEAD = .35                     # cena começa antes da primeira fala dela
Q_HOLD = 3.85                  # pergunta na tela antes da vinheta (33 caracteres / 15 + 1,5 = 3,7 s)
OUTRO = 3.0

L = read('lines.json')
W = read('audio/voice/words-pt.json') if (P / 'audio/voice/words-pt.json').is_file() else {}


def take(line):
    x, sr = sf.read(P / 'audio/voice' / f'{line["id"]}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr, axis=0)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    mono = x.mean(1)
    r = np.array([np.sqrt(np.mean(mono[k:k + 480] ** 2) + 1e-15) for k in range(0, len(mono), 480)])
    hit = np.where(r > 10 ** (-48 / 20))[0]
    a, b = max(0, hit[0] * 480 - 240), min(len(x), (hit[-1] + 1) * 480 + 240)
    y = x[a:b].copy()
    fade = 240
    y[:fade] *= np.linspace(0, 1, fade)[:, None]
    y[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return y, len(y) / SR


TK = {l['id']: take(l) for l in L}
starts, t = {}, START - GAP
for l in L:
    k = l['id']
    t += GAP + EXTRA.get(k, 0)
    starts[k] = round(t, 4)
    t += TK[k][1]
q = L[-1]
require(q['id'] == 'S11C', 'A última fala deve ser a pergunta final')
QUESTION_AT = round(starts['S11C'] - .3, 4)
O_T0 = round(QUESTION_AT + Q_HOLD, 4)
T_TOTAL = round(O_T0 + OUTRO, 4)
T_TOTAL = round(np.ceil(T_TOTAL * FPS) / FPS, 4)
O_T0 = round(T_TOTAL - OUTRO, 4)
require(90 <= T_TOTAL <= 120, f'Duração fora de 90–120 s: {T_TOTAL}')

voice = np.zeros((round(T_TOTAL * SR), 2), np.float64)
cues = []
for l in L:
    k = l['id']
    x, d = TK[k]
    a = round(starts[k] * SR)
    voice[a:a + len(x)] += x
    cues.append({'id': k, 'scene': f's{int(k[1:3]):02}', 't0': starts[k], 'speech_start': starts[k],
                 'speech_end': round(starts[k] + d, 4), 't1': round(max(starts[k] + d + .6, starts[k] + 1.85), 4),
                 'text': l['text'], 'display': 'question' if k == 'S11C' else 'subtitle', 'words': W.get(k, [])})
# início audível real (energia de 10 ms > −42 dBFS na voz normalizada a −19 dBFS RMS), como o validador oficial
vm = np.zeros(len(voice), bool)
for c in cues:
    vm[round(c['speech_start'] * SR):round(c['speech_end'] * SR)] = True
vg = voice * (10 ** (-19 / 20) / max(float(np.sqrt(np.mean(voice[vm] ** 2))), 1e-9))
vmono = vg.mean(1)
e10 = 20 * np.log10(np.array([np.sqrt(np.mean(vmono[i:i + 480] ** 2) + 1e-12) for i in range(0, len(vmono) - 480, 480)]))
for c in cues:
    i0 = max(0, int((c['speech_start'] - .1) * 100))
    hit = np.where(e10[i0:int((c['speech_start'] + .6) * 100)] > -42)[0]
    require(len(hit) > 0, f"Sem início audível: {c['id']}")
    c['t0'] = round((i0 + hit[0]) / 100, 4)
    c['speech_start'] = c['t0']

ids = [l['id'] for l in L]
scene_ids = sorted({int(k[1:3]) for k in ids})
require(scene_ids == list(range(1, 12)), 'Esperadas 11 cenas')
bounds = [0.0]
for sn in scene_ids[1:]:
    first = next(c for c in cues if int(c['id'][1:3]) == sn)
    bounds.append(round(np.round((first['t0'] - LEAD) * FPS) / FPS, 4))
bounds.append(T_TOTAL)
for c, nx in zip(cues[:-1], cues[1:]):
    sn = int(c['id'][1:3])
    lim = nx['t0'] - .04
    if nx['display'] == 'question':
        lim = QUESTION_AT - .1
    c['t1'] = round(min(c['t1'], lim, bounds[sn] - .02), 4)
    require(c['speech_end'] <= bounds[sn] - .1, f"Fala {c['id']} invade a cena seguinte")
    require(c['t1'] - c['t0'] >= 1.8, f"Cue curto: {c['id']} {c['t1'] - c['t0']:.2f}")
    require(c['t1'] >= c['speech_end'] - 1e-6, f"Legenda sai antes da fala: {c['id']}")
cues[-1]['t1'] = round(min(cues[-1]['speech_end'] + .45, O_T0 - .1), 4)
TITLES = ['ALARME REAL', 'E SE NÃO?', 'O EQUÍVOCO', 'DESVIAR', 'A CONTA DO TEMPO', 'A PROVA: DART', 'MEDIDO',
          'A HIPÓTESE', 'AO CUBO', 'COMPOSIÇÃO', 'DARIA TEMPO?']
scenes = [{'id': f's{i + 1:02}', 'title': TITLES[i], 't0': bounds[i], 't1': bounds[i + 1]} for i in range(11)]
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', str(T_TOTAL),
                       '--voice-end', str(cues[-1]['speech_end'])]).stdout)
if plan.get('warnings'):
    raise ValueError(str(plan['warnings']))
write('timeline.json', {'duration': T_TOTAL, 'fps': FPS, 'scenes': scenes, 'cues': cues,
                        'outro': {'enabled': True, 'duration': OUTRO, 't0': O_T0, 'question': q['text']}, 'outro_plan': plan,
                        'pauses': EXTRA, 'gap': GAP, 'question_at': QUESTION_AT, 'asr_words_present': bool(W)})
write('outro.json', {'question': {'text': q['text'], 'lead': round(O_T0 - QUESTION_AT, 3), 'highlight': 'last'},
                     'voiceEnd': cues[-1]['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print(f'Timeline {T_TOTAL} s; fala {sum(v[1] for v in TK.values()):.2f} s; {len(cues)} cues; vinheta em {O_T0}')
for s in scenes:
    print(s['id'], s['t0'], s['t1'], round(s['t1'] - s['t0'], 2))
for c in cues:
    print(c['id'], c['t0'], round(c['speech_end'], 2), c['t1'])
