"""Som e mix originais do episódio (48 kHz, estéreo, duração exata da timeline).

Paleta do STYLE chalkboard §7: voz primeiro; giz real (duas gravações CC0 cortadas em grãos por tools/foley_lib.py), um
encadeamento de grãos por traço, nível pelo tamanho do traço na tela, giz laranja mais abafado; feltro grave na única
apagada; rolagem grave do painel terminando num batente; tom de sala muito baixo; um sinal escolar distante uma vez.
Música: violão de nylon, marimba e contrabaixo em pizzicato por síntese modal própria (sem amostras; numba ausente impede
o modelo físico do Lemo), 84 BPM, Mi menor. Abertura sem trilha; a primeira nota nasce do "?" do aluno; silêncio na
apagada e no veredito; motivo inteiro só no fim, que cai para um pad grave sem melodia na faixa da voz depois da pergunta.
Preferência do usuário: nenhum leito contínuo de ruído agudo nem whoosh de ruído (grãos de giz filtrados abaixo de 5 kHz).
"""
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

from common import *

T = read('timeline.json')
EV = read('events.json')['ev']
DUR = T['duration']
N = round(DUR * SR)
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo  # noqa: E402

rng = np.random.default_rng(2032)
voice, _ = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
voice = voice[:N]
mask = np.zeros(N, bool)
for c in T['cues']:
    mask[round(c['speech_start'] * SR):round(c['speech_end'] * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-20))
voice *= 10 ** (-19 / 20) / max(rms(voice[mask]), 1e-9)


def limit_voice(x, ceil=.56, look=.003, rel=.09):
    """Limitador suave com antecipação (tratamento moderado: só a crista das consoantes mais fortes).
    Ganho necessário por bloco de 1 ms, mínimo numa janela de antecipação, liberação exponencial."""
    blk = 48; nb = len(x) // blk + 1
    pk = np.zeros(nb); a = np.abs(x).max(1)
    for i in range(nb): pk[i] = a[i * blk:(i + 1) * blk].max() if i * blk < len(a) else 0
    need = np.minimum(1, ceil / np.maximum(pk, 1e-9))
    w = max(1, round(look * SR / blk)); need = -maximum_filter1d(-need, size=2 * w + 1)
    g = np.empty(nb); c = 1.; r = 1 - np.exp(-blk / (rel * SR))
    for i in range(nb):
        c = need[i] if need[i] < c else c + (need[i] - c) * r; g[i] = c
    gs = np.interp(np.arange(len(x)), np.arange(nb) * blk + blk / 2, g)
    return x * gs[:, None]


voice = limit_voice(voice)

mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
SC = {s['id']: (s['t0'], s['t1']) for s in T['scenes']}
CUE = {c['id']: c for c in T['cues']}
O_T0 = T['outro']['t0']
Q_AT = T['question_at']
BEAT = 60 / 84


def word(cid, frag, k=0):
    c = CUE[cid]; w = c['words']; base = w[0]['start'] if w else 0
    hits = [x for x in w if frag.lower() in x['word'].lower()]
    return c['t0'] + hits[min(k, len(hits) - 1)]['start'] - base


def sos(lo=None, hi=None, order=2):
    if lo and hi:
        return butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos')
    return butter(order, (lo or hi) / (SR / 2), 'high' if lo else 'low', output='sos')


def put(buf, x, at, gain=1., pan=0.):
    i = round(at * SR)
    if i >= N or i + len(x) <= 0:
        return
    if i < 0:
        x, i = x[-i:], 0
    x = x[:N - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * gain * l; buf[i:i + len(x), 1] += x * gain * r


tt = lambda d: np.arange(round(d * SR)) / SR


def fade(x, a=.004, b=.03):
    x = x.copy(); n = len(x); a, b = min(round(a * SR), n // 2), min(round(b * SR), n // 2)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[n - b:] *= np.linspace(1, 0, b)
    return x


# ───────── instrumentos por síntese modal
def nylon(m, dur=2.6, vel=.7, pos=.14):
    f0, t = m2f(m), tt(dur); x = np.zeros(len(t)); t60 = 2.8 * (55 / max(m, 40)) ** .6 * 1.6
    for k in range(1, 15):
        fk = f0 * k * np.sqrt(1 + 6e-5 * k * k)
        if fk > 9000: break
        a = abs(np.sin(np.pi * k * pos)) / k ** 1.05 * (.6 + .4 * vel)
        x += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-6.9 * t / (t60 / (1 + .55 * (k - 1))))
    x[:round(.002 * SR)] *= np.linspace(0, 1, round(.002 * SR))
    x = sosfilt(sos(hi=3800), x) + .25 * sosfilt(sos(lo=95, hi=240), x)      # corpo do violão
    return fade(x * vel, .001, .08)


def marimba(m, dur=1.2, vel=.7):
    f0, t = m2f(m), tt(dur); s = (60 / max(m, 36))
    x = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / (d * s)) for r, a, d in [(1, 1, .55), (3.93, .22, .12), (9.2, .06, .04)])
    x += .3 * sosfilt(sos(lo=60, hi=500), rng.normal(0, 1, len(t))) * np.exp(-t / .006)
    return fade(x * vel, .001, .05)


def pizz(m, dur=1.0, vel=.8):
    f0, t = m2f(m), tt(dur)
    x = sum(np.sin(2 * np.pi * f0 * k * t) / k ** 1.6 * np.exp(-t * (3.2 + 1.8 * k)) for k in range(1, 9))
    x += .2 * sosfilt(sos(hi=300), rng.normal(0, 1, len(t))) * np.exp(-t / .01)
    return fade(sosfilt(sos(hi=1600), x) * vel, .002, .06)


def bell(m, dur=4.0, vel=.5):
    f0, t = m2f(m), tt(dur)
    x = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t / d) for r, a, d in [(.5, .5, 2.5), (1, 1, 1.8), (1.19, .45, 1.2), (1.56, .3, .9), (2, .35, .8), (2.51, .15, .5), (3.01, .1, .4)])
    return fade(sosfilt(sos(hi=2200), x) * vel, .002, .3)


def pad(ms, dur, vel=.4):
    t = tt(dur); x = sum(np.sin(2 * np.pi * m2f(m) * t + i) * (1 + .1 * np.sin(2 * np.pi * .13 * t + i)) for i, m in enumerate(ms))
    env = np.minimum(1, t / 1.6) * np.minimum(1, (dur - t) / 1.2)
    return sosfilt(sos(hi=260, order=4), x * env) * vel


def thump(f=70, d=.35, vel=1.):
    t = tt(d); return np.sin(2 * np.pi * (f * t + 30 * (1 - np.exp(-t / .03)) * .03)) * np.exp(-t / (d / 4)) * vel


def knock(vel=1.):                       # madeira curta (batente, régua): modal grave + pancada
    t = tt(.18); x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(220, 1, .05), (530, .5, .025), (1180, .25, .012)])
    return x * vel


# ───────── giz: grãos reais, um encadeamento por traço
import json  # noqa: E402
IDX = json.loads((P / 'assets/foley/lib/index.json').read_text(encoding='utf-8'))
strokes = [g for g in IDX if g['kind'] == 'stroke' and g['dur'] < .5]
taps = [g for g in IDX if g['kind'] == 'tap']
cache = {}


def grain(g):
    if g['file'] not in cache:
        x, sr = sf.read(P / 'assets/foley/lib' / g['file'], dtype='float64')
        x = x.mean(1) if x.ndim > 1 else x
        if sr != SR: x = resample_poly(x, SR, sr)
        cache[g['file']] = x / (np.abs(x).max() + 1e-9)
    return cache[g['file']]


LP_W, LP_O, HP = sos(hi=4800, order=4), sos(hi=2600, order=4), sos(lo=260)


def chalk(d, color):
    out = np.zeros(round((d + .06) * SR)); pos = 0
    while pos < len(out) - round(.03 * SR):
        g = grain(strokes[rng.integers(len(strokes))]); n = min(len(g), len(out) - pos)
        out[pos:pos + n] += fade(g[:n], .006, .02); pos += max(round(.6 * n), round(.04 * SR))
    env = np.ones(len(out)); a = round(.012 * SR); env[:a] = np.linspace(.3, 1, a); env[-round(.05 * SR):] *= np.linspace(1, 0, round(.05 * SR))
    x = sosfilt(HP, out * env)
    x = sosfilt(LP_O if color == 'orange' else LP_W, x)
    return x * (.7 if color == 'orange' else .85 if color == 'kid' else 1)


n_chalk = 0
for e in EV:
    if e['type'] != 'chalk' or e['t'] >= O_T0: continue
    g = np.clip((e['len'] / 380) ** .5, .25, 1.15) * (1.15 if e.get('big') else 1)
    put(fx, chalk(min(e['d'], .6), e['color']), e['t'], .5 * g, e['pan']); n_chalk += 1
    if e.get('big') and taps:                                       # leve batida no pouso
        put(fx, sosfilt(LP_W, grain(taps[rng.integers(len(taps))])), e['t'], .18 * g, e['pan'])

# ───────── ações
for e in EV:
    ty, t0 = e['type'], e['t']
    if ty == 'wipe':                     # feltro: passada grave e macia (banda 120–900 Hz), sem agudos
        d = e['d']; t = tt(d); n = rng.normal(0, 1, len(t))
        x = sosfilt(sos(lo=120, hi=900, order=2), n) * np.sin(np.pi * t / d) ** .7 * (1 + .25 * np.sin(2 * np.pi * 3.2 * t))
        put(fx, x, t0, .55, -.1)
    elif ty == 'slide':                  # painel rolando no trilho, terminando num batente
        d = e['d']; t = tt(d); x = sosfilt(sos(hi=260, order=3), rng.normal(0, 1, len(t))) * np.sin(np.pi * np.minimum(1, t / d) * .5) ** .5
        x += .3 * np.sin(2 * np.pi * 48 * t) * np.exp(-((t - d / 2) / (d / 2)) ** 2)
        put(fx, x, t0, .9, .3); put(fx, knock(1.2), t0 + d, .55, .45); put(fx, thump(62, .3, .8), t0 + d, .5, .45)
    elif ty == 'whip':                   # chicote: só um baque grave curto, sem whoosh de ruído
        put(fx, thump(55, .25, .6), t0 + .38, .5)
    elif ty == 'tick':
        put(fx, knock(.5 if e.get('soft') else .8), t0, .5, .2)
    elif ty == 'impact':                 # a nave acerta a lua: baque seco
        put(fx, thump(58, .5, 1.), t0, .45, .1); put(fx, knock(1), t0, .25, .1)
    elif ty == 'bell':                   # sinal escolar distante, uma vez, como pontuação
        x = sum(bell(m, 3.0, .5) for m in (79, 83))
        put(amb, sosfilt(sos(hi=1800), x), t0, .5, -.5)
    elif ty == 'burst':                  # a rocha racha: algumas batidas secas de giz
        for k in range(5): put(fx, sosfilt(LP_W, grain(taps[k % len(taps)])), t0 + k * .07, .35, -.2 + k * .1)
    elif ty == 'gravel':                 # cascalho: toques pontilhados
        for k in range(int(e['d'] / .06)): put(fx, sosfilt(LP_W, grain(taps[rng.integers(len(taps))])), t0 + k * .06, .22, float(rng.uniform(-.4, .4)))

# ───────── tom de sala (grave, baixíssimo, sem chiado)
amb += np.stack([sosfilt(sos(hi=380, order=3), rng.normal(0, 1, N)) for _ in range(2)], 1) * .5

# ───────── música (Mi menor, 84 BPM)
twang = next(e['t'] for e in EV if e['type'] == 'twang')
put(mus, nylon(59, 3.2, .7), twang, .9, .1); put(mus, nylon(76, 2.6, .35), twang + .02, .5, .15)      # Si3 + harmônico Mi5
# cena 3: motivo de três notas (Mi–Sol–Si descendente) a cada compasso; marimba grave nos fragmentos
s3 = SC['s03'][0] + .2
for b in range(5):
    for k, m in enumerate((71, 67, 64)): put(mus, nylon(m, 1.8, .55), s3 + b * 4 * BEAT + k * BEAT * .5, .6, -.2 + k * .2)
for k in range(6): put(mus, marimba(40 + (k % 2) * 3, .5, .7), word('S03A', 'Mas') + .1 + k * .09, .5, .1)
# cena 4: silêncio na apagada; acorde suave em "desviar"
for k, m in enumerate((52, 59, 64, 66, 71)): put(mus, nylon(m, 3.0, .45), word('S04A', 'desviar') + k * .045, .55)
# cena 5: pizzicato marca cada termo da conta
for k, (frag, n) in enumerate([('desvio', 0), ('três', 0), ('vezes', 0), ('mudança', 0), ('vezes', 1), ('tempo', 0)]):
    put(mus, pizz((40, 43, 45, 47, 50, 52)[k], 1.0, .85), word('S05A', frag, n), .9)
# cenas 6–7: o impacto é o tempo 1; arpejo em colcheias (Em–C–G–D) com marimba a cada dois compassos
t_slide = next(e['t'] + e['d'] for e in EV if e['type'] == 'slide')
put(mus, nylon(40, 6.0, .45), t_slide, .6)                     # só uma nota grave sustentada até o impacto
t6 = next(e['t'] for e in EV if e['type'] == 'impact')         # a pulsação nasce do impacto da DART: o empurrão põe a música em movimento
CH = [(40, 55, 59, 64, 67, 71), (36, 52, 55, 60, 64, 67), (43, 55, 59, 62, 67, 71), (38, 54, 57, 62, 66, 69)]
bar, tcur = 0, t6
while tcur < SC['s08'][0] - .2:
    ch = CH[bar % 4]
    put(mus, pizz(ch[0], 1.4, .8), tcur, .7)
    for k in range(8):
        tk = tcur + k * BEAT / 2
        if tk >= SC['s08'][0] - .2: break
        put(mus, nylon(ch[1 + (k * 2) % 5], 1.6, .42 + .1 * (k == 0)), tk, .45, -.3 + .1 * k)
    if bar % 2 == 1: put(mus, marimba(ch[3] + 12, .9, .5), tcur, .35, .3)
    bar += 1; tcur += 4 * BEAT
# cena 8: rarefeito; silêncio do veredito entre "2.500 km" e "Para errar a Terra"
s8 = SC['s08'][0]
for k, m in enumerate((40, 47, 43)): put(mus, nylon(m, 3.5, .5), s8 + .4 + k * 2 * 4 * BEAT / 2, .55)
SIL = (CUE['S08A']['speech_end'] + .05, CUE['S08B']['t0'] - .05)
put(mus, nylon(52, 3.0, .4), CUE['S08B']['t0'] + .1, .45); put(mus, nylon(59, 3.0, .35), word('S08B', '13'), .4)
# cenas 9–10: marimba grave em semínimas (entra 0,3 s antes do corte: J-cut) e nota suspensa no "?"
t9 = SC['s09'][0] - .3
k = 0
while t9 + k * BEAT < SC['s11'][0] - .3:
    tk = t9 + k * BEAT; m = (40, 40, 43, 45)[k % 4] + (12 if k % 8 >= 4 else 0)
    put(mus, marimba(m, .9, .55 + .15 * (k % 4 == 0)), tk, .5, -.2 + .1 * (k % 4)); k += 1
qm = next(e['t'] for e in EV if e['type'] == 'chalk' and abs(e['t'] - word('S10B', 'resposta')) < .3)
put(mus, nylon(69, 4.0, .5), qm, .55, .2); put(mus, nylon(74, 4.0, .35), qm + .03, .4, .25)          # Lá–Ré suspenso
# cena 11: o motivo inteiro uma vez, depois só pad grave (passa-baixa 260 Hz) até o fim
s11 = SC['s11'][0] + .2
for b in range(3):
    ch = CH[b % 4]
    for k in range(8):
        tk = s11 + b * 4 * BEAT + k * BEAT / 2
        if tk > Q_AT - .9: break
        put(mus, nylon(ch[1 + (k * 2) % 5], 1.6, .42), tk, .45, -.3 + .1 * k)
for k, m in enumerate((71, 67, 64)):
    if s11 + 12 * BEAT + k * BEAT * .5 < Q_AT - .9: put(mus, nylon(m, 1.8, .5), s11 + 12 * BEAT + k * BEAT * .5, .5)
put(mus, pad((28, 40, 47), DUR - Q_AT + 1, .9), Q_AT - .6, .13)

# ───────── reverberação curta da sala na música e no giz
def room(buf, wet, dec=.32):
    irn = round(.8 * SR); ir = rng.normal(0, 1, (irn, 2)) * np.exp(-np.arange(irn) / SR / dec)[:, None]; ir = sosfilt(sos(hi=3500), ir, axis=0); ir /= np.sqrt((ir ** 2).sum(0))
    for c in range(2): buf[:, c] = buf[:, c] * (1 - wet * .5) + fftconvolve(buf[:, c], ir[:, c])[:N] * wet


room(mus, .3); room(fx, .14, .22)

# ───────── ducking (ataque 150 ms, liberação 450 ms, retenção 0,5 s) e balanço nas janelas de fala
hold = maximum_filter1d(mask.astype(float), size=round(.5 * SR), origin=0)


def follow(target_db):
    g = np.where(hold > .5, 10 ** (target_db / 20), 1.); d = np.empty(N); c = 1.
    a, r = 1 / (.15 * SR), 1 / (.45 * SR)
    for i in range(0, N, 48):
        k = a if g[i] < c else r; c += (g[i] - c) * min(1, k * 48); d[i:i + 48] = c
    return d


mus *= follow(-7)[:, None]; fx *= follow(-3)[:, None]


def scale(buf, target):
    v, b = rms(voice[mask]), rms(buf[mask])
    if b > 1e-12: buf *= v * 10 ** (target / 20) / b


scale(mus, -19.0)
scale(amb, -24.0)
scale(fx, -15.5)
# silêncios: a apagada (só o feltro) e o veredito (nada de música; a régua já marcou)
w0 = next(e for e in EV if e['type'] == 'wipe')
for a_, b_, bufs in [(w0['t'] - .05, w0['t'] + w0['d'] + .1, (mus,)), (SIL[0], SIL[1], (mus,))]:
    i0, i1, f5 = round(a_ * SR), round(b_ * SR), round(.25 * SR)
    for buf in bufs:
        buf[i0:i0 + f5] *= np.linspace(1, 0, f5)[:, None]; buf[i0 + f5:i1] = 0
env_o = eo.music_envelope(N, SR, O_T0, T['outro']['duration'])
mus *= env_o[:, None]; amb *= env_o[:, None]
vr = rms(voice[mask])
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
mix = voice + mus + fx + amb
pk = float(np.max(np.abs(mix)))
if pk > .84:
    k = .84 / pk; voice, mus, fx, amb, mix = voice * k, mus * k, fx * k, amb * k, mix * k
for name, x in [('narracao', voice), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)]:
    sf.write(P / f'audio/{name}.wav', x, SR, subtype='PCM_24')
rel = {n: round(20 * np.log10(rms(x[mask]) / max(rms(voice[mask]), 1e-12)), 2) for n, x in [('musica', mus), ('efeitos', fx), ('ambiencia', amb)]}
# energia acima de 2,5 kHz fora da fala (preferência do usuário: sem chiado)
hpf = sosfilt(sos(lo=2500, order=4), mix.mean(1)); quiet = ~maximum_filter1d(mask.astype(bool), size=round(.3 * SR))
hf = round(20 * np.log10(rms(hpf[quiet]) + 1e-12), 1)
write('validation/sound-metrics.json', {'audio_sha256': {n: sha(P / f'audio/{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']},
                                        'relative_db_em_fala': rel, 'peak_pre_ajuste': pk, 'chalk_events': n_chalk,
                                        'energia_acima_2k5_fora_da_fala_dbfs': hf, 'silencios': {'apagada': [w0['t'], w0['t'] + w0['d']], 'veredito': list(SIL)}})
print('Áudio OK; pico', round(pk, 3), rel, 'giz', n_chalk, 'HF fora da fala', hf, 'dBFS')
