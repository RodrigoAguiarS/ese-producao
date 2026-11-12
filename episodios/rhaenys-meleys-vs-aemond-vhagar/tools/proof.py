"""Provas reais do código: 3 quadros-estilo (plano-assinatura incluído), 2 quadros por cena, comparação com o demo e
os dois episódios anteriores, e tiras de 0,2 s (ou 0,1 s) dos trechos críticos de fogo, fumaça, impactos e transições."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.3, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [15.0, 64.0, 83.5]   # grua vertical (assinatura 1), espiral (assinatura 2), harmony da mordida
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'mergulho-fogo': span(34.4, 16), 'colisao-impacto': span(41.2, 14, .1), 'golpe-asa': span(45.2, 10, .1), 'rasgo-asa': span(54.6, 10, .1),
            'espiral': span(60.2, 24, .3), 'separacao': span(68.2, 10, .1), 'fumaca-calmaria': span(70.2, 16, .3), 'corte-fita': span(79.6, 8, .1),
            'mordida': span(81.2, 12, .1), 'olho-apaga': span(87.6, 12, .1), 'queda': span(90.2, 16, .3), 'final-vinheta': span(101.4, 12, .3)}
times = sorted(set(samples + keys + [x for v in critical.values() for x in v]))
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
    (P / out).parent.mkdir(parents=True, exist_ok=True)
    cv.save(P / out, quality=92)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 5, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['assinatura 1 · 15,0 s', 'assinatura 2 · 64,0 s', 'harmony · 83,5 s'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/cel-anime-80s/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual', 'Demo cel-anime-80s (poster)', prev[0]['slug'], prev[1]['slug']])
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
inputs = ['timeline.json', 'outro.json', 'index.html'] + [f'src/{x}' for x in ['main.js', 'film.js', 'dragon.js', 'toon.js', 'world.js', 'portrait.js', 'm3.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in inputs}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas.')
