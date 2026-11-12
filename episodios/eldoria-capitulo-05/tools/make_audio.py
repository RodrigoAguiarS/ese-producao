"""Som do Capítulo 5 (autoral): partitura chiptune original + foley sintetizado + ambiência + vozes, a partir de timeline.json e events.json.

Forma (TREATMENT §7): MÚSICA EM ESPELHO em dó♯ dórico (Dó♯–Mi–Fá♯–Sol♯ · Si–Sol♯; dominante Sol♯). Cenas 1–5: o motivo para frente sobre um baixo
(Dó♯–Fá♯–Si–Sol♯, 2 s cada), camada por cena; cena 3: dois conjuntos de camadas (motivo e sua INVERSÃO em cânone) que coincidem na leitura; cena 4: nota longa de
Ignira e o motivo suspenso na dominante; cena 5: subida, SILÊNCIO REAL na troca de paleta (42,2–42,9 s) e o primeiro estalo de vidro; cenas 6–9 (Avesso): o motivo
em INVERSÃO melódica (intervalos espelhados em torno da tônica), sem baixo na cena 6, tudo abafado (passa-baixa), batalha em inversão com a voz de Ignira na cúpula;
cena 10: corrida com o motivo em RETRÓGRADO, estalo da fenda e SILÊNCIO REAL (92,0–92,8 s), grilos; cena 11: o motivo para frente, devagar, terminando na dominante
(Sol♯) antes da pergunta, pad grave (passa-baixa 260 Hz) sob a pergunta e a vinheta. Som orgânico: rosnados e a batida de coração não existem aqui; o som orgânico é o
vento/ grilos de Eldoria, que só voltam depois do silêncio. Níveis por RMS nas janelas de fala: música −20 dB, efeitos −17 dB, ambiência −23 dB em relação à voz.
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
SIL = [(42.2, 42.9), (92.0, 92.8)]
AV = (44.0, 91.9)                                              # o Avesso: tudo chega abafado
GROUND = [37, 42, 35, 44]                                      # Dó♯–Fá♯–Si–Sol♯, um compasso (2 s) cada, alinhado a t = 0
CHORD = {37: [61, 64, 68], 42: [66, 70, 73], 35: [59, 63, 66], 44: [56, 59, 63]}   # Dó♯m · Fá♯ · Si · Sol♯m (dominante)
HORN = {37: 56, 42: 61, 35: 54, 44: 59}                        # a trompa de Thessa
MOTIF = [73, 76, 78, 80, 83, 80]                               # Dó♯–Mi–Fá♯–Sol♯ · Si–Sol♯
INVM = [73, 70, 68, 66, 63, 66]                                # inversão em torno da tônica
RETM = [80, 83, 80, 78, 76, 73]                                # retrógrado
mus = np.zeros((N, 2))


def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    x = {'tri': lambda: tri(f, d, vol, **k), 'p12': lambda: pulse(f, d, .125, vol, **k), 'p25': lambda: pulse(f, d, .25, vol, **k),
         'p50': lambda: pulse(f, d, .5, vol, **k), 'bell': lambda: bell(f, d, vol), 'box': lambda: musicbox(f, d, vol), 'horn': lambda: horn(f, d, vol),
         'ign': lambda: pulse(f, d, .25, vol, r=.5, s=.9, a=.25)}[inst]()
    put(buf, x, t, 1., pan)


def gnote(t): return GROUND[int(np.floor(t / 2 + 1e-6)) % 4]


def ground(t0, t1, vol=.26, mode='half', oct=0, buf=None):
    buf = mus if buf is None else buf
    step = {'half': 1., 'quarter': .5, 'eighth': .25}[mode]
    for i, x in enumerate(np.arange(t0, t1 - 1e-6, step)):
        r = gnote(x) + oct
        m = r if mode == 'half' or i % 2 == 0 else r + 12
        note(buf, x, m, step * .92, 'tri', vol, r=min(.25, step * .4), s=.7)


def arp(t0, t1, vol=.06, every=.5, up=12, pan=.35, buf=None, shift=0):   # arpejo de Iros (triângulo)
    buf = mus if buf is None else buf
    for i, x in enumerate(np.arange(t0, t1 - 1e-6, every)): note(buf, x, CHORD[gnote(x)][[0, 1, 2, 1][i % 4]] + up + shift, min(.2, every * .8), 'tri', vol, pan)


def stacc(times, vol=.09, pan=-.45, buf=None, shift=0):   # staccato de Nara (pulso 12,5 %)
    buf = mus if buf is None else buf
    for i, x in enumerate(times): note(buf, x, CHORD[gnote(x)][i % 3] + 12 + shift, .08, 'p12', vol, pan, r=.02, s=1.)


def motif(t0, rhythm, inst, vol, pan=0., up=0, buf=None, n=6, seq=None, **k):
    buf = mus if buf is None else buf; seq = MOTIF if seq is None else seq
    for (dt, d), m in list(zip(rhythm, seq))[:n]: note(buf, t0 + dt, m + up, d, inst, vol, pan, **k)


def march(t0, t1, every=.25, vol=.16, cresc=0., kick_every=.5):   # caixa de ruído LFSR + bumbo
    for i, x in enumerate(np.arange(t0, t1 - 1e-6, every)):
        g = 1 + cresc * (x - t0) / max(1e-6, t1 - t0)
        put(mus, noise(.06, 9000, vol * g * (1. if i % 4 == 0 else .55), .03), x, 1., .15 if i % 2 else -.15)
    for x in np.arange(t0, t1 - 1e-6, kick_every): put(mus, kick(.3 * (1 + cresc * (x - t0) / max(1e-6, t1 - t0))), x)


QUICK = [(0, .45), (.5, .45), (1.0, .45), (1.5, 1.4), (3.0, .45), (3.5, 1.2)]
OPEN = [(0, .9), (1, .9), (2, .9), (3, 1.8), (4.9, .5), (5.4, 2.4)]
SLOW = [(0, .6), (.7, .6), (1.4, .6), (2.1, .9), (3.1, .5), (3.6, 1.0)]

# A — as cicatrizes (0–10): baixo sozinho; compasso 3: motivo em pulso 25 % (Kael), staccato de Nara, arpejo de Iros espaçado
ground(0.0, 10.0, .26)
motif(4.0, QUICK, 'p25', .11, .1, vib=.006)
stacc([4.25, 5.25, 6.25, 7.25, 8.25, 9.25], .07)
arp(2.0, 10.0, .045, 1.0)
# B — a fenda incomum (10–20): motivo aberto em pulso 50 % (com eco); pedal sob o título; um tom suspenso ao revelar a fenda
ground(10.0, 20.0, .26)
motif(10.5, OPEN, 'p50', .09, -.1, vib=.008)
for m in (61, 64, 68): note(mus, 14.0, m, 4.4, 'p50', .022, .3 if m != 64 else -.3, r=1.2, s=.8)
arp(16.0, 20.0, .04, .5); note(mus, 15.4, 49, 2.4, 'tri', .16, r=.8, s=.8)
# C — duas camadas (20–29): o motivo e a sua inversão em cânone; coincidem em um uníssono quando os anéis travam (24,0)
ground(20.0, 29.0, .25)
motif(21.0, QUICK, 'p25', .1, .2, vib=.005); motif(22.0, QUICK, 'tri', .13, -.25, seq=INVM)
for m in (61, 73, 85): note(mus, 24.0, m, 1.4, 'p50', .035, 0., r=.6, s=.8)
arp(20.0, 29.0, .045, .5); stacc([22.25, 23.25, 25.25, 26.25, 27.25], .06)
# D — a luz de Ignira (29–37): baixo cresce; nota longa de Ignira; o motivo para na dominante, suspenso
ground(29.0, 37.0, .25); arp(29.0, 37.0, .045, .5)
motif(31.6, [(0, .6), (.6, .6), (1.2, .6), (1.8, 2.2)], 'p25', .12, .1, n=4)
note(mus, 33.3, 80, 3.7, 'ign', .05, .2)
# E — a travessia (37–45): subida; silêncio real; depois só o primeiro estalo e o motivo em inversão
ground(37.0, 41.0, .22)
for i, m in enumerate(range(49, 85, 2)): note(mus, 38.6 + i * .19, m, .17, 'tri', .05 + i * .004, .1)
motif(44.1, OPEN, 'p50', .08, 0., seq=INVM, vib=.006)
# F — o Avesso (45–55): só inversão e drone; sem baixo; arpejo invertido que desce (as nuvens ao contrário)
for i, x in enumerate(np.arange(46.0, 55.0, .5)): note(mus, x, [75, 70, 66, 63][i % 4], .4, 'tri', .05, .3 if i % 2 else -.3)
motif(50.0, [(0, 1.0), (1.2, 1.0), (2.4, 1.0), (3.6, 1.8)], 'p25', .08, .1, seq=INVM, n=4)
# G — exploração (55–65): pulso lento e vidro; a trompa de Thessa quando ela vê a Muralha torcida
for x in np.arange(55.0, 65.0, 1.0): note(mus, x, 37, .3, 'tri', .17, r=.2)
motif(56.5, QUICK, 'p25', .07, .1, seq=INVM)
for x in (61.4, 63.0): note(mus, x, HORN[gnote(x)], 1.6, 'horn', .12, -.05)
# H — os espectros (65–78): batalha em inversão a cinco vozes; a voz de Ignira na cúpula; corte seco no fim da cúpula
KLEAD = {37: [73, None, 70, 68, 66, None, 68, 70], 42: [70, None, 68, None, 63, None, 66, 68], 35: [73, None, 70, 66, None, 68, 70, 73], 44: [70, 68, 70, 66, None, None, None, None]}
UP = next(e['t'] for e in EVS if e['type'] == 'domehum'); CUT8 = next(e['t'] for e in EVS if e['type'] == 'domecut')


def battle(t0, t1, vol=1.):
    for x in np.arange(t0, t1 - 1e-6, .125):
        i = int(round((x - np.floor(x / 2) * 2) / .125)) % 16; r = gnote(x); ch = CHORD[r]
        if i % 2 == 0: note(mus, x, r - 12 + (12 if i % 4 == 2 else 0), .11, 'tri', .34 * vol)
        if i % 4 == 0: put(mus, kick(.38 * vol), x)
        if i % 8 == 4: put(mus, snare(.2 * vol), x)
        put(mus, noise(.03, 12000, .05 * vol * (1. if i % 2 == 0 else .6), .012), x, 1., .3 if i % 2 else -.3)
        if i % 2 == 1: note(mus, x, ch[(i // 2) % 3] + 24, .1, 'tri', .07 * vol, .35)
        if i % 4 == 2: note(mus, x, ch[(i // 4) % 3] + 12, .08, 'p12', .05 * vol, -.4, r=.02, s=1.)
        if i == 0: note(mus, x, HORN[r], min(1.9, t1 - x), 'horn', .08 * vol, -.1)
        if i % 2 == 0:
            m = KLEAD[r][i // 2]
            if m: note(mus, x, m, .23, 'p50', .085 * vol, .15, vib=.006)


battle(65.0, 66.5, .7); battle(66.5, CUT8, 1.)
note(mus, UP, 68, CUT8 - UP, 'ign', .07, .2)                                  # Ignira, na cúpula: a nota longa do motivo
ground(CUT8, CUT8 + 1.6, .22)                                                  # corte seco: só o baixo
# I — a fenda se fecha (78–86): inversão acelerando; marcha que cresce
ground(78.0, 86.0, .22, 'quarter'); march(80.0, 86.0, .25, .09, 1.6)
for k in range(5): motif(78.4 + k * 1.5, [(0, .2), (.22, .2), (.44, .2), (.7, .5)], 'p25', .08, .1, seq=INVM, n=4)
# J — a fuga (86–92): corrida; o motivo em retrógrado, rápido; corta no estalo da fenda
ground(86.0, 92.0, .26, 'eighth'); march(86.0, 92.0, .125, .12, 1.0, .25)
for k in range(5): motif(86.2 + k * 1.1, [(0, .18), (.2, .18), (.4, .18), (.6, .18), (.8, .18), (1.0, .4)], 'p25', .085, .1, seq=RETM)
# K — a cor volta (92.8–97): só o baixo, devagar; o motivo para frente em caixa de música
ground(92.8, 97.0, .18)
motif(93.6, [(0, .6), (.6, .6), (1.2, .6), (1.8, 1.4)], 'box', .15, .1, n=4)
# L — a parede fina (97–110): o motivo para frente, devagar; termina na dominante (Sol♯) antes da pergunta; pad grave sob a pergunta e a vinheta
ground(97.0, 101.0, .17); arp(97.0, 101.0, .03, .5)
motif(97.2, SLOW, 'box', .14, -.1)
pad = np.zeros((N, 2))
for m in (25, 32, 37): put(pad, tri(mtof(m), DUR - 100.2, .15, r=1.5, s=1.), 100.2)
mus += lp(pad, 260, 4)
mus = echo(mus, taps=((.21, .3), (.35, .2)), fb=.35)


def muffle(x, a, b, fc, fade=.25, y=None):   # o Avesso: o som chega abafado (passa-baixa com entrada e saída suaves)
    y = lp(x, fc, 4) if y is None else y; m = np.zeros(N); ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
    m[ia:ib] = 1; m[ia - f:ia] = np.linspace(0, 1, f); m[ib:ib + f] = np.linspace(1, 0, len(m[ib:ib + f]))
    return x * (1 - m[:, None]) + y * m[:, None]


def window_mask(spans, fade=.01):
    m = np.ones(N)
    for a, b in spans:
        ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
        m[ia:ib] = 0; m[max(0, ia - f):ia] *= np.linspace(1, 0, ia - max(0, ia - f)); m[ib:ib + f] *= np.linspace(0, 1, len(m[ib:ib + f]))
    return m[:, None]


# ============ FOLEY E AMBIÊNCIA ============
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
BLIP = {'iros': 1040, 'nara': 760, 'kael': 880, 'thessa': 560, 'ignira': 1320}
for e in EVS:
    ty, t0, d, v = e['type'], e['t'], e.get('d', 0), e.get('v', 1.)
    if ty.startswith('ese-') or ty in ('silence', 'battle'): continue
    if ty == 'hotwind': put(amb, mixs(bed(d, 200, 1100, .2, .5, .12), bed(d, 2500, 7000, .03, .7, .5, 1)), t0)
    elif ty == 'step':
        s = e['surf']; x = lp(noise(.07, 20000, .45 * v, .02), {'stone': 1400, 'gravel': 2600, 'sand': 700, 'glass': 3200}[s])
        if s == 'gravel': x = mixs(x, crush(noise(.05, 7000, .12 * v, .015), 6, 11025))
        if s == 'stone': x = mixs(x, np.r_[np.zeros(int(.1 * SR)), x * .25])
        if s == 'glass': x = mixs(x, metal(3300, .06, .12))
        put(fx, x, t0, 1., -.1)
    elif ty == 'textblip': put(fx, blip(BLIP[e['who']], .035, .15, .25), t0)
    elif ty == 'astrolabe':
        for i in range(4): put(fx, mixs(metal(2000 + i * 150, .12, .2), tock(.15)), t0 + i * .12)
    elif ty == 'lock': put(fx, mixs(metal(2200, .18, .35), tock(.4)), t0, 1., .2)
    elif ty == 'highwind': put(amb, mixs(bed(d, 300, 1400, .16, .6, .1, 3), bed(d, 2500, 6000, .025, .7, .4, 4)), t0)
    elif ty == 'banners':
        for k in np.arange(0, d, .45): put(fx, flap(.22 * rng.uniform(.6, 1.)), t0 + k + rng.uniform(0, .2), 1., rng.uniform(-.6, .6))
    elif ty == 'shimmer':
        for i, m in enumerate([83, 86, 90, 95]): put(fx, crush(tri(mtof(m), .14, .2), 6, 22050), t0 + i * .05)
    elif ty == 'bell':
        for k in range(e.get('n', 1)): put(fx, alarm(mtof(66), .55), t0 + k * e.get('every', .9), 1., .25)
    elif ty == 'wallwind': put(amb, bed(d, 200, 900, .2 * v, .5, .13, 2), t0)
    elif ty == 'fire':   # o crepitar cai um degrau a cada braseiro apagado (fireout)
        x = crackle(d, .05); outs = sorted(o['t'] for o in EVS if o['type'] == 'fireout'); tl = t0 + np.arange(len(x)) / SR
        x = x * np.clip(1 - np.searchsorted(outs, tl) / len(outs), 0, 1); put(amb, x, t0)
    elif ty == 'sand': x = lp(noise(.45, 16000, .3, .2), 2400); put(fx, x * np.sin(np.pi * np.linspace(0, 1, len(x))), t0, 1., .1)
    elif ty == 'hiss': put(fx, steam(d, .14), t0, 1., .2)
    elif ty == 'fireout': put(fx, mixs(thump(.35, 90, .15), sweep(330, 110, .3, .12, .5)), t0, 1., -.3 + .2 * e['n'])
    elif ty == 'whoosh': put(fx, whoosh(.35, .5, 2500, 400), t0)
    elif ty == 'window': put(fx, whoosh(.25, .25, 800, 3000), t0)
    elif ty == 'clang': put(fx, mixs(metal(1700, .55, .7), thump(.9, 60, .25)), t0)
    elif ty == 'glove': put(fx, lp(noise(.18, 20000, .3, .08), 1600), t0)
    elif ty == 'lancelift': put(fx, mixs(metal(2300, .25, .25), whoosh(.3, .25, 600, 2200)), t0)
    elif ty == 'lowwind': put(amb, bed(d, 120, 600, .18, .4, .09, 5), t0)
    elif ty == 'ember': put(fx, mixs(crush(noise(.05, 18000, .3, .01), 6, 16000), crush(tri(mtof(90), .15, .1, r=.1), 6, 22050)), t0, 1., .3)
    elif ty == 'mosaic':
        for i in range(6): put(fx, blip(1200 - i * 120, .03, .1), t0 + i * .06)
    elif ty == 'heartbeat':
        for k in range(e.get('n', 1)): put(fx, heartbeat(.9), t0 + k * .85)
    elif ty == 'drone': put(amb, mixs(lp(pulse(55, d, .5, .08, r=.6, s=1., a=.6), 300), bed(d, 80, 300, .06, .3, .3, 6)), t0)
    elif ty == 'bitdrop': put(fx, sweep(440 / 2 ** (e['n'] - 1), 220 / 2 ** (e['n'] - 1), .22, .28, .5), t0)
    elif ty == 'marker': put(fx, blip(1320, .05, .22, .25), t0); put(fx, blip(990, .07, .2, .25), t0 + .06)
    elif ty == 'riftcrack': put(fx, mixs(crush(noise(.4, 4000, .3, .1), 5, 8000), thump(.8, 42, .4)), t0)
    elif ty == 'windfall': x = bed(d, 150, 700, .2, .3, .08); put(amb, x * np.linspace(1, 0, len(x)) ** 1.5, t0)
    elif ty == 'riftopen': put(fx, mixs(crush(noise(.6, 3000, .3, .2), 5, 8000), sweep(90, 300, .6, .12, .5), thump(.6, 40, .4)), t0)
    elif ty == 'rise': put(fx, mixs(lp(noise(.8, 6000, .25, .4), 900), sweep(60, 140, .8, .12, .5)), t0)
    elif ty == 'claw': put(fx, mixs(crush(noise(.12, 6000, .28 * v, .04), 5, 8000), lp(noise(.2, 3000, .12 * v, .08), 700)), t0, 1., rng.uniform(-.5, .5))
    elif ty == 'shieldup': put(fx, mixs(metal(700, .7, .6), whoosh(.3, .3, 500, 2000)), t0)
    elif ty == 'swirl': put(fx, mixs(sweep(150, 1800, 1.1, .35, .25), whoosh(1.1, .4, 300, 6000)), t0)
    elif ty == 'appear':
        for i, m in enumerate([66, 62, 59]): put(fx, blip(mtof(m + 12), .08, .25), t0 + i * .08)
    elif ty == 'spear': put(fx, mixs(whoosh(.25, .4, 1500, 4000), metal(2600, .1, .15)), t0)
    elif ty == 'whiff': put(fx, mixs(whoosh(.4, .35, 3000, 600), sweep(500, 180, .3, .08, .5)), t0)   # atravessa: sem impacto
    elif ty == 'cursor': put(fx, blip(1100, .03, .22), t0)
    elif ty == 'select': put(fx, blip(880, .04, .28), t0); put(fx, blip(1320, .06, .28), t0 + .05)
    elif ty == 'silverwall':
        for i, m in enumerate([83, 86, 90, 95, 98]): put(fx, bell(mtof(m), 1.0, .22 * .85 ** i), t0 + i * .04, 1., .3 - .15 * i)
        put(fx, mixs(hp(rng.standard_normal(len(tt(d + .4))), 4000) * .05 * np.hanning(len(tt(d + .4))), sweep(400, 1600, d, .1, .25)), t0)
    elif ty == 'knock': put(fx, mixs(thump(.7, 55, .25), whoosh(.3, .3, 1200, 300)), t0, 1., rng.uniform(-.4, .4))
    elif ty == 'thud': put(fx, mixs(thump(.6, 45, .3), lp(noise(.2, 8000, .2, .06), 800)), t0)
    elif ty == 'leap': put(fx, mixs(whoosh(.3, .3, 600, 2500), crush(tri(300, .15, .2, drop=-1.), 6, 16000)), t0)
    elif ty == 'land': put(fx, mixs(thump(.8 * v, 70, .2), lp(noise(.15, 16000, .3 * v, .05), 1500)), t0)
    elif ty == 'bowdraw':
        n = int(.3 * SR); put(fx, crush(lp(rng.standard_normal(n), 900) * np.linspace(0, .18, n), 8, 11025), t0)
    elif ty == 'sapshot': put(fx, mixs(whoosh(.25, .5, 1500, 5000), sweep(2400, 1200, .2, .08, .25)), t0); put(fx, thump(.5, 110, .1), t0 + .22)
    elif ty == 'vine':   # o cipó brotando: rangido de madeira verde + farfalhar (orgânico, sem bitcrush)
        n = len(tt(d + .3)); x = lp(np.cumsum(rng.standard_normal(n)) * .01, 900); x = x / (np.abs(x).max() + 1e-9) * (.5 + .5 * np.sin(2 * np.pi * 13 * tt(d + .3)))
        put(fx, mixs(x * .14, bp(rng.standard_normal(n), 1500, 5000) * .05 * np.linspace(1, 0, n)), t0)
    elif ty == 'pull': put(fx, mixs(whoosh(.4, .4, 400, 1800), lp(noise(.3, 20000, .12, .1), 1200)), t0)
    elif ty == 'charge': put(fx, mixs(sweep(200, 1600, .5, .25, .25), noise(.5, 20000, .05, 9)), t0)
    elif ty == 'hop': put(fx, crush(tri(400, .1, .28, drop=-1.), 6, 16000), t0)
    elif ty == 'slash': put(fx, mixs(metal(1500, .6, .9), whoosh(.3, .6, 4000, 800), thump(1.3, 45)), t0)
    elif ty == 'dissolve':
        for k in np.arange(0, d, .07): put(fx, blip(mtof(rng.choice([85, 88, 90, 95, 97])), .04, .1, .125), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'slide':   # Kael desce pelo cipó: atrito descendente
        n = len(tt(d)); put(fx, mixs(bp(rng.standard_normal(n), 900, 3000) * .12 * np.linspace(.4, 1, n), sweep(1400, 500, d, .08, .25)), t0)
    elif ty == 'goldburst':
        for i, m in enumerate([71, 75, 78, 83, 87]): put(fx, bell(mtof(m + 1), 1.6, .3 * .82 ** i), t0 + i * .05, 1., .2 - .1 * i)
        put(fx, mixs(thump(1.0, 50, .4), sweep(300, 2400, .4, .15, .25)), t0)
    elif ty == 'riftclose': put(fx, mixs(sweep(300, 70, d, .15, .5), crush(noise(d, 3000, .12, d / 2), 5, 8000)), t0)
    elif ty == 'motes':
        for k in np.arange(0, d, .25): put(fx, crush(tri(mtof(rng.choice([86, 90, 95])), .2, .05, r=.15), 6, 22050), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'sunset': put(fx, mixs(sweep(220, 55, .8, .12, .5), thump(.5, 40, .5)), t0)
    elif ty == 'dusk': x = bed(d + 1, 120, 500, .07, .3, .1, 7); put(amb, x * np.linspace(0, 1, len(x)), t0)
    elif ty == 'bitup': put(fx, sweep(220 * 2 ** (e['n'] * .25), 330 * 2 ** (e['n'] * .25), .12, .2, .5), t0)
    elif ty == 'crickets': put(amb, crickets(d, .03 * v / .5, 4), t0)
    elif ty == 'crack': put(fx, mixs(crush(noise(.25, 6000, .35, .06), 6, 11025), thump(.6, 80, .15)), t0)
    elif ty == 'stonefall':
        put(fx, lp(noise(d + .3, 6000, .25, .3), 600), t0)
        for k in (0, .18, .34): put(fx, thump(.7 - k, 60 + 40 * k, .2), t0 + k + .1)
    elif ty == 'kneel': put(fx, mixs(lp(noise(.2, 20000, .2, .08), 1400), metal(2800, .1, .12)), t0)
    elif ty == 'sandbrush':
        n = len(tt(d)); put(fx, bp(rng.standard_normal(n), 1500, 6000) * .06 * (.6 + .4 * np.sin(2 * np.pi * 3 * tt(d))) * np.hanning(n), t0)
    elif ty == 'lowbell': put(fx, crush(bell(mtof(47), 2.6, .5), 7, 22050), t0)
    elif ty == 'sandcover': put(fx, lp(noise(d, 16000, .22, d), 2000) * np.hanning(len(tt(d))), t0)
    elif ty == 'nightwind': put(amb, mixs(bed(d, 150, 600, .12, .4, .07, 8), bed(d, 1800, 4500, .02, .6, .2, 9)), t0)
    elif ty == 'buckle': put(fx, metal(2400, .12, .35), t0); put(fx, lp(noise(.1, 20000, .2, .04), 2500), t0 + .08)
    elif ty == 'fanfare':   # fanfarra de item: Si–Ré–Fá♯–Si em pulso 50 % + triângulo (antes da última narração)
        for i, m in enumerate([B4, D5, Fs5, B5]): put(fx, pulse(mtof(m), .12 if i < 3 else .5, .5, .2, r=.05 if i < 3 else .3), t0 + i * .12, 1., .1)
        put(fx, tri(mtof(B4 - 12), .9, .25, r=.4), t0 + .36)
    elif ty == 'darkpulse':
        for k in np.arange(0, d, e['every']): put(fx, lp(pulse(41, .25, .5, .06, r=.15, s=1.), 260), t0 + k)
    elif ty == 'crackle': put(amb, crackle(d, .03 * v), t0)
    elif ty == 'glassstep': put(fx, mixs(crush(tri(mtof(96), .12, .25, r=.1), 6, 22050), metal(3100, .2, .25), lp(noise(.1, 20000, .15, .03), 3000)), t0)
    elif ty == 'ripple': put(fx, mixs(sweep(1800, 500, .6, .12, .25), crush(bell(mtof(84), 1.4, .2), 7, 22050)), t0)
    elif ty == 'avdrone': put(amb, mixs(lp(pulse(46, d, .5, .09, r=1., s=1., a=1.), 260), bed(d, 70, 260, .07, .2, .2, 11)), t0)
    elif ty == 'portalhum':
        x = mixs(lp(pulse(110, d, .5, .06, r=1., s=1., a=1.), 500), lp(pulse(112.5, d, .5, .06, r=1., s=1., a=1.), 500))
        if e.get('thin'): x = x * np.linspace(1, .15, len(x))
        put(amb, x, t0)
    elif ty == 'flare': put(fx, mixs(sweep(200, 1400, .35, .2, .25), whoosh(.4, .25, 500, 3500)), t0)
    elif ty == 'snap': put(fx, mixs(crush(noise(.3, 4000, .35, .08), 5, 8000), thump(1., 40, .4), sweep(2400, 200, .25, .2, .25)), t0)
    elif ty == 'fizz': put(fx, mixs(crush(noise(.8, 9000, .1, .5), 5, 11025) * np.hanning(len(tt(.8))), sweep(900, 150, .7, .1, .125)), t0)
    elif ty == 'growl': put(fx, growl(d, .22 * v, e.get('f', 55)), t0, 1., rng.uniform(-.4, .4))
    elif ty == 'domehum': put(fx, mixs(lp(pulse(220, d, .25, .1, r=.5, s=1., a=.3), 1800), bed(d, 800, 3000, .03, .4, .8, 12)), t0)
    elif ty == 'domecut': put(fx, mixs(sweep(1200, 80, .35, .2, .5), thump(.6, 50, .3)), t0)
    else: raise ValueError('evento sem som: ' + ty)

# ============ VOZ ============
vox, sr = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
require(sr == SR and len(vox) >= N, 'narracao-raw inválida'); vox = hp(vox[:N], 80)

# ============ CALIBRAGEM, DUCKING, VINHETA, MIX ============
idx = np.zeros(N, bool)
for c in TL['cues']: idx[int(c['t0'] * SR):int(c['speech_end'] * SR)] = True
rms = lambda x: float(np.sqrt(np.mean(x[idx] ** 2)) + 1e-12)
vox *= 10 ** (-19 / 20) / rms(vox); vr = rms(vox)
vox = muffle(vox, AV[0], AV[1], 0, y=lp(vox, 3600, 2) + np.roll(lp(vox, 2200), int(.045 * SR), axis=0) * .28)
vm = np.abs(vox).mean(1); win = int(.02 * SR); vrms = np.sqrt(np.convolve(vm ** 2, np.ones(win) / win, 'same'))
act = np.clip((20 * np.log10(vrms + 1e-9) + 50) / 14, 0, 1)
ga, gr = np.exp(-1 / (.15 * SR)), np.exp(-1 / (.4 * SR))
sm = np.zeros(N); cur = 0.
for i in range(0, N, 48):   # ataque 150 ms, liberação 400 ms
    tgt = act[i]; k = ga ** 48 if tgt > cur else gr ** 48; cur = tgt + (cur - tgt) * k; sm[i:i + 48] = cur
mus *= 10 ** (-8 * sm / 20)[:, None]; amb *= 10 ** (-4 * sm / 20)[:, None]
mus *= 10 ** (-20 / 20) * vr / rms(mus); amb *= 10 ** (-23 / 20) * vr / rms(amb); fx *= 10 ** (-17 / 20) * vr / rms(fx)
def cap(x, ceil_db, target_db):   # teto por fala: se o stem ficar acima do teto em relação à voz, abaixa só aquela janela (rampas de 150 ms)
    gcur = np.ones(N); r = int(.15 * SR); fixed = []
    for c in TL['cues']:
        i, j = int(c['t0'] * SR), int(c['speech_end'] * SR); rel = 20 * np.log10(np.sqrt(np.mean(x[i:j] ** 2)) + 1e-12) - 20 * np.log10(np.sqrt(np.mean(vox[i:j] ** 2)) + 1e-12)
        if rel > ceil_db:
            g = 10 ** ((target_db - rel) / 20); w = np.ones(N); w[i:j] = g
            w[max(0, i - r):i] = np.linspace(1, g, i - max(0, i - r)); w[j:j + r] = np.linspace(g, 1, len(w[j:j + r])); gcur = np.minimum(gcur, w); fixed.append((c['id'], round(rel, 1)))
    return x * gcur[:, None], fixed
mus = muffle(mus, *AV, 1700); fx = muffle(fx, *AV, 2400); amb = muffle(amb, *AV, 1300)
mus, capm = cap(mus, -17., -19.); fx, capf = cap(fx, -12., -14.); amb, capa = cap(amb, -18., -21.)
print('teto por fala — música:', capm, 'efeitos:', capf, 'ambiência:', capa)
for c in [c for c in TL['cues'] if c.get('offscreen')]:   # fala fora de quadro: sem rosto para ajudar, a soma dos fundos fica a −20 dB da voz
    i, j = int(c['t0'] * SR), int(c['speech_end'] * SR); r = int(.15 * SR)
    rel = 20 * np.log10(np.sqrt(np.mean((mus + fx + amb)[i:j] ** 2)) + 1e-12) - 20 * np.log10(np.sqrt(np.mean(vox[i:j] ** 2)) + 1e-12)
    if rel > -20:
        g = 10 ** ((-20 - rel) / 20); w = np.ones(N); w[i:j] = g; w[i - r:i] = np.linspace(1, g, r); w[j:j + r] = np.linspace(g, 1, r)
        for x in (mus, fx, amb): x *= w[:, None]
        print('fora de quadro', c['id'], round(rel, 1), '→ −20 dB')
oenv = eo.music_envelope(N, SR, T0_OUTRO, TL['outro']['duration'])[:, None]; mus *= oenv; amb *= oenv
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask(SIL)
for x in (vox, mus, fx, amb): x *= allmask
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'dó♯ dórico (dominante Sol♯)', 'form': 'música em espelho: motivo → inversão (Avesso) → retrógrado (volta) → motivo',
    'motif': 'C#-E-F#-G# · B-G# (série, transposto); inversão C#-B♭..: 73,70,68,66,63,66; retrógrado 80,83,80,78,76,73', 'silences': SIL, 'muffled': AV, 'sections': [
    [0, 10, 'baixo; motivo em pulso 25 % (Kael) no compasso 3; staccato de Nara; arpejo de Iros espaçado'], [10, 20, 'motivo aberto em pulso 50 % com eco; pedal sob o título; tom suspenso na fenda'],
    [20, 29, 'motivo e inversão em cânone; uníssono na palavra COINCIDEM'], [29, 37, 'baixo cresce; nota longa de Ignira; motivo suspenso na dominante'],
    [37, 42.2, 'subida'], [42.2, 42.9, 'silêncio total (troca de paleta)'], [44.1, 55, 'motivo em inversão, abafado; sem baixo'], [55, 65, 'pulso lento; trompa de Thessa'],
    [65, CUT8, 'batalha em inversão; voz de Ignira na cúpula'], [CUT8, CUT8 + 1.6, 'corte seco: baixo'], [78, 86, 'inversão acelerando; marcha'], [86, 92, 'corrida; retrógrado'],
    [92, 92.8, 'silêncio total (a fenda estala)'], [92.8, 97, 'baixo; caixa de música'], [97.2, 101.8, 'motivo para frente; termina em Sol♯ (dominante)'], [100.2, 110, 'pad grave passa-baixa 260 Hz']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS')
