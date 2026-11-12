"""Monta as tomadas e a timeline real: oito cenas contíguas na grade de 96 bpm, cues com speech_end medido, pontos de sincronia por palavra
(ASR por tomada) e plano da vinheta. Nenhuma fala é acelerada: os comprimentos de cena saem da fala medida."""
import math, json, unicodedata
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from common import *

SR = 48000
TOTAL = 64.0
BPM = 96
BEAT = 60 / BPM            # 0,625 s
Q = BEAT / 4               # semicolcheia: 0,15625 s
D = read('audio/voice/dur.json')
L = {l['id']: l for l in read('lines.json')}
WORDS = read('audio/voice/words-pt.json')
LEAD = .4375               # a primeira fala de cada cena começa 0,4375 s depois do corte
GAP = .7                   # entre duas falas da mesma cena: a legenda anterior (speech_end + 0,65) sai antes da seguinte
TAIL = .7                  # a legenda da última fala sai antes do corte
# (id, título, falas, comprimento mínimo da cena em s: necessidades visuais e quase-silêncios)
SC = [('s01', 'O mito', ['s01a', 's01b'], 7.8), ('s02', 'Mesma gravidade', ['s02a', 's02b'], 9.9), ('s03', 'Passagem distante', ['s03'], 6.72),
      ('s04', 'Passagem intermediária', ['s04'], 5.9), ('s05', 'Céu e equilíbrio', ['s05'], 6.2), ('s06', 'Marés e escala', ['s06a', 's06b'], 9.7),
      ('s07', 'O invisível', ['s07'], 6.87)]

lens, q = [], []
for sid, title, ids, mn in SC:
    need = LEAD + sum(D[i] for i in ids) + GAP * (len(ids) - 1) + TAIL
    n = math.ceil(max(need, mn) / Q - 1e-9)
    q.append(n)
    lens.append(n * Q)
NARR_END = sum(lens)
if NARR_END > 53.8:
    raise ValueError(f'Cenas 1–7 somam {NARR_END:.3f} s (> 53,8 s): encurtar o texto, nunca acelerar a voz.')

voice = np.zeros((int(TOTAL * SR), 2), np.float64)
cues, scenes, starts = [], [], {}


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
    cue = dict(id=line['id'], scene=scene, t0=round(at, 6), speech_end=round(end, 6), t1=round(max(end + .65, at + 1.8), 6),
               text=line['text'], display=display, take_duration=len(x) / SR, source_onset=onset, voice_start=round(at - onset, 6))
    cues.append(cue)
    starts[line['id']] = at - onset
    return cue


cursor = 0.0
for k, (sid, title, ids, mn) in enumerate(SC):
    scenes.append(dict(id=sid, title=title, t0=round(cursor, 6), t1=round(cursor + lens[k], 6)))
    at = cursor + LEAD
    for j, i in enumerate(ids):
        c = place(L[i], at, sid)
        at = c['speech_end'] + GAP
    if cues[-1]['t1'] > cursor + lens[k] - .04:
        raise ValueError(f'Legenda sem cauda segura na cena {sid}: t1 {cues[-1]["t1"]} > fim {cursor + lens[k]}')
    cursor += lens[k]
scenes.append(dict(id='s08', title='Pergunta e vinheta', t0=round(cursor, 6), t1=TOTAL))
question_at = cursor + .35
cq = place(L['s08q'], question_at, 's08', 'question')
invite_at = cq['speech_end'] + .25
cc = place(L['s08c'], invite_at, 's08')
cq['t1'] = round(cc['t0'] - .002, 6)      # a pergunta é exibida pela vinheta; o cue só não pode sobrepor o convite no SRT
if cc['speech_end'] > 61.25 or cc['t1'] > 61.5:
    raise ValueError(f'Convite invade a assinatura: speech_end {cc["speech_end"]}')


def word_time(line_id, prefix):
    """Instante absoluto (no filme) do início da palavra que começa por `prefix` (sem acentos), medido pelo ASR por tomada."""
    for w in WORDS[line_id]:
        s = ''.join(ch for ch in unicodedata.normalize('NFD', w['word'].lower()) if ch.isalpha() and ord(ch) < 128)
        if s.startswith(prefix):
            return round(starts[line_id] + w['start'], 3)
    raise ValueError(f'Palavra {prefix} não encontrada em {line_id}')


def word_end(line_id, prefix):
    for w in WORDS[line_id]:
        s = ''.join(ch for ch in unicodedata.normalize('NFD', w['word'].lower()) if ch.isalpha() and ord(ch) < 128)
        if s.startswith(prefix):
            return round(starts[line_id] + w['end'], 3)
    raise ValueError(f'Palavra {prefix} não encontrada em {line_id}')


sync = dict(
    buraco=word_time('s01a', 'buraco'), aspirador=word_time('s01b', 'aspirador'), aspirador_fim=word_end('s01b', 'aspirador'),
    longe=word_time('s02a', 'longe'), mesma=word_time('s02a', 'mesma'),
    massa=word_time('s02b', 'massa'), velocidade=word_time('s02b', 'velocidade'), trajetoria=word_time('s02b', 'trajet'), distancia=word_time('s02b', 'dist'),
    sutil=word_time('s03', 'sutil'), orbitas=word_time('s03', 'orbitas'), invisivel=word_time('s03', 'invisivel'),
    cometas=word_time('s04', 'cometas'), terra=word_time('s04', 'terra'),
    ceu=word_time('s05', 'ceu'), equilibrio=word_time('s05', 'equilibrio'),
    mare=word_time('s06a', 'mare'), devastadoras=word_time('s06a', 'devastadoras'), sol=word_time('s06b', 'sol'), engolido=word_time('s06b', 'engolido'), planetas=word_time('s06b', 'planetas'),
    isolado=word_time('s07', 'isolado'), invisivel7=word_time('s07', 'quase'), efeitos=word_time('s07', 'efeitos'), velo=word_time('s07', 've'),
    fim_pergunta=round(cq['speech_end'], 3))
plan = json.loads(run([ENV['node'], LIB / 'core/branding/ese-outro/tools/plan.mjs', '--total', '64', '--voice-end', str(cc['speech_end'])]).stdout)
outro = {'enabled': True, 'duration': 3, 't0': 61, 'question': L['s08q']['text']}
write('timeline.json', dict(duration=TOTAL, fps=30, scenes=scenes, cues=cues, outro=outro, tempo={'bpm': BPM, 'beat': BEAT, 'subdivision': Q}, sync=sync, outro_plan=plan))
write('outro.json', {'question': {'text': L['s08q']['text'], 'lead': round(61 - question_at, 3), 'highlight': 'last'}, 'voiceEnd': cc['speech_end']})
sf.write(P / 'audio/narracao-raw.wav', voice, SR, subtype='PCM_24')
print('Timeline real: 8 cenas, 64 s; cenas 1–7 até', round(NARR_END, 4), '; pergunta', round(question_at, 3), '; voz termina', cc['speech_end'], '; vinheta 61–64 s')
print('cenas:', [(s['id'], s['t0'], s['t1']) for s in scenes])
