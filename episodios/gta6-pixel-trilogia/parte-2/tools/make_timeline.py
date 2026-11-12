"""Monta tomadas e timeline real da Parte 2: oito cenas contíguas na grade de 16-avos de 100 bpm, cues com speech_end medido,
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
titles = ['Quase meia-noite', 'Fliperama Cometa', 'Rádio Coral', 'A cidade olha', 'Maré Alta', 'Chuva nos dois lados', 'Jacarandá', 'Antes do amanhecer']
LEAD = .35                 # a fala começa 0,35 s depois do início da cena
TAIL = .78                 # cauda para a legenda (fala + 0,6 s) mais margem de 0,2 s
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


def onoff(line):
    x, sr = sf.read(P / 'audio/voice' / f'{line["id"]}.wav', always_2d=True)
    if sr != SR:
        x = resample_poly(x, SR, sr)
    mono = x.mean(1)
    rms = np.array([np.sqrt(np.mean(mono[k:k + 480] ** 2) + 1e-15) for k in range(0, len(mono), 480)])
    hit = np.where(rms > 10 ** (-48 / 20))[0]
    return hit[0] * .01, min(len(x) / SR, (hit[-1] + 1) * .01)


# cena 8: voz de Marina (rádio) -> gancho -> pergunta -> convite; o início é calculado para o convite terminar em 60,85 s
spans = [off - on for on, off in (onoff(L[i]) for i in (7, 8, 9, 10))]
chain = sum(spans) + 3 * (.6 + .02)
s8_at = round(60.85 - chain, 3)
if s8_at < cursor + LEAD:
    raise ValueError(f'Cena 8 sem espaço: início {s8_at} < {cursor + LEAD}')
marina = place(L[7], s8_at, 's08')
h_at = marina['t1'] + .02
hook = place(L[8], h_at, 's08')
q_at = hook['t1'] + .02
cq = place(L[9], q_at, 's08', 'question')
inv_at = cq['t1'] + .02
cc = place(L[10], inv_at, 's08')
# o convite não pode invadir a assinatura sonora da vinheta (t0 + 0,25 s) nem a pergunta
if cc['speech_end'] > 61.25 or cc['t1'] > 61.5:
    raise ValueError(f'Convite invade a assinatura: speech_end={cc["speech_end"]}, t1={cc["t1"]}')
cq['t1'] = round(min(cq['t1'], inv_at - .02), 6)
hook['t1'] = round(min(hook['t1'], q_at - .02), 6)
marina['t1'] = round(min(marina['t1'], h_at - .02), 6)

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
    quase=wt('s01', 'quase'), farol=wt('s01', 'farol'), pergunta=wt('s01', 'pergunta'), criou=wt('s01', 'criou'),
    fliperama=wt('s02', 'fliperama'), maquina=wt('s02', 'maquina'), roda=wt('s02', 'roda'), dentro=wt('s02', 'dentro'), porto2=wt('s02', 'porto', 1),
    morro=wt('s03', 'morro'), radio=wt('s03', 'radio'), noticias=wt('s03', 'noticias'), hora=wt('s03', 'hora'), prever=wt('s03', 'prev'),
    investiga=wt('s04', 'investiga'), cidade=wt('s04', 'cidade'), atencao=wt('s04', 'atencao'), transito=wt('s04', 'transito'), persegue=wt('s04', 'persegui'),
    porto=wt('s05', 'porto'), galpao=wt('s05', 'galpao'), fitas=wt('s05', 'fitas'), cracha=wt('s05', 'cracha'), marina=wt('s05', 'marina'), estudio=wt('s05', 'estudio'),
    quarto=wt('s06', 'quarto'), chover=wt('s06', 'chover'), jogo6=wt('s06', 'jogo'), segundo=wt('s06', 'segundo'),
    casa=wt('s07', 'casa'), fita=wt('s07', 'fita'), cidade7=wt('s07', 'cidade'), esperar=wt('s07', 'esperar'),
    termine=wt('s08m', 'termine'), amanhecer=wt('s08m', 'amanhecer'),
    voz=wt('s08h', 'voz'), parte=wt('s08h', 'parte'), decide=wt('s08h', 'decide'),
    ouviria=wt('s08q', 'ouviria'), jogo8=wt('s08q', 'jogo'),
    fim_pergunta=round(cq['speech_end'], 3))
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '64', '--voice-end', str(cc['speech_end'])]).stdout)
outro = {'enabled': True, 'duration': 3, 't0': 61, 'question': L[9]['text']}
write('timeline.json', dict(duration=TOTAL, fps=30, scenes=scenes, cues=cues, outro=outro,
                            tempo={'bpm': BPM, 'beat': BEAT, 'subdivision': Q}, sync=sync, outro_plan=plan,
                            narr_end=NARR_END))
write('outro.json', {'question': {'text': L[9]['text'], 'lead': round(61 - cq['t0'], 3), 'highlight': 'last'},
                     'voiceEnd': cc['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print('Timeline real: 8 cenas, 64 s; cenas 1–7 até', NARR_END, '; voz termina', cc['speech_end'], '; vinheta 61–64 s; sync', sync)
