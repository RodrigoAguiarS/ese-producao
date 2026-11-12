"""Partitura, foley e ambiência originais por síntese (numpy/scipy); voz tratada; stems e mix.

Paleta do STYLE blueprint: cravo, fagote, cordas em spiccato, harpa, celesta e caixinha de música (linhas imitativas, um motivo curto como "engrenagem");
foley de papel e metal (rolo de papel, T-square de madeira, pena técnica, rajadas de letras, compasso, hachura, borracha, cliques de peça, carimbo).
Dois quase-silêncios reais (só ruído de sala): depois de "algo invisível" (cena 3) e o push-in sem voz da cena 7.
Nenhuma amostra externa. Os eventos do foley vêm de events.json (exportados da própria página).
"""
import sys, json, zlib
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
from common import *
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo

SR = 48000
T = read('timeline.json')
EV = read('events.json')['ev']
N = round(T['duration'] * SR)
BPM = 96.0
BEAT = 60 / BPM
EIGHTH = BEAT / 2
BAR = 4 * BEAT
S = [s['t0'] for s in T['scenes']]
SYN = T['sync']
CUE = {c['id']: c for c in T['cues']}
# quase-silêncios: sem voz, música nem foley, só ruído de sala
SIL = [(CUE['s03']['speech_end'] + .12, S[3] - .30), (CUE['s07']['speech_end'] + .12, S[7] - .02)]


def rng_for(*key):
    return np.random.default_rng(zlib.crc32(repr(key).encode()))


def tt(d):
    return np.arange(int(round(d * SR))) / SR


def lp(x, f, o=2):
    return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def bp(x, a, b, o=2):
    return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)


def mid(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def put(buf, x, at, gain=1.0, pan=0.0):
    a = int(round(at * SR))
    if a >= buf.shape[0] or a + len(x) <= 0:
        return
    s = max(0, -a)
    b = min(buf.shape[0], a + len(x))
    l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    seg = x[s:s + (b - max(a, 0))] * gain
    buf[max(a, 0):b, 0] += seg * l
    buf[max(a, 0):b, 1] += seg * r


# ---------------------------------------------------------------- instrumentos
def harpsichord(f, d=.7, v=.5):
    """duas cordas (8' e 4'), harmônicos ricos, decaimento curto e o estalo do plectro"""
    t = tt(d)
    y = np.zeros_like(t)
    for h in range(1, 9):
        y += (1.0 / h ** 1.1) * np.sin(2 * np.pi * f * h * t * (1 + .0004 * h)) * np.exp(-t / (.42 / (1 + .12 * h)))
    y += .5 * np.sin(2 * np.pi * 2 * f * t * 1.002) * np.exp(-t / .3)
    y *= np.minimum(1, t / .0015) * np.minimum(1, (d - t) / .04)
    r = rng_for('hc', round(f, 1))
    click = hp(r.standard_normal(len(t)), 2500) * np.exp(-t / .004) * .18
    return lp(y + click, 8000) * v


def harp(f, d=1.4, v=.45):
    t = tt(d)
    y = sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t / (1.1 / (1 + .6 * h))) for h, a in [(1, 1), (2, .5), (3, .28), (4, .14), (5, .07)])
    y *= np.minimum(1, t / .002) * np.minimum(1, (d - t) / .12)
    return lp(y, 5000) * v


def celesta(f, d=1.6, v=.4):
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / .9) + .45 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / .35) + .2 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / .16)
    y *= np.minimum(1, t / .002) * np.minimum(1, (d - t) / .15)
    return y * v


def musicbox(f, d=1.4, v=.35):
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / .55) + .35 * np.sin(2 * np.pi * 3.0 * f * t) * np.exp(-t / .15) + .12 * np.sin(2 * np.pi * 6.1 * f * t) * np.exp(-t / .07)
    y *= np.minimum(1, t / .001) * np.minimum(1, (d - t) / .1)
    return y * v


def bassoon(f, d=1.6, v=.5):
    t = tt(d)
    vib = 1 + .006 * np.sin(2 * np.pi * 5.1 * t) * np.minimum(1, t / .5)
    y = np.zeros_like(t)
    for h in range(1, 14):
        form = 1 + 2.2 * np.exp(-((f * h - 480) / 260) ** 2) + 1.4 * np.exp(-((f * h - 1150) / 400) ** 2)
        y += form / h ** .9 * np.sin(2 * np.pi * f * h * t * vib)
    y *= np.minimum(1, t / .06) * np.minimum(1, (d - t) / .25) * (1 + .07 * np.sin(2 * np.pi * 4.7 * t))
    return lp(y, 2200) * v * .35


def spiccato(f, d=.14, v=.4):
    t = tt(d)
    y = sum((1.0 / h) * np.sin(2 * np.pi * f * h * t) for h in range(1, 10))
    r = rng_for('sp', round(f, 1), round(d, 3))
    y = y + .3 * bp(r.standard_normal(len(t)), 2000, 6000) * np.exp(-t / .02)
    y *= np.minimum(1, t / .004) * np.exp(-t / (d * .55)) * np.minimum(1, (d - t) / .02)
    return lp(y, 5500) * v * .6


def strings_pad(f, d=3.0, v=.25):
    t = tt(d)
    y = sum((1.0 / h) * (np.sin(2 * np.pi * f * h * t * (1 + dt)) ) for h in range(1, 7) for dt in (-.003, 0, .003))
    y *= np.minimum(1, t / .6) * np.minimum(1, (d - t) / .8)
    return lp(y, 3200) * v * .22


# ---------------------------------------------------------------- foley
def paper_slap(r, v=.7, d=.22):
    t = tt(d)
    return (lp(r.standard_normal(len(t)), 3500) * np.exp(-t / .03) * .8 + np.sin(2 * np.pi * (95 + 40 * np.exp(-t / .03)) * t) * np.exp(-t / .06) * .6) * v


def roll(r, d=1.2, v=.35):
    n = bp(r.standard_normal(int(d * SR)), 1500, 6500)
    t = tt(d)
    crack = (r.random(len(t)) > .9985) * r.standard_normal(len(t)) * 1.6
    return (n * (.25 + .35 * np.abs(np.sin(2 * np.pi * 11 * t))) + hp(crack, 2500)) * np.minimum(1, t / .08) * np.minimum(1, (d - t) / .25) * v


def pen(r, d=1.0, v=.3, pitch=1.0):
    t = tt(d)
    n = bp(r.standard_normal(len(t)), 2200 * pitch, 6200 * pitch)
    return n * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .08) * v * (.75 + .25 * np.sin(2 * np.pi * (14 + 6 * pitch) * t + 1))


def tap(r, v=.25, p=1.0):
    t = tt(.03)
    return (bp(r.standard_normal(len(t)), 2500 * p, 7000 * p) * np.exp(-t / .004)) * v


def label_tick(r, v=.5, p=1.0):
    t = tt(.05)
    y = hp(r.standard_normal(len(t)), 3000) * np.exp(-t / .004) * .6 + np.sin(2 * np.pi * 3600 * p * t) * np.exp(-t / .006) * .6 + np.sin(2 * np.pi * 1700 * p * t) * np.exp(-t / .012) * .4
    return y * v


def part_click(r, p=1.0, v=.45):
    t = tt(.1)
    y = hp(r.standard_normal(len(t)), 1200) * np.exp(-t / .004) * .7 + sum(a * np.sin(2 * np.pi * f * p * t) * np.exp(-t / tau) for f, a, tau in [(3900, .5, .012), (4800, .35, .008), (1300, .5, .025)])
    return y * v


def tslide(r, d=.4, v=.35):
    t = tt(d)
    n = bp(r.standard_normal(len(t)), 600, 1900) * (.6 + .4 * np.sin(2 * np.pi * 23 * t))
    return n * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .1) * v + lp(r.standard_normal(len(t)), 180) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .1) * .25 * v


def compass(r, d=1.0, v=.18):
    t = tt(d)
    f = 2600 + 700 * np.sin(2 * np.pi * 2.2 * t)
    sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * .25
    n = bp(r.standard_normal(len(t)), 2400, 5200) * .5
    return (sq + n) * np.minimum(1, t / .06) * np.minimum(1, (d - t) / .12) * v


def stamp_thump(r, v=1.0):
    t = tt(.5)
    return (np.sin(2 * np.pi * (62 + 40 * np.exp(-t / .05)) * t) * np.exp(-t / .14) * .9 + lp(r.standard_normal(len(t)), 800) * np.exp(-t / .04) * .6 + hp(r.standard_normal(len(t)), 3000) * np.exp(-t / .01) * .15) * v


def sweep(r, d=1.0, v=.25, up=True):
    t = tt(d)
    n = r.standard_normal(len(t))
    out = np.zeros_like(n)
    blk = 480
    for i in range(0, len(n), blk):
        hi = min(len(n), i + blk)
        k = i / len(n)
        f = 300 + 1700 * (k if up else 1 - k) ** 1.3
        out[i:hi] = bp(n[max(0, i - 2400):hi], f * .6, f * 1.5)[-(hi - i):]
    return out * np.sin(np.pi * t / d) ** 2 * v / (np.abs(out).max() + 1e-9)


def tear(r, d=.5, v=.4):
    t = tt(d)
    n = hp(r.standard_normal(len(t)), 1800) * (r.random(len(t)) > .6) * np.minimum(1, t / .02) * np.exp(-t / .3)
    return n * v


def phantom_swell(d=2.0, v=.2):
    t = tt(d)
    return (np.sin(2 * np.pi * 73.4 * t) + .4 * np.sin(2 * np.pi * 110 * t)) * np.sin(np.pi * t / d) ** 2 * v


def glass_stack(d=4.5, v=.3):
    t = tt(d)
    y = sum(a * np.sin(2 * np.pi * mid(m) * t) * np.exp(-t / tau) for m, a, tau in [(74, 1, 3.0), (81, .7, 2.6), (86, .5, 2.2), (90, .3, 1.8)])
    return y * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .6) * v


# ---------------------------------------------------------------- voz
v, sr = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
assert sr == SR and len(v) == N
v = np.tanh(v * 2.2) / 2.2
mask = np.zeros(N, dtype=bool)
for c in T['cues']:
    mask[round(c['t0'] * SR):round(c['speech_end'] * SR)] = True


def rms(x):
    return float(np.sqrt(np.mean(x * x) + 1e-20))


v *= .135 / rms(v[mask])
vr = rms(v[mask])
music = np.zeros((N, 2))
fx = np.zeros_like(music)
amb = np.zeros_like(music)
score = []


def in_sil(t, pad=.0):
    return any(a - pad <= t < b + pad for a, b in SIL)


def note(inst, at, m, d, vel, pan=0.0):
    if in_sil(at, .02) or at >= 61 - 1e-6:
        return
    f = mid(m)
    fn = {'hc': harpsichord, 'harp': harp, 'cel': celesta, 'box': musicbox, 'bn': bassoon, 'sp': spiccato, 'pad': strings_pad}[inst]
    put(music, fn(f, d, vel), at, 1.0, pan)
    score.append(dict(t=round(at, 4), inst=inst, midi=m, dur=round(d, 3), vel=vel, pan=pan))


# harmonia: Dm – Bb – Gm – A (dois compassos cada = 5 s), motivo de engrenagem em colcheias (invenção a duas vozes)
MOT = [62, 65, 69, 65, 64, 67, 70, 67]       # Ré dórico, quatro notas por compasso de 4/4 em colcheias duplas
CH = [dict(root=38, tri=[62, 65, 69]), dict(root=34, tri=[58, 62, 65]), dict(root=43, tri=[58, 62, 67]), dict(root=33, tri=[61, 64, 69])]


def chord_at(t):
    return CH[int(t // (2 * BAR)) % 4]


def motive(inst, t0, t1, vel, octave=0, delay=0.0, pan=0.0, step=EIGHTH, d=None):
    t = t0 + delay
    k = 0
    while t < t1 - 1e-6:
        note(inst, t, MOT[k % 8] + octave, d or step * 1.4, vel, pan)
        t += step
        k += 1


def tr(a, b):          # tempo relativo da cena
    return S[a] + b


# CENA 1: cravo sozinho na primeira batida; segunda voz entra em cânone; para no carimbo e o fagote responde
motive('hc', 0.0, SYN['aspirador'] + .2, .30, 0, 0, -.2)
motive('hc', 3.75, SYN['aspirador'] + .2, .22, -12, 0, .25)
note('bn', SYN['aspirador'] + .85, 38, 2.2, .45, 0)
# CENA 2: cânone cravo + celesta à distância de um tempo; fagote pedal na figura B; a harpa marca cada parâmetro
motive('hc', S[1] + .25, S[2] - .6, .26, 0, 0, -.25)
motive('cel', S[1] + 1.2, S[2] - 1.2, .22, 12, BEAT, .3)
for k, m in enumerate([38, 38, 41, 38]):
    note('bn', S[1] + 4.4 + k * BAR, m, BAR * .98, .42, 0)
for tt_, m in zip([SYN['massa'], SYN['velocidade'], SYN['trajetoria'], SYN['distancia']], [74, 77, 81, 86]):
    note('harp', tt_, m, 1.6, .5, .1)
# CENA 3: fagote lento, cordas esparsas; a música rareia (ritardando escrito) e some antes do quase-silêncio
for k, tm in enumerate([S[2] + .45, S[2] + 2.0, S[2] + 4.1]):
    note('bn', tm, [43, 41, 38][k], [1.8, 2.3, 2.6][k], .4, 0)
for tm in np.arange(S[2] + .6, S[2] + 3.4, BEAT):
    note('sp', tm, 74 + int((tm - S[2]) % 3) * 2, .12, .22, .25)
for k, tm in enumerate([S[2] + 3.9, S[2] + 4.7]):
    note('harp', tm, [81, 76][k], 1.3, .3, -.2)
# CENA 4 (com J-cut: as cordas entram 0,3 s antes do corte): spiccato em colcheias, harpa em arpejos, mais densidade até "Terra"
for tm in np.arange(S[3] - .30, S[4] - .5, EIGHTH):
    prog = (tm - S[3]) / (S[4] - S[3])
    k = int(round((tm - S[3]) / EIGHTH)) % 8
    if k % 2 == 0 or prog > .45:
        note('sp', tm, MOT[k] + 12, .11, .26 + .12 * prog, -.3 + .6 * (k % 2))
for tm in np.arange(S[3] + .6, S[4] - .5, BEAT):
    note('harp', tm, chord_at(tm)['tri'][int((tm - S[3]) / BEAT) % 3] + 12, 1.1, .28, .2)
for k in range(3):
    note('bn', S[3] + .2 + k * BAR * .5, [38, 41, 38][k], BAR * .5, .4, 0)
# CENA 5: uma figura inquisitiva sozinha (celesta), depois as cordas se empilham até o periélio; a caixa de som não resolve
for k, m in enumerate([74, 81, 79, 86]):
    note('cel', S[4] + .1 + k * BEAT * 1.25, m, 1.6, .34, -.2 + .15 * k)
for tm in np.arange(SYN['equilibrio'] - .1, S[5] - .4, EIGHTH):
    k = int(round((tm - SYN['equilibrio']) / EIGHTH))
    note('sp', tm, 62 + [0, 1, 3, 6, 7, 10][k % 6] + (12 if k % 2 else 0), .12, .22 + .02 * min(k, 8), -.4 + .8 * (k % 2))
note('bn', SYN['equilibrio'] + .2, 36, 2.8, .45, 0)
note('hc', S[5] - 1.0, 62, 1.0, .4, 0)
note('hc', S[5] - 1.0, 63, 1.0, .35, .1)              # segunda menor: tensão
# CENA 6: fagote sustentado (maré) e cordas longas; depois a caixinha de música com ritardando
note('bn', S[5] + .3, 33, 3.6, .5, 0)
note('pad', S[5] + 1.8, 57, 4.0, .30, -.2)
note('pad', S[5] + 1.8, 64, 4.0, .26, .2)
for k, (dt, m, d) in enumerate([(5.4, 69, 1.0), (6.1, 66, 1.2), (7.0, 62, 1.5), (8.2, 69, 1.9), (9.6, 62, 2.2)]):
    note('box', S[5] + dt, m, d, .4, .2)
note('bn', S[5] + 5.6, 38, 3.4, .42, 0)
# CENA 7: caixinha de música sozinha sob a voz; some; quase-silêncio verdadeiro até o corte
for k, (dt, m) in enumerate([(.4, 74), (1.0, 69), (1.7, 66), (2.6, 62)]):
    note('box', S[6] + dt, m, 1.6, .34, -.2 + .2 * k)
note('pad', S[6] + .6, 50, 3.6, .22, 0)
# CENA 8: acorde suspenso (L-cut do anel), cravo em aumentação (o motivo à metade da velocidade)
note('cel', S[7] + .05, 74, 4.8, .36, -.3); note('cel', S[7] + .08, 81, 4.8, .32, 0); note('cel', S[7] + .11, 86, 4.8, .28, .3)
note('pad', S[7] + .1, 50, 6.0, .26, 0); note('pad', S[7] + .1, 57, 6.0, .22, .2)
motive('hc', S[7] + 2.0, 60.4, .24, 0, 0, -.1, step=BEAT, d=BEAT * 1.9)

# ---------------------------------------------------------------- foley dos eventos da página
dur_fx = {}
for e in EV:
    t, ty = e['t'], e['type']
    r = rng_for(ty, round(t, 3))
    if ty.startswith('ese-'):
        continue
    if ty in ('cut',):
        put(fx, paper_slap(r, .45, .22), t, 1.0, 0)
    elif ty == 'roll':
        put(fx, roll(r, e.get('dur', 1.2), .45), t, 1.0, .1)
    elif ty == 'pen':
        put(fx, pen(r, e['dur'], .34, e.get('pitch', 1.0)), t, 1.0, float((r.random() - .5) * .3))
    elif ty == 'letters':
        n = e['n']
        for k in range(n):
            put(fx, tap(r, .26 + .1 * r.random(), .9 + .3 * r.random()), t + k * .032, 1.0, float((r.random() - .5) * .4))
    elif ty == 'compass':
        put(fx, compass(r, e['dur'], .3), t, 1.0, .2)
    elif ty == 'hatch':
        d = e['dur']
        for k in range(max(2, int(d * 30))):
            put(fx, pen(r, .05 + .03 * r.random(), .3, 1.1 + .2 * r.random()), t + k * d / max(2, int(d * 30)), 1.0, float((r.random() - .5) * .3))
    elif ty == 'stamp':
        put(fx, stamp_thump(r, 1.0), t, 1.0, 0)
    elif ty == 'slap':
        put(fx, paper_slap(r, .9 * e.get('gain', 1), .3), t, 1.0, 0)
    elif ty == 'tick':
        put(fx, label_tick(r, .6, .9 + .2 * r.random()), t, 1.0, float((r.random() - .5) * .6))
    elif ty == 'click':
        put(fx, part_click(r, e.get('p', 1.0), .55), t, 1.0, float((r.random() - .5) * .8))
    elif ty == 'tslide':
        put(fx, tslide(r, e['dur'], .45), t, 1.0, .15)
    elif ty == 'sweep':
        put(fx, sweep(r, e['dur'], .35, up=True), t, 1.0, 0)
    elif ty == 'tideSlide':
        put(fx, sweep(r, e['dur'], .35, up=False), t, 1.0, 0)
    elif ty == 'tear':
        put(fx, tear(r, .5, .5), t, 1.0, 0)
    elif ty == 'phantom':
        put(fx, phantom_swell(2.0, .35), t - .2, 1.0, 0)
    elif ty == 'ring':
        put(fx, glass_stack(4.5, .16), S[7] + .03, 1.0, 0)       # o anel acende em silêncio; o brilho soa no corte (L-cut sob a pergunta)
    elif ty == 'lights':
        put(fx, label_tick(r, .8, .6), t, 1.0, 0)
        tx = tt(2.4)
        put(fx, np.sin(2 * np.pi * 120 * tx) * np.exp(-tx / .9) * .22 * (1 - np.exp(-tx / .05)), t + .02, 1.0, 0)
# cliques de peça por planeta, tique de escapamento ao final dos planetas já vêm de 'click'

# ---------------------------------------------------------------- ambiência: ruído de sala + um fio de fibra de papel
r = rng_for('amb')
base = lp(r.standard_normal(N), 380, 2) + .2 * bp(r.standard_normal(N), 1500, 5000, 2) * (1 + .5 * np.sin(2 * np.pi * np.arange(N) / SR / 9.0))
for ch in range(2):
    amb[:, ch] = base * (1 if ch == 0 else .96)
amb *= .012 / rms(amb[mask])


# ---------------------------------------------------------------- quase-silêncios: só ruído de sala
def gate(buf, a, b, fade=.06):
    i0, i1 = int(a * SR), int(b * SR)
    f = int(fade * SR)
    g = np.ones(N)
    g[i0:i1] = 0
    g[max(0, i0 - f):i0] = np.linspace(1, 0, i0 - max(0, i0 - f))
    g[i1:min(N, i1 + f)] = np.linspace(0, 1, min(N, i1 + f) - i1)
    buf *= g[:, None]


for a, b in SIL:
    gate(music, a, b)
    gate(fx, a, b)

# ---------------------------------------------------------------- ducking e níveis relativos à voz nas janelas de fala (RMS)
duck = np.ones(N)
for c in T['cues']:
    i0, i1 = round(c['t0'] * SR), round(c['speech_end'] * SR)
    a, rel = int(.16 * SR), int(.4 * SR)
    duck[max(0, i0 - a):i0] = np.minimum(duck[max(0, i0 - a):i0], np.linspace(1, 10 ** (-3 / 20), i0 - max(0, i0 - a)))
    duck[i0:i1] = np.minimum(duck[i0:i1], 10 ** (-3 / 20))
    duck[i1:i1 + rel] = np.minimum(duck[i1:i1 + rel], np.linspace(10 ** (-3 / 20), 1, min(rel, N - i1)))
music *= duck[:, None]
fx *= duck[:, None] ** .5
env = eo.music_envelope(N, SR, T['outro']['t0'], T['outro']['duration'])
music *= env[:, None]
amb *= env[:, None]


def scale_to(buf, target_db):
    cur = rms(buf[mask])
    if cur > 0:
        buf *= (vr * 10 ** (target_db / 20)) / cur


scale_to(music, -20.5)
scale_to(fx, -15.5)
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr)
fx[:] = .5 * np.tanh(fx / .5)           # limitador suave: só os transientes do carimbo/baque são comprimidos
for name, buf, ceil in [('musica', music, .55), ('efeitos', fx, .7)]:
    pk = float(np.abs(buf).max())
    if pk > ceil:
        buf *= ceil / pk
mix = v + music + fx + amb
pk = float(np.abs(mix).max())
if pk > .86:
    raise ValueError(f'Pico da mix {pk:.3f}; rever níveis sem alterar a narração.')
for name, buf in [('narracao', v), ('musica', music), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)]:
    sf.write(P / 'audio' / f'{name}.wav', buf, SR, subtype='PCM_24')


def db(x):
    return 20 * np.log10(max(x, 1e-12))


def win(buf, a, b):
    return buf[int(a * SR):int(b * SR)]


metrics = dict(
    method='RMS nas janelas t0..speech_end de cada fala, relativo à voz', voice_rms_dbfs=db(vr),
    stems_during_speech_db={n: db(rms(b[mask]) / vr) for n, b in [('music', music), ('effects', fx), ('ambience', amb)]},
    silences=[{'t0': a, 't1': b, 'music_peak': float(np.abs(win(music, a, b)).max()), 'fx_peak': float(np.abs(win(fx, a, b)).max()), 'voice_peak': float(np.abs(win(v, a, b)).max()),
               'ambience_rms_dbfs': db(rms(win(amb, a, b))), 'mix_rms_dbfs': db(rms(win(mix, a, b)))} for a, b in SIL],
    j_cut={'applied': True, 'description': 'as cordas da cena 4 começam 0,30 s antes do corte (fim do quase-silêncio 1)', 'strings_enter_t': S[3] - .30, 'scene4_t0': S[3]},
    l_cut={'applied': True, 'description': 'o brilho do anel (acorde de vidro) é disparado no corte da cena 8 e continua sob a pergunta; o anel acende em silêncio', 'ring_visual_t': [e['t'] for e in EV if e['type'] == 'ring'], 'glass_t': S[7] + .03},
    first_sound_after_silence=[{'silence_end': SIL[0][1], 'what': 'cordas spiccato (J-cut) e o corte para a passagem intermediária'}, {'silence_end': SIL[1][1], 'what': 'acorde de vidro do anel (L-cut) e depois a pergunta falada'}],
    score_events=len(score), foley_events=len(EV), voice_peak=float(np.abs(v).max()), mix_peak=float(np.abs(mix).max()), music_peak=float(np.abs(music).max()), effects_peak=float(np.abs(fx).max()),
    outro_events=[e for e in EV if e['type'].startswith('ese-')],
    audio_sha256={n: sha(P / 'audio' / f'{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']})
write('validation/sound-metrics.json', metrics)
write('audio/score-events.json', score)
print('Áudio ok. Níveis rel. à voz (dB):', {k: round(x, 1) for k, x in metrics['stems_during_speech_db'].items()}, '; pico mix', round(pk, 3), '; notas', len(score), '; silêncios', [(round(a, 2), round(b, 2)) for a, b in SIL])
