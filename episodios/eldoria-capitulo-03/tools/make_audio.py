"""Som do Capítulo 3 (autoral): partitura chiptune original + foley sintetizado + ambiência + voz, a partir de timeline.json e events.json.

Forma (TREATMENT §7): um RELÓGIO — tique-taque de madeira e ruído — que muda de subdivisão com a hora do dia (semínima de manhã,
um por compasso nas colinas, colcheia no poente, semicolcheia na contagem regressiva), PARA no pôr do sol e dá lugar ao sino da
primeira estrela. Motivo da série transposto para lá dórico (Lá–Dó–Ré–Mi · Sol–Mi; dominante Mi): caixa de música no close do
astrolábio, pulso 25 % + arpejo de Iros nas colinas, motivo aberto com eco na revelação, dança agitada de Iros na torre, arpejo solo
nos registros, drone depois do silêncio da ocular, ostinato no poente, batalha a três vozes (Kael pulso 50 %, Nara pulso 12,5 %, Iros
triângulo) que sobe um tom no golpe dourado, sino noturno no mapa e o motivo lento terminando na dominante sem resolver.
Som orgânico: a respiração de Iros na descoberta. Silêncios reais (todos os stems zerados): 48,8–49,3 s e 71,2–71,8 s.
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
SIL = [(48.8, 49.3), (71.2, 71.8)]
A1, E2, A2, B2, C3, D3, E3, G3, A3, B3, C4, D4, E4, Fs4, G4, A4, B4, C5, D5, E5, Fs5, G5, A5 = 33, 40, 45, 47, 48, 50, 52, 55, 57, 59, 60, 62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79, 81


def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    x = {'tri': lambda: tri(f, d, vol, **k), 'p12': lambda: pulse(f, d, .125, vol, **k), 'p25': lambda: pulse(f, d, .25, vol, **k),
         'p50': lambda: pulse(f, d, .5, vol, **k), 'bell': lambda: bell(f, d, vol), 'box': lambda: musicbox(f, d, vol), 'flute': lambda: flute(f, d, vol)}[inst]()
    put(buf, x, t, 1., pan)


mus = np.zeros((N, 2))
def clock(t0, t1, every, vol=.18):
    for i, x in enumerate(np.arange(t0, t1 - 1e-6, every)): put(mus, tock(vol, i % 2 == 0), x, 1., .25 if i % 2 else -.25)

# A — o astrolábio (0–2,6): só o relógio; depois a caixa de música com o motivo (2,6–9)
for e in EVS:
    if e['type'] == 'tick': clock(e['t'], e['t'] + e['d'], e['every'], .16 if e['every'] >= .5 else .13)
for t0, m, d in [(2.8, A4, .9), (3.8, C5, .9), (4.8, D5, .9), (5.8, E5, 1.4), (7.2, G5, .45), (7.7, E5, 1.2)]: note(mus, t0, m + 12, d, 'box', .3, .15)
for t0 in np.arange(3.0, 9.0, 2.): note(mus, t0, A2, 1.9, 'tri', .26, r=.4, s=.6)
# B — as colinas (9–18): o motivo em pulso 25 %, arpejo de Iros, baixo; o relógio a um por compasso
CHB = [(A2, [A3, C4, E4]), (D3, [D4, Fs4, A4 - 12 + 12]), (A2, [A3, C4, E4]), (G3 - 12, [G3, B3, D4])]
for t0, m, d in [(9.4, A4, .45), (9.9, C5, .45), (10.4, D5, .45), (10.9, E5, 1.4), (12.4, D5, .45), (12.9, C5, .45), (13.4, B4, .9), (14.4, A4, 1.4), (16.0, G4, .45), (16.5, A4, 1.3)]:
    note(mus, t0, m, d, 'p25', .12, .1, vib=.006)
for bar in range(5):
    b0 = 9 + bar * 2; root, ch = CHB[bar % 4]
    for b in range(4): note(mus, b0 + b * .5, root if b % 2 == 0 else root + 7, .45, 'tri', .3)
    for i in range(8): note(mus, b0 + i * .25, ch[[0, 1, 2, 1][i % 4]] + 12, .2, 'tri', .07, .35)
clock(9.0, 18.0, 2., .12)
# C — Céu-Alto (18–27): o motivo inteiro e aberto, pulso 50 % com eco, pedal sob o título
for t0, m, d in [(18.5, A4, .9), (19.5, C5, .9), (20.5, D5, .9), (21.5, E5, 1.8), (23.4, G5, .5), (23.9, E5, 2.4)]: note(mus, t0, m, d, 'p50', .09, -.1, vib=.008)
for m in (A3, C4, E4): note(mus, 18.0, m, 4.4, 'p50', .025, .3, r=1., s=.8); note(mus, 22.5, m + 2 if m == C4 else m, 4.4, 'p50', .025, -.3, r=1., s=.8)
note(mus, 18.0, A2, 9.0, 'tri', .26, r=1.5, s=.8)
for i in range(16): note(mus, 22.9 + i * .25, [A4, C5, E5, A5][i % 4], .2, 'p12', .04, .35)
# D — Iros em casa (27–38): dança agitada em colcheias de triângulo; Nara responde uma vez (a ironia, 34,3)
DANCE = [A4, C5, E5, C5, D5, Fs5, A5, Fs5]
for k, t0 in enumerate(np.arange(27.3, 37.8, .25)): note(mus, t0, DANCE[k % 8] - (0 if (k // 16) % 2 == 0 else 2), .18, 'tri', .11, .3, r=.05, s=.6)
for k, t0 in enumerate(np.arange(27.5, 37.8, .5)): note(mus, t0, [A2, E3, D3, A2][k % 4], .4, 'tri', .26)
for k, t0 in enumerate(np.arange(27.5, 37.8, 1.)): put(mus, kick(.25), t0); put(mus, hat(.04), t0 + .5, 1., .4)
for k, (t0, m) in enumerate([(34.3, E5), (34.55, C5), (34.8, A4)]): note(mus, t0, m, .08, 'p12', .1, -.45, r=.02, s=1.)
# E — os registros (38–46): o arpejo de Iros sozinho e devagar; pedal
for k, t0 in enumerate(np.arange(38.2, 46.0, .5)): note(mus, t0, [A4, E5, C5, E5, D5, A4, B4, E5][k % 8], .45, 'tri', .1, .25, r=.2, s=.5)
for t0 in np.arange(38.0, 46.0, 2.): note(mus, t0, A2, 1.9, 'tri', .22, r=.5, s=.6)
# F — fora de hora (46–56): o arpejo sobe com o telescópio; silêncio; drone grave depois
for k, t0 in enumerate(np.arange(46.3, 48.75, .125)): note(mus, t0, [A4, C5, E5, A5][k % 4] + min(7, k // 4), .11, 'tri', .08 + .04 * k / 20, .2)
for t0 in np.arange(49.4, 56.0, 1.): note(mus, t0, A1, 1.0, 'p50', .05, r=.3, s=.8); note(mus, t0, E2, 1.0, 'p50', .03, r=.3, s=.8)
# G — o poente (56–62,9): ostinato de ruído crescendo; baixo cromático; camadas descem por degrau (aplicado depois)
for i, t0 in enumerate(np.arange(56.0, 62.8, .25)):
    g = .25 + .75 * (t0 - 56) / 6.8
    put(mus, noise(.08, 7000, .1 * g, .03), t0, 1., -.2 if i % 2 else .2)
    if i % 4 == 0: note(mus, t0, A1 + min(7, int(t0 - 56)), 1.0, 'tri', .3 * g, r=.2)
# H — a batalha (63–78): três vozes no mesmo compasso; tique em semicolcheias; para no pôr do sol; volta inteira com a estrela
BCH = [[A3, C4, E4], [D4, Fs4, A4], [G3, B3, D4], [E4 - 12, G3, B3]]
KLEAD = [[A4, None, C5, D5, E5, None, D5, C5], [D5, None, Fs5, None, A5, G5, Fs5, D5], [B4, None, D5, G5, None, Fs5, E5, D5], [E5, D5, B4, G4, E4, None, None, None]]
def battle(t0, t1, vol=1., up=0, thin=False):
    for bar in range(int(np.ceil((t1 - t0) / 2))):
        b0 = t0 + bar * 2; ch = [m + up for m in BCH[bar % 4]]
        for i in range(16):
            x0 = b0 + i * .125
            if x0 >= t1: break
            if i % 2 == 0: note(mus, x0, ch[(i // 2) % 3] + 12, .1, 'p12', .05 * vol, -.4, r=.02, s=1.)        # Nara
            if i % 2 == 1 and not thin: note(mus, x0, ch[(i // 2) % 3] + 24, .1, 'tri', .09 * vol, .35)          # Iros
            if i % 4 == 0: put(mus, kick(.42 * vol), x0)
            if i % 8 == 4: put(mus, snare(.2 * vol), x0)
            put(mus, tock(.07 * vol, i % 2 == 0), x0, 1., .3 if i % 2 else -.3)                               # o relógio em semicolcheias
            if i % 2 == 0: note(mus, x0, ch[0] - 24 + (7 if i % 4 == 2 else 0), .12, 'tri', .36 * vol)
        if not thin:
            for i, m in enumerate(KLEAD[bar % 4]):
                if m and b0 + i * .25 < t1: note(mus, b0 + i * .25, m + up, .23, 'p50', .09 * vol, .15, vib=.006)  # Kael
battle(63.0, 66.0, .8, thin=True); battle(66.0, 71.2, 1.)
for i, m in enumerate([E5, A5, B4 + 12, E5 + 12]): note(mus, 71.8 + i * .12, m, 1.4, 'bell', .2, .3 - i * .2)
battle(72.4, 76.05, 1.); battle(76.05, 78.0, 1.15, up=2)
for m in (B3, D4 + 1, Fs4 + 1): note(mus, 76.05, m, 1.9, 'p50', .035, r=1.2, s=.7)
# I — a anomalia (78–88): pedal noturno; o motivo em sino, 4 notas, só até a dominante
for t0 in np.arange(78.0, 88.0, 2.): note(mus, t0, A1 + 12, 2.0, 'tri', .2, r=.6, s=.6)
for t0, m in [(83.2, A4), (84.2, C5), (85.2, D5), (86.2, E5)]: note(mus, t0, m, 1.3, 'bell', .3)
# J — Iros deixa a torre (88–105): o motivo devagar, termina na dominante (Mi) sem resolver; pad grave sob a pergunta
for t0, m, d in [(88.6, A4, .9), (89.6, C5, .9), (90.6, D5, .9), (91.6, E5, 1.6), (93.2, G5, .5), (93.7, E5, 2.4)]: note(mus, t0, m, d, 'box', .28, -.1)
for t0 in np.arange(88.0, 96.0, 2.): note(mus, t0, A1 + 12, 2.0, 'tri', .2, r=.6, s=.6)
pad = np.zeros((N, 2))
for m in (A1, E2, A2): put(pad, tri(mtof(m), DUR - 96.6, .3, r=1.5, s=1.), 96.6)
mus += lp(pad, 260, 4)
mus = echo(mus)


def window_mask(spans, fade=.01):
    m = np.ones(N)
    for a, b in spans:
        ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
        m[ia:ib] = 0; m[max(0, ia - f):ia] *= np.linspace(1, 0, ia - max(0, ia - f)); m[ib:ib + f] *= np.linspace(0, 1, len(m[ib:ib + f]))
    return m[:, None]
# camadas saem por degrau de paleta no poente (56,4 · 57,2 · 58,0 · 58,8): o ostinato cresce, o resto desce
for a, g in ((56.4, .85), (57.2, .7), (58.0, .58), (58.8, .5)):
    mus[int(a * SR):int(61.9 * SR)] *= g / ([1, .85, .7, .58][[56.4, 57.2, 58.0, 58.8].index(a)])

# ============ FOLEY E AMBIÊNCIA ============
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
put(amb, crickets(2.3, .02, 1), 46.3); put(amb, crickets(6.6, .02, 2), 49.4)   # grilos distantes pela fresta da cúpula
for e in EVS:
    ty, t0, d, v = e['type'], e['t'], e.get('d', 0), e.get('v', 1.)
    if ty.startswith('ese-') or ty in ('tick', 'silence', 'battle', 'battle2'): continue
    if ty == 'lock': put(fx, mixs(metal(2200 - 300 * e['n'], .18, .35), tock(.4)), t0, 1., -.2 + .2 * e['n'])
    elif ty == 'needle': put(fx, crush(tri(mtof(93), .4, .16, r=.3), 6, 22050), t0); put(fx, whoosh(.3, .15, 1500, 5000), t0)
    elif ty == 'mosaic':
        for i in range(6): put(fx, blip(1200 - i * 120, .03, .1), t0 + i * .06)
    elif ty == 'birds':
        for k in rng.uniform(0, d, int(d * 1.3)):
            f0 = rng.uniform(2600, 3800)
            for j in range(rng.integers(2, 4)): put(amb, np.sin(2 * np.pi * (f0 + 600 * np.sin(np.linspace(0, 3, int(.07 * SR)))) * tt(.07)) * np.hanning(int(.07 * SR)) * .05 * v, t0 + k + j * .09, 1., rng.uniform(-.7, .7))
    elif ty == 'forestwind': put(amb, mixs(bed(d, 150, 700, .22, .5, .08), bed(d, 1500, 4000, .04, .6, .3, 2)), t0)
    elif ty == 'wind': put(amb, bed(d, 200, 900, .25, .5, .13), t0)
    elif ty == 'highwind': put(amb, mixs(bed(d, 300, 1400, .14, .6, .1, 3), bed(d, 2500, 6000, .02, .7, .4, 4)), t0)
    elif ty == 'windchime':
        for k in np.arange(0, d, .7): put(amb, bell(mtof(rng.choice([88, 91, 93, 95, 100])), .9, .07), t0 + k + rng.uniform(0, .3), 1., rng.uniform(-.6, .6))
    elif ty == 'windfall': x = bed(d, 150, 700, .22, .3, .08); put(amb, x * np.linspace(1, 0, len(x)) ** 1.5, t0)
    elif ty == 'step':
        s = e.get('surf'); x = lp(noise(.07, 20000, .45 * v, .02), {'stone': 1400, 'grass': 900, 'moss': 600, 'wood': 1100}[s])
        if s in ('stone', 'wood'): x = mixs(x, np.r_[np.zeros(int(.1 * SR)), x * .25])
        if s == 'wood': x = mixs(x, thump(.25 * v, 140, .08))
        put(fx, x, t0, 1., -.1)
    elif ty == 'glove': put(fx, lp(noise(.18, 20000, .3, .08), 1600), t0)
    elif ty == 'window': put(fx, whoosh(.25, .25, 800, 3000), t0)
    elif ty == 'timestep': put(fx, sweep(660, 880, .18, .12, .25), t0)
    elif ty == 'glint':
        for i, m in enumerate([91, 95, 98]): put(fx, crush(tri(mtof(m), .12, .14), 6, 22050), t0 + i * .05, 1., .4)
    elif ty == 'shimmer':
        for i, m in enumerate([81, 84, 88, 93]): put(fx, crush(tri(mtof(m), .14, .2), 6, 22050), t0 + i * .05)
    elif ty == 'door': put(fx, mixs(lp(noise(.5, 8000, .3, .25), 700) * np.sin(2 * np.pi * 9 * tt(.5)) ** 2, thump(.6, 70, .2)), t0)
    elif ty == 'room': put(amb, bed(d, 200, 800, .07, .3, .1, 5), t0)
    elif ty == 'creak':
        n = int(.35 * SR); x = lp(np.cumsum(rng.standard_normal(n)) * .01, 700); x = x / (np.abs(x).max() + 1e-9) * (.5 + .5 * np.sin(2 * np.pi * 11 * tt(.35))); put(fx, crush(x * .16, 8, 11025), t0)
    elif ty == 'globe':
        for i in range(5): put(fx, crush(metal(900 - i * 40, .2, .25 * .7 ** i), 7, 16000), t0 + i * .18, 1., .3 * (-1) ** i)
    elif ty == 'armillary':
        for k in np.arange(0, d, 1.0): put(amb, tock(.06, False), t0 + k, 1., -.3)
    elif ty == 'unroll': put(fx, mixs(lp(noise(d, 20000, .25, 9), 3000) * np.linspace(1, .3, len(tt(d))), thump(.3, 120, .15)), t0)
    elif ty == 'paper': put(fx, lp(noise(.2, 20000, .2, .08), 3500), t0)
    elif ty == 'lensdown': put(fx, mixs(metal(2600, .2, .25), thump(.25, 160, .08)), t0)
    elif ty == 'candle': put(amb, mixs(bed(d, 300, 1200, .03, .5, 3, 6), crush(noise(d, 3000, .01, 9), 6, 11025)), t0)
    elif ty == 'gears':
        for k in np.arange(0, d, .09): put(fx, crush(tock(.12, int(k / .09) % 2 == 0), 6, 16000), t0 + k, 1., -.2)
    elif ty == 'redmark':
        for k in np.arange(0, 2.2, .25): put(fx, blip(196, .06, .12, .25), t0 + k)
    elif ty == 'breath':   # respiração rápida de Iros: ruído filtrado sem bitcrush (o som orgânico do capítulo)
        for k in np.arange(0, d, .38): n = int(.28 * SR); put(fx, bp(rng.standard_normal(n), 500, 2200) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2 * .16, t0 + k)
    elif ty == 'riftcrack': put(fx, mixs(crush(noise(.4, 4000, .3, .1), 5, 8000), thump(.8, 42, .4)), t0)
    elif ty == 'bitdrop': put(fx, sweep(440 / 2 ** (e['n'] - 1), 220 / 2 ** (e['n'] - 1), .22, .28, .5), t0)
    elif ty == 'riftopen': put(fx, mixs(crush(noise(.6, 3000, .3, .2), 5, 8000), sweep(90, 300, .6, .12, .5), thump(.6, 40, .4)), t0)
    elif ty == 'rise': put(fx, mixs(lp(noise(.8, 6000, .25 * (1.5 if e.get('big') else 1), .4), 900), sweep(60, 140, .8, .12, .5)), t0)
    elif ty == 'swirl': put(fx, mixs(sweep(150, 1800, 1.1, .35, .25), whoosh(1.1, .4, 300, 6000)), t0)
    elif ty == 'appear':
        for i, m in enumerate([67, 62, 55]): put(fx, blip(mtof(m + 12), .08, .25), t0 + i * .08)
    elif ty == 'cursor': put(fx, blip(1100, .03, .22), t0)
    elif ty == 'select': put(fx, blip(880, .04, .28), t0); put(fx, blip(1320, .06, .28), t0 + .05)
    elif ty == 'hop': put(fx, crush(tri(400, .1, .28, drop=-1.), 6, 16000), t0)
    elif ty == 'slash': put(fx, mixs(metal(1500, .6, .9), whoosh(.3, .6, 4000, 800), thump(1.3, 45)), t0)
    elif ty == 'dissolve':
        for k in np.arange(0, d, .07): put(fx, blip(mtof(rng.choice([86, 89, 91, 93, 98])), .04, .1, .125), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'astrolabe':
        for i in range(4): put(fx, mixs(metal(2000 + i * 150, .12, .2), tock(.15)), t0 + i * .12)
    elif ty == 'claw': put(fx, mixs(whoosh(.4, .35, 300, 1500), crush(noise(.3, 5000, .15, .1), 5, 8000)), t0)
    elif ty == 'whoosh': put(fx, whoosh(.35, .5, 2500, 400), t0)
    elif ty == 'land': put(fx, mixs(thump(.8, 70, .2), lp(noise(.15, 16000, .3, .05), 1500)), t0)
    elif ty == 'bitup': put(fx, sweep(220 * 2 ** (e['n'] * .25), 330 * 2 ** (e['n'] * .25), .12, .2, .5), t0)
    elif ty == 'star':   # o sino da primeira estrela: o primeiro som depois do silêncio do pôr do sol
        for i, m in enumerate([88, 93, 95, 100]): put(fx, bell(mtof(m), 1.8, .35 * .8 ** i), t0 + i * .07, 1., .4)
    elif ty == 'crank':
        for k in np.arange(0, d, .11): put(fx, crush(tock(.14, int(k / .11) % 2 == 0), 6, 16000), t0 + k, 1., -.4)
    elif ty == 'beam': put(fx, mixs(sweep(2400, 600, .5, .14, .25), whoosh(.5, .3, 5000, 1200)), t0)
    elif ty == 'runecircle':
        for i, m in enumerate([69, 72, 76, 81, 84]): put(fx, crush(tri(mtof(m), .25, .16), 6, 22050), t0 + i * .05)
        put(fx, lp(pulse(82, 1.2, .5, .12, r=.6, s=1.), 500), t0)
    elif ty == 'pin': put(fx, mixs(metal(600, .5, .5), thump(.8, 60)), t0)
    elif ty == 'bowdraw':
        n = int(.3 * SR); put(fx, crush(lp(rng.standard_normal(n), 900) * np.linspace(0, .18, n), 8, 11025), t0)
    elif ty == 'whiz': put(fx, mixs(whoosh(.25, .5, 1500, 5000), sweep(2400, 1200, .2, .08, .25)), t0)
    elif ty == 'hit': put(fx, crush(mixs(thump(1.1, 70, .25), noise(.15, 9000, .4, .04)), 6, 11025), t0); put(fx, crush(tri(mtof(91), .1, .15), 6, 22050), t0)
    elif ty == 'charge': put(fx, mixs(sweep(200, 1600, .5, .25, .25), noise(.5, 20000, .05, 9)), t0)
    elif ty == 'riftclose': put(fx, mixs(sweep(300, 70, d, .15, .5), crush(noise(d, 3000, .12, d / 2), 5, 8000)), t0)
    elif ty == 'motes':
        for k in np.arange(0, d, .25): put(fx, crush(tri(mtof(rng.choice([86, 91, 93])), .2, .05, r=.15), 6, 22050), t0 + k, 1., rng.uniform(-.6, .6))
    elif ty == 'night': put(amb, mixs(crickets(d, .025, 3), bed(d, 150, 500, .04, .3, .1, 7)), t0)
    elif ty == 'ruler': put(fx, mixs(metal(1700, .25, .25), thump(.2, 150, .1)), t0)
    elif ty == 'pen': put(fx, crush(bp(rng.standard_normal(len(tt(d))), 2500, 6000) * .08 * (.6 + .4 * np.sin(2 * np.pi * 7 * tt(d))), 8, 22050), t0)
    elif ty == 'cross': put(fx, mixs(lp(pulse(55, 1.4, .5, .12, r=.8, s=1.), 300), bell(mtof(64), 1.4, .2)), t0)
    elif ty == 'pulse':
        for k in np.arange(0, d, e['every']): put(fx, lp(pulse(65, .25, .5, .1, r=.15, s=1.), 400), t0 + k)
    elif ty == 'buckle': put(fx, metal(2400, .12, .35), t0); put(fx, lp(noise(.1, 20000, .2, .04), 2500), t0 + .08)
    elif ty == 'crickets': put(amb, crickets(d, .03, 4), t0)
    elif ty == 'lamp': put(amb, bed(d, 300, 1200, .025, .5, 3, 8), t0)
    elif ty == 'shutter':
        n = len(tt(d)); x = lp(np.cumsum(rng.standard_normal(n)) * .01, 500); x = x / (np.abs(x).max() + 1e-9) * (.6 + .4 * np.sin(2 * np.pi * 6 * tt(d))); put(fx, crush(x * .22, 8, 11025), t0)
    elif ty == 'shutclose': put(fx, mixs(metal(500, .5, .5), thump(1., 55, .35)), t0)
    elif ty == 'redpulse':
        for k in np.arange(0, d, e['every']): put(fx, lp(pulse(49, .2, .5, .05, r=.12, s=1.), 300), t0 + k)
    elif ty == 'textblip': put(fx, blip({'iros': 1040, 'nara': 760}[e['who']], .035, .15, .25), t0)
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
mus *= 10 ** (-20 / 20) * vr / rms(mus); amb *= 10 ** (-23 / 20) * vr / rms(amb); fx *= 10 ** (-17 / 20) * vr / rms(fx)
oenv = eo.music_envelope(N, SR, T0_OUTRO, TL['outro']['duration'])[:, None]; mus *= oenv; amb *= oenv
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask(SIL)
for x in (vox, mus, fx, amb): x *= allmask
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'lá dórico (si dórico no golpe dourado)', 'motif': 'A-C-D-E · G-E (série, transposto)', 'sections': [
    [0, 2.6, 'relógio do astrolábio (semínima) e travas'], [2.6, 9, 'motivo em caixa de música'], [9, 18, 'pulso 25 % + arpejo de Iros; relógio a um por compasso'],
    [18, 27, 'motivo aberto em pulso 50 % com eco; pedal sob o título'], [27.3, 37.8, 'dança agitada de Iros (triângulo em colcheias); staccato de Nara em 34,3'],
    [38, 46, 'arpejo solo de Iros; relógio a cada 2 s'], [46.3, 48.8, 'arpejo sobe; relógio em colcheias'], [48.8, 49.3, 'silêncio total'],
    [49.4, 56, 'drone grave'], [56, 61.9, 'ostinato de ruído; camadas descem por degrau; relógio em semicolcheias'], [63, 71.2, 'batalha a três vozes + relógio'],
    [71.2, 71.8, 'silêncio total (pôr do sol)'], [71.8, 78, 'sino da estrela; batalha inteira; sobe um tom em 76,05'], [78, 88, 'pedal noturno; motivo em sino até a dominante'],
    [88.6, 96.1, 'motivo lento em caixa de música, termina na dominante (Mi)'], [96.6, 105, 'pad grave passa-baixa 260 Hz']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS')
