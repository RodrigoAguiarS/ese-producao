"""Partitura original deste episódio, sintética, 120 BPM, em Fá sustenido menor. Sem amostras externas.

Arco fixado pelo STYLE: repetição mínima → aceleração → clímax → parada súbita (freio) → reaceleração →
parada seca → coda. Efeitos: só glockenspiel nos travamentos de números e a assinatura da vinheta.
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
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo  # noqa: E402

voice, _ = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
voice = voice[:N]
mask = np.zeros(N, bool)
for c in T['cues']:
    mask[round(c['t0'] * SR):round(c['speech_end'] * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x ** 2) + 1e-20))
voice *= 10 ** (-19 / 20) / max(rms(voice[mask]), 1e-9)

BRAKE0, BRAKE1 = T['brake']
STOP = T['hard_stop']
dry1 = np.zeros((N, 2))
dry2 = np.zeros((N, 2))
fx = np.zeros((N, 2))
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(1500)


def sos(lo=None, hi=None, order=2):
    if lo and hi:
        return butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos')
    return butter(order, (lo or hi) / (SR / 2), 'high' if lo else 'low', output='sos')


def env(n, a, r):
    e = np.ones(n)
    na, nr = max(1, round(a * SR)), max(1, round(r * SR))
    na, nr = min(na, n), min(nr, n)
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


def put(buf, x, at, gain=1., pan=0.):
    i = round(at * SR)
    if i >= N or i < 0:
        return
    x = x[:N - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * gain * l
    buf[i:i + len(x), 1] += x * gain * r


def additive(f, dur, amps, a=.01, r=.05, vib=0.):
    n = round(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * f * t + (np.sin(2 * np.pi * 5.1 * t) * vib if vib else 0)
    x = sum(w * np.sin((k + 1) * ph) for k, w in enumerate(amps) if (k + 1) * f < SR / 2.2)
    return x * env(n, a, r)


ORGAN_FULL = [1, .7, .5, .42, .3, .22, .16, .12]
ORGAN_SOFT = [1, .32, .14, .06]


def organ(m, dur, full=False):
    return additive(m2f(m), dur, ORGAN_FULL if full else ORGAN_SOFT, .03, .09)


def flute(m, dur):
    x = additive(m2f(m), dur, [1, .15, .06], .012, .06)
    return x + rng.normal(0, .02, len(x)) * env(len(x), .01, .05)


def clarinet(m, dur):
    return additive(m2f(m), dur, [1, .05, .55, .05, .3, .05, .14], .01, .05)


def saw(m, dur, lp, a=.04, r=.12, vib=.01):
    f, n = m2f(m), round(dur * SR)
    t = np.arange(n) / SR
    ph = 2 * np.pi * f * t + np.sin(2 * np.pi * 5.4 * t) * vib
    x = sum((1 / k) * np.sin(k * ph) * (1 if k * f < SR / 2.2 else 0) for k in range(1, 18))
    x = sosfilt(sos(hi=lp), x)
    return x * env(n, a, r)


def spiccato(m, dur=.11):
    x = saw(m, dur, 2600, .004, .05, 0)
    return x


def horn(m, dur):
    return saw(m, dur, 1200, .14, .28, .02)


def glock(m):
    d = 1.0
    n = round(d * SR)
    t = np.arange(n) / SR
    f = m2f(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.2) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 7)) * .9


def bass_drum(at, buf=dry1, g=.85):
    n = round(1.1 * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (46 * t + 24 * (1 - np.exp(-t * 22)) / 22)) * np.exp(-t * 6)
    x += sosfilt(sos(hi=240), rng.normal(0, 1, n)) * np.exp(-t * 30) * .4
    put(buf, x, at, g)


def cymbal(t1, length):
    n = round(length * SR)
    x = sosfilt(sos(lo=3000), rng.normal(0, 1, n)) * np.linspace(0, 1, n) ** 2.4
    put(dry1, x, t1 - length, .28)


# ——— Harmonia ——————————————————————————————————————————————
CH = {'Fsm': (42, [66, 69, 73, 78]), 'D': (38, [62, 66, 69, 74]), 'Bm': (35, [59, 62, 66, 71]), 'Cs': (37, [61, 65, 68, 73]),
      'A': (45, [64, 69, 73, 76]), 'E': (40, [64, 68, 71, 76]), 'G': (43, [62, 67, 71, 74])}
P1, P2, P3 = ['Fsm', 'D', 'Bm', 'Cs'], ['Fsm', 'D', 'A', 'E'], ['Bm', 'G', 'D', 'A']
BAR_S, BEAT_S = 2., .5


def chord_at(t):
    if t >= BRAKE1:
        return P3[int((t - BRAKE1) // BAR_S) % 4]
    b = int(t // BAR_S)
    return (P2 if t >= 35 else P1)[b % 4]


# Arpejos e camadas aditivas, escritos a partir da grade.
step8 = .25
for k in range(int(STOP / step8)):
    t = k * step8
    if BRAKE0 - 1e-6 <= t < BRAKE1 - 1e-6:
        continue
    _, tones = CH[chord_at(t)]
    pat = [0, 2, 1, 3, 2, 1, 3, 2]
    i = pat[k % 8]
    put(dry1, organ(tones[i], .2), t, .34, -.2)
    if t >= 8:  # madeira entra em oitava
        put(dry1, flute(tones[(i + 1) % 4] + 12, .13), t, .1, .25)
trip = BEAT_S / 3
for k in range(int(STOP / trip)):
    t = k * trip
    if not (17 <= t < BRAKE0 or BRAKE1 + 8 <= t < STOP):
        continue
    _, tones = CH[chord_at(t)]
    put(dry1, clarinet(tones[(k * 2) % 4] - 12, trip * .78), t, .16, -.45)
six = BEAT_S / 2
for k in range(int(STOP / six)):
    t = k * six
    if not (26 <= t < BRAKE0 or BRAKE1 <= t < STOP):
        continue
    _, tones = CH[chord_at(t)]
    put(dry1, spiccato(tones[k % 4] + 12), t, .1 + .05 * (t >= 40), .35)
    if t >= 35 and k % 2 == 0:
        put(dry1, flute(tones[(k // 2) % 4] + 12, .09), t, .08, -.3)
# Baixos sustentados
for k in range(int(STOP / BAR_S)):
    t = k * BAR_S
    if BRAKE0 - .01 <= t < BRAKE1:
        continue
    bass, _ = CH[chord_at(t)]
    if t >= 8:
        put(dry1, saw(bass + 12, BAR_S * .96, 700), t, .22, -.1)
    if t >= 17:
        put(dry1, saw(bass, BAR_S * .98, 420, .05, .1), t, .24, .1)
# Golpes e pratos
for at, full in [(0., True), (17., False), (26., False), (35., False), (BRAKE1, True)]:
    bass_drum(at)
    if full:
        bass, tones = CH[chord_at(at + .01)]
        for m in tones + [bass + 12, bass]:
            put(dry1, organ(m, 1.6, True), at, .17)
for t1, l in [(17., 2.), (BRAKE0, 4.), (BRAKE1, 2.), (STOP, 3.2)]:
    cymbal(t1, l)
# Trompas e rufo final
for at, ms in [(74., [57, 61]), (76., [62, 66])]:
    for m in ms:
        put(dry1, horn(m, 2.0), at, .3, -.1)
for k in range(32):
    bass_drum(76 + k * (STOP - 76) / 32, g=.16 + .3 * k / 32)
# Freio: acorde único Dmaj9, sem arpejos
for m, g, pan in [(38, .3, -.1), (50, .22, .2), (62, .15, -.15), (66, .14, .1), (69, .12, 0), (73, .1, .3), (76, .11, -.3)]:
    put(dry1, saw(m, BRAKE1 - BRAKE0 + .2, 1500 if m > 45 else 500, .55, 1.2, .012), BRAKE0, g * 1.15, pan)
    if m > 45:
        put(dry1, organ(m, BRAKE1 - BRAKE0 + .2), BRAKE0, g * .7, pan * .6)
# Parada seca: corte do sinal seco em 15 ms; a reverberação continua.
i0, n15 = round(STOP * SR), round(.015 * SR)
dry1[i0:i0 + n15] *= np.linspace(1, 0, n15)[:, None]
dry1[i0 + n15:] = 0
# Coda: acorde suave sem resolver e figura de abertura em semínimas.
coda = [(47, .28, -.1), (59, .2, .1), (62, .14, -.2), (66, .1, .2), (73, .06, -.2)]
for m, g, pan in coda:
    put(dry2, organ(m, 24.0), STOP + .55, g * 1.05, pan)
for m, g, pan in [(74, .12, .2), (81, .08, -.2)]:
    put(dry2, saw(m, 13, 2200, .6, 1.4, .012), STOP + .55, g, pan)
for k, t in enumerate(np.arange(92, 104, BEAT_S)):
    _, tones = CH['Bm']
    put(dry2, organ(tones[[0, 2, 1, 3][k % 4]], .4), float(t), .22, .1)


def ir(size, seed):
    n = round((1.2 + 1.8 * size) * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(seed).normal(0, 1, (n, 2))
    r = r * np.exp(-t * 3.6 / (.55 + 1.5 * size))[:, None]
    r = sosfilt(sos(hi=4800), sosfilt(sos(lo=240), r, axis=0), axis=0)
    return r / np.sqrt(np.sum(r ** 2) / 2)


def rev(x, size, seed):
    h = ir(size, seed)
    return np.stack([fftconvolve(x[:, c], h[:, c], 'full')[:N] for c in (0, 1)], 1)


mus = dry1 + .55 * rev(dry1, .7, 1) + .25 * dry2 + .36 * rev(dry2, .78, 2)  # coda baixa para a parada seca soar

# Ambiência sintética: água e mata ao longe, sem fonte identificável.
n_amb = N
a = sosfilt(sos(lo=120, hi=2600), rng.normal(0, 1, (n_amb, 2)), axis=0)
slow = 1 + .25 * sosfilt(sos(hi=.6), rng.normal(0, 1, n_amb))
amb = a * slow[:, None]
# Efeitos: um glockenspiel por dígito que trava (STYLE §8).
for e in EV:
    if e.get('type') == 'lock':
        put(fx, glock(88), e['t'], 1.0)


def scale(buf, target):
    v, b = rms(voice[mask]), rms(buf[mask])
    if b > 1e-12:
        buf *= v * 10 ** (target / 20) / b


# Ducking 150/450 ms sob a fala, depois balanço nas janelas de fala.
d = np.zeros(N)
c = 1.
g = np.where(mask, 10 ** (-9 / 20), 1.)
fall, rise = .15 * SR, .45 * SR
for i in range(N):
    tau = fall if g[i] < c else rise
    c += (g[i] - c) / tau
    d[i] = c
mus *= d[:, None]
amb *= d[:, None]
scale(mus, -20.0)
scale(amb, -22.5)
fx *= 10 ** (-20 / 20) * (rms(voice[mask]) / max(rms(fx[fx.sum(1) != 0]), 1e-9))  # travamentos: nível fixo, sem elevar a fundo
env_o = eo.music_envelope(N, SR, T['outro']['t0'], T['outro']['duration'])
mus *= env_o[:, None]
amb *= env_o[:, None]
vr = rms(voice[mask])
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr)
mix = voice + mus + fx + amb
pk = float(np.max(np.abs(mix)))
if pk > .92:
    k = .92 / pk
    voice, mus, fx, amb, mix = voice * k, mus * k, fx * k, amb * k, mix * k
for name, x in [('narracao', voice), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)]:
    sf.write(P / f'audio/{name}.wav', x, SR, subtype='PCM_24')
rel = {n: 20 * np.log10(rms(x[mask]) / max(rms(voice[mask]), 1e-12)) for n, x in [('musica', mus), ('efeitos', fx), ('ambiencia', amb)]}
write('validation/sound-metrics.json', {'audio_sha256': {n: sha(P / f'audio/{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']}, 'relative_db_em_fala': rel, 'peak_pre_ajuste': pk})
print('Áudio OK; pico', round(pk, 3), rel)
