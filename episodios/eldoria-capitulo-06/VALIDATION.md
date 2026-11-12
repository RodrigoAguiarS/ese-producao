# VALIDATION — A Última Chama de Eldoria · Capítulo 6

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 110 s (±0,1) | ok | 110.000 |
| onze cenas contíguas cortadas no meio compasso (1 s a 120 bpm) | ok | [0.0, 9.0, 18.0, 26.0, 34.0, 45.0, 54.0, 66.0, 77.0, 87.0, 97.0] |
| vinheta dentro da duração (t0 = 107 s, sem avisos) | ok | 107.0 |
| stem narracao: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.810 |
| stem musica: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.232 |
| stem efeitos: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.339 |
| stem ambiencia: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.126 |
| stem mix: 48 kHz, 110 s, finito, sem clipping | ok | pico 0.824 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 28 |
| silêncio real 68.8–69.6 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 99.9–102.1 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'troca de paleta por tabela em degraus (hora vermelha ECLIPSE_STEPS[n]; céu escurecendo DK[dk])': True, 'revelação do Arauto por tabela numa região (máscara por pixel + revealLut em 4 degraus)': True, 'cor protegida (PROTECT, ouro 38–41) i |
| cenários não usam os índices do ouro (world.js sem goldD/gold/goldL/goldW) | ok | world.js |
| motor e personagens da série idênticos aos Capítulos 1–5 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15', 'grupo.js': '27c68859b124', 'sheet2.js': 'eb9484785323', 'ceu.js': '90b49c370cf7', 'sheet3.js': 'f1c07d0e1 |
| cor protegida medida no framebuffer: no geral noturno final, o ouro só está na brasa de Ignira | ok | {'t': 105.0, 'final': {'t': 105, 'count': 1, 'ember': [94, 177], 'sample': [[94, 177, 40]], 'bbox': [94, 177, 94, 177]}} |
| todas as falas (narrador e personagens) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA | ok | 28 falas (20 de personagens) |
| tiras críticas geradas | ok | ['arauto-some.jpg', 'ceu-escurece.jpg', 'cipo-golpe.jpg', 'coluna-coroa.jpg', 'corrida.jpg', 'fendas-em-fila.jpg', 'final-vinheta.jpg', 'forja-vapor.jpg', 'hora-vermelha.jpg', 'inclinacao-vila.jpg', 'menu-decisao.jpg', 'nao-se-desfez.jpg',  |
| caixa muda de Ignira fora da legenda e antes da pergunta | ok | [99.79, 102.24] |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | 5b32fc1c0266 / 5b32fc1c0266 |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 24.7, 3300 quadros |
| poster extraído do MP4 final (plano-assinatura: o Arauto revelado) | ok | 458339 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
