# VALIDATION — A Última Chama de Eldoria · Capítulo 1

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 102 s (±0,1) | ok | 102.000 |
| dez cenas contíguas cortadas no compasso de 2 s | ok | [0.0, 12.0, 20.0, 32.0, 42.0, 52.0, 62.0, 70.0, 80.0, 90.0] |
| vinheta dentro da duração (t0 = 99 s, sem avisos) | ok | 99.0 |
| stem narracao: 48 kHz, 102 s, finito, sem clipping | ok | pico 0.765 |
| stem musica: 48 kHz, 102 s, finito, sem clipping | ok | pico 0.161 |
| stem efeitos: 48 kHz, 102 s, finito, sem clipping | ok | pico 0.361 |
| stem ambiencia: 48 kHz, 102 s, finito, sem clipping | ok | pico 0.322 |
| stem mix: 48 kHz, 102 s, finito, sem clipping | ok | pico 0.765 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 16 |
| silêncio real 80,0–80,6 s antes do agarre (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| música zerada na hesitação 56,6–59,6 s (< −60 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'paleta por tabela (ECLIPSE_STEPS)': True, 'cor protegida (PROTECT, ouro 38–41)': True, 'encounter swirl': True, 'mosaico': True, 'frente dourada por Bayer (pick)': True, 'menu com cursor que para na hesitação': True, ' |
| ouro protegido definido e isento das tabelas (PROTECT.has em ECL) | ok | px.js |
| tiras críticas e match cut gerados | ok | ['chama-apaga-fumaca.jpg', 'contra-ataque.jpg', 'final-vinheta.jpg', 'frente-dourada.jpg', 'impacto-sem-efeito.jpg', 'match-cut-ouro.jpg', 'mosaico-final.jpg', 'porta-mosaico.jpg', 'proteger-golpes.jpg', 'redemoinho.jpg' |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | 176d237bc516 / 176d237bc516 |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 25.0, 3060 quadros |
| poster extraído do MP4 final | ok | 618845 |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
