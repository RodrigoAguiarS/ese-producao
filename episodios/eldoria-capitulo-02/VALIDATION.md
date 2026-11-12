# VALIDATION — A Última Chama de Eldoria · Capítulo 2

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 105 s (±0,1) | ok | 105.000 |
| dez cenas contíguas cortadas no compasso de 2 s | ok | [0.0, 10.0, 20.0, 28.0, 38.0, 48.0, 56.0, 64.0, 78.0, 88.0] |
| vinheta dentro da duração (t0 = 102 s, sem avisos) | ok | 102.0 |
| stem narracao: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.863 |
| stem musica: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.232 |
| stem efeitos: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.364 |
| stem ambiencia: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.132 |
| stem mix: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.890 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 14 |
| silêncio real 55.3–55.9 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 88.0–88.5 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'degraus de tabela na escuridão (DUSK[n])': True, 'cor protegida (PROTECT, ouro 38–41)': True, 'chamas que morrem por troca de índices (glyphFlame dead)': True, 'encounter swirl': True, 'mosaico': True, 'inclinação vertical em pixels intei |
| ouro protegido definido e isento das tabelas | ok | px.js |
| motor e personagens da série idênticos ao Capítulo 1 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15'} |
| tiras críticas e match cut gerados | ok | ['chamas-morrem.jpg', 'disparo-atravessa.jpg', 'escuridao-onda.jpg', 'final-vinheta.jpg', 'flecha-tronco.jpg', 'flechas-runicas.jpg', 'golpe-dissolucao.jpg', 'match-cut-ouro.jpg', 'mosaico-final.jpg', 'ouro-nos-sulcos.jpg', 'redemoinho.jpg' |
| match cut calculado: brasa (cena 1) e sexta chama (cena 10) na mesma posição de tela e em ouro nos dois quadros | ok | {'ember': [94, 151], 'glyph0': [94, 151], 'gold_scene1': True, 'gold_scene10': True, 'gold_both': True} |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | 71cab903f9cc / 71cab903f9cc |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 25.2, 3150 quadros |
| poster extraído do MP4 final | ok | 575226 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
