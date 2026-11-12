"""Provas reais do código: 3 quadros-estilo, 2 quadros por cena, comparação com demo e anteriores, tiras de 0,2 s."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
B = {s['id']: s['t0'] for s in T['scenes']}
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .28), 3), round(s['t0'] + (end - s['t0']) * .76, 3)]
keys = [0.4, 36.6, 72.3]   # parte primeiro (abertura), sombra de uma lua sobre a outra (assinatura), trava da ressonância
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'abertura-lock-scan': span(0, 24), 'explode-oceano': span(B['s02'] + 4.8, 14), 'transicao-s2-s3': span(16.2, 8),
            'totalidade-silencio-iris': span(33.6, 18, .1), 'sombra-assinatura': span(35.0, 12), 'luar-roedor': span(44.0, 12),
            'conjuncao': span(B['s06'] + 1.0, 16), 'explode-faixas': span(B['s07'] + .6, 10), 'silencio-trava-glitch': span(70.8, 14, .1),
            'colisao-ejecao': span(81.6, 18), 'power-down-vinheta': span(91.2, 30)}
times = sorted(set(samples + keys + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
font = ImageFont.truetype(str(P / 'assets/fonts/Rajdhani-SemiBold.ttf'), 20)
f = lambda t: P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None):
    imgs = [Image.open(x).convert('RGB') for x in files]
    h = round(1920 * w / 1080) + 36
    cv = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), '#0b0910')
    d = ImageDraw.Draw(cv)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 32))
        x, y = i % cols * w, i // cols * h
        cv.paste(im, (x, y + 32))
        d.text((x + 6, y + 4), labels[i] if labels else str(i + 1), font=font, fill='#E9E4FF')
    cv.save(P / out, quality=92)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 5, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['abertura · LUA II travada', 'assinatura · sombra', 'ressonância 3:1'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/hologram-hud/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual', 'Demo hologram-hud (poster)', prev[0]['slug'], prev[1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
inputs = ['timeline.json', 'outro.json', 'assets/coast.json', 'src/main.js', 'src/film.js', 'src/geo.js', 'src/engine/holo.js', 'src/engine/hud.js', 'index.html']
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in inputs}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'style frames;', len(critical), 'tiras críticas.')
