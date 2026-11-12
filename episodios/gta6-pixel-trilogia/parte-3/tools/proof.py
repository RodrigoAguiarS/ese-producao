"""Provas reais da Parte 3: dois quadros por cena, três quadros de estilo (com o plano-assinatura da inundação de paleta), comparação com o demo e os
dois episódios anteriores, tiras de 0,2 s dos trechos críticos (transições por mosaico, a chave, a ilha, o relógio parado, a porta, o cartão do arquivo,
o cursor que hesita, o colapso e a inundação de paleta, os créditos, o assopro, a vinheta) e verificações de página."""
from common import *
from PIL import Image, ImageOps, ImageDraw, ImageFont

T = read('timeline.json')
SY = T['sync']
EVJ = read('events.json')['ev']
samples = []
for s in T['scenes']:
    length = min(s['t1'], 61) - s['t0']
    first = s['t0'] + min(1.8, length * .3)
    samples.extend([round(first, 3), round(s['t0'] + length * .72, 3)])
ev = lambda ty: [e for e in EVJ if e['type'] == ty]
F0 = ev('flood')[0]['t']
sig = round(F0 + .5, 3)                          # plano-assinatura: a inundação de paleta, a manhã varrendo o Farol a partir do ponto de salvar
key = [round(SY['chave'] + .9, 3), round(SY['novo6'] - .3, 3), sig]
mos = [e['t'] for e in EVJ if e['type'] == 'whoosh' and e.get('mosaic')]
critical = {}
for i, tm in enumerate(mos):
    critical[f'mosaico-{i + 1}'] = [round(tm - .6 + k * .2, 3) for k in range(8)]
S2, S7, S8 = T['scenes'][1]['t0'], T['scenes'][6]['t0'], T['scenes'][7]['t0']
door0 = ev('door')[0]['t']
b1 = [e['t'] for e in ev('bitdrop')][0]
critical['chave'] = [round(SY['tonico'] + .3 + k * .2, 3) for k in range(10)]
critical['ilha-cresce'] = [round(S2 + .3 + k * .6, 3) for k in range(8)]
critical['relogio-parado'] = [round(SY['relogio'] - .2 + k * .2, 3) for k in range(8)]
critical['porta-arquivo'] = [round(door0 + .1 + k * .2, 3) for k in range(8)]
critical['cartao-arquivo'] = [round(SY['arquivo4'] - .3 + k * .2, 3) for k in range(8)]
critical['cursor-hesita'] = [round(SY['espera'] - .2 + k * .2, 3) for k in range(10)]
critical['escolha'] = [round(SY['novo6'] - .1 + k * .2, 3) for k in range(8)]
critical['colapso'] = [round(b1 - .2 + k * .2, 3) for k in range(9)]
critical['inundacao'] = [round(F0 - .1 + k * .2, 3) for k in range(8)]
critical['creditos'] = [round(S7 + .3 + k * .45, 3) for k in range(8)]
critical['assopro'] = [round(SY['assopra'] - .4 + k * .2, 3) for k in range(8)]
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
SRCS = ['main.js', *[f'scenes/{n}.js' for n in ['map', 'map2', 'dock', 'sea', 'isle', 'archive', 'farol3', 'credits', 'room3']], *[f'shared/{n}.js' for n in ['extra', 'px', 'ui', 'font', 'sprites']]]
write('validation/proof-index.json', {'samples': samples, 'style_frames': key, 'signature_shot': sig, 'critical_strips': critical,
      'source_hashes': {str(x.relative_to(P)): sha(x) for x in [P / 'timeline.json', P / 'outro.json', *[P / 'src' / n for n in SRCS]]},
      'outputs': {str(x.relative_to(P)): sha(x) for x in [P / 'contact-sheet.jpg', P / 'style-proof.jpg', P / 'comparacao.jpg', *sorted((P / 'strips').glob('*.jpg'))]}})
print(f'Provas reais: {len(samples)} quadros por cena, 3 de estilo, comparação e {len(critical)} tiras críticas; página verificada.')
