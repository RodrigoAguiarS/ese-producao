"""Storyboard do Capítulo 7 (pedido pelo usuário): planos-chave renderizados com o código real (timeline provisória, ?sb=1),
em folha única com número do plano, tempo, enquadramento e fala. Também renderiza as folhas de modelo ?sheet=11 (Aurin) e ?sheet=12 (memória, templo e cripta)."""
from PIL import Image, ImageDraw, ImageFont, ImageOps

from common import *

SHOTS = [
    (4.4, '1 · 0–9 s · MANHÃ FRIA', 'Panorâmica à esquerda: Vau-do-Ferro sem fumaça nas chaminés; os quatro nos degraus do templo.', 'N: Na manhã seguinte, as forjas de Vau-do-Ferro continuavam frias.'),
    (12.6, '2 · 9–17 s · SEM RESPOSTA', 'Inserto: Ignira em pé nas mãos de Kael; a brasa esmorece por degraus (Ignira se cala).', 'Kael: Ignira, de onde veio a Chama?'),
    (25.4, '3 · 17–27 s · O FRISO', 'Rolagem à direita pelo friso; para no painel arrancado (a origem da Chama).', 'Iros: Falta o meio da história.'),
    (32.6, '4 · 27–36 s · A PASSAGEM', 'Mapa de cima: o ar frio sai do altar; Kael e Thessa empurram a laje; PASSAGEM ANTIGA!', 'Nara: Esperem. Tem ar frio saindo do altar.'),
    (39.4, '5 · 36–45 s · DESCIDA', 'Corte da escada; Kael desce com Ignira acesa como lanterna; a câmera desce.', 'N: Lá embaixo, uma porta trazia o sinal dos guardiões.'),
    (43.6, '5 · O SINAL', 'Thessa toca os glifos da porta dos guardiões e reconhece alguns.', 'Thessa: Alguns. Agora não.'),
    (49.6, '6 · 45–54 s · MONUMENTO', 'A luz de Ignira sobe pela estátua gasta de uma guerreira (inclinação para cima).', 'Kael: Ignira está brilhando sozinha.'),
    (52.2, '6 · O NOME', 'Inserto: a luz passa pelo nome gravado no pedestal.', 'N: Na base da estátua, um nome: Aurin.'),
    (58.8, '7 · 54–62 s · MIL ANOS', 'Kael ergue Ignira; ondas de luz dourada; mosaico até a memória.', 'N: A luz dourada despertou uma memória de mil anos.'),
    (61.85, '7 · A ESTÁTUA VIRA AURIN', 'No pico do mosaico a paleta troca: Aurin viva, na mesma pose, em meia resolução.', '(memória: 90×160, paleta desbotada)'),
    (66.6, '8 · 62–74 s · O AVESSO', 'Memória: o Avesso de cabeça para baixo desce sobre Eldoria; a câmera desce até Aurin.', 'Aurin (texto): Os dois mundos vão se tocar.'),
    (72.6, '8 · AURIN NO PICO', 'A faixa de céu entre os dois mundos afina sobre Aurin.', 'N: Aurin viu que logo não haveria fronteira entre eles.'),
    (77.4, '9 · 74–87 s · DE COSTAS', 'Silêncio real; Aurin ergue a espada (engaste vazio).', 'Aurin (texto): Então eu serei a fronteira.'),
    (78.9, '9 · ASSINATURA · COR NA LUZ', 'A luz sobe pelo corpo; só dentro dela a memória recupera as cores verdadeiras.', '(banda inteira com eco volta com a cor)'),
    (82.2, '9 · A FRONTEIRA', 'O corpo vira coluna de luz e a coluna se abre numa linha entre os mundos.', 'N: Aurin se tornou a Chama, e a Chama separou os dois mundos.'),
    (85.9, '9 · A PRIMEIRA CHAMA', 'O Avesso se afasta; a linha vira a primeira Chama; a espada cravada; a brasa no engaste.', 'N: Dela, restou apenas a espada.'),
    (87.5, '10 · 87–98 s · MATCH CUT', 'A brasa do engaste vira a brasa de Ignira cravada no chão da cripta (mesma posição).', 'Kael: Ignira… aquilo aconteceu de verdade?'),
    (93.6, '10 · A CONFIRMAÇÃO', 'Silêncio real; a brasa pulsa; Ignira responde.', 'Ignira: Aconteceu. Aurin se tornou a Chama.'),
    (105.4, '11 · 98–115 s · ELA ESPERA', 'Geral fixo; Thessa vira o rosto e cobre o centro vazio do escudo.', 'Ignira: Ela ainda espera.'),
    (109.5, '11 · GERAL + PERGUNTA', 'Do alto da escada: a estátua, os quatro e a brasa; vinheta em 112 s.', 'Pergunta: E você, reacenderia uma chama que um dia foi alguém?'),
    (0.0, 'FOLHA 11 · AURIN', 'Proposta de aparência: rabo alto, capa longa de pedra clara, couro, pele morena-oliva; a espada antes/depois da brasa; a estátua.', '(aprovação do usuário)'),
]
out = P / 'storyboard'
run([ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t, *_ in SHOTS if t > 0], '--q', 'sb=1', '--size', '1080x1920', '--out', out / 'planos', '--prefix', 'p_'])
for n in (11, 12):
    run([ENV['node'], LIB / 'core/render/still.mjs', P, '0', '--q', f'sheet={n}', '--size', '1080x1920', '--out', out / 'planos', '--prefix', f'sheet{n}_'])
fb = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 19); fr = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 17); fi = ImageFont.truetype('C:/Windows/Fonts/ariali.ttf', 17)
cols, w = 4, 300; h = round(1920 * w / 1080); cap = 112; nrows = (len(SHOTS) + cols - 1) // cols
cv = Image.new('RGB', (cols * w + (cols + 1) * 14, 70 + nrows * (h + cap + 14)), '#101214'); d = ImageDraw.Draw(cv)
d.text((14, 16), 'A Última Chama de Eldoria · Capítulo 7: O Nome de Aurin — storyboard (código real, timeline provisória)', font=fb, fill='#F2E9D8')
d.text((14, 42), 'Falas provisórias (ROTEIRO-EDITAVEL.md). Folhas de modelo em storyboard/folha-aurin-cap7.jpg e folha-memoria-cap7.jpg.', font=fr, fill='#B8B2A6')


def wrap(s, f, maxw):
    res, cur = [], ''
    for word in s.split():
        nxt = (cur + ' ' + word).strip()
        if d.textlength(nxt, font=f) > maxw and cur: res.append(cur); cur = word
        else: cur = nxt
    return res + [cur]


for i, (t, head, act, line) in enumerate(SHOTS):
    x, y = 14 + (i % cols) * (w + 14), 70 + (i // cols) * (h + cap + 14)
    src = out / 'planos' / (f'p_{t:.2f}.jpg' if t > 0 else next(p.name for p in (out / 'planos').glob('sheet11_*.jpg'))); im = ImageOps.contain(Image.open(src).convert('RGB'), (w, h), Image.NEAREST); cv.paste(im, (x, y))
    yy = y + h + 6; d.text((x, yy), head, font=fb, fill='#F2C14E'); yy += 24
    for ln in wrap(act, fr, w)[:3]: d.text((x, yy), ln, font=fr, fill='#EDE8DF'); yy += 20
    for ln in wrap(line, fi, w)[:2]: d.text((x, yy), ln, font=fi, fill='#9FC7E8'); yy += 20
cv.save(out / 'storyboard-cap7.jpg', quality=90)
Image.open(next((out / 'planos').glob('sheet11_*.jpg'))).convert('RGB').save(out / 'folha-aurin-cap7.jpg', quality=92)
Image.open(next((out / 'planos').glob('sheet12_*.jpg'))).convert('RGB').save(out / 'folha-memoria-cap7.jpg', quality=92)
print('storyboard:', out / 'storyboard-cap7.jpg', cv.size)
