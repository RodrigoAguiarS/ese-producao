"""Monta tomadas e timeline real da Parte 3: oito cenas contíguas na grade de 16-avos de 100 bpm, cues com speech_end medido,
pontos de sincronia (palavras medidas por ASR) e plano da vinheta oficial."""
import math, json, unicodedata
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *

SR = 48000
TOTAL = 64.0
BPM = 100
BEAT = 60 / BPM            # 0,6 s
Q = BEAT / 4               # 16-avo: 0,15 s
D = read('audio/voice/dur.json')
L = read('lines.json')
WORDS = read('audio/voice/words-pt.json')
BY = {l['id']: l for l in L}
titles = ['A chave', 'Travessia', 'Ilha Silêncio', 'Sala do Arquivo 00', 'O Farol', 'A escolha', 'Créditos', 'Quarto']
LEAD = .35                 # a fala começa 0,35 s depois do início da cena
TAIL = .78                 # cauda para a legenda (fala + 0,6 s) mais margem de 0,2 s
GAP = .02
MIN = {'s03': 6.0, 's06': 7.8, 's07': 6.6}    # imagem além da fala: hold de paleta, colapso e inundação, créditos
NARR = ['s01', 's02', 's03', 's04', 's05', 's06', 's07']
MAXLINES, MAXCHARS = 5, 24  # caixa de diálogo: 5 linhas de ~24 caracteres (conferido de novo na página)


def onoff(lid):
    x, sr = sf.read(P / 'audio/voice' / f'{lid}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr)
    mono = x.mean(1)
    rms = np.array([np.sqrt(np.mean(mono[k:k + 480] ** 2) + 1e-15) for k in range(0, len(mono), 480)])
    hit = np.where(rms > 10 ** (-48 / 20))[0]
    if not len(hit):
        raise ValueError('Tomada silenciosa: ' + lid)
    return hit[0] * .01, min(len(x) / SR, (hit[-1] + 1) * .01)


SP = {lid: (lambda a, b: b - a)(*onoff(lid)) for lid in BY}


def scene_len(sid):
    if sid == 's04':      # narração da cena 4 + a voz de Marina logo depois
        need = LEAD + SP['s04'] + .6 + GAP + SP['s04m'] + TAIL
    else:
        need = LEAD + SP[sid] + TAIL
    return math.ceil(max(need, MIN.get(sid, 0)) / Q) * Q


lens = [scene_len(s) for s in NARR]
NARR_END = round(sum(lens), 6)

voice = np.zeros((int(TOTAL * SR), 2), np.float64)
cues, scenes, starts = [], [], {}


def place(lid, at, scene, display='subtitle'):
    x, sr = sf.read(P / 'audio/voice' / f'{lid}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    onset, offset = onoff(lid)
    start = round((at - onset) * SR)
    voice[start:start + len(x)] += x
    end = at + (offset - onset)
    starts[lid] = at - onset
    cue = dict(id=lid, scene=scene, t0=round(at, 6), speech_end=round(end, 6), t1=round(max(end + .6, at + 1.8), 6),
               text=BY[lid]['text'], display=display, take_duration=len(x) / SR, source_onset=onset, voice_start=round(at - onset, 6))
    cues.append(cue)
    return cue


cursor = 0.0
for i, sid in enumerate(NARR):
    scenes.append(dict(id=sid, title=titles[i], t0=round(cursor, 6), t1=round(cursor + lens[i], 6)))
    c = place(sid, cursor + LEAD, sid)
    if sid == 's04':
        m = place('s04m', c['t1'] + GAP, sid)
        c['t1'] = round(min(c['t1'], m['t0'] - GAP), 6)
        c = m
    if c['t1'] > cursor + lens[i] - .15:
        raise ValueError(f'Legenda sem cauda segura na cena {sid}: {c["t1"]} > {cursor + lens[i]}')
    cursor += lens[i]
scenes.append(dict(id='s08', title=titles[7], t0=round(cursor, 6), t1=TOTAL))

# cena 8: gancho final -> pergunta -> convite; o início é calculado para o convite terminar em 60,85 s
chain = SP['s08h'] + SP['s08q'] + SP['s08c'] + 2 * (.6 + GAP)
s8_at = round(60.85 - chain, 3)
if s8_at < cursor + LEAD:
    raise ValueError(f'Cena 8 sem espaço: início {s8_at} < {cursor + LEAD}')
hook = place('s08h', s8_at, 's08')
q_at = hook['t1'] + GAP
cq = place('s08q', q_at, 's08', 'question')
inv_at = cq['t1'] + GAP
cc = place('s08c', inv_at, 's08')
if cc['speech_end'] > 61.25 or cc['t1'] > 61.5:
    raise ValueError(f'Convite invade a assinatura: speech_end={cc["speech_end"]}, t1={cc["t1"]}')
cq['t1'] = round(min(cq['t1'], inv_at - GAP), 6)
hook['t1'] = round(min(hook['t1'], q_at - GAP), 6)


def wrap(text, width):
    lines, cur = [], ''
    for w in text.split(' '):
        if cur and len(cur) + 1 + len(w) > width:
            lines.append(cur); cur = w
        else:
            cur = (cur + ' ' + w).strip()
    lines.append(cur)
    return lines


for c in cues:
    if c['display'] == 'subtitle' and len(wrap(c['text'].upper(), MAXCHARS)) > MAXLINES:
        raise ValueError(f"Fala {c['id']} não cabe em {MAXLINES} linhas de {MAXCHARS} caracteres")


def norm(w):
    return ''.join(ch for ch in unicodedata.normalize('NFD', w.lower()) if ch.isalpha() and ord(ch) < 128)


def wt(lid, prefixes, nth=0):
    if isinstance(prefixes, str):
        prefixes = [prefixes]
    hits = [round(starts[lid] + w['start'], 3) for w in WORDS[lid] if any(norm(w['word']).startswith(p) for p in prefixes)]
    if len(hits) <= nth:
        raise ValueError(f'Palavra {prefixes} não encontrada em {lid}')
    return hits[nth]


sync = dict(
    amanhecer=wt('s01', 'amanhec'), tonico=wt('s01', 'tonico'), chave=wt('s01', 'chave'), ilha1=wt('s01', 'ilha'), beto1=wt('s01', ['parabeto', 'beto']),
    barco=wt('s02', 'barco'), cruza=wt('s02', 'cruz'), escuro=wt('s02', 'escuro'), ilha2=wt('s02', 'ilha'), noite=wt('s02', 'noite'),
    ilha3=wt('s03', 'ilha'), relogio=wt('s03', 'relogio'), para=wt('s03', 'para'), ondas=wt('s03', 'ondas'), esperam=wt('s03', 'esper'),
    marina=wt('s04', 'marina'), arquivo4=wt('s04', 'arquivo'), beto4=wt('s04', 'beto'), salvo=wt('s04', 'salvo'), chegar=wt('s04', 'chegar'),
    salvar4=wt('s04m', 'salvar'), cima4=wt('s04m', 'cima'), amanha=wt('s04m', 'amanha'), nunca=wt('s04m', 'nunca'),
    farol=wt('s05', 'farol'), saidas=wt('s05', 'saida'), salvar5=wt('s05', 'salvar'), cima5=wt('s05', 'cima'), comecar=wt('s05', 'comec'), novo5=wt('s05', 'novo'),
    beto6=wt('s06', 'beto'), espera=wt('s06', 'esper'), decide=wt('s06', 'decid'), novo6=wt('s06', 'novo'),
    sol=wt('s07', 'sol'), nasce=wt('s07', 'nasc'), porto=wt('s07', 'porto'), frente=wt('s07', 'frente'), esperar7=wt('s07', 'esper'), ninguem=wt('s07', 'ningu'),
    quarto=wt('s08h', 'quarto'), manha=wt('s08h', 'manh'), assopra=wt('s08h', ['para', 'asso']), cartucho=wt('s08h', 'cartucho'), guarda=wt('s08h', 'guarda'),
    salvaria=wt('s08q', 'salvaria'), comecaria=wt('s08q', 'comecaria'), novo8=wt('s08q', 'novo'),
    fim_pergunta=round(cq['speech_end'], 3))
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '64', '--voice-end', str(cc['speech_end'])]).stdout)
outro = {'enabled': True, 'duration': 3, 't0': 61, 'question': BY['s08q']['text']}
write('timeline.json', dict(duration=TOTAL, fps=30, scenes=scenes, cues=cues, outro=outro,
                            tempo={'bpm': BPM, 'beat': BEAT, 'subdivision': Q}, sync=sync, outro_plan=plan,
                            narr_end=NARR_END))
write('outro.json', {'question': {'text': BY['s08q']['text'], 'lead': round(61 - cq['t0'], 3), 'highlight': 'last'},
                     'voiceEnd': cc['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print('Timeline real: 8 cenas, 64 s; cenas 1–7 até', NARR_END, '; voz termina', cc['speech_end'], '; vinheta 61–64 s; cenas', [(s['id'], s['t0'], s['t1']) for s in scenes])
print('sync', sync)
