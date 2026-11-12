import sys
import numpy as np
from scipy.signal import butter, sosfilt
from common import *
# Partitura em escada e foley sintéticos, originais deste episódio. Sem amostras externas.
SR = 48000; T = read('timeline.json'); EV = read('events.json')['ev']; DUR = T['duration']; N = round(DUR * SR)
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio')); import ese_outro_audio as eo
voice, _ = __import__('soundfile').read(P / 'audio/narracao-raw.wav', always_2d=True)
voice = voice[:N]; mask = voice_mask(T, N)
voice *= 10 ** (-19 / 20) / max(rms(voice[mask]), 1e-9)
S0 = [s['t0'] for s in T['scenes']]; S1 = [s['t1'] for s in T['scenes']]
BPM = 84; BEAT = 60 / BPM; BAR = BEAT * 4
rng = np.random.default_rng(11)


def sc(f, lo=None, hi=None, order=2):
    if lo and hi: return butter(order, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos')
    if lo: return butter(order, lo / (SR / 2), 'high', output='sos')
    return butter(order, hi / (SR / 2), 'low', output='sos')


def filt(x, lo=None, hi=None): return sosfilt(sc(0, lo, hi), x)


def wn(d, seed):
    return np.random.default_rng(seed).standard_normal(round(d * SR))


def pluck(f, d=1.6, bright=.5, seed=1):  # Karplus-Strong
    n = max(2, int(SR / f)); L = round(d * SR); r = np.random.default_rng(seed)
    b = r.standard_normal(n); b = filt(b, hi=SR * .1 + 9000 * bright) if n > 64 else b
    x = np.zeros(L); x[:n] = b
    dec = .996 - .004 * (1 - bright)
    for i in range(n, L): x[i] = dec * .5 * (x[i - n] + x[i - n + 1 if i - n + 1 < L else i - n])
    return x / max(np.abs(x).max(), 1e-6) * np.minimum(1, (d - np.arange(L) / SR) / .05)


def env(d, a=.003, dec=8.):
    t = np.arange(round(d * SR)) / SR
    return np.minimum(1, t / a) * np.exp(-t * dec)


def bell(f, d=2.2, ratios=(1, 2.76, 5.4), gains=(1, .4, .16)):
    t = np.arange(round(d * SR)) / SR
    return sum(g * np.sin(2 * np.pi * f * r * t) * np.exp(-t * (1.8 + r * .9)) for r, g in zip(ratios, gains))


def toy(f, d=1.2):
    t = np.arange(round(d * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + .45 * np.sin(2 * np.pi * f * 3.01 * t) + .18 * np.sin(2 * np.pi * f * 7.1 * t)) * np.exp(-t * 4.5)


def bass(f, d=.9):
    t = np.arange(round(d * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2 * t)) * np.minimum(1, t / .008) * np.exp(-t * 3.2)


# D menor natural: uma escada por cena (grau da tríade sobe com a régua)
SCALE = [0, 2, 3, 5, 7, 8, 10]
ROOTS = [0, 1, 2, 3, 4, 5, 6, 7]  # graus por cena
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)
BASE = 50  # D3


def chord(deg):
    o = deg // 7; d = deg % 7
    notes = [SCALE[(d + i) % 7] + 12 * ((d + i) // 7) for i in (0, 2, 4)]
    return [BASE + 12 * o + n for n in notes]


mus = np.zeros((N, 2)); fx = np.zeros((N, 2)); amb = np.zeros((N, 2))


def scene_at(t):
    for i, (a, b) in enumerate(zip(S0, S1)):
        if a <= t < b: return i
    return 7


bar = 0; t = 0.
while t < DUR - 3:
    sn = scene_at(t + .01); deg = ROOTS[sn]; c = chord(deg); notes = c + [c[0] + 12]
    if sn == 0:
        if int(t / BAR) % 1 == 0:
            add(mus, toy(m2f(notes[bar % 4] + 12)), t + BEAT, .55, pan=-.2)
    elif sn in (1, 2, 3, 4):
        vel = {1: .75, 2: .9, 3: 1, 4: .78}[sn]
        for i in range(8):
            at = t + i * BEAT / 2
            n = notes[[0, 1, 2, 3, 2, 3, 1, 2][i]] + (12 if sn == 3 and i % 4 == 3 else 0)
            add(mus, pluck(m2f(n), 1.2, .55, seed=bar * 9 + i), at, .36 * vel, pan=(-.25 if i % 2 else .25))
        add(mus, bass(m2f(c[0] - 12), 1.5), t, .75 * vel)
        add(mus, bass(m2f(c[0] - 12), .9), t + 2 * BEAT, .62 * vel)
        if sn >= 2:
            for i in range(4):
                s = filt(wn(.2, bar * 31 + i), 90, 700) * env(.2, .002, 24)
                add(mus, s, t + i * BEAT, .34 * vel)
            for i in range(8):
                s = filt(wn(.08, bar * 7 + i), lo=5200) * env(.08, .001, 38)
                add(mus, s, t + i * BEAT / 2, .08 * vel, pan=.1)
    elif sn == 5:
        add(mus, bell(m2f(notes[bar % 3] + 12)), t, .36, pan=.15)
        add(mus, bass(m2f(c[0] - 12), 2.4), t, .45)
    elif sn == 6:
        for i in (0, 3, 6):
            add(mus, pluck(m2f(notes[(bar + i) % 4]), 1.4, .4, seed=bar + i), t + i * BEAT / 2, .3, pan=-.15)
        add(mus, bass(m2f(c[0] - 12), 1.8), t, .48)
    bar += 1; t += BAR
# escada final: uma nota por degrau (cena 8)
LAD = [p for p in EV if p['type'] == 'pluck']
for i, p in enumerate(LAD):
    add(mus, pluck(m2f(BASE + 7 * 12 + [0, 2, 3, 5, 7][min(i, 4)]), 2, .6, seed=40 + i), p['t'], .52)
# silêncio de música: antes de "A Flórida" e antes da pergunta
def rest(a, b, x):
    s0, s1 = int(a * SR), int(b * SR); w = 800
    gain = np.ones(N); gain[s0:s1] = 0; gain[max(0, s0 - w):s0] = np.linspace(1, 0, min(w, s0)); gain[s1:s1 + w] = np.linspace(0, 1, w)
    return x * gain[:, None]
mus = rest(S0[3] + 4.1, S0[3] + 4.75, mus); q = next(c['t0'] for c in T['cues'] if c['display'] == 'question')
mus = rest(q - .85, q - .05, mus)
# ambiência por cena, com crossfade (bandas altas muito baixas sob a voz)
BED = [(120, 900, 1.0), (160, 1100, .9), (90, 800, 1.0), (45, 420, 1.2), (250, 1500, .7), (60, 650, 1.1), (110, 900, 1.0), (70, 700, .8)]
base = filt(wn(DUR, 3), hi=2300)
for i, (lo, hi, g) in enumerate(BED):
    x = filt(base, lo, hi) * g; w = np.zeros(N); a, b = int(S0[i] * SR), int(min(S1[i], DUR) * SR); fade = int(.9 * SR)
    w[a:b] = 1; w[max(0, a - fade):a] = np.linspace(0, 1, a - max(0, a - fade)); w[b:min(N, b + fade)] = np.linspace(1, 0, min(N, b + fade) - b)
    lfo = 1 + .25 * np.sin(2 * np.pi * (.07 + .01 * i) * np.arange(N) / SR)
    pan = np.column_stack([np.sqrt(.6 - .1 * (i % 2)), np.sqrt(.4 + .1 * (i % 2))])
    amb += (x * w * lfo)[:, None] * pan
# foley por material


def fxs(e, i):
    tp = e['type']; d = float(e.get('dur', 0)); r = hash_i(i)
    if tp == 'ice-crack':
        n = filt(wn(.26, i), 700, 5200) * env(.26, .001, 26); return n, .85
    if tp == 'melt':
        t = np.arange(int(1.9 * SR)) / SR; return np.sin(2 * np.pi * (260 + 160 * t) * t) * np.exp(-t * .9) * .4, .9
    if tp == 'drip':
        t = np.arange(int(.32 * SR)) / SR; return np.sin(2 * np.pi * (820 - 900 * t) * t) * np.exp(-t * 15), .8
    if tp in ('fill', 'sea', 'rumble', 'current'):
        lo, hi = {'fill': (240, 1200), 'sea': (130, 700), 'rumble': (32, 180), 'current': (45, 300)}[tp]
        n = filt(wn(d, i), lo, hi); t = np.arange(len(n)) / SR
        return n * np.minimum(1, t / .7) * np.minimum(1, (d - t) / 1.2), {'fill': .9, 'sea': .26, 'rumble': 1.25, 'current': .5}[tp]
    if tp == 'stack':
        n = filt(wn(.3, i), 150, 900) * env(.3, .003, 16); return n, .8
    if tp == 'pin':
        return bell(1500 + r * 500, .4, (1, 3.2), (1, .4)), .34
    if tp == 'bell':
        return bell(640, 1.8), .24
    if tp == 'crane':
        n = filt(wn(1.4, i), 80, 400) * env(1.4, .1, 2.2); return n, .24
    if tp == 'creak':
        t = np.arange(int(.9 * SR)) / SR; return np.sin(2 * np.pi * (120 + 40 * np.sin(t * 17)) * t) * np.exp(-t * 3) * .5, .7
    if tp == 'board':
        n = filt(wn(.32, i), 250, 2400) * env(.32, .01, 8); return n, .7
    if tp == 'step':
        n = filt(wn(.1, i), 100, 700) * env(.1, .002, 34); return n, .55
    if tp == 'pop':
        return np.sin(2 * np.pi * 980 * np.arange(int(.05 * SR)) / SR) * env(.05, .001, 70), .28
    if tp == 'ray':
        return bell(1320, .7, (1, 2.01), (1, .3)), .26
    if tp == 'salt':
        n = filt(wn(1.6, i), 1000, 3200) * np.minimum(1, np.arange(int(1.6 * SR)) / SR / .3) * np.exp(-np.arange(int(1.6 * SR)) / SR * 1.1); return n, .3
    if tp == 'river':
        n = filt(wn(1.8, i), 280, 1100) * np.exp(-np.arange(int(1.8 * SR)) / SR * 1.4); return n, .45
    return None, 0


def hash_i(i): return float(np.modf(np.sin(i * 12.9898) * 43758.5453)[0]) % 1


for i, e in enumerate(EV):
    if e['type'].startswith('ese-') or e['type'] == 'pluck': continue
    s, g = fxs(e, i)
    if s is not None: add(fx, s, float(e['t']), g, pan=(hash_i(i + 1) - .5) * .5)
# níveis relativos à voz, medidos só na fala
mus = scale_relative(mus, voice, mask, -15.5); fx = scale_relative(fx, voice, mask, -17); amb = scale_relative(amb, voice, mask, -17.5)  # -5 dB de ducking depois
# ducking 150 ms / 450 ms sob a fala
d = np.ones(N); down = 10 ** (-5 / 20)
fall, rise = int(.15 * SR), int(.45 * SR)
g = np.where(mask, down, 1.); s = np.zeros(N); c = 1.
for i in range(N):
    tau = fall if g[i] < c else rise
    c += (g[i] - c) / tau; s[i] = c
mus *= s[:, None]; amb *= s[:, None]
env_o = eo.music_envelope(N, SR, T['outro']['t0'], T['outro']['duration'])
mus *= env_o[:, None]; amb *= env_o[:, None]
vr = rms(voice[mask])
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr)
mix = voice + mus + fx + amb
pk = max(safe_peak(mix), 1e-9)
if pk > .89:
    k = .89 / pk; voice, mus, fx, amb, mix = voice * k, mus * k, fx * k, amb * k, mix * k
for name, x in [('narracao', voice), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)]:
    save_wav(f'audio/{name}.wav', x)
write('validation/sound-metrics.json', {'audio_sha256': {n: sha(P / 'audio' / f'{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']},
                                        'relative_db': {n: db(rms(x[mask]) / max(rms(voice[mask]), 1e-9)) for n, x in [('musica', mus), ('efeitos', fx), ('ambiencia', amb)]}, 'peak': pk})
print('Áudio OK; pico pré-ajuste', round(pk, 3))
