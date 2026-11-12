"""Provas reais do código do Capítulo 4: 3 quadros-estilo (o plano-assinatura incluído), 2 quadros por cena, comparação com o poster do demo
pixel-rpg e os dois episódios anteriores (Caps. 3 e 2), tiras de 0,1–0,5 s dos trechos críticos (aproximação no desfiladeiro, inclinação da
torre, braseiros apagando, lança e ficha, brasa e mosaico, marcadores e silêncio, fendas e escalada, redemoinho, lança que atravessa, escudo
de prata, cipó de Nara, golpe dourado pelo cipó, pôr do sol, símbolo e match cut, os quatro, descida para a escuridão e vinheta) e as folhas
de modelo da série (1–5) e do capítulo (6). Mede a cor protegida: ouro só onde está Ignira (brasa no ombro de Kael no quadro final)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [5.4, 68.3, 75.95]   # o desfiladeiro em profundidade; o escudo de prata repelindo; assinatura: Kael desce pelo cipó (risco dourado)
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'estrada-aproximacao': span(.5, 16, .45), 'inclinacao-torre': span(9.2, 16, .32), 'braseiros-apagam': span(21.8, 16, .3), 'lanca-ficha': span(27.0, 14, .25),
            'brasa-mosaico': span(39.2, 14, .15), 'marcadores-silencio': span(51.8, 14, .28), 'fendas-escalada': span(55.4, 16, .4), 'redemoinho': span(62.8, 8, .15),
            'lanca-atravessa': span(64.4, 10, .1), 'escudo-prata': span(67.8, 12, .1), 'cipo-nara': span(69.3, 16, .13), 'golpe-dourado-cipo': span(74.9, 16, .1),
            'por-do-sol': span(77.3, 10, .1), 'simbolo-cai': span(80.0, 16, .4), 'match-cut-escudo': span(84.8, 12, .1), 'os-quatro': span(89.2, 16, .45),
            'descida-escuridao': span(96.3, 12, .25), 'final-vinheta': span(101.4, 12, .3)}
gold_t = 100.0
times = sorted(set(samples + keys + [gold_t] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in (1, 2, 3, 4, 5, 6):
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
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['desfiladeiro · 5,4 s', 'escudo de prata · 68,3 s', 'assinatura: risco dourado no cipó · 75,95 s'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/pixel-rpg/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual (folha de contato)', 'Demo pixel-rpg (poster)', prev[0]['slug'], prev[1]['slug']])
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
# cor protegida medida nos índices do framebuffer (tools/goldcheck.mjs): onde o ouro (38–41) aparece em cada quadro da folha;
# no geral noturno final, todos os pixels de ouro devem estar na brasa de Ignira (posição devolvida pela própria página)
gc = json.loads(run([ENV['node'], P / 'tools/goldcheck.mjs', LIB, P, *[f'{x:.3f}' for x in samples + [gold_t]]]).stdout.strip().splitlines()[-1])
fin = gc[-1]; em = fin['ember']
fin_ok = bool(em) and fin['count'] > 0 and all(abs(x - em[0]) <= 1 and abs(y - em[1]) <= 1 for x, y, _ in fin['sample'])
write('validation/gold-check.json', {'frames': gc, 'final_t': gold_t, 'final_only_ember': fin_ok})
print('ouro: quadros com ouro', [g['t'] for g in gc if g['count']], '; final só na brasa:', fin_ok)
src = ['timeline.json', 'outro.json', 'falas-texto.json', 'index.html', 'tools/goldcheck.mjs', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js', 'grupo.js', 'sheet2.js', 'ceu.js', 'sheet3.js', 'muralha.js', 'sheet4.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'gold_frame': gold_t, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folhas de modelo em stills/ref.')
