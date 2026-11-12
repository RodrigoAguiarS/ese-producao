"""Provas reais do código do Capítulo 10: 3 quadros-estilo (a assinatura em duas partes incluída), 2 quadros por cena, comparação com o poster do demo e os
dois episódios anteriores (Caps. 9 e 8), tiras dos trechos críticos (o menu recusado, o retrato, o pan, o silêncio e a brasa, os itens por mosaico,
o traço do anel, a fronteira cedendo e o Arauto, cada ação dos quatro, a brasa deslizando, o anel aceso, o silêncio e Aurin, o gesto e o reflexo,
o vidro se partindo, a inundação, o amanhecer, a pergunta e a vinheta) e as folhas de modelo (1–15).
Mede a cor protegida: no amanhecer (Ignira apagada) não pode haver ouro nenhum."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [99.4, 103.0, 105.4]   # ASSINATURA: o gesto de Aurin e o reflexo atrasado; o nome trocado; o vidro se partindo
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'menu-recusado': span(4.4, 18, .2), 'retrato-dilema': span(8.2, 12, .7), 'pan-consequencias': span(17.2, 16, .7), 'silencio-brasa': span(31.4, 14, .2),
            'itens-mosaico': span(38.8, 14, .2), 'traco-do-anel': span(46.6, 16, .25), 'fronteira-arauto': span(55.6, 24, .2), 'prata-repele': span(65.6, 12, .2),
            'cipos-cobrem': span(68.6, 12, .2), 'estrelas-runa': span(72.3, 12, .15), 'subida-kael': span(75.4, 16, .2), 'brasa-desliza': span(86.7, 12, .1),
            'anel-acende': span(88.0, 16, .16), 'silencio-aurin': span(90.4, 14, .18), 'gesto-reflexo': span(98.2, 14, .12), 'nome-troca': span(101.6, 12, .1),
            'vidro-se-parte': span(104.3, 16, .12), 'inundacao-recolhe': span(105.7, 16, .13), 'amanhecer': span(108.0, 16, .4), 'final-vinheta': span(112.4, 16, .48)}
gold_t = 115.0   # quadro da pergunta, no amanhecer: Ignira está apagada; nenhum pixel de ouro
times = sorted(set(samples + keys + [gold_t] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in range(1, 16):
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
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['assinatura: o gesto e o reflexo atrasado · 99,4 s', 'REFLEXO DE AURIN · 103,0 s', 'o vidro se parte · 105,4 s'])
prev = M['previous_episodes']
refs = [P / 'contact-sheet.jpg', LIB / 'styles/pixel-rpg/poster.jpg', prev[0]['proof'], prev[1]['proof']]
sheet(refs, 'comparacao.jpg', 2, 540, ['Atual (folha de contato)', 'Demo pixel-rpg (poster)', prev[0]['slug'], prev[1]['slug']])
for name, tt in critical.items():
    sheet([f(t) for t in tt], f'strips/{name}.jpg', min(8, len(tt)), 180, [f'{t:.2f}' for t in tt])
# cor protegida medida nos índices do framebuffer (tools/goldcheck.mjs): onde o ouro (38–41) aparece em cada quadro da folha;
# depois que a brasa sai de Ignira (87,75 s), o close do amanhecer (109,0 s) e o quadro da pergunta não podem ter ouro nenhum
gc = json.loads(run([ENV['node'], P / 'tools/goldcheck.mjs', LIB, P, *[f'{x:.3f}' for x in samples + [109.0, gold_t]]]).stdout.strip().splitlines()[-1])
fin_ok = gc[-1]['count'] == 0 and gc[-2]['count'] == 0
write('validation/gold-check.json', {'frames': gc, 'final_t': gold_t, 'final_no_gold': fin_ok, 'insert_t': 109.0})
print('ouro: quadros com ouro', [g['t'] for g in gc if g['count']], '; amanhecer sem ouro:', fin_ok)
src = ['timeline.json', 'outro.json', 'index.html', 'tools/goldcheck.mjs', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js', 'grupo.js', 'sheet2.js', 'ceu.js', 'sheet3.js', 'muralha.js', 'sheet4.js', 'avesso.js', 'sheet5.js', 'coroa.js', 'sheet6.js', 'aurin.js', 'sheet7.js', 'registros.js', 'sheet8.js', 'santuario.js', 'sheet9.js', 'desfecho.js', 'sheet10.js']] + ['falas-texto.json']
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'gold_frame': gold_t, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folhas de modelo em stills/ref.')
