"""Som do Capítulo 6 (autoral): partitura chiptune original + foley sintetizado + ambiência + vozes, a partir de timeline.json e events.json.

Forma (TREATMENT §7): DIÁLOGO DE DOIS MOTIVOS em ré♯ dórico.
- Motivo da Chama (série): Ré♯–Fá♯–Sol♯–Lá♯ · Dó♯–Lá♯; dominante Lá♯.
- Motivo novo do Arauto: Si–Fá–Mi (trítono descendente + semitom, fora do modo), em sino de vidro com eco longo.
- Baixo Ré♯–Sol♯–Dó♯–Lá♯ (2 s cada, alinhado a t = 0).

Cenas:
1. o motivo da Chama em pulso 25 % (Kael) e o arpejo de Iros;
2. no degrau vermelho o baixo some e o motivo do Arauto soa uma vez, longe;
3. o motivo da Chama meio tom abaixo, mais lento, com o do Arauto em eco;
4. o motivo em semicolcheias (a decisão) e a corrida;
5. banda com a trompa de Thessa;
6. cada fenda que abre é uma nota do motivo do Arauto (a fila "toca" a melodia dele);
7. batalha a quatro vozes, meio tom acima no golpe dourado;
8. o céu escurece, SILÊNCIO REAL e o motivo do Arauto completo, sozinho;
9. os dois motivos juntos; o da Chama sobe uma oitava na coluna dourada; corte seco no "NÃO SE DESFEZ!";
10. o do Arauto se afasta (mais grave, eco mais longo) e os grilos voltam;
11. o motivo da Chama em caixa de música terminando na dominante (Lá♯), SILÊNCIO REAL na caixa muda de Ignira e pad grave (passa-baixa 260 Hz) sob a pergunta e a vinheta, sem nada melódico na faixa da voz.

Níveis por RMS nas janelas de fala: música −20 dB, efeitos −15,5 dB, ambiência −21,5 dB em relação à voz (antes dos tetos por fala).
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
SIL = [(e['t'], e['t'] + e['d']) for e in EVS if e['type'] == 'silence']
GROUND = [39, 44, 37, 34]                                                       # Ré♯–Sol♯–Dó♯–Lá♯
CHORD = {39: [63, 66, 70], 44: [68, 72, 75], 37: [61, 65, 68], 34: [58, 61, 65]}   # Ré♯m · Sol♯ · Dó♯ · Lá♯m (dominante)
HORN = {39: 51, 44: 56, 37: 49, 34: 46}
MOTIF = [75, 78, 80, 82, 85, 82]                                                # Ré♯–Fá♯–Sol♯–Lá♯ · Dó♯–Lá♯
ARAUTO = [71, 65, 64]                                                           # Si–Fá–Mi
mus = np.zeros((N, 2)); arb = np.zeros((N, 2))                                  # arb: o sino de vidro do Arauto (eco próprio, longo)
ev_t = lambda ty: [e['t'] for e in EVS if e['type'] == ty]


def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    x = {'tri': lambda: tri(f, d, vol, **k), 'p12': lambda: pulse(f, d, .125, vol, **k), 'p25': lambda: pulse(f, d, .25, vol, **k),
         'p50': lambda: pulse(f, d, .5, vol, **k), 'bell': lambda: bell(f, d, vol), 'box': lambda: musicbox(f, d, vol), 'horn': lambda: horn(f, d, vol)}[inst]()
    put(buf, x, t, 1., pan)


def gnote(t): return GROUND[int(np.floor(t / 2 + 1e-6)) % 4]


def ground(t0, t1, vol=.26, mode='half', shift=0):
    step = {'half': 1., 'quarter': .5, 'eighth': .25}[mode]
    for i, x in enumerate(np.arange(t0, t1 - 1e-6, step)):
        r = gnote(x) + shift; m = r if mode == 'half' or i % 2 == 0 else r + 12
        note(mus, x, m, step * .92, 'tri', vol, r=min(.25, step * .4), s=.7)


def arp(t0, t1, vol=.05, every=.5, up=12, pan=.35, shift=0):   # arpejo de Iros (triângulo)
    for i, x in enumerate(np.arange(t0, t1 - 1e-6, every)): note(mus, x, CHORD[gnote(x)][[0, 1, 2, 1][i % 4]] + up + shift, min(.2, every * .8), 'tri', vol, pan)


def motif(t0, rhythm, inst, vol, pan=0., up=0, n=6, seq=None, buf=None, **k):
    seq = MOTIF if seq is None else seq; buf = mus if buf is None else buf
    for (dt, d), m in list(zip(rhythm, seq))[:n]: note(buf, t0 + dt, m + up, d, inst, vol, pan, **k)


def herald(t0, vol=.16, up=0, slow=1., pan=0.):   # o motivo do Arauto no sino de vidro
    for i, m in enumerate(ARAUTO): note(arb, t0 + i * .5 * slow, m + up, 1.6 * slow, 'bell', vol * (1 - i * .12), pan)


def march(t0, t1, every=.25, vol=.14, cresc=0.):
    for i, x in enumerate(np.arange(t0, t1 - 1e-6, every)):
        g = 1 + cresc * (x - t0) / max(1e-6, t1 - t0); put(mus, noise(.06, 9000, vol * g * (1. if i % 4 == 0 else .55), .03), x, 1., .15 if i % 2 else -.15)
    for x in np.arange(t0, t1 - 1e-6, .5): put(mus, kick(.28), x)


QUICK = [(0, .45), (.5, .45), (1.0, .45), (1.5, 1.4), (3.0, .45), (3.5, 1.2)]
OPEN = [(0, .9), (1, .9), (2, .9), (3, 1.8), (4.9, .5), (5.4, 2.4)]
SLOW = [(0, .6), (.7, .6), (1.4, .6), (2.1, .9), (3.1, .5), (3.6, 1.0)]
FAST = [(0, .11), (.125, .11), (.25, .11), (.375, .3), (.75, .11), (.875, .3)]

# 1 — o retorno (0–9)
ground(0.0, 9.0, .25); motif(2.0, QUICK, 'p25', .11, .1, vib=.006); arp(4.0, 9.0, .045, .5)
note(mus, 4.4, 75, 4.0, 'p50', .02, .3, r=1.2, s=.8)                                                # pedal sob o título
# 2 — a hora vermelha (9–18): o baixo some no degrau vermelho; o Arauto, uma vez, longe
ground(9.0, 11.4, .24); arp(9.0, 11.4, .04, .5)
herald(11.85, .09, 0, 1.2, -.3)
note(mus, 11.6, 39, 2.1, 'p50', .025, r=1.0, s=.8)
ground(13.8, 18.0, .23); motif(14.0, OPEN, 'p25', .08, .15, n=4)
# 3 — o vale vermelho (18–26): o motivo meio tom abaixo, mais lento; o Arauto em eco distante
ground(18.0, 26.0, .22, shift=-1); motif(18.6, SLOW, 'p50', .08, -.1, up=-1, vib=.008); herald(23.2, .06, -12, 1.4, .4)
# 4 — a decisão (26–34): semicolcheias; corrida (J-cut)
ground(26.0, 31.0, .24, 'quarter')
for k in range(4): motif(27.0 + k * 1.0, FAST, 'p25', .09, .1)
ground(31.0, 34.0, .26, 'eighth'); march(30.9, 34.0, .125, .1, .6)
# 5 — Vau-do-Ferro (34–45): banda + trompa de Thessa
ground(34.0, 45.0, .24); arp(34.0, 45.0, .04, .5)
motif(35.0, OPEN, 'p50', .08, .1, vib=.007)
for x in (40.7, 42.7): note(mus, x, HORN[gnote(x)], 1.8, 'horn', .12, -.05)
motif(42.0, QUICK, 'p25', .07, .2, n=4)
# 6 — além da ponte (45–54): cada fenda = uma nota do motivo do Arauto; drone grave
for i, t in enumerate(ev_t('rift')): note(arb, t, ARAUTO[i % 3] - (12 if i >= 3 else 0), 1.8, 'bell', .15, -.3 + .12 * i)
for x in np.arange(45.0, 53.0, 2.0): note(mus, x, 27, 1.9, 'tri', .14, r=.8, s=.8)
# 7 — a ponte (54–66): batalha a quatro vozes; meio tom acima no golpe dourado
SLASH = ev_t('slash')[0]
KLEAD = [75, None, 78, 80, 82, None, 80, 78]


def battle(t0, t1, vol=1., up=0):
    for x in np.arange(t0, t1 - 1e-6, .125):
        i = int(round((x - np.floor(x / 2) * 2) / .125)) % 16; r = gnote(x); ch = CHORD[r]
        if i % 2 == 0: note(mus, x, r - 12 + up + (12 if i % 4 == 2 else 0), .11, 'tri', .34 * vol)
        if i % 4 == 0: put(mus, kick(.36 * vol), x)
        if i % 8 == 4: put(mus, snare(.2 * vol), x)
        put(mus, noise(.03, 12000, .05 * vol * (1. if i % 2 == 0 else .6), .012), x, 1., .3 if i % 2 else -.3)
        if i % 2 == 1: note(mus, x, ch[(i // 2) % 3] + 24 + up, .1, 'tri', .07 * vol, .35)
        if i % 4 == 2: note(mus, x, ch[(i // 4) % 3] + 12 + up, .08, 'p12', .05 * vol, -.4, r=.02, s=1.)
        if i == 0: note(mus, x, HORN[r] + up, min(1.9, t1 - x), 'horn', .08 * vol, -.1)
        if i % 2 == 0 and KLEAD[i // 2]: note(mus, x, KLEAD[i // 2] + up + (0 if r in (39, 34) else 5), .23, 'p50', .08 * vol, .15, vib=.006)


battle(54.0, 55.0, .7); battle(55.0, SLASH, 1.); battle(SLASH, 66.0, 1., 1)
# 8 — o céu escurece (66–77): a banda cai; silêncio real; o motivo do Arauto sozinho
S1 = SIL[0]
ground(66.0, S1[0], .2)
for x in np.arange(S1[1] + .3, 77.0, 2.0): note(mus, x, 27, 1.9, 'tri', .16, r=.9, s=.8)
herald(71.6, .2, 0, 1.3, 0.); herald(74.6, .12, 12, 1.0, .25)
# 9 — Ignira contra a coroa (77–87): os dois motivos juntos; oitava acima na coluna; corte seco
COL = ev_t('goldrise')[0]; CUT = ev_t('cutdry')[0]
ground(77.0, CUT, .22, 'quarter'); march(79.4, COL, .25, .08, 1.2)   # a marcha entra depois da fala de Nara (o chiado mascarava o "f" de "fendas")
herald(77.6, .14, 0, .9, -.2); motif(78.2, QUICK, 'p25', .09, .15)
herald(80.6, .14, -12, .9, .2); motif(COL, OPEN, 'p50', .1, .1, up=12, n=5, vib=.008)
for x in np.arange(CUT + .4, 87.0, 1.0): note(mus, x, 27, .9, 'tri', .14, r=.5)
# 10 — entre as sombras (87–97): o Arauto se afasta
herald(87.6, .12, -12, 1.6, -.3); herald(91.4, .07, -24, 2.0, .3)
ground(92.0, 97.0, .14)
# 11 — o rosto da ameaça (97–110): motivo em caixa de música, termina na dominante; silêncio real; pad grave
S2 = SIL[1]
ground(97.0, S2[0] - .2, .15); motif(97.4, SLOW, 'box', .14, -.1)                               # termina em Lá♯ (82)
pad = np.zeros((N, 2))
for m in (27, 34, 39): put(pad, tri(mtof(m), DUR - S2[1] - .05, .15, r=1.5, s=1.), S2[1] + .05)
mus = echo(mus, taps=((.2, .3), (.34, .2)), fb=.35)
mus += echo(arb, taps=((.4, .35), (.7, .25)), fb=.5, fc=2400)
mus += lp(pad, 260, 4)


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
    if ty.startswith('ese-') or ty in ('silence', 'battle', 'pad'): continue
    if ty == 'grasswind': put(amb, mixs(bed(d, 300, 1500, .16, .6, .15, 3), bed(d, 2500, 6500, .03, .7, .4, 4)), t0)
    elif ty == 'step':
        s = e['surf']; x = lp(noise(.07, 20000, .45 * v, .02), {'stone': 1400, 'grass': 800, 'cobble': 1800, 'far': 600}[s])
        if s == 'stone': x = mixs(x, np.r_[np.zeros(int(.1 * SR)), x * .25])
        if s == 'cobble': x = mixs(x, crush(noise(.04, 7000, .1 * v, .012), 6, 11025))
        put(fx, x, t0, 1., -.1)
    elif ty == 'textblip': put(fx, blip(BLIP[e['who']], .03, .07, .25), t0)   # blips discretos sob a voz (mais altos mascaravam fricativas: "fendas" virava "pendas")
    elif ty == 'redpulse': put(fx, mixs(sweep(110, 55, .3, .16, .5), crush(thump(.5, 50, .2), 6, 11025)), t0)
    elif ty == 'shimmer':
        for i, m in enumerate([85, 88, 92, 97]): put(fx, crush(tri(mtof(m), .14, .2), 6, 22050), t0 + i * .05)
    elif ty == 'bitdrop': put(fx, sweep(440 / 2 ** (e['n'] - 1), 220 / 2 ** (e['n'] - 1), .22, .28, .5), t0)
    elif ty == 'redhum': put(amb, lp(pulse(55, d, .5, .1, r=.4, s=1., a=.2), 300), t0)
    elif ty == 'window': put(fx, whoosh(.25, .12, 800, 3000), t0)
    elif ty == 'clockbell': put(fx, crush(bell(mtof(88), 1.4, .25), 7, 22050), t0, 1., -.2)
    elif ty == 'highwind': put(amb, mixs(bed(d, 300, 1400, .16, .6, .1, 3), bed(d, 2500, 6000, .025, .7, .4, 4)), t0)
    elif ty == 'point': put(fx, whoosh(.2, .2, 700, 2200), t0)
    elif ty == 'reading':
        for i, k in enumerate(np.arange(0, d, .1)): put(fx, crush(tri(mtof(84 + (i % 4) * 3), .08, .1), 6, 22050), t0 + k, 1., .3)
    elif ty == 'lowwind': put(amb, bed(d, 120, 600, .18, .4, .09, 5), t0)
    elif ty == 'leather': put(fx, lp(noise(.18, 20000, .3, .08), 1600), t0)
    elif ty == 'cursor': put(fx, blip(1100, .03, .22), t0)
    elif ty == 'select': put(fx, blip(880, .04, .28), t0); put(fx, blip(1320, .06, .28), t0 + .05)
    elif ty == 'alarmbell':
        for k in np.arange(0, d, e.get('every', 1.)): put(amb, lp(alarm(mtof(66), .18), 2400), t0 + k, 1., .4)
    elif ty == 'bucket': put(fx, mixs(lp(noise(.5, 16000, .35, .25), 2200), thump(.4, 90, .15)), t0, 1., .3)
    elif ty == 'hiss': put(fx, steam(d, .14 * v), t0, 1., .25)
    elif ty == 'river': put(amb, mixs(bed(d, 200, 1200, .07 * v, .4, .3, 13), bed(d, 2000, 5000, .02 * v, .6, .6, 14)), t0)
    elif ty == 'tile': put(fx, mixs(crush(noise(.08, 9000, .25, .02), 6, 11025), tock(.2)), t0, 1., -.3)
    elif ty == 'rift': put(fx, mixs(crush(noise(.5, 3000, .22, .2), 5, 8000), sweep(90, 300, .5, .1, .5)), t0, 1., -.3 + .12 * e['note'])
    elif ty == 'growl': put(fx, growl(d, .22 * v, e.get('f', 55)), t0, 1., rng.uniform(-.4, .4))
    elif ty == 'swirl': put(fx, mixs(sweep(150, 1800, 1.0, .35, .25), whoosh(1.0, .4, 300, 6000)), t0)
    elif ty == 'appear':
        for i, m in enumerate([68, 64, 61]): put(fx, blip(mtof(m + 12), .08, .25), t0 + i * .08)
    elif ty == 'claw': put(fx, mixs(crush(noise(.12, 6000, .28 * v, .04), 5, 8000), lp(noise(.2, 3000, .12 * v, .08), 700)), t0, 1., rng.uniform(-.5, .5))
    elif ty == 'shieldup': put(fx, mixs(metal(700, .7, .6), whoosh(.3, .3, 500, 2000)), t0)
    elif ty == 'silverwall':
        for i, m in enumerate([85, 88, 92, 97, 100]): put(fx, bell(mtof(m), 1.0, .22 * .85 ** i), t0 + i * .04, 1., .3 - .15 * i)
        put(fx, sweep(400, 1600, d, .08, .25), t0)
    elif ty == 'knock': put(fx, mixs(thump(.7, 55, .25), whoosh(.3, .3, 1200, 300)), t0, 1., .3)
    elif ty == 'climb':
        for k in np.arange(0, d, .3): put(fx, mixs(crush(noise(.08, 6000, .18, .03), 5, 8000), tock(.12, False)), t0 + k, 1., -.2)
    elif ty == 'bowdraw': n = int(.3 * SR); put(fx, crush(lp(rng.standard_normal(n), 900) * np.linspace(0, .18, n), 8, 11025), t0)
    elif ty == 'sapshot': put(fx, mixs(whoosh(.25, .5, 1500, 5000), sweep(2400, 1200, .2, .08, .25)), t0); put(fx, thump(.5, 110, .1), t0 + .22)
    elif ty == 'vine':
        n = len(tt(d + .3)); x = lp(np.cumsum(rng.standard_normal(n)) * .01, 900); x = x / (np.abs(x).max() + 1e-9) * (.5 + .5 * np.sin(2 * np.pi * 13 * tt(d + .3)))
        put(fx, mixs(x * .14, bp(rng.standard_normal(n), 1500, 5000) * .05 * np.linspace(1, 0, n)), t0)
    elif ty == 'jump': put(fx, mixs(whoosh(.3, .3, 600, 2500), crush(tri(300, .15, .2, drop=-1.), 6, 16000)), t0)
    elif ty == 'charge': put(fx, mixs(sweep(200, 1600, .5, .25, .25), noise(.5, 20000, .05, 9)), t0)
    elif ty == 'slash': put(fx, mixs(metal(1500, .6, .9), whoosh(.3, .6, 4000, 800), thump(1.3, 45)), t0)
    elif ty == 'goldwave':
        for i, m in enumerate([73, 77, 80, 85, 89]): put(fx, bell(mtof(m), 1.4, .28 * .82 ** i), t0 + i * .05, 1., .2 - .1 * i)
        put(fx, sweep(300, 2400, d * .5, .12, .25), t0)
    elif ty == 'dissolve':
        for k in np.arange(0, d, .07): put(fx, blip(mtof(rng.choice([87, 90, 92, 97, 99])), .04, .1, .125), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'fanfare':   # fanfarra curta: Ré♯–Fá♯–Lá♯–Ré♯ (os moradores a salvo)
        for i, m in enumerate([75, 78, 82, 87]): put(fx, pulse(mtof(m), .12 if i < 3 else .5, .5, .18, r=.05 if i < 3 else .3), t0 + i * .12, 1., .1)
        put(fx, tri(mtof(63), .9, .22, r=.4), t0 + .36)
    elif ty == 'windfall': x = bed(d, 150, 700, .2, .3, .08); put(amb, x * np.linspace(1, 0, len(x)) ** 1.5, t0)
    elif ty == 'glasspulse': put(fx, mixs(lp(pulse(41, .9, .5, .2, r=.6, s=1.), 260), crush(bell(mtof(47), 2.2, .3), 7, 22050)), t0)
    elif ty == 'reveal':
        n = e['n']; f0 = 220 / 2 ** ((4 - n) * .25) if e.get('back') else 330 / 2 ** (n * .3)
        put(fx, mixs(sweep(f0, f0 * (1.5 if e.get('back') else .5), .4, .16, .5), lp(noise(.4, 3000, .06, .3), 900)), t0)
    elif ty == 'crownchime':
        for k in np.arange(0, d, .45): put(fx, crush(bell(mtof(rng.choice([95, 98, 100, 103])), .9, .08), 7, 22050), t0 + k + rng.uniform(0, .2), 1., rng.uniform(-.5, .5))
    elif ty == 'stop': put(fx, sweep(300, 80, .3, .1, .5), t0)
    elif ty == 'riftshake':
        n = len(tt(d)); put(amb, lp(rng.standard_normal(n), 220) * .12 * (.6 + .4 * np.sin(2 * np.pi * 7 * tt(d))), t0)
    elif ty == 'goldrise': put(fx, mixs(sweep(200, 2000, d, .2, .25), lp(pulse(220, d + .6, .25, .08, r=.5, s=1., a=.3), 1800)), t0)
    elif ty == 'glassgold':
        for i, k in enumerate(np.arange(0, d, .08)): put(fx, crush(bell(mtof([92, 95, 99, 104][i % 4]), .7, .12), 7, 22050), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'cutdry': put(fx, mixs(sweep(1200, 80, .35, .2, .5), thump(.6, 50, .3)), t0)
    elif ty == 'mosaic':
        for i in range(6): put(fx, blip(1200 - i * 120, .03, .1), t0 + i * .06)
    elif ty == 'glint': put(fx, crush(bell(mtof(rng.choice([98, 101, 103])), .6, .06), 7, 22050), t0, 1., .4)
    elif ty == 'crickets': put(amb, crickets(d, .03 * v / .5, 4), t0)
    elif ty == 'nightwind': put(amb, mixs(bed(d, 150, 600, .12, .4, .07, 8), bed(d, 1800, 4500, .02, .6, .2, 9)), t0)
    elif ty == 'riftclose': put(fx, mixs(sweep(300, 70, d, .12, .5), crush(noise(d, 3000, .1, d / 2), 5, 8000)), t0)
    else: raise ValueError('evento sem som: ' + ty)

# ============ VOZ ============
vox, sr = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
require(sr == SR and len(vox) >= N, 'narracao-raw inválida'); vox = hp(vox[:N], 80)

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
mus *= 10 ** (-20 / 20) * vr / rms(mus); amb *= 10 ** (-21.5 / 20) * vr / rms(amb); fx *= 10 ** (-15.5 / 20) * vr / rms(fx)


def cap(x, ceil_db, target_db):   # teto por fala: abaixa só a janela da fala que passar do teto (rampas de 150 ms)
    gcur = np.ones(N); r = int(.15 * SR); fixed = []
    for c in TL['cues']:
        i, j = int(c['t0'] * SR), int(c['speech_end'] * SR); rel = 20 * np.log10(np.sqrt(np.mean(x[i:j] ** 2)) + 1e-12) - 20 * np.log10(np.sqrt(np.mean(vox[i:j] ** 2)) + 1e-12)
        if rel > ceil_db:
            g = 10 ** ((target_db - rel) / 20); w = np.ones(N); w[i:j] = g
            w[max(0, i - r):i] = np.linspace(1, g, i - max(0, i - r)); w[j:j + r] = np.linspace(g, 1, len(w[j:j + r])); gcur = np.minimum(gcur, w); fixed.append((c['id'], round(rel, 1)))
    return x * gcur[:, None], fixed


mus, capm = cap(mus, -18.5, -20.5); fx, capf = cap(fx, -14., -16.); amb, capa = cap(amb, -18., -21.)
print('teto por fala — música:', capm, 'efeitos:', capf, 'ambiência:', capa)
oenv = eo.music_envelope(N, SR, T0_OUTRO, TL['outro']['duration'])[:, None]; mus *= oenv; amb *= oenv
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask(SIL)
for x in (vox, mus, fx, amb): x *= allmask
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'ré♯ dórico (dominante Lá♯)', 'form': 'diálogo de dois motivos: a Chama × o Arauto; dois silêncios reais; termina na dominante',
    'motif': 'Ré♯–Fá♯–Sol♯–Lá♯ · Dó♯–Lá♯ (75,78,80,82,85,82)', 'arauto_motif': 'Si–Fá–Mi (71,65,64), sino de vidro, eco 0,4/0,7 s, realimentação 0,5', 'silences': SIL, 'sections': [
    [0, 9, 'motivo em pulso 25 %; arpejo de Iros; pedal sob o título'], [9, 18, 'baixo some no degrau vermelho; motivo do Arauto longe'], [18, 26, 'motivo meio tom abaixo; Arauto em eco'],
    [26, 34, 'semicolcheias; corrida'], [34, 45, 'banda + trompa de Thessa'], [45, 54, 'fendas = notas do motivo do Arauto; drone'], [54, 66, 'batalha a quatro vozes; meio tom acima no golpe'],
    [66, SIL[0][0], 'banda cai'], list(SIL[0]) + ['silêncio total'], [SIL[0][1], 77, 'motivo do Arauto sozinho'], [77, CUT, 'dois motivos; oitava acima na coluna dourada'],
    [CUT, 87, 'corte seco; drone'], [87, 97, 'o Arauto se afasta; grilos'], [97, SIL[1][0], 'caixa de música; termina em Lá♯'], list(SIL[1]) + ['silêncio total (Ignira)'], [SIL[1][1], 110, 'pad grave passa-baixa 260 Hz']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS; silêncios {SIL}')
