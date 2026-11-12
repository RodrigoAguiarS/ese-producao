"""Partitura e mix originais deste episódio (síntese própria, 120 BPM, compasso = 2 s). Sem amostras externas.

Paleta do STYLE §7: arpejo serra/quadrada com delay pingue-pongue (cavado em 1–4 kHz), pulso quadrado, baixo em colcheias,
hats e palmas sintéticos, pads de serra desafinados. Ré menor (Dm9 – Gm7 – B♭maj7 – A7sus4); Fá menor nos destinos.
Densidade segue a informação: meio-tempo nas marés e nas noites; silêncio digital de uma batida na totalidade (34,0 s) e antes
da ressonância (71,0 s); drop (glide 808 + acorde largo) na trava 3:1; notas longas nos destinos; pad grave sustentado no fim.
Foley: trava = thump + clack + bipe de dois tons; rolagens com tique por quadro; scan = varredura senoidal; zumbido do projetor.
"""
import sys

import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

from common import *

T = read('timeline.json')
EV = read('events.json')['ev']
DUR = T['duration']
N = round(DUR * SR)
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo  # noqa: E402

rng = np.random.default_rng(2026)
voice, _ = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
voice = voice[:N]
mask = np.zeros(N, bool)
for c in T['cues']:
    mask[round(c['speech_start'] * SR):round(c['speech_end'] * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-20))
voice *= 10 ** (-19 / 20) / max(rms(voice[mask]), 1e-9)

mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); hits = np.zeros((N, 2)); amb = np.zeros((N, 2))
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
BAR, BEAT = 2.0, .5
SIL = [tuple(s) for s in T['silences']]
SC = {s['id']: (s['t0'], s['t1']) for s in T['scenes']}


def sos(lo=None, hi=None, order=2):
    if lo and hi:
        return butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos')
    return butter(order, (lo or hi) / (SR / 2), 'high' if lo else 'low', output='sos')


def env(n, a, r):
    e = np.ones(n); na, nr = min(n, max(1, round(a * SR))), min(n, max(1, round(r * SR)))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e


def put(buf, x, at, gain=1., pan=0.):
    i = round(at * SR)
    if i >= N or i + len(x) <= 0:
        return
    if i < 0:
        x, i = x[-i:], 0
    x = x[:N - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * gain * l; buf[i:i + len(x), 1] += x * gain * r


def osc(f, dur, kind='saw', detune=0., a=.005, r=.08):
    n = round(dur * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for d in ([0] if not detune else [-detune, 0, detune]):
        ff = f * 2 ** (d / 1200); ph = 2 * np.pi * ff * t + rng.uniform(0, 6.28)
        ks = range(1, 40, 1 if kind == 'saw' else 2)
        out += sum((1 / k) * np.sin(k * ph) for k in ks if k * ff < SR / 2.3)
    return out / (1 if not detune else 2.2) * env(n, a, r)


def sine(f, dur, a=.005, r=.05, glide=None):
    n = round(dur * SR); t = np.arange(n) / SR
    fr = f if glide is None else f * (glide / f) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(np.full(n, 1.) * fr) / SR) * env(n, a, r)


# ——— Harmonia ——————————————————————————————————————————————
DM = [(38, [62, 65, 69, 72, 76]), (43, [62, 65, 67, 70, 74]), (34, [62, 65, 69, 70, 74]), (45, [62, 64, 67, 69, 73])]   # Dm9 Gm7 B♭maj7 A7sus4→A
FM = [(41, [65, 68, 72, 75]), (37, [65, 68, 70, 73]), (44, [63, 68, 72, 75]), (39, [63, 67, 70, 74])]                  # Fm Db Ab Eb
def chord(t):
    prog = FM if SC['s09'][0] <= t < SC['s10'][0] else DM
    return prog[int(t // BAR) % 4]


def section(t):
    for k, (a, b) in SC.items():
        if a <= t < b:
            return int(k[1:])
    return 10


def silent(t, pad=0.):
    return any(a - pad <= t < b for a, b in SIL)


arp = np.zeros((N, 2)); bass = np.zeros((N, 2)); drums = np.zeros((N, 2)); pads = np.zeros((N, 2)); tone = np.zeros((N, 2))
# Arpejo: semicolcheias, colcheias no meio-tempo, desaceleração antes da ressonância, mínimas nos destinos.
t = 2.0
while t < 91.0:
    s = section(t)
    stepd = {3: .25, 5: .5, 9: 1.0}.get(s, .125)
    if s == 8 and t < 71:
        stepd = .125 if t < 67 else .25 if t < 69 else .5
    if s == 4 and t >= 34.5:
        t = 38.0; continue   # após a totalidade: só o tom sustentado
    if not silent(t, .02):
        b, tones = chord(t); k = int(round(t / stepd)); m = tones[[0, 2, 1, 3, 4, 2, 3, 1][k % 8] % len(tones)]
        kind = 'square' if s in (6, 7, 8) else 'saw'
        put(arp, osc(m2f(m), min(stepd * .8, .3), kind, 0, .003, .05), t, .16 if s != 1 else .12, .3 if k % 2 else -.3)
    t = round(t + stepd, 6)
# Baixo em colcheias (a partir da cena 2) e pulso quadrado em semínimas
for k in range(int(91.0 / .25)):
    t = k * .25; s = section(t)
    if t < 8 or silent(t, .02) or (s == 4 and t >= 34.5) or s in (3, 5) and k % 2:
        continue
    b, _ = chord(t)
    if s == 9 and k % 4:
        continue
    put(bass, osc(m2f(b), .22 if s != 9 else .95, 'saw', 6, .004, .06), t, .3)
    if k % 2 == 0 and s in (2, 6, 7, 8):
        put(bass, osc(m2f(b + 12), .1, 'square', 0, .002, .04), t, .1)
# Hats, palmas
def hat(at, g):
    n = round(.06 * SR); x = sosfilt(sos(lo=7000), rng.normal(0, 1, n)) * np.exp(-np.arange(n) / SR * 70); put(drums, x, at, g, .2)
def clap(at, g):
    n = round(.18 * SR); x = sosfilt(sos(lo=900, hi=5000), rng.normal(0, 1, n)) * np.exp(-np.arange(n) / SR * 22)
    for d in (0, .012, .024): put(drums, x, at + d, g * .6, -.1)
for k in range(int(91.0 / .25)):
    t = k * .25; s = section(t)
    if silent(t, .02) or s in (1, 2, 5, 9) or (s == 4 and (t < 30 or t >= 34)) or (s == 8 and 67 <= t < 71.5):
        continue
    if s == 3 and k % 2:
        continue
    hat(t, .12 if k % 2 else .2)
    if s in (6, 8) and k % 8 == 4:
        clap(t, .5)
# Pads de serra desafinados por compasso (cena 1 desde o scan; cena 5 mais presentes)
for k in range(int(91.0 / BAR) + 1):
    t = k * BAR
    if t < 1.2 and k == 0:
        t = 1.2
    s = section(t + .01)
    b, tones = chord(t + .01)
    for m in tones[:3]:
        x = osc(m2f(m - 12), BAR + .3, 'saw', 9, .4, .5); x = sosfilt(sos(hi=1400 if s != 5 else 1800), x)
        put(pads, x, t, .05 if s != 5 else .08, (m % 3 - 1) * .4)
# Tom sustentado após a totalidade (S4) e pad grave final (passa-baixa 260 Hz) nos 9 s finais, sem melodia na faixa da voz
put(tone, sine(m2f(62), 3.4, .3, .8), 34.5, .09)
put(tone, sine(m2f(50), 3.4, .3, .8), 34.5, .07)
for m, g in [(38, .2), (45, .12), (50, .09)]:
    x = sosfilt(sos(hi=260), osc(m2f(m), 10.5, 'saw', 7, 1.2, 2.5)); put(pads, x, 89.5, g)
# Drop na ressonância: glide 808 + acorde largo de serra (7 vozes)
put(bass, sine(m2f(38) * 2, 1.6, .002, .5, glide=m2f(26)), 71.5, .7)
for i, m in enumerate([50, 57, 62, 65, 69, 72, 76]):
    put(pads, sosfilt(sos(hi=3000), osc(m2f(m), 2.6, 'saw', 14, .01, 1.6)), 71.5, .09, (i - 3) / 4)

# Delay pingue-pongue no arpejo e escavado de 1–4 kHz (espaço para a voz)
def pingpong(x, d=.375, fb=.38, n=5):
    y = x.copy(); dn = round(d * SR)
    for k in range(1, n + 1):
        sh = np.zeros_like(x); sh[dn * k:] = x[:-dn * k] if dn * k < len(x) else 0
        ch = (k % 2); y[:, ch] += sh[:, 1 - ch] * fb ** k + sh[:, ch] * fb ** k * .3
    return y
arp = pingpong(arp)
arp = arp - .6 * sosfilt(sos(lo=1000, hi=4000), arp, axis=0)

def ir(size, seed):
    n = round((.8 + 1.4 * size) * SR); t = np.arange(n) / SR
    r = np.random.default_rng(seed).normal(0, 1, (n, 2)) * np.exp(-t * 3.8 / (.5 + 1.3 * size))[:, None]
    r = sosfilt(sos(hi=5200), sosfilt(sos(lo=200), r, axis=0), axis=0); return r / np.sqrt(np.sum(r ** 2) / 2)
def rev(x, size, seed):
    h = ir(size, seed); return np.stack([fftconvolve(x[:, c], h[:, c], 'full')[:N] for c in (0, 1)], 1)

dry = arp + bass + drums + pads + tone
mus = dry + .3 * rev(dry, .6, 7)

# ——— Ambiência: zumbido do projetor 40/80/120 Hz + sala; mar filtrado leve nas costas; grilos sintéticos baixos na noite ———
tt = np.arange(N) / SR
hum = (np.sin(2 * np.pi * 40 * tt) + .5 * np.sin(2 * np.pi * 80 * tt) + .25 * np.sin(2 * np.pi * 120 * tt)) * .5
room = sosfilt(sos(lo=80, hi=1800), rng.normal(0, 1, N)) * .35
amb[:, 0] = hum + room; amb[:, 1] = hum + np.roll(room, 911)
sea = sosfilt(sos(lo=150, hi=900), rng.normal(0, 1, (N, 2)), axis=0) * (1 + .5 * np.sin(2 * np.pi * tt / 3.0))[:, None]
for sc_ in ('s03', 's07'):
    a, b = SC[sc_]; i0, i1 = round(a * SR), round(b * SR); amb[i0:i1] += sea[i0:i1] * env(i1 - i0, .8, .8)[:, None] * .9
a, b = SC['s05']; i0, i1 = round(a * SR), round(b * SR)
cr = np.sin(2 * np.pi * 4300 * tt[i0:i1]) * (np.sin(2 * np.pi * 28 * tt[i0:i1]) > .6) * (np.sin(2 * np.pi * .7 * tt[i0:i1]) > 0) * .08
amb[i0:i1, 0] += cr; amb[i0:i1, 1] += np.roll(cr, 300)
a = round(91.6 * SR); amb[a:] *= np.linspace(1, .45, N - a)[:, None]   # power-down: zumbido decresce

# ——— Foley a partir dos eventos da página ———————————————————————
def lock_snd():
    n = round(.5 * SR); t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (55 * t + 40 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 18)
    clack = sosfilt(sos(lo=1800, hi=6000), rng.normal(0, 1, n)) * np.exp(-t * 90) * .5
    beep = np.zeros(n); b1, b2 = round(.06 * SR), round(.16 * SR)
    beep[b1:b1 + round(.08 * SR)] += np.sin(2 * np.pi * m2f(86) * t[:round(.08 * SR)]) * .3
    beep[b2:b2 + round(.12 * SR)] += np.sin(2 * np.pi * m2f(93) * t[:round(.12 * SR)]) * .3 * np.exp(-t[:round(.12 * SR)] * 12)
    return thump + clack + beep
def tick_roll(dur):
    n = round(dur * SR); x = np.zeros(n); step = round(SR / 30)
    for k in range(0, n, step):
        m = min(n - k, round(.008 * SR)); x[k:k + m] += np.sin(2 * np.pi * 2400 * np.arange(m) / SR) * np.exp(-np.arange(m) / SR * 600) * .25
    return x
def sweep(dur, f0=300, f1=1800):
    return sine(f0, dur, .1, .3, glide=f1) * .22
def fm_blip(m, d=.18):
    n = round(d * SR); t = np.arange(n) / SR; f = m2f(m); return np.sin(2 * np.pi * f * t + 2.5 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 20)) * np.exp(-t * 14) * .4
def servo(d=.9):
    n = round(d * SR); t = np.arange(n) / SR; return (osc(110, d, 'square', 0, .05, .2) * .25 + sosfilt(sos(lo=600, hi=2400), rng.normal(0, 1, n)) * .2) * np.sin(np.pi * t / d)
def hiss(d=1.0):
    n = round(d * SR); return sosfilt(sos(lo=2500, hi=9000), rng.normal(0, 1, n)) * env(n, .3, .5) * .35
def low_thunk():
    n = round(.4 * SR); t = np.arange(n) / SR; return sosfilt(sos(hi=280), np.sin(2 * np.pi * (70 * t)) * np.exp(-t * 12))

for e in EV:
    t0, ty = e['t'], e['type']
    if ty.startswith('ese-'):
        continue
    if ty == 'lock':
        put(hits, lock_snd(), t0, .9 if e.get('accent') else .7)
    elif ty == 'roll':
        put(fx, tick_roll(e['dur']), t0, .5)
    elif ty == 'scan':
        put(fx, sweep(e['dur']), t0, .6)
    elif ty == 'erase':
        put(fx, sweep(e['dur'], 1600, 300), t0, .5)
    elif ty in ('ping', 'force'):
        put(fx, fm_blip(81 if ty == 'ping' else 74), t0, .8)
    elif ty == 'dock':
        put(fx, fm_blip(86, .1), t0, .4)
    elif ty == 'explode':
        put(fx, servo(e['dur']), t0 - .1, .8)
    elif ty == 'close':
        put(fx, hiss(.4), t0, .6)
    elif ty == 'tide':
        put(fx, hiss(1.1), t0, .5)
    elif ty == 'iris':
        put(fx, sweep(.5, 900, 2600), t0, .4)
    elif ty == 'scurry':
        for k in range(8): put(fx, sosfilt(sos(lo=2000, hi=6000), rng.normal(0, 1, round(.02 * SR))) * .4, t0 + k * .09, .5)
    elif ty == 'glitch':
        put(hits, sosfilt(sos(lo=500, hi=7000), rng.normal(0, 1, round(.1 * SR))) * .5, t0, .6)
    elif ty == 'impact':
        put(hits, low_thunk() * 1.5 + np.pad(sosfilt(sos(lo=300, hi=3000), rng.normal(0, 1, round(.25 * SR))) * np.exp(-np.arange(round(.25 * SR)) / SR * 14) * .3, (0, round(.15 * SR))), t0, .8)
    elif ty == 'whoosh':
        put(fx, sosfilt(sos(lo=300, hi=2500), rng.normal(0, 1, round(e['dur'] * SR))) * np.sin(np.pi * np.linspace(0, 1, round(e['dur'] * SR))) * .3, t0, .6)
    elif ty == 'power':
        put(fx, low_thunk(), t0, .5)
    elif ty == 'drop':
        pass   # o drop é musical (acima)

# ——— Ducking sustentado (hold 0,5 s, ataque 150 ms, liberação 450 ms) e balanço nas janelas de fala ———
hold = maximum_filter1d(mask.astype(float), size=round(.5 * SR), origin=0)
def follow(target_db):
    g = np.where(hold > .5, 10 ** (target_db / 20), 1.); d = np.empty(N); c = 1.
    a, r = 1 / (.15 * SR), 1 / (.45 * SR)
    for i in range(0, N, 48):   # passo de 1 ms (determinístico)
        k = a if g[i] < c else r; c += (g[i] - c) * min(1, k * 48); d[i:i + 48] = c
    return d
dm, df = follow(-9), follow(-7)
mus *= dm[:, None]; fx *= df[:, None]; amb *= follow(-4)[:, None]


def scale(buf, target):
    v, b = rms(voice[mask]), rms(buf[mask])
    if b > 1e-12:
        buf *= v * 10 ** (target / 20) / b


scale(mus, -20.0)
scale(amb, -22.0)
nzf = np.abs(fx).sum(1) > 1e-6
fx *= rms(voice[mask]) * 10 ** (-13 / 20) / max(rms(fx[mask & nzf]) if (mask & nzf).any() else rms(fx[nzf]), 1e-9)
hits *= rms(voice[mask]) * 10 ** (-10 / 20) / max(rms(hits[np.abs(hits).sum(1) > 1e-6]), 1e-9)
fx += hits   # travas escapam do ducking (transientes curtos)
env_o = eo.music_envelope(N, SR, T['outro']['t0'], T['outro']['duration'])
mus *= env_o[:, None]; amb *= env_o[:, None]
vr = rms(voice[mask])
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
# Silêncio digital verdadeiro nas duas batidas (nada: nem zumbido, nem cauda de reverberação)
for a_, b_ in SIL:
    i0, i1 = round(a_ * SR), round(b_ * SR); f5 = round(.005 * SR)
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
sil = {f'{a_}-{b_}': float(np.abs(mix[round(a_ * SR):round(b_ * SR)]).max()) for a_, b_ in SIL}
write('validation/sound-metrics.json', {'audio_sha256': {n: sha(P / f'audio/{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']}, 'relative_db_em_fala': rel, 'peak_pre_ajuste': pk, 'silencio_pico': sil})
print('Áudio OK; pico', round(pk, 3), rel, 'silêncios', sil)
