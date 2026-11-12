"""Monta tomadas e timeline real da Missão 05 (episódio especial): dez cenas contíguas na grade de 16-avos de 100 bpm, cues com speech_end
medido, pontos de sincronia (palavras medidas por ASR) e plano da vinheta oficial nos últimos 3 s da cena 10."""
import math, json, unicodedata
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *

SR = 48000
TOTAL = float(M.get('params', {}).get('total_duration', 82.0))
OT = TOTAL - 3          # início da vinheta oficial
BPM = 100
BEAT = 60 / BPM            # 0,6 s
Q = BEAT / 4               # 16-avo: 0,15 s
D = read('audio/voice/dur.json')
L = read('lines.json')
WORDS = read('audio/voice/words-pt.json')
BY = {l['id']: l for l in L}
titles = ['A última missão', 'A infiltração', 'O arquivo das missões', 'O rosto por trás das câmeras', 'A verdade sobre o Oráculo',
          'A fotografia do futuro', 'O último obstáculo', 'A previsão final', 'Quebrando o destino', 'Um futuro desconhecido']
LEAD = .35                 # a fala começa 0,35 s depois do início da cena
TAIL = .78                 # cauda para a legenda (fala + 0,6 s) mais margem de 0,2 s
GAP = .02
MIN = {'s01': 6.0, 's02': 6.15, 's07': 6.0, 's08': 6.6, 's09': 8.7}    # imagem além da fala: tilt, infiltração, alarme, núcleo, apagão
EXTRA = {'s04': ['s04b']}   # falas seguintes dentro da mesma cena
EGAP = {'s04b': 1.45}       # pausa antes de cada fala extra (silêncio real + mudança de ângulo)
NARR = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09']
VID = {'s01': 's01', 's02': 's02', 's03': 's03', 's04': 's04a', 's05': 's05', 's06': 's06', 's07': 's07', 's08': 's08', 's09': 's09'}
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
    need = LEAD + SP[VID[sid]] + sum(EGAP.get(x, .6 + GAP) + SP[x] for x in EXTRA.get(sid, [])) + TAIL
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
    c = place(VID[sid], cursor + LEAD, sid)
    for x in EXTRA.get(sid, []):
        m = place(x, c['speech_end'] + EGAP.get(x, .6 + GAP), sid)
        c['t1'] = round(min(c['t1'], m['t0'] - GAP), 6)
        c = m
    if c['t1'] > cursor + lens[i] - .15:
        raise ValueError(f'Legenda sem cauda segura na cena {sid}: {c["t1"]} > {cursor + lens[i]}')
    cursor += lens[i]
scenes.append(dict(id='s10', title=titles[9], t0=round(cursor, 6), t1=TOTAL))

# cena 10: fecho -> pergunta -> convite; o início é calculado para o convite terminar 0,15 s antes da vinheta
chain = SP['s10h'] + SP['s10q'] + SP['s10c'] + 2 * (.6 + GAP)
s10_at = round(OT - .15 - chain, 3)
if s10_at < cursor + LEAD:
    raise ValueError(f'Cena 10 sem espaço: início {s10_at} < {cursor + LEAD}')
hook = place('s10h', s10_at, 's10')
q_at = hook['t1'] + GAP
cq = place('s10q', q_at, 's10', 'question')
inv_at = cq['t1'] + GAP
cc = place('s10c', inv_at, 's10')
if cc['speech_end'] > OT + .25 or cc['t1'] > OT + .5:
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
    centro=wt('s01', 'centro'), oraculo1=wt('s01', 'oraculo'), torre=wt('s01', 'torre'),
    desceu=wt('s02', 'desc'), cameras=wt('s02', 'camer'), lasers=wt('s02', 'laser'), portas=wt('s02', 'porta'),
    monitores=wt('s03', 'monitor'), registrado=wt('s03', 'registr'), maleta=wt('s03', 'malet'), caminhao=wt('s03', 'caminh'), trem=wt('s03', 'trem'), emboscada=wt('s03', 'embosc'),
    gravacao=wt('s04a', 'gravac'), observador=wt('s04a', 'observ'),
    ele=wt('s04b', 'ele'), amigo=wt('s04b', 'amigo'), traiu=wt('s04b', 'trai'), observava=wt('s04b', 'observ'), inicio=wt('s04b', 'inici'),
    oraculo5=wt('s05', 'oraculo'), futuro5=wt('s05', 'futuro'), criava=wt('s05', 'criava'), induzir=wt('s05', 'induz'), beto5=wt('s05', 'beto'), teste=wt('s05', 'teste'),
    fotografia=wt('s06', 'fotograf'), profecia=wt('s06', 'profec'), simulacao=wt('s06', 'simul'), acreditar=wt('s06', 'acredit'), destino=wt('s06', 'destin'),
    alarme=wt('s07', 'alarm'), sistema7=wt('s07', 'sistem'), descobriu=wt('s07', 'descob'), verdade=wt('s07', 'verdad'),
    nucleo=wt('s08', 'nucle'), sistema8=wt('s08', 'sistem'), aposta=wt('s08', 'apost'), desistir=wt('s08', 'desist'),
    aperta=wt('s09', 'apert'), botao=wt('s09', 'botao'), oraculo9=wt('s09', 'oraculo'), apaga=wt('s09', 'apag'), previsao=wt('s09', 'previs'), invalida=wt('s09', 'inval'),
    futuro10=wt('s10h', 'futuro'), escrito=wt('s10h', 'escrit'), alguem=wt('s10h', 'alguem'), inevitavel=wt('s10h', 'inevit'),
    fim_pergunta=round(cq['speech_end'], 3))
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', str(int(TOTAL)), '--voice-end', str(cc['speech_end'])]).stdout)
outro = {'enabled': True, 'duration': 3, 't0': OT, 'question': BY['s10q']['text']}
write('timeline.json', dict(duration=TOTAL, fps=30, scenes=scenes, cues=cues, outro=outro,
                            tempo={'bpm': BPM, 'beat': BEAT, 'subdivision': Q}, sync=sync, outro_plan=plan,
                            narr_end=NARR_END))
write('outro.json', {'question': {'text': BY['s10q']['text'], 'lead': round(OT - cq['t0'], 3), 'highlight': 'last'},
                     'voiceEnd': cc['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print(f'Timeline real: 10 cenas, {TOTAL:g} s; cenas 1-9 até', NARR_END, '; voz termina', cc['speech_end'], '; vinheta', OT, '-', TOTAL, '; cenas', [(s['id'], s['t0'], s['t1']) for s in scenes])
print('sync', sync)
