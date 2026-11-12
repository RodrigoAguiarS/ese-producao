"""Provas reais do código do Capítulo 8: 3 quadros-estilo (a assinatura incluída), 2 quadros por cena, comparação com o poster do demo e os dois episódios
anteriores (Caps. 7 e 6), tiras dos trechos críticos (abertura, glifos e gaveta, folha, match cut do escudo, a mentira, o escudo pousado, os pedaços e o rasgo,
a pista de Aurin, a janela de grupo, Nara, o mapa, THESSA no topo, Ignira recolhida, a noite e as montanhas, vinheta) e as folhas de modelo (1–13).
Mede a cor protegida: ouro só onde estão Ignira e a luz dela."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [34.5, 57.2, 98.4]   # a mentira (um degrau a menos); ASSINATURA: os pedaços e o rasgo; THESSA no topo da janela de grupo
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'abertura-titulo': span(.2, 16, .4), 'nicho-glifos': span(11.0, 14, .2), 'gaveta-folha': span(12.4, 14, .2), 'folha-desce': span(19.4, 16, .35),
            'match-cut-escudo': span(25.4, 14, .2), 'mentira-degrau': span(31.2, 14, .2), 'escudo-pousado': span(42.2, 14, .2), 'camera-desce-chao': span(50.4, 12, .2),
            'pedacos-chegam': span(52.2, 16, .3), 'pista-luz-ignira': span(55.6, 10, .15), 'chama-baixa-rasgo': span(56.8, 16, .2), 'kael-se-afasta': span(63.0, 16, .4),
            'thessa-apaga': span(65.8, 14, .3), 'nara-entra': span(72.2, 12, .2), 'mapa-cursor': span(81.4, 16, .45), 'thessa-topo': span(96.0, 12, .2),
            'ignira-recolhida': span(97.4, 12, .2), 'corte-noite': span(99.6, 10, .2), 'sobe-montanhas': span(104.6, 16, .2), 'final-vinheta': span(106.6, 16, .5)}
gold_t = 109.5
times = sorted(set(samples + keys + [gold_t] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in range(1, 14):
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
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['a mentira: um degrau a menos · 34,5 s', 'assinatura: os pedaços e o rasgo · 57,2 s', 'THESSA GUIA O GRUPO · 98,4 s'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/pixel-rpg/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual (folha de contato)', 'Demo pixel-rpg (poster)', prev[0]['slug'], prev[1]['slug']])
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
# cor protegida medida nos índices do framebuffer (tools/goldcheck.mjs): onde o ouro (38–41) aparece em cada quadro da folha;
# no geral final da noite, todos os pixels de ouro devem estar na brasa de Ignira (posição devolvida pela própria página)
gc = json.loads(run([ENV['node'], P / 'tools/goldcheck.mjs', LIB, P, *[f'{x:.3f}' for x in samples + [gold_t]]]).stdout.strip().splitlines()[-1])
fin = gc[-1]; em = fin['ember']
fin_ok = bool(em) and fin['count'] > 0 and all(abs(x - em[0]) <= 1 and abs(y - em[1]) <= 1 for x, y, _ in fin['sample'])
write('validation/gold-check.json', {'frames': gc, 'final_t': gold_t, 'final_only_ember': fin_ok})
print('ouro: quadros com ouro', [g['t'] for g in gc if g['count']], '; final só na brasa:', fin_ok)
src = ['timeline.json', 'outro.json', 'index.html', 'tools/goldcheck.mjs', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js', 'grupo.js', 'sheet2.js', 'ceu.js', 'sheet3.js', 'muralha.js', 'sheet4.js', 'avesso.js', 'sheet5.js', 'coroa.js', 'sheet6.js', 'aurin.js', 'sheet7.js', 'registros.js', 'sheet8.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'gold_frame': gold_t, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folhas de modelo em stills/ref.')
