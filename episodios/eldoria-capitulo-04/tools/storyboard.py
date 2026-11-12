"""Storyboard do Capítulo 4 (pedido pelo usuário): 9 planos-chave renderizados com o código real (timeline provisória, ?sb=1),
em folha única com número do plano, tempo, enquadramento e fala. Também renderiza a folha de modelo ?sheet=6 (Thessa e a muralha)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

SHOTS = [
    (5.4, '1 · 0–9 s · PROFUNDIDADE FRONTAL', 'Os três vêm em direção à câmera pelo desfiladeiro tremido de calor.', 'N: Seguindo a pista de Céu-Alto… · Iros: "O ponto fica além da muralha!"'),
    (16.6, '2 · 9–19 s · INCLINAÇÃO ↓ + TÍTULO', 'A câmera desce pela torre do portão até os três, pequenos, no portão.', 'N: Ali se erguia a Muralha de Pedrarrubra…'),
    (29.0, '4 · 27–39 s · CONTRA-PLONGÉE + FICHA', 'A lança barra o caminho; ficha de personagem de Thessa (HP/MP).', 'Thessa: "Ninguém sobe na muralha ao entardecer."'),
    (42.2, '5 · 39–48 s · BRASA → RETRATOS', 'A brasa de Ignira pulsa; Thessa reconhece a espada e desvia o rosto.', 'Thessa: "Essa brasa… Onde achou essa espada?"'),
    (53.7, '6 · 48–56 s · PLONGÉE, A LUZ MUDA', 'A luz vermelha entra entre as sombras; Iros marca três pontos.', 'Iros: "Três pontos! É ali que as fendas vão abrir!"'),
    (61.4, '7 · 56–64 s · GERAL DE BAIXO', 'As fendas abrem nos pontos; os Rasgados escalam a muralha.', 'Thessa: "Escudos à frente!"'),
    (74.95, '8 · 64–80 s · BATALHA (ASSINATURA)', 'Escudo de prata repele; cipó de seiva; Kael desce pelo cipó: risco dourado.', 'Iros: "Última luz! Agora, Kael!"'),
    (84.3, '9 · 80–89 s · INSERTO → MATCH CUT', 'Sinal dos guardiões na pedra → sol do escudo de Thessa (centro vazio).', 'Iros: "Esse é o sinal dos guardiões do Santuário!"'),
    (98.0, '10 · 89–105 s · OS QUATRO, NOITE', 'Thessa entra no grupo; os quatro diante da muralha; a escuridão ao sul.', 'Pergunta: E você, confiaria em quem guarda segredos?'),
]
out = P / 'storyboard'
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t, *_ in SHOTS], '--q', 'sb=1', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'p_'])
run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', 'sheet=6', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'sheet6_'])
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 19); fr = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 17); fi = ImageFont.truetype('C:/Windows/Fonts/ariali.ttf', 17)
cols, w = 3, 360; h = round(1920 * w / 1080); cap = 112
cv = Image.new('RGB', (cols * w + (cols + 1) * 14, 70 + 3 * (h + cap + 14)), '#101214'); d = ImageDraw.Draw(cv)
d.text((14, 16), 'A Última Chama de Eldoria · Capítulo 4: A Muralha — storyboard (código real, timeline provisória)', font=fb, fill='#F2E9D8')
d.text((14, 42), 'Falas provisórias: a timeline final sai das tomadas de voz. Folha de modelo de Thessa em storyboard/folha-modelo-cap4.jpg.', font=fr, fill='#B8B2A6')


def wrap(s, f, maxw):
    res, cur = [], ''
    for word in s.split():
        nxt = (cur + ' ' + word).strip()
        if d.textlength(nxt, font=f) > maxw and cur: res.append(cur); cur = word
        else: cur = nxt
    return res + [cur]


for i, (t, head, act, line) in enumerate(SHOTS):
    x, y = 14 + (i % cols) * (w + 14), 70 + (i // cols) * (h + cap + 14)
    im = ImageOps.contain(Image.open(out / 'planos' / f'p_{t:.2f}.jpg').convert('RGB'), (w, h), Image.NEAREST); cv.paste(im, (x, y))
    yy = y + h + 6; d.text((x, yy), head, font=fb, fill='#F2C14E'); yy += 24
    for ln in wrap(act, fr, w)[:2]: d.text((x, yy), ln, font=fr, fill='#EDE8DF'); yy += 20
    for ln in wrap(line, fi, w)[:2]: d.text((x, yy), ln, font=fi, fill='#9FC7E8'); yy += 20
cv.save(out / 'storyboard-cap4.jpg', quality=92)
sh = next((out / 'planos').glob('sheet6_*.jpg'))
Image.open(sh).convert('RGB').resize((540, 960), Image.NEAREST).save(out / 'folha-modelo-cap4.jpg', quality=92)
print('storyboard:', out / 'storyboard-cap4.jpg', cv.size)
