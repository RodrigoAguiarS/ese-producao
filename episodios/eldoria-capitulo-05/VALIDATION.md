# VALIDATION — A Última Chama de Eldoria · Capítulo 5

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 110 s (±0,1) | ok | 110.000 |
| onze cenas contíguas cortadas no meio compasso (1 s a 120 bpm) | ok | [0.0, 10.0, 20.0, 29.0, 37.0, 45.0, 55.0, 65.0, 78.0, 86.0, 97.0] |
| vinheta dentro da duração (t0 = 107 s, sem avisos) | ok | 107.0 |
| stem narracao: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.810 |
| stem musica: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.238 |
| stem efeitos: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.219 |
| stem ambiencia: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.043 |
| stem mix: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.807 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 27 |
| silêncio real 42.2–42.9 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 92.0–92.8 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'troca de paleta por tabela em degraus (FLIP[n]) e noite por degraus (NIGHT[n])': True, 'cor protegida (PROTECT, ouro 38–41) isenta de INV, FLIP e das tabelas de noite': True, 'inversão local do corpo que cruza a fresta (máscara da janela) |
| cenários não usam os índices do ouro (world.js sem goldD/gold/goldL/goldW) | ok | world.js |
| motor e personagens da série idênticos aos Capítulos 1–4 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15', 'grupo.js': '27c68859b124', 'sheet2.js': 'eb9484785323', 'ceu.js': '90b49c370cf7', 'sheet3.js': 'f1c07d0e1 |
| cor protegida medida no framebuffer: no geral noturno final, o ouro só está na brasa de Ignira | ok | {'t': 105.0, 'final': {'t': 105, 'count': 1, 'ember': [46, 216], 'sample': [[46, 216, 40]], 'bbox': [46, 216, 46, 216]}} |
| todas as falas (narrador e personagens) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA | ok | 27 falas (20 de personagens) |
| tiras críticas geradas | ok | ['bota-ondulacao.jpg', 'cone-ignira.jpg', 'cor-volta.jpg', 'cupula-dourada.jpg', 'espectros-levantam.jpg', 'exploracao-reflexos.jpg', 'fenda-fecha.jpg', 'final-vinheta.jpg', 'fuga.jpg', 'gancho-final.jpg', 'inclinacao-avesso.jpg', 'mergulho |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | c9d15f858022 / c9d15f858022 |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 24.7, 3300 quadros |
| poster extraído do MP4 final (plano-assinatura: o primeiro passo) | ok | 505711 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
