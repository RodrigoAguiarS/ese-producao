"""Provas reais do código: 3 quadros-estilo (o equívoco, o mesmo quadro reescrito, a régua sobre a Terra), 2 quadros por
cena, comparação com o pôster do demo e os dois episódios anteriores, tiras de 0,2 s dos trechos críticos (apagada,
painel, chicote, impacto, régua, transições, puxada final e vinheta)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
B = {s['id']: s['t0'] for s in T['scenes']}
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.8, (end - s['t0']) * .3), 3), round(s['t0'] + (end - s['t0']) * .8, 3)]
keys = [23.3, 31.2, 80.5]   # DESTRUIR · DESVIAR no mesmo lugar e mesma câmera · o giz laranja como régua sobre a Terra
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
wipe0 = T['cues'][[c['id'] for c in T['cues']].index('S03A')]['speech_end'] + .22
critical = {
    'abertura-escrita': span(.2, 12),
    'racha-e-fragmentos': span(18.0, 16, .3),
    'apagada-e-reescrita': span(wipe0 - .2, 24),
    'corte-para-a-conta': span(B['s05'] + .5, 8),
    'painel-desliza': span(B['s06'] - .2, 12),
    'impacto-dart': span(46.0, 10),
    'chicote-para-terra': span(B['s08'] - .1, 6, .1),
    'regua-laranja': span(72.0, 14),
    'marcas-da-meta': span(77.4, 10),
    'corte-ao-cubo': span(81.4, 8),
    'cascalho': span(92.2, 10),
    'puxada-pergunta-vinheta': span(111.6, 32),
}
times = sorted(set(samples + keys + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
font = ImageFont.truetype(str(P / 'assets/fonts/Inter.ttf'), 20)
f = lambda t: P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None):
    imgs = [Image.open(x).convert('RGB') for x in files]
    h = round(1920 * w / 1080) + 34
    cv = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), '#101216')
    d = ImageDraw.Draw(cv)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 30))
        x, y = i % cols * w, i // cols * h
        cv.paste(im, (x, y + 30))
        d.text((x + 6, y + 5), labels[i] if labels else str(i + 1), font=font, fill='#F2EEE4')
    cv.save(P / out, quality=92)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 6, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['o equívoco · DESTRUIR', 'mesmo lugar · DESVIAR', 'assinatura · régua laranja'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/chalkboard/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual', 'Demo chalkboard (pôster)', prev[0]['slug'], prev[1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
inputs = ['timeline.json', 'outro.json', 'index.html', 'src/app.js', 'src/film.js', 'src/chalk.js', 'src/hand.js', 'src/hz.js', 'src/stage.js', 'src/r2d.js', 'src/post.js', 'assets/fonts/EMSTech.svg']
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in inputs}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'style frames;', len(critical), 'tiras críticas.')
