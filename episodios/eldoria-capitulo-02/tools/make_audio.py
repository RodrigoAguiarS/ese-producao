"""Som do Capítulo 2 (autoral): partitura chiptune original + foley sintetizado + ambiência + voz, a partir de timeline.json e events.json.

Forma (TREATMENT §7): uma voz (Kael, pulso 25 %) → floresta (flautim e harpa em pulso 12,5 %) → o arpejo de Iros (triângulo) →
o staccato de Nara (pulso 12,5 %) um tempo e meio fora de fase → camadas saem a cada degrau de paleta → SILÊNCIO → rosnado e ostinato →
batalha com as três vozes no mesmo compasso (quebra de um tempo no "SEM EFEITO!", tom sobe no ataque de Ignira) → sinos da runa →
SILÊNCIO → seis sinos → o motivo da série em sol dórico (Sol–Si♭–Dó–Ré · Fá–Ré) termina na dominante sem resolver; pad grave sob a pergunta.
Som orgânico: o rosnado/hálito do lobo. Silêncios reais (todos os stems zerados): 55,3–55,9 s e 88,0–88,5 s.
Níveis por RMS nas janelas de fala (t0–speech_end): música −20 dB, efeitos −17 dB, ambiência −23 dB em relação à voz.
"""
import sys
import numpy as np
import soundfile as sf

from common import *
from chip import *

sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio'))
import ese_outro_audio as eo

TL = read('timeline.json'); EVS = read('events.json')['ev']
DUR = TL['duration']; N = int(round(DUR * SR)); T0_OUTRO = TL['outro']['t0']
SIL = [(55.3, 55.9), (88.0, 88.5)]
BEAT = .5
G2, D3, G3, A3, Bb3, C4, D4, E4, F4, G4, A4, Bb4, C5, D5, E5, F5, G5 = 43, 50, 55, 57, 58, 60, 62, 64, 65, 67, 69, 70, 72, 74, 76, 77, 79


def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    x = {'tri': lambda: tri(f, d, vol, **k), 'p12': lambda: pulse(f, d, .125, vol, **k), 'p25': lambda: pulse(f, d, .25, vol, **k),
         'p50': lambda: pulse(f, d, .5, vol, **k), 'bell': lambda: bell(f, d, vol), 'flute': lambda: flute(f, d, vol)}[inst]()
    put(buf, x, t, 1., pan)


mus = np.zeros((N, 2))
# A — Kael sozinho: o motivo em pulso 25 % sobre um pedal grave (2,4–10)
for t0, m, d in [(2.6, G4, .9), (3.6, Bb4, .9), (4.6, C5, .9), (5.6, D5, 1.4), (7.0, F5, .45), (7.5, D5, 1.1)]: note(mus, t0, m, d, 'p25', .16, .1, vib=.006)
for t0 in np.arange(3.0, 10, 1.): note(mus, t0, G2 if int(t0) % 2 else D3 - 12, .9, 'tri', .3, r=.3, s=.7)
# B — a trilha no mapa: flautim + baixo + acorde em pulso 50 % (10–15,4); portal: acorde sustentado e brilho (15,4–20)
CH = [(G2, [G3, Bb3, D4]), (41, [F4 - 12, A3, C4]), (48, [C4, E4, G4 - 12 + 12]), (G2, [G3, Bb3, D4])]
FL = [(10.0, G4, .9), (11.0, A4, .45), (11.5, Bb4, .45), (12.0, D5, .9), (13.0, C5, .45), (13.5, Bb4, .45), (14.0, A4, .9), (15.0, G4, 1.2)]
for t0, m, d in FL: note(mus, t0, m, d, 'flute', .15, .2)
for bar in range(5):
    b0 = 10 + bar * 2; root, ch = CH[bar % 4]
    for b in range(4): note(mus, b0 + b * BEAT, root if b % 2 == 0 else root + 7, .45, 'tri', .34)
    for i in range(4): note(mus, b0 + i * .5, ch[i % 3], .4, 'p50', .035, -.3)
for m in (G3, Bb3, D4): note(mus, 15.4, m, 4.4, 'p50', .03, -.2, r=.8, s=.8)
note(mus, 15.4, G2, 4.4, 'tri', .3, r=.8, s=.8)
for i in range(16): note(mus, 15.9 + i * .25, [G4, Bb4, D5, G5][i % 4], .2, 'p12', .05, .35)
# C — floresta: harpa em pulso 12,5 % (arpejos de semicolcheia) e pedal; Iros entra em 28,5; Nara em 38,8 fora de fase
HARP = [[G3, Bb3, D4, G4], [C4, E4, G4, C5], [41 + 12, A3, C4, F4], [G3, Bb3, D4, G4]]
def harp(t0, t1, vol=.06):
    for bar in range(int((t1 - t0) / 2 + .99)):
        ch = HARP[bar % 4]
        for i in range(16):
            tt0 = t0 + bar * 2 + i * .125
            if tt0 >= t1: break
            note(mus, tt0, ch[[0, 1, 2, 3, 2, 1][i % 6]], .2, 'p12', vol, -.25, r=.1, s=.5)
        if t0 + bar * 2 < t1: note(mus, t0 + bar * 2, ch[0] - 12, 1.9, 'tri', .28, r=.4, s=.6)
harp(20, 38); harp(38, 50.7, .05)
IROS = [D5, A4, F5, D5, C5, G4, E5, C5]
for k, t0 in enumerate(np.arange(28.5, 52.7, .25)): note(mus, t0, IROS[k % 8] + (0 if (k // 8) % 2 == 0 else -2), .18, 'tri', .14, .3, r=.06, s=.6)
for k, t0 in enumerate(np.arange(38.75 + .75, 51.7, .5)): note(mus, t0, [G5, F5, D5, Bb4][k % 4], .07, 'p12', .09, -.45, r=.02, s=1.)
for t0 in np.arange(50.0, 55.3, 1.): note(mus, t0, 31, 1.0, 'p50', .05, r=.3, s=.8); note(mus, t0, 38, 1.0, 'p50', .03, r=.3, s=.8)   # drone
# D — o lobo (55,9–64): ostinato de ruído crescendo, baixo cromático subindo
for i, t0 in enumerate(np.arange(56.0, 62.8, .25)):
    g = .25 + .75 * (t0 - 56) / 6.8
    put(mus, noise(.08, 7000, .12 * g, .03), t0, 1., -.2 if i % 2 else .2)
    if i % 4 == 0: note(mus, t0, 31 + min(7, int((t0 - 56) / 1)), 1.0, 'tri', .3 * g, r=.2)
# E — batalha (64–78): três vozes presas no mesmo compasso
BCH = [[G3, Bb3, D4], [F4 - 12, A3, C4], [Bb3 - 12 + 12, D4, F4], [D4 - 12 + 12, F4, A4]]
KLEAD = [[G4, None, Bb4, C5, D5, None, C5, Bb4], [A4, None, C5, None, F5, E5, D5, C5], [Bb4, None, D5, F5, G5, None, F5, D5], [A4, Bb4, A4, F4, D4, None, None, None]]
def battle(t0, t1, vol=1., up=0, thin=False):
    for bar in range(int(np.ceil((t1 - t0) / 2))):
        b0 = t0 + bar * 2; ch = [m + up for m in BCH[bar % 4]]
        for i in range(16):
            x0 = b0 + i * .125
            if x0 >= t1: break
            if i % 2 == 0: note(mus, x0, ch[(i // 2) % 3] + 12, .1, 'p12', .055 * vol, -.4, r=.02, s=1.)          # Nara: staccato
            if i % 2 == 1 and not thin: note(mus, x0, ch[(i // 2) % 3] + 24, .1, 'tri', .1 * vol, .35)                # Iros: arpejo
            if i % 4 == 0: put(mus, kick(.45 * vol), x0)
            if i % 8 == 4: put(mus, snare(.22 * vol), x0)
            if i % 2 == 0: put(mus, hat(.05 * vol), x0, 1., .4)
            if i % 2 == 0: note(mus, x0, ch[0] - 12 + (7 if i % 4 == 2 else 0) - 12, .12, 'tri', .38 * vol)
        if not thin:
            for i, m in enumerate(KLEAD[bar % 4]):
                if m and b0 + i * .25 < t1: note(mus, b0 + i * .25, m + up, .23, 'p50', .1 * vol, .15, vib=.006)          # Kael: melodia
battle(64.0, 67.0, .8, thin=True)
battle(67.5, 69.15, .55, thin=True)
battle(69.15, 74.95, 1.)
for i in range(8): note(mus, 74.95 + i * .125, [A4, C5, E5, A5 if False else 81][i % 4] + 0, .12, 'p25', .08, .2)
battle(75.95, 77.95, 1.15, up=2)                                     # o tom sobe um tom no golpe de Ignira
for m in (A3, C5 + 2 - 2, E5): note(mus, 76.0, m + 0, 2.0, 'p50', .04, r=1.2, s=.7)
# F — a runa (78–88): pedal de pedra e o motivo em sino com o ouro nos sulcos
for t0 in np.arange(78.0, 88.0, 2.): note(mus, t0, 31, 2.0, 'tri', .22, r=.6, s=.6)
for t0, m in [(83.8, G4), (84.8, Bb4), (85.8, C5), (86.8, D5)]: note(mus, t0, m, 1.2, 'bell', .32)
# G — as Seis Chamas (88,5–105): o motivo em sino, termina na dominante (Ré) sem resolver; pad grave sob a pergunta
for t0, m, d in [(90.6, G4, .9), (91.6, Bb4, .9), (92.6, C5, .9), (93.6, D5, 1.6), (95.2, F5, .5), (95.7, D5, 2.0)]: note(mus, t0, m, d, 'bell', .26)
for t0 in np.arange(89.0, 97.0, 2.): note(mus, t0, 31, 2.0, 'tri', .2, r=.6, s=.6)
pad = np.zeros((N, 2))
for m in (31, 38, 43): put(pad, tri(mtof(m), DUR - 96.8, .3, r=1.5, s=1.), 96.8)
mus += lp(pad, 260, 4)
mus = echo(mus)

def window_mask(spans, fade=.01):
    m = np.ones(N)
    for a, b in spans:
        ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
        m[ia:ib] = 0; m[max(0, ia - f):ia] *= np.linspace(1, 0, ia - max(0, ia - f)); m[ib:ib + f] *= np.linspace(0, 1, len(m[ib:ib + f]))
    return m[:, None]
mus *= window_mask([(67.0, 67.5)])   # a quebra de um tempo no "SEM EFEITO!"
# camadas saem por degrau (cena 6): a música inteira desce junto com a tabela
for a, g in ((50.7, .8), (51.7, .6), (52.7, .45), (53.7, .3)):
    mus[int(a * SR):int(55.3 * SR)] *= g / ([1, .8, .6, .45][[50.7, 51.7, 52.7, 53.7].index(a)])

# ============ FOLEY E AMBIÊNCIA ============
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
for e in EVS:
    ty, t0, d, v = e['type'], e['t'], e.get('d', 0), e.get('v', 1.)
    if ty.startswith('ese-'): continue
    if ty == 'wind': put(amb, bed(d, 200, 900, .25 * v, .5, .13), t0)
    elif ty == 'forestwind': put(amb, mixs(bed(d, 150, 700, .22, .5, .08), bed(d, 1500, 4000, .04, .6, .3, 2)), t0)
    elif ty == 'windfall': x = bed(d, 150, 700, .22, .3, .08); put(amb, x * np.linspace(1, 0, len(x)) ** 1.5, t0)
    elif ty == 'growl': put(fx, growl(d, .55 * v), t0)
    elif ty == 'eyes': put(fx, crush(tri(mtof(86), .3, .12, r=.2), 6, 22050), t0, 1., .2); put(fx, crush(tri(mtof(85), .3, .12, r=.2), 6, 22050), t0 + .06, 1., -.2)
    elif ty == 'mosaic':
        for i in range(6): put(fx, blip(1200 - i * 120, .03, .1), t0 + i * .06)
    elif ty == 'river': put(amb, bed(d, 400, 2500, .18, .2, .7, 1), t0, 1., .2)
    elif ty == 'birds':
        for k in rng.uniform(0, d, int(d * 1.3)):
            f0 = rng.uniform(2600, 3800)
            for j in range(rng.integers(2, 4)): put(amb, np.sin(2 * np.pi * (f0 + 600 * np.sin(np.linspace(0, 3, int(.07 * SR)))) * tt(.07)) * np.hanning(int(.07 * SR)) * .05 * v, t0 + k + j * .09, 1., rng.uniform(-.7, .7))
    elif ty == 'leather': put(fx, lp(noise(.15, 20000, .25, .06), 2200), t0)
    elif ty == 'buckle': put(fx, metal(2400, .12, .35), t0); put(fx, lp(noise(.1, 20000, .2, .04), 2500), t0 + .08)
    elif ty == 'ember': put(fx, crush(tri(mtof(86), .5, .18, r=.35), 6, 22050), t0); put(fx, whoosh(.4, .2, 300, 1500), t0)
    elif ty == 'glove': put(fx, lp(noise(.18, 20000, .3, .08), 1600), t0)
    elif ty == 'window': put(fx, whoosh(.25, .25, 800, 3000), t0)
    elif ty == 'step':
        s = e.get('surf'); x = lp(noise(.07, 20000, .45 * v, .02), {'stone': 1400, 'grass': 900, 'moss': 600}[s])
        if s == 'stone': x = mixs(x, np.r_[np.zeros(int(.12 * SR)), x * .25])
        put(fx, x, t0, 1., -.1)
    elif ty == 'shimmer':
        for i, m in enumerate([79, 82, 86, 91]): put(fx, crush(tri(mtof(m), .14, .22), 6, 22050), t0 + i * .05)
    elif ty == 'mushblip': put(fx, crush(tri(mtof([79, 82, 86, 89, 91][e['n']]), .18, .16, r=.12), 6, 22050), t0, 1., rng.uniform(-.5, .5))
    elif ty == 'runepulse': put(fx, mixs(lp(pulse(110, .6, .5, .1, r=.3, s=1.), 500), crush(tri(mtof(81), .5, .1, r=.3), 6, 22050)), t0)
    elif ty == 'drips':
        for k in rng.uniform(0, d, int(d * 1.4)): put(amb, np.sin(2 * np.pi * rng.uniform(1500, 2600) * tt(.05)) * np.exp(-tt(.05) / .012) * .08, t0 + k, 1., rng.uniform(-.7, .7))
    elif ty == 'runehum': put(fx, mixs(lp(pulse(98, d, .5, .08, r=.4, s=1.), 400), bed(d, 2000, 5000, .015, .6, 4)), t0)
    elif ty == 'rustle': put(fx, lp(noise(.3, 20000, .22, .15), 2500), t0)
    elif ty == 'cast':
        k = .5 if e.get('small') else 1.
        for i, m in enumerate([81, 84, 88, 93]): put(fx, crush(tri(mtof(m), .12, .2 * k), 6, 22050), t0 + i * .04, 1., .3)
        put(fx, whoosh(.5, .25 * k, 600, 4000), t0)
    elif ty == 'textblip': put(fx, blip({'iros': 980, 'nara': 760}[e['who']], .035, .15, .25), t0)
    elif ty == 'whiz': put(fx, mixs(whoosh(.25, .5, 1500, 5000), sweep(2400, 1200, .2, .08, .25)), t0)
    elif ty == 'thunk': put(fx, mixs(thump(1.0, 90, .2), lp(noise(.08, 16000, .5, .02), 2500)), t0)
    elif ty == 'quiver':
        t_ = tt(.5); put(fx, crush(np.sign(np.sin(2 * np.pi * 180 * t_)) * np.exp(-t_ / .12) * .12, 6, 11025), t0)
    elif ty == 'tilt': put(fx, whoosh(d, .25, 300, 1200), t0)
    elif ty == 'bowcreak':
        n = int(.4 * SR); x = lp(np.cumsum(rng.standard_normal(n)) * .01, 600); x = x / (np.abs(x).max() + 1e-9) * (.5 + .5 * np.sin(2 * np.pi * 14 * tt(.4))); put(fx, crush(x * .2, 8, 11025), t0)
    elif ty == 'birdsstop': pass
    elif ty == 'mushoff': put(fx, crush(tri(mtof([91, 89, 86, 84, 82, 79, 77, 74][e['n'] % 8]), .16, .14, drop=.25, r=.1), 6, 16000), t0, 1., rng.uniform(-.5, .5))
    elif ty == 'bitdrop': put(fx, sweep(440 / 2 ** (e['n'] - 1), 220 / 2 ** (e['n'] - 1), .22, .3, .5), t0)
    elif ty == 'paw': put(fx, mixs(thump(1.4, 40, .5), lp(noise(.2, 16000, .3, .05), 500)), t0)
    elif ty == 'breath':   # hálito da criatura: ruído filtrado, sem bitcrush (o som orgânico do capítulo)
        n = int(1.0 * SR); x = bp(rng.standard_normal(n), 150, 700) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * .3; put(fx, x, t0)
    elif ty == 'silence': pass
    elif ty == 'heavystep': put(fx, mixs(thump(1.3, 36, .45), lp(noise(.12, 16000, .25, .04), 400)), t0)
    elif ty == 'snarl': put(fx, growl(.9, .7, 70), t0)
    elif ty == 'roar':
        x = growl(d, 1., 62) + crush(sweep(300, 120, d, .15, .5), 6, 11025); put(fx, x, t0)
    elif ty == 'swirl': put(fx, mixs(sweep(150, 1800, 1.1, .35, .25), whoosh(1.1, .4, 300, 6000)), t0)
    elif ty == 'battle': pass
    elif ty == 'appear':
        for i, m in enumerate([67, 62, 55]): put(fx, blip(mtof(m + 12), .08, .25), t0 + i * .08)
    elif ty in ('join', 'join2'):   # fanfarra de aliado
        seq = [74, 79, 83, 86] if ty == 'join' else [76, 81, 84, 88]
        for i, m in enumerate(seq): put(fx, crush(pulse(mtof(m), .09 if i < 3 else .3, .25, .2), 6, 22050), t0 + i * .07)
    elif ty == 'cursor': put(fx, blip(1100, .03, .22), t0)
    elif ty == 'select': put(fx, blip(880, .04, .28), t0); put(fx, blip(1320, .06, .28), t0 + .05)
    elif ty == 'hop': put(fx, crush(tri(400, .1, .28, drop=-1.), 6, 16000), t0)
    elif ty == 'bowdraw':
        n = int(.3 * SR); put(fx, crush(lp(rng.standard_normal(n), 900) * np.linspace(0, .18, n), 8, 11025), t0)
    elif ty == 'passthrough': put(fx, whoosh(.35, .35, 3000, 300), t0)
    elif ty == 'nodmg':
        for k in (0, .17): put(fx, blip(110, .12, .28, .25), t0 + k)
    elif ty == 'runecircle':
        for i, m in enumerate([69, 72, 76, 81, 84]): put(fx, crush(tri(mtof(m), .25, .16), 6, 22050), t0 + i * .05)
        put(fx, lp(pulse(82, 1.2, .5, .12, r=.6, s=1.), 500), t0)
    elif ty == 'pin': put(fx, mixs(metal(600, .5, .5), thump(.8, 60)), t0)
    elif ty == 'enchant':
        for i in range(8): put(fx, crush(tri(mtof(84 + (i % 4) * 3), .06, .12), 6, 22050), t0 + i * .06, 1., .3 - i * .08)
    elif ty == 'hit': put(fx, crush(mixs(thump(1.1, 70, .25), noise(.15, 9000, .4, .04)), 6, 11025), t0); put(fx, crush(tri(mtof(91), .1, .15), 6, 22050), t0)
    elif ty == 'charge': put(fx, mixs(sweep(200, 1600, .95, .25, .25), noise(.95, 20000, .05, 9)), t0)
    elif ty == 'slash': put(fx, mixs(metal(1500, .6, .9), whoosh(.3, .6, 4000, 800), thump(1.3, 45)), t0)
    elif ty == 'dissolve':
        for k in np.arange(0, d, .07): put(fx, blip(mtof(rng.choice([86, 89, 91, 93, 98])), .04, .1, .125), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'motes':
        for k in np.arange(0, d, .25): put(fx, crush(tri(mtof(rng.choice([86, 91, 93])), .2, .05, r=.15), 6, 22050), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'burn': put(fx, mixs(lp(noise(d, 20000, .15, 9), 1500) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) , whoosh(d, .2, 300, 2000)), t0)
    elif ty == 'sheathe': put(fx, metal(1800, .25, .35), t0); put(fx, lp(noise(.2, 20000, .2, .08), 2500), t0 + .03)
    elif ty == 'emberglow': put(fx, whoosh(d, .25, 200, 1500), t0); put(fx, crush(tri(mtof(86), .8, .14, r=.5), 6, 22050), t0 + .4)
    elif ty == 'goldflow':
        for i, k in enumerate(np.arange(0, d, .12)): put(fx, crush(tri(mtof([74, 79, 81, 86][i % 4]), .1, .08), 6, 22050), t0 + k, 1., np.sin(i))
    elif ty == 'stonehum': put(amb, lp(pulse(49, d, .5, .05, r=1., s=1.), 300), t0)
    elif ty == 'glyphon': put(fx, bell(mtof([67, 70, 72, 74, 77, 79][e['k']] + 12), 1.2, .35), t0, 1., [-.5, .5, -.3, .3, -.1, 0][e['k']])
    elif ty == 'glyphdie':
        put(fx, sweep(330 / 2 ** (e['k'] * .25), 110 / 2 ** (e['k'] * .25), .3, .22, .5), t0); put(fx, crush(noise(.12, 6000, .2, .04), 6, 11025), t0)
    elif ty == 'redwisp': put(amb, bed(d, 120, 500, .06, .7, .5), t0)
    elif ty == 'emberhum': put(amb, mixs(lp(pulse(73.4, d, .5, .02, r=1., s=1.), 400), bed(d, 800, 3000, .01, .6, 3)), t0)
    else: raise ValueError('evento sem som: ' + ty)

# ============ VOZ ============
vox, sr = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
require(sr == SR and len(vox) >= N, 'narracao-raw inválida'); vox = hp(vox[:N], 80)
CUES = sorted(TL['cues'], key=lambda c: c['t0'])
for k, ign in enumerate(CUES):   # eco na fala de Ignira; a cauda não invade a fala seguinte
    if ign['speaker'] != 'ignira': continue
    a = int((ign['t0'] - .1) * SR); b = int(min(ign['speech_end'] + 1.2, CUES[k + 1]['t0'] - .25 if k + 1 < len(CUES) else 1e9) * SR)
    seg = vox[a:b].copy(); wet = np.zeros_like(seg)
    for dsec, g in ((.18, .32), (.31, .22), (.46, .14)): dd = int(dsec * SR); wet[dd:] += lp(seg[:-dd], 2500) * g
    fade = np.ones(len(seg)); fade[-int(.15 * SR):] = np.linspace(1, 0, int(.15 * SR)); vox[a:b] = seg + wet * fade[:, None]

# ============ CALIBRAGEM, DUCKING, VINHETA, MIX ============
idx = np.zeros(N, bool)
for c in TL['cues']: idx[int(c['t0'] * SR):int(c['speech_end'] * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x[idx] ** 2)) + 1e-12)
vox *= 10 ** (-19 / 20) / rms(vox); vr = rms(vox)
vm = np.abs(vox).mean(1); win = int(.02 * SR); vrms = np.sqrt(np.convolve(vm ** 2, np.ones(win) / win, 'same'))
act = np.clip((20 * np.log10(vrms + 1e-9) + 50) / 14, 0, 1)
ga, gr = np.exp(-1 / (.15 * SR)), np.exp(-1 / (.4 * SR))
sm = np.zeros(N); cur = 0.
for i in range(0, N, 48):   # ataque 150 ms, liberação 400 ms
    tgt = act[i]; k = ga ** 48 if tgt > cur else gr ** 48; cur = tgt + (cur - tgt) * k; sm[i:i + 48] = cur
mus *= 10 ** (-8 * sm / 20)[:, None]; amb *= 10 ** (-4 * sm / 20)[:, None]
mus *= 10 ** (-20 / 20) * vr / rms(mus); amb *= 10 ** (-23 / 20) * vr / rms(amb); fx *= 10 ** (-17 / 20) * vr / rms(fx)
oenv = eo.music_envelope(N, SR, T0_OUTRO, TL['outro']['duration'])[:, None]; mus *= oenv; amb *= oenv
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask(SIL)
for x in (vox, mus, fx, amb): x *= allmask
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'sol dórico (lá dórico no golpe de Ignira)', 'motif': 'G-Bb-C-D · F-D (série, transposto)', 'sections': [
    [0, 2.4, 'teaser: só vento e rosnado'], [2.4, 10, 'motivo em pulso 25 % solo (Kael)'], [10, 15.4, 'flautim + baixo (mapa)'], [15.4, 20, 'acorde e brilho (título)'],
    [20, 38, 'harpa em pulso 12,5 %'], [28.5, 52.7, 'arpejo de Iros (triângulo)'], [39.5, 51.7, 'staccato de Nara 1,5 tempo fora de fase'],
    [50.7, 55.3, 'camadas descem por degrau; drone'], [55.3, 55.9, 'silêncio total'], [56, 62.8, 'ostinato de ruído e baixo cromático'],
    [64, 78, 'batalha a três vozes; quebra 67,0–67,5; tom sobe em 75,95'], [78, 88, 'pedal e motivo em sino'], [88.0, 88.5, 'silêncio total'],
    [88.5, 97.7, 'seis sinos; motivo em sino terminando na dominante (Ré)'], [96.8, 105, 'pad grave passa-baixa 260 Hz']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS')
