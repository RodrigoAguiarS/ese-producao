"""Provas reais: dois quadros por cena, três quadros de estilo (com o plano-assinatura), comparação com o demo e os dois anteriores,
tiras de 0,2 s dos trechos críticos, e verificações de página."""
from common import *
from PIL import Image, ImageOps, ImageDraw, ImageFont

T = read('timeline.json')
samples = []
for s in T['scenes']:
    length = min(s['t1'], 61) - s['t0']
    samples.extend([round(s['t0'] + min(1.8, length * .3), 3), round(s['t0'] + length * .72, 3)])
sig = round(T['scenes'][1]['t0'] + 3.9, 3)             # plano-assinatura: o fundo exposto, dorsal e fossa rotuladas
key = [round(T['scenes'][0]['t0'] + 2.5, 3), sig, round(T['scenes'][3]['t0'] + 4.0, 3)]
S = [s['t0'] for s in T['scenes']]
EV = read('events.json')['ev']
ev = lambda ty: [e for e in EV if e['type'] == ty]
critical = {}
critical['lift'] = [round(1.2 + k * .2, 3) for k in range(12)]
critical['dive'] = [round(S[1] + .1 + k * .2, 3) for k in range(12)]
critical['life-off'] = [round(T['sync']['colapso'] - .2 + k * .3, 3) for k in range(10)]
critical['cloud-thin'] = [round(T['sync']['nuvens'] + k * .5, 3) for k in range(10)]
land = ev('land')[0]['t']
critical['land'] = [round(land - .4 + k * .2, 3) for k in range(10)]
ex = ev('exit')[0]['t']
critical['exit'] = [round(ex + k * .2, 3) for k in range(10)]
critical['diameter'] = [round(S[7] + .3 + k * .2, 3) for k in range(10)]
critical['outro'] = [round(60.8 + k * .2, 3) for k in range(16)]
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
refs = [P / 'contact-sheet.jpg', LIB / 'styles/teardown/poster.jpg'] + [Path(x['proof']) for x in prev]
sheet(refs, 'comparacao.jpg', 2, 780, ['Episódio atual', 'Demo: teardown (poster)', prev[0]['slug'], prev[1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(len(tt), 8), 216, [f'{t:.2f}s' for t in tt])
run([ENV['node'], P / 'tools/check_page.mjs'])
write('validation/proof-index.json', {'samples': samples, 'style_frames': key, 'signature_shot': sig, 'critical_strips': critical,
      'source_hashes': {str(x.relative_to(P)): sha(x) for x in [P / 'timeline.json', P / 'src/main.js', P / 'src/world.js', P / 'src/marks.js', P / 'outro.json']},
      'outputs': {str(x.relative_to(P)): sha(x) for x in [P / 'contact-sheet.jpg', P / 'style-proof.jpg', P / 'comparacao.jpg', *sorted((P / 'strips').glob('*.jpg'))]}})
print(f'Provas reais: {len(samples)} quadros por cena, 3 de estilo, comparação e {len(critical)} tiras críticas; página verificada.')
