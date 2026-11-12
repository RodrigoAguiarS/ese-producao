# VALIDATION — A Última Chama de Eldoria · Capítulo 9

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 115 s (±0,1) | ok | 115.000 |
| onze cenas contíguas cortadas no meio compasso (1 s a 120 bpm) | ok | [0.0, 9.0, 18.0, 27.0, 36.0, 45.0, 54.0, 61.0, 82.0, 89.0, 102.0] |
| vinheta dentro da duração (t0 = 112 s, sem avisos) | ok | 112.0 |
| stem narracao: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.530 |
| stem musica: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.138 |
| stem efeitos: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.323 |
| stem ambiencia: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.160 |
| stem mix: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.621 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 32 |
| silêncio real 36.0–36.7 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 82.0–82.7 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'segurar o quadro enquanto a paleta muda: a janela alterna e o salão troca de tabela (ECLIPSE_STEPS) por degraus': True, 'duas tabelas por pixel no fim: metade normal, metade vermelha, a interface na tabela normal': True, 'batalha de lado: |
| cenários não usam os índices do ouro (world.js sem C.gold) | ok | world.js |
| motor e personagens da série idênticos aos Capítulos 1–8 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15', 'grupo.js': '27c68859b124', 'sheet2.js': 'eb9484785323', 'ceu.js': '90b49c370cf7', 'sheet3.js': 'f1c07d0e1 |
| cor protegida medida no framebuffer: no quadro da pergunta, o ouro só está em Ignira, na mão de Kael | ok | {'t': 109.5, 'final': {'t': 109.5, 'count': 34, 'ember': [101.26701030686677, 72.47728303927735], 'sample': [[103, 59, 41], [104, 59, 39], [103, 60, 41], [104, 60, 40], [102, 61, 41], [103, 61, 41], [102, 62, 41], [103, 62, 41], [102, 63, 4 |
| todas as falas (narrador e personagens) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA, tempos reais | ok | 32 falas (24 de personagens) |
| a revelação é dita por Ignira (ignira1) e a escolha não é resolvida em nenhuma fala | ok | Os guardiões queriam libertar Aurin. |
| tiras críticas geradas | ok | ['abertura-neve.jpg', 'arauto-janela.jpg', 'brasa-pulsa.jpg', 'brasa-voz.jpg', 'cipos-cobrem.jpg', 'colunata-toque.jpg', 'desce-pergunta.jpg', 'desembainha.jpg', 'entrada-silencio.jpg', 'fachada-titulo.jpg', 'fendas-abrem.jpg', 'final-vinhe |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | da2367e6c4e9 / da2367e6c4e9 |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 25.8, 3450 quadros |
| poster extraído do MP4 final (plano-assinatura: o salão vermelho e as fendas) | ok | 310036 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
