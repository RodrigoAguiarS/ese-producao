"""Storyboard do Capítulo 9 (pedido pelo usuário): planos-chave renderizados com o código real (timeline provisória, ?sb=1),
em folha única com número do plano, tempo, enquadramento e fala. Também renderiza a folha de modelo ?sheet=13 (o Santuário)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

SHOTS = [
    (2.0, '1 · 0–9 s · A TRILHA GELADA', 'Subida em diagonal na nevasca; Thessa à frente, Kael por último e afastado.', 'N: Na manhã seguinte, a trilha dos guardiões subia pela neve.'),
    (7.6, '1 · KAEL ATRÁS', 'Kael aperta a luva, longe dos outros.', 'Kael: Você ainda nos deve muitas respostas, Thessa.'),
    (13.0, '2 · 9–18 s · A SUBIDA', 'De cima: zigue-zague na neve; as pedras-marco acendem; as sombras se alongam.', 'Nara: Poupem o fôlego. O ar está ficando fino.'),
    (19.0, '3 · 18–27 s · DE COSTAS', 'Os quatro pequenos no patamar nevado, ao pé da escadaria.', 'N: Nas montanhas do norte, o Santuário de Aurin surgiu…'),
    (25.4, '3 · O SANTUÁRIO', 'A câmera subiu: fachada de rocha branca, janela de oito raios, sem fumaça. Título.', 'Thessa: Nenhuma fumaça. Nenhuma luz.'),
    (31.4, '4 · 27–36 s · A COLUNATA', 'Rolagem à esquerda; o sinal dos guardiões em cada coluna; Kael leva Ignira como lanterna.', 'Iros: Sinais dos guardiões em todas as colunas!'),
    (35.0, '4 · O TOQUE', 'Thessa toca um sinal; a geada cai.', 'Thessa: Os meus guardavam este lugar.'),
    (43.9, '5 · 36–45 s · O BRASEIRO', 'Silêncio real; perfil do salão; Kael sobe um degrau; a brasa pulsa.', 'Kael: Foi aqui que a Chama ardeu por mil anos.'),
    (46.6, '6 · 45–54 s · A JANELA (Eldoria)', 'Contra-plongée travado: a janela mostra o crepúsculo com estrelas.', 'Nara: A janela! O céu ficou vermelho!'),
    (53.4, '6 · ASSINATURA (Avesso)', 'A janela pulsa para o céu do Avesso; o salão fica vermelho; as fendas abrem no piso.', 'N: E, sob a luz vermelha, as fendas se abriram.'),
    (58.8, '7 · 54–61 s · PREPARAÇÃO', 'Rasgados sobem; Thessa com o escudo à frente, Kael desembainha Ignira; janela de GRUPO.', 'Kael: Então guie. Eu cuido da luz.'),
    (60.1, '7 · REDEMOINHO', 'Redemoinho de encontro (a interface não gira).', '—'),
    (63.8, '8 · 61–82 s · PRATA', 'Thessa: a prata repele os Rasgados.', 'Thessa: Para trás, sombras! · REPELIDOS!'),
    (67.0, '8 · SEIVA', 'Nara: os cipós cobrem as fendas; a sombra das folhas as fecha.', 'Nara: A seiva faz sombra! Cubram a luz! · FENDAS COBERTAS!'),
    (69.4, '8 · ESTRELAS', 'A janela volta às estrelas; Iros prende o grande com a runa.', 'Iros: Estrelas na janela! Agora! · SOMBRA PRESA!'),
    (71.2, '8 · OURO', 'Kael salta e desfaz o grande com Ignira.', 'Kael: Ignira, comigo!'),
    (75.3, '8 · A SEGUNDA ONDA', 'Vermelho de novo; mais sombras; Thessa protege os outros (HP 44 → 27).', 'N: Mas, a cada pulso vermelho, mais sombras surgiam.'),
    (79.8, '8 · O REFLEXO', 'Kael mira a luz no escudo de Thessa; o leque dourado varre o salão.', 'Kael: Agora! · DESFEITOS!'),
    (86.0, '9 · 82–89 s · DE CIMA', 'Silêncio; o braseiro no centro do sinal dos guardiões; os quatro convergem.', 'N: Com a última sombra desfeita, os quatro chegaram ao braseiro.'),
    (91.0, '10 · 89–102 s · O SACRIFÍCIO', 'Close: Ignira acesa sobre a boca do braseiro frio; a brasa pulsa com a voz.', 'Ignira: Os guardiões queriam libertar Aurin.'),
    (99.6, '10 · O SENTIDO', 'A câmera desce até a cinza fria.', 'Ignira: Se a Chama voltar, ela continua presa. / Kael: E sem a Chama…'),
    (103.6, '11 · 102–115 s · A ESCOLHA', 'Kael na linha entre os dois céus; o salão em duas tabelas.', 'Ignira: Chegou a hora. A escolha é sua.'),
    (106.6, '11 · O CURSOR PARA', 'Menu REACENDER · LIBERTAR: o cursor para no meio; o Arauto surge mudo na metade vermelha da janela.', '(sem fala)'),
    (109.8, '11 · PERGUNTA', 'A câmera desce; pergunta; vinheta em 112 s.', 'Pergunta: E você, salvaria o mundo ou quem o salvou?'),
    (0.0, 'FOLHA 14 · O SANTUÁRIO', 'Braseiro frio e sob a luz de Ignira; janela nos três estados; geada; facho; raio e reflexo; sinal no piso; menu; Rasgados nas duas tabelas.', '(referência da série)'),
]
out = P / 'storyboard'
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t, *_ in SHOTS if t > 0], '--q', 'sb=1', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'p_'])
run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', 'sheet=14', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'sheet14_'])
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 19); fr = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 17); fi = ImageFont.truetype('C:/Windows/Fonts/ariali.ttf', 17)
cols, w = 4, 300; h = round(1920 * w / 1080); cap = 112; nrows = (len(SHOTS) + cols - 1) // cols
cv = Image.new('RGB', (cols * w + (cols + 1) * 14, 70 + nrows * (h + cap + 14)), '#101214'); d = ImageDraw.Draw(cv)
d.text((14, 16), 'A Última Chama de Eldoria · Capítulo 9: O Santuário Frio — storyboard (código real, timeline provisória)', font=fb, fill='#F2E9D8')
d.text((14, 42), 'Falas provisórias (ROTEIRO-EDITAVEL.md). Folha de modelo em storyboard/folha-santuario-cap9.jpg.', font=fr, fill='#B8B2A6')


def wrap(s, f, maxw):
    res, cur = [], ''
    for word in s.split():
        nxt = (cur + ' ' + word).strip()
        if d.textlength(nxt, font=f) > maxw and cur: res.append(cur); cur = word
        else: cur = nxt
    return res + [cur]


for i, (t, head, act, line) in enumerate(SHOTS):
    x, y = 14 + (i % cols) * (w + 14), 70 + (i // cols) * (h + cap + 14)
    src = out / 'planos' / (f'p_{t:.2f}.jpg' if t > 0 else 'sheet14_0.jpg'); im = ImageOps.contain(Image.open(src).convert('RGB'), (w, h), Image.LANCZOS); cv.paste(im, (x, y))
    yy = y + h + 6; d.text((x, yy), head, font=fb, fill='#F2C14E'); yy += 24
    for ln in wrap(act, fr, w)[:3]: d.text((x, yy), ln, font=fr, fill='#EDE8DF'); yy += 20
    for ln in wrap(line, fi, w)[:2]: d.text((x, yy), ln, font=fi, fill='#9FC7E8'); yy += 20
cv.save(out / 'storyboard-cap9.jpg', quality=90)
Image.open(out / 'planos' / 'sheet14_0.jpg').convert('RGB').save(out / 'folha-santuario-cap9.jpg', quality=92)
print('storyboard:', out / 'storyboard-cap9.jpg', cv.size)
