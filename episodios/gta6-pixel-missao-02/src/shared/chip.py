import numpy as np, zlib
from scipy.signal import butter, sosfilt
SR=48000
def rng_for(*key):
    return np.random.default_rng(zlib.crc32(repr(key).encode()))

def tt(d):
    return np.arange(max(1, int(round(d * SR)))) / SR

def lp(x, f, o=2):
    return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x, axis=0)

def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x, axis=0)

def bp(x, a, b, o=2):
    return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x, axis=0)

def mid(n):
    return 440.0 * 2 ** ((n - 69) / 12)

def seg(t, a, b):
    return min(1.0, max(0.0, (t - a) / (b - a)))

def put(buf, x, at, gain=1.0, pan=0.0):
    a = int(round(at * SR))
    if a >= buf.shape[0] or a + len(x) <= 0:
        return
    s = max(0, -a)
    e = min(buf.shape[0], a + len(x))
    l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    part = x[s:s + (e - max(a, 0))] * gain
    buf[max(a, 0):e, 0] += part * l
    buf[max(a, 0):e, 1] += part * r

def crush(x, bits=None, hold=1):
    """bit-crush: reduz resolução e (opcional) taxa de amostragem por sample-and-hold."""
    y = x.copy()
    if hold > 1:
        n = (len(y) // hold) * hold
        y[:n] = np.repeat(y[:n:hold], hold, axis=0)
    if bits:
        q = 2 ** (bits - 1)
        y = np.round(y * q) / q
    return y

def adsr(n, a=.004, dcy=.08, sus=.7, rel=.05):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4))
    e = np.where(t > a, 1 - (1 - sus) * np.minimum(1, (t - a) / max(dcy, 1e-4)), e)
    d = n / SR
    e = e * np.minimum(1, np.maximum(0, (d - t) / max(rel, 1e-4)))
    return e

def pulse(f, d, duty=.25, v=.5, a=.004, dcy=.08, sus=.7, rel=.05, vib=0.0, vr=5.5, bits=None):
    n = int(round(d * SR))
    t = np.arange(n) / SR
    fr = f * (1 + vib * np.sin(2 * np.pi * vr * t) * np.minimum(1, t / .25))
    ph = np.cumsum(fr) / SR
    y = np.where((ph % 1) < duty, 1.0, -1.0)
    y = lp(y, 7500, 1) * adsr(n, a, dcy, sus, rel) * v
    return crush(y, bits) if bits else y

def tri4(f, d, v=.5, rel=.03):
    n = int(round(d * SR))
    ph = (np.cumsum(np.full(n, f)) / SR) % 1
    y = np.round((2 * np.abs(2 * ph - 1) - 1) * 7.5) / 7.5     # triângulo de 4 bits
    return y * adsr(n, .006, .1, .85, rel) * v

def lfsr_noise(d, v=.5, rate=9000, short=False):
    n = int(round(d * SR))
    r = rng_for('lfsr', round(d, 3), rate, short)
    bits = r.integers(0, 2, int(d * rate) + 4) * 2 - 1.0
    if short:
        bits = np.tile(bits[:31], len(bits) // 31 + 1)[:len(bits)]
    return np.repeat(bits, int(np.ceil(SR / rate)))[:n] * v

def kick(v=.8):
    d = .16
    t = tt(d)
    ph = 2 * np.pi * np.cumsum(120 * np.exp(-t / .03) + 46) / SR
    return crush(np.sin(ph) * np.exp(-t / .07) * np.minimum(1, t / .002), 6) * v

def snare(v=.5):
    d = .13
    t = tt(d)
    return crush(lfsr_noise(d, 1, 14000) * np.exp(-t / .04), 5) * v + .3 * v * np.sin(2 * np.pi * 190 * t) * np.exp(-t / .03)

def hat(v=.25, open_=False):
    d = .14 if open_ else .045
    t = tt(d)
    return hp(lfsr_noise(d, 1, 24000, short=True), 5200) * np.exp(-t / (.05 if open_ else .012)) * v

def echo_snes(x, mix=.38, taps=(.18, .27, .37), fb=.4, lpf=3000):
    """Eco estilo SNES: 3 tomadas, realimentação ~0,4 e passa-baixa dentro da malha; x é N×2."""
    out = x.copy()
    for k, d in enumerate(taps):
        dl = int(d * SR)
        s = np.zeros_like(x)
        s[dl:] = x[:-dl] * (1.0 if k == 0 else .72 ** k)
        out += lp(s, lpf, 1) * mix
    # uma passagem recursiva (realimentação)
    dl = int(taps[1] * SR)
    r = np.zeros_like(x)
    r[dl:] = out[:-dl]
    out += lp(r, lpf, 1) * fb * mix
    return out

def sumx(*xs):
    n = max(len(x) for x in xs)
    out = np.zeros(n)
    for x in xs:
        out[:len(x)] += x
    return out

def blip(f, d=.05, v=.4, duty=.5, bits=6):
    return pulse(f, d, duty, v, a=.001, dcy=.02, sus=.6, rel=.01, bits=bits)

def sweep(f0, f1, d, v=.4, duty=.5, bits=6):
    n = int(round(d * SR))
    t = np.arange(n) / SR
    ph = np.cumsum(f0 * (f1 / f0) ** (t / d)) / SR
    return crush(np.where((ph % 1) < duty, 1.0, -1.0) * adsr(n, .002, .05, .7, .03) * v, bits)

def breath(d=.7, v=.5, r=None):                # a única resposta orgânica: assopro (ruído filtrado, sem crush)
    r = r or rng_for('breath')
    n = int(d * SR)
    t = np.arange(n) / SR
    x = bp(r.standard_normal(n), 500, 2800)
    env = np.minimum(1, t / .08) * np.exp(-t / .28) * (1 + .3 * np.sin(2 * np.pi * 14 * t))
    return x * env * v

def thunk(v=.5, f=180):
    t = tt(.1)
    return crush(np.sin(2 * np.pi * f * np.exp(-t / .03) * t) * np.exp(-t / .04), 7) * v

def plastic_clack(v=.5):
    t = tt(.09)
    r = rng_for('clack')
    return (hp(r.standard_normal(len(t)), 1800) * np.exp(-t / .006) * .7 + np.sin(2 * np.pi * 900 * t) * np.exp(-t / .02) * .5 + np.sin(2 * np.pi * 2300 * t) * np.exp(-t / .008) * .3) * v

def step_snd(r, v=.35, p=1.0):
    d = .07
    t = tt(d)
    return lp(r.standard_normal(len(t)), 1200 * p) * np.exp(-t / .016) * v

def fanfare(v=.45):                            # item-get: 5 notas ascendentes, eco depois
    out = np.zeros((int(1.6 * SR), 2))
    for k, nn in enumerate([69, 72, 76, 81, 84]):
        put(out, pulse(mid(nn), .11 if k < 4 else .7, .5, v, a=.002, dcy=.03, sus=.8, rel=.08), k * .085, 1.0, 0)
    return echo_snes(out, .3)[:, 0]

def glitch(d=.3, v=.4, seed=0):
    r = rng_for('glitch', seed)
    out = np.zeros(int(d * SR))
    k = 0
    while k < len(out):
        ln = int(r.integers(80, 900))
        f = r.choice([700, 1400, 2100, 3100, 420])
        t = np.arange(ln) / SR
        seg_ = np.sign(np.sin(2 * np.pi * f * t)) * r.choice([.25, .5, 1.0]) * (.2 if r.random() < .25 else 1)
        out[k:k + ln] = seg_[:len(out[k:k + ln])]
        k += ln
    return crush(out[:int(d * SR)], 4) * v

def bitdrop(i, v=.5):
    f0 = [1100, 800, 540, 330][i]
    return sweep(f0, f0 * .5, .22, v, .5, bits=[7, 5, 4, 3][i])

def heart(v=.55):
    out = np.zeros(int(.5 * SR))
    for at, g in [(0, 1.0), (.2, .7)]:
        x = crush(np.sin(2 * np.pi * np.cumsum(60 * np.exp(-tt(.14) / .05) + 38) / SR) * np.exp(-tt(.14) / .06), 7)
        out[int(at * SR):int(at * SR) + len(x)] += x * g
    return out * v

def engine(d, v=.14, speed=1.0):
    n = int(d * SR)
    t = np.arange(n) / SR
    f = 62 * (1 + .35 * np.clip(t / d, 0, 1) * speed)
    ph = np.cumsum(f * (1 + .06 * np.sign(np.sin(2 * np.pi * 14 * t)))) / SR
    return crush(np.where((ph % 1) < .3, 1.0, -1.0), 4) * v * .6 + lp(rng_for('eng').standard_normal(n), 400) * v * .4
