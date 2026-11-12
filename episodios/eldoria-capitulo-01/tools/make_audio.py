"""Som do Capítulo 1 (autoral): partitura chiptune original + foley sintetizado + ambiência + voz, a partir de timeline.json e events.json.

Paleta (STYLE pixel-rpg §7): pulso 12,5/25/50 %, triângulo de 4 bits, ruído LFSR, eco estilo 16-bit (taps 250/375 ms, realimentação 0,4,
passa-baixa no laço). Motivo da série (BIBLIA §7): Ré–Fá–Sol–Lá · Dó–Lá, deixado na dominante. Um som orgânico: a respiração de Kael (cena 6).
Silêncios reais: música zerada na hesitação (56,6–59,6 s) e todos os stems zerados em 80,0–80,6 s (inclusive caudas de eco).
Níveis calibrados por RMS nas janelas de fala (t0–speech_end): música −20 dB, efeitos −17 dB, ambiência −23 dB em relação à voz.
"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter, sosfilt

from common import *

sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo

TL = read('timeline.json'); EVS = read('events.json')['ev']
DUR = TL['duration']; N = int(round(DUR * SR)); T0_OUTRO = TL['outro']['t0']
rng = np.random.default_rng(20261110)
BEAT = .5

def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(round(d * SR))) / SR
def stereo(x, pan=0.):
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l * 1.414, x * r * 1.414], 1)
def put(buf, x, t, g=1., pan=0.):
    if x.ndim == 1: x = stereo(x, pan)
    a = int(round(t * SR)); b = min(len(buf), a + len(x))
    if a < 0 or a >= len(buf): return
    buf[a:b] += x[:b - a] * g
def mixs(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
def lp(x, fc, order=2):
    sos = butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low', output='sos'); return sosfilt(sos, x, axis=0)
def hp(x, fc, order=2):
    sos = butter(order, fc / (SR / 2), 'high', output='sos'); return sosfilt(sos, x, axis=0)
def bp(x, lo, hi):
    sos = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'); return sosfilt(sos, x, axis=0)
def crush(x, bits=8, rate=22050):
    hold = max(1, int(SR / rate)); y = np.repeat(x[::hold], hold)[:len(x)]; q = 2 ** (bits - 1); return np.round(y * q) / q
def env_steps(n, a=.005, d=.08, s=.6, r=.08, dur=None):
    """Envelope ADSR em degraus de volume de 4 bits (16 níveis)."""
    L = n / SR; dur = dur or L; t = np.arange(n) / SR
    e = np.where(t < a, t / a, np.where(t < a + d, 1 - (1 - s) * (t - a) / d, s))
    rel = np.clip((t - (dur - r)) / r, 0, 1); e = e * (1 - rel)
    return np.round(np.clip(e, 0, 1) * 15) / 15

# —— vozes do chip ——
def pulse(f, d, duty=.5, vol=1., vib=0., r=.06, s=.65):
    t = tt(d); ph = np.cumsum(np.full(len(t), f) * (1 + vib * np.sin(2 * np.pi * 5.5 * t) * (t > .15))) / SR
    x = np.where((ph % 1) < duty, 1., -1.) - (2 * duty - 1); return x * env_steps(len(t), s=s, r=r) * vol
def tri(f, d, vol=1., r=.05, s=.9, drop=0.):
    t = tt(d); fr = f * (1 - drop * np.clip(t / .08, 0, 1)); ph = np.cumsum(fr) / SR
    x = 4 * np.abs((ph % 1) - .5) - 1; x = np.round(x * 7.5) / 7.5; return x * env_steps(len(t), s=s, r=r) * vol
_lfsr = None
def noise(d, rate=12000, vol=1., decay=.08, short=False):
    n = int(round(d * SR)); hold = max(1, int(SR / rate)); m = n // hold + 2
    v = rng.integers(0, 2, m) * 2 - 1.
    if short: v = np.tile(v[:93], m // 93 + 1)[:m]   # modo curto do LFSR (metálico)
    x = np.repeat(v, hold)[:n]; t = np.arange(n) / SR; return x * np.exp(-t / decay) * vol
def kick(vol=1.): return tri(110, .16, vol, r=.05, drop=.7)
def snare(vol=1.): return noise(.14, 9000, vol, .05)
def hat(vol=1.): return noise(.04, 20000, vol * .5, .012, short=True)

def echo(x, taps=((.25, .32), (.375, .22)), fb=.4, fc=3000):
    y = x.copy()
    for dsec, g in taps:
        d = int(dsec * SR); z = np.zeros_like(x)
        z[d:] = x[:-d] * g; y += z
    d = int(.5 * SR)
    for k in range(1, len(y) // d + 1):
        a, b = k * d, min(len(y), (k + 1) * d)
        if b <= a: break
        y[a:b] += lp(y[a - d:a - d + (b - a)], fc, 1) * fb * .5
    return y

# ============ PARTITURA ============
mus = np.zeros((N, 2)); mus_dry = np.zeros((N, 2))
def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    if inst == 'tri': x = tri(f, d, vol, **k)
    elif inst == 'p12': x = pulse(f, d, .125, vol, **k)
    elif inst == 'p25': x = pulse(f, d, .25, vol, **k)
    else: x = pulse(f, d, .5, vol, **k)
    put(buf, x, t, 1., pan)
D4, E4, F4, G4, A4, B4, C5, D5, E5, F5, G5, A5 = 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81
# A — motivo da Chama em triângulo solo (interrompido quando a chama apaga em 5,95 s)
for t0, m, d in [(.5, D4, .9), (1.5, F4, .9), (2.5, G4, .9), (3.5, A4, .9), (4.5, C5, .45), (5.0, A4, .45), (5.5, D4, .4)]:
    note(mus, t0, m, d, 'tri', .55)
for k in range(11): note(mus, 6.6 + k * .5, 38 if k % 4 < 2 else 45, .5, 'tri', .14, r=.2, s=.7)   # pedal grave sob o título
# B/C — tema da vila (12–32): i–VII–IV–i em ré dórico; camadas saem nos degraus do eclipse (25, 26,5, 28)
CH = [(50, [62, 65, 69]), (48, [60, 64, 67]), (43, [59, 62, 67]), (50, [62, 65, 69])]
MEL = [[A4, None, D5, C5, A4, G4, F4, G4], [E4, G4, C5, None, B4, A4, G4, None], [B4, D5, G5, F5, D5, C5, B4, G4], [A4, F4, D4, E4, F4, None, D4, None]]
for bar in range(10):
    t0 = 12 + bar * 2; root, ch = CH[bar % 4]
    if t0 >= 32: break
    if t0 < 28:
        for b in range(4): note(mus, t0 + b * BEAT, root - 12 if b % 2 == 0 else root - 5, .45, 'tri', .5)
    if t0 < 26.5:
        for i in range(8): note(mus, t0 + i * .25, ch[i % 3], .22, 'p50', .07, pan=-.3)
    if t0 < 25:
        for i, m in enumerate(MEL[bar % 4]):
            if m: note(mus, t0 + i * .25, m, .24, 'p25', .13, pan=.25)
for t0 in np.arange(28, 32, 1.): note(mus, t0, 38, 1., 'p50', .05, r=.3); note(mus, t0, 45, 1., 'p50', .03, r=.3)
# D — ostinato das fendas (32–42)
for i, t0 in enumerate(np.arange(32, 41.5, .25)):
    note(mus, t0, [50, 50, 45, 50][i % 4], .2, 'p12', .09, pan=-.2)
    put(mus, hat(.05), t0, 1., .3)
    if i % 8 == 0: note(mus, t0, 38, 2., 'tri', .35, r=.3)
# E — tema de batalha (42–56,6): Dm · Si♭ · Dó · Lá
BCH = [[62, 65, 69, 74], [58, 62, 65, 70], [60, 64, 67, 72], [57, 61, 64, 69]]
BLEAD = [[D5, None, A4, None, D5, E5, F5, E5], [D5, None, F5, None, D5, C5, A4, None], [C5, None, G4, None, C5, D5, E5, G5], [E5, None, C5, None, A4, None, None, None]]
def battle(buf, t0, t1, vol=1.):
    for bar in range(int(np.ceil((t1 - t0) / 2))):
        b0 = t0 + bar * 2; ch = BCH[bar % 4]
        for i in range(16):
            tt0 = b0 + i * .125
            if tt0 >= t1: break
            note(buf, tt0, ch[i % 4], .11, 'p12', .07 * vol, pan=-.35)
            if i % 4 == 0: put(buf, kick(.5 * vol), tt0)
            if i % 8 == 4: put(buf, snare(.25 * vol), tt0)
            if i % 2 == 0: put(buf, hat(.06 * vol), tt0, 1., .4)
            if i % 2 == 0: note(buf, tt0, ch[0] - 24 + (12 if i % 4 == 2 else 0), .12, 'tri', .4 * vol)
        for i, m in enumerate(BLEAD[bar % 4]):
            if m and b0 + i * .25 < t1: note(buf, b0 + i * .25, m, .23, 'p50', .1 * vol, pan=.2, vib=.006)
battle(mus, 42, 56.6)
bat2 = np.zeros((N, 2)); battle(bat2, 59.6, 62.0, .7); mus += lp(bat2, 1200)   # volta abafada depois do golpe
# G — colina (62–70): só baixo em triângulo
for k, t0 in enumerate(np.arange(62, 70, 1.)): note(mus, t0, [38, 38, 41, 36][k % 4], .95, 'tri', .38, r=.3, s=.7)
# H — ruínas (70–80): pedal baixo; o motivo volta em duas notas sem resolver
for t0 in np.arange(70, 79.5, 2.): note(mus, t0, 38, 2., 'tri', .18, r=.5, s=.6)
note(mus, 75.8, D4, .9, 'tri', .5); note(mus, 76.8, F4, 1.4, 'tri', .5, r=.6)
# J — despertar (80,6–90): banda completa em mi dórico (+2): Em · D · A · Em
JCH = [[64, 67, 71, 76], [62, 66, 69, 74], [57, 61, 64, 69], [64, 67, 71, 76]]
put(mus, noise(1.2, 16000, .25, .5), 80.6); put(mus, kick(.7), 80.6)
for bar in range(5):
    b0 = 80.6 + bar * 2 - (.6 if bar else 0); ch = JCH[bar % 4]
    if bar == 0: b0 = 80.6
    for i in range(16):
        t0 = b0 + i * .125
        if t0 >= 90: break
        note(mus, t0, ch[i % 4], .11, 'p25', .06, pan=-.3)
        if i % 4 == 0: put(mus, kick(.45), t0)
        if i % 8 == 4: put(mus, snare(.22), t0)
        if i % 2 == 0: note(mus, t0, ch[0] - 24, .12, 'tri', .38)
MJ = [(81.3, E4, .9), (82.3, G4, .9), (83.3, A4, .9), (84.3, B4, .9), (85.3, D5, .45), (85.8, B4, 1.2), (87.3, E5, .9), (88.3, D5, .45), (88.8, B4, 1.1)]
for t0, m, d in MJ: note(mus, t0, m, d, 'p50', .14, pan=.15, vib=.008); note(mus, t0, m + 12, d, 'p12', .04, pan=-.15)
# K — o nome (90–102): ré dórico de novo, motivo lento sob as duas falas de Ignira, terminando na dominante (Lá); depois só pad grave
for t0, m, d in [(90.0, D4, .9), (91.0, F4, .9), (92.0, G4, .9), (93.5, A4, 1.4)]: note(mus, t0, m, d, 'tri', .45)
pad = np.zeros((N, 2))
for m in (38, 45, 50): put(pad, tri(mtof(m), 6.9, .3, r=1.5, s=1.), 95.1)
mus += lp(pad, 260, 4)
mus = echo(mus)
# silêncios: hesitação (música zero, sem cauda) e o vazio antes do coração (tudo zero)
def window_mask(spans, fade=.01):
    m = np.ones(N)
    for a, b in spans:
        ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
        m[ia:ib] = 0; m[max(0, ia - f):ia] *= np.linspace(1, 0, ia - max(0, ia - f)); m[ib:ib + f] *= np.linspace(0, 1, len(m[ib:ib + f]))
    return m[:, None]
mus *= window_mask([(56.6, 59.6), (80.0, 80.6)])
mus[int(76.8 * SR):int(80.0 * SR)] *= np.linspace(1, .15, int(80.0 * SR) - int(76.8 * SR))[:, None]

# ============ FOLEY E AMBIÊNCIA ============
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
def metal(f0=1200, d=.35, vol=1.):
    t = tt(d); x = sum(np.sin(2 * np.pi * f0 * k * t) * np.exp(-t / (d * .3 / k ** .5)) / k for k in (1, 2.76, 4.07, 5.4))
    return crush(x * vol + noise(d, 16000, .3 * vol, .01), 8, 22050)
def blip(f, d=.04, vol=.5, duty=.5): return crush(pulse(f, d, duty, vol, r=.01, s=1.), 6, 16000)
def sweep(f0, f1, d, vol=.4, duty=.5):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = np.cumsum(f) / SR; x = np.where(ph % 1 < duty, 1., -1.); return crush(x * vol * (1 - t / d) ** .5, 6, 16000)
def thump(vol=1., f=48):
    t = tt(.3); ph = np.cumsum(f * (1 + 2 * np.exp(-t / .03))) / SR; return np.sin(2 * np.pi * ph) * np.exp(-t / .09) * vol
def whoosh(d, vol=.5, f0=400, f1=2500):
    x = noise(d, 48000, 1., 1e9)[:int(d * SR)]; out = np.zeros_like(x); seg = int(.02 * SR)
    for i in range(0, len(x), seg):
        q = i / len(x); fc = f0 * (f1 / f0) ** q; out[i:i + seg] = lp(x[max(0, i - seg):i + seg], fc, 2)[-len(out[i:i + seg]):]
    t = np.arange(len(x)) / SR; return out * np.sin(np.pi * np.clip(t / d, 0, 1)) * vol
def heart(vol=1.): x = np.zeros(int(.5 * SR)); y = thump(vol, 52); x[:len(y)] += y; y2 = thump(vol * .7, 44); a = int(.16 * SR); x[a:a + len(y2)] += y2[:len(x) - a]; return x
def bed(d, lo, hi, vol, mod=.3, rate=.2, seed=0):
    n = int(d * SR); x = bp(rng.standard_normal(n), lo, hi); t = np.arange(n) / SR
    return x * vol * (1 - mod + mod * np.sin(2 * np.pi * rate * t + seed)) * np.clip(t / .3, 0, 1) * np.clip((d - t) / .3, 0, 1)

for e in EVS:
    ty, t0, d, v = e['type'], e['t'], e.get('d', 0), e.get('v', 1.)
    if ty.startswith('ese-'): continue
    if ty == 'fire':
        n = int(d * SR); x = lp(rng.standard_normal(n), 900) * .15
        for c in rng.uniform(0, d, int(d * 14)): i = int(c * SR); x[i:i + 200] += rng.uniform(-.6, .6) * np.exp(-np.arange(len(x[i:i + 200])) / 40)
        put(amb, x, t0)
    elif ty == 'falter': put(fx, noise(.15, 6000, .25, .05), t0)
    elif ty == 'blowout': put(fx, whoosh(.5, .5, 1800, 300), t0)
    elif ty == 'bitdrop': put(fx, sweep(440 / 2 ** (e['n'] - 1), 220 / 2 ** (e['n'] - 1), .22, .35, .5), t0)
    elif ty == 'shimmer':
        for i, m in enumerate([74, 77, 81, 86]): put(fx, crush(tri(mtof(m), .12, .3 * v), 6, 22050), t0 + i * .04)
    elif ty == 'wind': put(amb, bed(d, 200, 900, .25 * v, .5, .13), t0)
    elif ty == 'river': put(amb, bed(d, 400, 2500, .18 * v, .2, .7, 1), t0, 1., .3)
    elif ty == 'bellows':
        for k in np.arange(0, d, .5): put(fx, lp(noise(.2, 30000, .25, .08), 700), t0 + k, 1., .4)
    elif ty == 'hammer': put(fx, metal(1250, .4, .9), t0, 1., -.1)
    elif ty == 'crickets':
        for c, stop in enumerate([25, 26.5, 28, 29.5]):
            f = 4200 + c * 350
            for k in np.arange(t0 + c * .13, stop, .45): put(amb, np.sin(2 * np.pi * f * tt(.06)) * (np.sin(2 * np.pi * 30 * tt(.06)) > 0) * .07, k, 1., [-.6, .5, -.2, .7][c])
    elif ty == 'hum': x = lp(pulse(55, d, .5, .25, r=.5, s=1.), 300) * np.clip(tt(d) / d * 1.4, 0, 1); put(fx, x, t0)
    elif ty == 'drip':
        for k in np.arange(0, d, .2): put(fx, sweep(1600, 500, .18, .12), t0 + k, 1., rng.uniform(-.5, .5))
    elif ty == 'bell':
        for k in np.arange(0, d, .6):
            tb = tt(1.2); x = sum(np.sin(2 * np.pi * 620 * r * tb) * np.exp(-tb / (.6 / r)) for r in (1, 2.4, 3.9)) * .18; put(fx, crush(x, 8, 22050), t0 + k, .9 if t0 + k < 32 else 1., .5)
    elif ty == 'rip': put(fx, mixs(whoosh(.5, .7, 300, 5000), crush(noise(.5, 8000, .3, .2), 6, 11025)), t0)
    elif ty == 'panic':
        for k in np.arange(0, d, .09): put(fx, blip(rng.uniform(500, 1200), .03, .06), t0 + k, 1., rng.uniform(-.8, .8))
        for k in np.arange(0, d, .14): put(fx, lp(noise(.05, 20000, .15, .02), 900), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'swirl': put(fx, mixs(sweep(150, 1800, 1.1, .35, .25), whoosh(1.1, .4, 300, 6000)), t0)
    elif ty == 'appear':
        for i, m in enumerate([69, 65, 62]): put(fx, blip(mtof(m), .08, .3), t0 + i * .08)
    elif ty == 'select': put(fx, blip(880, .04, .3), t0); put(fx, blip(1320, .06, .3), t0 + .05)
    elif ty == 'cursor': put(fx, blip(1100, .03, .25), t0)
    elif ty == 'hop': put(fx, crush(tri(400, .1, .3, drop=-1.), 6, 16000), t0)
    elif ty == 'clang': put(fx, mixs(metal(900, .5, 1.), whoosh(.3, .3, 2000, 600)), t0)
    elif ty == 'nodmg':
        for k in (0, .17): put(fx, blip(110, .12, .3, .25), t0 + k)
    elif ty == 'recompose': put(fx, whoosh(d, .35, 3000, 200)[::-1].copy(), t0)
    elif ty == 'lunge': put(fx, whoosh(.25, .45, 600, 3000), t0)
    elif ty == 'hurt': put(fx, crush(mixs(thump(1.2), noise(.2, 8000, .5, .05)), 6, 11025), t0)
    elif ty == 'tick':
        for k in np.arange(0, d, .05): put(fx, blip(1500, .02, .14), t0 + k)
    elif ty == 'textblip': put(fx, blip(700 if e.get('who') == 'kael' else 300, .035, .16, .25), t0)
    elif ty == 'breath':   # o único som orgânico: respiração de Kael, sem bitcrush
        x = bp(rng.standard_normal(int(.7 * SR)), 500, 2500) * np.sin(np.pi * np.linspace(0, 1, int(.7 * SR))) ** 2 * .22
        y = bp(rng.standard_normal(int(.9 * SR)), 300, 1600) * np.sin(np.pi * np.linspace(0, 1, int(.9 * SR))) ** 2 * .16
        put(fx, x, t0); put(fx, y, t0 + .8)
    elif ty == 'cloth': put(fx, lp(noise(.12, 20000, .2, .05), 2500), t0)
    elif ty == 'step': x = lp(noise(.07, 20000, .45, .02), 600) * (.6 if e.get('limp') and round(t0 * 4) % 2 else 1.); put(fx, mixs(x, np.r_[np.zeros(int(.18 * SR)), x * .3]), t0, 1., -.1)
    elif ty == 'heart':
        if e.get('single'): put(fx, heart(1.4 * v), t0)
        else:
            for k in np.arange(0, d, 60 / e.get('bpm', 60)): put(fx, heart(.6 * v), t0 + k)
    elif ty == 'jingle':
        seq = [72, 76, 79, 84] if e.get('kind') == 'ok' else [62, 65, 69, 74, 81]
        for i, m in enumerate(seq): put(fx, crush(pulse(mtof(m), .1 if i < len(seq) - 1 else .35, .25, .22), 6, 22050), t0 + i * .08)
    elif ty == 'grind':
        n = int(d * SR); x = lp(np.cumsum(rng.standard_normal(n)) * .01, 400); x = x / (np.abs(x).max() + 1e-9) * (.5 + .5 * np.sin(2 * np.pi * 9 * tt(d)))
        put(fx, crush(x * .4, 8, 11025), t0)
    elif ty == 'drips':
        for k in rng.uniform(0, d, int(d * 1.6)): put(amb, np.sin(2 * np.pi * rng.uniform(1500, 2600) * tt(.05)) * np.exp(-tt(.05) / .012) * .1, t0 + k, 1., rng.uniform(-.7, .7))
    elif ty == 'ember': put(fx, whoosh(.6, .25, 200, 1500), t0); put(fx, crush(tri(mtof(86), .5, .2, r=.3), 6, 22050), t0 + .2)
    elif ty == 'flare':
        for m in (74, 81, 86): put(fx, crush(pulse(mtof(m), .8, .25, .16, r=.5), 6, 22050), t0)
        put(fx, mixs(thump(1.2, 40), noise(.6, 20000, .3, .15)), t0)
    elif ty == 'flood':
        for i, k in enumerate(np.arange(0, d, .1)): put(fx, crush(tri(mtof([74, 78, 81, 86][i % 4] + 2), .1, .12), 6, 22050), t0 + k, 1., np.sin(i))
    elif ty == 'dissolve':
        for i, m in enumerate([93, 89, 86]): put(fx, blip(mtof(m), .04, .12, .125), t0 + i * .04)
    elif ty == 'window': put(fx, whoosh(.25, .2, 800, 3000), t0)
    elif ty == 'emberhum': put(amb, mixs(lp(pulse(73.4, d, .5, .02, r=1., s=1.), 400), bed(d, 800, 3000, .012, .6, 3)), t0)
    elif ty == 'mosaic':
        for i in range(6): put(fx, blip(1200 - i * 120, .03, .12), t0 + i * .05)

# ============ VOZ ============
vox, sr = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
require(sr == SR and len(vox) >= N, 'narracao-raw inválida'); vox = hp(vox[:N], 80)
CUES = sorted(TL['cues'], key=lambda c: c['t0'])
for k, ign in enumerate(CUES):   # eco nas falas da espada (profecia e nome); a cauda não invade a fala seguinte, de ninguém
    if ign['speaker'] != 'ignira': continue
    a = int((ign['t0'] - .1) * SR); b = int(min(ign['speech_end'] + 1.2, CUES[k + 1]['t0'] - .25 if k + 1 < len(CUES) else 1e9) * SR)
    seg = vox[a:b].copy(); wet = np.zeros_like(seg)
    for dsec, g in ((.18, .32), (.31, .22), (.46, .14)): dd = int(dsec * SR); wet[dd:] += lp(seg[:-dd], 2500) * g
    vox[a:b] = seg + wet

# ============ CALIBRAGEM, DUCKING, VINHETA, MIX ============
spans = [(c['t0'], c['speech_end']) for c in TL['cues']]
idx = np.zeros(N, bool)
for s0, s1 in spans: idx[int(s0 * SR):int(s1 * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x[idx] ** 2)) + 1e-12)
vox *= 10 ** (-19 / 20) / rms(vox)   # voz a −19 dBFS RMS nas falas
vr = rms(vox)
vm = np.abs(vox).mean(1); win = int(.02 * SR); vrms = np.sqrt(np.convolve(vm ** 2, np.ones(win) / win, 'same'))
act = np.clip((20 * np.log10(vrms + 1e-9) + 50) / 14, 0, 1)
ga, gr = np.exp(-1 / (.15 * SR)), np.exp(-1 / (.4 * SR))
sm = np.zeros(N); cur = 0.
for i in range(0, N, 48):   # suavização assimétrica em blocos de 1 ms (ataque 150 ms, liberação 400 ms)
    tgt = act[i]; k = ga ** 48 if tgt > cur else gr ** 48; cur = tgt + (cur - tgt) * k; sm[i:i + 48] = cur
duck = 10 ** (-8 * sm / 20)[:, None]
mus *= duck; amb *= 10 ** (-4 * sm / 20)[:, None]
mus *= 10 ** (-20 / 20) * vr / rms(mus); amb *= 10 ** (-23 / 20) * vr / rms(amb); fx *= 10 ** (-17 / 20) * vr / rms(fx)
oenv = eo.music_envelope(N, SR, T0_OUTRO, TL['outro']['duration'])[:, None]; mus *= oenv; amb *= oenv
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask([(80.0, 80.6)])
for x in (vox, mus, fx, amb): x *= allmask
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'ré dórico (mi dórico na cena 9)', 'motif': 'D-F-G-A · C-A', 'sections': [
    [0, 6, 'motivo em triângulo, interrompido'], [12, 32, 'tema da vila; camadas saem em 25/26,5/28'], [32, 42, 'ostinato das fendas'],
    [42, 56.6, 'batalha'], [56.6, 59.6, 'silêncio da música (hesitação)'], [59.6, 62, 'batalha abafada'], [62, 70, 'baixo'],
    [70, 80, 'pedal e duas notas do motivo'], [80.0, 80.6, 'silêncio total'], [80.6, 90, 'banda completa, mi dórico'], [90, 102, 'motivo na dominante sob Ignira; pad grave']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS')
