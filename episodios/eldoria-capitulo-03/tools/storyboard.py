"""Storyboard do Capítulo 3 (pedido pelo usuário): 9 planos-chave renderizados com o código real (timeline provisória, ?sb=1),
em folha única com número do plano, tempo, enquadramento e fala. Também renderiza a folha de modelo ?sheet=5 (Iros e o céu)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

SHOTS = [
    (1.5, '1 · 0–9 s · CLOSE → LATERAL', 'Astrolábio de Iros gira e trava; mosaico para a saída do Bosque de Velin.', 'Kael e Nara deixaram o Bosque de Velin, guiados por Iros.'),
    (13.0, '2 · 9–18 s · GERAL FIXO (LAPSO)', 'Crista das colinas; o sol cruza o céu; paleta manhã → tarde → dourada.', 'Por colinas sem fim, Iros os levou de volta para casa.'),
    (24.5, '3 · 18–27 s · GRUA SOBRE A CRISTA', 'A torre surge atrás do capim; cúpula de cobre, telescópio; título.', 'No alto da colina, erguia-se o Observatório de Céu-Alto.'),
    (32.0, '4 · 27–38 s · CORTE VERTICAL', 'Iros em casa: corre escada acima, quase derruba o globo.', 'Iros: "Bem-vindos a Céu-Alto!" · Nara: "Ele sempre fala assim?"'),
    (50.0, '5–6 · 38–56 s · DE CIMA → OCULAR', 'Registros dos eclipses; na ocular, a marca vermelha fora das previstas.', 'O eclipse tinha chegado anos antes da hora.'),
    (61.4, '7 · 56–63 s · GERAL, PALETA MUDA', 'O poente inunda tudo de vermelho; fendas; Rasgados (um grande).', 'Então o sol se pôs vermelho, e a luz abriu novas fendas.'),
    (74.0, '8 · 63–78 s · BATALHA (ASSINATURA)', 'Sol some → noite; 1ª estrela; telescópio → runa prende o grande; ouro desfaz.', 'Quando o sol sumiu, a primeira estrela acendeu a runa de Iros.'),
    (85.0, '9 · 78–88 s · MAPA → PONTO', 'Duas linhas (Céu-Alto e Vau-do-Ferro) se cruzam ao sul.', 'Iros: "Foi provocado. Daqui."'),
    (99.5, '10 · 88–105 s · CÚPULA → NOITE', 'Iros: "Eu vou com vocês."; os três descem; ponto vermelho ao sul.', 'E, ao sul, algo já esperava por eles. · Pergunta + vinheta'),
]
out = P / 'storyboard'
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t, *_ in SHOTS], '--q', 'sb=1', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'p_'])
run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', 'sheet=5', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'sheet5_'])
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 19); fr = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 17); fi = ImageFont.truetype('C:/Windows/Fonts/ariali.ttf', 17)
cols, w = 3, 360; h = round(1920 * w / 1080); cap = 112
cv = Image.new('RGB', (cols * w + (cols + 1) * 14, 70 + 3 * (h + cap + 14)), '#101214'); d = ImageDraw.Draw(cv)
d.text((14, 16), 'A Última Chama de Eldoria · Capítulo 3: O Céu-Alto — storyboard (código real, timeline provisória)', font=fb, fill='#F2E9D8')
d.text((14, 42), 'Narração provisória: a timeline final sai das tomadas de voz. Folha de modelo de Iros e do céu em storyboard/folha-modelo-cap3.jpg.', font=fr, fill='#B8B2A6')


def wrap(s, f, maxw):
    out, cur = [], ''
    for word in s.split():
        nxt = (cur + ' ' + word).strip()
        if d.textlength(nxt, font=f) > maxw and cur: out.append(cur); cur = word
        else: cur = nxt
    return out + [cur]


for i, (t, head, act, line) in enumerate(SHOTS):
    x, y = 14 + (i % cols) * (w + 14), 70 + (i // cols) * (h + cap + 14)
    im = ImageOps.contain(Image.open(out / 'planos' / f'p_{t:.2f}.jpg').convert('RGB'), (w, h), Image.NEAREST); cv.paste(im, (x, y))
    yy = y + h + 6; d.text((x, yy), head, font=fb, fill='#F2C14E'); yy += 24
    for ln in wrap(act, fr, w)[:2]: d.text((x, yy), ln, font=fr, fill='#EDE8DF'); yy += 20
    for ln in wrap(line, fi, w)[:2]: d.text((x, yy), ln, font=fi, fill='#9FC7E8'); yy += 20
cv.save(out / 'storyboard-cap3.jpg', quality=92)
sh = Image.open(out / 'planos' / 'sheet5_0.00.jpg' if (out / 'planos' / 'sheet5_0.00.jpg').exists() else out / 'planos' / 'sheet5_0.jpg').convert('RGB')
sh.resize((540, 960), Image.NEAREST).save(out / 'folha-modelo-cap3.jpg', quality=92)
print('storyboard:', out / 'storyboard-cap3.jpg', cv.size)
