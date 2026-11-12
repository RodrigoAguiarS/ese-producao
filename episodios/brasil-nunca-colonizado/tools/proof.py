"""Provas reais do código: 3 quadros-estilo, 2 quadros por cena, comparação com demo e anteriores, tiras de 0,2 s."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
B = {s['id']: s['t0'] for s in T['scenes']}
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.4, (end - s['t0']) * .26), 3), round(s['t0'] + (end - s['t0']) * .76, 3)]
keys = [round(B['s08'] + 7.0, 3), round(B['s06'] + 8.5, 3), round(B['s09'] + 3.0, 3)]
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'luzes-apagam': span(.4, 16), 'grade-2b': span(B['s02'] + 3.3, 14), 'freio': span(T['brake'][0] - .4, 12),
            'grade-7b': span(B['s07'] + 3.8, 22), 'flicker-noite': span(B['s08'] + 5.0, 10, .1),
            'flashback-parada': span(B['s08'] + 8.0, 22, .1), 'contraponto': span(B['s09'] + 4.8, 10), 'par-real': span(B['s10'] + .2, 10, .1)}
times = sorted(set(samples + keys + [0, 100.0, 104.9] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 20)
f = lambda t: P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None):
    imgs = [Image.open(x).convert('RGB') for x in files]
    h = round(1920 * w / 1080) + 32
    cv = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), '#101214')
    d = ImageDraw.Draw(cv)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 32))
        x, y = i % cols * w, i // cols * h
        cv.paste(im, (x, y))
        d.text((x + 6, y + h - 26), labels[i] if labels else str(i + 1), font=font, fill='#EDE8DF')
    cv.save(P / out, quality=92)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 5, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, [f'{t:.1f}s' for t in keys])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/city-symphony/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual', 'Demo city-symphony', prev[0]['slug'], prev[1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
inputs = ['timeline.json', 'outro.json', 'assets/map.json', 'assets/sites.json', 'src/main.js', 'src/film.js', 'index.html']
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in inputs}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'style frames;', len(critical), 'tiras críticas.')
