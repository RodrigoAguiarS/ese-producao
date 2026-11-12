"""Provas reais do código do Capítulo 1: 3 quadros-estilo (com o plano-assinatura), 2 quadros por cena, comparação com o poster do demo
pixel-rpg e os dois episódios anteriores, match cut da cor protegida (Chama → brasa) e tiras de 0,1–0,25 s dos trechos críticos
(fumaça da Chama, redemoinho, impactos, transições por mosaico, despertar, frente dourada, vinheta). Também renderiza a folha de modelo da série."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [3.0, 57.2, 83.6]   # a Chama (cor protegida), a hesitação no menu, a frente dourada (plano-assinatura)
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'chama-apaga-fumaca': span(4.9, 12), 'redemoinho': span(40.4, 8, .2), 'impacto-sem-efeito': span(44.4, 10, .1), 'contra-ataque': span(50.5, 8, .1),
            'proteger-golpes': span(58.2, 14, .1), 'porta-mosaico': span(71.8, 10, .1), 'silencio-agarre': span(79.9, 8, .1),
            'frente-dourada': span(81.2, 16, .25), 'mosaico-final': span(95.05, 8, .1), 'final-vinheta': span(98.4, 12, .3)}
match = [3.0, 77.4]
times = sorted(set(samples + keys + match + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in (1, 2):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', f'sheet={k}', '--size', '1080x1920', '--out', P / 'stills/ref', '--prefix', f'sheet{k}_'])
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 20)
f = lambda t: P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None):
    imgs = [Image.open(x).convert('RGB') for x in files]
    h = round(1920 * w / 1080) + 32
    cv = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), '#101214')
    d = ImageDraw.Draw(cv)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 32), Image.NEAREST)
        x, y = i % cols * w, i // cols * h
        cv.paste(im, (x, y))
        d.text((x + 6, y + h - 26), labels[i] if labels else str(i + 1), font=font, fill='#EDE8DF')
    (P / out).parent.mkdir(parents=True, exist_ok=True)
    cv.save(P / out, quality=92)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 5, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['Chama protegida · 3,0 s', 'hesitação no menu · 57,2 s', 'assinatura: frente dourada · 83,6 s'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/pixel-rpg/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual (folha de contato)', 'Demo pixel-rpg (poster)', prev[0]['slug'], prev[1]['slug']])
sheet([f(t) for t in match], 'strips/match-cut-ouro.jpg', 2, 360, ['Chama · 3,0 s (x 90)', 'brasa de Ignira · 77,4 s (x 90)'])
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
src = ['timeline.json', 'outro.json', 'index.html', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg', 'strips/match-cut-ouro.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'match_cut': match, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folha de modelo em stills/ref.')
