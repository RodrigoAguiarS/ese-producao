"""Storyboard de 10 cenas com quadros reais do código (still.mjs), legenda com nº, enquadramento, duração e fala."""
from PIL import Image, ImageDraw, ImageFont
from common import *

T = read('timeline.json')
SHOTS = [  # (instante-chave relativo ao início da cena, enquadramento / câmera)
    (.2, 'Close na LUA II travada > pull-back; scan revela Terra e Lua'),
    (6.5, 'Topo > push-in no eixo; oceano abre em 2 bojos (explode)'),
    (7.0, 'Perfil de costa; maré = soma; gráfico + loupe do alinhamento'),
    (5.5, 'Contra-plongée sob a cúpula; fases; eclipse total (silêncio)'),
    (3.0, 'Médio quase estático; luar ×4,6; coruja e roedor'),
    (6.0, 'Topo > 3/4 orbitando o eixo; rastros e conjunções'),
    (3.0, 'Manguezal em corte; faixas explodidas; loupe da rotação'),
    (7.4, 'Perfil baixo; migração; silêncio > trava 3:1 + glitch'),
    (6.0, 'Três pads (frame in frame): estável / colisão / ejeção'),
    (7.0, 'Crane para trás; power-down; pergunta; vinheta oficial'),
]
times = [round(s['t0'] + SHOTS[i][0], 3) for i, s in enumerate(T['scenes'])]
times[3] = 34.2; extra = 36.6   # S4 inclui o plano-assinatura (sombra)
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{x:.3f}' for x in times + [extra]], '--size', '1080x1920', '--out', P / 'stills/storyboard', '--prefix', 'sb_'])
F = lambda n: ImageFont.truetype(str(P / 'assets/fonts/Rajdhani-SemiBold.ttf'), n)
w, h, cap = 360, 640, 170
cv = Image.new('RGB', (5 * w, 2 * (h + cap)), '#0b0910'); d = ImageDraw.Draw(cv)
for i, s in enumerate(T['scenes']):
    im = Image.open(P / 'stills/storyboard' / f'sb_{times[i]:.3f}.jpg').resize((w, h))
    if i == 3:   # meia-tela: eclipse + sombra
        im2 = Image.open(P / 'stills/storyboard' / f'sb_{extra:.3f}.jpg').resize((w, h)); im.paste(im2.crop((w // 2, 0, w, h)), (w // 2, 0)); ImageDraw.Draw(im).line([(w // 2, 0), (w // 2, h)], fill='#c9b8ff', width=2)
    x, y = i % 5 * w, i // 5 * (h + cap); cv.paste(im, (x, y))
    lines = [c['text'] for c in T['cues'] if c['scene'] == s['id']]
    d.text((x + 10, y + h + 6), f"{i + 1:02d} · {s['title']} · {s['t1'] - s['t0']:.1f} s ({s['t0']:.1f}–{s['t1']:.1f})", font=F(19), fill='#e9e4ff')
    txt = SHOTS[i][1]; d.text((x + 10, y + h + 32), txt[:44], font=F(15), fill='#b9a8ff'); d.text((x + 10, y + h + 50), txt[44:], font=F(15), fill='#b9a8ff')
    yy = y + h + 74
    for ln in lines:
        words, cur = ln.split(), ''
        for wd in words:
            if len(cur + ' ' + wd) > 46: d.text((x + 10, yy), cur, font=F(15), fill='#ffffff'); yy += 17; cur = wd
            else: cur = (cur + ' ' + wd).strip()
        d.text((x + 10, yy), cur, font=F(15), fill='#ffffff'); yy += 19
cv.save(P / 'storyboard.jpg', quality=90)
write('validation/storyboard-index.json', {'times': times, 'signature_extra': extra, 'source_hashes': {x: sha(P / x) for x in ['src/film.js', 'src/geo.js', 'timeline.json']}})
print('storyboard.jpg', cv.size)
