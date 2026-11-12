"""Partitura e mix originais (síntese modal própria, 120 BPM, compasso = 2 s; nenhuma amostra externa).

Paleta do STYLE §7: percussão afinada (marimba, vibrafone com motor, glockenspiel, kalimba, woodblock, sinos), pulsação
minimalista com vozes entrando uma a uma, phasing de duas marimbas, notas de glockenspiel disparadas pelas HORAS do relógio
do mundo (eventos 'hour'), tape-stop para o silêncio real no speed drop. A forma segue o arco do Sol: cresce do amanhecer ao
meio-dia (s01–s03), sustenta e desloca a fase na tarde (s04–s05), desce de registro no pôr do sol (s06), rarefaz na noite
(s07–s08), silêncio real em tempo real (s09) e renasce na segunda aurora (s10). Ré lídio de dia, Si menor à noite.
Depois da pergunta só um pad grave (passa-baixa) até a vinheta, sem melodia na faixa da voz (ver memória do canal: LRA × ASR).
"""
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, sosfilt

from common import *

T = read('timeline.json')
EV = read('events.json')['ev']
DUR = T['duration']
N = round(DUR * SR)
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo  # noqa: E402

rng = np.random.default_rng(4848)
voice, _ = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
voice = voice[:N]
mask = np.zeros(N, bool)
for c in T['cues']:
    mask[round(c['speech_start'] * SR):round(c['speech_end'] * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-20))
voice *= 10 ** (-19 / 20) / max(rms(voice[mask]), 1e-9)

mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); hits = np.zeros((N, 2)); amb = np.zeros((N, 2))
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
SC = {s['id']: (s['t0'], s['t1']) for s in T['scenes']}
SIL = [tuple(s) for s in T['silences']]
Q_END = max(c['speech_end'] for c in T['cues'])
O_T0 = T['outro']['t0']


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


def modal(f, d, parts, vel=1., click=0.):
    """Síntese modal: lista de (razão, amplitude, tau). Ataque de 2 ms; batida de baqueta opcional."""
    t = tt(d); x = np.zeros_like(t)
    for r, a, tau in parts:
        if f * r < SR / 2.2:
            x += a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6.28)) * np.exp(-t / tau)
    na = round(.002 * SR); x[:na] *= np.linspace(0, 1, na)
    if click:
        n = round(.012 * SR); x[:n] += sosfilt(sos(lo=1500, hi=7000), rng.normal(0, 1, n)) * np.exp(-np.arange(n) / SR * 400) * click
    return x * vel


def marimba(m, vel=.8, d=1.2):
    f = m2f(m); k = (220 / f) ** .45
    return modal(f, d, [(1, 1, .55 * k), (3.99, .32, .12 * k), (9.9, .08, .04 * k)], vel, .25)


def vibes(m, vel=.6, d=2.6, motor=5.4):
    f = m2f(m); x = modal(f, d, [(1, 1, 2.2), (3.98, .16, .5), (9.4, .04, .15)], vel, .06)
    return x * (1 - .28 * (.5 + .5 * np.sin(2 * np.pi * motor * tt(d))))


def glock(m, vel=.5, d=1.6):
    return modal(m2f(m), d, [(1, 1, 1.1), (2.76, .35, .45), (5.4, .16, .2), (8.93, .06, .1)], vel, .12)


def kalimba(m, vel=.6, d=1.8):
    return modal(m2f(m), d, [(1, 1, .9), (5.93, .18, .12), (16.6, .05, .03)], vel, .18)


def bell(m, vel=.6, d=5.0):
    return modal(m2f(m), d, [(.5, .5, 3.5), (1, 1, 2.6), (1.19, .4, 1.6), (1.5, .3, 1.4), (2, .35, 1.0), (2.51, .2, .7), (3.01, .12, .5)], vel, .1)


def woodblock(vel=.6, f=1180):
    t = tt(.09); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 55) + sosfilt(sos(lo=700, hi=2500), rng.normal(0, 1, len(t))) * np.exp(-t * 120) * .5) * vel


def pad(ms, d, cut=260, vel=.5):
    t = tt(d); x = sum(np.sin(2 * np.pi * m2f(m) * t) + .3 * np.sin(2 * np.pi * m2f(m) * 2 * t) for m in ms)
    e = np.minimum(1, t / 1.2) * np.minimum(1, (d - t) / 1.2)
    return sosfilt(sos(hi=cut), x) * e * vel


# —— harmonia (MIDI) ——
DAY = [[50, 57, 64, 66, 69], [47, 54, 61, 64, 66], [43, 50, 57, 61, 66], [45, 52, 57, 59, 64]]     # Dmaj9 – Bm11 – Gmaj7#11 – Asus2
DUSK = [[43, 50, 54, 59, 62], [42, 49, 52, 57, 61], [40, 47, 54, 55, 62], [45, 52, 55, 57, 64]]    # Gmaj7 – F#m7 – Em9 – A7sus
NIGHT = [[47, 54, 61, 62, 66], [43, 50, 57, 59, 62]]                                                # Bm9 – Gmaj7
PAT = [0, 2, 4, 2, 3, 4, 1, 4, 0, 3, 4, 2]                                                          # célula de 12 colcheias (Reich)


def chords_at(t):
    if t < SC['s06'][0]:
        return DAY[int(t // 2) % 4]
    if t < SC['s07'][0]:
        return DUSK[int((t - SC['s06'][0]) // 2) % 4]
    if t < SC['s10'][0]:
        return NIGHT[int(t // 4) % 2]
    return DAY[int((t - SC['s10'][0]) // 2) % 4]


def section_voices(t):
    """Quais vozes tocam (as vozes entram uma a uma até a tarde, saem no anoitecer)."""
    s = next(k for k, (a, b) in SC.items() if a <= t < b) if t < DUR else 's10'
    return {
        's01': {'mar': t >= 2.6},
        's02': {'mar': 1, 'vib': 1},
        's03': {'mar': 1, 'vib': 1, 'wood': 1, 'cel': 1},
        's04': {'mar': 1, 'vib': 1, 'phase': 1, 'wood': 1},
        's05': {'mar': 1, 'vib': 1, 'phase': 1, 'wood': 1, 'low': 1},
        's06': {'mar': t < SC['s06'][0] + 5, 'vib': 1, 'bells': 1},
        's07': {'vibsp': 1},
        's08': {'kal': 1, 'vibsp': t < SC['s08'][0] + 4},
        's09': {},
        's10': {'mar': 1, 'vib': t >= SC['s10'][0] + 4, 'glo': 1},
    }[s]


# —— pulsação de colcheias, vozes, phasing ——
step8 = .25
for k in range(int(DUR / step8)):
    t = k * step8
    if t >= Q_END - .2 or any(a - .05 <= t < b for a, b in SIL):
        continue
    v = section_voices(t); ch = chords_at(t)
    accent = 1. if k % 4 == 0 else .72
    if v.get('mar'):
        note = ch[PAT[k % 12]] + 12
        put(mus, marimba(note, .55 * accent), t, 1, -.25)
    if v.get('phase'):                                   # segunda marimba 1,5 % mais rápida: a fase desliza (phasing)
        tp = t / 1.015
        put(mus, marimba(ch[PAT[k % 12]] + 24, .34 * accent), tp, 1, .35)
    if v.get('wood') and k % 8 in (3, 6):
        put(mus, woodblock(.32), t, 1, .5)
    if v.get('cel') and k % 6 == 0:
        put(mus, glock(ch[(k // 6) % 5] + 24, .22), t, 1, .2)
    if v.get('kal') and k % 3 == 0 and rng.random() < .55:
        put(mus, kalimba(ch[int(rng.integers(0, 5))] + 12, .4), t, 1, float(rng.uniform(-.5, .5)))
for b in range(int(DUR / 2)):                            # acordes pulsantes do vibrafone (4 colcheias por compasso)
    t = b * 2.0
    if t >= Q_END - .5:
        break
    v = section_voices(t + .01); ch = chords_at(t + .01)
    if v.get('vib'):
        for j in (0, .5, 1.0, 1.5):
            if any(a - .05 <= t + j < b_ for a, b_ in SIL):
                continue
            for i, m in enumerate(ch[1:]):
                put(mus, vibes(m + 12, .16, 1.4), t + j, 1, -.4 + i * .25)
    if v.get('vibsp') and b % 2 == 0:
        for i, m in enumerate(ch[1:4]):
            put(mus, vibes(m + 12, .2, 4.0, 4.2), t + i * .75, 1, -.3 + i * .3)
    if v.get('low'):
        put(mus, pad([ch[0] - 12, ch[0]], 2.1, 300, .22), t, 1, 0)
    if v.get('bells') and b % 2 == 0:
        put(mus, bell(ch[0] + 24, .35), t, 1, .2)
    if v.get('glo') and b % 2 == 1:
        put(mus, glock(ch[3] + 24, .2), t + .25, 1, .3)
# notas disparadas pelas horas do relógio do mundo (o mundo toca a partitura)
for e in EV:
    if e['type'] == 'hour' and e['t'] < Q_END - .5 and not any(a - .1 <= e['t'] < b for a, b in SIL) and e['scene'] not in ('s09',):
        ch = chords_at(e['t']); m = ch[e['h'] % 5] + 24
        put(mus, (kalimba if e['scene'] in ('s07', 's08') else glock)(m, .26), e['t'], 1, ((e['h'] % 7) - 3) / 5)

# tape-stop (varispeed 1 → 0,2 e silêncio) entrando na virada
ts0, ts1 = SIL[0][0] - 1.6, SIL[0][0]
i0, i1 = round(ts0 * SR), round(ts1 * SR)
seg_ = mus[i0:i1].copy(); n = len(seg_)
rate = np.linspace(1, .2, n); pos = np.cumsum(rate); pos = pos / pos[-1] * (n * .6)
for c in range(2):
    mus[i0:i1, c] = np.interp(pos, np.arange(n), seg_[:, c]) * np.linspace(1, .3, n)
# fim: só pad grave (passa-baixa) da pergunta até o fim, sustentando o loudness da mix sem melodia na faixa da voz
put(mus, pad([38, 45, 50], DUR - (Q_END - 4.5) + .2, 240, .24), Q_END - 4.5, 1, 0)
put(mus, pad([43, 50], 6.0, 240, .25), SC['s10'][0] + 6, 1, 0)

# —— ambiência ——
def noise(d, lo=None, hi=None):
    x = rng.normal(0, 1, round(d * SR)); return sosfilt(sos(lo, hi), x) if (lo or hi) else x


def grains(d, dens=30, lo=2500, hi=9000):
    """chiado granular (não usado desde 2026-11-11: o usuário não gostou do ruído)."""
    x = np.zeros(round(d * SR)); g = round(.03 * SR); w = np.hanning(g)
    for _ in range(int(d * dens)):
        i = int(rng.integers(0, max(1, len(x) - g))); x[i:i + g] += rng.normal(0, 1, g) * w * rng.uniform(.3, 1)
    return sosfilt(sos(lo, hi), x)


def lapping(d):
    x = noise(d, 150, 900); t = tt(d); return x * (.55 + .45 * np.sin(2 * np.pi * .23 * t + np.sin(2 * np.pi * .07 * t) * 2))


def crickets(d):
    t = tt(d); car = np.sin(2 * np.pi * 4700 * t); am = (np.sin(2 * np.pi * 28 * t) > .2) * (np.sin(2 * np.pi * .9 * t) > -.3)
    return sosfilt(sos(hi=6000), car * am) * .25


def birds(d, dens=2.2):
    x = np.zeros(round(d * SR))
    for _ in range(int(d * dens)):
        dd = rng.uniform(.06, .18); t = tt(dd); f0 = rng.uniform(2600, 4800)
        s = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .25 * np.sin(2 * np.pi * rng.uniform(8, 20) * t))) / SR) * np.sin(np.pi * t / dd)
        i = int(rng.integers(0, max(1, len(x) - len(s)))); x[i:i + len(s)] += s * rng.uniform(.2, .6)
    return x


def gulls(d, n=4):
    x = np.zeros(round(d * SR))
    for _ in range(n):
        dd = .5; t = tt(dd); f = 1500 - 700 * t / dd
        s = np.sin(2 * np.pi * np.cumsum(f) / SR + 3 * np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / dd) ** 2
        i = int(rng.integers(0, max(1, len(x) - len(s)))); x[i:i + len(s)] += s * .35
    return sosfilt(sos(lo=600, hi=4000), x)


def wind(d, base=.5, lo=120, hi=1200):
    t = tt(d); return noise(d, lo, hi) * (base + (1 - base) * (.5 + .5 * np.sin(2 * np.pi * .13 * t + 2 * np.sin(2 * np.pi * .05 * t))))


def fade(x, a=.4, r=.4):
    n = len(x); e = np.ones(n); na, nr = min(n, round(a * SR)), min(n, round(r * SR))
    e[:na] = np.linspace(0, 1, na); e[n - nr:] = np.minimum(e[n - nr:], np.linspace(1, 0, nr)); return x * e


def span(sid, a=0., b=None):
    s0, s1 = SC[sid]; return s0 + a, (s1 if b is None else s0 + b)


def bed(x_fn, sid, a=0., b=None, gain=1., pan=0., fa=.3, fr=.3):
    t0, t1 = span(sid, a, b); put(amb, fade(x_fn(t1 - t0), fa, fr), t0, gain, pan)


bed(lambda d: wind(d, .8, 100, 600) * .3 + birds(d, 1.2) * .7, 's01', 0, 3.0, .6, 0, .3, .5)
# sem chiado granular (removido a pedido do usuário em 2026-11-11): só brisa grave e pássaros esparsos
bed(lambda d: wind(d, .75, 120, 700) * .45 + birds(d, .5) * .5, 's01', 2.6, None, .8)
bed(lambda d: wind(d, .75, 120, 700) * .45 + birds(d, .35) * .4, 's02', 0, None, .8)
bed(lambda d: wind(d, .6, 150, 900) * .6, 's03', 0, 6.4, 1, 0, .3, .6)   # vento seco (sem cigarra de ruído)
bed(lambda d: lapping(d) * .9, 's03', 5.6, None, 1, .2, .8, .3)          # J-cut: as ondas da orla entram antes do rack
bed(lambda d: wind(d, .7, 120, 800) * .5, 's04', 0, None, 1)
bed(lambda d: wind(d, .3, 90, 600) * .55, 's05', 0, None, 1, 0, .3, .3)
bed(lambda d: lapping(d) + gulls(d, 3), 's06', 0, None, 1)
bed(lambda d: crickets(d) + lapping(d) * .4, 's07', 0, None, 1)
bed(lambda d: crickets(d) * .4, 's08', 0, 8.6, .8)
bed(lambda d: sosfilt(sos(hi=300), noise(d)) * .25, 's09', SIL[0][1] - SC['s09'][0], None, 1, 0, .6, .4)   # tom de sala em tempo real
bed(lambda d: birds(d, 3.0) + wind(d, .8, 200, 1200) * .3, 's10', 0, None, 1, 0, .3, .5)

# —— foley ——
from scipy.signal import fftconvolve  # noqa: E402


def clack(v=1.):
    t = tt(.05); return (sosfilt(sos(lo=1200, hi=6000), rng.normal(0, 1, len(t))) * np.exp(-t * 160) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90) * .4) * v


def tick(v=.5):
    t = tt(.012); return np.sin(2 * np.pi * 3600 * t) * np.exp(-t * 500) * v


def whoosh(d=.8, lo=300, hi=2500):
    n = round(d * SR); return sosfilt(sos(lo, hi), rng.normal(0, 1, n)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5 * .4


def clink(v=.5):
    return modal(2350, .5, [(1, 1, .18), (2.3, .5, .1), (3.9, .3, .05)], v)


for e in EV:
    t0, ty = e['t'], e['type']
    if ty.startswith('ese-'):
        continue
    if ty == 'cut' and t0 > .1:
        put(hits, clack(.3), t0, 1, .3)
    elif ty in ('speedup', 'drop'):
        put(hits, clack(.45), t0, 1, -.2)   # só o clique do relé (whoosh de ruído removido a pedido do usuário)
    elif ty == 'truck':
        n = round(9 * SR); t = tt(9); put(fx, sosfilt(sos(lo=200, hi=1800), np.sign(np.sin(2 * np.pi * (180 + 40 * np.sin(t)) * t))) * .1 * np.sin(np.pi * t / 9), t0, 1, -.3)
    elif ty == 'rack':
        put(fx, whoosh(.9, 200, 1400), t0, .7)
    elif ty == 'paint-start':
        for k in range(12):   # traços do carrinho de marcação: rolagem grave e curta (sem chiado)
            put(fx, sosfilt(sos(lo=150, hi=900), rng.normal(0, 1, round(.18 * SR))) * np.hanning(round(.18 * SR)) * .5, t0 + k * .38, .25, .2)
    elif ty == 'rise':
        put(fx, whoosh(3.0, 150, 1200), t0, .9)
    elif ty == 'gust':
        put(fx, whoosh(1.6, 120, 900), t0, 1.1, float(rng.uniform(-.5, .5)))
    elif ty == 'tide-bell':
        put(fx, bell(69, .5, 4.5), t0, .3, .4)
    elif ty == 'sunset':
        put(fx, bell(62, .45, 5.0), t0, .3, -.2)
    elif ty == 'sunrise' and t0 > 1:
        put(fx, glock(81, .4, 2.0), t0, .28, .2)
    elif ty == 'tape-stop':
        pass   # musical (acima)
    elif ty == 'watch':
        pass
    elif ty == 'mug':
        put(fx, clink(.45), t0 + .55, 1, .1)
    elif ty == 'mug-down':
        put(fx, clink(.3), t0 + .5, 1, .1)
# relógio de pulso em tempo real (1 tique por segundo) da chegada do tempo real até depois do corte (L-cut sobre a aurora)
tr0 = SIL[0][1]
for k in range(int((SC['s10'][0] + .6 - tr0))):
    put(fx, tick(.35), tr0 + k + .02, 1, .15)
# rastros de luz da noite: passagens de carro (whoosh) no ritmo dos rastros
for k in range(7):
    put(fx, whoosh(.9, 200, 1600), SC['s07'][0] + .4 + k * .9, .3, -.6 + k * .2)
# geada: estalos minúsculos
for k in range(30):
    put(fx, tick(.12) * .6, SC['s07'][0] + 2 + rng.uniform(0, 4.3), 1, float(rng.uniform(-.7, .7)))
# orvalho nas plantas
for k in range(10):
    put(fx, modal(rng.uniform(1800, 2600), .12, [(1, 1, .03)], .25), SC['s08'][0] + rng.uniform(.5, 8.5), 1, float(rng.uniform(-.6, .6)))

# —— reverberação curta na música (sala da maquete) ——
irn = round(.9 * SR); ir = rng.normal(0, 1, (irn, 2)) * np.exp(-np.arange(irn) / SR / .28)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
for c in range(2):
    mus[:, c] = mus[:, c] * .82 + fftconvolve(mus[:, c], ir[:, c])[:N] * .32

# —— ducking (ataque 150 ms, liberação 450 ms, retenção 0,5 s) e balanço nas janelas de fala ——
hold = maximum_filter1d(mask.astype(float), size=round(.5 * SR), origin=0)


def follow(target_db):
    g = np.where(hold > .5, 10 ** (target_db / 20), 1.); d = np.empty(N); c = 1.
    a, r = 1 / (.15 * SR), 1 / (.45 * SR)
    for i in range(0, N, 48):
        k = a if g[i] < c else r; c += (g[i] - c) * min(1, k * 48); d[i:i + 48] = c
    return d


mus *= follow(-8)[:, None]; fx *= follow(-6)[:, None]; amb *= follow(-4)[:, None]


def scale(buf, target):
    v, b = rms(voice[mask]), rms(buf[mask])
    if b > 1e-12:
        buf *= v * 10 ** (target / 20) / b


scale(mus, -20.0)
scale(amb, -24.0)
nzf = np.abs(fx).sum(1) > 1e-6
fx *= rms(voice[mask]) * 10 ** (-11 / 20) / max(rms(fx[mask & nzf]) if (mask & nzf).any() else rms(fx[nzf]), 1e-9)
hits *= rms(voice[mask]) * 10 ** (-12 / 20) / max(rms(hits[np.abs(hits).sum(1) > 1e-6]), 1e-9)
fx += hits
env_o = eo.music_envelope(N, SR, O_T0, T['outro']['duration'])
mus *= env_o[:, None]; amb *= env_o[:, None]
vr = rms(voice[mask])
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
# silêncio real na chegada do tempo real (nada além da voz, que também não fala ali)
a_, b_ = SIL[0]; i0, i1 = round(a_ * SR), round(b_ * SR); f5 = round(.005 * SR)
for buf in (mus, fx, amb):
    buf[i0 - f5:i0] *= np.linspace(1, 0, f5)[:, None]; buf[i0:i1] = 0
voice[i0:i1] = 0
mix = voice + mus + fx + amb
pk = float(np.max(np.abs(mix)))
if pk > .92:
    k = .92 / pk; voice, mus, fx, amb, mix = voice * k, mus * k, fx * k, amb * k, mix * k
for name, x in [('narracao', voice), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)]:
    sf.write(P / f'audio/{name}.wav', x, SR, subtype='PCM_24')
rel = {n: round(20 * np.log10(rms(x[mask]) / max(rms(voice[mask]), 1e-12)), 2) for n, x in [('musica', mus), ('efeitos', fx), ('ambiencia', amb)]}
sil = {f'{a}-{b}': float(np.abs(mix[round(a * SR):round(b * SR)]).max()) for a, b in SIL}
write('validation/sound-metrics.json', {'audio_sha256': {n: sha(P / f'audio/{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']},
                                        'relative_db_em_fala': rel, 'peak_pre_ajuste': pk, 'silencio_pico': sil})
print('Áudio OK; pico', round(pk, 3), rel, 'silêncios', sil)
