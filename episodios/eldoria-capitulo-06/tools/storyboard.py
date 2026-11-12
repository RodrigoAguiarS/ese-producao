"""Storyboard do Capítulo 6 (pedido pelo usuário): planos-chave renderizados com o código real (timeline provisória, ?sb=1),
em folha única com número do plano, tempo, enquadramento e fala. Também renderiza as folhas de modelo ?sheet=9 (o Arauto) e ?sheet=10 (Vau-do-Ferro e interface)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

SHOTS = [
    (6.8, '1 · 0–9 s · O RETORNO + TÍTULO', 'Travelling à direita: o arenito de Pedrarrubra vira capim; meio-dia; título por dissolução Bayer.', 'N: De volta a Eldoria, os quatro seguiam para o norte.'),
    (12.9, '2 · 9–18 s · A HORA VERMELHA', 'Contra-plongée fixo: a paleta passa ao vermelho em 4 degraus e volta; RELÓGIO DO CÉU de Iros.', 'Iros: Luz vermelha? Ao meio-dia?'),
    (21.3, '3 · 18–26 s · O VALE VERMELHO', 'De costas na crista, avanço lento: só o vale de Vau-do-Ferro está tingido de vermelho.', 'Iros: O vermelho está descendo sobre aquele vale.'),
    (29.1, '4 · 26–34 s · A DECISÃO', 'Close do retrato de Kael (84 px); menu IR AGORA · ESPERAR: o cursor não hesita.', 'Kael: Odrin e Lia estão lá. Eu vou agora.'),
    (42.6, '5 · 34–45 s · VAU-DO-FERRO', 'A câmera desce das chaminés à rua; Odrin (tipoia) apaga a forja; vapor; Lia corre para Kael.', 'Thessa: Joguem água nas forjas! Brasa é luz vermelha!'),
    (51.4, '6 · 45–54 s · ALÉM DA PONTE', 'Do telhado: as fendas abrem em fila na margem leste, uma por tempo; panorâmica à direita.', 'Iros: Elas abrem em fila… como se alguém as guiasse.'),
    (61.3, '7 · 54–66 s · A PONTE', 'Batalha de perfil na ponte de três arcos: prata de Thessa, cipó de Nara puxa Lia, golpe dourado de Kael.', 'Kael: Lia! Atrás de mim!'),
    (64.6, '7 · OS MORADORES A SALVO', 'DESFEITOS! · MORADORES A SALVO! 12/12 (os 12 do Cap. 1).', 'N: O ouro de Ignira abriu caminho para os moradores.'),
    (70.5, '8 · 66–77 s · REVELAÇÃO (degrau 2 de 4)', 'O céu escurece; a figura surge das nuvens só por troca de tabela; os Rasgados param e olham.', '(silêncio real antes; pulso grave de vidro)'),
    (73.4, '8 · ASSINATURA · O ARAUTO RUBRO', 'Degrau 4: manto de nuvem escurecida, máscara de vidro negro sem rosto, coroa de nove espinhos.', 'N: Entre as nuvens, surgiu o Arauto Rubro.'),
    (83.6, '9 · 77–87 s · IGNIRA CONTRA A COROA', 'Vista de chefe: a coluna dourada chega à coroa e se espalha no vidro; HP ?????.', 'Kael: Fiquem perto de mim!'),
    (85.9, '9 · NÃO SE DESFEZ!', 'O ouro escorre do vidro; nada muda no Arauto; as fendas se agitam.', 'Kael: A luz não o desfaz…'),
    (89.0, '10 · 87–97 s · ENTRE AS SOMBRAS', 'Plano geral: a figura volta a ser nuvem (tabela regride); a coroa some por último.', 'N: Então, o Arauto sumiu entre as sombras.'),
    (100.9, '11 · 97–110 s · O SILÊNCIO DE IGNIRA', 'Kael pergunta; a caixa de Ignira abre e só mostra "…" (sem voz; silêncio real).', 'Kael: Ignira… o que ele quer?'),
    (105.0, '11 · GERAL NOTURNO + PERGUNTA', 'A ponte refletida no rio, os quatro parados de costas, brilhos de vidro caindo; vinheta em 107 s.', 'Pergunta: E você, encararia uma ameaça que agora tem rosto?'),
]
out = P / 'storyboard'
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t, *_ in SHOTS], '--q', 'sb=1', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'p_'])
for n in (9, 10):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', f'sheet={n}', '--size', '1080x1920', '--out', out / 'planos', '--prefix', f'sheet{n}_'])
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 19); fr = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 17); fi = ImageFont.truetype('C:/Windows/Fonts/ariali.ttf', 17)
cols, w = 3, 360; h = round(1920 * w / 1080); cap = 112; nrows = (len(SHOTS) + cols - 1) // cols
cv = Image.new('RGB', (cols * w + (cols + 1) * 14, 70 + nrows * (h + cap + 14)), '#101214'); d = ImageDraw.Draw(cv)
d.text((14, 16), 'A Última Chama de Eldoria · Capítulo 6: A Coroa de Vidro — storyboard (código real, timeline provisória)', font=fb, fill='#F2E9D8')
d.text((14, 42), 'Falas provisórias: a timeline final sai das tomadas de voz. Folhas de modelo em storyboard/folha-arauto-cap6.jpg e folha-vila-cap6.jpg.', font=fr, fill='#B8B2A6')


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
cv.save(out / 'storyboard-cap6.jpg', quality=92)
Image.open(next((out / 'planos').glob('sheet9_*.jpg'))).convert('RGB').resize((540, 960), Image.NEAREST).save(out / 'folha-arauto-cap6.jpg', quality=92)
Image.open(next((out / 'planos').glob('sheet10_*.jpg'))).convert('RGB').resize((540, 960), Image.NEAREST).save(out / 'folha-vila-cap6.jpg', quality=92)
print('storyboard:', out / 'storyboard-cap6.jpg', cv.size)
