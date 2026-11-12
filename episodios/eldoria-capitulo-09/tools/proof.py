"""Provas reais do código do Capítulo 9: 3 quadros-estilo (a assinatura incluída), 2 quadros por cena, comparação com o poster do demo e os dois episódios
anteriores (Caps. 8 e 7), tiras dos trechos críticos (nevasca, marcas, fachada e título, colunata, silêncio, brasa, a janela pulsando, fendas, redemoinho,
cada ação da batalha, o reflexo, o salão de cima, a voz de Ignira, o menu, o Arauto na janela, a pergunta e a vinheta) e as folhas de modelo (1–14).
Mede a cor protegida: ouro só onde estão Ignira e a luz dela."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [53.4, 79.8, 106.6]   # ASSINATURA: o salão no vermelho e as fendas; o reflexo dourado no escudo; a escolha (cursor parado, o Arauto na janela)
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'abertura-neve': span(.2, 16, .5), 'marcas-acendem': span(9.4, 16, .5), 'fachada-titulo': span(18.6, 16, .5), 'colunata-toque': span(33.8, 12, .2),
            'entrada-silencio': span(35.6, 10, .15), 'brasa-pulsa': span(43.2, 12, .15), 'janela-pulsa': span(46.9, 24, .15), 'fendas-abrem': span(51.0, 12, .2),
            'desembainha': span(57.3, 12, .2), 'redemoinho': span(59.7, 10, .15), 'prata-repele': span(62.0, 12, .2), 'cipos-cobrem': span(64.9, 14, .2),
            'janela-estrelas-runa': span(67.0, 14, .2), 'golpe-dourado': span(70.3, 12, .15), 'segunda-onda-hp': span(72.5, 16, .2), 'reflexo-leque': span(78.6, 14, .15),
            'silencio-de-cima': span(81.6, 12, .3), 'brasa-voz': span(89.2, 14, .3), 'menu-cursor': span(104.3, 14, .2), 'arauto-janela': span(105.2, 12, .2),
            'desce-pergunta': span(106.8, 12, .15), 'final-vinheta': span(107.6, 16, .45)}
gold_t = 109.5   # quadro da pergunta: o ouro só pode estar em Ignira (lâmina acesa e brasa), junto das mãos de Kael
times = sorted(set(samples + keys + [gold_t] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in range(1, 15):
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
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['assinatura: o salão vermelho e as fendas · 53,4 s', 'o reflexo dourado no escudo · 79,8 s', 'a escolha: o cursor para; o Arauto na janela · 106,6 s'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/pixel-rpg/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual (folha de contato)', 'Demo pixel-rpg (poster)', prev[0]['slug'], prev[1]['slug']])
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
# cor protegida medida nos índices do framebuffer (tools/goldcheck.mjs): onde o ouro (38–41) aparece em cada quadro da folha;
# no quadro da pergunta, todos os pixels de ouro devem estar em Ignira, na mão de Kael (posição devolvida pela própria página)
gc = json.loads(run([ENV['node'], P / 'tools/goldcheck.mjs', LIB, P, *[f'{x:.3f}' for x in samples + [gold_t]]]).stdout.strip().splitlines()[-1])
fin = gc[-1]; em = fin['ember']
fin_ok = bool(em) and fin['count'] > 0 and fin['bbox'] is not None and fin['bbox'][0] >= em[0] - 8 and fin['bbox'][2] <= em[0] + 8 and fin['bbox'][1] >= em[1] - 20 and fin['bbox'][3] <= em[1] + 6
write('validation/gold-check.json', {'frames': gc, 'final_t': gold_t, 'final_only_ember': fin_ok})
print('ouro: quadros com ouro', [g['t'] for g in gc if g['count']], '; final só na brasa:', fin_ok)
src = ['timeline.json', 'outro.json', 'index.html', 'tools/goldcheck.mjs', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js', 'grupo.js', 'sheet2.js', 'ceu.js', 'sheet3.js', 'muralha.js', 'sheet4.js', 'avesso.js', 'sheet5.js', 'coroa.js', 'sheet6.js', 'aurin.js', 'sheet7.js', 'registros.js', 'sheet8.js', 'santuario.js', 'sheet9.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'gold_frame': gold_t, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folhas de modelo em stills/ref.')
