"""Provas reais do código do Capítulo 2: 3 quadros-estilo (o plano-assinatura incluído), 2 quadros por cena, comparação com o poster do demo
pixel-rpg e os dois episódios anteriores, match cut da cor protegida (brasa no ombro → sexta chama) e tiras de 0,1–0,25 s dos trechos críticos
(teaser, flecha no tronco, onda de escuridão, revelação e redemoinho, disparo que atravessa, runa que prende, flechas rúnicas, golpe e dissolução,
ouro nos sulcos, chamas que morrem, mosaico final e vinheta). Renderiza também as folhas de modelo da série (1–2) e do grupo (3–4)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [6.5, 71.6, 93.5]   # brasa de Ignira no ombro; a combinação (runa + flecha rúnica); assinatura: cinco chamas mortas, a sexta em ouro
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'teaser-olhos': span(.4, 12), 'flecha-tronco': span(38.0, 8, .1), 'escuridao-onda': span(50.2, 16, .25), 'revelacao-lobo': span(56.4, 16, .3),
            'redemoinho': span(62.6, 8, .2), 'disparo-atravessa': span(66.3, 8, .1), 'runa-prende': span(69.0, 8, .1), 'flechas-runicas': span(71.1, 10, .1),
            'golpe-dissolucao': span(75.5, 16, .15), 'ouro-nos-sulcos': span(83.6, 16, .25), 'chamas-morrem': span(88.4, 16, .3),
            'mosaico-final': span(96.9, 8, .1), 'final-vinheta': span(101.4, 12, .3)}
match = [6.5, 93.5]
times = sorted(set(samples + keys + match + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in (1, 2, 3, 4):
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
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['brasa protegida · 6,5 s', 'runa + flecha rúnica · 71,6 s', 'assinatura: seis chamas · 93,5 s'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/pixel-rpg/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual (folha de contato)', 'Demo pixel-rpg (poster)', prev[0]['slug'], prev[1]['slug']])
sheet([f(t) for t in match], 'strips/match-cut-ouro.jpg', 2, 360, ['brasa no ombro · 6,5 s', 'sexta chama · 93,5 s'])
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
# match cut: posições calculadas pelo próprio código (rig de Kael e geometria do disco) e cor real nos dois quadros
js = ("const g=await import(process.argv[1]); const w=await import(process.argv[2]); const c=await import(process.argv[3]);"
      "const e=g.emberAt(96, w.BRIDGE_Y, c.POSE.idle, false); const d=[e[0], e[1]-w.DISK.rg]; console.log(JSON.stringify({ember:e, glyph0:w.glyphPos(d[0], d[1], 0)}));")
mc = json.loads(run([ENV['node'], '--input-type=module', '-e', js, (P / 'src/serie/grupo.js').as_uri(), (P / 'src/world.js').as_uri(), (P / 'src/serie/chars.js').as_uri()]).stdout.strip().splitlines()[-1])
def gold_near(img, xy):
    im = Image.open(img).convert('RGB'); best = 0
    for dx in range(-1, 2):
        for dy in range(-3, 2):
            r, g, b = im.getpixel(((xy[0] + dx) * 6 + 3, (xy[1] + dy) * 6 + 3)); best = max(best, int(r > 200 and g > 140 and b < 150))
    return bool(best)
mc['gold_scene1'] = gold_near(f(match[0]), mc['ember']); mc['gold_scene10'] = gold_near(f(match[1]), mc['glyph0']); mc['gold_both'] = mc['gold_scene1'] and mc['gold_scene10']
write('validation/match-cut.json', mc); print('match cut', mc)
src = ['timeline.json', 'outro.json', 'index.html', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js', 'grupo.js', 'sheet2.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg', 'strips/match-cut-ouro.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'match_cut': match, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folhas de modelo em stills/ref.')
