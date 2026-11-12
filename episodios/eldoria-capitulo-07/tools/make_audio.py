"""Som do Capítulo 7 (autoral): partitura chiptune original + foley sintetizado + ambiência + vozes, a partir de timeline.json e events.json.

Forma (TREATMENT §7): A CANÇÃO QUE VIRA UMA NOTA, em fá dórico (a série sobe um tom por capítulo: ... ré♯ → fá).
- Motivo da Chama (série): Fá–Lá♭–Si♭–Dó · Mi♭–Dó; dominante Dó.
- Presente (cenas 1–7): o motivo só em FRAGMENTOS (2 ou 3 notas que param), estéreo com eco 16-bit.
- Memória (cena 8): o motivo INTEIRO e lento, uma voz de pulso 50 % MONO e SEM ECO, baixo de triângulo de 4 bits (a fidelidade da era antiga).
- Sacrifício (cena 9): silêncio real, uma respiração, o motivo uma oitava acima que PARA no Dó; o Dó se sustenta (a fronteira).
- Cenas 10–11: o mesmo Dó continua como drone (o zumbido da brasa), some nos silêncios reais; um fragmento final em caixa de música
  para no Dó; pad grave (passa-baixa 260 Hz) sob a pergunta e a vinheta, sem nada melódico na faixa da voz depois da pergunta.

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
ev_t = lambda ty: [e['t'] for e in EVS if e['type'] == ty]
MOTIF = [65, 68, 70, 72, 75, 72]                         # Fá–Lá♭–Si♭–Dó · Mi♭–Dó (região da memória)
FM = [53, 56, 60]; AB = [56, 60, 63]; EB = [51, 55, 58]; CM = [48, 51, 55]
mus = np.zeros((N, 2)); mem = np.zeros((N, 2)); drone = np.zeros((N, 2))


def note(buf, t, m, d, inst='p25', vol=.3, pan=0., **k):
    f = mtof(m)
    x = {'tri': lambda: tri(f, d, vol, **k), 'p12': lambda: pulse(f, d, .125, vol, **k), 'p25': lambda: pulse(f, d, .25, vol, **k),
         'p50': lambda: pulse(f, d, .5, vol, **k), 'bell': lambda: bell(f, d, vol), 'box': lambda: musicbox(f, d, vol), 'horn': lambda: horn(f, d, vol)}[inst]()
    put(buf, x, t, 1., pan)


def frag(t0, n, inst='p25', vol=.1, pan=.1, up=12, step=.5, d=.42, **k):   # fragmento do motivo: n notas e para
    for i in range(n): note(mus, t0 + i * step, MOTIF[i] + up, d, inst, vol, pan, **k)


# 1 — a manhã fria (0–9): pedal grave; o motivo em fragmentos de 2 notas
note(mus, 0.0, 41, 9.0, 'tri', .2, r=2., s=.9)
frag(2.0, 2, 'p25', .1, .15, vib=.006); frag(6.0, 2, 'p25', .08, -.15, vib=.006)
for i, m in enumerate([77, 80, 84, 89]): note(mus, 1.2 + i * .06, m + 12, .12, 'tri', .05)   # brilho sob o título
# 2 — a pergunta sem resposta (9–17): só o pedal, cada vez mais baixo
note(mus, 9.0, 41, 4.0, 'tri', .17, r=1.5, s=.9); note(mus, 13.0, 41, 4.0, 'tri', .11, r=1.8, s=.9)
# 3 — o friso (17–27): arpejo de triângulo (Iros) em fá menor dórico; 3 notas no painel arrancado, e para
for i, x in enumerate(np.arange(17.0, 25.0, .5)): note(mus, x, (FM if (x // 2) % 2 == 0 else EB)[[0, 1, 2, 1][i % 4]] + 12, .3, 'tri', .05, .35)
for x in np.arange(17.0, 27.0, 2.0): note(mus, x, 41 if (x // 2) % 2 == 0 else 39, 1.9, 'tri', .16, r=.6)
frag(25.1, 3, 'p50', .09, .1, step=.45)
# 4 — a passagem (27–36): pulso de exploração (baixo em colcheias, chimbal de ruído); jingle de descoberta no evento 'discover'
for i, x in enumerate(np.arange(27.0, 36.0, .25)):
    r = [41, 41, 44, 39][int(x // 1) % 4]; note(mus, x, r if i % 2 == 0 else r + 12, .2, 'tri', .2 if i % 2 == 0 else .12, r=.05, s=.8)
    if i % 2 == 1 and not 27.4 < x < 30.4: put(mus, hat(.25), x, 1., .25)   # sem chimbal sob a fala de Nara (mascarava 'Parem')
for x in np.arange(30.9, 32.2, .25): put(mus, kick(.2), x)
# 5 — o sinal (36–45): a trompa de Thessa em notas longas; baixo
for x, m in ((36.0, 53), (39.0, 51), (42.0, 48)): note(mus, x, m, 2.8, 'horn', .1, -.05)
for x in np.arange(36.0, 45.0, 2.0): note(mus, x, 29, 1.9, 'tri', .14, r=.7)
# 6 — o monumento (45–54): pulso grave como batidas; 3 notas do motivo, mais alto
for x in np.arange(45.0, 50.4, 1.0): note(mus, x, 41, .35, 'tri', .22, r=.2)
frag(48.2, 3, 'p50', .12, 0., step=.6, d=.55, vib=.008)
note(mus, 50.4, 53, 3.6, 'p25', .04, .2, r=1.5, s=.8)
# 7 — mil anos (54–62): pad de ouro subindo; o motivo começa e se dissolve no mosaico
for i, ch in enumerate([FM, AB, FM, CM]):
    for m in ch: note(mus, 54.2 + i * 1.6, m + 12, 1.7, 'p25', .025, (m % 3 - 1) * .3, r=.6, a=.2, s=.9)
for i, m in enumerate(MOTIF[:4]): note(mus, 57.6 + i * .7, m + 12, .65 + i * .2, 'p50', .09 * (1 - i * .18), 0., vib=.01)
# 8 — a memória (62–74): o motivo INTEIRO, lento, MONO e sem eco; baixo de triângulo de 4 bits
MEMR = [(0, 1), (1, 1), (2, 1), (3, 2), (5, 1), (6, 2.6)]
for (dt, d), m in zip(MEMR, MOTIF): note(mem, 63.0 + dt, m, d * .95, 'p50', .13, 0., r=.2, s=.75)
for x, m in ((63.0, 41), (65.0, 41), (67.0, 44), (69.0, 36), (71.0, 41), (73.0, 41)): note(mem, x, m, 1.9, 'tri', .2, 0., r=.4)
# 9 — o sacrifício (74–87): silêncio real (máscara) → respiração → o motivo uma oitava acima que para no Dó → o Dó se sustenta
for (dt, d), m in zip([(0, .7), (.75, .7), (1.5, .7)], MOTIF[:3]): note(mem, 76.2 + dt, m + 12, d, 'p50', .11, 0., r=.15)
HOLD = (78.45, 87.4)
note(mem, HOLD[0], 84, HOLD[1] - HOLD[0], 'p12', .08, 0., r=2.5, s=1., a=.05, vib=.004)
fade = lambda x, a: x * np.clip(np.arange(len(x)) / (a * SR), 0, 1)
put(drone, fade(tri(mtof(60), 106.5 - 80.2, .07, r=2., s=1.), 1.2), 80.2)          # o Dó desce de oitava e vira a brasa
put(drone, fade(tri(mtof(48), DUR - 82.0, .11, r=2., s=1.), 1.5), 82.0)
# 10–11 — o Dó continua (drone); fragmento final em caixa de música que para no Dó; pad grave no fim
frag(98.6, 4, 'box', .14, -.1, step=.7, d=.8, up=12)
pad = np.zeros((N, 2)); PAD0 = ev_t('pad')[0]
for m in (36, 41, 48): put(pad, tri(mtof(m), DUR - PAD0 - .05, .14, r=1.5, s=1.), PAD0 + .05)
mus = echo(mus, taps=((.2, .3), (.34, .2)), fb=.35)
mus += mem + lp(drone, 900, 2) + lp(pad, 260, 4)


def window_mask(spans, fade=.01):
    m = np.ones(N)
    for a, b in spans:
        ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
        m[ia:ib] = 0; m[max(0, ia - f):ia] *= np.linspace(1, 0, ia - max(0, ia - f)); m[ib:ib + f] *= np.linspace(0, 1, len(m[ib:ib + f]))
    return m[:, None]


# ============ FOLEY E AMBIÊNCIA ============
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
BLIP = {'iros': 1040, 'nara': 760, 'kael': 880, 'thessa': 560, 'ignira': 1320, 'aurin': 690}
for e in EVS:
    ty, t0, d, v = e['type'], e['t'], e.get('d', 0), e.get('v', 1.)
    if ty.startswith('ese-') or ty in ('silence', 'pad'): continue
    if ty == 'coldwind': put(amb, mixs(bed(d, 250, 1300, .16, .6, .12, 3), bed(d, 2500, 6000, .03, .7, .3, 4)), t0)
    elif ty == 'rooster':   # galo distante: glissando de pulso filtrado, longe
        put(amb, lp(mixs(sweep(500, 900, .25, .1, .5), np.r_[np.zeros(int(.25 * SR)), sweep(900, 600, .5, .08, .5)]), 1800), t0, 1., .5)
    elif ty == 'cloth': put(fx, lp(noise(.25, 20000, .2, .1), 1400), t0)
    elif ty == 'shimmer':
        for i, m in enumerate([77, 80, 84, 89]): put(fx, crush(tri(mtof(m + 12), .14, .16), 6, 22050), t0 + i * .05)
    elif ty == 'step':
        s = e['surf']; x = lp(noise(.07, 20000, .45 * v, .02), {'stone': 1400, 'echo': 1200}[s])
        if s == 'echo': x = mixs(x, np.r_[np.zeros(int(.14 * SR)), x * .3], np.r_[np.zeros(int(.29 * SR)), x * .12])
        put(fx, x, t0, 1., -.1)
    elif ty == 'textblip': put(fx, blip(BLIP[e['who']], .03, .07 if e['who'] != 'aurin' else .12, .25 if e['who'] != 'aurin' else .5), t0)
    elif ty == 'lowwind': put(amb, bed(d, 120, 600, .16, .4, .09, 5), t0)
    elif ty == 'leather': put(fx, lp(noise(.18, 20000, .3, .08), 1600), t0)
    elif ty == 'unsheathe': put(fx, mixs(metal(1800, .4, .35), whoosh(.3, .2, 1500, 5000)), t0)
    elif ty == 'emberhum': put(amb, lp(pulse(110, d, .5, .06, r=.8, s=1., a=.3), 500), t0)
    elif ty == 'emberdim': put(fx, sweep(330 / 2 ** ((4 - e['n']) * .3), 165 / 2 ** ((4 - e['n']) * .3), .3, .14, .5), t0)
    elif ty == 'interior': put(amb, mixs(bed(d, 200, 900, .08 * v, .3, .1, 6), bed(d, 1500, 4000, .015 * v, .5, .2, 7)), t0)
    elif ty == 'fingerstone': put(fx, crush(noise(.25, 6000, .1, .12), 6, 11025), t0, 1., .3)
    elif ty == 'pebble':
        for k in range(4): put(fx, tock(.12 * (1 - k * .2), k % 2 == 0), t0 + k * .09, 1., .2)
    elif ty == 'draftwhistle':
        n = len(tt(d)); x = bp(rng.standard_normal(n), 900, 1300) * (.5 + .5 * np.sin(2 * np.pi * .7 * tt(d))); put(amb, x * .05 * v * np.clip(tt(d) / .4, 0, 1) * np.clip((d - tt(d)) / .4, 0, 1), t0)
    elif ty == 'kneel': put(fx, mixs(lp(noise(.12, 20000, .3, .05), 1000), thump(.25, 70, .12)), t0)
    elif ty == 'dust': put(fx, hp(noise(d, 20000, .012, d), 4000), t0)
    elif ty == 'slab':   # pedra arrastando: ruído marrom com rangido modulado
        n = len(tt(d)); x = lp(np.cumsum(rng.standard_normal(n)) * .02, 500); x = x / (np.abs(x).max() + 1e-9) * (.6 + .4 * np.sin(2 * np.pi * 9 * tt(d)))
        put(fx, mixs(x * .4, crush(noise(d, 3000, .1, d), 5, 8000)), t0); put(fx, thump(.6, 50, .3), t0 + d)
    elif ty == 'discover':   # jingle curto de descoberta: Fá–Dó–Fá (original)
        for i, m in enumerate([77, 84, 89]): put(fx, pulse(mtof(m), .12 if i < 2 else .45, .5, .16, r=.05 if i < 2 else .3), t0 + i * .1, 1., .1)
    elif ty == 'window': put(fx, whoosh(.25, .12, 800, 3000), t0)
    elif ty == 'cave': put(amb, mixs(bed(d, 80, 400, .12, .3, .07, 8), bed(d, 1500, 3500, .01, .5, .2, 9)), t0)
    elif ty == 'bladehum': put(fx, lp(pulse(220, d, .25, .035 * v, r=.6, s=1., a=.4, vib=.004), 1400), t0, 1., .1)
    elif ty == 'drip':
        t = tt(.25); put(fx, crush(np.sin(2 * np.pi * (1800 - 900 * np.clip(t / .05, 0, 1)) * t) * np.exp(-t / .04) * .25, 6, 22050), t0, 1., rng.uniform(-.5, .5)); put(fx, crush(np.sin(2 * np.pi * 1300 * t) * np.exp(-t / .03) * .06, 6, 22050), t0 + .3, 1., .5)
    elif ty == 'stonehand': put(fx, lp(noise(.2, 12000, .2, .08), 1200), t0, 1., .3)
    elif ty == 'glyph': put(fx, crush(bell(mtof(91), .9, .12), 7, 22050), t0, 1., .3)
    elif ty == 'crypt': put(amb, mixs(bed(d, 60, 300, .1, .2, .05, 10), bed(d, 800, 2400, .008, .5, .15, 11)), t0)
    elif ty == 'flare': put(fx, mixs(sweep(300, 1200, .5, .16, .25), crush(bell(mtof(84), 1.2, .2), 7, 22050)), t0)
    elif ty == 'emberbeat': put(fx, mixs(thump(.4, 60, .18), crush(tri(mtof(72), .12, .06), 6, 22050)), t0)
    elif ty == 'sweep': put(fx, lp(whoosh(d, .15, 500, 1500), 1500), t0)
    elif ty == 'charge': put(fx, mixs(sweep(200, 1600, .5, .2, .25), noise(.5, 20000, .04, 9)), t0)
    elif ty == 'goldrise': put(fx, mixs(sweep(150, 1200, d, .14, .25), lp(pulse(110, d + .6, .25, .06, r=.5, s=1., a=.4), 1500)), t0)
    elif ty == 'mosaic':
        for i in range(6): put(fx, blip(1200 - i * 120, .03, .1), t0 + i * .07)
    elif ty == 'rumble':
        if d > .5: n = len(tt(d)); put(amb, lp(rng.standard_normal(n) * (.6 + .4 * np.sin(2 * np.pi * .4 * tt(d))), 140) * .3 * np.clip((d - tt(d)) / .5, 0, 1), t0)
    elif ty == 'mutedwind': put(amb, lp(bed(d, 200, 1200, .14, .6, .2, 12), 900), t0)
    elif ty == 'cape':
        for k in np.arange(0, d, .45): put(fx, flap(.16), t0 + k + rng.uniform(0, .1), 1., -.2)
    elif ty == 'glasscrack': put(fx, mixs(crush(noise(.15, 9000, .2, .05), 5, 8000), crush(bell(mtof(rng.choice([96, 99, 101])), .6, .08), 7, 22050)), t0, 1., rng.uniform(-.6, .6))
    elif ty == 'breath':   # o único som orgânico: respiração (ruído em passa-banda, sem bitcrush)
        n = len(tt(1.1)); x = bp(rng.standard_normal(n), 400, 2200) * np.sin(np.pi * np.clip(tt(1.1) / 1.1, 0, 1)) ** 1.5; put(fx, x * .22, t0)
    elif ty == 'column': put(fx, lp(pulse(440, d, .125, .05, r=.4, s=1.), 2500), t0)
    elif ty == 'swordfall': put(fx, mixs(metal(1300, .8, .45), thump(.7, 55, .3)), t0)
    elif ty == 'frontier': put(fx, sweep(400, 1600, d, .08, .125), t0)
    elif ty == 'recede': put(fx, lp(mixs(sweep(160, 50, d, .16, .5), crush(noise(d, 3000, .08, d / 2), 5, 8000)), 1200), t0)
    elif ty == 'flameborn':
        for i, m in enumerate([72, 79, 84]): put(fx, crush(tri(mtof(m + 12), .3, .1), 6, 22050), t0 + i * .08)
    elif ty == 'emberpop': put(fx, mixs(crackle(.5, .2), crush(tri(mtof(96), .08, .08), 6, 22050)), t0)
    elif ty == 'nightwind': put(amb, mixs(bed(d, 150, 600, .1, .4, .07, 13), bed(d, 1800, 4500, .015, .6, .2, 14)), t0)
    elif ty == 'shield': put(fx, mixs(metal(600, .5, .25), lp(noise(.2, 20000, .2, .08), 1500)), t0, 1., .4)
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
fx = eo.add_outro_sounds(fx, [e for e in EVS if e['type'].startswith('ese-')], SR, voice_rms=vr, level_db=-11.5)
allmask = window_mask(SIL)
for x in (vox, mus, fx, amb): x *= allmask
mix = vox + mus + fx + amb
pk = np.abs(mix).max(); g = min(1., .89 / pk)
for name, x in (('narracao', vox), ('musica', mus), ('efeitos', fx), ('ambiencia', amb), ('mix', mix)):
    sf.write(P / f'audio/{name}.wav', (x * g).astype(np.float32), SR, subtype='PCM_24')
write('audio/score-events.json', {'bpm': 120, 'key': 'fá dórico (dominante Dó)', 'form': 'a canção que vira uma nota: fragmentos → motivo inteiro mono na memória → para no Dó → Dó sustentado até o fim; dois silêncios reais',
    'motif': 'Fá–Lá♭–Si♭–Dó · Mi♭–Dó (65,68,70,72,75,72)', 'silences': SIL, 'hold': HOLD, 'sections': [
    [0, 9, 'pedal grave; fragmentos de 2 notas'], [9, 17, 'só o pedal, mais baixo'], [17, 27, 'arpejo de Iros; 3 notas no painel arrancado'],
    [27, 36, 'pulso de exploração; jingle de descoberta'], [36, 45, 'trompa de Thessa'], [45, 54, 'batidas graves; 3 notas do motivo'],
    [54, 62, 'pad de ouro; o motivo se dissolve no mosaico'], [62, 74, 'memória: motivo inteiro, mono, sem eco; baixo de triângulo'],
    list(SIL[0]) + ['silêncio total'], [SIL[0][1], 87, 'respiração; motivo uma oitava acima até o Dó; o Dó sustentado'],
    [87, 98, 'o Dó como drone (brasa); silêncio real antes de Ignira'], [98, PAD0, 'caixa de música para no Dó; drone'], [PAD0, DUR, 'pad grave passa-baixa 260 Hz + drone']]})
print(f'mix pico {pk * g:.3f} (ganho {20 * np.log10(g):.1f} dB); voz RMS fala {20 * np.log10(vr * g):.1f} dBFS; silêncios {SIL}')
