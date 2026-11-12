"""Provas reais: dois quadros por cena, três quadros de estilo (com o plano-assinatura), comparação com o demo e os dois anteriores,
tiras de 0,2 s dos trechos críticos, e verificações de página."""
from common import *
from PIL import Image, ImageOps, ImageDraw, ImageFont

T = read('timeline.json')
samples = []
for s in T['scenes']:
    length = min(s['t1'], 61) - s['t0']
    samples.extend([round(s['t0'] + min(2.0, length * .3), 3), round(s['t0'] + length * .78, 3)])
S = [s['t0'] for s in T['scenes']]
SY = T['sync']
sig = round(S[6] + 6.55, 3)             # plano-assinatura: o anel de Einstein aceso, a única coisa "real"
key = [round(SY['aspirador'] + .9, 3), round(S[3] + 4.6, 3), sig]
stamp_t = round(SY['aspirador'] + .22, 3)
critical = {}
critical['stamp'] = [round(stamp_t - .4 + k * .2, 3) for k in range(10)]
critical['orbits-canon'] = [round(S[1] + 1.4 + k * .3125, 3) for k in range(10)]
critical['comets-deflect'] = [round(S[3] + 1.9 + k * .2, 3) for k in range(12)]
critical['lens-sky'] = [round(S[4] + .4 + k * .2, 3) for k in range(12)]
critical['inner-chaos'] = [round(S[4] + 3.2 + k * .2, 3) for k in range(12)]
critical['tide'] = [round(S[5] + 1.4 + k * .3, 3) for k in range(12)]
critical['ring-ignition'] = [round(S[6] + 5.7 + k * .2, 3) for k in range(8)]
critical['lights-off'] = [round(S[7] + 4.0 + k * .4, 3) for k in range(12)]
critical['outro'] = [round(60.8 + k * .2, 3) for k in range(16)]
times = sorted(set(samples + key + [0, 0.4, 61, 63.95] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.3f}' for t in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 22)


def f(t):
    return P / 'stills/proof' / f'f_{t:.3f}.jpg'


def sheet(files, out, cols=4, w=270, labels=None, bg='#0d1116'):
    imgs = [Image.open(x).convert('RGB') for x in files]
    h = max(round(im.height * w / im.width) for im in imgs) + 35
    canvas = Image.new('RGB', (cols * w, ((len(imgs) + cols - 1) // cols) * h), bg)
    d = ImageDraw.Draw(canvas)
    for i, im in enumerate(imgs):
        im = ImageOps.contain(im, (w, h - 35))
        x = i % cols * w
        y = i // cols * h
        canvas.paste(im, (x, y))
        d.text((x + 8, y + h - 30), labels[i] if labels else f'{i + 1}', font=font, fill='#e8f0f9')
    (P / out).parent.mkdir(parents=True, exist_ok=True)
    canvas.save(P / out, quality=93)


sheet([f(t) for t in samples], 'contact-sheet.jpg', 4, 270, [f'S{i // 2 + 1} | {t:.2f}s' for i, t in enumerate(samples)])
sheet([f(t) for t in key], 'style-proof.jpg', 3, 540, [f'{t}s' for t in key])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/blueprint/poster.jpg'] + [Path(x['proof']) for x in prev]
sheet(refs, 'comparacao.jpg', 2, 780, ['Episódio atual', 'Demo: blueprint (poster)', prev[0]['slug'], prev[1]['slug']])
(P / 'strips').mkdir(exist_ok=True)
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(len(tt), 8), 216, [f'{t:.2f}s' for t in tt])
run([ENV['node'], P / 'tools/check_page.mjs'])
write('validation/proof-index.json', {'samples': samples, 'style_frames': key, 'signature_shot': sig, 'stamp_t': stamp_t, 'critical_strips': critical,
      'source_hashes': {str(x.relative_to(P)): sha(x) for x in [P / 'timeline.json', P / 'src/main.js', P / 'src/engine.js', P / 'src/sim.js', P / 'src/lens.js', P / 'outro.json']},
      'outputs': {str(x.relative_to(P)): sha(x) for x in [P / 'contact-sheet.jpg', P / 'style-proof.jpg', P / 'comparacao.jpg', *sorted((P / 'strips').glob('*.jpg'))]}})
print(f'Provas reais: {len(samples)} quadros por cena, 3 de estilo, comparação e {len(critical)} tiras críticas; página verificada.')
