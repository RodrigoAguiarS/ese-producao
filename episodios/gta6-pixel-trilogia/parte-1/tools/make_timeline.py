"""Monta tomadas e timeline real da Parte 1: oito cenas contíguas na grade de 16-avos de 100 bpm, cues com speech_end medido,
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
titles = ['O cartucho', 'Assoprar', 'Porto Coral', 'Sem limite', 'Missões', 'Hora igual', 'O farol', 'A pergunta']
LEAD = .35                 # a fala começa 0,35 s depois do início da cena
TAIL = .85                 # cauda para a legenda (fala + 0,6 s) mais margem de 0,2 s
narr = L[:7]
MAXLINES, MAXCHARS = 5, 24  # caixa de diálogo: 5 linhas de ~24 caracteres (conferido de novo na página)

q = [math.ceil((D[l['id']] + LEAD + TAIL) / Q) for l in narr]
lens = [x * Q for x in q]
NARR_END = round(sum(lens), 6)

voice = np.zeros((int(TOTAL * SR), 2), np.float64)
cues, scenes, starts, abs_words = [], [], {}, {}


def place(line, at, scene, display='subtitle'):
    x, sr = sf.read(P / 'audio/voice' / f'{line["id"]}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    mono = x.mean(1)
    win = 480
    rms = np.array([np.sqrt(np.mean(mono[k:k + win] ** 2) + 1e-15) for k in range(0, len(mono), win)])
    hit = np.where(rms > 10 ** (-48 / 20))[0]
    if not len(hit):
        raise ValueError('Tomada silenciosa: ' + line['id'])
    onset = hit[0] * .01
    offset = min(len(x) / SR, (hit[-1] + 1) * .01)
    start = round((at - onset) * SR)
    voice[start:start + len(x)] += x
    end = at + (offset - onset)
    voice_start = at - onset
    starts[line['id']] = voice_start
    cue = dict(id=line['id'], scene=scene, t0=round(at, 6), speech_end=round(end, 6), t1=round(max(end + .6, at + 1.8), 6),
               text=line['text'], display=display, take_duration=len(x) / SR, source_onset=onset, voice_start=round(voice_start, 6))
    cues.append(cue)
    return cue


cursor = 0.0
for i, ln in enumerate(narr):
    sid = f's{i + 1:02}'
    scenes.append(dict(id=sid, title=titles[i], t0=round(cursor, 6), t1=round(cursor + lens[i], 6)))
    c = place(ln, cursor + LEAD, sid)
    if c['t1'] > cursor + lens[i] - .15:
        raise ValueError(f'Legenda sem cauda segura na cena {sid}')
    cursor += lens[i]
scenes.append(dict(id='s08', title=titles[7], t0=round(cursor, 6), t1=TOTAL))
hook = place(L[7], cursor + LEAD, 's08')
q_at = hook['t1'] + .02
cq = place(L[8], q_at, 's08', 'question')
inv_at = cq['t1'] + .02
cc = place(L[9], inv_at, 's08')
# o convite não pode invadir a assinatura sonora da vinheta (t0 + 0,25 s) nem a pergunta
if cc['speech_end'] > 61.25 or cc['t1'] > 61.5:
    raise ValueError(f'Convite invade a assinatura: speech_end={cc["speech_end"]}, t1={cc["t1"]}')
# a pergunta (cue de leitura na vinheta) termina antes do convite; ajustes em SRT sem sobreposição
cq['t1'] = round(min(cq['t1'], inv_at - .02), 6)
hook['t1'] = round(min(hook['t1'], q_at - .02), 6)

# caixa de diálogo: confere se cada fala cabe em 5 linhas de 24 caracteres (quebra por palavras)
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


def wt(line_id, prefix, nth=0):
    hits = [round(starts[line_id] + w['start'], 3) for w in WORDS[line_id] if norm(w['word']).startswith(prefix)]
    if len(hits) <= nth:
        raise ValueError(f'Palavra {prefix} não encontrada em {line_id}')
    return hits[nth]


sync = dict(
    garoto=wt('s01', 'garoto'), cartucho1=wt('s01', 'cartucho'),
    etiqueta=wt('s02', 'etiqueta'), noite=wt('s02', 'noite'), sopra=wt('s02', 'ele'), liga=wt('s02', 'liga'),
    porto=wt('s03', 'porto'), inventada=wt('s03', 'inventada'), praias=wt('s03', 'pra'), carros=wt('s03', 'carros'), radio=wt('s03', 'radio'),
    cartuchos=wt('s04', 'cartuchos'), megabytes=wt('s04', 'megabytes'), cidade=wt('s04', 'cidade'), fim=wt('s04', 'fim'),
    dirige=wt('s05', 'dirige'), aceita=wt('s05', 'aceita'), transito=wt('s05', 'transito'),
    relogio=wt('s06', 'relogio'), quarto=wt('s06', 'quarto'), pescador=wt('s06', 'pescador'), tela=wt('s06', 'tela'),
    farol=wt('s07', 'farol'), salvar=wt('s07', 'salvar'), arquivo=wt('s07', 'arquivo'), nome=wt('s07', 'nome'), amanha=wt('s07', 'amanha'),
    segredo=wt('s08h', 'segredo'), parte=wt('s08h', 'parte'), procurar=wt('s08h', 'procurar'), entraria=wt('s08q', 'entraria'),
    fim_pergunta=round(cq['speech_end'], 3))
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '64', '--voice-end', str(cc['speech_end'])]).stdout)
outro = {'enabled': True, 'duration': 3, 't0': 61, 'question': L[8]['text']}
write('timeline.json', dict(duration=TOTAL, fps=30, scenes=scenes, cues=cues, outro=outro,
                            tempo={'bpm': BPM, 'beat': BEAT, 'subdivision': Q}, sync=sync, outro_plan=plan,
                            narr_end=NARR_END))
write('outro.json', {'question': {'text': L[8]['text'], 'lead': round(61 - cq['t0'], 3), 'highlight': 'last'},
                     'voiceEnd': cc['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print('Timeline real: 8 cenas, 64 s; cenas 1–7 até', NARR_END, '; voz termina', cc['speech_end'], '; vinheta 61–64 s; sync', sync)
