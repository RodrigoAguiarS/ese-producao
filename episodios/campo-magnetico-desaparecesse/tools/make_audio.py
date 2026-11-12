"""SEM MÚSICA DE FUNDO (pedido do usuário): o stem de música é zerado; o som é voz + efeitos de ação (foley e sinos curtos amarrados à imagem) + ambiência + assinatura oficial da vinheta.
A partitura abaixo foi mantida no código apenas como histórico, mas não entra no mix (NO_MUSIC).
Partitura, foley, ambiência e mix do episódio (paleta paper-lantern: celesta, caixa de música, harpa, piano de feltro, flauta de bambu, cordas suaves).
A imagem manda no som: todos os instantes vêm de events.json (src/hits.js) e da timeline. Síntese 100 % local (numpy/scipy), sem amostras de terceiros.
Entrada : timeline.json, events.json, audio/narracao-raw.wav, {lib}/core/branding/ese-outro/audio
Saída   : audio/narracao.wav, musica.wav, efeitos.wav, ambiencia.wav, mix.wav, validation/stem-levels.json
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter, sosfilt

P = Path(__file__).resolve().parents[1]
ROOT = P.parents[1]
ENV = json.loads((ROOT / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB = Path(ENV['lemo_root'])
sys.path.insert(0, str(LIB / 'core/branding/ese-outro/audio')); sys.path.insert(0, str(LIB / 'core/audio'))
import ese_outro_audio as eo  # noqa: E402
import sfx  # noqa: E402

NO_MUSIC = True
T = json.loads((P / 'timeline.json').read_text(encoding='utf-8'))
SR = eo.SR; N = round(T['duration'] * SR); O = T['outro']
EV = json.loads((P / 'events.json').read_text(encoding='utf-8'))['ev']
t = np.arange(N) / SR
rng = np.random.default_rng(1971)


def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(d): return np.arange(int(round(d * SR))) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def put(buf, x, at, gain=1.0, pan=0.0):
    a = int(round(at * SR))
    if a >= len(buf) or a + len(x) <= 0: return
    s = max(0, -a); b = min(len(buf), a + len(x))
    l, r = gain * np.cos((pan + 1) * np.pi / 4), gain * np.sin((pan + 1) * np.pi / 4)
    seg = x[s:s + b - max(a, 0)]
    buf[max(a, 0):b, 0] += seg * l * 1.414; buf[max(a, 0):b, 1] += seg * r * 1.414


# ——— instrumentos sintéticos ———
def celesta(f, d=2.4, v=1.0):
    x = tt(d); e = np.exp(-x / .75) * (1 - np.exp(-x / .003))
    y = sum(a * np.sin(2 * np.pi * f * r * x + k) * np.exp(-x / (.9 / (1 + .6 * i))) for i, (r, a, k) in enumerate([(1, 1, 0), (2.0, .38, .4), (3.01, .2, 1), (4.2, .1, 2), (5.9, .05, 3)]))
    return (y * (1 - np.exp(-x / .002)) * v * .6).astype(np.float32)


def musicbox(f, d=1.6, v=1.0):
    x = tt(d)
    y = sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x / tau) for r, a, tau in [(1, 1, .5), (2.76, .35, .22), (5.4, .2, .12), (8.9, .08, .06)])
    return (y * (1 - np.exp(-x / .0015)) * v * .55).astype(np.float32)


def harp(f, d=2.6, v=1.0):
    L = int(round(SR / f)); n = int(d * SR)
    x = np.zeros(n); x[:L] = rng.uniform(-1, 1, L) * np.hanning(L * 2)[L:][::-1] * 0 + rng.uniform(-1, 1, L)
    a = np.zeros(L + 2); a[0] = 1; a[L] = -.5 * .9985; a[L + 1] = -.5 * .9985
    y = lfilter([1.0], a, x)
    y = lp(y, 5200) * np.exp(-tt(d) / 1.6)
    return (y / (np.abs(y).max() + 1e-9) * v * .5).astype(np.float32)


def felt(f, d=2.6, v=1.0):
    x = tt(d); y = sum((1 / (k ** 1.35)) * np.sin(2 * np.pi * f * k * x + .3 * k) * np.exp(-x / (1.5 / (1 + .45 * k))) for k in range(1, 8))
    y = lp(y, 2400) * (1 - np.exp(-x / .006))
    return (y / (np.abs(y).max() + 1e-9) * v * .55).astype(np.float32)


def flute(f, d=1.6, v=1.0, vib=True):
    x = tt(d); fr = f * (1 + (.0035 * np.sin(2 * np.pi * 5.1 * x) * np.clip(x / .5 - .4, 0, 1) if vib else 0))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph)
    y = y + .22 * bp(rng.normal(size=len(x)), f * .9, f * 3.2) * (.6 + .4 * np.sin(2 * np.pi * 3 * x))
    env = np.minimum(x / .14, 1) * np.minimum((d - x) / .3, 1)
    return (y * np.clip(env, 0, 1) * v * .42).astype(np.float32)


def pad(notes, d, v=1.0, att=1.2, rel=1.6, cut=1700):
    x = tt(d); y = np.zeros(len(x))
    for m in notes:
        for dt in (-.12, 0, .12):
            f = hz(m) * 2 ** (dt / 12); ph = 2 * np.pi * np.cumsum(np.full(len(x), f)) / SR
            y += (2 * ((ph / (2 * np.pi)) % 1) - 1) * .33 + .25 * np.sin(ph)
    y = lp(y / (len(notes) * 3), cut)
    env = np.minimum(x / att, 1) * np.minimum((d - x) / rel, 1)
    return (y * np.clip(env, 0, 1) * v).astype(np.float32)


def drone(f, d, v=1.0, att=1.5, rel=1.5):
    x = tt(d); y = np.sin(2 * np.pi * f * x) + .45 * np.sin(2 * np.pi * f * 2.003 * x + 1) + .2 * np.sin(2 * np.pi * f * 3.01 * x)
    y *= (.85 + .15 * np.sin(2 * np.pi * .23 * x))
    return (y * np.clip(np.minimum(x / att, 1) * np.minimum((d - x) / rel, 1), 0, 1) * v * .5).astype(np.float32)


# ——— música ———
music = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32); amb = np.zeros((N, 2), np.float32)
ev = lambda ty: [e for e in EV if e['type'] == ty]
FO = ev('off')[0]['t']; SC = {s['id']: s for s in T['scenes']}; CU = {c['id']: c for c in T['takes']}
BPM = 88; BEAT = 60 / BPM; E8 = BEAT / 2
PENTA = lambda base, deg: base + [0, 3, 5, 7, 10, 12, 15, 17][deg % 8]

# S1: caixa de música esparsa + pad de Lá menor que nasce com a lâmpada e termina (cortado) quando o campo apaga
for at, m in [(.95, 69), (2.1, 76), (3.05, 72), (4.7, 74), (5.8, 69), (6.9, 76)]:
    put(music, musicbox(hz(m)), at, .85, rng.uniform(-.5, .5))
put(music, pad([57, 64, 69], FO - .45 + .25, .55, att=1.8, rel=.3), .45, 1.0)
# S2: depois do apagão: quase silêncio; um zumbido grave e notas isoladas
put(music, musicbox(hz(45), 3.2, 1.2), FO + .4, .9, -.1)
put(music, drone(hz(33), SC[2]['t1'] - FO - .6, .55, att=2.2, rel=1.2), FO + .6, .5)
put(music, drone(hz(34.1), SC[2]['t1'] - FO - 2.0, .22, att=3.5, rel=1.2), FO + 2.0, .4)
for at, m in [(10.6, 64), (13.0, 60)]:
    put(music, celesta(hz(m), 2.6, .55), at, .5, rng.uniform(-.5, .5))
# S3–S5: harpa em ostinato (Lá menor pentatônico), caixa de música e baixo de piano de feltro; densidade cresce
chords = [(57, 64, 69, 72, 76), (53, 60, 65, 69, 72), (48, 55, 60, 64, 67), (55, 62, 67, 71, 74)]
t0, t1 = SC[3]['t0'] + .25, SC[5]['t1'] - .2
k = 0
at = t0
while at < t1:
    bar = int((at - t0) / (BEAT * 4)) % 4; ch = chords[bar]
    pat = [0, 2, 3, 4, 3, 2, 1, 2][k % 8]
    inten = .65 + .35 * np.clip((at - t0) / 14, 0, 1)
    put(music, harp(hz(ch[pat]), 2.2, inten), at, .8, -.45 + .09 * (k % 10))
    if k % 4 == 2: put(music, musicbox(hz(ch[4] + 12 if k % 8 == 2 else ch[3] + 12), 1.2, .55), at, .6, .35)
    if k % 8 == 0: put(music, felt(hz(ch[0] - 12), 2.4, .9), at, .9, -.1)
    at += E8; k += 1
# S4: a agulha perde a referência (dissonância breve) e o GPS é uma figura estável (tercina de celesta)
tN = ev('needle')[0]['t']
put(music, felt(hz(58 - 12), 2.4, .5), tN + .1, .5, .0); put(music, felt(hz(61 - 12), 2.4, .5), tN + .13, .4, .0)
tR = ev('rack')[0]['t']
for j, m in enumerate([81, 84, 88, 84, 81, 88]): put(music, celesta(hz(m), 1.6, .5), tR + .3 + j * .17, .6, .4)
# S5: cordas crescem, e na fala "a atmosfera ainda protegeria" abrem em Fá maior
put(music, pad([53, 57, 60], 4.0, .55, att=1.5, rel=1.2), SC[5]['t0'] + .5, .8)
put(music, pad([53, 60, 65, 69], SC[5]['t1'] - CU['s05_2']['t0'] + .5, .7, att=1.0, rel=1.0), CU['s05_2']['t0'] - .1, .9)
# S6: flauta de bambu sobre cordas (Ré dórico); a aurora muda → arpejo de celesta
put(music, pad([50, 57, 62, 65], SC[6]['t1'] - SC[6]['t0'] + .3, .65, att=.8, rel=.5), SC[6]['t0'] - .1, .8)
for at, m, d in [(SC[6]['t0'] + .45, 74, 1.2), (SC[6]['t0'] + 1.5, 77, .9), (SC[6]['t0'] + 2.4, 76, 1.2), (SC[6]['t0'] + 3.5, 72, .8)]:
    put(music, flute(hz(m), d), at, .8, -.2)
# S7: piano de feltro em pulso, tensão sobe quando a fala diz "dependeriam"
S7 = SC[7]
for j in range(int((S7['t1'] - S7['t0'] - .8) / BEAT)):
    at = S7['t0'] + .8 + j * BEAT; ch = chords[(j // 4) % 4]
    if j % 2 == 0: put(music, felt(hz(ch[0]), 1.8, .8), at, .8, -.2)
    if j % 2 == 1: put(music, felt(hz(ch[2]), 1.4, .5), at, .5, .2)
tD = max(e['t'] for e in ev('icon'))
put(music, pad([45, 52, 58], 2.2, .5, att=1.2, rel=.6, cut=900), tD - .3, .7)
# S8: cordas abertas (Dó maior com sexta), varredura de harpa quando o campo volta, melodia de esperança
S8 = SC[8]; tRet = ev('on')[0]['t']
put(music, pad([48, 55, 60, 64, 67], O['t0'] - tRet + .8, .75, att=1.4, rel=.8, cut=2000), tRet - .2, 1.0)
for j, m in enumerate([48, 55, 60, 64, 67, 72, 76, 79]): put(music, harp(hz(m), 2.6, .9), tRet + .05 + j * .1, .8, -.5 + j * .12)
for at, m in [(tRet + 2.6, 72), (tRet + 3.7, 76), (tRet + 5.0, 79), (tRet + 6.6, 84)]: put(music, celesta(hz(m), 2.8, .8), at, .7, rng.uniform(-.3, .3))
# “dip” S6→S7: a música é interrompida (silêncio real)
dipE = np.ones(N, np.float32)
for e in ev('dip'):
    a, b = int(e['t'] * SR), int((e['t'] + e['dur']) * SR); ia = int(.18 * SR)
    dipE[a - ia:a] = np.linspace(1, .04, ia); dipE[a:b - int(.3 * SR)] = .04; dipE[b - int(.3 * SR):b] = np.linspace(.04, 1, int(.3 * SR))
# apagão do campo: silêncio quase total por ~0,75 s
offE = np.ones(N, np.float32); a, b = int(FO * SR), int((FO + .78) * SR)
offE[a:a + int(.12 * SR)] = np.linspace(1, .03, int(.12 * SR)); offE[a + int(.12 * SR):b - int(.25 * SR)] = .03; offE[b - int(.25 * SR):b] = np.linspace(.03, 1, int(.25 * SR))
# a nota grave da caixa de música (a primeira depois do silêncio) precisa passar: reposicionada após a janela
music = music * dipE[:, None]
muteNote = np.ones(N, np.float32); muteNote[:int((FO + .02) * SR)] = 1
# ——— foley ———
def bellfx(m, d=2.2, v=1.0): return celesta(hz(m), d, v)
PEN = [81, 84, 86, 88, 91, 93]       # A5 C6 D6 E6 G6 A6
for e in EV:
    ty, at = e['type'], e['t']
    if ty == 'sun-open': put(fx, (np.sin(2 * np.pi * (2600 + 1400 * tt(1.2) / 1.2) * tt(1.2)) * np.exp(-tt(1.2) / .5) * .18).astype(np.float32), at, .5, -.4)
    elif ty == 'lamp':
        put(fx, (sfx.click(1.3, .8)).astype(np.float32), at, .5, .0)
        sh = bp(rng.normal(size=int(1.6 * SR)), 900, 6000) * (tt(1.6) / 1.6) ** 1.6 * np.exp(-tt(1.6) / 1.4)
        put(fx, (sh * .22).astype(np.float32), at + .05, .6, .0)
        put(fx, bellfx(76, 2.8, .8), at + .55, .5, .3)
    elif ty == 'shield': put(fx, bellfx(PEN[e['i']], 2.4, .85), at, .7, -.6 + e['i'] * .24)
    elif ty == 'off':
        put(fx, sfx.click(.7, .9).astype(np.float32), at, .7, 0)
        sw = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-tt(.55) / .16) + 70) / SR) * np.exp(-tt(.55) / .22)
        put(fx, (sw * .5).astype(np.float32), at, .7, 0)
    elif ty == 'strip':
        n = bp(rng.normal(size=int(.45 * SR)), 1800, 7500) * np.sin(np.pi * tt(.45) / .45) ** 1.5
        put(fx, (n * .18).astype(np.float32), at, .6, rng.uniform(-.3, .3)); put(fx, bellfx(96 if e.get('x') else 93, 1.5, .5), at + .35, .45, .2)
    elif ty == 'whoosh':
        d = e['dur']; g = {'dissolve': .22, 'curtain': .5, 'iris': .3}[e['kind']]
        w = sfx.whoosh(d + .2, 1.0).astype(np.float32); put(fx, w, at - .1, g, 0)
        if e['kind'] == 'curtain': put(fx, (bp(rng.normal(size=int(.5 * SR)), 2500, 9000) * np.sin(np.pi * tt(.5) / .5) ** 2 * .2).astype(np.float32), at + .1, .5, .3)
        if e['kind'] == 'iris': put(fx, celesta(hz(91), 1.4, .5), at + .4, .5, 0)
    elif ty == 'fail':
        cr = np.zeros(int(.8 * SR))
        for q in range(9): s0 = int(rng.uniform(0, .55) * SR); b = hp(rng.normal(size=int(.03 * SR)), 3000) * np.hanning(int(.03 * SR)); cr[s0:s0 + len(b)] += b * rng.uniform(.4, 1)
        put(fx, (cr * .5).astype(np.float32), at, .7, -.1)
        sw = np.sin(2 * np.pi * np.cumsum(1500 * np.exp(-tt(.7) / .2) + 180) / SR) * np.exp(-tt(.7) / .25)
        put(fx, (sw * .35).astype(np.float32), at + .05, .6, -.1); put(fx, sfx.thump(.7, 62).astype(np.float32), at + .5, .45, 0)
    elif ty == 'needle':
        for q in range(4): put(fx, (sfx.click(1.8 + q * .2, .5)).astype(np.float32), at + .1 + q * .28, .25, .3)
        put(fx, (bp(rng.normal(size=int(1.4 * SR)), 300, 900) * np.sin(np.pi * tt(1.4) / 1.4) * .12).astype(np.float32), at, .5, .2)
    elif ty == 'rack': put(fx, (bp(rng.normal(size=int(.6 * SR)), 500, 2800) * np.sin(np.pi * tt(.6) / .6) ** 2 * .22).astype(np.float32), at, .5, 0)
    elif ty == 'ping': put(fx, celesta(hz([88, 91, 93, 96][e['v']]), .9, .6), at, .4, rng.uniform(-.7, .7)); put(fx, (hp(rng.normal(size=int(.02 * SR)), 4000) * np.hanning(int(.02 * SR)) * .3).astype(np.float32), at, .35, rng.uniform(-.7, .7))
    elif ty == 'aurora':
        for j, m in enumerate([76, 79, 83, 86, 88, 91]): put(fx, celesta(hz(m), 2.4, .55), at + j * .12, .55, -.5 + j * .2)
        put(fx, (bp(rng.normal(size=int(1.6 * SR)), 1500, 6500) * (tt(1.6) / 1.6) ** 1.2 * np.exp(-tt(1.6) / 1.1) * .14).astype(np.float32), at, .5, 0)
    elif ty == 'tick': put(fx, (sfx.click(.9 if e['big'] else 1.4, 1.0)).astype(np.float32), at, .38 if e['big'] else .22, .0)
    elif ty == 'icon': put(fx, celesta(hz([76, 83, 88][e['i']]), 1.4, .7), at, .55, [-.3, 0, .3][e['i']]); put(fx, sfx.pop(.6).astype(np.float32), at, .3, 0)
    elif ty == 'on':
        put(fx, bellfx([69, 72, 74, 76, 79, 81][e['i']], 2.8, .95), at, .75, -.6 + e['i'] * .24)
        if e['i'] == 0: put(fx, sfx.click(1.2, .8).astype(np.float32), at - .02, .5, 0); put(fx, (bp(rng.normal(size=int(1.4 * SR)), 900, 6000) * (tt(1.4) / 1.4) ** 1.6 * np.exp(-tt(1.4) / 1.2) * .2).astype(np.float32), at, .6, 0)
    elif ty == 'dip': put(fx, (np.sin(2 * np.pi * np.cumsum(520 * np.exp(-tt(.4) / .15) + 70) / SR) * np.exp(-tt(.4) / .15) * .3).astype(np.float32), e['t'], .5, 0)

# ——— ambiência por cena (espaço, noite, vento, ruído de sala), com J-cuts/L-cuts ———
def swell(a0, a1, f0, f1):    # envelope trapezoidal em segundos
    e = np.zeros(N, np.float32); i0, i1 = int(a0 * SR), int(a1 * SR)
    e[i0:i1] = 1; r = int(f0 * SR); q = int(f1 * SR)
    e[max(0, i0 - r):i0] = np.linspace(0, 1, i0 - max(0, i0 - r)); e[i1:min(N, i1 + q)] = np.linspace(1, 0, min(N, i1 + q) - i1)
    return e
base = lp(rng.normal(size=N), 160, 2) * .8 + lp(rng.normal(size=N), 60, 2)
shimmer = (np.sin(2 * np.pi * 2093 * t) * (.5 + .5 * np.sin(2 * np.pi * .13 * t)) + np.sin(2 * np.pi * 3136 * t + 1) * (.5 + .5 * np.sin(2 * np.pi * .09 * t + 2))) * .015
for ch in (0, 1): amb[:, ch] += (base * .35 + shimmer * (1 if ch else .8)) * (1 - 0 * t)
wind = bp(rng.normal(size=N), 200, 900) * (.5 + .5 * np.sin(2 * np.pi * .21 * t)) ** 1.4
night = swell(SC[4]['t0'] - .3, SC[4]['t1'] + .5, .6, .6)
cr = (np.sin(2 * np.pi * 4300 * t) * np.clip(np.sin(2 * np.pi * 7.2 * t), 0, 1) ** 3 * (.5 + .5 * np.sin(2 * np.pi * .37 * t))) * .05
for ch in (0, 1): amb[:, ch] += (wind * .22 + np.roll(cr, 31 * ch)) * night
# L-cut: tons de satélite da cena 3 continuam 0,4 s sobre a cortina; J-cut: zumbido da atmosfera chega 0,5 s antes da cena 5
sat = (np.sin(2 * np.pi * 880 * t) + .5 * np.sin(2 * np.pi * 1320 * t)) * (.6 + .4 * np.sin(2 * np.pi * .6 * t)) * .02 * swell(SC[3]['t0'], SC[4]['t0'] + .4, .5, .25)
atmo = lp(rng.normal(size=N), 340, 2) * 1.0 * swell(SC[5]['t0'] - .5, SC[5]['t1'] + .3, .5, .5)
room = (np.sin(2 * np.pi * 120 * t) * .02 + lp(rng.normal(size=N), 900, 1) * .05) * swell(SC[7]['t0'] + .3, SC[7]['t1'] + .2, .5, .3)
for ch in (0, 1): amb[:, ch] += sat + atmo * .5 + room * .8
amb *= offE[:, None] ** .6; amb *= dipE[:, None] ** .7
# silêncio do apagão também nos efeitos de cena e no que sobra da música (a nota grave é reposicionada depois)
music *= offE[:, None] ** .9
put(music, musicbox(hz(45), 3.2, 1.2), FO + .62, 1.0, -.1)
put(music, celesta(hz(57), 3.4, .7), FO + .62, .6, .1)

# ——— voz: filtro + compressão leve; ducking suave de música/efeitos/ambiência ———
FF = ENV['ffmpeg']
subprocess.run([FF, '-y', '-v', 'error', '-i', str(P / 'audio/narracao-raw.wav'), '-af',
                'highpass=f=75,lowpass=f=14000,acompressor=threshold=0.1:ratio=2.6:attack=12:release=140:makeup=1.7', '-ar', '48000', str(P / 'audio/narracao.wav')], check=True)
voice, _ = sf.read(P / 'audio/narracao.wav', dtype='float32')
if voice.ndim > 1: voice = voice.mean(axis=1)
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
mask = np.zeros(N, bool); duck = np.ones(N, np.float32)
for c in T['takes']:
    a, b = round(c['t0'] * SR), round(c['speech_end'] * SR); mask[a:b] = True
    aa = max(0, a - round(.16 * SR)); bb = min(N, b + round(.45 * SR))
    duck[aa:a] = np.minimum(duck[aa:a], np.linspace(1, .5, a - aa)); duck[a:b] = .5; duck[b:bb] = np.minimum(duck[b:bb], np.linspace(.5, 1, bb - b))
if NO_MUSIC: music[:] = 0
music *= duck[:, None]; fx *= np.sqrt(duck[:, None]); amb *= duck[:, None]
rms = lambda x: float(np.sqrt(np.mean(x * x) + 1e-15)); vr = rms(voice[mask]); metrics = {}
metrics['music'] = {'removed': True, 'rms_dbfs': float(20 * np.log10(rms(music) + 1e-12))}
for name, buf, target in [('effects', fx, -15), ('ambience', amb, -23)] + ([] if NO_MUSIC else [('music', music, -20)]):
    ref = buf[mask] if name != 'effects' else buf[np.abs(buf[:, 0]) > 1e-4]
    sc = vr * 10 ** (target / 20) / rms(ref); peak = float(np.max(np.abs(buf)) * sc)
    if peak > .55: sc *= .55 / peak
    buf *= sc; metrics[name] = {'rms_db_relative_voice': float(20 * np.log10(rms(ref * sc) / vr))}
# vinheta oficial: ducking/fade da trilha e da ambiência sob ela; assinatura, pop e brilho na faixa de efeitos
env = eo.music_envelope(N, SR, O['t0'], O['duration'])
music *= env[:, None]; amb *= env[:, None]
eo.add_outro_sounds(fx, [e for e in EV if e['type'].startswith('ese-')], SR, voice_rms=vr)
fade = np.minimum(t / .08, 1)
for name, buf in [('musica', music), ('efeitos', fx), ('ambiencia', amb)]: sf.write(P / f'audio/{name}.wav', buf * fade[:, None], SR, subtype='PCM_24')
mix = (np.stack([voice, voice], axis=1) + music + fx + amb) * fade[:, None]
sf.write(P / 'audio/mix.wav', mix, SR, subtype='PCM_24')
metrics['voice_rms_dbfs'] = float(20 * np.log10(vr)); metrics['mix_peak'] = float(np.max(np.abs(mix)))
metrics['silences'] = {'field_off': {'t0': FO, 't1': FO + .78, 'music_rms_dbfs': float(20 * np.log10(rms(music[int((FO + .15) * SR):int((FO + .6) * SR)]))), 'fx_rms_dbfs': float(20 * np.log10(rms(fx[int((FO + .2) * SR):int((FO + .6) * SR)])))},
                       'dip': [{'t0': e['t'], 't1': e['t'] + e['dur']} for e in ev('dip')]}
(P / 'validation').mkdir(exist_ok=True)
(P / 'validation/stem-levels.json').write_text(json.dumps(metrics, indent=2), encoding='utf-8'); print(json.dumps(metrics, indent=1))
