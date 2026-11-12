"""Storyboard do Capítulo 10 (pedido pelo usuário): planos-chave renderizados com o código real (timeline provisória, ?sb=1),
em folha única com número do plano, tempo, enquadramento e fala. Também renderiza a folha de modelo ?sheet=15 (o desfecho)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

SHOTS = [
    (2.0, '1 · 0–8 s · A ESCOLHA SUSPENSA', 'Contraplano: Kael de frente, dividido pelas duas luzes da janela; título.', 'N: No Santuário de Aurin, a escolha ainda esperava por Kael.'),
    (6.6, '1 · O MENU RECUSADO', 'O menu volta; o cursor tenta os dois; Kael ergue Ignira e cancela (bip de erro).', 'Kael: Nenhum dos dois.'),
    (13.0, '2 · 8–17 s · O DILEMA', 'Retrato grande de Kael, metade em cada luz; dúvida → recusa.', 'Kael: Salvar um mundo não pode ser condenar alguém.'),
    (22.5, '3 · 17–29 s · AS CONSEQUÊNCIAS', 'De lado, pan → de quem fala até Kael no degrau.', 'Thessa: Minha família errou. Esse erro não decide por nós.'),
    (33.4, '4 · 29–35 s · A PERGUNTA', 'Close: Ignira erguida na costura da janela; silêncio; a brasa responde.', 'Ignira: Aurin estava sozinha.'),
    (40.6, '5 · 35–46 s · ITENS', 'Janela de ITENS; o registro rasgado abre por mosaico: mãos em círculo sobre o sinal.', 'Iros: Nos registros, os guardiões fizeram um círculo sobre o sinal.'),
    (44.5, '5 · O SOL VAZIO', 'O escudo de Thessa: o sinal com o centro vazio.', 'Thessa: E o meu sol tem o centro vazio.'),
    (48.8, '6 · 46–55 s · O ANEL', 'De cima: Iros traça o anel com a luz azul; os quatro tomam os lugares.', 'Iros: Um anel sem ninguém no centro! A fronteira pode ser um círculo.'),
    (59.8, '7 · 55–63 s · A FRONTEIRA CEDE', 'A janela vira toda Avesso; a câmera sobe até o Arauto. ARAUTO RUBRO · HP ?????', 'Thessa: Ele voltou.'),
    (66.6, '8 · 63–79 s · PRATA', 'Fendas em volta do anel; Thessa repele os Rasgados.', 'Thessa: Ninguém atravessa este círculo! · REPELIDOS!'),
    (70.4, '8 · SEIVA', 'Nara cobre as fendas com cipós.', 'Nara: Seiva sobre as fendas! · FENDAS COBERTAS!'),
    (73.2, '8 · ESTRELAS', 'Iros conta os pulsos; a janela pisca para as estrelas e a runa prende o grande.', 'Iros: No próximo pulso, haverá estrelas. Agora! · SOMBRA PRESA!'),
    (77.2, '8 · CAMINHO ABERTO', 'Kael sobe os três degraus com Ignira acesa; o grande se desfaz.', 'Kael: Segurem firme! Eu levo a luz!'),
    (84.0, '9 · 79–88 s · A ÚLTIMA BRASA', 'A lâmina desce até a cinza fria.', 'Ignira: Estou pronta, Kael.'),
    (87.2, '9 · A BRASA DESLIZA', 'A brasa sai do engaste e desliza pela lâmina até a cinza; o engaste fica vazio.', 'Kael: Obrigado, Ignira.'),
    (89.6, '10 · 88–100 s · O ANEL ACESO', 'O ouro desce os degraus e fecha o anel; as fendas fecham.', '(sem fala) · depois, silêncio real'),
    (92.3, '10 · AURIN', 'A coluna dourada vira Aurin, de pé no degrau, nas cores verdadeiras.', 'Aurin (texto): Mil anos sozinha.'),
    (99.3, '10 · O GESTO', 'Aurin ergue a mão; na metade do Avesso, o Arauto repete o gesto com atraso.', 'Kael: Desta vez, ninguém fica sozinho.'),
    (103.2, '11 · 100–108 s · O REFLEXO', 'A janela de inimigo troca o nome: REFLEXO DE AURIN.', 'Iros: Ele repete o gesto dela! É o reflexo de Aurin!'),
    (105.3, '11 · O VIDRO SE PARTE', 'Aurin agradece e se desfaz; a máscara racha; o Arauto se parte.', 'Aurin (texto): Obrigada, Kael.'),
    (106.3, '11 · A ÚLTIMA LUZ', 'A luz dourada inunda o Santuário pela última vez; a janela vira um céu só.', '—'),
    (107.6, '11 · O ANEL FICA', 'A câmera desce: o anel aceso no piso, centro vazio, sem geada.', '—'),
    (109.6, '12 · 108–120 s · IGNIRA APAGADA', 'Ignira nas mãos de Kael: engaste vazio, luz do sol na lâmina; a luva aberta.', 'N: Ao amanhecer, o futuro já não dependia de uma só pessoa.'),
    (115.0, '12 · O AMANHECER', 'Os quatro de costas no patamar; sem ouro no quadro. Vinheta em 117 s.', 'Pergunta: E você, deixaria alguém salvar o mundo sozinho?'),
    (0.0, 'FOLHA 15 · O DESFECHO', 'Aurin presente; o Arauto com a mão espelhada e rachando; Ignira com e sem a brasa; o anel aceso; ITENS; retrato grande; amanhecer.', '(referência da série)'),
]
out = P / 'storyboard'
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t, *_ in SHOTS if t > 0], '--q', 'sb=1', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'p_'])
run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', 'sheet=15', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'sheet15_'])
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 19); fr = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 17); fi = ImageFont.truetype('C:/Windows/Fonts/ariali.ttf', 17)
cols, w = 4, 300; h = round(1920 * w / 1080); cap = 112; nrows = (len(SHOTS) + cols - 1) // cols
cv = Image.new('RGB', (cols * w + (cols + 1) * 14, 70 + nrows * (h + cap + 14)), '#101214'); d = ImageDraw.Draw(cv)
d.text((14, 16), 'A Última Chama de Eldoria · Capítulo 10: A Última Chama — storyboard (código real, timeline provisória)', font=fb, fill='#F2E9D8')
d.text((14, 42), 'Falas provisórias (ROTEIRO-EDITAVEL.md). Folha de modelo em storyboard/folha-desfecho-cap10.jpg.', font=fr, fill='#B8B2A6')


def wrap(s, f, maxw):
    res, cur = [], ''
    for word in s.split():
        nxt = (cur + ' ' + word).strip()
        if d.textlength(nxt, font=f) > maxw and cur: res.append(cur); cur = word
        else: cur = nxt
    return res + [cur]


for i, (t, head, act, line) in enumerate(SHOTS):
    x, y = 14 + (i % cols) * (w + 14), 70 + (i // cols) * (h + cap + 14)
    src = out / 'planos' / (f'p_{t:.2f}.jpg' if t > 0 else 'sheet15_0.jpg'); im = ImageOps.contain(Image.open(src).convert('RGB'), (w, h), Image.LANCZOS); cv.paste(im, (x, y))
    yy = y + h + 6; d.text((x, yy), head, font=fb, fill='#F2C14E'); yy += 24
    for ln in wrap(act, fr, w)[:3]: d.text((x, yy), ln, font=fr, fill='#EDE8DF'); yy += 20
    for ln in wrap(line, fi, w)[:2]: d.text((x, yy), ln, font=fi, fill='#9FC7E8'); yy += 20
cv.save(out / 'storyboard-cap10.jpg', quality=90)
Image.open(out / 'planos' / 'sheet15_0.jpg').convert('RGB').save(out / 'folha-desfecho-cap10.jpg', quality=92)
print('storyboard:', out / 'storyboard-cap10.jpg', cv.size)
