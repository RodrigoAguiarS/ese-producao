# VALIDATION — A Última Chama de Eldoria · Capítulo 7

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 115 s (±0,1) | ok | 115.000 |
| onze cenas contíguas cortadas no meio compasso (1 s a 120 bpm) | ok | [0.0, 9.0, 17.0, 27.0, 36.0, 45.0, 54.0, 62.0, 74.0, 87.0, 98.0] |
| vinheta dentro da duração (t0 = 112 s, sem avisos) | ok | 112.0 |
| stem narracao: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.811 |
| stem musica: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.126 |
| stem efeitos: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.323 |
| stem ambiencia: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.107 |
| stem mix: 48 kHz, 115 s, finito, sem clipping | ok | pico 0.838 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 29 |
| silêncio real 74.0–75.0 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 90.8–92.2 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'mudança de era: memória desenhada em 90×160 e dobrada por índice (half)': True, 'tabela desbotada por luminância com gama 0,8, isentando o ouro e o vermelho do Avesso (MEM/LUT_MEM)': True, 'cor presa à luz: tabela cheia só onde está a luz |
| cenários não usam os índices do ouro (world.js sem goldD/gold/goldL/goldW) | ok | world.js |
| estátua, porta e friso não usam o ouro (statue/guardianDoor/frieze em aurin.js) | ok | aurin.js |
| motor e personagens da série idênticos aos Capítulos 1–6 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15', 'grupo.js': '27c68859b124', 'sheet2.js': 'eb9484785323', 'ceu.js': '90b49c370cf7', 'sheet3.js': 'f1c07d0e1 |
| cor protegida medida no framebuffer: no geral final da cripta, o ouro só está na brasa de Ignira | ok | {'t': 109.5, 'final': {'t': 109.5, 'count': 1, 'ember': [86, 238], 'sample': [[86, 238, 40]], 'bbox': [86, 238, 86, 238]}} |
| todas as falas (narrador, personagens e as de texto de Aurin) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA | ok | 29 falas (19 de personagens) |
| tiras críticas geradas | ok | ['avesso-afasta.jpg', 'avesso-desce.jpg', 'brasa-esmorece.jpg', 'coluna-fronteira.jpg', 'descida-lanterna.jpg', 'final-vinheta.jpg', 'friso-rolagem.jpg', 'glifo-thessa.jpg', 'luz-na-estatua.jpg', 'luz-sobe-cor.jpg', 'match-cut-brasa.jpg', ' |
| falas de Aurin só de texto: fora da voz e do .srt, sem cruzar legendas | ok | [(66.35, 70.5), (75.2, 79.8)] |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | 27e1c56558c3 / 27e1c56558c3 |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 18.1, 3450 quadros |
| poster extraído do MP4 final (plano-assinatura: a cor presa à luz de Aurin) | ok | 177688 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
