from common import *
from PIL import Image, ImageOps, ImageDraw, ImageFont
T = read('timeline.json'); samples = []
for s in T['scenes']:
    end = min(s['t1'], 87); samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .28), 3), round(s['t0'] + (end - s['t0']) * .76, 3)]
B = {s['id']: s['t0'] for s in T['scenes']}
keys = [round(B['s04'] + 2.5, 3), round(B['s02'] + 9.0, 3), round(B['s08'] + 7.2, 3)]
span = lambda start, n: [round(start + i * .2, 3) for i in range(n)]
critical = {'titulo-derrete': span(B['s01'] + 3, 24), 'tanque-sobe': span(B['s02'] + 4.4, 24), 'costa-inunda': span(B['s03'] + 5, 26),
            'mapa-troca': span(B['s04'] + 4.5, 24), 'rotas': span(B['s05'] + .6, 24), 'albedo-corrente': span(B['s06'] + 5.4, 24),
            'banquisa': span(B['s07'] + .4, 20), 'delta': span(B['s07'] + 6, 24), 'globo': span(B['s08'] + 3.6, 26),
            'transicao-3-4': span(B['s04'] - .5, 8)}
times = sorted(set(samples + keys + [0, 87, 89.95] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 20)
f = lambda t: P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None):
    imgs = [Image.open(x).convert('RGB') for x in files]; h = round(1920 * w / 1080) + 32
    cv = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), '#EEF1EC'); d = ImageDraw.Draw(cv)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 32)); x = i % cols * w; y = i // cols * h; cv.paste(im, (x, y))
        d.text((x + 6, y + h - 26), labels[i] if labels else str(i + 1), font=font, fill='#1D2A3A')
    cv.save(P / out, quality=92)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 4, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, [f'{t:.1f}s' for t in keys])
refs = [P / 'contact-sheet.jpg', LIB / 'styles/iso-infographic/poster.jpg', Path(M['previous_episodes'][0]['path']) / 'contact-sheet.jpg', Path(M['previous_episodes'][1]['path']) / 'contact-sheet.jpg']
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual', 'Demo iso (gramática)', M['previous_episodes'][0]['slug'], M['previous_episodes'][1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(round(t, 3)) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
inputs = ['timeline.json', 'outro.json', 'assets/map.json', 'src/main.js', 'src/film.js', 'src/engine.js', 'index.html']
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'critical_strips': critical, 'source_hashes': {x: sha(P / x) for x in inputs}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros, 3 style frames, comparação e', len(critical), 'tiras de 0,2 s.')
