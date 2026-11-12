"""Provas reais do código do Capítulo 3: 3 quadros-estilo (o plano-assinatura incluído), 2 quadros por cena, comparação com o poster do demo
pixel-rpg e os dois episódios anteriores (Caps. 2 e 1), tiras de 0,1–0,3 s dos trechos críticos (travas do astrolábio, lapso de tempo,
grua, Iros na escada, ocular, inundação vermelha, Rasgados surgindo, redemoinho, golpes, Nara protege, pôr do sol e volta da noite,
feixe e runa, flechas, golpe dourado, linhas do mapa, mosaico no ponto, fecho da cúpula, inclinação final e vinheta) e as folhas de
modelo da série (1–4) e do capítulo (5). Mede a cor protegida: ouro só onde está Ignira (brasa no ombro de Kael no quadro final)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

T = read('timeline.json')
samples = []
for s in T['scenes']:
    end = min(s['t1'], T['outro']['t0'])
    samples += [round(s['t0'] + min(1.6, (end - s['t0']) * .25), 3), round(s['t0'] + (end - s['t0']) * .74, 3)]
keys = [1.9, 61.4, 73.6]   # astrolábio travando; o poente vermelho com o Rasgado grande; assinatura: estrela → telescópio → runa
span = lambda a, n, d=.2: [round(a + i * d, 3) for i in range(n)]
critical = {'astrolabio-travas': span(.2, 14, .2), 'lapso-colinas': span(9.2, 16, .55), 'grua-torre': span(18.2, 16, .3), 'iros-escada': span(28.6, 16, .3),
            'ocular-fora-de-hora': span(48.4, 10, .1), 'poente-vermelho': span(56.0, 16, .2), 'rasgados-surgem': span(59.3, 14, .2), 'redemoinho': span(61.8, 8, .15),
            'golpe-1': span(64.4, 10, .15), 'nara-protege': span(68.8, 12, .1), 'por-do-sol-noite': span(70.9, 14, .1), 'feixe-runa': span(72.4, 14, .1),
            'flechas-azuis': span(74.0, 10, .1), 'golpe-dourado': span(75.5, 16, .15), 'linhas-mapa': span(78.8, 16, .3), 'mosaico-ponto': span(83.3, 10, .1),
            'cupula-fecha': span(91.4, 10, .2), 'inclinacao-final': span(96.5, 10, .15), 'final-vinheta': span(101.4, 12, .3)}
gold_t = 95.0
times = sorted(set(samples + keys + [gold_t] + [x for v in critical.values() for x in v]))
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times], '--size', '1080x1920', '--out', P / 'stills/proof', '--prefix', 'f_'])
for k in (1, 2, 3, 4, 5):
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
sheet([f(t) for t in keys], 'style-proof.jpg', 3, 360, ['astrolábio · 1,9 s', 'poente vermelho · 61,4 s', 'assinatura: estrela e runa · 73,6 s'])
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
src = ['timeline.json', 'outro.json', 'falas-texto.json', 'index.html', 'tools/goldcheck.mjs', 'src/main.js', 'src/film.js', 'src/world.js'] + [f'src/serie/{x}' for x in ['px.js', 'font.js', 'ui.js', 'chars.js', 'sheet.js', 'grupo.js', 'sheet2.js', 'ceu.js', 'sheet3.js']]
outputs = ['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg'] + [f'strips/{x}.jpg' for x in critical]
write('validation/proof-index.json', {'samples': samples, 'style_frames': keys, 'gold_frame': gold_t, 'critical_strips': critical,
                                      'source_hashes': {x: sha(P / x) for x in src}, 'outputs': {x: sha(P / x) for x in outputs}})
print('Provas reais:', len(samples), 'quadros;', len(keys), 'quadros-estilo;', len(critical), 'tiras críticas; folhas de modelo em stills/ref.')
