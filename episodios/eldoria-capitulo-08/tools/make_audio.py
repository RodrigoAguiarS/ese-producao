"""Som do Capítulo 8 (autoral): partitura chiptune original + foley sintetizado + ambiência + vozes, a partir de timeline.json e events.json.

Forma (TREATMENT §7): A NOTA FALSA E O UNÍSSONO, em sol dórico (a série sobe um tom por capítulo: ... fá → sol).
- Motivo da Chama (série): Sol–Si♭–Dó–Ré · Fá–Ré; dominante Ré. A voz de Thessa é a trompa (pulso 50 % grave, Cap. 4).
- Cenas 1–3: fragmentos no pulso de Kael; arpejo de triângulo de Iros na investigação; a trompa entra no match cut do escudo.
- Cena 4: a trompa toca Sol–Si♭–Dó–RÉ♭ (a nota errada, fora do modo) em "Não." e corta: silêncio real; depois só pedal.
- Cena 5: a trompa sozinha toca o motivo certo, lento.
- Cena 6: o motivo em baixa fidelidade (mono, 4 bits, taxa baixa), uma nota por pedaço que chega; a quinta nunca chega: silêncio real no rasgo.
- Cena 7: bitonal — Kael em sol dórico e Thessa em lá♭ dórico ao mesmo tempo, com bumbo seco.
- Cena 8: Nara segura Ré (nota comum); a trompa desce meio tom e se junta.
- Cena 9: o arpejo de Iros vira marcha. Cena 10: os quatro em UNÍSSONO, parando em Ré.
- Cena 11: marcha baixa e vento; o motivo uma última vez parando em Ré, sem resolver; pad grave (passa-baixa 260 Hz) sob a pergunta e a vinheta.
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
MOTIF = [67, 70, 72, 74, 77, 74]                         # Sol–Si♭–Dó–Ré · Fá–Ré
GM = [55, 58, 62]; FMAJ = [53, 57, 60]; BB = [58, 62, 65]; CM = [48, 51, 55]
mus = np.zeros((N, 2)); lofi = np.zeros((N, 2)); horns = np.zeros((N, 2))


def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    x = {'tri': lambda: tri(f, d, vol, **k), 'p12': lambda: pulse(f, d, .125, vol, **k), 'p25': lambda: pulse(f, d, .25, vol, **k),
         'p50': lambda: pulse(f, d, .5, vol, **k), 'bell': lambda: bell(f, d, vol), 'box': lambda: musicbox(f, d, vol), 'horn': lambda: horn(f, d, vol)}[inst]()
    put(buf, x, t, 1., pan)


def arp(buf, a, b, chords, step=.5, up=12, vol=.05, pan=.35):   # arpejo de triângulo (Iros)
    for i, x in enumerate(np.arange(a, b, step)): ch = chords[int((x - a) // 2) % len(chords)]; note(buf, x, ch[[0, 1, 2, 1][i % 4]] + up, step * .6, 'tri', vol, pan)


# 1 — o que estamos salvando (0–9): pedal grave em sol; o motivo em fragmentos de 2 notas
note(mus, 0.0, 43, 9.0, 'tri', .2, r=2., s=.9)
for t0, pan in ((2.0, .15), (6.4, -.15)):
    for i in range(2): note(mus, t0 + i * .5, MOTIF[i], .42, 'p25', .09, pan, vib=.006)
for i, m in enumerate([79, 82, 86, 91]): note(mus, 1.2 + i * .06, m, .12, 'tri', .05)   # brilho sob o título
# 2–3 — os registros e os sinais (9–29): arpejo de Iros; pedal; a trompa entra no match cut do escudo
MATCH = 25.9
arp(mus, 9.0, MATCH, [GM, FMAJ, BB, GM])
for x in np.arange(9.0, 29.0, 2.0): note(mus, x, 43 if (x // 2) % 2 == 0 else 41, 1.9, 'tri', .15, r=.6)
note(horns, MATCH, 55, 1.8, 'horn', .1); note(horns, MATCH + 1.9, 53, 1.1, 'horn', .09)
# 4 — o confronto (29–39): a trompa sobe o motivo e erra a quarta nota em "Não."; corte; silêncio; só o pedal
LIE = CUE['thessa1']['t0']; LS = SIL[0]
for (dt, m) in ((-2.4, 55), (-1.6, 58), (-.8, 60)): note(horns, LIE + dt, m, .75, 'horn', .1)
note(horns, LIE, 61, LS[0] - LIE + .05, 'horn', .12)                      # Ré♭: a nota falsa (fora do modo), cortada pelo silêncio
for x in np.arange(29.0, LIE, 2.0): note(mus, x, 43, 1.9, 'tri', .14, r=.6)
note(mus, LS[1] + .05, 31, 39.0 - LS[1] - .05, 'tri', .16, r=1.2, s=1.)  # depois do silêncio: só um pedal muito grave
# 5 — a linhagem (39–48): a trompa sozinha, o motivo CERTO, lento
for i, (m, d) in enumerate(zip([55, 58, 60, 62, 65, 62], [1.1, 1.1, 1.1, 1.1, 1.1, 2.6])): note(horns, 39.3 + i * 1.2, m, d, 'horn', .1)
# 6 — pedaços daquela noite (48–62): baixa fidelidade, uma nota por pedaço que chega; a quinta nunca chega
note(lofi, 48.0, 43, 10.8, 'tri', .14, r=1.5, s=.9)
for a, m in zip(ev_t('paperslide'), MOTIF[:4]): note(lofi, a + .1, m, .9, 'p50', .11, 0., r=.2, s=.8)
note(lofi, SIL[1][1] + .1, 50, 61.95 - SIL[1][1] - .1, 'tri', .1, r=.8, s=1.)
lofi = crush(lofi.mean(1), 4, 8000); lofi = np.stack([lofi, lofi], 1)
# 7 — o conflito (62–72): bitonal (Kael em sol, Thessa em lá♭), bumbo seco
for i in range(3):
    t0 = 62.4 + i * 3.1
    for j, m in enumerate(MOTIF[:4]): note(mus, t0 + j * .38, m, .3, 'p25', .08, -.35)
    for j, m in enumerate(MOTIF[:4]): note(horns, t0 + .19 + j * .38, m - 12 + 1, .34, 'horn', .09, .35)
for x in np.arange(62.0, 72.0, .5): put(mus, kick(.32), x)
for x in np.arange(62.0, 72.0, 2.0): note(mus, x, 43, .9, 'tri', .15, r=.3); note(mus, x + 1, 44, .9, 'tri', .13, r=.3)
# 8 — Nara entre os dois (72–81): Nara segura Ré (nota comum); a trompa desce meio tom e se junta
for x in np.arange(73.9, 81.0, .25): note(mus, x, 74, .12, 'p12', .07, .2)
note(horns, 72.2, 56, 2.0, 'horn', .08); note(horns, 74.4, 55, 2.2, 'horn', .08); note(horns, 76.8, 50, 4.0, 'horn', .09)
note(mus, 72.0, 38, 9.0, 'tri', .14, r=1.5, s=1.)
# 9 — o mapa (81–91): o arpejo de Iros vira marcha
arp(mus, 81.0, 91.0, [GM, BB, FMAJ, GM], step=.25, vol=.045)
for x in np.arange(81.0, 91.0, .5): note(mus, x, [43, 46, 41, 43][int((x - 81) // 2) % 4], .4, 'tri', .17, r=.1, s=.8)
for x in np.arange(81.0, 91.0, 1.0): put(mus, snare(.12), x + .5, 1., .2)
# 10 — Thessa guia (91–100): os quatro em uníssono no motivo, parando em Ré
UNI = 93.0
for j, (m, d) in enumerate(zip(MOTIF, [.55, .55, .55, .55, .55, 2.6])):
    t0 = UNI + j * .6
    note(mus, t0, m, d, 'p25', .07, -.2); note(mus, t0, m + 12, d, 'p12', .04, .25); note(mus, t0, m - 24, d, 'tri', .12); note(horns, t0, m - 12, d, 'horn', .08)
for x in np.arange(91.0, 99.0, 2.0): note(mus, x, 43, 1.9, 'tri', .13, r=.5)
# 11 — rumo ao norte (100–115): marcha baixa; o motivo uma última vez parando em Ré; pad grave sob a pergunta e a vinheta
for x in np.arange(100.0, 106.0, .5): note(mus, x, [43, 43, 46, 41][int((x - 100) // 1) % 4], .35, 'tri', .12, r=.1)
for j, m in enumerate(MOTIF[:4]): note(mus, 104.4 + j * .55, m, .5 if j < 3 else 1.7, 'box', .12, -.1)
pad = np.zeros((N, 2)); PAD0 = ev_t('pad')[0]
for m in (31, 38, 43): put(pad, tri(mtof(m), DUR - PAD0 - .05, .14, r=1.5, s=1.), PAD0 + .05)
mus = echo(mus, taps=((.19, .3), (.33, .2)), fb=.35)
mus += lp(horns, 1600, 2) + lofi + lp(pad, 260, 4)


def window_mask(spans, fade=.01):
    m = np.ones(N)
    for a, b in spans:
        ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
        m[ia:ib] = 0; m[max(0, ia - f):ia] *= np.linspace(1, 0, ia - max(0, ia - f)); m[ib:ib + f] *= np.linspace(0, 1, len(m[ib:ib + f]))
    return m[:, None]


# ============ FOLEY E AMBIÊNCIA ============
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
BLIP = {'iros': 1040, 'nara': 760, 'kael': 880, 'thessa': 560}
for e in EVS:
    ty, t0, d, v = e['type'], e['t'], e.get('d', 0), e.get('v', 1.)
    if ty.startswith('ese-') or ty in ('silence', 'pad'): continue
    if ty == 'crypt': put(amb, mixs(bed(d, 60, 300, .1 * v, .2, .05, 10), bed(d, 800, 2400, .008 * v, .5, .15, 11)), t0)
    elif ty == 'drip':
        t = tt(.25); put(fx, crush(np.sin(2 * np.pi * (1800 - 900 * np.clip(t / .05, 0, 1)) * t) * np.exp(-t / .04) * .25, 6, 22050), t0, 1., rng.uniform(-.5, .5))
    elif ty == 'leather': put(fx, lp(noise(.18, 20000, .3 * v, .08), 1600), t0)
    elif ty == 'shimmer':
        for i, m in enumerate([79, 82, 86, 91]): put(fx, crush(tri(mtof(m + 12), .14, .16), 6, 22050), t0 + i * .05)
    elif ty == 'step':
        s = e['surf']; x = lp(noise(.07, 20000, .45 * v, .02), {'stone': 1400, 'echo': 1200, 'grass': 2600}[s])
        if s == 'echo': x = mixs(x, np.r_[np.zeros(int(.14 * SR)), x * .3], np.r_[np.zeros(int(.29 * SR)), x * .12])
        if s == 'grass': x = hp(x, 900) * .6
        put(fx, x, t0, 1., -.1)
    elif ty == 'textblip': put(fx, blip(BLIP[e['who']], .03, .07, .25), t0)
    elif ty == 'bladehum': put(fx, lp(pulse(220, d, .25, .035 * v, r=.6, s=1., a=.4, vib=.004), 1400), t0, 1., .1)
    elif ty == 'fingerstone': put(fx, crush(noise(.25, 6000, .1, .12), 6, 11025), t0, 1., .3)
    elif ty == 'glyph':
        for i in range(6): put(fx, crush(bell(mtof(86 + i * 2), .4, .06), 7, 22050), t0 + i * .15, 1., .3)
    elif ty == 'stonegrind':
        n = len(tt(d)); x = lp(np.cumsum(rng.standard_normal(n)) * .02, 500); x = x / (np.abs(x).max() + 1e-9) * (.6 + .4 * np.sin(2 * np.pi * 9 * tt(d)))
        put(fx, mixs(x * .35, crush(noise(d, 3000, .08, d), 5, 8000)), t0); put(fx, thump(.5, 50, .3), t0 + d)
    elif ty == 'paper': put(fx, bp(noise(.22, 20000, .25, .1), 1500, 6000), t0, 1., .15)
    elif ty == 'unroll': put(fx, mixs(bp(noise(d, 20000, .2, d), 1200, 5000), thump(.15, 90, .1)), t0)
    elif ty == 'steelting': put(fx, mixs(metal(1500, .9, .35), crush(bell(mtof(86), .8, .1), 7, 22050)), t0)
    elif ty == 'armor': put(fx, mixs(metal(700, .3, .25), lp(noise(.12, 20000, .15, .05), 2000)), t0, 1., .3)
    elif ty == 'dim': put(fx, crush(sweep(330, 110, .35, .14, .5), 4, 6000), t0)                       # um degrau de paleta: bit-drop
    elif ty == 'greystep': put(fx, crush(sweep(300, 600, .18, .1, .5) if e.get('up') else sweep(500, 220, .2, .1, .5), 5, 8000), t0)
    elif ty == 'lancedown': put(fx, mixs(tock(.14, False), metal(1100, .25, .12)), t0, 1., .3)
    elif ty == 'kneel': put(fx, mixs(lp(noise(.12, 20000, .3, .05), 1000), thump(.25, 70, .12)), t0)
    elif ty == 'shielddown': put(fx, mixs(metal(480, .7, .4), thump(.5, 60, .25)), t0)
    elif ty == 'tear':   # o único som orgânico: papel rasgando (ruído em faixa, estalos irregulares, sem bitcrush)
        n = len(tt(.7)); x = bp(rng.standard_normal(n), 1800, 7500); g = np.zeros(n)
        for k in range(26): a = int(rng.uniform(0, .62) * SR); g[a:a + int(.012 * SR)] += rng.uniform(.4, 1.)
        g = np.convolve(g, np.ones(200) / 200, 'same'); y = x * g; put(fx, y / (np.abs(y).max() + 1e-9) * .22, t0, 1., -.1)   # pico limitado (era o pico da mix)
    elif ty == 'paperslide': put(fx, mixs(lp(noise(d, 20000, .16, d * .6), 3500), thump(.12, 80, .08)), t0, 1., rng.uniform(-.4, .4))
    elif ty == 'smoke': put(fx, hp(noise(d, 20000, .03, d), 3000), t0)
    elif ty == 'emberbeat': put(fx, mixs(thump(.4, 60, .18), crush(tri(mtof(74), .12, .06), 6, 22050)), t0)
    elif ty == 'window': put(fx, whoosh(.25, .12, 800, 3000), t0)
    elif ty == 'bow': put(fx, lp(mixs(tock(.08, False), noise(.1, 20000, .1, .05)), 2500), t0, 1., .2)
    elif ty == 'cursor': put(fx, blip(1180, .035, .12), t0)
    elif ty == 'discover':   # jingle curto: Sol–Ré–Sol (original)
        for i, m in enumerate([79, 86, 91]): put(fx, pulse(mtof(m), .12 if i < 2 else .45, .5, .14, r=.05 if i < 2 else .3), t0 + i * .1, 1., .1)
    elif ty == 'buckle': put(fx, mixs(metal(2200, .15, .15), tock(.08)), t0, 1., .3)
    elif ty == 'select':
        for i, f in enumerate([880, 1320]): put(fx, blip(f, .05, .14), t0 + i * .06)
    elif ty == 'sheathe': put(fx, mixs(whoosh(.35, .15, 2500, 600), metal(1600, .3, .18)), t0)
    elif ty == 'coldwind':   # vento frio: a faixa aguda termina 0,5 s depois da pergunta (fade 1,2 s); o leito grave (passa-baixa 400 Hz) segue até o fim
        dh = min(d, CUE['l07']['speech_end'] + .5 - t0); x = mixs(bed(dh, 200, 1100, .14, .6, .12, 3), bed(dh, 2500, 6000, .025, .7, .3, 4)); put(amb, x * np.clip((dh - tt(dh)) / 1.2, 0, 1), t0)
        put(amb, lp(rng.standard_normal(len(tt(DUR - t0))), 400) * .05 * np.clip(tt(DUR - t0) / 2, 0, 1), t0)   # sem ele, o ASR final inventava fala sobre a vinheta (diagnóstico com variantes)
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
mus *= 10 ** (-20 / 20) * vr / rms(mus); amb *= 10 ** (-20.5 / 20) * vr / rms(amb); fx *= 10 ** (-14.5 / 20) * vr / rms(fx)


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
# a música (pad e caudas de eco) corta em 0,1 s logo depois da pergunta: com música por baixo da assinatura, o ASR do arquivo masterizado
# inventava uma fala sobre os sinos da vinheta (diagnóstico pela emulação exata do master; audio-review.md)
FADE_END = (CUE['l07']['speech_end'] + .1, CUE['l07']['speech_end'] + .2)
cutq = np.clip((FADE_END[1] - np.arange(N) / SR) / (FADE_END[1] - FADE_END[0]), 0, 1)[:, None]; mus *= cutq
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask(SIL)
for x in (vox, mus, fx, amb): x *= allmask
# leito grave da noite (passa-baixa 400 Hz) por baixo da pergunta e da vinheta, depois da calibragem: com ele o ASR do arquivo
# masterizado não inventa fala sobre a vinheta (diagnóstico com variantes passadas pela cadeia do master; audio-review.md)
tq = np.arange(N) / SR; amb += lp(np.random.default_rng(5).standard_normal((N, 2)), 400) * .04 * np.clip((tq - 104) / 2, 0, 1)[:, None]
amb *= cutq   # depois da pergunta, só a assinatura oficial (efeitos) — nenhuma música ou ambiência por baixo dos sinos
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'sol dórico (dominante Ré)', 'form': 'a nota falsa e o uníssono: a trompa erra a quarta nota na mentira → silêncio → motivo certo sozinho → baixa fidelidade com buracos → bitonal (sol × lá♭) → Nara segura Ré → os quatro em uníssono, parando em Ré; dois silêncios reais',
    'motif': 'Sol–Si♭–Dó–Ré · Fá–Ré (67,70,72,74,77,74)', 'false_note': {'t': LIE, 'midi': 61, 'name': 'Ré♭'}, 'unison': UNI, 'silences': SIL, 'sections': [
    [0, 9, 'pedal; fragmentos de 2 notas'], [9, MATCH, 'arpejo de Iros'], [MATCH, 29, 'trompa entra no match cut'],
    [29, LS[0], 'trompa sobe o motivo e erra a 4ª nota (Ré♭) em "Não."'], list(LS) + ['silêncio total'], [LS[1], 39, 'pedal muito grave'],
    [39, 48, 'trompa sozinha, motivo certo'], [48, SIL[1][0], 'baixa fidelidade: uma nota por pedaço'], list(SIL[1]) + ['silêncio total (o rasgo)'],
    [62, 72, 'bitonal sol × lá♭, bumbo'], [72, 81, 'Nara segura Ré; trompa desce e se junta'], [81, 91, 'marcha de Iros'],
    [91, 100, 'uníssono dos quatro, para em Ré'], [100, PAD0, 'marcha baixa; motivo final em Ré'], [PAD0, DUR, 'pad grave passa-baixa 260 Hz']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS; silêncios {SIL}')
