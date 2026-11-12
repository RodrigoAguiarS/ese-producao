"""Partitura e foley sintéticos, originais deste episódio. 120 BPM, Ré menor. Sem amostras externas."""
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

from common import *

T = read('timeline.json')
EV = read('events.json')['ev']
DUR = T['duration']
N = round(DUR * SR)
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo  # noqa: E402

voice, _ = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
voice = voice[:N]
mask = np.zeros(N, bool)
for c in T['cues']:
    mask[round(c['t0'] * SR):round(c['speech_end'] * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-20))
voice *= 10 ** (-19 / 20) / max(rms(voice[mask]), 1e-9)
S0 = [s['t0'] for s in T['scenes']]
S1 = [s['t1'] for s in T['scenes']]
G0 = T['tempo']['grid_zero']
BEAT = .5
BAR = 2.0
mus, fx, amb = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)


def t_arr(d):
    return np.arange(round(d * SR)) / SR


def sos(lo=None, hi=None, order=2):
    if lo and hi:
        return butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos')
    return butter(order, (lo or hi) / (SR / 2), 'high' if lo else 'low', output='sos')


def bandf(x, lo=None, hi=None, order=2):
    return sosfilt(sos(lo, hi, order), x)


def noise(d, seed):
    return np.random.default_rng(seed).standard_normal(round(d * SR))


def add(buf, snd, at, gain=1., pan=0.):
    a = round(at * SR)
    if a < 0:
        snd = snd[-a:]
        a = 0
    b = min(N, a + len(snd))
    if b > a:
        lr = np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)])
        buf[a:b] += snd[:b - a, None] * lr * gain


def env(d, a=.003, dec=8.):
    t = t_arr(d)
    return np.minimum(1, t / a) * np.exp(-t * dec)


def adsr(d, a=.01, r=.06):
    t = t_arr(d)
    return np.minimum(1, t / a) * np.minimum(1, (d - t) / r)


def saw(f, d, harm=14, detune=0.):
    t = t_arr(d)
    ph = 2 * np.pi * f * (1 + detune) * t
    n = min(harm, int(16000 / max(f, 1)))
    return sum(np.sin(ph * k) / k * (-1) ** (k + 1) for k in range(1, n + 1)) * .75


def strings(f, d, tone=.85):
    x = sum(saw(f, d, 10, dt) for dt in (-.003, 0, .003)) / 3
    return x * tone * adsr(d, .012, .06)


def pizz(f, d=.7):
    t = t_arr(d)
    return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (7 + k * 2.2)) / k for k in range(1, 7)) * np.minimum(1, t / .004)


def horn(f, d):
    x = sum(saw(f, d, 6, dt) for dt in (-.002, .002)) / 2
    return bandf(x, hi=1400) * adsr(d, .28, .4)


def timp(f=78, d=1.6):
    t = t_arr(d)
    tone = np.sin(2 * np.pi * (f * t + 18 * (1 - np.exp(-t * 7)) / 7)) * np.exp(-t * 3.6)
    return tone + bandf(noise(d, 3), 180, 700) * np.exp(-t * 24) * .35


def kick(d=.3):
    t = t_arr(d)
    return np.sin(2 * np.pi * (46 * t + 34 * (1 - np.exp(-t * 26)) / 26)) * np.exp(-t * 12)


def snare(d=.16, seed=1):
    return bandf(noise(d, seed), 1200, 7000) * env(d, .002, 28) + np.sin(2 * np.pi * 190 * t_arr(d)) * np.exp(-t_arr(d) * 30) * .4


def glock(f, d=1.4):
    t = t_arr(d)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4) + .22 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 7)) * np.exp(-t * 3)


def crash(d=2.2, seed=7):
    return bandf(noise(d, seed), lo=3000, hi=14000) * env(d, .002, 2.2) + bandf(noise(d, seed + 1), 400, 3000) * env(d, .002, 7) * .45


def brass_chord(notes, d=1.4):
    x = sum(sum(saw(m2f(n), d, 8, dt) for dt in (-.003, .003)) for n in notes) / len(notes) / 2
    return bandf(x, hi=3200) * np.minimum(1, t_arr(d) / .012) * np.exp(-t_arr(d) * 1.1)


def pad(notes, d, cutoff=1100):
    x = sum(saw(m2f(n), d, 6, .002) for n in notes) / len(notes)
    return bandf(x, hi=cutoff) * adsr(d, .8, .9)


# —— música por seção ——
def scene_at(t):
    for i, (a, b) in enumerate(zip(S0, S1)):
        if a <= t < b:
            return i
    return 9


PROG = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
bar = 0
t0 = G0
while t0 < T['outro']['t0'] + 2:
    i = scene_at(t0 + .01)
    root, third, fifth = PROG[bar % 4]
    if i in (0, 1, 2, 3):  # tema do noticiário
        vel = {0: .55, 1: 1, 2: .68, 3: .95}[i]
        for k in range(8):
            at = t0 + k * BEAT / 2
            n = [root, fifth, root + 12, fifth, root, fifth, root + 12, fifth + 12][k] + 12
            add(mus, strings(m2f(n), .2) * env(.2, .002, 9), at, .4 * vel, -.22 if k % 2 else .22)
        for k in range(4):
            add(mus, pizz(m2f(root - 12)), t0 + k * BEAT, .75 * vel)
        add(mus, horn(m2f(root), BAR), t0, .28 * vel, -.1)
        add(mus, horn(m2f(fifth), BAR), t0, .22 * vel, .1)
        for k in range(16):
            add(mus, bandf(saw(m2f(root + 12), .12), hi=900) * env(.12, .002, 22), t0 + k * BEAT / 4, .12 * vel)
        for k in range(4):
            add(mus, kick() if k % 2 == 0 else snare(seed=bar + k), t0 + k * BEAT, (.55 if k % 2 == 0 else .3) * vel)
    elif i == 4:  # silêncio: só drone, sem batida
        add(mus, pad([26, 33], BAR + .5, 240), t0, .1)
    elif i == 5:  # crise: tremolo uma oitava abaixo e coração
        for k in range(16):
            at = t0 + k * BEAT / 4
            add(mus, strings(m2f(root + (k % 2) * 12), .13) * env(.13, .003, 10), at, .34, -.15 if k % 2 else .15)
        for k in range(4):
            add(mus, kick(), t0 + k * BEAT, .65)
        add(mus, horn(m2f(root - 12), BAR), t0, .3)
    elif i == 6:  # o sinal: quase nada
        add(mus, pad([38, 45], BAR + .5, 420), t0, .16)
    elif i == 7:  # decifração: pad que sobe
        p = (t0 - S0[7]) / max(S1[7] - S0[7], 1)
        add(mus, pad([50 + round(p * 7), 57 + round(p * 7), 62 + round(p * 7)], BAR + .6, 900 + 1400 * p), t0, .42)
        for k in range(8):
            add(mus, pizz(m2f(62 + [0, 7, 12, 7][k % 4])) * .5, t0 + k * BEAT / 2, .3)
    elif i == 8:  # o aviso: pedal de tensão crescente
        p = (t0 - S0[8]) / max(S1[8] - S0[8], 1)
        add(mus, pad([26, 38, 41 + round(p * 2)], BAR + .6, 280 + 900 * p), t0, .5 + .3 * p)
        for k in range(4):
            add(mus, pizz(m2f(38)) * .7, t0 + k * BEAT, .34 + .3 * p)
    elif i == 9 and t0 < T['outro']['t0']:  # elevação em maior
        for n, g in ((62, .4), (66, .34), (69, .32), (74, .26)):
            add(mus, pad([n], BAR + .6, 1500), t0, g)
        for k in range(8):
            add(mus, glock(m2f([74, 78, 81, 86][k % 4]), .9), t0 + k * BEAT / 2, .1, .2 if k % 2 else -.2)
        add(mus, horn(m2f(50), BAR), t0, .3)
        for k in (0, 2):
            add(mus, timp(62, 1.2), t0 + k * BEAT, .22)
    bar += 1
    t0 += BAR


def silence(buf, a, b, fade=.03):
    s0, s1 = round(a * SR), round(b * SR)
    w = round(fade * SR)
    g = np.ones(N)
    g[s0:s1] = 0
    g[max(0, s0 - w):s0] = np.linspace(1, 0, min(w, s0))
    g[s1:min(N, s1 + w)] = np.linspace(0, 1, min(w, N - s1))
    buf *= g[:, None]


cross = next(e['t'] for e in EV if e['type'] == 'cross')
silence(mus, cross - BEAT, cross)  # uma batida de silêncio antes do pior momento
silence(mus, S0[6] - .4, S0[6] + .25)  # corte seco antes do sinal
# Peso do clímax entra depois do silêncio, para não ser apagado
HITS = []  # impactos entram depois do balanço, para ultrapassar a referência brevemente
HITS += [(bandf(brass_chord([26, 38, 41, 45, 50, 53], 3.2), hi=850), cross, .2), (timp(58, 2.8), cross, .34), (crash(3.2, 11), cross, .05)]
add(mus, pad([26, 33], 8, 240), cross + .9, .55)


# —— foley por evento ——
def h(i):
    return float(np.modf(np.sin(i * 12.9898) * 43758.5453)[0]) % 1


for i, e in enumerate(EV):
    tp, at = e['type'], float(e['t'])
    if tp.startswith('ese-') or tp in ('cross',):
        continue
    if tp == 'whoosh':
        d = .42
        n = bandf(noise(d, i), 500, 5200)
        t = t_arr(d)
        add(fx, n * np.sin(np.pi * t / d) ** 2, at, .62, (h(i) - .5) * .4)
    elif tp == 'timp':
        add(fx, timp(82 + 8 * (h(i) - .5)), at, .85)
    elif tp == 'glock':
        add(fx, glock(m2f(e.get('n', 72))), at, .36, (h(i) - .5) * .6)
    elif tp == 'flap':
        d = .07
        add(fx, bandf(noise(d, i), 1200, 7000) * env(d, .001, 42), at, .42, (h(i) - .5) * .4)
    elif tp == 'tick':
        d = .05
        add(fx, bandf(noise(d, i), 2500, 9000) * env(d, .001, 60), at, .4, (h(i) - .5) * .5)
        if e.get('glock'):
            add(fx, glock(m2f(e.get('n', 76))), at, .34)
    elif tp == 'stamp':
        big = e.get('big')
        d = .34
        t = t_arr(d)
        thump = np.sin(2 * np.pi * (60 * t)) * np.exp(-t * 24)
        clack = bandf(noise(d, i), 300, 1800) * np.exp(-t * 48)
        add(fx, thump * (1.7 if big else 1.2) + clack * .5, at, .9)
    elif tp == 'sonar':
        d = 1.1
        t = t_arr(d)
        add(fx, np.sin(2 * np.pi * (1480 * t - 90 * t ** 2)) * np.exp(-t * 4.6), at, .3, (h(i) - .5) * .7)
    elif tp == 'pulse':
        d = .9
        t = t_arr(d)
        add(fx, (np.sin(2 * np.pi * 920 * t) + .5 * np.sin(2 * np.pi * 460 * t)) * np.exp(-t * 9), at + .02, .16, .3)
    elif tp == 'paper':
        d = .3
        add(fx, bandf(noise(d, i), 900, 6500) * env(d, .05, 12), at, .34, (h(i) - .5) * .5)
    elif tp == 'teletype':
        d = .05
        add(fx, bandf(noise(d, i), 1500, 6000) * env(d, .001, 44), at, .3, .1)
    elif tp == 'slash':
        d = .22
        add(fx, bandf(noise(d, i), 1800, 9000) * np.sin(np.pi * t_arr(d) / d), at, .5)
    elif tp == 'tutti':
        HITS.append((brass_chord([38, 45, 50, 53, 57, 62], 1.2), at, .42))
        HITS.append((timp(70, 1.4), at, .36))
        HITS.append((crash(1.6, 3), at, .12))
        add(fx, glock(m2f(74), .9), at + .68, .2)
    elif tp == 'wind':
        d = float(e.get('dur', 4))
        t = t_arr(d)
        add(amb, bandf(noise(d, 37), 140, 900) * (.7 + .3 * np.sin(2 * np.pi * .4 * t)) * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .8), at, 1.6)

# —— ambiência por cena ——
BED = [(160, 900, .9), (300, 2200, .7), (180, 1600, .6), (60, 700, .8), (40, 180, .35), (240, 2200, .7), (80, 900, .5), (900, 5200, .35), (40, 280, .5), (120, 900, .55)]
base = bandf(noise(DUR, 4), hi=6000)
for i, (lo, hi, gv) in enumerate(BED):
    x = bandf(base, lo, hi) * gv
    w = np.zeros(N)
    a, b = round(S0[i] * SR), round(min(S1[i], DUR) * SR)
    fade = round(.6 * SR)
    w[a:b] = 1
    w[max(0, a - fade):a] = np.linspace(0, 1, a - max(0, a - fade))
    w[b:min(N, b + fade)] = np.linspace(1, 0, min(N, b + fade) - b)
    amb += (x * w)[:, None] * [[.74, .66], [.66, .74]][i % 2]

# —— níveis relativos à voz, medidos só na fala ——
def scale(buf, target):
    v = rms(voice[mask])
    b = rms(buf[mask])
    if b > 1e-12:
        buf *= v * 10 ** (target / 20) / b


# Ducking 150/450 ms sob a fala; depois balanço pelas janelas de fala.
d = np.zeros(N)
c = 1.
down = 10 ** (-7 / 20)
fall, rise = .15 * SR, .45 * SR
g = np.where(mask, down, 1.)
for i in range(N):
    tau = fall if g[i] < c else rise
    c += (g[i] - c) / tau
    d[i] = c
mus *= d[:, None]
amb *= d[:, None]
scale(mus, -20.0)
scale(amb, -22.5)
scale(fx, -16.5)
# Impactos: picos normalizados; ficam acima da referência só nos transientes.
for hs, at, peak in HITS:
    add(mus, hs / max(float(np.max(np.abs(hs))), 1e-9), at, peak)
env_o = eo.music_envelope(N, SR, T['outro']['t0'], T['outro']['duration'])
mus *= env_o[:, None]
amb *= env_o[:, None]
vr = rms(voice[mask])
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr)
# Picos de impacto fora da fala limitados suavemente para preservar transientes sem estourar
mix = voice + mus + fx + amb
pk = float(np.max(np.abs(mix)))
if pk > .92:
    k = .92 / pk
    voice, mus, fx, amb, mix = voice * k, mus * k, fx * k, amb * k, mix * k
for name, x in [('narracao', voice), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)]:
    sf.write(P / f'audio/{name}.wav', x, SR, subtype='PCM_24')
rel = {n: 20 * np.log10(rms(x[mask]) / max(rms(voice[mask]), 1e-12)) for n, x in [('musica', mus), ('efeitos', fx), ('ambiencia', amb)]}
write('validation/sound-metrics.json', {'audio_sha256': {n: sha(P / f'audio/{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']}, 'relative_db_em_fala': rel, 'peak_pre_ajuste': pk, 'cross_t': cross})
print('Áudio OK; pico', round(pk, 3), rel)
