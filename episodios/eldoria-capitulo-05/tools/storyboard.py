"""Storyboard do Capítulo 5 (pedido pelo usuário): planos-chave renderizados com o código real (timeline provisória, ?sb=1),
em folha única com número do plano, tempo, enquadramento e fala. Também renderiza as folhas de modelo ?sheet=7 (o Avesso) e ?sheet=8 (figuras e interface)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

SHOTS = [
    (3.9, '1 · 0–10 s · O MAPA, DE CIMA', 'Cicatrizes de fenda ainda quentes; os quatro seguem os rastros (panorâmica descendente).', 'N: No dia seguinte, os quatro seguiram os rastros das fendas.'),
    (16.6, '2 · 10–20 s · A FENDA INCOMUM + TÍTULO', 'Travelling lateral pelas ruínas; a fenda estável tem uma paisagem dentro.', 'N: Entre as ruínas, uma fenda continuava aberta.'),
    (23.3, '3 · 20–29 s · DUAS CAMADAS', 'Leitura do astrolábio: os anéis coincidem; a linha de dither revela a mesma ruína, do lado de dentro.', 'Iros: Ela leva a outra camada do mundo, aqui mesmo.'),
    (33.0, '4 · 29–37 s · A LUZ DE IGNIRA', 'De costas no limiar; o cone dourado entra na fenda e acende o outro lado.', 'Ignira: Há um mundo do outro lado.'),
    (41.2, '5 · 37–45 s · A TRAVESSIA', 'Cada um entra na fresta: a parte do corpo dentro dela inverte a paleta (o ouro fica intacto).', 'Thessa: Eu fecho a fila.'),
    (44.6, '5 · ASSINATURA · O PRIMEIRO PASSO', 'Depois da troca de paleta e do silêncio: a bota de Kael toca o vidro negro; o anel de ondulação se abre.', '(sem fala; som abafado)'),
    (48.8, '6 · 45–55 s · O AVESSO (INCLINAÇÃO ↑)', 'A câmera sobe do vidro, com os reflexos, até a Muralha torcida e o céu de sangue.', 'Ignira: Este é o Avesso.'),
    (60.0, '7 · 55–65 s · EXPLORAÇÃO', 'Rolagem lateral: reflexos que atrasam, sombras instáveis, a Muralha torcida ao fundo.', 'Thessa: Aquela é a minha muralha… torcida.'),
    (74.8, '8 · 65–78 s · OS ESPECTROS', 'Se levantam do vidro; prata, seiva, "sem estrelas" e a cúpula dourada de Ignira.', 'Ignira: Fiquem na minha luz.'),
    (82.0, '9 · 78–86 s · A FENDA SE FECHA', 'De costas, em profundidade: a fresta afina e a cor lá fora anoitece.', 'Thessa: Voltem! Agora!'),
    (89.5, '10 · 86–97 s · A FUGA', 'Rolagem para a esquerda, acelerando; espectros esticados; a prata cobre a retaguarda.', 'Kael: Para a fenda! Corram!'),
    (100.6, '11 · 97–110 s · A PAREDE FINA', 'Eldoria ao anoitecer; Iros lê; o ar ondula; janela SEPARAÇÃO (barra quase vazia).', 'Iros: E a parede entre eles está fina.'),
    (104.0, '11 · GANCHO + PERGUNTA', 'Corte para o geral noturno: a faixa escura do sul e uma silhueta imóvel na crista.', 'Pergunta: E você, entraria no avesso do seu próprio mundo?'),
]
out = P / 'storyboard'
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t, *_ in SHOTS], '--q', 'sb=1', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'p_'])
for n in (7, 8):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', f'sheet={n}', '--size', '1080x1920', '--out', out / 'planos', '--prefix', f'sheet{n}_'])
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 19); fr = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 17); fi = ImageFont.truetype('C:/Windows/Fonts/ariali.ttf', 17)
cols, w = 3, 360; h = round(1920 * w / 1080); cap = 112; nrows = (len(SHOTS) + cols - 1) // cols
cv = Image.new('RGB', (cols * w + (cols + 1) * 14, 70 + nrows * (h + cap + 14)), '#101214'); d = ImageDraw.Draw(cv)
d.text((14, 16), 'A Última Chama de Eldoria · Capítulo 5: O Primeiro Passo no Avesso — storyboard (código real, timeline provisória)', font=fb, fill='#F2E9D8')
d.text((14, 42), 'Falas provisórias: a timeline final sai das tomadas de voz. Folhas de modelo em storyboard/folha-modelo-cap5.jpg e folha-figuras-cap5.jpg.', font=fr, fill='#B8B2A6')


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
    for ln in wrap(act, fr, w)[:3]: d.text((x, yy), ln, font=fr, fill='#EDE8DF'); yy += 20
    for ln in wrap(line, fi, w)[:2]: d.text((x, yy), ln, font=fi, fill='#9FC7E8'); yy += 20
cv.save(out / 'storyboard-cap5.jpg', quality=92)
Image.open(next((out / 'planos').glob('sheet7_*.jpg'))).convert('RGB').resize((540, 960), Image.NEAREST).save(out / 'folha-modelo-cap5.jpg', quality=92)
Image.open(next((out / 'planos').glob('sheet8_*.jpg'))).convert('RGB').resize((540, 960), Image.NEAREST).save(out / 'folha-figuras-cap5.jpg', quality=92)
print('storyboard:', out / 'storyboard-cap5.jpg', cv.size)
