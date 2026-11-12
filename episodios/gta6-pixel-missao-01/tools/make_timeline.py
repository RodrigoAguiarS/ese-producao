"""Monta tomadas e timeline real da Missão 01: oito cenas contíguas na grade de 16-avos de 100 bpm, cues com speech_end medido,
pontos de sincronia (palavras medidas por ASR) e plano da vinheta oficial."""
import math, json, unicodedata
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *

SR = 48000
TOTAL = 68.0
OT = TOTAL - 3          # início da vinheta oficial
BPM = 120
BEAT = 60 / BPM            # 0,6 s
Q = BEAT / 4               # 16-avo: 0,15 s
D = read('audio/voice/dur.json')
L = read('lines.json')
WORDS = read('audio/voice/words-pt.json')
BY = {l['id']: l for l in L}
titles = ['A ligação', 'Caminho para o porto', 'O veículo escondido', 'A emboscada', 'A perseguição', 'A fuga', 'A entrega', 'A revelação']
LEAD = .35                 # a fala começa 0,35 s depois do início da cena
TAIL = .78                 # cauda para a legenda (fala + 0,6 s) mais margem de 0,2 s
GAP = .02
MIN = {'s02': 6.0, 's03': 7.0, 's04': 6.0, 's05': 7.0, 's06': 6.5, 's07': 7.5}    # imagem além da fala: direção, perseguição, fuga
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
    if sid == 's01':      # narração da cena 1 + a voz do telefone logo depois
        need = LEAD + SP['s01'] + .6 + GAP + SP['s01v'] + TAIL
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
    if sid == 's01':
        m = place('s01v', c['t1'] + GAP, sid)
        c['t1'] = round(min(c['t1'], m['t0'] - GAP), 6)
        c = m
    if c['t1'] > cursor + lens[i] - .15:
        raise ValueError(f'Legenda sem cauda segura na cena {sid}: {c["t1"]} > {cursor + lens[i]}')
    cursor += lens[i]
scenes.append(dict(id='s08', title=titles[7], t0=round(cursor, 6), t1=TOTAL))

# cena 8: gancho -> voz do telefone -> pergunta -> convite; o início é calculado para o convite terminar 0,15 s antes da vinheta
chain = SP['s08h'] + SP['s08m'] + SP['s08q'] + SP['s08c'] + 3 * (.6 + GAP)
s8_at = round(OT - .15 - chain, 3)
if s8_at < cursor + LEAD:
    raise ValueError(f'Cena 8 sem espaço: início {s8_at} < {cursor + LEAD}')
hook = place('s08h', s8_at, 's08')
m8_at = hook['t1'] + GAP
cm = place('s08m', m8_at, 's08')
q_at = cm['t1'] + GAP
cq = place('s08q', q_at, 's08', 'question')
inv_at = cq['t1'] + GAP
cc = place('s08c', inv_at, 's08')
if cc['speech_end'] > OT + .25 or cc['t1'] > OT + .5:
    raise ValueError(f'Convite invade a assinatura: speech_end={cc["speech_end"]}, t1={cc["t1"]}')
cq['t1'] = round(min(cq['t1'], inv_at - GAP), 6)
cm['t1'] = round(min(cm['t1'], q_at - GAP), 6)
hook['t1'] = round(min(hook['t1'], m8_at - GAP), 6)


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
    ligacao=wt('s01', 'ligac'), carro1=wt('s01', 'carro'), porto1=wt('s01', 'porto'), carro1v=wt('s01v', 'carro'), maleta1=wt('s01v', 'maleta'),
    conversivel=wt('s02', 'conversi'), cruza=wt('s02', 'cruz'), porto2=wt('s02', 'porto'),
    conteineres=wt('s03', 'conteine'), carro3=wt('s03', 'carro'), abandonado=wt('s03', 'abandon'), maleta3=wt('s03', 'maleta'),
    criminosos=wt('s04', 'crimin'), carga=wt('s04', 'carga'), beto4=wt('s04', 'beto'), fugir=wt('s04', 'fugir'),
    persegue=wt('s05', 'persegui'), ruas=wt('s05', 'ruas'), coral=wt('s05', 'coral'),
    vielas=wt('s06', 'viela'), estreitas=wt('s06', 'estreita'), industrial=wt('s06', 'industr'), escapa=wt('s06', 'escap'),
    estacionamento=wt('s07', 'estacion'), missao=wt('s07', 'missa'), terminada=wt('s07', 'termin'), abre=wt('s07', 'abre'), maleta7=wt('s07', 'maleta'),
    fotografia=wt('s08h', 'fotograf'), aconteceu=wt('s08h', 'aconte'), sabemos=wt('s08m', 'sabemos'), fazer=wt('s08m', 'fazer'), decisoes=wt('s08q', 'decis'),
    fim_pergunta=round(cq['speech_end'], 3))
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', str(int(TOTAL)), '--voice-end', str(cc['speech_end'])]).stdout)
outro = {'enabled': True, 'duration': 3, 't0': OT, 'question': BY['s08q']['text']}
write('timeline.json', dict(duration=TOTAL, fps=30, scenes=scenes, cues=cues, outro=outro,
                            tempo={'bpm': BPM, 'beat': BEAT, 'subdivision': Q}, sync=sync, outro_plan=plan,
                            narr_end=NARR_END))
write('outro.json', {'question': {'text': BY['s08q']['text'], 'lead': round(OT - cq['t0'], 3), 'highlight': 'last'},
                     'voiceEnd': cc['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print('Timeline real: 8 cenas, 68 s; cenas 1–7 até', NARR_END, '; voz termina', cc['speech_end'], '; vinheta', OT, '-', TOTAL, '; cenas', [(s['id'], s['t0'], s['t1']) for s in scenes])
print('sync', sync)
