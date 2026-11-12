"""Storyboard do Capítulo 8 (pedido pelo usuário): planos-chave renderizados com o código real (timeline provisória, ?sb=1),
em folha única com número do plano, tempo, enquadramento e fala. Também renderiza a folha de modelo ?sheet=13 (os registros)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

SHOTS = [
    (3.6, '1 · 0–9 s · ABERTURA', 'Desce da abóbada escura pelo rosto liso da estátua; título.', 'N: Depois de conhecer o segredo de Aurin, Kael não conseguia descansar.'),
    (7.6, '1 · KAEL SENTADO', 'Kael no pé do pedestal, aperta a luva; Ignira cravada é a única luz.', 'Kael: Se a Chama é ela… o que viemos salvar?'),
    (11.8, '2 · 9–19 s · OS REGISTROS', 'Rolagem à direita pelos nichos; Iros toca os glifos da porta sob um nicho.', 'Iros: Este nicho tem os glifos da porta!'),
    (16.5, '2 · A FOLHA', 'O fundo do nicho desce; o estojo com rolos. Inserto sépia: lua vermelha, braseiro, a Chama riscada.', 'Iros: Lua vermelha. Chama apagada. Foi planejado!'),
    (25.2, '3 · 19–29 s · OS SINAIS', 'Desce pela folha: quatro sinais dos guardiões e, embaixo, um de centro vazio.', 'Iros: Os sinais dos guardiões… e este, de centro vazio.'),
    (26.6, '3 · MATCH CUT', 'O sinal vira o sol do escudo de Thessa, na mesma posição de tela; a manopla o cobre.', 'Nara: É o sol do seu escudo, Thessa.'),
    (31.0, '4 · 29–38 s · O CONFRONTO', 'Perfil travado diante do nicho aberto; Ignira cravada entre os dois.', 'Kael: Sua família era dos guardiões?'),
    (34.6, '4 · A MENTIRA', '"Não." — a luz encolhe e o quadro inteiro perde um degrau de paleta.', 'Thessa: Não. / N: Thessa mentiu. E todos perceberam.'),
    (44.5, '5 · 38–48 s · A LINHAGEM', 'Frontal sobre os ombros: ela solta a lança, ajoelha e pousa o escudo.', 'Thessa: Eu escondi. Tive medo de perder a confiança de vocês.'),
    (50.0, '6 · 48–62 s · PEDAÇOS', 'Visto de cima: o escudo no chão, as mãos dela escorregam.', 'Thessa: …Os meus ajudaram a apagar a Chama.'),
    (56.9, '6 · ASSINATURA', 'Os pedaços chegam: lua, encapuzados sem rosto, mãos no sinal, braseiro sozinho.', 'Thessa: Queriam salvar alguém.'),
    (59.6, '6 · O RASGO', 'O pedaço do centro não chega: silêncio real sobre o buraco.', 'Kael: Salvar quem? · (silêncio) · Thessa: Eu não sei.'),
    (68.6, '7 · 62–72 s · O CONFLITO', 'Kael se afasta até a escada; a câmera corre à esquerda; THESSA apaga na janela.', 'Kael: Vocês colocaram Eldoria inteira em perigo!'),
    (76.0, '8 · 72–81 s · NARA', 'Nara entra no meio de braços abertos; Iros lê os rolos.', 'Nara: Chega! Divididos, somos presa fácil.'),
    (80.0, '8 · KAEL OLHA', 'Kael aperta a luva e se vira; THESSA para no prata.', 'Nara: Desconfiei dela. Mas ela nunca nos deixou cair.'),
    (85.5, '9 · 81–91 s · O MAPA', 'Sobe pelo mapa; a mão-cursor segue as marcas, que acendem.', 'Iros: As marcas dos guardiões levam ao Santuário de Aurin.'),
    (89.5, '9 · O SANTUÁRIO', 'No alto, o braseiro e o sinal dos guardiões.', 'Kael: Lá, vamos ver o que aconteceu.'),
    (93.6, '10 · 91–100 s · THESSA GUIA', 'Ela prende o escudo e pega o mapa; Kael chega do escuro.', 'Thessa: Esconder foi escolha minha. Guiar vocês também será.'),
    (98.4, '10 · TOPO DA LISTA', 'THESSA volta à cor e sobe ao topo; THESSA GUIA O GRUPO; Kael recolhe Ignira.', 'Kael: Então vá na frente.'),
    (102.4, '11 · 100–115 s · DE COSTAS', 'Noite: os quatro de costas na crista, Thessa à frente junto da pedra-marco.', 'N: Naquela noite, os quatro partiram rumo às montanhas do norte.'),
    (109.6, '11 · AS MONTANHAS', 'A câmera sobe: as montanhas do norte com neve; a trilha de marcos; vinheta em 112 s.', 'Pergunta: E você, perdoaria uma mentira contada por medo?'),
    (0.0, 'FOLHA 13 · OS REGISTROS', 'Tinta sépia; sinal com chama × centro vazio × escudo; rolos, rasgo, encapuzados, pedra-marco, janela de grupo.', '(referência da série)'),
]
out = P / 'storyboard'
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t, *_ in SHOTS if t > 0], '--q', 'sb=1', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'p_'])
run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', 'sheet=13', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'sheet13_'])
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 19); fr = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 17); fi = ImageFont.truetype('C:/Windows/Fonts/ariali.ttf', 17)
cols, w = 4, 300; h = round(1920 * w / 1080); cap = 112; nrows = (len(SHOTS) + cols - 1) // cols
cv = Image.new('RGB', (cols * w + (cols + 1) * 14, 70 + nrows * (h + cap + 14)), '#101214'); d = ImageDraw.Draw(cv)
d.text((14, 16), 'A Última Chama de Eldoria · Capítulo 8: A Mentira de Thessa — storyboard (código real, timeline provisória)', font=fb, fill='#F2E9D8')
d.text((14, 42), 'Falas provisórias (ROTEIRO-EDITAVEL.md). Folha de modelo em storyboard/folha-registros-cap8.jpg.', font=fr, fill='#B8B2A6')


def wrap(s, f, maxw):
    res, cur = [], ''
    for word in s.split():
        nxt = (cur + ' ' + word).strip()
        if d.textlength(nxt, font=f) > maxw and cur: res.append(cur); cur = word
        else: cur = nxt
    return res + [cur]


for i, (t, head, act, line) in enumerate(SHOTS):
    x, y = 14 + (i % cols) * (w + 14), 70 + (i // cols) * (h + cap + 14)
    src = out / 'planos' / (f'p_{t:.2f}.jpg' if t > 0 else 'sheet13_0.jpg'); im = ImageOps.contain(Image.open(src).convert('RGB'), (w, h), Image.LANCZOS); cv.paste(im, (x, y))
    yy = y + h + 6; d.text((x, yy), head, font=fb, fill='#F2C14E'); yy += 24
    for ln in wrap(act, fr, w)[:3]: d.text((x, yy), ln, font=fr, fill='#EDE8DF'); yy += 20
    for ln in wrap(line, fi, w)[:2]: d.text((x, yy), ln, font=fi, fill='#9FC7E8'); yy += 20
cv.save(out / 'storyboard-cap8.jpg', quality=90)
Image.open(out / 'planos' / 'sheet13_0.jpg').convert('RGB').save(out / 'folha-registros-cap8.jpg', quality=92)
print('storyboard:', out / 'storyboard-cap8.jpg', cv.size)
