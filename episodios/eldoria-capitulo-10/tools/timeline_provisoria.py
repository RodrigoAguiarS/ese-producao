"""Timeline provisória do storyboard (antes das tomadas): mesmas âncoras de tools/plano.py, fim da fala estimado por ~16,5 caracteres/s
(narrador) e 15 (personagens)."""
from common import *
from plano import *

RATE = {'narrador': 16.5}
L = read('lines.json'); cues = []
for l in L:
    k = l['id']; t0 = ANCHOR[k]; sn = scene_of(t0); end = t0 + max(.55, len(l['text']) / RATE.get(speaker(k), 15)) + .2
    cues.append({'id': k, 'scene': f's{sn:02}', 't0': t0, 'speech_end': round(end, 3), 't1': round(min(max(end + .6, t0 + 1.9), BOUNDS[sn] - .05), 3), 'text': l['text'],
                 'speaker': speaker(k), 'offscreen': k in OFFSCREEN, 'display': 'question' if k == QUESTION else 'subtitle'})
cues.sort(key=lambda c: c['t0'])
for c, nx in zip(cues, cues[1:]):
    c['t1'] = round(min(c['t1'], nx['t0'] - .05), 3)
    if c['speech_end'] > nx['t0'] - .1:
        print('AVISO sobreposição estimada:', c['id'], c['speech_end'], nx['id'], nx['t0'])
    if c['speech_end'] > BOUNDS[scene_of(c['t0'])] - .2:
        print('AVISO fala passa do corte:', c['id'], c['speech_end'])
q = cues[-1]; q['t1'] = round(min(q['speech_end'] + .6, O_T0 + .3), 3)
scenes = [{'id': f's{i + 1:02}', 'title': TITLES[i], 't0': float(BOUNDS[i]), 't1': float(BOUNDS[i + 1])} for i in range(NS)]
write('storyboard/timeline-provisoria.json', {'duration': T_TOTAL, 'fps': FPS, 'scenes': scenes, 'cues': cues, 'outro': {'enabled': True, 'duration': 3, 't0': O_T0, 'question': q['text']}})
write('storyboard/outro-provisorio.json', {'question': {'text': q['text'], 'lead': round(O_T0 - q['t0'] + .05, 3), 'highlight': 'last'}, 'voiceEnd': q['speech_end']})
print('timeline provisória:', len(cues), 'falas')
for f in read('falas-texto.json'):
    for c in cues:
        if not (f['t1'] <= c['t0'] - .05 or f['t0'] >= c['t1'] + .05):
            print('AVISO fala de texto cruza legenda:', f['id'], c['id'])
