"""Provas reais do código: 3 quadros-estilo, 2 quadros por cena, comparação com o demo e os dois episódios anteriores,
tiras de 0,2 s dos trechos críticos (transições, speed drop, tinta, maré, rastros, vinheta)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
B = {s['id']: s['t0'] for s in T['scenes']}
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .28), 3), round(s['t0'] + (end - s['t0']) * .76, 3)]
keys = [12.0, 37.6, 88.6]   # cidade inteira com o Sol de 24 h (abertura do sistema) · elipses pintadas · pessoa na janela em tempo real
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {
    'abertura-speedup': span(1.8, 16),
    'transicao-s1-s2': span(B['s02'] - .6, 8), 'transicao-s2-s3': span(B['s03'] - .6, 8),
    'rack-deserto-orla': span(B['s03'] + 5.8, 12),
    'tinta-e-subida': span(B['s04'] + .4, 40, .2),
    'nuvens-sombra': span(B['s05'] + 1, 16, .3),
    'mare-por-do-sol': span(B['s06'] + 1, 20, .4),
    'rastros-noite': span(B['s07'] + .2, 16),
    'tape-stop-mergulho-drop': span(B['s09'] - .4, 30),
    'janela-gesto': span(B['s09'] + 6.0, 20),
    'aurora-pergunta-vinheta': span(T['outro']['t0'] - 1.2, 22),
}
times = sorted(set(samples + keys + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
font = ImageFont.truetype(str(P / 'assets/fonts/BarlowCondensed-SemiBold.ttf'), 22)
f = lambda t: P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None):
    imgs = [Image.open(x).convert('RGB') for x in files]
    h = round(1920 * w / 1080) + 36
    cv = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), '#101216')
    d = ImageDraw.Draw(cv)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 32))
        x, y = i % cols * w, i // cols * h
        cv.paste(im, (x, y + 32))
        d.text((x + 6, y + 4), labels[i] if labels else str(i + 1), font=font, fill='#F2EEE4')
    cv.save(P / out, quality=92)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 5, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['sistema · Sol de 24 h', 'elipses pintadas', 'assinatura · tempo real'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/tilt-shift/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual', 'Demo tilt-shift (poster)', prev[0]['slug'], prev[1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
inputs = ['timeline.json', 'outro.json', 'index.html', 'src/main.js', 'src/world.js', 'src/sky.js', 'src/post.js', 'src/hud.js']
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in inputs}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'style frames;', len(critical), 'tiras críticas.')
