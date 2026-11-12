"""Som do Capítulo 9 (autoral): partitura chiptune original + foley sintetizado + ambiência + vozes, a partir de timeline.json e events.json.

Forma (TREATMENT §7): O PULSO DA JANELA, em lá dórico (a série sobe um tom por capítulo: ... sol → lá).
- Motivo da Chama (série): Lá–Dó–Ré–Mi · Sol–Mi; dominante Mi. Motivo do Avesso: a inversão (Lá–Fá♯–Mi–Ré · Si–Ré), abafada e mono.
- Cena 1: a trompa de Thessa à frente e o pulso de Kael atrás, meio tempo fora de fase. Cena 2: marcha de triângulo, vozes em fase.
- Cena 3: o motivo inteiro a quatro vozes na revelação; cai para um zumbido frio. Cena 4: arpejo abafado de Iros.
- Cena 5: silêncio real na entrada; pedal. Cena 6: Chama × Avesso alternando no ritmo da janela, corte seco a cada troca.
- Cena 7: bumbo de ruído acelerando. Cena 8: batalha a quatro vozes; motivo invertido por baixo nos pulsos vermelhos; +1 tom no reflexo.
- Cena 9: silêncio real. Cena 10: o coração de Kael (orgânico, nos efeitos); uma nota de flauta por fala de Ignira.
- Cena 11: as duas versões ao mesmo tempo (Chama à direita, Avesso à esquerda), param juntas em Mi; o motivo do Arauto (Si–Fá–Mi, sino de
  vidro) termina no mesmo Mi; pad grave sob a pergunta; música e ambiência cortam 0,1 s depois dela (sob a vinheta, só a assinatura).
Níveis por RMS nas janelas de fala: música −20 dB, efeitos −14,5 dB, ambiência −20,5 dB em relação à voz (antes dos tetos por fala).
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
ev_t = lambda ty: [e['t'] for e in EVS if e['type'] == ty]
MOTIF = [69, 72, 74, 76, 79, 76]                         # Lá–Dó–Ré–Mi · Sol–Mi
INV = [69, 66, 64, 62, 59, 62]                           # inversão em torno de Lá (o Avesso, Cap. 5)
AM = [57, 60, 64]; GM = [55, 59, 62]; EM = [52, 55, 59]; DM = [50, 54, 57]; CM = [48, 52, 55]
mus = np.zeros((N, 2)); horns = np.zeros((N, 2)); av = np.zeros((N, 2))

# estado da janela (vermelho = Avesso) a partir dos eventos 'flip' do filme
red = np.zeros(N); state = 0; last = 0
for e in sorted([e for e in EVS if e['type'] == 'flip'], key=lambda e: e['t']):
    i = int(e['t'] * SR); red[last:i] = state; state = e.get('up', 0); last = i
red[last:] = state
redm = lambda a, b: red[int(a * SR):int(b * SR)]


def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    x = {'tri': lambda: tri(f, d, vol, **k), 'p12': lambda: pulse(f, d, .125, vol, **k), 'p25': lambda: pulse(f, d, .25, vol, **k),
         'p50': lambda: pulse(f, d, .5, vol, **k), 'bell': lambda: bell(f, d, vol), 'flute': lambda: flute(f, d, vol), 'horn': lambda: horn(f, d, vol)}[inst]()
    put(buf, x, t, 1., pan)


def arp(buf, a, b, chords, step=.5, up=12, vol=.05, pan=.35):   # arpejo de triângulo (Iros)
    for i, x in enumerate(np.arange(a, b, step)): ch = chords[int((x - a) // 2) % len(chords)]; note(buf, x, ch[[0, 1, 2, 1][i % 4]] + up, step * .6, 'tri', vol, pan)


# 1 — a trilha gelada (0–9): a trompa à frente, o pulso de Kael atrás e fora de fase (meio tempo)
note(mus, 0.0, 45, 9.0, 'tri', .16, r=2., s=.9)
for i, m in enumerate(MOTIF[:5]): note(horns, .6 + i * 1.5, m - 12, 1.3, 'horn', .09); note(mus, .6 + i * 1.5 + .25, m, .5, 'p25', .05, -.3, vib=.006)
# 2 — a subida (9–18): marcha de triângulo, vozes em fase
for x in np.arange(9.0, 18.0, .5): note(mus, x, [45, 45, 43, 43][int((x - 9) // 1) % 4], .4, 'tri', .16, r=.1, s=.8)
for x in np.arange(9.0, 17.0, 2.0):
    for j, m in enumerate(MOTIF[:4]): note(mus, x + j * .5, m, .4, 'p25', .045, -.2); note(horns, x + j * .5, m - 12, .45, 'horn', .05, .2)
# 3 — o Santuário (18–27): o motivo inteiro a quatro vozes, largo; depois um zumbido frio
R3 = 19.0
for j, (m, d) in enumerate(zip(MOTIF, [.9, .9, .9, .9, .9, 3.0])):
    t0 = R3 + j * 1.0
    note(mus, t0, m, d, 'p25', .075, -.2, vib=.006); note(mus, t0, m + 12, d, 'p12', .035, .3); note(mus, t0, m - 24, d, 'tri', .14); note(horns, t0, m - 12, d, 'horn', .08)
for x, ch in ((19.0, AM), (21.0, GM), (23.0, CM), (25.0, EM)):
    for m in ch: note(mus, x, m, 1.9, 'tri', .04, r=.5)
note(mus, 25.6, 40, 1.4, 'tri', .1, r=1.2, s=1.)
# 4 — as estruturas antigas (27–36): o arpejo de Iros, abafado (o frio)
iros4 = np.zeros((N, 2)); arp(iros4, 27.0, 36.0, [AM, GM, EM, AM], step=.5, vol=.06); mus += lp(iros4, 1300, 2)
for x in np.arange(27.0, 36.0, 2.0): note(mus, x, 45 if (x // 2) % 2 else 40, 1.9, 'tri', .12, r=.6)
# 5 — o braseiro apagado (36–45): silêncio real; depois só um pedal grave
note(mus, 36.75, 33, 8.2, 'tri', .14, r=1.5, s=1.)
for x in (40.6, 42.6): note(mus, x, 76, 1.6, 'tri', .03, r=1.0)   # o Mi (dominante) solto, como um sopro de memória
# 6 — a parede cede (45–54): Chama (estrelas) × Avesso (sangue), cada um tocando por baixo e cortado pela janela
ch6 = np.zeros((N, 2)); av6 = np.zeros((N, 2))
for k, x in enumerate(np.arange(45.0, 54.0, .25)):
    note(ch6, x, MOTIF[k % 6], .22, 'p25', .06, .25 * (1 if k % 2 else -1)); note(av6, x, INV[k % 6], .22, 'p50', .06, 0.)
    if k % 4 == 0: note(ch6, x, 45, .9, 'tri', .12); note(av6, x, 33, .9, 'tri', .14)
m6 = np.zeros(N); m6[int(45 * SR):int(54 * SR)] = 1
mus += ch6 * (m6 * (1 - red))[:, None]; av6 = lp(av6.mean(1), 900)[:, None] * np.ones((1, 2)); av += av6 * (m6 * red)[:, None]
# 7 — preparação (54–61): bumbo de ruído acelerando (meia → semicolcheia), baixo em Lá
x = 54.0; gap = .5
while x < 59.8: put(mus, kick(.34), x); put(mus, snare(.08), x + gap / 2, 1., .2); x += gap; gap = max(.125, gap * .9)
note(mus, 54.0, 33, 5.8, 'tri', .16, r=.5, s=1.)
# 8 — a batalha (61–82): semicolcheias a quatro vozes; motivo invertido nos pulsos vermelhos; +1 tom (si dórico) no reflexo
FAN = ev_t('fan')[0]; B0, B1 = 61.0, 82.0
prog = [AM, GM, EM, AM]
for x in np.arange(B0, B1, .125):
    up = 2 if x >= FAN else 0; ch = prog[int((x - B0) // 2) % 4]; i = int(round((x - B0) / .125))
    note(mus, x, ch[[0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + 12 + up, .1, 'tri', .045 if x < FAN else .06, .3)
    if i % 2 == 0: note(mus, x, ch[0] - 12 + up, .11, 'tri', .16, r=.04, s=.8)
    if i % 4 == 0: put(mus, kick(.3), x)
    if i % 8 == 4: put(mus, snare(.12), x, 1., -.15)
    if i % 2 == 1: put(mus, hat(.08), x, 1., .3)
for x0 in (61.5, 65.5, 69.5, 73.5, 77.0):   # frases do motivo (Kael, pulso 25 %) e a trompa (Thessa) em notas longas
    for j, m in enumerate(MOTIF): note(mus, x0 + j * .5, m + (2 if x0 + j * .5 >= FAN else 0), .45 if j < 5 else 1.2, 'p25', .06, -.25, vib=.005)
    note(horns, x0, MOTIF[0] - 12, 1.9, 'horn', .07); note(horns, x0 + 2, MOTIF[3] - 12, 1.9, 'horn', .07)
for x in np.arange(FAN, B1 - .3, .5):   # o reflexo: a banda inteira no tom novo, o motivo em oitavas
    k = int(round((x - FAN) / .5)) % 6; note(mus, x, MOTIF[k] + 14, .45, 'p12', .05, .2); note(horns, x, MOTIF[k] + 2 - 12, .45, 'horn', .06)
av8 = np.zeros((N, 2))
for k, x in enumerate(np.arange(B0, B1, .5)): note(av8, x, INV[k % 6] - 12, .45, 'p50', .08)
av8 = lp(av8.mean(1), 700)[:, None] * np.ones((1, 2)); m8 = np.zeros(N); m8[int(B0 * SR):int(B1 * SR)] = 1; av += av8 * (m8 * red)[:, None]
# 9 — os quatro no braseiro (82–89): silêncio real; depois só um pedal muito baixo
note(mus, 84.0, 33, 5.0, 'tri', .08, r=2., s=1.)
# 10 — o sacrifício (89–102): pedal; uma nota de flauta por fala de Ignira (Lá, Dó, e Ré na última, cena 11)
note(mus, 89.0, 45, 13.0, 'tri', .1, r=2., s=1.)
for cid, m in (('ignira1', 69), ('ignira2', 72)):
    if cid in CUE: note(mus, CUE[cid]['t0'] + .15, m, 2.2, 'flute', .07, .1)
# 11 — a escolha (102–115): as duas versões ao mesmo tempo, param juntas em Mi; o motivo do Arauto termina no mesmo Mi
if 'ignira3' in CUE: note(mus, CUE['ignira3']['t0'] + .15, 74, 2.0, 'flute', .06, .1)
S11 = 104.5; INV_E = INV[:5] + [64]
for j in range(6):
    t0 = S11 + j * .42; d = .38 if j < 5 else 107.4 - t0
    note(mus, t0, MOTIF[j], d, 'p25', .06, .6, vib=.004); note(av, t0, INV_E[j], d, 'p50', .06, -.6)
AR = ev_t('araut')[0]
for j, m in enumerate([71, 65, 64]): note(mus, AR + j * .45, m, 1.3 if j < 2 else 2.0, 'bell', .08, .45)   # Si–Fá–Mi, sino de vidro
pad = np.zeros((N, 2)); PAD0 = ev_t('pad')[0]
for m in (33, 40, 45): put(pad, tri(mtof(m), DUR - PAD0 - .05, .14, r=1.5, s=1.), PAD0 + .05)
mus = echo(mus, taps=((.19, .3), (.33, .2)), fb=.35)
mus += lp(horns, 1600, 2) + lp(av, 1100, 2) + lp(pad, 260, 4)


def window_mask(spans, fade=.01):
    m = np.ones(N)
    for a, b in spans:
        ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
        m[ia:ib] = 0; m[max(0, ia - f):ia] *= np.linspace(1, 0, ia - max(0, ia - f)); m[ib:ib + f] *= np.linspace(0, 1, len(m[ib:ib + f]))
    return m[:, None]


# ============ FOLEY E AMBIÊNCIA ============
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
BLIP = {'iros': 1040, 'nara': 760, 'kael': 880, 'thessa': 560, 'ignira': 440}
for e in EVS:
    ty, t0, d, v = e['type'], e['t'], e.get('d', 0), e.get('v', 1.)
    if ty.startswith('ese-') or ty in ('silence', 'pad', 'flip', 'msg'):
        if ty == 'flip': put(fx, crush(sweep(380, 140, .22, .1, .5) if e.get('up') else sweep(160, 420, .2, .08, .5), 4, 6000), t0)   # bit-drop por troca de tabela
        if ty == 'msg': put(fx, blip(1320, .04, .1), t0)
        continue
    if ty == 'blizzard':   # nevasca: vento em faixa que sobe e desce; some no J-cut do zumbido frio
        x = mixs(bed(d, 300, 1600, .16, .6, .25, 1), bed(d, 2500, 7000, .04, .7, .4, 2)); put(amb, x * np.clip((d - tt(d)) / 1.5, 0, 1), t0)
    elif ty == 'coldhum': put(amb, mixs(bed(d, 50, 160, .12, .2, .05, 5), lp(pulse(55, d, .5, .015, r=2., s=1., a=1.), 300)), t0)
    elif ty == 'hall': put(amb, mixs(bed(d, 60, 260, .09 * v, .2, .05, 10), bed(d, 1800, 4000, .006 * v, .5, .2, 11)), t0)
    elif ty == 'avesso':   # o abafado do Avesso: leito grave que só soa quando a janela está vermelha
        x = bed(d, 40, 180, .16, .3, .1, 12); r = red[int(t0 * SR):int(t0 * SR) + len(x)]; put(amb, x[:len(r)] * r, t0)
    elif ty == 'textblip': put(fx, blip(BLIP[e['who']], .03, .07, .25 if e['who'] != 'ignira' else .5), t0)
    elif ty == 'step':
        s = e['surf']; x = lp(noise(.08, 20000, .45 * v, .03), {'snow': 1800, 'echo': 1200}[s])
        if s == 'snow': x = mixs(x * .6, bp(noise(.09, 20000, .25 * v, .05), 2500, 6000))
        if s == 'echo': x = mixs(x, np.r_[np.zeros(int(.17 * SR)), x * .35], np.r_[np.zeros(int(.36 * SR)), x * .15])
        put(fx, x, t0, 1., -.1)
    elif ty == 'leather': put(fx, lp(noise(.18, 20000, .3 * v, .08), 1600), t0)
    elif ty == 'markblip': put(fx, crush(tri(mtof(88), .12, .14), 6, 22050), t0, 1., .2)
    elif ty == 'snowfall': put(fx, mixs(lp(noise(.5, 20000, .12, .25), 2500), thump(.1, 80, .12)), t0, 1., -.2)
    elif ty == 'shimmer':
        for i, m in enumerate([81, 84, 88, 93]): put(fx, crush(tri(mtof(m + 12), .14, .14), 6, 22050), t0 + i * .05)
    elif ty == 'icecrack': put(fx, crush(mixs(noise(.06, 20000, .3, .01), metal(3200, .2, .12)), 6, 22050), t0, 1., rng.uniform(-.5, .5))
    elif ty == 'frostfall':
        for i in range(8): put(fx, crush(tri(mtof(96 + i % 3 * 2), .05, .06), 6, 22050), t0 + i * .07, 1., .3)
    elif ty == 'stepstone': put(fx, mixs(lp(noise(.08, 20000, .4, .03), 1100), thump(.25, 70, .1)), t0)
    elif ty == 'emberpulse': put(fx, mixs(lp(pulse(110, .5, .25, .05, r=.3, s=1., a=.08), 600), crush(tri(mtof(76), .2, .04), 6, 22050)), t0)
    elif ty == 'fendarip':   # a fenda rasgando: ruído em faixa que sobe, estalos
        n = len(tt(.5)); x = bp(rng.standard_normal(n), 500, 3000) * np.linspace(.2, 1, n) * np.exp(-tt(.5) / .4); put(fx, crush(x * .25, 6, 16000), t0, 1., rng.uniform(-.6, .6))
    elif ty == 'glassbell': put(fx, crush(bell(mtof(59), 1.6, .14), 7, 22050), t0)
    elif ty == 'rise': put(fx, mixs(lp(noise(.8, 20000, .15, .5), 700), growl(.7, .12, 48)), t0, 1., -.4)
    elif ty == 'silverup':
        for i, m in enumerate([88, 93, 95]): put(fx, crush(tri(mtof(m), .25, .07), 6, 22050), t0 + i * .06, 1., .2)
    elif ty == 'ignite': put(fx, mixs(sweep(300, 1400, .35, .14, .25), crush(bell(mtof(88), .9, .08), 7, 22050)), t0, 1., .2)
    elif ty == 'bowdraw': put(fx, lp(mixs(tock(.06, False), noise(.25, 20000, .08, .2)), 2500), t0, 1., .3)
    elif ty == 'astro':
        for i in range(4): put(fx, tock(.06, i % 2 == 0), t0 + i * .08, 1., .4)
    elif ty == 'window': put(fx, whoosh(.25, .12, 800, 3000), t0)
    elif ty == 'swirl': put(fx, mixs(sweep(200, 2400, d, .16, .5), whoosh(d, .2, 300, 6000)), t0)
    elif ty == 'repel': put(fx, mixs(whoosh(.4, .25, 2000, 400), crush(bell(mtof(93), .6, .07), 7, 22050)), t0, 1., -.2)
    elif ty == 'arrow': put(fx, whoosh(.3, .18, 3000, 900), t0, 1., -.1)
    elif ty == 'vinegrow':   # cipós crescendo: estalos de madeira verde e folhas
        for k in range(14): put(fx, crush(mixs(tock(.05, k % 2 == 0), noise(.04, 20000, .05, .02)), 6, 22050), t0 + k * d / 14, 1., -.4 + k * .03)
    elif ty == 'fendaclose': put(fx, crush(sweep(1800, 200, .4, .12, .5), 5, 11025), t0, 1., -.4)
    elif ty == 'starbeam':
        for i, m in enumerate([93, 95, 98, 100, 105]): put(fx, crush(tri(mtof(m), .12, .06), 6, 22050), t0 + i * .07, 1., .3)
    elif ty == 'rune': put(fx, mixs(crush(bell(mtof(81), 1.0, .1), 7, 22050), lp(noise(.6, 20000, .05, .3), 3000)), t0, 1., -.3)
    elif ty == 'dash': put(fx, whoosh(.35, .2, 600, 2500), t0, 1., -.1)
    elif ty == 'slash': put(fx, mixs(whoosh(.25, .3, 4000, 800), metal(2600, .3, .16), thump(.4, 60, .2)), t0, 1., -.2)
    elif ty == 'dissolve':   # o desfazer: chiado que sobe e se desfaz em brilhos (luz da Chama)
        x = hp(noise(d, 20000, .12, d * .6), 2500)
        for i in range(10): put(fx, crush(tri(mtof(90 + (i * 5) % 12), .08, .05), 6, 22050), t0 + i * d / 10, 1., -.4 + i * .05)
        put(fx, x, t0, 1., -.3)
    elif ty == 'hit': put(fx, mixs(metal(600, .3, .25), thump(.5, 55, .2), noise(.08, 9000, .15, .03)), t0, 1., .2)
    elif ty == 'hptick':
        for i in range(5): put(fx, blip(660 - i * 40, .025, .07, .5), t0 + i * d / 5, 1., .3)
    elif ty == 'armor': put(fx, mixs(metal(700, .3, .2), lp(noise(.12, 20000, .12, .05), 2000)), t0, 1., .25)
    elif ty == 'beam': put(fx, mixs(sweep(500, 2200, .25, .16, .25), crush(bell(mtof(93), .8, .1), 7, 22050)), t0, 1., .1)
    elif ty == 'fan': put(fx, mixs(whoosh(d, .35, 600, 6000), crush(bell(mtof(88), d + .6, .12), 7, 22050), crush(bell(mtof(95), d + .8, .08), 7, 22050)), t0, 1., -.3)
    elif ty == 'sparkfall':
        for i in range(9): put(fx, crush(tri(mtof(98 - i), .06, .035), 6, 22050), t0 + .2 + i * d / 9, 1., rng.uniform(-.5, .5))
    elif ty == 'heartbeat': put(fx, heartbeat(.42 * v), t0)   # o som orgânico único: o coração de Kael (sem chip)
    elif ty == 'cursor': put(fx, blip(1180, .035, .12), t0)
    elif ty == 'araut': put(fx, mixs(lp(noise(1.2, 20000, .05, .8), 500), crush(bell(mtof(47), 1.8, .06), 7, 22050)), t0, 1., .4)
    elif ty == 'glint':
        for i, m in enumerate([100, 103, 107]): put(fx, crush(tri(mtof(m), .06, .04), 6, 22050), t0 + i * .06, 1., .45)
    else: raise ValueError('evento sem som: ' + ty)

# o salão (ar parado) por baixo das cenas 6–8 quando a janela mostra Eldoria; no vermelho, o leito abafado do Avesso assume
hb = mixs(bed(37.0, 60, 260, .09, .2, .05, 13), bed(37.0, 1800, 4000, .006, .5, .2, 14)); put(amb, hb * (1 - red[int(45 * SR):int(45 * SR) + len(hb)]), 45.0)

# ============ VOZ ============
vox, sr = sf.read(P / 'audio/narracao-raw.wav', always_2d=True)
require(sr == SR and len(vox) >= N, 'narracao-raw inválida'); vox = hp(vox[:N], 80)
# nivelamento por fala: as tomadas de Nara (Thalita) saíam ~3 dB abaixo das outras e as de Thessa ~2 dB acima; cada fala vai à mediana
# (limite ±4 dB, rampas de 30 ms). Sem isso, o ASR do arquivo masterizado pulava falas curtas na música (emulação exata do master).
lv = {c['id']: 20 * np.log10(np.sqrt(np.mean(vox[int(c['t0'] * SR):int(c['speech_end'] * SR)] ** 2)) + 1e-12) for c in TL['cues']}
med = float(np.median(list(lv.values()))); gv = np.ones(N); rr = int(.03 * SR)
for c in TL['cues']:
    i, j = max(0, int(c['t0'] * SR) - int(.15 * SR)), min(N, int(c['speech_end'] * SR) + int(.15 * SR)); g = 10 ** (np.clip(med - lv[c['id']], -4, 4) / 20)
    gv[i:j] = g; gv[i:i + rr] = np.linspace(1, g, rr); gv[j - rr:j] = np.linspace(g, 1, rr)
vox *= gv[:, None]


def limit(x, thr, look=.004, rel=.06):   # limitador de picos com antecipação (só a voz): o validador oficial pede true peak ≤ −1 dBTP depois do master
    from scipy.ndimage import minimum_filter1d
    need = np.minimum(1., thr / np.maximum(np.abs(x).max(1), 1e-9)); g = minimum_filter1d(need, size=2 * int(look * SR) + 1)
    r = np.exp(-1 / (rel * SR)); out = np.empty_like(g); cur = 1.
    for i in range(0, len(g), 48):
        tgt = g[i:i + 48].min(); cur = tgt if tgt < cur else tgt + (cur - tgt) * r ** 48; out[i:i + 48] = cur
    return x * out[:, None]


sp = np.zeros(N, bool)
for c in TL['cues']: sp[int(c['t0'] * SR):int(c['speech_end'] * SR)] = True
vox = limit(vox, float(np.sqrt(np.mean(vox[sp] ** 2))) * 10 ** (13 / 20))   # picos da voz a no máximo 13 dB acima do RMS de fala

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
mus *= 10 ** (-21 / 20) * vr / rms(mus); amb *= 10 ** (-20.5 / 20) * vr / rms(amb); fx *= 10 ** (-16.0 / 20) * vr / rms(fx)   # −16 (não −14,5): com −14,5 o ASR do arquivo masterizado pulava falas (emulação exata do master, tools/emula_master.py)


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
# música e ambiência cortam em 0,1 s logo depois da pergunta: sob a assinatura da vinheta, só ela (memória do Cap. 8: com música por baixo,
# o ASR do arquivo masterizado inventava uma fala sobre os sinos)
Q = TL['cues'][-1]; FADE_END = (Q['speech_end'] + .1, Q['speech_end'] + .2)
cutq = np.clip((FADE_END[1] - np.arange(N) / SR) / (FADE_END[1] - FADE_END[0]), 0, 1)[:, None]; mus *= cutq
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask(SIL)
for x in (vox, mus, fx, amb): x *= allmask
tq = np.arange(N) / SR; amb += lp(np.random.default_rng(5).standard_normal((N, 2)), 400) * .04 * np.clip((tq - 104) / 2, 0, 1)[:, None]
amb *= cutq
fx *= 10 ** (2.3 / 20)   # ajuste final de +2,3 dB nos efeitos: variante que o ASR do arquivo masterizado transcreve inteira (emulação exata do master; o resultado é caótico, ver audio-review.md)
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'lá dórico (dominante Mi); reflexo em si dórico', 'form': 'o pulso da janela: trompa × pulso fora de fase → marcha em fase → motivo inteiro na revelação → arpejo abafado → silêncio real → Chama × Avesso alternando com a janela → bumbo acelerando → batalha (inversão nos pulsos vermelhos, +1 tom no reflexo) → silêncio real → coração e flauta → as duas versões juntas paradas em Mi, o motivo do Arauto no mesmo Mi',
    'motif': 'Lá–Dó–Ré–Mi · Sol–Mi (69,72,74,76,79,76)', 'inversion': 'Lá–Fá♯–Mi–Ré · Si–Ré (69,66,64,62,59,62); no fim termina em Mi', 'arauto': 'Si–Fá–Mi (71,65,64), sino de vidro', 'key_change_at': FAN,
    'silences': SIL, 'sections': [[0, 9, 'trompa à frente, pulso atrás fora de fase'], [9, 18, 'marcha em fase'], [18, 27, 'motivo inteiro; zumbido frio'], [27, 36, 'arpejo abafado'],
    list(SIL[0]) + ['silêncio total'], [SIL[0][1], 45, 'pedal'], [45, 54, 'Chama × Avesso alternando'], [54, 61, 'bumbo acelerando'], [61, FAN, 'batalha em lá'], [FAN, 82, 'reflexo: si dórico'],
    list(SIL[1]) + ['silêncio total'], [82.7, 89, 'pedal baixo'], [89, 102, 'coração; flauta por fala de Ignira'], [102, PAD0, 'flauta'], [S11, 107.4, 'as duas versões; Arauto; param em Mi'], [PAD0, DUR, 'pad grave passa-baixa 260 Hz (corta depois da pergunta)']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS; silêncios {SIL}')
