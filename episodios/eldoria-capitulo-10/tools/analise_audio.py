"""Análise de apoio à revisão sonora do Cap. 10 (medição, não audição): espectrograma dos cinco arquivos, níveis por fala, silêncios reais,
faixa 300–600 Hz depois da pergunta e ASR de cada fala recortada da mix. Gera validation/espectrograma-stems.png, validation/mix-cue-asr.json e valida-audio.json."""
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw
from scipy.signal import spectrogram, butter, sosfilt
from faster_whisper import WhisperModel

from common import *

T = read("timeline.json"); SIL = [(e["t"], e["t"] + e["d"]) for e in read("events.json")["ev"] if e["type"] == "silence"]
names = ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']
A = {n: sf.read(P / f'audio/{n}.wav')[0] for n in names}
panels = []
for n in names:
    x = A[n].mean(1); f, t, S = spectrogram(x, SR, nperseg=2048, noverlap=1536); S = 10 * np.log10(S + 1e-12)[f <= 8000]
    im = Image.fromarray(np.clip((S[::-1] + 110) / 70 * 255, 0, 255).astype(np.uint8)).resize((1400, 150), Image.BILINEAR).convert('RGB')
    ImageDraw.Draw(im).text((4, 2), n, fill=(255, 255, 0)); panels.append(im)
cv = Image.new('RGB', (1400, 150 * 5)); [cv.paste(p, (0, 150 * k)) for k, p in enumerate(panels)]; cv.save(P / 'validation/espectrograma-stems.png')
db = lambda s: 20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-12)
res = {'silences': [], 'cues': [], 'band_300_600_after_question': None}
for a, b in SIL:
    res['silences'].append({'t': [a, b], 'peak': {n: float(np.abs(A[n][round((a + .02) * SR):round((b - .02) * SR)]).max()) for n in names}})
q = T['cues'][-1]; sos = butter(4, [300 / (SR / 2), 600 / (SR / 2)], 'band', output='sos')
seg = sosfilt(sos, (A['musica'] + A['efeitos']).mean(1))[round((q['speech_end'] + .2) * SR):round(T['outro']['t0'] * SR)]
res['band_300_600_after_question'] = float(db(seg)) if len(seg) else None
for c in T['cues']:
    i, j = round(c['t0'] * SR), round(c['speech_end'] * SR); v = db(A['narracao'][i:j])
    res['cues'].append({'id': c['id'], **{k: round(float(db(A[k][i:j]) - v), 1) for k in ('musica', 'efeitos', 'ambiencia')}})
model = WhisperModel('small', device='cpu', compute_type='int8')
mix = A['mix'].mean(1); out = []
for c in T['cues']:
    i, j = round((c['t0'] - .15) * SR), round((c['speech_end'] + .15) * SR)
    seg = mix[max(0, i):j].astype(np.float32)
    segs, _ = model.transcribe(np.interp(np.linspace(0, len(seg), int(len(seg) * 16000 / SR)), np.arange(len(seg)), seg).astype(np.float32), language='pt', beam_size=5, initial_prompt=M['params']['asr_prompt'])
    out.append({'id': c['id'], 'expected': c['text'], 'heard': ' '.join(s.text.strip() for s in segs)})
write('validation/mix-cue-asr.json', out); write('validation/analise-audio.json', res)
print(json.dumps(res['silences']), res['band_300_600_after_question'])
for o in out: print(o['id'], '|', o['expected'], '|', o['heard'])
