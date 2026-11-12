"""Provas reais do código do Capítulo 7: 3 quadros-estilo (a assinatura incluída), 2 quadros por cena, comparação com o poster do demo e os dois episódios
anteriores (Caps. 6 e 5), tiras dos trechos críticos (panorâmica, brasa que esmorece, friso, poeira e laje, descida, glifo, luz na estátua, o nome,
ondas e mosaico, memória, o Avesso descendo, o sacrifício, a cor presa à luz, a fronteira, a primeira Chama, o match cut, o gesto de Thessa, final e vinheta)
e as folhas de modelo (1–12). Mede a cor protegida: ouro só onde estão a Chama, Ignira e a luz delas."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [43.6, 79.0, 85.9]   # o sinal dos guardiões; ASSINATURA: a cor presa à luz de Aurin; a primeira Chama e a espada cravada
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'panoramica-titulo': span(.2, 16, .4), 'brasa-esmorece': span(11.2, 16, .35), 'friso-rolagem': span(17.2, 16, .5), 'poeira-laje': span(27.6, 16, .3),
            'descida-lanterna': span(36.0, 16, .36), 'glifo-thessa': span(42.0, 12, .25), 'luz-na-estatua': span(46.4, 16, .25), 'nome-luz': span(50.4, 16, .2),
            'ondas-mosaico': span(59.4, 16, .17), 'memoria-inclinacao': span(62.5, 16, .5), 'avesso-desce': span(68.0, 12, .5), 'sacrificio-ergue': span(75.2, 12, .2),
            'luz-sobe-cor': span(77.4, 14, .2), 'coluna-fronteira': span(80.0, 16, .2), 'avesso-afasta': span(82.4, 12, .2), 'primeira-chama': span(84.2, 14, .2),
            'match-cut-brasa': span(86.4, 12, .15), 'silencio-ignira': span(90.4, 10, .3), 'thessa-gesto': span(103.8, 12, .2), 'final-vinheta': span(106.6, 16, .5)}
gold_t = 109.5
times = sorted(set(samples + keys + [gold_t] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in range(1, 13):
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
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['o sinal dos guardiões · 43,6 s', 'assinatura: a cor presa à luz · 79,0 s', 'a primeira Chama e a espada · 85,9 s'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/pixel-rpg/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual (folha de contato)', 'Demo pixel-rpg (poster)', prev[0]['slug'], prev[1]['slug']])
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
# cor protegida medida nos índices do framebuffer (tools/goldcheck.mjs): onde o ouro (38–41) aparece em cada quadro da folha;
# no geral final da cripta, todos os pixels de ouro devem estar na brasa de Ignira (posição devolvida pela própria página)
gc = json.loads(run([ENV['node'], P / 'tools/goldcheck.mjs', LIB, P, *[f'{x:.3f}' for x in samples + [gold_t]]]).stdout.strip().splitlines()[-1])
fin = gc[-1]; em = fin['ember']
fin_ok = bool(em) and fin['count'] > 0 and all(abs(x - em[0]) <= 1 and abs(y - em[1]) <= 1 for x, y, _ in fin['sample'])
write('validation/gold-check.json', {'frames': gc, 'final_t': gold_t, 'final_only_ember': fin_ok})
print('ouro: quadros com ouro', [g['t'] for g in gc if g['count']], '; final só na brasa:', fin_ok)
src = ['timeline.json', 'outro.json', 'falas-texto.json', 'index.html', 'tools/goldcheck.mjs', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js', 'grupo.js', 'sheet2.js', 'ceu.js', 'sheet3.js', 'muralha.js', 'sheet4.js', 'avesso.js', 'sheet5.js', 'coroa.js', 'sheet6.js', 'aurin.js', 'sheet7.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'gold_frame': gold_t, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folhas de modelo em stills/ref.')
