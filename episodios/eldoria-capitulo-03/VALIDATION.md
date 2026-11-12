# VALIDATION — A Última Chama de Eldoria · Capítulo 3

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 105 s (±0,1) | ok | 105.000 |
| dez cenas contíguas cortadas no meio compasso (1 s a 120 bpm) | ok | [0.0, 9.0, 18.0, 27.0, 38.0, 46.0, 56.0, 63.0, 78.0, 88.0] |
| vinheta dentro da duração (t0 = 102 s, sem avisos) | ok | 102.0 |
| stem narracao: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.896 |
| stem musica: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.194 |
| stem efeitos: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.450 |
| stem ambiencia: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.152 |
| stem mix: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.890 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 12 |
| silêncio real 48.8–49.3 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 71.2–71.8 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'paleta por tabela: hora do dia (MORNING/GOLDEN), poente (RED[n]) e noite (NIGHT[n])': True, 'cor protegida (PROTECT, ouro 38–41) isenta das tabelas novas': True, 'RELÓGIO DO CÉU como narração (contagem de turnos)': True, 'zoom por mosaico |
| cenários não usam os índices do ouro (world.js sem goldD/gold/goldL/goldW) | ok | world.js |
| motor e personagens da série idênticos aos Capítulos 1 e 2 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15', 'grupo.js': '27c68859b124', 'sheet2.js': 'eb9484785323'} |
| cor protegida medida no framebuffer: no geral noturno final, o ouro só está na brasa de Ignira | ok | {'t': 95.0, 'final': {'t': 95, 'count': 1, 'ember': [126, 160], 'sample': [[126, 160, 40]], 'bbox': [126, 160, 126, 160]}} |
| falas de texto e narração presentes no ROTEIRO-EDITAVEL.md | ok | 4 falas de texto, 12 narradas |
| tiras críticas geradas | ok | ['astrolabio-travas.jpg', 'cupula-fecha.jpg', 'feixe-runa.jpg', 'final-vinheta.jpg', 'flechas-azuis.jpg', 'golpe-1.jpg', 'golpe-dourado.jpg', 'grua-torre.jpg', 'inclinacao-final.jpg', 'iros-escada.jpg', 'lapso-colinas.jpg', 'linhas-mapa.jpg |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | 8cfb188c6ff6 / 8cfb188c6ff6 |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 24.7, 3150 quadros |
| poster extraído do MP4 final (plano-assinatura) | ok | 527779 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
