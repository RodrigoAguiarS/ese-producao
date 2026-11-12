"""Inspeção objetiva dos stems (não é audição): espectrograma por stem, RMS por cena e por janela de fala,
picos de eventos e silêncio. Gera validation/espectrograma-stems.png e validation/audio-inspecao.json."""
import numpy as np
import soundfile as sf
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import stft

from common import *

T = read('timeline.json')
names = ['narracao', 'musica', 'efeitos', 'ambiencia', 'mix']
X = {n: sf.read(P / f'audio/{n}.wav', always_2d=True)[0].mean(1) for n in names}
db = lambda x: round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12), 1)
out = {'por_cena': {}, 'fala_vs_trilha': []}
for s in T['scenes']:
    a, b = round(s['t0'] * SR), round(s['t1'] * SR)
    out['por_cena'][s['id']] = {n: db(X[n][a:b]) for n in names}
for c in T['cues']:
    a, b = round(c['speech_start'] * SR), round(c['speech_end'] * SR)
    v = db(X['narracao'][a:b]); out['fala_vs_trilha'].append({'id': c['id'], 'voz': v, **{n: round(db(X[n][a:b]) - v, 1) for n in ['musica', 'efeitos', 'ambiencia']}})
for a_, b_ in read('validation/sound-metrics.json')['silencios'].values():
    out[f'silencio_{a_}_{b_}'] = float(np.abs(X['mix'][round(a_ * SR):round(b_ * SR)]).max())
# depois da pergunta: energia na faixa da voz (300–3000 Hz) da música
q = max(c['speech_end'] for c in T['cues']); a = round(q * SR)
f, t, Z = stft(X['musica'][a:], SR, nperseg=4096)
band = (f > 300) & (f < 3000)
out['musica_pos_pergunta_faixa_voz_vs_total_db'] = round(10 * np.log10((np.abs(Z[band]) ** 2).sum() / max((np.abs(Z) ** 2).sum(), 1e-20)), 1)
write('validation/audio-inspecao.json', out)
# espectrograma
W, H = 2200, 5 * 220 + 40
img = Image.new('RGB', (W, H), '#0d0f14'); d = ImageDraw.Draw(img)
font = ImageFont.truetype(str(P / 'assets/fonts/Inter.ttf'), 22)
for i, n in enumerate(names):
    f, t, Z = stft(X[n], SR, nperseg=2048, noverlap=1024)
    S = 20 * np.log10(np.abs(Z) + 1e-9); S = S[f < 12000][::-1]
    S = np.clip((S + 100) / 80, 0, 1)
    im = Image.fromarray((np.stack([S ** 1.2 * 255, S ** .8 * 200, (1 - S) * S * 400], -1)).clip(0, 255).astype(np.uint8)).resize((W - 120, 200))
    img.paste(im, (110, 30 + i * 220)); d.text((8, 110 + i * 220), n, font=font, fill='#e8e8e8')
for s in T['scenes']:
    x = 110 + s['t0'] / T['duration'] * (W - 120); d.line([(x, 20), (x, H)], fill='#ffffff55' if False else '#556070'); d.text((x + 3, 4), s['id'], font=font, fill='#aab')
img.save(P / 'validation/espectrograma-stems.png')
print(json.dumps(out['por_cena'], ensure_ascii=False)); print('pós-pergunta faixa voz:', out['musica_pos_pergunta_faixa_voz_vs_total_db'])
