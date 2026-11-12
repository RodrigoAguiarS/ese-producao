"""Partitura, foley e ambiência originais por síntese (numpy/scipy); voz tratada; stems e mix.

Paleta do STYLE teardown: marimba, vibrafone, vidro, baixo redondo, kick sintético e percussão seca; foley como matéria
(cliques de plástico, tique por rótulo, chiado de caneta, whoosh, baque macio). Dois quase-silêncios reais (só ruído de sala).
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
BAR = 4 * BEAT
SC = {s['id']: s for s in T['scenes']}
S = [s['t0'] for s in T['scenes']]
SYN = T['sync']
LAND_T = [e['t'] for e in EV if e['type'] == 'land'][0]
RISE_T = [e for e in EV if e['type'] == 'rise'][0]
SILENCE = [(T['cues'][2]['speech_end'] + .12, RISE_T['t'] + RISE_T['dur'] - 1.0 - .04),   # depois do colapso da vida, antes da subida (J-cut para a cena 4)
           (T['cues'][5]['speech_end'] + .12, LAND_T - .10)]                              # antes do pouso das camadas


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
    l, r = np.sqrt((1 - pan) / 2) * 1.0, np.sqrt((1 + pan) / 2) * 1.0
    seg = x[s:s + (b - max(a, 0))] * gain
    buf[max(a, 0):b, 0] += seg * l
    buf[max(a, 0):b, 1] += seg * r


# ---------------------------------------------------------------- instrumentos
def marimba(f, d=.9, v=.6):
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / .30) + .38 * np.sin(2 * np.pi * 3.97 * f * t) * np.exp(-t / .07) + .10 * np.sin(2 * np.pi * 9.8 * f * t) * np.exp(-t / .025)
    y *= np.minimum(1, t / .003) * np.minimum(1, (d - t) / .05)
    return lp(y, 5200) * v


def vibe(f, d=2.6, v=.5):
    t = tt(d)
    trem = 1 + .14 * np.sin(2 * np.pi * 5.2 * t)
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / 1.5) + .22 * np.sin(2 * np.pi * 3.98 * f * t) * np.exp(-t / .5) + .08 * np.sin(2 * np.pi * 10.1 * f * t) * np.exp(-t / .2)) * trem
    y *= np.minimum(1, t / .006) * np.minimum(1, (d - t) / .2)
    return y * v


def glass(f, d=3.2, v=.4):
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 2.2) + .45 * np.sin(2 * np.pi * 2.756 * f * t) * np.exp(-t / 1.0) + .22 * np.sin(2 * np.pi * 5.404 * f * t) * np.exp(-t / .45) + .08 * np.sin(2 * np.pi * 8.93 * f * t) * np.exp(-t / .2)
    y *= np.minimum(1, t / .004) * np.minimum(1, (d - t) / .3)
    return y * v


def bass(f, d=1.4, v=.7):
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) + .34 * np.sin(2 * np.pi * 2 * f * t) + .14 * np.sin(2 * np.pi * 3 * f * t)
    y *= np.exp(-t / .9) * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .12)
    return lp(y, 900) * v


def kick(v=.8):
    d = .22
    t = tt(d)
    ph = 2 * np.pi * (45 * t + 75 * (1 - np.exp(-t / .03)) * .03)
    return np.sin(ph) * np.exp(-t / .07) * np.minimum(1, t / .002) * v


def clave(v=.4):
    t = tt(.09)
    return (np.sin(2 * np.pi * 2450 * t) * np.exp(-t / .016) + .4 * np.sin(2 * np.pi * 3900 * t) * np.exp(-t / .01)) * v


def hat(r, v=.2):
    n = r.standard_normal(int(.07 * SR))
    return hp(n, 6500) * np.exp(-tt(.07) / .018) * v


def label_tick(r, v=.5):      # tique por rótulo: plástico curto e seco
    t = tt(.05)
    y = hp(r.standard_normal(len(t)), 3000) * np.exp(-t / .004) * .7 + np.sin(2 * np.pi * 3600 * t) * np.exp(-t / .006) * .6 + np.sin(2 * np.pi * 1700 * t) * np.exp(-t / .012) * .4
    return y * v


def clack_plastic(r, p=1.0, v=.5):   # peça de plástico oca
    d = .10
    t = tt(d)
    y = hp(r.standard_normal(len(t)), 1200) * np.exp(-t / .004) * .8 + sum(a * np.sin(2 * np.pi * f * p * t) * np.exp(-t / tau) for f, a, tau in [(1150, .6, .022), (2250, .5, .013), (420, .5, .03)])
    return y * v


def pen_hiss(r, d=1.1, v=.35):    # chiado fino da caneta que desenha a cota
    n = hp(r.standard_normal(int(d * SR)), 4200)
    t = tt(d)
    return n * np.minimum(1, t / .08) * np.minimum(1, (d - t) / .25) * v * (.8 + .2 * np.sin(2 * np.pi * 18 * t))


def swoosh(r, d=1.4, v=.5, up=True):  # separação de camada / mergulho: ruído filtrado em varredura
    n = r.standard_normal(int(d * SR))
    out = np.zeros_like(n)
    blk = 480
    for i in range(0, len(n), blk):
        hi = min(len(n), i + blk)
        k = i / len(n)
        f = (300 + 3200 * (k if up else 1 - k) ** 1.4) + 150
        out[i:hi] = bp(n[max(0, i - 2400):hi], f * .6, f * 1.5)[-(hi - i):]
    env = np.sin(np.pi * tt(d) / d) ** 2
    return out * env * v / (np.abs(out).max() + 1e-9)


def thud(r, v=.9):
    d = .55
    t = tt(d)
    y = np.sin(2 * np.pi * (58 + 30 * np.exp(-t / .05)) * t) * np.exp(-t / .13) + lp(r.standard_normal(len(t)), 420) * np.exp(-t / .035) * .5
    return y * v


def steam(r, d=1.6, v=.4):
    n = hp(r.standard_normal(int(d * SR)), 2200)
    t = tt(d)
    return n * (np.minimum(1, t / .5) * np.minimum(1, (d - t) / .6)) * v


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


def note(inst, at, midi, d, vel, pan=0.0):
    f = mid(midi)
    fn = {'marimba': marimba, 'vibe': vibe, 'glass': glass, 'bass': bass}[inst]
    put(music, fn(f, d, vel), at, 1.0, pan)
    score.append(dict(t=round(at, 4), inst=inst, midi=midi, dur=d, vel=vel, pan=pan))


def drum(kind, at, vel):
    r = rng_for(kind, round(at, 3))
    x = {'kick': lambda: kick(vel), 'clave': lambda: clave(vel), 'hat': lambda: hat(r, vel)}[kind]()
    put(music, x, at, 1.0, {'kick': 0, 'clave': .25, 'hat': -.25}[kind])
    score.append(dict(t=round(at, 4), inst=kind, vel=vel))


def inside_silence(t, pad=0.0):
    return any(a - pad <= t < b + pad for a, b in SILENCE)


def beat_t(k):
    return k * BEAT


# harmonia: Dm9 – Bbmaj7 – F – C/E, dois compassos por acorde (D dórico). Cada seção escolhe densidade.
CH = [dict(root=38, pad=[50, 57, 64, 65], arp=[62, 69, 65, 72, 64, 69, 65, 71]),   # Dm9 (D3 A3 E4 F4)
      dict(root=34, pad=[46, 53, 60, 62], arp=[58, 65, 62, 69, 60, 65, 62, 67]),   # Bbmaj7
      dict(root=41, pad=[53, 60, 65, 69], arp=[60, 65, 69, 72, 64, 69, 72, 76]),   # F
      dict(root=36, pad=[52, 59, 67, 72], arp=[64, 67, 71, 72, 67, 71, 67, 64])]   # C/E
nb = int(T['duration'] / BEAT)
for k in range(nb):
    t = beat_t(k)
    ch = CH[(k // 8) % 4]
    sc_i = max(i for i, s in enumerate(S) if t >= s - 1e-6)
    if inside_silence(t, .05) or t >= 61 - 1e-6:
        continue
    st = (k % 8)
    if sc_i == 0 and t >= 1.55:                                    # hook: marimba em colcheias depois do primeiro movimento
        for h in range(2):
            tt_ = t + h * BEAT / 2
            if tt_ >= 1.55:
                note('marimba', tt_, ch['arp'][(st * 2 + h) % 8] - 12 + (12 if h else 0), .6, .30 + .06 * (tt_ > 4))
        if st == 0 and t >= 1.9:
            note('bass', t, ch['root'], BAR * .85, .45)
        if t >= 3.4 and k % 2 == 1:
            drum('clave', t, .25)
    elif sc_i == 1:                                                # fundo exposto: pad de vidro e colcheias esparsas
        if st == 0:
            for j, n_ in enumerate(ch['pad']):
                note('vibe', t + .02 * j, n_, BAR * 2 * .95, .22 - .02 * j, pan=(-.3 + .2 * j))
            note('bass', t, ch['root'], BAR * 1.8, .45)
        if st in (2, 5, 6):
            note('marimba', t, ch['arp'][st] , .8, .26, pan=.2)
    elif sc_i == 2:                                                # vida marinha: quintas de vibrafone, depois somem
        if k % 4 == 0 and t < SYN['colapso'] + .2:
            note('vibe', t, ch['arp'][st % 8] - 12, 2.2, .26, pan=-.15)
            note('vibe', t + .01, ch['arp'][st % 8] - 12 + 7, 2.2, .20, pan=.15)
        if st == 0 and t < SYN['colapso']:
            note('bass', t, ch['root'], BAR * .9, .38)
    elif sc_i == 3:                                                # ciclo da água: sinos de vidro que rareiam com as nuvens
        thin = np.clip((t - SYN['nuvens']) / (S[4] - SYN['nuvens']), 0, 1)
        keep = (k % 2 == 0) if thin < .35 else (k % 4 == 0) if thin < .7 else (k % 8 == 0)
        if keep:
            note('glass', t, [81, 76, 74, 79][(k // 2) % 4], 3.0, .30 * (1 - .5 * thin), pan=[-.4, .3, -.2, .4][(k // 2) % 4])
        if st == 0:
            note('bass', t, ch['root'], BAR * .9, .30)
    elif sc_i == 4:                                                # calor: kick e baixo redondos, 16ths que aceleram
        prog = np.clip((t - S[4]) / (S[5] - S[4]), 0, 1)
        if st in (0, 4):
            drum('kick', t, .72)
        if st == 0:
            note('bass', t, ch['root'] - 0, BAR * .85, .55)
        if st in (3, 7):
            note('bass', t, ch['root'] + 7, BEAT * 1.6, .40)
        for q in range(4 if prog < .5 else 4):
            if prog > .15 or q % 2 == 0:
                note('marimba', t + q * BEAT / 4, ch['arp'][(st + q) % 8], .35, .20 + .12 * prog, pan=.3 * (-1) ** q)
        if k % 2 == 1:
            drum('hat', t, .20)
    elif sc_i == 5:                                                # humanidade: colcheias de marimba, cliques de rota; tudo para quando as rotas param
        stop = [e['t'] for e in EV if e['type'] == 'route-stop'][0]
        if t < stop - .05:
            for h in range(2):
                note('marimba', t + h * BEAT / 2, ch['arp'][(st * 2 + h) % 8] - (12 if h == 0 else 0), .45, .28)
            if st in (0, 4):
                drum('kick', t, .55)
            if st == 0:
                note('bass', t, ch['root'], BAR * .8, .45)
        elif t < stop + .7 and st % 2 == 0:
            note('bass', t, ch['root'] - 12, 1.2, .35)
    elif sc_i == 6:                                                # a Terra continua: marimba solitária, pad de vidro, baixo
        land = [e['t'] for e in EV if e['type'] == 'land'][0]
        if t >= land + .1:
            if st == 0 or t < land + .8:
                for j, n_ in enumerate([50, 57, 62]):
                    note('glass', max(t, land + .12) + .03 * j, n_, 4.5, .20, pan=-.3 + .3 * j)
                note('bass', max(t, land + .12), 26, BAR * 1.8, .45)
            if st in (2, 6):
                note('marimba', t, [62, 69][(k // 4) % 2], 1.0, .30, pan=.2)
    else:                                                          # cena 8: pad sustentado, notas raras
        if st == 0:
            for j, n_ in enumerate([50, 57, 62, 66]):
                note('glass', t + .03 * j, n_, 4.8, .18, pan=-.35 + .23 * j)
            note('bass', t, 26, BAR * 1.9, .40)
        if st == 4 and k % 16 == 4:
            note('marimba', t, 74, 1.4, .24, pan=.25)

# o primeiro som depois de cada quase-silêncio é o mais importante: o baque do pouso e a abertura das nuvens
land_t = [e['t'] for e in EV if e['type'] == 'land'][0]
note('glass', land_t + .02, 74, 3.5, .30)

# ---------------------------------------------------------------- foley dos eventos da página
for e in EV:
    t, ty = e['t'], e['type']
    r = rng_for(ty, round(t, 3))
    if ty == 'lift':
        pan = .25 if e.get('layer') == 'cloud' else -.2
        put(fx, swoosh(r, e.get('dur', 1.9), .55, up=True), t, 1.0, pan)
        put(fx, clack_plastic(r, 1.0 if pan > 0 else .85, .55), t + .02, 1.0, pan)
        if pan > 0:
            drum('kick', t + .02, .7)
    elif ty == 'dive':
        put(fx, swoosh(r, 1.7, .55, up=False), t, 1.0, 0)
    elif ty == 'rise':
        # só o último 1,0 s da subida soa: o quase-silêncio vem antes (J-cut para a cena 4)
        d = e['dur']
        x = swoosh(r, d, .50, up=True)
        k0 = int((d - 1.0) * SR)
        x[:k0] = 0
        ramp = np.minimum(1, np.maximum(0, (np.arange(len(x)) - k0) / (.45 * SR)))
        put(fx, x * ramp, t, 1.0, 0)
    elif ty == 'tick':
        put(fx, label_tick(r, .55), t + .15, 1.0, float(np.clip((r.random() - .5) * .6, -.5, .5)))
    elif ty == 'pen':
        put(fx, pen_hiss(r, 1.1, .35), t, 1.0, 0)
    elif ty == 'steam':
        put(fx, steam(r, e.get('dur', 1.6), .30), t, 1.0, 0)
    elif ty == 'life-off':
        n_ = e['n']
        midi = [86, 84, 81, 79, 76, 74, 69, 62][n_]
        put(fx, marimba(mid(midi), .6, .30 * (1 - n_ * .07)), t, 1.0, [-.4, .3, -.2, .4, -.3, .2, -.1, 0][n_])
    elif ty == 'thin':
        pass
    elif ty == 'heat':
        d = e.get('dur', 3.8)
        tx = tt(d)
        f = 55 * 2 ** (tx / d * 1.0)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tx / .6) * np.minimum(1, (d - tx) / .4) * .28
        put(fx, y, t, 1.0, 0)
    elif ty == 'route-start':
        pass
    elif ty == 'exit':
        put(fx, swoosh(r, e.get('dur', 1.6), .40, up=True), t, 1.0, .2)
    elif ty == 'land':
        put(fx, thud(r, .95), t, 1.0, 0)
        for j, (dt, p, vv) in enumerate([(.07, 1.1, .5), (.17, 1.0, .35), (.27, .95, .22)]):   # resposta mecânica: três cliques que morrem, sem borracha
            put(fx, clack_plastic(rng_for('land', j), p, vv), t + dt, 1.0, 0)
# cliques das rotas (navios): uma pulsação irregular que para junto com os pontos
rs, rt = [e['t'] for e in EV if e['type'] == 'route-start'][0], [e['t'] for e in EV if e['type'] == 'route-stop'][0]
rr = rng_for('routes')
tk = rs + .25
while tk < rt:
    put(fx, clack_plastic(rr, .8 + rr.random() * .6, .28), tk, 1.0, float((rr.random() - .5) * 1.2))
    tk += .30 + rr.random() * .35
put(fx, clack_plastic(rr, .7, .45), rt, 1.0, 0)          # parada seca

# ---------------------------------------------------------------- ambiência: ruído de sala, bem baixo
r = rng_for('amb')
base = lp(r.standard_normal(N), 380, 2) + .25 * hp(lp(r.standard_normal(N), 2600, 2), 900, 2)
slow = 1 + .15 * np.sin(2 * np.pi * np.arange(N) / SR / 7.0)
for ch in range(2):
    amb[:, ch] = base * slow * (1 if ch == 0 else .96)
amb *= 0.012 / rms(amb[mask])

# ---------------------------------------------------------------- quase-silêncios: só ruído de sala
def gate(buf, a, b, fade=.06):
    i0, i1 = int(a * SR), int(b * SR)
    f = int(fade * SR)
    g = np.ones(N)
    g[i0:i1] = 0
    g[max(0, i0 - f):i0] = np.linspace(1, 0, i0 - max(0, i0 - f))
    g[i1:min(N, i1 + f)] = np.linspace(0, 1, min(N, i1 + f) - i1)
    buf *= g[:, None]

for a, b in SILENCE:
    gate(music, a, b)
    gate(fx, a, b)
    # o primeiro som depois é de propósito o mais importante: o baque e o início da subida

# ---------------------------------------------------------------- níveis relativos à voz nas janelas de fala (RMS) e ducking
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
fx[int((T['outro']['t0']) * SR):] *= 1.0

def scale_to(buf, target_db):
    cur = rms(buf[mask])
    if cur > 0:
        buf *= (vr * 10 ** (target_db / 20)) / cur

scale_to(music, -20.5)
scale_to(fx, -15.5)
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr)
# limitadores simples de pico por stem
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

metrics = dict(
    method='RMS nas janelas t0..speech_end de cada fala, relativo à voz', voice_rms_dbfs=db(vr),
    stems_during_speech_db={n: db(rms(b[mask]) / vr) for n, b in [('music', music), ('effects', fx), ('ambience', amb)]},
    silences=[{'t0': a, 't1': b, 'music_peak': float(np.abs(music[int(a * SR):int(b * SR)]).max()), 'fx_peak': float(np.abs(fx[int(a * SR):int(b * SR)]).max()),
               'voice_peak': float(np.abs(v[int(a * SR):int(b * SR)]).max()), 'ambience_rms_dbfs': db(rms(amb[int(a * SR):int(b * SR)])),
               'mix_rms_dbfs': db(rms(mix[int(a * SR):int(b * SR)]))} for a, b in SILENCE],
    first_sound_after_silence=[{'t': e['t'], 'type': e['type']} for e in EV if e['type'] in ('rise', 'land')],
    j_cut={'whoosh_into_scene4': True, 'scene4_t0': S[3], 'rise_event_t': [e['t'] for e in EV if e['type'] == 'rise'][0]},
    l_cut={'applied': False, 'note': 'os quase-silêncios são cortados com fade de 60 ms; sem cauda sobre o silêncio'}, score_events=len(score), foley_events=len(EV),
    voice_peak=float(np.abs(v).max()), mix_peak=float(np.abs(mix).max()), music_peak=float(np.abs(music).max()), effects_peak=float(np.abs(fx).max()),
    outro_events=[e for e in EV if e['type'].startswith('ese-')],
    audio_sha256={n: sha(P / 'audio' / f'{n}.wav') for n in ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']})
write('validation/sound-metrics.json', metrics)
write('audio/score-events.json', score)
print('Áudio ok. Níveis rel. à voz (dB):', {k: round(x, 1) for k, x in metrics['stems_during_speech_db'].items()}, '; pico mix', round(pk, 3), '; notas', len(score))
