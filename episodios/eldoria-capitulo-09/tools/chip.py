"""Primitivas de síntese da série (infraestrutura autoral criada no Capítulo 2, reutilizada nos Capítulos 3 e 4; a partitura de cada capítulo é própria): vozes de chip (pulso 12,5/25/50 %, triângulo de 4 bits,
ruído LFSR, sino de tabela de onda), envelopes em degraus de 4 bits, eco estilo 16-bit, filtros, bitcrush e foley sintetizado."""
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
rng = np.random.default_rng(20261204)


def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(round(d * SR))) / SR


def stereo(x, pan=0.):
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    return np.stack([x * l * 1.414, x * r * 1.414], 1)


def put(buf, x, t, g=1., pan=0.):
    if x.ndim == 1: x = stereo(x, pan)
    a = int(round(t * SR))
    if a >= len(buf): return
    if a < 0: x = x[-a:]; a = 0
    b = min(len(buf), a + len(x)); buf[a:b] += x[:b - a] * g


def mixs(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o


def lp(x, fc, order=2): return sosfilt(butter(order, min(fc, SR / 2 - 100) / (SR / 2), 'low', output='sos'), x, axis=0)
def hp(x, fc, order=2): return sosfilt(butter(order, fc / (SR / 2), 'high', output='sos'), x, axis=0)
def bp(x, lo, hi): return sosfilt(butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), x, axis=0)


def crush(x, bits=8, rate=22050):
    hold = max(1, int(SR / rate)); y = np.repeat(x[::hold], hold)[:len(x)]; q = 2 ** (bits - 1); return np.round(y * q) / q


def env_steps(n, a=.005, d=.08, s=.6, r=.08):
    t = np.arange(n) / SR; dur = n / SR
    e = np.where(t < a, t / a, np.where(t < a + d, 1 - (1 - s) * (t - a) / d, s))
    e = e * (1 - np.clip((t - (dur - r)) / r, 0, 1))
    return np.round(np.clip(e, 0, 1) * 15) / 15


def pulse(f, d, duty=.5, vol=1., vib=0., r=.06, s=.65, a=.005):
    t = tt(d); ph = np.cumsum(np.full(len(t), f) * (1 + vib * np.sin(2 * np.pi * 5.5 * t) * (t > .15))) / SR
    return (np.where((ph % 1) < duty, 1., -1.) - (2 * duty - 1)) * env_steps(len(t), a=a, s=s, r=r) * vol


def tri(f, d, vol=1., r=.05, s=.9, drop=0., vib=0.):
    t = tt(d); fr = f * (1 - drop * np.clip(t / .08, 0, 1)) * (1 + vib * np.sin(2 * np.pi * 5 * t) * (t > .2)); ph = np.cumsum(fr) / SR
    x = np.round((4 * np.abs((ph % 1) - .5) - 1) * 7.5) / 7.5; return x * env_steps(len(t), s=s, r=r) * vol


def bell(f, d, vol=1.):   # sino de tabela de onda: fundamental + parciais inarmônicas, decaimento em degraus
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / (d * .45 / k ** .6)) * g for k, g in ((1, 1), (2.01, .45), (3.03, .22), (4.2, .12)))
    return crush(x * vol / 1.6, 7, 24000)


def flute(f, d, vol=1.):   # "flautim" de tabela de onda: triângulo + pulso 12,5 % uma oitava acima, vibrato, ataque suave
    return tri(f, d, vol, r=.12, s=.85, vib=.006) + pulse(f * 2, d, .125, vol * .18, vib=.006, r=.12, s=.7, a=.03)


def noise(d, rate=12000, vol=1., decay=.08, short=False):
    n = int(round(d * SR)); hold = max(1, int(SR / rate)); m = n // hold + 2
    v = rng.integers(0, 2, m) * 2 - 1.
    if short: v = np.tile(v[:93], m // 93 + 1)[:m]
    x = np.repeat(v, hold)[:n]; return x * np.exp(-np.arange(n) / SR / decay) * vol


def kick(vol=1.): return tri(98, .18, vol, r=.05, drop=.7)
def snare(vol=1.): return noise(.14, 9000, vol, .05)
def hat(vol=1.): return noise(.04, 20000, vol * .5, .012, short=True)


def echo(x, taps=((.25, .3), (.375, .2)), fb=.4, fc=3000):
    y = x.copy()
    for dsec, g in taps:
        d = int(dsec * SR); z = np.zeros_like(x); z[d:] = x[:-d] * g; y += z
    d = int(.5 * SR)
    for k in range(1, len(y) // d + 1):
        a, b = k * d, min(len(y), (k + 1) * d)
        if b <= a: break
        y[a:b] += lp(y[a - d:a - d + (b - a)], fc, 1) * fb * .5
    return y


# —— foley ——
def blip(f, d=.04, vol=.5, duty=.5): return crush(pulse(f, d, duty, vol, r=.01, s=1.), 6, 16000)


def sweep(f0, f1, d, vol=.4, duty=.5):
    t = tt(d); f = f0 * (f1 / f0) ** (t / d); ph = np.cumsum(f) / SR; return crush(np.where(ph % 1 < duty, 1., -1.) * vol * (1 - t / d) ** .5, 6, 16000)


def thump(vol=1., f=48, d=.3):
    t = tt(d); ph = np.cumsum(f * (1 + 2 * np.exp(-t / .03))) / SR; return np.sin(2 * np.pi * ph) * np.exp(-t / .09) * vol


def whoosh(d, vol=.5, f0=400, f1=2500):
    x = rng.standard_normal(int(d * SR)); out = np.zeros_like(x); seg = int(.02 * SR)
    for i in range(0, len(x), seg):
        q = i / len(x); fc = f0 * (f1 / f0) ** q; out[i:i + seg] = lp(x[max(0, i - seg):i + seg], fc, 2)[-len(out[i:i + seg]):]
    t = np.arange(len(x)) / SR; return out * np.sin(np.pi * np.clip(t / d, 0, 1)) * vol * .4


def bed(d, lo, hi, vol, mod=.3, rate=.2, seed=0):
    n = int(d * SR); x = bp(rng.standard_normal(n), lo, hi); t = np.arange(n) / SR
    return x * vol * (1 - mod + mod * np.sin(2 * np.pi * rate * t + seed)) * np.clip(t / .3, 0, 1) * np.clip((d - t) / .3, 0, 1)


def metal(f0=1200, d=.35, vol=1.):
    t = tt(d); x = sum(np.sin(2 * np.pi * f0 * k * t) * np.exp(-t / (d * .3 / k ** .5)) / k for k in (1, 2.76, 4.07, 5.4))
    return crush(x * vol + noise(d, 16000, .3 * vol, .01), 8, 22050)


def growl(d, vol=1., f=55):   # rosnado: serra grave modulada por ruído lento + chiado; som orgânico, sem bitcrush
    t = tt(d); fm = f * (1 + .08 * np.sin(2 * np.pi * 7 * t) + .05 * lp(rng.standard_normal(len(t)), 20) * 8)
    ph = np.cumsum(fm) / SR; saw = 2 * (ph % 1) - 1
    x = lp(saw, 420) * .7 + bp(rng.standard_normal(len(t)), 200, 900) * .35
    return x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .6 * vol


# —— acréscimos do Capítulo 3 ——
def musicbox(f, d, vol=1.):   # caixa de música: pente metálico (parciais 1, 3,9, 7,8) com ataque seco e decaimento rápido, 6 bits
    t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / (d * .3 / k ** .8)) * g for k, g in ((1, 1), (3.9, .3), (7.8, .1)))
    return crush(x * vol / 1.3, 6, 22050)


def tock(vol=1., hi=True):   # tique-taque do relógio: clique de ruído curto + madeira afinada
    t = tt(.05); wood = np.sin(2 * np.pi * (1900 if hi else 1300) * t) * np.exp(-t / .008)
    return crush(mixs(wood * vol, noise(.03, 20000, .25 * vol, .004)), 6, 22050)


def crickets(d, vol=.05, seed=0):   # grilos: trens de pulsos agudos modulados
    n = int(d * SR); t = np.arange(n) / SR; car = np.sin(2 * np.pi * 4300 * t); am = (np.sin(2 * np.pi * 30 * t) > .3) * (np.sin(2 * np.pi * .9 * t + seed) > -.2)
    return car * am * vol * np.clip(t / .5, 0, 1) * np.clip((d - t) / .5, 0, 1)


# —— acréscimos do Capítulo 4 ——
def horn(f, d, vol=1., a=.12):   # trompa de Thessa: pulso 50 % grave em oitavas, ataque lento, passa-baixa; notas longas
    x = pulse(f, d, .5, vol, r=min(.5, d * .4), s=.85, a=a) + pulse(f / 2, d, .5, vol * .55, r=min(.5, d * .4), s=.85, a=a)
    return lp(x, 1500, 2)


def heartbeat(vol=1.):   # batida de coração (orgânica, sem bitcrush): duas pancadas graves, "tum-tum"
    return mixs(thump(vol, 52, .22), np.r_[np.zeros(int(.2 * SR)), thump(vol * .7, 46, .22)])


def alarm(f=392., vol=1.):   # sino de alarme de bronze: parciais inarmônicas largas, decaimento longo
    d = 1.6; t = tt(d); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t / (d * .4 / k ** .5)) * g for k, g in ((.5, .5), (1, 1), (1.19, .4), (1.56, .3), (2.0, .25), (2.74, .12)))
    return crush(x * vol / 2.2, 8, 24000)


def crackle(d, vol=.05):   # brasas estalando: estalos curtos esparsos sobre chiado baixo
    n = int(d * SR); x = np.zeros(n)
    for k in rng.uniform(0, d, int(d * 9)):
        a = int(k * SR); c = noise(.012, 20000, 1., .003); x[a:a + len(c)] += c[:n - a] * rng.uniform(.3, 1.)
    return (hp(x, 1500) + bp(rng.standard_normal(n), 300, 1200) * .15) * vol


def flap(vol=.3):   # pano de estandarte estalando no vento
    t = tt(.16); return lp(noise(.16, 16000, vol, .05), 1800) * (.6 + .4 * np.sin(2 * np.pi * 40 * t))


def steam(d, vol=.2):   # vapor do braseiro apagado: chiado agudo que decai
    t = tt(d); return hp(rng.standard_normal(len(t)), 3000) * np.exp(-t / (d * .35)) * vol
