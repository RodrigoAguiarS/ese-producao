"""Som original do episódio, sintetizado em numpy (sem amostras externas).

Trilha: 96 BPM, compasso de 2,5 s, ré menor (i–VI–iv–V); subida de semitom na espiral; paleta do STYLE §7 em registro sombrio
(synth-brass, FM com sino, slap bass, arpejo analógico, pad de cordas, caixa com gated reverb, tons grandes).
Efeitos: um evento da página = um som (asas, rugidos por formantes, fogo, impactos, rasgo, mordida, fita).
Silêncios reais: 29,4–30,0 s (antes do grito) e 80,0–80,6 s (antes do golpe). J-cut do grave de Vhagar em 8,6 s; L-cut do grito sobre o corte 9→10.
"""
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

from common import *

T = read('timeline.json')
EV = read('events.json')['ev']
DUR = T['duration']
N = round(DUR * SR)
BAR, BEAT = T['tempo']['bar'], T['tempo']['beat']
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo  # noqa: E402

rng = np.random.default_rng(3107)
voice, _ = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
voice = voice[:N]
mask = np.zeros(N, bool)
for c in T['cues']:
    mask[round(c['t0'] * SR):round(c['speech_end'] * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-20))
voice *= 10 ** (-19 / 20) / max(rms(voice[mask]), 1e-9)
mus, fx, amb = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)


def sos(lo=None, hi=None, order=2):
    if lo and hi:
        return butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos')
    return butter(order, (lo or hi) / (SR / 2), 'high' if lo else 'low', output='sos')


def env(n, a, r, hold=None):
    e = np.ones(n)
    na, nr = min(n, max(1, round(a * SR))), min(n, max(1, round(r * SR)))
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


def put(buf, x, at, g=1., pan=0.):
    i = round(at * SR)
    if i >= N or len(x) == 0:
        return
    if i < 0:
        x, i = x[-i:], 0
    x = x[:N - i]
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        buf[i:i + len(x), 0] += x * g * l
        buf[i:i + len(x), 1] += x * g * r
    else:
        buf[i:i + len(x)] += x * g


def noise(n):
    return rng.normal(0, 1, n)


def saw(f, dur, harm=24, det=0.):
    n = round(dur * SR)
    t = np.arange(n) / SR
    f = np.broadcast_to(np.asarray(f, float), (n,)) if np.ndim(f) else np.full(n, float(f))
    ph = 2 * np.pi * np.cumsum(f * (1 + det)) / SR
    x = np.zeros(n)
    for k in range(1, harm + 1):
        lim = (k * f < SR / 2.3)
        x += np.sin(k * ph) / k * lim
    return x * .55


# ——— instrumentos ———
def brass(m, dur, bright=1.):   # synth-brass: duas serras desafinadas, filtro que abre no ataque
    n = round(dur * SR)
    x = saw(m2f(m), dur, 20, -.003) + saw(m2f(m), dur, 20, .004)
    cut = 600 + 2600 * bright * np.exp(-np.arange(n) / SR * 3.5)
    y, z = np.zeros(n), 0.
    a = 1 - np.exp(-2 * np.pi * cut / SR)
    for i in range(0, n, 64):   # filtro de um polo variável por blocos
        seg = x[i:i + 64]
        out = np.empty_like(seg)
        for j, v in enumerate(seg):
            z += a[i] * (v - z)
            out[j] = z
        y[i:i + 64] = out
    return np.tanh(y * 1.6) * env(n, .03, .18)


def fm(m, dur, ratio=1., idx=2.2, bell=.6, decay=2.4):   # piano elétrico FM com transiente de sino (14:1)
    n = round(dur * SR)
    t = np.arange(n) / SR
    f = m2f(m)
    mod = idx * np.exp(-t * 3) * np.sin(2 * np.pi * f * ratio * t) + bell * np.exp(-t * 18) * np.sin(2 * np.pi * f * 14 * t)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t * decay) * env(n, .003, .08)


def pad(m, dur):   # cordas: serras desafinadas, ataque lento, passa-baixa
    x = sum(saw(m2f(m), dur, 14, d) for d in (-.006, 0, .007))
    x = sosfilt(sos(hi=1800), x)
    return x * env(len(x), .9, 1.2) * .4


def slap(m, dur=.22):   # slap bass: polegar (transiente) + corpo
    n = round(dur * SR)
    t = np.arange(n) / SR
    f = m2f(m)
    body = np.sin(2 * np.pi * f * t + 1.2 * np.exp(-t * 20) * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 7)
    thumb = sosfilt(sos(lo=900, hi=4000), noise(n)) * np.exp(-t * 90) * .5
    return np.tanh((body + thumb) * 1.5) * env(n, .002, .04)


def arp(m, dur=.12):
    n = round(dur * SR)
    t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * m2f(m) * t)) * .5 + saw(m2f(m), dur, 10) * .5
    return sosfilt(sos(hi=2600), x) * np.exp(-t * 14) * env(n, .002, .03)


def kick(g=1.):
    n = round(.6 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * (48 * t + 80 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 7) * g


def snare(g=1.):   # caixa com gated reverb: corpo + ruído + cauda cortada em 220 ms
    n = round(.32 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 22)
    nz = sosfilt(sos(lo=1200, hi=8000), noise(n)) * np.exp(-t * 9)
    tail = sosfilt(sos(lo=600, hi=6000), noise(n)) * .55 * (t < .22)
    return (body * .6 + nz + tail) * g * .6


def tom(m, g=1.):
    n = round(.7 * SR)
    t = np.arange(n) / SR
    f = m2f(m)
    return np.sin(2 * np.pi * f * t * (1 + .4 * np.exp(-t * 12))) * np.exp(-t * 5) * g


# ——— harmonia e forma ———
CH = {'Dm': (38, [62, 65, 69, 74]), 'Bb': (34, [62, 65, 70, 74]), 'Gm': (31, [62, 67, 70, 74]), 'A': (33, [61, 64, 69, 73]),
      'Ebm': (39, [63, 66, 70, 75]), 'B': (35, [63, 66, 71, 75]), 'Abm': (32, [63, 68, 71, 75]), 'Bb7': (34, [62, 65, 70, 74]),
      'Dm9': (38, [64, 65, 69, 72]), 'Bbm7': (34, [62, 65, 69, 74]), 'Gm7': (31, [62, 65, 67, 70]), 'Asus': (33, [62, 64, 69, 74])}
PROG = ['Dm', 'Bb', 'Gm', 'A']
PROG_UP = ['Ebm', 'B', 'Abm', 'Bb7']
PROG_END = ['Dm9', 'Bbm7', 'Gm7', 'Asus']


def chord(b):
    if 23 <= b <= 27:
        return PROG_UP[b % 4]
    if b >= 36:
        return PROG_END[(b - 36) % 4]
    return PROG[b % 4]


SIL = [(29.4, 30.0), (80.0, 80.6)]
in_sil = lambda t: any(a <= t < b for a, b in SIL)
for b in range(42):
    t0 = b * BAR
    root, tones = CH[chord(b)]
    sec = 'open' if b < 4 else 'threat' if b < 8 else 'decide' if b < 12 else 'fight' if b < 19 else 'contrast' if b < 23 else 'apex' if b < 28 else 'calm' if b < 32 else 'strike' if b < 36 else 'fall'
    if sec in ('open', 'threat', 'decide', 'fight', 'contrast', 'apex', 'fall'):
        for k, m in enumerate(tones[:3]):
            put(mus, pad(m - (12 if sec == 'threat' else 0), BAR + .9), t0, .16 if sec != 'fall' else .2, (-.4, 0, .4)[k])
    if sec == 'calm':
        put(mus, pad(tones[0] - 12, BAR + .9), t0, .05)
    if sec in ('threat', 'decide'):
        put(mus, saw(m2f(root - 12 if sec == 'threat' else root), BAR, 10) * env(round(BAR * SR), .4, .6), t0, .2)   # pedal grave
    if sec == 'threat' and b % 2 == 0:
        for k in range(3):
            put(mus, fm(tones[(k + b) % 4] + 12, 2.0, 3.5, 2.5, 1.2, 1.4), t0 + k * BEAT * 1.5, .12, (k - 1) * .5)
    if sec in ('open', 'fight', 'contrast', 'apex'):   # arpejo analógico
        step = BEAT / (4 if sec in ('contrast', 'apex') else 2)
        for k in range(int(BAR / step)):
            t = t0 + k * step
            put(mus, arp(tones[[0, 2, 1, 3, 2, 1][k % 6]] + 12, step * .9), t, .1 if sec == 'open' else .13, .3 * np.sin(k))
    if sec in ('decide', 'fight', 'contrast', 'apex'):   # slap bass em colcheias
        for k in range(8):
            put(mus, slap(root + (12 if k % 4 == 3 else 0)), t0 + k * BEAT / 2, .35 + (.15 if sec == 'decide' else 0) * (b - 8) / 4)
    if sec in ('fight', 'apex') or (sec == 'contrast' and b % 2 == 1):   # bateria
        for k in range(4):
            put(mus, kick(1.), t0 + k * BEAT, .55)
            if k % 2 == 1:
                put(mus, snare(1.), t0 + k * BEAT, .5)
        if b in (18, 22, 27):   # viradas de tons
            for k, m in enumerate([50, 47, 43, 40, 38, 35]):
                put(mus, tom(m), t0 + BAR - BEAT * 1.5 + k * BEAT / 4, .5, .6 - k * .24)
    if sec == 'decide' and b == 11:
        for k in range(8):
            put(mus, snare(.4 + k * .08), t0 + BEAT * 2 + k * BEAT / 4, .45)
    if sec in ('fight', 'apex'):   # brass principal: frase de duas notas longas por compasso
        mel = [tones[3] - 12, tones[2] - 12] if b % 2 == 0 else [tones[1] - 12, tones[0] - 12]
        put(mus, brass(mel[0], BEAT * 2.6, 1.), t0, .22, -.15)
        put(mus, brass(mel[1], BEAT * 1.3, .7), t0 + BEAT * 2.5, .2, .15)
    if sec == 'contrast':
        put(mus, brass(tones[0] - 12, BAR * .95, .4), t0, .2)
    if sec == 'fall':   # FM solo e cordas, sem resolver; o FM para antes do fim da pergunta (99,1 s)
        for k in range(4):
            if t0 + k * BEAT < 97.6:
                put(mus, fm(tones[[3, 2, 1, 2][k]], BEAT * 2.2, 1, 1.4, .5, 1.2), t0 + k * BEAT, .2, .2 * (k - 1.5))
# golpes de metais: título, mordida (cluster)
put(mus, brass(62, 1.6, 1.2) + brass(69, 1.6, 1.2) + brass(74, 1.6, 1.2), 6.2, .18)
for m in (61, 62, 63, 68, 69):
    put(mus, brass(m - 12, 2.6, 1.3), 82.0, .14)
# still e olho apagando: pad grave e batimento que desacelera até parar quando o olho se apaga (88,6 s)
put(mus, pad(50, 7.6), 82.6, .09)
put(mus, pad(57, 7.6), 82.6, .06, .3)
hb, gap = 83.2, .78
while hb < 88.6:
    put(mus, tom(26, 1.), hb, .55)
    put(mus, tom(26, .6), hb + .22, .32)
    hb += gap
    gap *= 1.17
# silêncios reais: música e efeitos zerados, rampas de 15 ms
def carve(buf, a, b):
    i0, i1, r = round(a * SR), round(b * SR), round(.015 * SR)
    buf[i0 - r:i0] *= np.linspace(1, 0, r)[:, None]
    buf[i0:i1] = 0


for a, b in SIL:
    carve(mus, a, b)
calm = np.ones(N)
i0, i1 = round(70 * SR), round(80 * SR)
calm[i0:i1] = .9
# depois da pergunta só resta um pad grave descendo (o solo na faixa da voz fazia o ASR "repetir" a pergunta sobre a música)
q0 = round(99.2 * SR)
calm[q0:] = 2.2   # pad grave sustentado até o fim: dá chão à vinheta sem tom na faixa da voz
mus *= calm[:, None]
mus[q0:] = sosfilt(sos(hi=260), mus[q0:], axis=0)

# ——— efeitos ———
def formant_roar(d, who, scream=False):
    n = round(d * SR)
    t = np.arange(n) / SR
    base = 70 if who == 'V' else 190
    if scream:
        base = 260
    contour = base * (1 + .35 * np.sin(np.pi * np.clip(t / d, 0, 1)) - .25 * (t / d) ** 2) * (1 + .03 * np.sin(2 * np.pi * 7 * t))
    x = saw(contour, d, 30) + noise(n) * (.35 if who == 'V' else .25)
    F = [(260, 700), (700, 1400), (1800, 3200)] if who == 'V' else [(500, 1100), (1200, 2400), (2800, 5200)]
    y = sum(sosfilt(sos(lo=a, hi=b), x) * w for (a, b), w in zip(F, (1, .7, .35)))
    if who == 'V':
        y += sosfilt(sos(hi=140), x) * .9   # peito
    return np.tanh(y * 2.4) * env(n, .12, .5)


def whoosh(d=.7, lo=200, hi=2400):
    n = round(d * SR)
    t = np.arange(n) / SR
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return sosfilt(sos(lo=lo, hi=hi), noise(n)) * e


def wing_flaps(t0, d, f, who, v, torn=False):
    k = 0
    while k / f < d:
        tt = t0 + k / f
        if who == 'V':
            put(fx, whoosh(.9 / max(f, .3) * .5, 60, 520) * (1.4 + .3 * rng.random()), tt, .5 * v, -.1)
        else:
            w = whoosh(min(.34, .7 / f), 280, 2600)
            if torn:
                w *= 1 + .8 * np.sign(np.sin(2 * np.pi * 34 * np.arange(len(w)) / SR))
            put(fx, w, tt, .26 * v, .25 * np.sin(k))
        k += 1


def fire(d, who):
    n = round(d * SR)
    t = np.arange(n) / SR
    roarf = sosfilt(sos(lo=60, hi=900 if who == 'V' else 1600), noise(n)) * (1 + .4 * sosfilt(sos(hi=8), noise(n)))
    crack = np.zeros(n)
    idx = rng.integers(0, n, int(d * 60))
    crack[idx] = rng.normal(0, 3, len(idx))
    crack = sosfilt(sos(lo=2000), crack)
    return np.tanh((roarf * 1.4 + crack * .5)) * env(n, .06, .35)


def impact(v=1.):
    n = round(1.6 * SR)
    t = np.arange(n) / SR
    sub = np.sin(2 * np.pi * (38 * t + 30 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t * 3.2)
    burst = sosfilt(sos(hi=2500), noise(n)) * np.exp(-t * 14)
    crack = sosfilt(sos(lo=1800), noise(n)) * np.exp(-t * 60)
    return np.tanh((sub * 1.2 + burst * .8 + crack * .6) * 1.4) * v


for e in EV:
    ty, t0 = e['type'], e['t']
    v = e.get('v', 1.)
    if ty == 'wings':
        wing_flaps(t0, e['d'], e['f'], e['who'], v, e.get('torn'))
    elif ty == 'roar':
        put(fx, formant_roar(e['d'], e['who'], e.get('scream')), t0, .55 * v, -.15 if e['who'] == 'V' else .15)
    elif ty == 'fire':
        put(fx, fire(e['d'], e['who']), t0, .4, .1)
    elif ty == 'impact':
        put(fx, impact(v), t0, .7)
    elif ty in ('whoosh', 'pass', 'burst'):
        put(fx, whoosh(.9 if ty != 'pass' else .55, 150, 3200), t0 - .3, .45 * v, (-.6 if ty == 'pass' else 0))
    elif ty == 'dive':
        n = round(e['d'] * SR)
        put(fx, sosfilt(sos(lo=300, hi=4000), noise(n)) * np.linspace(.1, 1, n) ** 2, t0, .35)
    elif ty in ('spiral', 'fallwind'):
        n = round(e['d'] * SR)
        tt = np.arange(n) / SR
        w = sosfilt(sos(lo=120, hi=2200), noise(n)) * env(n, .5, .8)
        pan = np.sin(2 * np.pi * (.4 if ty == 'spiral' else .1) * tt)
        put(fx, np.stack([w * (1 - pan) / 2, w * (1 + pan) / 2], 1), t0, .7 if ty == 'spiral' else .5)
    elif ty == 'rip':
        n = round(.45 * SR)
        put(fx, sosfilt(sos(lo=1500, hi=7000), noise(n)) * np.exp(-np.arange(n) / SR * 7) * (1 + np.sign(np.sin(np.arange(n) / SR * 2 * np.pi * 60))), t0, .35)
    elif ty == 'bite':
        n = round(1.2 * SR)
        tt = np.arange(n) / SR
        crunch = np.zeros(n)
        idx = rng.integers(0, round(.25 * SR), 40)
        crunch[idx] = rng.normal(0, 4, 40)
        put(fx, np.tanh(sosfilt(sos(lo=400, hi=5000), crunch) + impact(1.)[:n] * .8), t0, .7 * v)
    elif ty == 'crack':
        n = round(.3 * SR)
        put(fx, sosfilt(sos(lo=800), noise(n)) * np.exp(-np.arange(n) / SR * 40), t0, .45 * v)
    elif ty == 'claw':
        n = round(e['d'] * SR)
        tt = np.arange(n) / SR
        put(fx, sosfilt(sos(lo=1800, hi=6000), noise(n)) * (.5 + .5 * np.sin(2 * np.pi * 9 * tt) ** 2) * env(n, .02, .2), t0, .22, .3)
    elif ty == 'rumble':
        n = round(e['d'] * SR)
        put(fx, sosfilt(sos(hi=90), noise(n)) * 3 * env(n, 1.2, 1.), t0, .5 * v)
    elif ty == 'breath':
        n = round(1.6 * SR)
        lo, hi = (80, 600) if e.get('who') == 'V' else (500, 3000)
        put(fx, sosfilt(sos(lo=lo, hi=hi), noise(n)) * np.sin(np.pi * np.arange(n) / n) ** 2, t0, .3 * v)
    elif ty == 'strap':
        n = round(.35 * SR)
        tt = np.arange(n) / SR
        put(fx, sosfilt(sos(lo=300, hi=1600), noise(n)) * np.abs(np.sin(2 * np.pi * 22 * tt)) * np.exp(-tt * 6), t0, .25 * v)
    elif ty == 'ember':
        n = round(e['d'] * SR)
        cr = np.zeros(n)
        idx = rng.integers(0, n, int(e['d'] * 25))
        cr[idx] = rng.normal(0, 1, len(idx))
        put(amb, sosfilt(sos(lo=1500, hi=7000), cr) * 2 + sosfilt(sos(lo=40, hi=300), noise(n)) * .25 * env(n, .5, .8), t0, .5 * v)
    elif ty == 'thud':
        put(fx, impact(.7), t0, .45)
    elif ty == 'tape':
        n = round(e['d'] * SR)
        tt = np.arange(n) / SR
        put(fx, sosfilt(sos(lo=2000), noise(n)) * .6 * (1 + .5 * np.sin(2 * np.pi * 9 * tt)), t0, .35)   # chiado de fita, sem tom na faixa da voz
    elif ty == 'title':
        n = round(1.4 * SR)
        tt = np.arange(n) / SR
        put(fx, sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * (3 + k)) for k, f in enumerate([1568, 2349, 3136])) * .3, t0 + .9, .3)
for a, b in SIL:
    carve(fx, a, b)

# ——— ambiência por altitude ———
def bed(a, b, lo, hi, g, gust=.3):
    n = round((b - a) * SR)
    x = sosfilt(sos(lo=lo, hi=hi), noise((n, 2)), axis=0)
    mod = 1 + gust * sosfilt(sos(hi=.5), noise(n)) * 4
    put(amb, x * mod[:, None] * env(n, .25, .25)[:, None], a, g)


bed(0, 37.5, 300, 3200, .22)        # vento alto
bed(37.5, 70, 120, 1600, .26)       # sob o convés
bed(70, 105, 60, 900, .2, .15)      # fogo e fumaça
for a, b in SIL:
    i0, i1 = round(a * SR), round(b * SR)
    amb[i0:i1] *= .06

# ——— reverberação, ducking, balanço e vinheta ———
def ir(size, seed):
    n = round((1.2 + 1.8 * size) * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(seed).normal(0, 1, (n, 2)) * np.exp(-t * 3.6 / (.55 + 1.5 * size))[:, None]
    r = sosfilt(sos(hi=5200), sosfilt(sos(lo=200), r, axis=0), axis=0)
    return r / np.sqrt(np.sum(r ** 2) / 2)


def rev(x, size, seed):
    h = ir(size, seed)
    return np.stack([fftconvolve(x[:, c], h[:, c])[:N] for c in (0, 1)], 1)


mus = mus + .32 * rev(mus, .75, 1)
fx = fx + .22 * rev(fx, .6, 2)
for a, b in SIL:   # o silêncio é real também na cauda da reverberação
    carve(mus, a, b)
    carve(fx, a, b)
d, c = np.zeros(N), 1.
gtarget = np.where(mask, 10 ** (-9 / 20), 1.)
for i in range(0, N, 32):
    tau = (.15 if gtarget[i] < c else .45) * SR / 32
    c += (gtarget[i] - c) / tau
    d[i:i + 32] = c
mus *= d[:, None]
amb *= (1 - .3 * (1 - d))[:, None]
fxd = 1 - .5 * (1 - d)   # efeitos cedem ~4 dB sob a fala, impactos continuam acima


def scale(buf, target):
    v, b = rms(voice[mask]), rms(buf[mask])
    if b > 1e-12:
        buf *= v * 10 ** (target / 20) / b


scale(mus, -20.0)
scale(amb, -22.0)
fx *= fxd[:, None]
scale(fx, -15.0)


# Nivelador de macrodinâmica testado e descartado (2026-11-09): para caber no LRA=7 do master, os trechos quietos
# precisavam subir até +9 dB, e o ASR final passava a "ouvir" falas sobre a calmaria. A dinâmica original fica;
# o ganho dinâmico do master na vinheta é contido sustentando o pad grave até o fim (ver abaixo).
lev = {'usado': False, 'motivo': 'reforço da calmaria induzia alucinação do ASR; ver audio-review.md'}
env_o = eo.music_envelope(N, SR, T['outro']['t0'], T['outro']['duration'])
mus *= env_o[:, None]
amb *= env_o[:, None]
fx *= env_o[:, None]
vr = rms(voice[mask])
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)   # parâmetro oficial; o loudnorm dinâmico do master levantava a assinatura
mix = voice + mus + fx + amb
pk = float(np.max(np.abs(mix)))
if pk > .92:
    k = .92 / pk
    voice, mus, fx, amb, mix = voice * k, mus * k, fx * k, amb * k, mix * k
for name, x in [('narracao', voice), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)]:
    sf.write(P / f'audio/{name}.wav', x, SR, subtype='PCM_24')
rel = {n: round(20 * np.log10(rms(x[mask]) / max(rms(voice[mask]), 1e-12)), 2) for n, x in [('musica', mus), ('efeitos', fx), ('ambiencia', amb)]}
sil = {f'{a}-{b}': round(20 * np.log10(rms(mix[round(a * SR):round(b * SR)]) + 1e-12), 1) for a, b in SIL}
write('validation/sound-metrics.json', {'audio_sha256': {n: sha(P / f'audio/{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']},
                                        'relative_db_em_fala': rel, 'silencios_dbfs': sil, 'peak_pre_ajuste': pk, 'nivelador': lev})
print('Áudio OK; pico', round(pk, 3), rel, 'silêncios', sil)
