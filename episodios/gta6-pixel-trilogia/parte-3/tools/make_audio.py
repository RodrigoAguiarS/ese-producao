"""Parte 3 — partitura chiptune, foley e ambiência originais por síntese (numpy/scipy); voz tratada; stems e mix.

Paleta do STYLE pixel-rpg: pulsos de 12,5/25/50 %, baixo triangular de 4 bits, ruído LFSR, eco estilo SNES (3 tomadas, realimentação
~0,4, passa-baixa na malha), foley sintetizado e "bit-crushed", uma resposta orgânica (o assopro), silêncio real com cauda cortada,
perda de camadas e de fidelidade a cada degrau do colapso de paleta, volta da banda inteira na inundação e a dominante resolvida em lá menor. Nenhuma amostra externa; melodias originais.
Os eventos do foley vêm de events.json (exportados da própria página).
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
SYN = T['sync']
SC = {s['id']: s for s in T['scenes']}
N = round(T['duration'] * SR)
BPM = 100.0
BEAT = 60 / BPM
STEP = BEAT / 2                 # colcheia = 0,3 s
BAR = 8 * STEP                  # 2,4 s
WORDS = read('audio/voice/words-pt.json')

# todos os tempos de página vêm de events.json (fonte única): silêncio real, colapso, inundação, porta
_sil = next(e for e in EV if e['type'] == 'silence')
SILENCE = [(_sil['t'], _sil['t'] + _sil['dur'])]          # zero em tudo, sem cauda de eco; o corte de imagem do colapso começa logo depois
BITS = [e['t'] for e in EV if e['type'] == 'bitdrop']       # um degrau de paleta por bit-drop
_fl = next(e for e in EV if e['type'] == 'flood')
F0, F1 = _fl['t'], _fl['t'] + _fl['dur']                    # inundação de paleta: a banda inteira volta
_dr = next(e for e in EV if e['type'] == 'door')
DOOR0, DOOR1 = _dr['t'], _dr['t'] + _dr['dur']
FREEZE = SYN['relogio']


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


# ---------------------------------------------------------------- instrumentos (chip)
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


# ---------------------------------------------------------------- voz
v, sr = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
assert sr == SR and len(v) == N
# voz de rádio na fala de Marina: banda 350–3400 Hz, taxa reduzida, chiado e um eco curto (a única voz que não é do narrador)
_m = next(c for c in T['cues'] if c['id'] == 's04m')
_a, _b = round((_m['t0'] - .1) * SR), round((_m['speech_end'] + .35) * SR)
_seg = bp(v[_a:_b], 350, 3400, 2) * 1.25
_seg = crush(_seg, None, 2)
_seg += hp(np.random.default_rng(7).standard_normal(_seg.shape), 2500) * .004
_d = int(.13 * SR)
_echo = np.zeros_like(_seg)
_echo[_d:] = _seg[:-_d] * .22
v[_a:_b] = _seg + _echo
v = np.tanh(v * 2.2) / 2.2
mask = np.zeros(N, dtype=bool)
for c in T['cues']:
    mask[round(c['t0'] * SR):round(c['speech_end'] * SR)] = True


def rms(x):
    return float(np.sqrt(np.mean(x * x) + 1e-20))


v *= .135 / rms(v[mask])
vr = rms(v[mask])

music = np.zeros((N, 2))
lead_bus = np.zeros((N, 2))      # vai pelo eco
fx = np.zeros_like(music)
amb = np.zeros_like(music)
score = []


def inside_silence(t, pad=0.0):
    return any(a - pad <= t < b + pad for a, b in SILENCE)


# ---------------------------------------------------------------- partitura (tema A: lá dórico, 100 bpm, 8 compassos) — arranjo por cena
SCORE = json.loads((P / 'src/shared/score.json').read_text(encoding='utf-8'))
MEL = SCORE['mel']
ROOTS = SCORE['roots']
FIFTH = SCORE['fifth']
CHORD = [tuple(c) for c in SCORE['chords']]
S1, S2, S3, S4, S5, S6, S7, S8 = [SC[f's0{i}']['t0'] for i in range(1, 9)]
dry = np.zeros((N, 2))           # sem eco (a banda que volta na inundação)
T_END = SC['s08']['t1']
CAD = F0 + 8 * BAR               # compasso da resolução (E7 -> Am)
assert abs(F0 / BAR - round(F0 / BAR)) < 1e-6, 'a inundação precisa cair no início de um compasso'


def layer_on(name, t):
    pre = t < SILENCE[0][0]
    post = F0 <= t < CAD
    return {
        'lead': (t < S3 + 1.7) or (S4 <= t < S5) or (post and t < F0 + 6 * BAR),
        'bass': (t < S3 + 1.7) or (S4 <= t < S5) or post,
        'stab': (S2 <= t < S3) or (post and t >= F0 + BAR),
        'kick': (S2 + 1.2 <= t < S3 - .6) or (post and t >= F0 + BAR and t < F0 + 6 * BAR),
        'snare': post and F0 + 2 * BAR <= t < F0 + 6 * BAR,
        'hat': (S2 + 2.4 <= t < S3 - .6) or (post and F0 + BAR <= t < F0 + 6 * BAR),
    }[name]


bar = 0
t0 = 0.0
while t0 < CAD:
    b8 = bar % 8
    for (st, midi, ln) in MEL[b8]:
        at = t0 + st * STEP
        if not layer_on('lead', at):
            continue
        d = ln * STEP * .96
        post = at >= F0
        duty = .25 if (post or S4 <= at < S5) else .125
        if post:
            put(dry, pulse(mid(midi), d, duty, .3, vib=.006), at, 1.0, -.1)
        else:
            put(lead_bus, pulse(mid(midi), d, duty, .26 if at < S3 else .2, vib=.004), at, 1.0, -.15)
        score.append(dict(t=round(at, 3), inst='lead', midi=midi, dur=round(d, 3)))
    for st, midi, ln in [(0, ROOTS[b8], 2), (3, ROOTS[b8], 1), (4, FIFTH[b8], 2), (6, ROOTS[b8], 1), (7, FIFTH[b8], 1)]:
        at = t0 + st * STEP
        if layer_on('bass', at):
            put(music, tri4(mid(midi), ln * STEP * .9, .55), at, 1.0, 0)
            score.append(dict(t=round(at, 3), inst='bass', midi=midi))
    for st in (2, 5, 7):
        at = t0 + st * STEP
        if layer_on('stab', at):
            for k, nn in enumerate(CHORD[b8]):
                put(dry if at >= F0 else lead_bus, pulse(mid(nn + 12), .18, .125, .13, a=.002, dcy=.05, sus=.2, rel=.04), at, 1.0, .3 if k % 2 else -.3)
            score.append(dict(t=round(at, 3), inst='stab', chord=b8))
    for st in (0, 4):
        at = t0 + st * STEP
        if layer_on('kick', at):
            put(music, kick(.6), at, 1.0, 0)
    for st in (2, 6):
        at = t0 + st * STEP
        if layer_on('snare', at):
            put(music, snare(.45), at, 1.0, .1)
    for st in range(8):
        at = t0 + st * STEP
        if layer_on('hat', at):
            put(music, hat(.2 if st % 2 else .14, open_=(st == 7)), at, 1.0, -.25)
    t0 += BAR
    bar += 1

# cenas 5-6: a dominante E7sus de novo (baixo, três pulsos e as vozes agudas), subindo antes do silêncio real
voices = [('bass', 40, S5 + .1), ('p25', 59, S5 + 1.2), ('p12', 57, S5 + 2.6), ('p50', 62, SYN['salvar5']), ('p25', 64, SYN['comecar']), ('p12', 69, SYN['espera'])]
for kind, midi, start in voices:
    d = SILENCE[0][0] + .2 - start
    if kind == 'bass':
        x = tri4(mid(midi), d, .5, rel=.4)
    else:
        duty = {'p25': .25, 'p12': .125, 'p50': .5}[kind]
        x = pulse(mid(midi), d, duty, .085, a=.6, dcy=1.4, sus=.85, rel=.35, vib=.003 + .004 * (start > S5 + 5))
    put(lead_bus, x, start, 1.0, {'bass': 0, 'p25': -.3, 'p12': .3, 'p50': 0}[kind])
    score.append(dict(t=round(start, 3), inst=kind, midi=midi, dur=round(d, 2)))
# a cena 5 tem batida lenta no grave (uma por compasso) até o silêncio
k = 0
while S5 + 1.0 + k * BAR < SILENCE[0][0] - .2:
    put(music, kick(.3), S5 + 1.0 + k * BAR, 1.0, 0)
    k += 1

# degraus do colapso: a música perde uma camada por degrau (aqui só o que resta da banda, cada vez mais crushed) antes da inundação
layers = [('bass', 33, .28), ('p25', 57, .12), ('p12', 69, .09), ('tri', 45, .0)]
for i, tb in enumerate(BITS):
    end = (BITS[i + 1] if i + 1 < len(BITS) else F0)
    for j, (kind, midi, vol) in enumerate(layers[:len(layers) - 1 - i]):
        if kind == 'bass':
            x = tri4(mid(midi), end - tb, vol * 1.6, rel=.05)
        else:
            x = pulse(mid(midi), end - tb, .25 if kind == 'p25' else .125, vol, a=.003, dcy=.1, sus=.8, rel=.04, bits=[6, 5, 4][min(i, 2)])
        put(music, x, tb, 1.0, 0)

# a inundação: o acorde de lá menor (A C E A) abre em pad, depois de uma subida; E7 antes da resolução final
for kind, midi in [('tri', 45), ('p25', 57), ('p25', 60), ('p12', 64)]:
    d = BAR * 1.0
    x = tri4(mid(midi), d, .45, rel=.3) if kind == 'tri' else pulse(mid(midi), d, .25 if kind == 'p25' else .125, .09, a=.15, dcy=.8, sus=.8, rel=.3)
    put(dry, x, F0, 1.0, 0)

# cena 8: o gancho final resolve: E7 (dominante) e depois Am sustentado até a vinheta; um eco curto só na última nota
for midi in [40, 52, 56, 59, 62]:
    d = BAR
    x = tri4(mid(midi), d, .4, rel=.25) if midi < 50 else pulse(mid(midi), d, .25, .08, a=.1, dcy=.7, sus=.8, rel=.3)
    put(dry, x, CAD, 1.0, 0)
for kind, midi in [('tri', 45), ('p25', 57), ('p25', 60), ('p12', 64), ('p25', 69)]:
    d = T_END + .5 - (CAD + BAR)
    x = tri4(mid(midi), d, .5, rel=.5) if kind == 'tri' else pulse(mid(midi), d, .25 if kind == 'p25' else .125, .1, a=.2, dcy=1.2, sus=.85, rel=.5)
    put(lead_bus if midi >= 64 else dry, x, CAD + BAR, 1.0, 0)
    score.append(dict(t=round(CAD + BAR, 3), inst=kind, midi=midi, dur=round(d, 2), note='Am final'))
score.append(dict(t=round(CAD, 3), inst='E7', note='dominante resolvida'))

music += echo_snes(lead_bus, mix=.34)
music += dry


# ---------------------------------------------------------------- foley (sintetizado e crushed à cena)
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


R = rng_for('foley')
for e in EV:
    t = e['t']
    if inside_silence(t, .01):
        continue
    ty = e['type']
    if ty == 'rustle':
        put(fx, lp(R.standard_normal(int(.35 * SR)), 1800) * np.exp(-tt(.35) / .12) * .5, t, 1, .2)
    elif ty == 'cart-lift':
        put(fx, plastic_clack(.3), t, 1, .1)
    elif ty == 'ui-open':
        put(fx, np.concatenate([blip(880, .05, .4), blip(1320, .08, .4)]), t, 1, 0)
    elif ty == 'ui-close':
        put(fx, np.concatenate([blip(1320, .05, .35), blip(880, .08, .35)]), t, 1, 0)
    elif ty == 'blow':
        put(fx, breath(.8, .7), t, 1, .1)
    elif ty == 'clack':
        put(fx, plastic_clack(.8), t, 1, 0)
        put(fx, thunk(.4, 150), t + .03, 1, 0)
    elif ty == 'switch':
        put(fx, thunk(.7, 110), t, 1, 0)
    elif ty == 'static':
        d = e.get('dur', .2) + .15
        put(fx, hp(R.standard_normal(len(tt(d))), 800) * np.minimum(1, tt(d) / .02) * .38, t, 1, 0)
    elif ty == 'boot-glitch':
        put(fx, glitch(e.get('dur', .4), .6, 1), t, 1, 0)
    elif ty == 'buzz':
        n = int(.4 * SR)
        put(fx, crush(np.where((np.cumsum(np.full(n, 92.0)) / SR) % 1 < .5, 1.0, -1.0), 4) * adsr(n, .004, .1, .8, .08) * .5, t, 1, 0)
    elif ty == 'title-jingle':
        pass                                    # já está na partitura (J-cut)
    elif ty == 'whoosh':
        d = .55 if e.get('mosaic') else .4
        n = int(d * SR)
        w = bp(R.standard_normal(n), 400, 5200) * np.sin(np.pi * np.arange(n) / n) ** 1.5
        put(fx, crush(w, 6, 3) * .5, t - d / 2, 1, 0)
    elif ty == 'engine-on':
        put(fx, engine(SC['s04']['t1'] - t - .3, .2, 1.0), t, 1, 0)
    elif ty == 'honk':
        put(fx, np.concatenate([blip(440, .13, .4, .5, 5), np.zeros(int(.03 * SR)), blip(554, .16, .4, .5, 5)]), t, 1, .3)
    elif ty == 'overflow':
        put(fx, sumx(glitch(.45, .6, int(t * 10)), sweep(300, 2400, .4, .4)), t, 1, 0)
    elif ty == 'brake':
        n = int(.45 * SR)
        put(fx, hp(R.standard_normal(n), 2500) * np.exp(-tt(.45) / .2) * .3, t, 1, -.2)
    elif ty == 'step':
        put(fx, step_snd(R, .4, 1.0 + (R.random() - .5) * .3), t, 1, .1)
    elif ty == 'cursor':
        put(fx, blip(1250, .045, .38), t, 1, 0)
    elif ty == 'select':
        put(fx, np.concatenate([blip(1000, .05, .4), blip(1500, .09, .4)]), t, 1, 0)
    elif ty == 'fanfare':
        put(fx, fanfare(.45), t, 1, 0)
    elif ty == 'glitch':
        put(fx, glitch(.28, .5, int(t * 7)), t, 1, 0)
    elif ty == 'creak':
        n = int(.5 * SR)
        tt_ = np.arange(n) / SR
        put(fx, crush(np.sin(2 * np.pi * (90 + 40 * tt_) * tt_) * (1 + np.sign(np.sin(2 * np.pi * 38 * tt_))) * .35 * np.sin(np.pi * tt_ / .5), 6), t, 1, .2)
    elif ty == 'heartbeat':
        put(fx, heart(.6), t, 1, 0)
    elif ty == 'gasp':
        put(fx, sweep(600, 1400, .12, .35, .25, 5), t, 1, 0)
    elif ty == 'tilt':
        put(fx, sweep(180, 1100, 1.9, .26, .5, 5) * np.linspace(.4, 1, int(1.9 * SR)) * .5, t, 1, 0)
    elif ty == 'save-hum':
        pass                                    # coberto pela partitura
    elif ty == 'cyan-glitch':
        put(fx, sumx(glitch(.75, .6, 99), sweep(2800, 400, .5, .35, .25, 4)) * .4, t, 1, 0)
    elif ty == 'denied':
        for k in range(2):
            n = int(.18 * SR)
            put(fx, crush(np.where((np.cumsum(np.full(n, 110.0)) / SR) % 1 < .5, 1.0, -1.0), 4) * adsr(n, .003, .04, .8, .04) * .5, t + k * .22, 1, 0)
    elif ty == 'dominant':
        pass
    elif ty == 'fanfare-small':
        put(fx, fanfare(.3)[:int(.7 * SR)], t, 1, 0)
    elif ty == 'thunk':
        put(fx, thunk(.7, 140), t, 1, 0)
        put(fx, blip(1320, .05, .3), t + .05, 1, .2)
    elif ty == 'radio-tune':
        n = int(.55 * SR)
        w = bp(R.standard_normal(n), 500, 3200) * np.sin(np.pi * np.arange(n) / n)
        put(fx, (crush(w, 6, 2) * .5 + sweep(500, 2200, .55, .12, .5, 5)[:n]) * .6, t, 1, 0)
    elif ty == 'alert':
        for k in range(2):
            put(fx, blip(1568 if k == 0 else 1175, .09, .4, .5, 5), t + k * .11, 1, 0)
    elif ty == 'moto':
        n = int(1.1 * SR)
        tt_ = np.arange(n) / SR
        f = 180 + 330 * np.sin(np.pi * tt_ / 1.1) ** 1.2
        ph = np.cumsum(f) / SR
        put(fx, crush(np.where((ph % 1) < .3, 1.0, -1.0), 4) * np.sin(np.pi * tt_ / 1.1) * .3, t, 1, -.2)
    elif ty == 'step2':
        put(fx, step_snd(R, .3, .9), t, 1, -.2)
        put(fx, step_snd(R, .28, 1.05), t + .07, 1, .2)
    elif ty == 'swirl':
        d = e.get('dur', .8)
        n = int(round(d * SR))
        x = sweep(180, 3400, d, .34, .5, 5)[:n]
        x = np.pad(x, (0, n - len(x))) * np.linspace(.4, 1, n)
        put(fx, x + hp(R.standard_normal(n), 1200) * np.linspace(0, .25, n), t, 1, 0)
    elif ty == 'neon':
        for k in range(3):
            put(fx, hp(R.standard_normal(int(.05 * SR)), 1500) * np.exp(-tt(.05) / .02) * .4, t + k * .07, 1, .3)
    elif ty == 'drop':
        x = crush(np.sin(2 * np.pi * np.cumsum(1900 * np.exp(-tt(.12) / .05) + 700) / SR) * np.exp(-tt(.12) / .03), 6)
        put(fx, x * .6, t, 1, -.2)
    elif ty == 'breath':
        put(fx, breath(.9, .75), t, 1, .1)
    elif ty == 'tape':
        x = sweep(260, 1900, .8, .2, .25, 5)
        put(fx, x + lfsr_noise(len(x) / SR, .08, 6000)[:len(x)], t, 1, 0)
        for k in range(4):
            put(fx, plastic_clack(.25), t + k * .17, 1, .2)
    elif ty == 'dominant-lift':
        put(fx, sweep(220, 880, 1.5, .18, .5, 5), t, 1, 0)
    elif ty == 'key':
        put(fx, np.concatenate([blip(1760, .04, .3, .25, 5), blip(2349, .05, .3, .25, 5), blip(1568, .12, .3, .5, 5)]), t, 1, .2)
        put(fx, sweep(2800, 400, .3, .18, .25, 4), t + .02, 1, -.2)
    elif ty == 'boat':
        put(fx, engine(e.get('dur', 4.0), .2, .6), t, 1, 0)
    elif ty == 'splash':
        put(fx, bp(R.standard_normal(int(.28 * SR)), 600, 4200) * np.exp(-tt(.28) / .09) * .4, t, 1, R.random() - .5)
    elif ty == 'tick-stop':
        for k in range(2):
            put(fx, thunk(.35, 700 - 120 * k), t + k * .5, 1, 0)
    elif ty == 'door':
        d = e.get('dur', 1.5)
        n = int(d * SR)
        tt_ = np.arange(n) / SR
        put(fx, crush(lp(R.standard_normal(n), 500) * .6 + np.sin(2 * np.pi * (60 + 25 * tt_ / d) * tt_) * .5, 5) * np.minimum(1, tt_ / .2) * np.minimum(1, (d - tt_) / .3) * .5, t, 1, 0)
        put(fx, sweep(120, 700, d, .12, .25, 4)[:n], t, 1, .2)
    elif ty == 'bitdrop':
        i = min(3, sum(1 for x in EV if x['type'] == 'bitdrop' and x['t'] < t - 1e-6))
        put(fx, bitdrop(i, .5), t, 1, 0)
    elif ty == 'flood':
        d = e.get('dur', 1.2)
        n = int(round(d * SR))
        x = sweep(220, 3600, d, .3, .5, 5)[:n]
        x = np.pad(x, (0, n - len(x))) * np.linspace(.3, 1, n)
        put(fx, x + hp(R.standard_normal(n), 1800) * np.linspace(0, .22, n), t, 1, 0)
    elif ty == 'alert-down':
        for k in range(2):
            put(fx, blip(1175 if k == 0 else 880, .09, .35, .5, 5), t + k * .11, 1, 0)
    elif ty == 'gulls':
        for k in range(4):
            tt_ = tt(.34)
            f = 1900 + 500 * np.sin(2 * np.pi * (3.2 + k) * tt_) - 900 * tt_
            put(fx, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / .34) * .12, t + .5 + k * .9, 1, (k - 1.5) * .3)
    elif ty == 'cart-slide':
        put(fx, lp(R.standard_normal(int(.5 * SR)), 1500) * np.sin(np.pi * tt(.5) / .5) * .25, t, 1, .2)
    elif ty == 'cart-click':
        put(fx, plastic_clack(.7), t, 1, .1)
    elif ty == 'silence':
        pass
    elif ty == 'tblip':
        f0 = {'beto': 620, 'cida': 440, 'tonico': 330}[e['who']]
        put(fx, blip(f0, .03, .16, .5, 5), t, 1, 0)
    # eventos ese-* (vinheta) entram depois, com nível pela voz

# bleep de texto (digitação da caixa de diálogo): bem baixo, pitch do narrador
for c in T['cues']:
    if c['display'] != 'subtitle' or c['id'] in ('s08c', 's04m'):
        continue
    n = len(c['text'])
    a, b = c['t0'] + .05, c['speech_end'] - .12
    for k in range(0, n, 3):
        at = a + (b - a) * k / max(1, n - 1)
        if not inside_silence(at, .01) and c['text'][k] != ' ':
            put(fx, blip(520 + (k % 4) * 8, .022, .12, .5, 5), at, 1, 0)

# ---------------------------------------------------------------- ambiência
def ramp(n, a, b, fi=.3, fo=.3):
    t = np.arange(n) / SR
    return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)


t_all = np.arange(N) / SR
rr = rng_for('amb')
sea = lp(rr.standard_normal(N), 900) * (.5 + .5 * np.sin(2 * np.pi * .13 * t_all + 1)) * (ramp(N, 0, S3 - .2, .6, .8) * .8 + ramp(N, S5 - .3, SILENCE[0][0] - .05, .8, .06) * 1.0 + ramp(N, F1 - .9, T_END + 1, 1.0, 1.4) * .8) * .55
cr = np.sin(2 * np.pi * 4300 * t_all) * (np.sign(np.sin(2 * np.pi * 17 * t_all)) > 0) * (np.sign(np.sin(2 * np.pi * 1.3 * t_all)) > -.3) * .1
night = cr * (ramp(N, 0, S2 - .2, .2, .6) + ramp(N, S3 - .2, FREEZE, .4, .05))
creak = np.zeros(N)
for k in range(5):
    at = .4 + k * 1.05
    i = int(at * SR)
    x = np.sin(2 * np.pi * (90 + 30 * np.sin(k)) * tt(.4)) * (1 + np.sign(np.sin(2 * np.pi * 31 * tt(.4)))) * np.sin(np.pi * tt(.4) / .4) * .1
    creak[i:i + len(x)] += x
wind = bp(rr.standard_normal(N), 150, 1200) * (.5 + .5 * np.sin(2 * np.pi * .17 * t_all)) * (ramp(N, S2 + .6, FREEZE, .8, .5) + ramp(N, S5 - .2, SILENCE[0][0] - .05, .6, .06) * .8) * .5
hum = (np.sin(2 * np.pi * 60 * t_all) * .6 + np.sin(2 * np.pi * 120 * t_all) * .25 + np.sin(2 * np.pi * 180 * t_all) * .1) * .5
arch = hum * (ramp(N, DOOR0, S5 + .2, 1.2, .6) * .18)
hiss = hp(rr.standard_normal(N), 5000) * ramp(N, S4 - .3, S5 - .1, .5, .5) * .05
carrier = (np.sin(2 * np.pi * 1000 * t_all) * .02 + hp(rr.standard_normal(N), 3000) * .015) * ramp(N, T['cues'][[c['id'] for c in T['cues']].index('s04m')]['t0'] - .3, T['cues'][[c['id'] for c in T['cues']].index('s04m')]['speech_end'] + .5, .2, .4)
drips = np.zeros(N)
for k in range(6):
    at = S4 + .6 + k * 1.3
    if at < S5 - .5:
        x = np.sin(2 * np.pi * (1500 + 120 * (k % 3)) * tt(.09)) * np.exp(-tt(.09) / .02) * .22
        i = int(at * SR)
        drips[i:i + len(x)] += x
gullsb = np.zeros(N)
birds = np.zeros(N)
for k in range(14):
    at = S7 + .2 + k * .43
    tt_ = tt(.2)
    f = 3000 + 700 * np.sin(2 * np.pi * (5 + k % 3) * tt_) + 400 * (k % 4)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / .2) * .06
    i = int(at * SR)
    if at < T_END - 1:
        gullsb[i:i + len(x)] += x if k % 2 else 0
for k in range(22):                   # passarinho real de manhã (cena 8): trinados curtos, sem crush
    at = S8 + .4 + k * .62 + (k * 7 % 5) * .05
    tt_ = tt(.16)
    f = 4200 + 900 * np.sin(2 * np.pi * (14 + k % 4) * tt_) + 300 * (k % 3)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt_ / .16) * .05
    i = int(at * SR)
    if at < T_END - 3:
        birds[i:i + len(x)] += x
clock_tick = np.zeros(N)
for k in range(int(T_END - S8) + 1):
    at = S8 + .3 + k * 1.0
    x = np.sin(2 * np.pi * 1700 * tt(.012)) * np.exp(-tt(.012) / .004) * .2
    i = int(at * SR)
    if at < T_END - 2:
        clock_tick[i:i + len(x)] += x
room = lp(rr.standard_normal(N), 500) * ramp(N, S8, T_END, .3, 1.4) * .08
crowd = np.zeros(N)
for k in range(12):
    at = S7 + .8 + k * .5
    tt_ = tt(.07)
    x = pulse(mid(66 + (k * 5) % 9), .07, .25, .05, a=.001, dcy=.02, sus=.5, rel=.01, bits=5) if k % 2 else 0 * tt_
    i = int(at * SR)
    if at < S8 - .3 and not isinstance(x, int):
        crowd[i:i + len(x)] += x
morning_sea = lp(rr.standard_normal(N), 700) * (.5 + .5 * np.sin(2 * np.pi * .21 * t_all)) * ramp(N, F1 - .3, S8 + 1.0, .8, 1.2) * .5
mono = sea + night + creak + wind + arch + hiss + carrier + drips + gullsb + birds + clock_tick + room + crowd + morning_sea
amb[:, 0] = mono
amb[:, 1] = mono * .92 + np.roll(mono, 37) * .08


# ---------------------------------------------------------------- silêncio real: zero em tudo, incluindo caudas de eco
def gate(buf, a, b, f=.03):
    i0, i1 = int(a * SR), int(b * SR)
    n = int(f * SR)
    buf[i0:i1] = 0
    buf[max(0, i0 - n):i0] *= np.linspace(1, 0, i0 - max(0, i0 - n))[:, None]


for a, b in SILENCE:
    gate(music, a, b)
    gate(fx, a, b)
    gate(amb, a, b)

# ---------------------------------------------------------------- níveis relativos à voz (RMS nas janelas de fala) e ducking
duck = np.ones(N)
for c in T['cues']:
    i0, i1 = round(c['t0'] * SR), round(c['speech_end'] * SR)
    a, rel = int(.12 * SR), int(.4 * SR)
    duck[max(0, i0 - a):i0] = np.minimum(duck[max(0, i0 - a):i0], np.linspace(1, 10 ** (-3.5 / 20), i0 - max(0, i0 - a)))
    duck[i0:i1] = np.minimum(duck[i0:i1], 10 ** (-3.5 / 20))
    duck[i1:i1 + rel] = np.minimum(duck[i1:i1 + rel], np.linspace(10 ** (-3.5 / 20), 1, min(rel, N - i1)))
music *= duck[:, None]
fx *= duck[:, None] ** .5

music = lp(music, 9000, 1)
env = eo.music_envelope(N, SR, T['outro']['t0'], T['outro']['duration'])
music *= env[:, None]
amb *= env[:, None]


def scale_to(buf, target_db):
    cur = rms(buf[mask])
    if cur > 0:
        buf *= (vr * 10 ** (target_db / 20)) / cur


scale_to(music, -20.5)
scale_to(fx, -15.5)
scale_to(amb, -22.5)
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr)
for name, buf, ceil in [('musica', music, .55), ('efeitos', fx, .7), ('ambiencia', amb, .35)]:
    pk = float(np.abs(buf).max())
    if pk > ceil:
        buf *= ceil / pk
mix = v + music + fx + amb
pk = float(np.abs(mix).max())
if pk > .88:
    raise ValueError(f'Pico da mix {pk:.3f}; rever níveis sem alterar a narração.')

for name, buf in [('narracao', v), ('musica', music), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)]:
    sf.write(P / 'audio' / f'{name}.wav', buf, SR, subtype='PCM_24')


def db(x):
    return 20 * np.log10(max(x, 1e-12))


def seg_peak(buf, a, b):
    return float(np.abs(buf[int(a * SR):int(b * SR)]).max())


metrics = dict(
    method='RMS nas janelas t0..speech_end de cada fala, relativo à voz', voice_rms_dbfs=db(vr),
    stems_during_speech_db={n: db(rms(b[mask]) / vr) for n, b in [('music', music), ('effects', fx), ('ambience', amb)]},
    silences=[{'t0': a, 't1': b, 'music_peak': seg_peak(music, a + .03, b), 'fx_peak': seg_peak(fx, a + .03, b), 'ambience_peak': seg_peak(amb, a + .03, b),
               'voice_peak': seg_peak(v, a + .03, b), 'mix_peak': seg_peak(mix, a + .03, b)} for a, b in SILENCE],
    first_sound_after_silence=[{'t': round(SILENCE[0][1], 3), 'what': 'bit-drop do primeiro degrau do colapso e a banda reduzida (baixo e pulsos)'}],
    collapse={'bitdrops': BITS, 'flood': [F0, F1], 'resolution_E7': round(CAD, 3), 'am_final': round(CAD + BAR, 3)},
    organic_sound={'what': 'assopro de Beto no cartucho (ruído filtrado, sem crush)', 't': [e['t'] for e in EV if e['type'] == 'blow']},
    radio_voice={'cue': 's04m', 't0': _m['t0'], 'speech_end': _m['speech_end'], 'processing': 'banda 350–3400 Hz, taxa reduzida, chiado e eco curto'},
    score_events=len(score), foley_events=len(EV),
    voice_peak=float(np.abs(v).max()), mix_peak=float(np.abs(mix).max()), music_peak=float(np.abs(music).max()), effects_peak=float(np.abs(fx).max()),
    outro_events=[e for e in EV if e['type'].startswith('ese-')],
    audio_sha256={n: sha(P / 'audio' / f'{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']})
write('validation/sound-metrics.json', metrics)
write('audio/score-events.json', score)
print('Áudio ok. Níveis rel. à voz (dB):', {k: round(x, 1) for k, x in metrics['stems_during_speech_db'].items()}, '; pico mix', round(pk, 3), '; notas', len(score))
