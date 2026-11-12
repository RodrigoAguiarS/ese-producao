# VALIDATION — A Última Chama de Eldoria · Capítulo 8

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 115 s (±0,1) | ok | 115.000 |
| onze cenas contíguas cortadas no meio compasso (1 s a 120 bpm) | ok | [0.0, 9.0, 19.0, 29.0, 39.0, 48.0, 62.0, 72.0, 81.0, 91.0, 100.0] |
| vinheta dentro da duração (t0 = 112 s, sem avisos) | ok | 112.0 |
| stem narracao: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.834 |
| stem musica: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.116 |
| stem efeitos: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.364 |
| stem ambiencia: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.244 |
| stem mix: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.836 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 32 |
| silêncio real 32.6–33.6 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 59.0–60.1 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'mudança de era: tabela de tinta sépia por luminância com gama 0,8, isentando o ouro e o vermelho do pigmento (INK)': True, 'segurar o quadro enquanto a paleta muda: a mentira tira um degrau (DARK) de tudo fora da luz de Ignira até o corte |
| cenários e registros não usam os índices do ouro (world.js e registros.js sem C.gold) | ok | world.js, registros.js |
| motor e personagens da série idênticos aos Capítulos 1–7 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15', 'grupo.js': '27c68859b124', 'sheet2.js': 'eb9484785323', 'ceu.js': '90b49c370cf7', 'sheet3.js': 'f1c07d0e1 |
| cor protegida medida no framebuffer: no geral noturno final, o ouro só está na brasa de Ignira | ok | {'t': 109.5, 'final': {'t': 109.5, 'count': 1, 'ember': [78, 199], 'sample': [[78, 199, 40]], 'bbox': [78, 199, 78, 199]}} |
| todas as falas (narrador e personagens) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA, tempos reais | ok | 32 falas (25 de personagens) |
| a mentira é uma única fala curta de Thessa (thessa1) e fica antes do silêncio real | ok | Não. |
| tiras críticas geradas | ok | ['abertura-titulo.jpg', 'camera-desce-chao.jpg', 'chama-baixa-rasgo.jpg', 'corte-noite.jpg', 'escudo-pousado.jpg', 'final-vinheta.jpg', 'folha-desce.jpg', 'gaveta-folha.jpg', 'ignira-recolhida.jpg', 'kael-se-afasta.jpg', 'mapa-cursor.jpg',  |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | 061bcad297f8 / 061bcad297f8 |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 18.8, 3450 quadros |
| poster extraído do MP4 final (plano-assinatura: os pedaços e o rasgo) | ok | 321808 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
