# VALIDATION — Rhaenys e Meleys vs. Aemond e Vhagar

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 105 s (±0,1) | ok | 105.000 |
| dez cenas cortadas no compasso de 2,5 s | ok | [0.0, 10.0, 20.0, 30.0, 37.5, 47.5, 57.5, 70.0, 80.0, 90.0] |
| vinheta dentro da duração (t0 = 102 s, sem avisos) | ok | 102.0 |
| stem narracao: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.760 |
| stem musica: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.284 |
| stem efeitos: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.359 |
| stem ambiencia: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.067 |
| stem mix: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.797 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 6 |
| silêncio real 29.4–30.0 s (mix < −50 dBFS RMS) | ok | -62.7 dBFS |
| silêncio real 80.0–80.6 s (mix < −50 dBFS RMS) | ok | -68.8 dBFS |
| técnicas do estilo presentes no código | ok | {'impacto (impactFrame)': True, 'harmony (still)': True, 'rim duro (rimShift)': True, 'faixa de luz (band)': True, 'flare': True, 'tracking de fita': True, 'título cromado': True} |
| tiras críticas geradas | ok | ['colisao-impacto.jpg', 'corte-fita.jpg', 'espiral.jpg', 'final-vinheta.jpg', 'fumaca-calmaria.jpg', 'golpe-asa.jpg', 'mergulho-fogo.jpg', 'mordida.jpg', 'olho-apaga.jpg', 'queda.jpg', 'rasgo-asa.jpg' |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | d39c61c3c5fe / d39c61c3c5fe |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 24.8, 3150 quadros |
| poster extraído do MP4 final | ok | 400148 |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Não houve audição: ver audio-review.
