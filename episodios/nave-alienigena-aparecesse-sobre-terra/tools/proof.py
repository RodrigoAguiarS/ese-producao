"""Provas reais: quadros do código, folha por cena, comparação e tiras críticas de 0,2 s."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.5, (end - s['t0']) * .28), 3), round(s['t0'] + (end - s['t0']) * .78, 3)]
B = {s['id']: s['t0'] for s in T['scenes']}
cue = {c['id']: c for c in T['cues']}
keys = [round(cue['S09C']['t0'] + 2.05, 3), round(B['s02'] + 7.2, 3), round(B['s05'] + 6.5, 3)]
span = lambda a, n: [round(a + i * .2, 3) for i in range(n)]
g0 = T['tempo']['sting_start']
critical = {'sting': span(g0, 9), 'wipe-1-2': span(B['s02'] - .4, 8), 'stamp-alerta': span(B['s04'] + .9, 8),
            'mapa-documentos': span(B['s04'] + 2.6, 22), 'primos': span(cue['S07B']['t0'] - .3, 22),
            'limiar': span(cue['S09C']['t0'] + .2, 20), 'aviso': span(cue['S09D']['t0'] + .6, 10), 'rundown-marcada': span(B['s10'] + .2, 16)}
times = sorted(set(samples + keys + [0, 99.0, 101.95] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 20)
f = lambda t: P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None):
    imgs = [Image.open(x).convert('RGB') for x in files]
    h = round(1920 * w / 1080) + 32
    cv = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), '#121417')
    d = ImageDraw.Draw(cv)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 32))
        x, y = i % cols * w, i // cols * h
        cv.paste(im, (x, y))
        d.text((x + 6, y + h - 26), labels[i] if labels else str(i + 1), font=font, fill='#F4F1E8')
    cv.save(P / out, quality=92)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 5, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, [f'{t:.1f}s' for t in keys])
refs = [P / 'contact-sheet.jpg', LIB / 'styles/news-package/poster.jpg', Path(M['previous_episodes'][0]['path']) / 'contact-sheet.jpg', Path(M['previous_episodes'][1]['path']) / 'contact-sheet.jpg']
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual', 'Demo news-package', M['previous_episodes'][0]['slug'], M['previous_episodes'][1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(round(t, 3)) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
inputs = ['timeline.json', 'outro.json', 'assets/map.json', 'src/main.js', 'src/film.js', 'index.html']
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'critical_strips': critical, 'source_hashes': {x: sha(P / x) for x in inputs}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'style frames;', len(critical), 'tiras críticas.')
