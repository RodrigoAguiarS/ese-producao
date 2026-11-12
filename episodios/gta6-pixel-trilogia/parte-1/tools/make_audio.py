"""Partitura chiptune, foley e ambiência originais por síntese (numpy/scipy); voz tratada; stems e mix.

Paleta do STYLE pixel-rpg: pulsos de 12,5/25/50 %, baixo triangular de 4 bits, ruído LFSR, eco estilo SNES (3 tomadas, realimentação
~0,4, passa-baixa na malha), foley sintetizado e "bit-crushed", uma resposta orgânica (o assopro), silêncio real com cauda cortada,
perda de camadas e de fidelidade a cada degrau do colapso de paleta. Nenhuma amostra externa; melodias originais.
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

# silêncio real (zero, sem cauda de eco): entre "salvar" e "Já existe" (pausa natural da voz), com o corte de imagem dentro dele
SILENCE = [(SYN['salvar'] + .52, SYN['salvar'] + 1.22)]
THEME0 = 16.0                   # J-cut: o tema entra antes do corte para o mapa
COLL = [SYN['segredo'], SYN['segredo'] + .9, SYN['parte'], SYN['procurar'] - .1]   # degraus do colapso (mesmos da página)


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


# ---------------------------------------------------------------- partitura (tema A: lá dórico, 100 bpm, 8 compassos)
# (passo em colcheias, nota midi, duração em colcheias)
SCORE = json.loads((P / 'src/shared/score.json').read_text(encoding='utf-8'))
MEL = SCORE['mel']
ROOTS = SCORE['roots']
FIFTH = SCORE['fifth']
CHORD = [tuple(c) for c in SCORE['chords']]
T_END = SYN['farol'] + .3                      # a música "de jogo" vive até o píer; farol = só o ponto de salvar


def detune(t):                                  # no píer a música desafina aos poucos
    return 1 - .035 * seg(t, SC['s06']['t0'], SC['s06']['t0'] + 5.6)


def layer_on(name, t):
    return {
        'drums': THEME0 <= t < SC['s06']['t0'] + .3,
        'hat': THEME0 <= t < SC['s06']['t0'] + .3,
        'snare': SC['s04']['t0'] - .05 <= t < SC['s06']['t0'] + .3,
        'stab': SC['s04']['t0'] - .05 <= t < SC['s05']['t0'] or SC['s05']['t0'] + 1.0 <= t < SYN['relogio'] + 1.0,
        'bass': THEME0 <= t < SYN['tela'] + .15,
        'lead': THEME0 <= t < SYN['pescador'] + .2,
    }[name]


bar = 0
t0 = THEME0
while t0 < SC['s07']['t0']:
    b8 = bar % 8
    for (st, midi, ln) in MEL[b8]:
        at = t0 + st * STEP
        if not layer_on('lead', at):
            continue
        d = ln * STEP * .96
        sc = detune(at)
        duty = .25 if t0 < SC['s04']['t0'] else .125 if (b8 % 4 == 3) else .25
        put(lead_bus, pulse(mid(midi) * sc, d, duty, .42, vib=.004 + .02 * seg(at, SC['s06']['t0'], SC['s06']['t0'] + 5), bits=None), at, 1.0, -.15)
        score.append(dict(t=round(at, 3), inst='lead', midi=midi, dur=round(d, 3)))
    # baixo triangular (4 bits), raiz-quinta com síncope
    for st, midi, ln in [(0, ROOTS[b8], 2), (3, ROOTS[b8], 1), (4, FIFTH[b8], 2), (6, ROOTS[b8], 1), (7, FIFTH[b8], 1)]:
        at = t0 + st * STEP
        if layer_on('bass', at):
            put(music, tri4(mid(midi) * detune(at), ln * STEP * .9, .55), at, 1.0, 0)
            score.append(dict(t=round(at, 3), inst='bass', midi=midi))
    # marimba-chip (pulso 12,5 %) nos contratempos: acordes
    for st in (2, 5, 7):
        at = t0 + st * STEP
        if layer_on('stab', at):
            for k, nn in enumerate(CHORD[b8]):
                put(lead_bus, pulse(mid(nn + 12) * detune(at), .18, .125, .14, a=.002, dcy=.05, sus=.2, rel=.04), at, 1.0, .3 if k % 2 else -.3)
            score.append(dict(t=round(at, 3), inst='stab', chord=b8))
    # percussão LFSR
    for st in (0, 3, 4, 7):
        at = t0 + st * STEP
        if layer_on('drums', at) and (st in (0, 4) or at >= SC['s04']['t0']):
            put(music, kick(.7), at, 1.0, 0)
    for st in (2, 6):
        at = t0 + st * STEP
        if layer_on('snare', at):
            put(music, snare(.5), at, 1.0, .1)
    for st in range(8):
        at = t0 + st * STEP
        if layer_on('hat', at):
            put(music, hat(.2 if st % 2 else .14, open_=(st == 7)), at, 1.0, -.25)
    t0 += BAR
    bar += 1

# jingle do título (J-cut: entra antes da imagem): arpejo ascendente em lá com eco longo
jt = [e for e in EV if e['type'] == 'title-jingle'][0]['t']
for k, nn in enumerate(SCORE['title_jingle']):
    put(lead_bus, pulse(mid(nn), .22 if k < 6 else 1.2, .5, .42, a=.003, dcy=.05, sus=.8, rel=.2), jt + .02 + k * .105, 1.0, 0)
put(music, tri4(mid(45), 1.4, .6), jt + .02, 1.0, 0)
put(music, kick(.7), jt + .02 + 6 * .105, 1.0, 0)

# farol: só o ponto de salvar — arpejo triangular de lá menor entrando junto de "Já" (primeiro som depois do silêncio)
ja = SILENCE[0][1] + .04
sv = SCORE['save_arp']
for k in range(int((SC['s08']['t0'] - ja) / .3)):
    at = ja + k * .3
    if at > SC['s08']['t0'] - .1:
        break
    g = .55 * (1 - .35 * seg(at, ja, SC['s08']['t0']))
    nn = sv[k % 8]
    if SYN['amanha'] - .02 <= at < SYN['amanha'] + .9:
        nn = nn + 1 if k % 2 else nn            # semitom errado: a pista chega também pelo som
    put(lead_bus, tri4(mid(nn + 12), .26, g * .55), at, 1.0, -.2 if k % 2 else .2)
    score.append(dict(t=round(at, 3), inst='save-arp', midi=nn))
put(music, tri4(mid(33), 2.8, .6), ja, 1.0, 0)          # nota grave suspensa ("hum")

# S6: zumbido grave sem ritmo depois que a música cai
put(music, tri4(mid(33) * .96, SYN['tela'] + 1.9 - (SYN['tela'] - .2), .5), SYN['tela'] - .2, 1.0, 0)

# S8: E7sus suspenso (a dominante fica sem resolver — a Parte 3 resolve): quatro vozes, uma sai por degrau do colapso
S8 = SC['s08']['t0']
voices = [('bass', 40, None), ('p25', 59, COLL[2]), ('p12', 57, COLL[1]), ('p50', 62, COLL[0])]
for kind, midi, stop in voices:
    end = (stop if stop else SC['s08']['t1'] + .5)
    d = max(.3, end - S8)
    if kind == 'bass':
        x = tri4(mid(midi), d, .5, rel=.4)
    else:
        duty = {'p25': .25, 'p12': .125, 'p50': .5}[kind]
        x = pulse(mid(midi), d, duty, .16, a=.4, dcy=1.0, sus=.8, rel=.35, vib=.003)
    put(lead_bus, x, S8, 1.0, {'bass': 0, 'p25': -.3, 'p12': .3, 'p50': 0}[kind])
    score.append(dict(t=round(S8, 3), inst=kind, midi=midi, dur=round(d, 2)))
# a voz que sobra (nota única, pulso 50 %) segue sustentada até a vinheta
put(lead_bus, pulse(mid(52), SC['s08']['t1'] - COLL[3] + .3, .5, .12, a=.2, dcy=1.2, sus=.9, rel=.4), COLL[3], 1.0, 0)

# eco longo (SNES) na bus de lead; depois degraus de fidelidade da música no colapso
music += echo_snes(lead_bus, mix=.34)
for i, c in enumerate(COLL):
    a = int(c * SR)
    b = int((COLL[i + 1] if i + 1 < len(COLL) else SC['s08']['t1']) * SR)
    hold = [2, 4, 8, 14][i]
    bits = [10, 8, 6, 5][i]
    music[a:b] = crush(lp(music[a:b], [6000, 4200, 3000, 2200][i], 1), bits, hold)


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
        put(fx, sweep(180, 1100, 1.9, .26, .5, 5) * np.linspace(.4, 1, int(1.9 * SR)), t, 1, 0)
    elif ty == 'save-hum':
        pass                                    # coberto pela partitura
    elif ty == 'cyan-glitch':
        put(fx, sumx(glitch(.75, .6, 99), sweep(2800, 400, .5, .35, .25, 4)), t, 1, 0)
    elif ty == 'denied':
        for k in range(2):
            n = int(.18 * SR)
            put(fx, crush(np.where((np.cumsum(np.full(n, 110.0)) / SR) % 1 < .5, 1.0, -1.0), 4) * adsr(n, .003, .04, .8, .04) * .5, t + k * .22, 1, 0)
    elif ty == 'bit-drop':
        i = COLL.index(min(COLL, key=lambda c: abs(c - t)))
        put(fx, bitdrop(i, .6), t, 1, 0)
    elif ty == 'dominant':
        pass
    # eventos ese-* (vinheta) entram depois, com nível pela voz

# bleep de texto (digitação da caixa de diálogo): bem baixo, pitch do narrador
for c in T['cues']:
    if c['display'] != 'subtitle' or c['id'] == 's08c':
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
# zumbido de tubo (60 Hz + harmônicas) — quarto (0–13,3) e cena 8; L-cut no píer: vaza antes do corte do farol
hum = (np.sin(2 * np.pi * 60 * t_all) * .6 + np.sin(2 * np.pi * 120 * t_all) * .25 + np.sin(2 * np.pi * 180 * t_all) * .1) * .5
hum_g = ramp(N, 0, 13.35, .01, .35) + ramp(N, SYN['pescador'] + .6, SC['s07']['t0'] + 1.0, 1.4, .8) * .8 + ramp(N, SC['s08']['t0'] - .1, 62.0, .8, 1.2)
# tique-taque do relógio de parede (cena 1–2)
amb_mono = hum * hum_g * .55
for k in range(int(13.2)):
    at = k + .0
    x = (hp(rr.standard_normal(int(.012 * SR)), 2500) * np.exp(-tt(.012) / .003)) * (.5 if k % 2 else .35)
    i = int(at * SR)
    amb_mono[i:i + len(x)] += x * .6
# rua/ar do quarto
room = lp(rr.standard_normal(N), 500) * ramp(N, 0, 13.3, .01, .4) * .25
# mar: ondas (ruído passa-baixa com LFO lento) + gaivotas — mapa, rua e quiosque
sea = lp(rr.standard_normal(N), 900) * (.5 + .5 * np.sin(2 * np.pi * .13 * t_all + 1)) * ramp(N, 16.0, SC['s06']['t0'] + .2, .8, .6) * .6
gulls = np.zeros(N)
for gt in (17.3, 22.4, 27.8, 31.9):
    d = .45
    tt_ = np.arange(int(d * SR)) / SR
    g = np.sin(2 * np.pi * np.cumsum(1800 + 700 * np.sin(2 * np.pi * 7 * tt_) * np.exp(-tt_ / .3) - 400 * tt_) / SR) * np.exp(-tt_ / .22) * .12
    i = int(gt * SR)
    gulls[i:i + len(g)] += g
# noite: grilos (pulsos AM) + marolas
cr = np.sin(2 * np.pi * 4300 * t_all) * (np.sign(np.sin(2 * np.pi * 17 * t_all)) > 0) * (np.sign(np.sin(2 * np.pi * 1.3 * t_all)) > -.3) * .12
night = (cr + lp(rr.standard_normal(N), 700) * (.5 + .5 * np.sin(2 * np.pi * .21 * t_all)) * .35) * ramp(N, SC['s06']['t0'], SYN['tela'] + 1.0, .5, 1.0)
# vento no farol
wind = bp(rr.standard_normal(N), 150, 1200) * (.5 + .5 * np.sin(2 * np.pi * .17 * t_all)) * (ramp(N, SC['s07']['t0'], SILENCE[0][0], .5, .2) + ramp(N, SILENCE[0][1], SC['s08']['t0'] + .3, .3, .6)) * .5
amb[:, 0] = (amb_mono + room + sea + gulls + night + wind) * 1.0
amb[:, 1] = (amb_mono + room * .9 + sea * 1.1 + gulls * .8 + night + wind * 1.05) * 1.0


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
    first_sound_after_silence=[{'t': round(SILENCE[0][1], 3), 'what': 'voz "Já existe um arquivo" + nota grave suspensa do ponto de salvar'}],
    near_silence_room={'t0': 0.0, 't1': round(SC['s02']['t0'] + 3.5, 3), 'note': 'sem música até o jingle do título; só zumbido de tubo, tique-taque e ar do quarto'},
    j_cut={'theme_starts': THEME0, 'map_cut_peak': round((T['scenes'][2]['t0'] + 1.7), 3)},
    l_cut={'tube_hum_leaks_into_scene7_from': round(SYN['pescador'] + .6, 3), 'scene7_t0': SC['s07']['t0']},
    organic_sound={'what': 'assopro (ruído filtrado, sem crush)', 't': [e['t'] for e in EV if e['type'] == 'blow']},
    collapse_steps=COLL, score_events=len(score), foley_events=len(EV),
    voice_peak=float(np.abs(v).max()), mix_peak=float(np.abs(mix).max()), music_peak=float(np.abs(music).max()), effects_peak=float(np.abs(fx).max()),
    outro_events=[e for e in EV if e['type'].startswith('ese-')],
    audio_sha256={n: sha(P / 'audio' / f'{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']})
write('validation/sound-metrics.json', metrics)
write('audio/score-events.json', score)
print('Áudio ok. Níveis rel. à voz (dB):', {k: round(x, 1) for k, x in metrics['stems_during_speech_db'].items()}, '; pico mix', round(pk, 3), '; notas', len(score))
