# VALIDATION — E se um asteroide estivesse vindo em direção à Terra — daria para desviá-lo a tempo?

Checagens do episódio: todas aprovadas (25/25).

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920 30 fps H.264 | ok | 1080x1920 30/1 h264 |
| duração 118.6 s (±0,1) dentro de 90–120 s | ok | 118.600 |
| 11 cenas contíguas cobrindo o filme | ok | [0.0, 9.4, 15.8, 25.2667, 32.0, 40.2, 55.7333, 64.9667, 81.9, 90.3667, 100.5667] |
| vinheta nos últimos 3 s, dentro da cena 11, sem aviso do plano oficial | ok | {'enabled': True, 'duration': 3.0, 't0': 115.6, 'question': 'E se o aviso viesse tarde demais?'} |
| stem narracao: 48 kHz, 118.6 s, finito, sem clipping | ok | pico 0.560 |
| stem musica: 48 kHz, 118.6 s, finito, sem clipping | ok | pico 0.146 |
| stem efeitos: 48 kHz, 118.6 s, finito, sem clipping | ok | pico 0.512 |
| stem ambiencia: 48 kHz, 118.6 s, finito, sem clipping | ok | pico 0.085 |
| stem mix: 48 kHz, 118.6 s, finito, sem clipping | ok | pico 0.794 |
| silêncio de música na apagada e no veredito (DIRECTOR §6) | ok | {'apagada': 0.0, 'veredito': 0.0} |
| preferência do usuário: energia > 2,5 kHz fora da fala ≤ −42 dBFS (nível do episódio anterior aprovado) | ok | -46.7 dBFS |
| legendas sem sobreposição, ≥ 1,8 s e cobrindo a fala | ok | 17 |
| fala termina antes da assinatura (t0 + 0,25 s) | ok | 114.19 |
| pergunta da vinheta = última fala | ok | E se o aviso viesse tarde demais? |
| números da narração conferem com validation/fisica.json | ok | ['2.500 km em 10 anos', '13 mil km de folga (dois raios)', 'várias naves ou décadas', 'ao cubo: 10× largo → 1000× massa', 'órbita −33 min', 'detritos multiplicam de 2 a 5 (β 2,2–4,9)', 'quase 600 kg,  |
| hipótese e estimativa rotuladas na voz e na lousa | ok | S05A/S07A/S08A + rótulos ESTIMATIVA/MEDIDO |
| régua da lousa em escala relativa correta (2.500 de 12.742 km) | ok | RL = 2500 / 12742 × diâmetro desenhado |
| técnicas do estilo presentes no código | ok | ['escrever–apagar–reescrever (uma passada)', 'componente rastreada em laranja (Δv)', 'painel deslizante', 'giz como régua (marcas da meta)', 'segunda mão (giz pálido)', 'grãos sem brilho na frente do  |
| sem mapas ou fronteiras (Terra é um círculo de giz, sem dados geográficos) | ok | nenhum dado geográfico no projeto |
| tiras críticas geradas pela etapa proof | ok | ['abertura-escrita.jpg', 'apagada-e-reescrita.jpg', 'cascalho.jpg', 'chicote-para-terra.jpg', 'corte-ao-cubo.jpg', 'corte-para-a-conta.jpg', 'impacto-dart.jpg', 'marcas-da-meta.jpg', 'painel-desliza.j |
| provas atuais (hash das fontes igual ao índice da prova) | ok | proof-index.json × fontes atuais |
| determinismo: mesmo instante gera mesmo quadro | ok | 7f83cde7cd2c / 7f83cde7cd2c |
| sem assinatura da biblioteca no projeto (busca do DIRECTOR §11) | ok | nenhuma ocorrência |
| thumbnail: todos os checks de PRODUCAO.md (formato, logo 15 %, posição, recortes 2:3/3:4/1:1, texto, faixas, contraste a 270 px) | ok | 14/14 em validation/thumbnail-checks.json |
| poster extraído do MP4 final (régua laranja sobre a Terra, 80,5 s) | ok | 190120 |

Checks oficiais (integração da vinheta, layout, blackdetect, loudness, ASR) em `validation/technical-checks.json`.
Ciência: `FACTS.md`. Leitura, comparações e limitações: `validation/visual-review.md`; som (sem audição humana): `validation/audio-review.md`; revisão final: `validation/final-review.md`.
