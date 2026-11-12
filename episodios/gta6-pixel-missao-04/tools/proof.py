"""Provas reais da Missão 04: dois quadros por cena, três quadros de estilo (com o plano-assinatura da inundação de paleta), comparação com o demo e os
dois episódios anteriores, tiras de 0,2 s dos trechos críticos (transições por mosaico, a chave, a ilha, o relógio parado, a porta, o cartão do arquivo,
o cursor que hesita, o colapso e a inundação de paleta, os créditos, o assopro, a vinheta) e verificações de página."""
from common import *
from PIL import Image, ImageOps, ImageDraw, ImageFont

T = read('timeline.json')
SY = T['sync']
EVJ = read('events.json')['ev']
samples = []
OT = T['outro']['t0']
for sc in T['scenes']:
    length = min(sc['t1'], OT) - sc['t0']
    first = sc['t0'] + min(1.8, length * .3)
    samples.extend([round(first, 3), round(sc['t0'] + length * .72, 3)])
ev = lambda ty: [e for e in EVJ if e['type'] == ty]
S0 = [sc['t0'] for sc in T['scenes']]
cue = {c['id']: c for c in T['cues']}
crashes = [e['t'] for e in ev('crash')]
sig = round(S0[5] + 3.0, 3)                       # plano-assinatura: a perseguição vista de cima, o conversível derrapando nas esquinas com os Corvos atrás
key = [round(cue['s04v']['t0'] + .5, 3), sig, round(cue['s08m']['t0'] + 1.2, 3)]
mos = [e['t'] for e in EVJ if e['type'] == 'whoosh' and e.get('mosaic')]
critical = {}
for i, tm in enumerate(mos):
    critical[f'mosaico-{i + 1}'] = [round(tm - .6 + k * .2, 3) for k in range(8)]
zoom0 = [e['t'] for e in ev('whoosh') if not e.get('mosaic') and S0[6] <= e['t'] < S0[7]][0]
msg0 = [e['t'] for e in ev('buzz')][0]
critical['alerta'] = [round(S0[0] + 1.5 + k * .2, 3) for k in range(9)]
critical['ligacao'] = [round(S0[1] + .2 + k * .35, 3) for k in range(8)]
critical['portoes'] = [round(S0[2] + 4.0 + k * .3, 3) for k in range(8)]
critical['emboscada'] = [round(S0[3] + .3 + k * .22, 3) for k in range(9)]
critical['traicao'] = [round(cue['s04v']['t0'] - .3 + k * .25, 3) for k in range(9)]
critical['fuga-pe'] = [round(S0[4] + .1 + k * .22, 3) for k in range(9)]
critical['saida-portao'] = [round(S0[4] + 2.9 + k * .2, 3) for k in range(9)]
critical['perseguicao'] = [round(S0[5] + 1.7 + k * .25, 3) for k in range(9)]
critical['batida-barricada'] = [round(crashes[0] - .4 + k * .2, 3) for k in range(9)]
critical['batida-van'] = [round(crashes[1] - .4 + k * .2, 3) for k in range(9)]
critical['zoom-terminal'] = [round(zoom0 - .1 + k * .12, 3) for k in range(9)]
critical['aviso-final'] = [round(msg0 - .3 + k * .35, 3) for k in range(8)]
critical['vinheta'] = [round(OT - .2 + k * .2, 3) for k in range(16)]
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
SRCS = ['main.js', *[f'scenes/{n}.js' for n in ['map', 'orla', 'chase', 'garage', 'finale', 'farol3']], *[f'shared/{n}.js' for n in ['extra', 'px', 'ui', 'font', 'sprites']]]
write('validation/proof-index.json', {'samples': samples, 'style_frames': key, 'signature_shot': sig, 'critical_strips': critical,
      'source_hashes': {str(x.relative_to(P)): sha(x) for x in [P / 'timeline.json', P / 'outro.json', *[P / 'src' / n for n in SRCS]]},
      'outputs': {str(x.relative_to(P)): sha(x) for x in [P / 'contact-sheet.jpg', P / 'style-proof.jpg', P / 'comparacao.jpg', *sorted((P / 'strips').glob('*.jpg'))]}})
print(f'Provas reais: {len(samples)} quadros por cena, 3 de estilo, comparação e {len(critical)} tiras críticas; página verificada.')
