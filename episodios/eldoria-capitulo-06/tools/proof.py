"""Provas reais do código do Capítulo 6: 3 quadros-estilo (a assinatura incluída), 2 quadros por cena, comparação com o poster do demo e os dois episódios
anteriores (Caps. 5 e 4), tiras dos trechos críticos (terreno, hora vermelha, decisão, inclinação, vapor, fendas em fila, redemoinho, prata, cipó e golpe,
céu escurecendo, revelação por tabela, Rasgados que olham, coluna dourada, "não se desfez", o Arauto sumindo, silêncio de Ignira, final e vinheta)
e as folhas de modelo (1–10). Mede a cor protegida: ouro só onde está Ignira e a luz dela."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [61.2, 73.4, 83.6]   # o golpe dourado na ponte; ASSINATURA: o Arauto revelado por tabela; a coluna dourada na coroa
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'retorno-terreno': span(.4, 16, .5), 'hora-vermelha': span(11.2, 16, .2), 'vale-leitura': span(18.4, 14, .25), 'menu-decisao': span(27.8, 14, .25),
            'corrida': span(31.0, 10, .3), 'inclinacao-vila': span(34.0, 16, .3), 'forja-vapor': span(39.2, 16, .2), 'fendas-em-fila': span(46.6, 16, .4),
            'redemoinho': span(52.8, 8, .15), 'prata-ponte': span(56.2, 14, .2), 'cipo-golpe': span(58.6, 16, .2), 'ceu-escurece': span(66.4, 14, .25),
            'revelacao-tabela': span(69.4, 16, .2), 'rasgados-olham': span(69.6, 10, .15), 'coluna-coroa': span(81.6, 16, .2), 'nao-se-desfez': span(84.0, 12, .25),
            'arauto-some': span(87.6, 16, .3), 'silencio-ignira': span(99.6, 12, .25), 'final-vinheta': span(104.5, 14, .4)}
gold_t = 105.0
times = sorted(set(samples + keys + [gold_t] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10):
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
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['o golpe dourado na ponte · 61,2 s', 'assinatura: o Arauto revelado · 73,4 s', 'a coluna dourada na coroa · 83,6 s'])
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
src = ['timeline.json', 'outro.json', 'falas-texto.json', 'index.html', 'tools/goldcheck.mjs', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js', 'grupo.js', 'sheet2.js', 'ceu.js', 'sheet3.js', 'muralha.js', 'sheet4.js', 'avesso.js', 'sheet5.js', 'coroa.js', 'sheet6.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'gold_frame': gold_t, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folhas de modelo em stills/ref.')
