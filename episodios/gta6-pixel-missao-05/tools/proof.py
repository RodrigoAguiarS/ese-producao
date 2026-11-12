"""Provas reais da Missão 05: dois quadros por cena (dez cenas), três quadros de estilo (com o plano-assinatura da revelação de Zeca), comparação com o demo e os
dois episódios anteriores, tiras de 0,1–0,9 s dos trechos críticos (inclinação da torre, elevador, câmera e lasers, porta, monitores, revelação, cartão de Zeca,
diagrama, simulação da fotografia, alarme e persianas, mensagem final, hesitação, botão e clarão, desligamento, previsão inválida, praça, cidade, pergunta,
vinheta) e verificações de página."""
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
sig = round(cue['s04b']['t0'] + .55, 3)            # plano-assinatura: a mudança de ângulo termina no rosto de Zeca (o cartão do supervisor já está na tela)
key = [round(S0[2] + 6.2, 3), sig, round(S0[8] + 5.0, 3)]
mos = [e['t'] for e in EVJ if e['type'] == 'whoosh' and e.get('mosaic')]
critical = {}
for i, tm in enumerate(mos):
    critical[f'mosaico-{i + 1}'] = [round(tm - .6 + k * .2, 3) for k in range(8)]
r = lambda a, b, n: [round(a + (b - a) * k / (n - 1), 3) for k in range(n)]
critical['tilt-torre'] = r(S0[0] + .3, S0[0] + 3.5, 9)
critical['elevador'] = r(S0[1] + .75, S0[1] + 1.4, 8)
critical['camera-lasers'] = r(S0[1] + 1.9, S0[1] + 3.7, 9)
critical['porta'] = r(S0[1] + 3.9, S0[1] + 5.6, 9)
critical['monitores'] = r(S0[2] + 2.4, S0[2] + 5.9, 9)
critical['revelacao'] = r(S0[3] + 2.9, S0[3] + 5.1, 9)
critical['cartao-zeca'] = r(S0[3] + 5.0, S0[3] + 9.5, 8)
critical['diagrama'] = r(S0[4] + .4, S0[4] + 7.6, 8)
critical['foto-simulacao'] = r(S0[5] + 2.9, S0[5] + 4.3, 8)
critical['alarme-persianas'] = r(S0[6] + 1.1, S0[6] + 3.5, 9)
critical['mensagem-final'] = r(S0[7] + .3, S0[7] + 2.6, 8)
critical['hesita-botao'] = r(S0[7] + 2.9, S0[7] + 6.4, 9)
critical['botao-flash'] = r(S0[8] + .5, S0[8] + 1.5, 8)
critical['desligamento'] = r(S0[8] + 1.4, S0[8] + 4.4, 9)
critical['previsao-invalida'] = r(S0[8] + 3.9, S0[8] + 6.0, 8)
critical['praca-apaga'] = r(S0[8] + 6.8, S0[8] + 8.6, 8)
critical['cidade-final'] = r(S0[9] + .2, S0[9] + 5.4, 8)
critical['pergunta-final'] = r(S0[9] + 7.0, OT - .3, 9)
critical['vinheta'] = [round(OT - .2 + k * .2, 3) for k in range(16)]
times = sorted(set(samples + key + [0, 61, 81.95] + [x for v in critical.values() for x in v]))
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
SRCS = sorted(str(x.relative_to(P / 'src')) for x in (P / 'src').rglob('*.js'))
write('validation/proof-index.json', {'samples': samples, 'style_frames': key, 'signature_shot': sig, 'critical_strips': critical,
      'source_hashes': {str(x.relative_to(P)): sha(x) for x in [P / 'timeline.json', P / 'outro.json', *[P / 'src' / n for n in SRCS]]},
      'outputs': {str(x.relative_to(P)): sha(x) for x in [P / 'contact-sheet.jpg', P / 'style-proof.jpg', P / 'comparacao.jpg', *sorted((P / 'strips').glob('*.jpg'))]}})
print(f'Provas reais: {len(samples)} quadros por cena (10 cenas), 3 de estilo, comparação e {len(critical)} tiras críticas; página verificada.')
