# VALIDATION — A Última Chama de Eldoria · Capítulo 4

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 105 s (±0,1) | ok | 105.000 |
| dez cenas contíguas cortadas no meio compasso (1 s a 120 bpm) | ok | [0.0, 9.0, 19.0, 27.0, 39.0, 48.0, 56.0, 64.0, 80.0, 89.0] |
| vinheta dentro da duração (t0 = 102 s, sem avisos) | ok | 102.0 |
| stem narracao: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.834 |
| stem musica: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.209 |
| stem efeitos: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.397 |
| stem ambiencia: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.060 |
| stem mix: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.850 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 23 |
| silêncio real 26.0–26.5 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 55.0–55.5 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'paleta por tabela: brasas (EMBERS[n]) e noite por degraus (NIGHT[NSTEP8])': True, 'cor protegida (PROTECT, ouro 38–41) isenta das tabelas novas': True, 'zoom por mosaico (brasa → retratos; símbolo → escudo)': True, 'encounter swirl': True |
| cenários não usam os índices do ouro (world.js sem goldD/gold/goldL/goldW) | ok | world.js |
| motor e personagens da série idênticos aos Capítulos 1–3 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15', 'grupo.js': '27c68859b124', 'sheet2.js': 'eb9484785323', 'ceu.js': '90b49c370cf7', 'sheet3.js': 'f1c07d0e1 |
| cor protegida medida no framebuffer: no geral noturno final, o ouro só está na brasa de Ignira | ok | {'t': 100.0, 'final': {'t': 100, 'count': 1, 'ember': [74, 178], 'sample': [[74, 178, 40]], 'bbox': [74, 178, 74, 178]}} |
| todas as falas (narrador e personagens) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA | ok | 23 falas (14 de personagens) |
| tiras críticas geradas | ok | ['brasa-mosaico.jpg', 'braseiros-apagam.jpg', 'cipo-nara.jpg', 'descida-escuridao.jpg', 'escudo-prata.jpg', 'estrada-aproximacao.jpg', 'fendas-escalada.jpg', 'final-vinheta.jpg', 'golpe-dourado-cipo.jpg', 'inclinacao-torre.jpg', 'lanca-atra |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | 4c91543a9e0e / 4c91543a9e0e |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 24.7, 3150 quadros |
| poster extraído do MP4 final (plano-assinatura) | ok | 490412 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
