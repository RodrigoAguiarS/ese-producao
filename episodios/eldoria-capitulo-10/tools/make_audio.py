"""Som do Capítulo 10 (autoral): partitura chiptune original + foley sintetizado + ambiência + vozes, a partir de timeline.json e events.json.

Forma (TREATMENT §7): A RODA, em si dórico (a série sobe um tom por capítulo: ... lá → si).
- Motivo da Chama (série): Si–Ré–Mi–Fá♯ · Lá–Fá♯; dominante Fá♯; TÔNICA Si (só aqui o motivo termina nela). Avesso: a inversão
  (Si–Sol♯–Fá♯–Mi · Dó♯–Mi), abafada e mono. Arauto: Si–Fá–Mi em sino de vidro (Cap. 6).
- Cena 1: as duas versões (Chama à direita, Avesso à esquerda) retomadas do Mi do Cap. 9; o cancelamento corta seco.
- Cena 2: o pulso de Kael sozinho, fragmentos parando em Fá♯. Cena 3: cada voz entra com quem fala (Iros, Thessa, Nara), uma por vez.
- Cena 4: quase nada; silêncio real; uma nota (Si) para Ignira. Cena 5: ostinato de inventário; uma nota por item.
- Cena 6: A RODA — o motivo em cânone a quatro vozes, uma entrada por compasso. Cena 7: o abafado do Avesso, a inversão, o sino do Arauto.
- Cena 8: a roda vira batalha; cada ação acrescenta a voz de quem age; a subida de Kael em sequência ascendente.
- Cena 9: o pulso de Kael e a nota de Ignira. Cena 10: arpejo do anel (oito notas); silêncio real; a canção de Aurin (pulso 50 % mono, sem eco)
  e o sino de vidro a imitando com 0,35 s de atraso (o reflexo). Cena 11: o sino do Arauto partido (Si–Fá, sem o Mi); o motivo inteiro a
  quatro vozes RESOLVE EM SI. Cena 12: o motivo uma última vez, sozinho, terminando em Si; pad grave sob a pergunta; corte depois dela.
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
CUE = {c['id']: c for c in TL['cues']}
at = lambda k, d=0: CUE[k]['t0'] + d
ev_t = lambda ty: [e['t'] for e in EVS if e['type'] == ty]
MOTIF = [71, 74, 76, 78, 81, 78]                         # Si–Ré–Mi–Fá♯ · Lá–Fá♯
INV = [71, 68, 66, 64, 61, 64]                           # inversão em torno de Si (o Avesso)
BM = [59, 62, 66]; AM = [57, 61, 64]; GM = [55, 59, 62]; EM = [52, 56, 59]; FSM = [54, 57, 61]
mus = np.zeros((N, 2)); horns = np.zeros((N, 2)); av = np.zeros((N, 2)); dry = np.zeros((N, 2))   # dry = sem eco (a canção de Aurin)

# estado da janela (vermelho = Avesso) a partir dos eventos 'flip' do filme
red = np.zeros(N); state = 0; last = 0
for e in sorted([e for e in EVS if e['type'] == 'flip'], key=lambda e: e['t']):
    i = int(e['t'] * SR); red[last:i] = state; state = e.get('up', 0); last = i
red[last:] = state


def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    x = {'tri': lambda: tri(f, d, vol, **k), 'p12': lambda: pulse(f, d, .125, vol, **k), 'p25': lambda: pulse(f, d, .25, vol, **k),
         'p50': lambda: pulse(f, d, .5, vol, **k), 'bell': lambda: bell(f, d, vol), 'flute': lambda: flute(f, d, vol), 'horn': lambda: horn(f, d, vol),
         'box': lambda: musicbox(f, d, vol)}[inst]()
    put(buf, x, t, 1., pan)


def arp(buf, a, b, chords, step=.5, up=12, vol=.05, pan=.35):   # arpejo de triângulo (Iros)
    for i, x in enumerate(np.arange(a, b, step)): ch = chords[int((x - a) // 2) % len(chords)]; note(buf, x, ch[[0, 1, 2, 1][i % 4]] + up, step * .6, 'tri', vol, pan)


# 1 — a escolha suspensa (0–8): o Mi em que o Cap. 9 parou; as duas versões; o cancelamento corta seco
CANCEL = ev_t('buzz')[0]
note(mus, 0.0, 64, 1.6, 'p25', .05, .5, r=.6); note(av, 0.0, 64, 1.6, 'p50', .05, -.5, r=.6)
for j in range(6):
    t0 = 1.4 + j * .9; d = .8
    if t0 + d > CANCEL: d = CANCEL - t0
    if d <= .05: break
    note(mus, t0, MOTIF[j], d, 'p25', .055, .6, vib=.004); note(av, t0, INV[j], d, 'p50', .055, -.6)
note(mus, 0.0, 47, CANCEL, 'tri', .14, r=.02, s=1.)
# 2 — o dilema (8–17): o pulso de Kael sozinho, sempre parando em Fá♯
for t0, ph in ((8.6, [71, 74]), (10.4, [74, 76, 78]), (12.6, [71, 74, 76, 78]), (15.0, [78])):
    for j, m in enumerate(ph): note(mus, t0 + j * .45, m, .4 if j < len(ph) - 1 else 1.3, 'p25', .055, -.15, vib=.004)
note(mus, 8.0, 35, 9.0, 'tri', .12, r=1., s=1.)
# 3 — as consequências (17–29): cada voz entra com quem fala, uma por vez
ir3 = np.zeros((N, 2)); arp(ir3, at('iros1'), at('thessa1'), [BM, GM], step=.25, vol=.05); mus += ir3
for j, m in enumerate([71, 69, 67, 66]): note(horns, at('thessa1') + j * .9, m - 12, .85, 'horn', .08)
for x in np.arange(at('nara1'), 28.6, .25): note(mus, x, [83, 78, 74, 78][int(round((x - at('nara1')) / .25)) % 4], .08, 'p12', .04, .25)
for x, m in ((17.0, 35), (21.0, 33), (24.7, 31), (27.0, 30)): note(mus, x, m, 2.0 if x < 27 else 2.4, 'tri', .13, r=.5)
# 4 — a pergunta (29–35): pedal que some; silêncio real; uma nota (Si) para Ignira
note(mus, 29.0, 35, 2.8, 'tri', .1, r=1.5, s=1.)
note(mus, at('ignira1', .1), 71, 2.3, 'p12', .05, .1, r=1.0)
# 5 — o que a jornada ensinou (35–46): ostinato de inventário em triângulo; uma nota (caixa de música) por item
for x in np.arange(35.5, 45.9, .25): note(mus, x, [83, 78, 74, 78][int(round((x - 35.5) / .25)) % 4], .12, 'tri', .035, .2)
for x, m in ((35.5, 35), (39.5, 31), (43.5, 33)): note(mus, x, m, 3.9, 'tri', .1, r=.8)
for k, a in enumerate(ev_t('mosaic')): note(mus, a + .05, MOTIF[k] + 12, 1.2, 'box', .07, -.2)
# 6 — o anel (46–55): A RODA — o motivo em cânone, uma entrada por compasso (Kael, Nara, Iros, Thessa)
ROUND0 = 46.2
for v, (inst, sh, vol, pan) in enumerate((('p25', 0, .05, -.3), ('p12', 12, .035, .3), ('tri', 12, .06, .15), ('horn', -12, .07, -.1))):
    t0 = ROUND0 + v * 2.0
    while t0 < 54.4:
        for j, m in enumerate(MOTIF):
            x = t0 + j * .5
            if x >= 54.5: break
            note(horns if inst == 'horn' else mus, x, m + sh, .45, inst, vol, pan)
        t0 += 4.0
for x, ch in ((46.0, BM), (48.0, GM), (50.0, AM), (52.0, BM)):
    for m in ch: note(mus, x, m - 12, 1.9, 'tri', .035, r=.4)
# 7 — a fronteira cede (55–63): o pulso de Kael segura Fá♯; corte seco para o abafado do Avesso; a inversão; o sino do Arauto
FLIP = ev_t('flip')[0]
note(mus, 55.0, 78, FLIP - 55.0, 'p25', .05, -.1, r=.02, s=1.)
for k, x in enumerate(np.arange(FLIP, 62.9, .5)): note(av, x, INV[k % 6] - 12, .45, 'p50', .08)
note(av, FLIP, 35, 62.9 - FLIP, 'tri', .16, r=.3, s=1.)
AR = ev_t('glassbell')[0]
for j, m in enumerate([71, 65, 64]): note(mus, AR + j * .5, m, 1.4 if j < 2 else 2.4, 'bell', .08, .4)
# 8 — os quatro juntos (63–79): a roda vira batalha; cada ação acrescenta a voz de quem age; subida de Kael
B0, B1 = 63.0, 78.9; prog = [BM, GM, AM, BM]; T4, N3, I4, K6 = at('thessa4'), at('nara3'), at('iros4'), at('kael6')
for x in np.arange(B0, B1, .125):
    ch = prog[int((x - B0) // 2) % 4]; i = int(round((x - B0) / .125))
    if i % 2 == 0: note(mus, x, ch[0] - 12, .11, 'tri', .16, r=.04, s=.8)
    if i % 4 == 0: put(mus, kick(.3), x)
    if i % 8 == 4: put(mus, snare(.12), x, 1., -.15)
    if i % 2 == 1: put(mus, hat(.08), x, 1., .3)
    if x >= I4: note(mus, x, ch[[0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + 12, .1, 'tri', .045, .3)            # Iros
    if x >= N3 and i % 2 == 0: note(mus, x, ch[[2, 1][i // 2 % 2]] + 24, .07, 'p12', .03, .35)         # Nara
for x0 in np.arange(T4, B1 - 1.8, 4.0):                                                                # Thessa
    note(horns, x0, MOTIF[0] - 12, 1.9, 'horn', .07); note(horns, x0 + 2, MOTIF[3] - 12, 1.9, 'horn', .07)
for x0 in (63.5, 67.5, 71.5):                                                                          # Kael: frases do motivo
    for j, m in enumerate(MOTIF): note(mus, x0 + j * .5, m, .45 if j < 5 else 1.2, 'p25', .06, -.25, vib=.005)
SCALE = [71, 73, 74, 76, 78, 80, 81, 83]
for k, x in enumerate(np.arange(K6 + .7, B1 - .1, .4)): m = SCALE[min(k, 7)]; note(mus, x, m, .36, 'p25', .065, -.2); note(horns, x, m - 12, .36, 'horn', .05)
av8 = np.zeros((N, 2))
for k, x in enumerate(np.arange(B0, B1, .5)): note(av8, x, INV[k % 6] - 12, .45, 'p50', .08)
m8 = np.zeros(N); m8[int(B0 * SR):int(B1 * SR)] = 1; av += av8 * (m8 * red)[:, None]
# 9 — a última brasa (79–88): o pulso de Kael (Si … Fá♯) e uma nota de Ignira (Ré)
for t0, m, d in ((79.3, 71, 1.6), (81.3, 74, 1.6), (83.3, 76, 1.8), (85.6, 78, 2.2)): note(mus, t0, m, d, 'p25', .04, -.1, vib=.004)
note(mus, 79.0, 35, 8.8, 'tri', .1, r=1., s=1.)
note(mus, at('ignira2', .1), 74, 1.8, 'p12', .05, .1, r=.8)
# 10 — Aurin (88–100): arpejo do anel (oito notas); silêncio real; a canção dela (sem eco) e o reflexo em sino de vidro, 0,35 s atrás
GR = ev_t('goldrun')[0]; ring = [71, 74, 76, 78, 81, 83, 86, 88]
for k in range(16): note(mus, GR + k * .15, ring[k % 8] + (12 if k >= 8 else 0), .3, 'tri', .05, -.5 + k / 16)
SONG = ev_t('song')[0]; LAG = .35
for ph0, notes in ((SONG + .1, MOTIF), (SONG + 4.2, MOTIF[:5])):
    for j, m in enumerate(notes):
        t0 = ph0 + j * .62; d = .56 if j < len(notes) - 1 else 1.1
        note(dry, t0, m, d, 'p50', .05, -.15, r=.08)
        if ph0 > SONG + 1: note(mus, t0 + LAG, m, d * 1.4, 'bell', .06, .45)   # o reflexo: a mesma canção no vidro, com atraso
note(mus, 91.3, 35, 8.6, 'tri', .08, r=1.5, s=1.)
# 11 — o reflexo se parte (100–108): o sino do Arauto partido (Si–Fá, sem o Mi); o motivo inteiro a quatro vozes RESOLVE EM SI
note(mus, 100.0, 35, 5.5, 'tri', .09, r=.5, s=1.)
CR = ev_t('glasscrack')[0]
note(mus, CR, 71, 1.0, 'bell', .07, .4); note(mus, CR + .5, 65, .6, 'bell', .06, .4)
SK = ev_t('skyflip')[0]
for j, m in enumerate(MOTIF):
    t0 = SK + j * .24
    note(mus, t0, m, .22, 'p25', .06, -.25); note(mus, t0, m + 12, .22, 'p12', .03, .3); note(horns, t0, m - 12, .22, 'horn', .07); note(dry, t0, m, .22, 'p50', .04, 0.)
RES = SK + 6 * .24 + .05   # a resolução: Si, a tônica, pela primeira vez na série
note(mus, RES, 71, 1.6, 'p25', .065, -.2, r=.8); note(mus, RES, 83, 1.6, 'p12', .03, .3, r=.8); note(horns, RES, 59, 1.7, 'horn', .08); note(mus, RES, 47, 1.9, 'tri', .16, r=.9)
for m in BM: note(mus, RES, m, 1.7, 'tri', .04, r=.8)
# 12 — o amanhecer (108–120): o motivo uma última vez, sozinho, terminando em Si; pad grave sob a pergunta
for j, m in enumerate(MOTIF + [71]):
    t0 = 108.8 + j * .52; note(mus, t0, m, .48 if j < 6 else 1.6, 'p25', .045, -.1, vib=.004, r=.1 if j < 6 else .9)
note(mus, 108.4, 35, 4.0, 'tri', .1, r=1.5, s=1.)
pad = np.zeros((N, 2)); PAD0 = ev_t('pad')[0]
for m in (35, 42, 47): put(pad, tri(mtof(m), DUR - PAD0 - .05, .14, r=1.5, s=1.), PAD0 + .05)
mus = echo(mus, taps=((.19, .3), (.33, .2)), fb=.35)
mus += lp(horns, 1600, 2) + lp(av, 1000, 2) + lp(pad, 260, 4) + dry


def window_mask(spans, fade=.01):
    m = np.ones(N)
    for a, b in spans:
        ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
        m[ia:ib] = 0; m[max(0, ia - f):ia] *= np.linspace(1, 0, ia - max(0, ia - f)); m[ib:ib + f] *= np.linspace(0, 1, len(m[ib:ib + f]))
    return m[:, None]


# corte seco no cancelamento do menu (cena 1) e nos cortes de cena 7 (o abafado entra seco)
cutm = np.ones(N); cutm[int(CANCEL * SR):int((CANCEL + .3) * SR)] = 0
mus *= cutm[:, None]


def exhale(vol=1.):   # o som orgânico único: a expiração de Aurin (ruído em faixa, sem bitcrush)
    d = 1.5; t = tt(d); x = bp(rng.standard_normal(len(t)), 350, 2400) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * np.exp(-t / 1.2)
    return x * vol


def tinkle(n, d, vol=.05, lo=96, hi=108):   # estilhaços de vidro caindo
    x = np.zeros(int(d * SR) + SR)
    for k in range(n):
        a = int((k / n) ** 1.6 * d * SR); m = rng.integers(lo, hi); y = crush(tri(mtof(m), .06, vol * (1 - k / n * .7)), 6, 22050); x[a:a + len(y)] += y
    return x


# ============ FOLEY E AMBIÊNCIA ============
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
BLIP = {'iros': 1040, 'nara': 760, 'kael': 880, 'thessa': 560, 'ignira': 440, 'aurin': 620}
for e in EVS:
    ty, t0, d, v = e['type'], e['t'], e.get('d', 0), e.get('v', 1.)
    if ty.startswith('ese-') or ty in ('silence', 'pad', 'flip', 'msg', 'song', 'bitdrop', 'mosaic'):
        if ty == 'flip': put(fx, crush(sweep(380, 140, .22, .1, .5) if e.get('up') else sweep(160, 420, .2, .08, .5), 4, 6000), t0)   # bit-drop por troca de tabela
        if ty == 'bitdrop': put(fx, crush(sweep(300, 90, .16, .07, .5), 4, 5000), t0, 1., .3)
        if ty == 'mosaic': put(fx, crush(sweep(200, 900, .2, .05, .5), 5, 8000), t0, 1., -.2)
        if ty == 'msg': put(fx, blip(1320, .04, .1), t0)
        continue
    if ty == 'hall': put(amb, mixs(bed(d, 60, 260, .09 * v, .2, .05, 10), bed(d, 1800, 4000, .006 * v, .5, .2, 11)), t0)
    elif ty == 'windowhum': put(amb, mixs(bed(d, 50, 150, .07, .3, .08, 3), lp(pulse(61.7, d, .5, .01, r=1., s=1., a=.5), 300)), t0)
    elif ty == 'avesso':   # o abafado do Avesso: leito grave que só soa quando a janela está vermelha
        x = bed(d, 40, 180, .16, .3, .1, 12); r = red[int(t0 * SR):int(t0 * SR) + len(x)]; put(amb, x[:len(r)] * r, t0)
    elif ty == 'wind': x = mixs(bed(d, 250, 1400, .1, .5, .15, 21), bed(d, 2500, 6000, .025, .6, .3, 22)); put(amb, x * np.clip(tt(d) / 1.2, 0, 1), t0)
    elif ty == 'textblip': put(fx, blip(BLIP[e['who']], .03, .07, .25 if e['who'] not in ('ignira', 'aurin') else .5), t0)
    elif ty == 'step':
        s = e['surf']; x = lp(noise(.08, 20000, .45 * v, .03), 1200 if s == 'echo' else 1000)
        x = mixs(x, np.r_[np.zeros(int(.17 * SR)), x * .35], np.r_[np.zeros(int(.36 * SR)), x * .15])
        if s == 'stone': x = mixs(x, thump(.15 * v, 75, .08))
        put(fx, x, t0, 1., -.1)
    elif ty == 'leather': put(fx, lp(noise(.18, 20000, .3 * v, .08), 1600), t0)
    elif ty == 'cloth': put(fx, lp(noise(.22, 20000, .16, .1), 1300), t0, 1., -.3)
    elif ty == 'armor': put(fx, mixs(metal(700, .3, .16), lp(noise(.12, 20000, .1, .05), 2000)), t0, 1., .1)
    elif ty == 'shimmer':
        for i, m in enumerate([83, 86, 90, 95]): put(fx, crush(tri(mtof(m + 12), .14, .14), 6, 22050), t0 + i * .05)
    elif ty == 'window': put(fx, whoosh(.25, .12, 800, 3000), t0)
    elif ty == 'cursor': put(fx, blip(1180, .035, .12), t0)
    elif ty == 'buzz': put(fx, mixs(crush(pulse(110, .12, .5, .16, r=.01, s=1.), 5, 8000), np.r_[np.zeros(int(.14 * SR)), crush(pulse(98, .16, .5, .16, r=.02, s=1.), 5, 8000)]), t0)   # o bip de erro do menu
    elif ty == 'blade': put(fx, mixs(sweep(900, 2600, .3, .08, .25), crush(bell(mtof(90), .7, .05), 7, 22050)), t0, 1., .1)
    elif ty == 'emberpulse': put(fx, mixs(lp(pulse(110, .5, .25, .05, r=.3, s=1., a=.08), 600), crush(tri(mtof(78), .2, .04), 6, 22050)), t0)
    elif ty == 'paper': put(fx, bp(noise(.35, 20000, .12, .2), 1500, 6000), t0, 1., -.2)
    elif ty == 'starbeam':
        n = max(4, int(d / .08))
        for i in range(n): put(fx, crush(tri(mtof([95, 97, 100, 102, 107][i % 5]), .12, .05), 6, 22050), t0 + i * d / n, 1., .3)
    elif ty == 'rumble': x = lp(rng.standard_normal(int(d * SR)), 120) * np.linspace(.05, .5, int(d * SR)) * .5; put(amb, x, t0)
    elif ty == 'glassbell': put(fx, crush(bell(mtof(47), 1.8, .1), 7, 22050), t0, 1., .4)
    elif ty == 'fendarip':
        n = len(tt(.5)); x = bp(rng.standard_normal(n), 500, 3000) * np.linspace(.2, 1, n) * np.exp(-tt(.5) / .4); put(fx, crush(x * .25, 6, 16000), t0, 1., rng.uniform(-.6, .6))
    elif ty == 'rise': put(fx, mixs(lp(noise(.8, 20000, .15, .5), 700), growl(.7, .12, 48)), t0, 1., -.4)
    elif ty == 'silverup':
        for i, m in enumerate([90, 95, 97]): put(fx, crush(tri(mtof(m), .25, .07), 6, 22050), t0 + i * .06, 1., -.3)
    elif ty == 'repel': put(fx, mixs(whoosh(.4, .25, 2000, 400), crush(bell(mtof(95), .6, .07), 7, 22050)), t0, 1., -.4)
    elif ty == 'bowdraw': put(fx, lp(mixs(tock(.06, False), noise(.25, 20000, .08, .2)), 2500), t0, 1., .4)
    elif ty == 'arrow': put(fx, whoosh(.3, .18, 3000, 900), t0, 1., .4)
    elif ty == 'vinegrow':
        for k in range(14): put(fx, crush(mixs(tock(.05, k % 2 == 0), noise(.04, 20000, .05, .02)), 6, 22050), t0 + k * d / 14, 1., .4)
    elif ty == 'fendaclose': put(fx, crush(sweep(1800, 200, .4, .12, .5), 5, 11025), t0, 1., .3)
    elif ty == 'rune': put(fx, mixs(crush(bell(mtof(83), 1.0, .1), 7, 22050), lp(noise(.6, 20000, .05, .3), 3000)), t0, 1., -.2)
    elif ty == 'dissolve':
        x = hp(noise(d, 20000, .12, d * .6), 2500)
        for i in range(10): put(fx, crush(tri(mtof(92 + (i * 5) % 12), .08, .05), 6, 22050), t0 + i * d / 10, 1., -.4 + i * .05)
        put(fx, x, t0, 1., -.3)
    elif ty == 'bladeash': put(fx, mixs(lp(noise(.3, 20000, .12, .15), 1500), thump(.12, 90, .12)), t0)
    elif ty == 'embergliss':   # a brasa deslizando pela lâmina: glissando de sino descendente
        k = 9
        for i in range(k): put(fx, crush(bell(mtof(100 - i * 2.4), .5, .06), 7, 22050), t0 + i * d / k, 1., -.2 + i * .05)
    elif ty == 'thud': put(fx, mixs(thump(.32, 60, .3), lp(noise(.2, 20000, .1, .1), 900)), t0)
    elif ty == 'goldrun':
        for i in range(12): put(fx, crush(tri(mtof(95 + i % 4 * 2), .07, .03), 6, 22050), t0 + i * d / 12, 1., -.6 + i * .1)
    elif ty == 'exhale': put(fx, exhale(.32), t0, 1., .15)   # sem bitcrush
    elif ty == 'column': put(fx, mixs(sweep(220, 1200, d, .08, .25), crush(bell(mtof(83), d + .6, .06), 7, 22050)), t0, 1., .1)
    elif ty == 'mirror': put(fx, crush(bell(mtof(95), .9, .05), 7, 22050), t0, 1., .45)
    elif ty == 'glasscrack': put(fx, crush(mixs(noise(.08, 20000, .3, .02), metal(3800, .35, .16)), 6, 22050), t0, 1., .4)
    elif ty == 'shatter': put(fx, mixs(tinkle(34, d, .06), np.r_[hp(noise(.3, 20000, .2, .08), 2000), np.zeros(int(d * SR))]), t0, 1., .4)
    elif ty == 'skyflip': put(fx, crush(sweep(180, 900, .3, .07, .5), 5, 8000), t0)
    elif ty == 'flood': put(fx, mixs(whoosh(d, .3, 400, 6000), crush(bell(mtof(83), d + .8, .08), 7, 22050), crush(bell(mtof(90), d + 1., .06), 7, 22050)), t0)
    elif ty == 'sparkrise':
        for i in range(14): put(fx, crush(tri(mtof(91 + i), .07, .035), 6, 22050), t0 + i * d / 14, 1., -.4)
    elif ty == 'namescramble':
        for i in range(8): put(fx, blip(900 + (i * 173) % 700, .025, .07), t0 + i * .04, 1., -.1)
    else: raise ValueError('evento sem som: ' + ty)

# ============ VOZ ============
vox, sr = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
require(sr == SR and len(vox) >= N, 'narracao-raw inválida'); vox = hp(vox[:N], 80)
# nivelamento por fala na mediana (limite ±4 dB, rampas de 30 ms): memória do Cap. 9 (o ASR do arquivo masterizado pulava falas baixas)
lv = {c['id']: 20 * np.log10(np.sqrt(np.mean(vox[int(c['t0'] * SR):int(c['speech_end'] * SR)] ** 2)) + 1e-12) for c in TL['cues']}
med = float(np.median(list(lv.values()))); gv = np.ones(N); rr = int(.03 * SR)
for c in TL['cues']:
    i, j = max(0, int(c['t0'] * SR) - int(.15 * SR)), min(N, int(c['speech_end'] * SR) + int(.15 * SR)); g = 10 ** (np.clip(med - lv[c['id']], -4, 4) / 20)
    gv[i:j] = g; gv[i:i + rr] = np.linspace(1, g, rr); gv[j - rr:j] = np.linspace(g, 1, rr)
vox *= gv[:, None]


def limit(x, thr, look=.004, rel=.06):   # limitador de picos com antecipação (só a voz): true peak ≤ −1 dBTP depois do master
    from scipy.ndimage import minimum_filter1d
    need = np.minimum(1., thr / np.maximum(np.abs(x).max(1), 1e-9)); g = minimum_filter1d(need, size=2 * int(look * SR) + 1)
    r = np.exp(-1 / (rel * SR)); out = np.empty_like(g); cur = 1.
    for i in range(0, len(g), 48):
        tgt = g[i:i + 48].min(); cur = tgt if tgt < cur else tgt + (cur - tgt) * r ** 48; out[i:i + 48] = cur
    return x * out[:, None]


sp = np.zeros(N, bool)
for c in TL['cues']: sp[int(c['t0'] * SR):int(c['speech_end'] * SR)] = True
vox = limit(vox, float(np.sqrt(np.mean(vox[sp] ** 2))) * 10 ** (13 / 20))

# ============ CALIBRAGEM, DUCKING, VINHETA, MIX ============
idx = sp
rms = lambda x: float(np.sqrt(np.mean(x[idx] ** 2)) + 1e-12)
vox *= 10 ** (-19 / 20) / rms(vox); vr = rms(vox)
vm = np.abs(vox).mean(1); win = int(.02 * SR); vrms = np.sqrt(np.convolve(vm ** 2, np.ones(win) / win, 'same'))
act = np.clip((20 * np.log10(vrms + 1e-9) + 50) / 14, 0, 1)
ga, gr = np.exp(-1 / (.15 * SR)), np.exp(-1 / (.4 * SR))
sm = np.zeros(N); cur = 0.
for i in range(0, N, 48):   # ataque 150 ms, liberação 400 ms
    tgt = act[i]; k = ga ** 48 if tgt > cur else gr ** 48; cur = tgt + (cur - tgt) * k; sm[i:i + 48] = cur
mus *= 10 ** (-8 * sm / 20)[:, None]; amb *= 10 ** (-4 * sm / 20)[:, None]
mus *= 10 ** (-19.5 / 20) * vr / rms(mus); amb *= 10 ** (-20.5 / 20) * vr / rms(amb); fx *= 10 ** (-15.0 / 20) * vr / rms(fx)


def cap(x, ceil_db, target_db):   # teto por fala: abaixa só a janela da fala que passar do teto (rampas de 150 ms)
    gcur = np.ones(N); r = int(.15 * SR); fixed = []
    for c in TL['cues']:
        i, j = int(c['t0'] * SR), int(c['speech_end'] * SR); rel = 20 * np.log10(np.sqrt(np.mean(x[i:j] ** 2)) + 1e-12) - 20 * np.log10(np.sqrt(np.mean(vox[i:j] ** 2)) + 1e-12)
        if rel > ceil_db:
            g = 10 ** ((target_db - rel) / 20); w = np.ones(N); w[i:j] = g
            w[max(0, i - r):i] = np.linspace(1, g, i - max(0, i - r)); w[j:j + r] = np.linspace(g, 1, len(w[j:j + r])); gcur = np.minimum(gcur, w); fixed.append((c['id'], round(rel, 1)))
    return x * gcur[:, None], fixed


mus, capm = cap(mus, -18.5, -20.5); fx, capf = cap(fx, -15., -17.); amb, capa = cap(amb, -18., -21.)
print('teto por fala — música:', capm, 'efeitos:', capf, 'ambiência:', capa)
oenv = eo.music_envelope(N, SR, T0_OUTRO, TL['outro']['duration'])[:, None]; mus *= oenv; amb *= oenv
# música e ambiência cortam em 0,1 s logo depois da pergunta: sob a assinatura da vinheta, só ela (memória do Cap. 8)
Q = TL['cues'][-1]; FADE_END = (Q['speech_end'] + .1, Q['speech_end'] + .2)
cutq = np.clip((FADE_END[1] - np.arange(N) / SR) / (FADE_END[1] - FADE_END[0]), 0, 1)[:, None]; mus *= cutq
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask(SIL)
for x in (vox, mus, fx, amb): x *= allmask
amb *= cutq
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'si dórico (dominante Fá♯; tônica Si, resolvida na cena 11)', 'form': 'a roda: as duas versões do Mi do Cap. 9 → corte no cancelamento → pulso de Kael parando em Fá♯ → uma voz por fala → silêncio real e a nota de Ignira → ostinato de inventário → a roda (cânone a quatro vozes) → o abafado do Avesso e o sino do Arauto → batalha (cada ação acrescenta uma voz; subida) → pulso e nota de Ignira → arpejo do anel, silêncio real, expiração de Aurin, a canção dela e o reflexo em sino com atraso → sino do Arauto partido → motivo inteiro resolvendo em Si → o motivo solo terminando em Si; pad grave',
    'motif': 'Si–Ré–Mi–Fá♯ · Lá–Fá♯ (71,74,76,78,81,78) → Si (71) na resolução', 'inversion': 'Si–Sol♯–Fá♯–Mi · Dó♯–Mi (71,68,66,64,61,64)', 'arauto': 'Si–Fá–Mi (71,65,64), sino de vidro; partido na cena 11 (Si–Fá)',
    'reflection_lag_s': LAG, 'resolution_at': RES, 'silences': SIL,
    'sections': [[0, CANCEL, 'as duas versões do motivo'], [8, 17, 'pulso de Kael parando em Fá♯'], [17, 29, 'uma voz por fala'], [29, 35, 'silêncio real; nota de Ignira'],
                 [35, 46, 'ostinato de inventário'], [46, 55, 'a roda'], [55, 63, 'o Avesso; sino do Arauto'], [63, 79, 'batalha; subida'], [79, 88, 'pulso; nota de Ignira'],
                 [88, 100, 'arpejo do anel; silêncio; canção de Aurin e o reflexo'], [100, 108, 'sino partido; resolução em Si'], [108, DUR, 'motivo solo em Si; pad grave']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS; silêncios {SIL}')
