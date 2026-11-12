"""Provas reais da Parte 1: dois quadros por cena, três quadros de estilo (com o plano-assinatura), comparação com o demo e os dois
episódios anteriores, tiras de 0,2 s dos trechos críticos (transições por mosaico, falha de boot, estouro da barra, recusa do arquivo,
colapso de paleta, vinheta) e verificações de página."""
from common import *
from PIL import Image, ImageOps, ImageDraw, ImageFont

T = read('timeline.json')
SY = T['sync']
EVJ = read('events.json')['ev']
samples = []
for s in T['scenes']:
    length = min(s['t1'], 61) - s['t0']
    first = s['t0'] + min(1.8, length * .3) + (1.0 if s['id'] == 's03' else 0)
    samples.extend([round(first, 3), round(s['t0'] + length * .72, 3)])
sig = round(SY['amanha'] + .5, 3)               # plano-assinatura: janela de arquivos, "SALVO: AMANHÃ" em ciano
key = [round(SY['liga'] + 1.6, 3), round(T['scenes'][3]['t0'] + 4.2, 3), sig]
mos = [e['t'] for e in EVJ if e['type'] == 'whoosh' and e.get('mosaic')]
critical = {}
for i, tm in enumerate(mos):
    critical[f'mosaico-{i + 1}'] = [round(tm - .6 + k * .2, 3) for k in range(8)]
ev = lambda ty: [e for e in EVJ if e['type'] == ty]
critical['boot'] = [round(ev('switch')[0]['t'] - .2 + k * .2, 3) for k in range(10)]
critical['ampliacao-titulo'] = [round(ev('boot-glitch')[0]['t'] + .4 + k * .2, 3) for k in range(8)]
critical['rom-estouro'] = [round(SY['cidade'] - .2 + k * .2, 3) for k in range(10)]
critical['relogio-ciano'] = [round(SY['relogio'] - .2 + k * .2, 3) for k in range(8)]
critical['pescador-olha'] = [round(SY['pescador'] + .0 + k * .2, 3) for k in range(10)]
critical['inclinacao-farol'] = [round(SY['farol'] + .2 + k * .2, 3) for k in range(10)]
critical['arquivo-recusa'] = [round(SY['amanha'] + 1.2 + k * .2, 3) for k in range(8)]
critical['colapso-paleta'] = [round(SY['segredo'] - .1 + k * .45, 3) for k in range(9)]
critical['vinheta'] = [round(60.8 + k * .2, 3) for k in range(16)]
times = sorted(set(samples + key + [0, 61, 63.95] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.3f}' for t in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 22)


def f(t):
    return P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None, bg='#14161a'):
    imgs = [Image.open(x).convert('RGB') for x in files]
    h = max(round(im.height * w / im.width) for im in imgs) + 35
    canvas = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), bg)
    d = ImageDraw.Draw(canvas)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 35))
        x = i % cols * w
        y = i // cols * h
        canvas.paste(im, (x, y))
        d.text((x + 8, y + h - 30), labels[i] if labels else f'{i + 1}', font=font, fill='#e8e6df')
    canvas.save(P / out, quality=93)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 4, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in key], 'style-proof.jpg', 3, 540, [f'{t}s' for t in key])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/pixel-rpg/poster.jpg'] + [Path(x['proof']) for x in prev]
sheet(refs, 'comparacao.jpg', 2, 780, ['Episódio atual', 'Demo: pixel-rpg (poster)', prev[0]['slug'], prev[1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(len(tt), 8), 216, [f'{t:.2f}s' for t in tt])
run([ENV['node'], P / 'tools/check_page.mjs'])
write('validation/proof-index.json', {'samples': samples, 'style_frames': key, 'signature_shot': sig, 'critical_strips': critical,
      'source_hashes': {str(x.relative_to(P)): sha(x) for x in [P / 'timeline.json', P / 'src/main.js', P / 'src/scenes/room.js', P / 'src/scenes/world.js', P / 'src/scenes/map.js', P / 'src/scenes/title.js',
                                                              P / 'src/shared/px.js', P / 'src/shared/ui.js', P / 'src/shared/font.js', P / 'src/shared/sprites.js', P / 'outro.json']},
      'outputs': {str(x.relative_to(P)): sha(x) for x in [P / 'contact-sheet.jpg', P / 'style-proof.jpg', P / 'comparacao.jpg', *sorted((P / 'strips').glob('*.jpg'))]}})
print(f'Provas reais: {len(samples)} quadros por cena, 3 de estilo, comparação e {len(critical)} tiras críticas; página verificada.')
