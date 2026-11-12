# VALIDATION — E se o Brasil nunca tivesse sido colonizado?

Checagens do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920 30 fps H.264 | ok | 1080x1920 30/1 h264 |
| duração 105 s (±0,1) | ok | 105.000 |
| dez cenas na grade de batida (15 quadros) | ok | [0.0, 8.0, 17.0, 26.0, 35.0, 46.0, 60.0, 68.0, 78.0, 92.0] |
| vinheta dentro da duração | ok | {'enabled': True, 'duration': 3, 't0': 102.0, 'question': 'Quem deveria decidir esse futuro?'} |
| stem narracao: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.814 |
| stem musica: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.196 |
| stem efeitos: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.210 |
| stem ambiencia: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.106 |
| stem mix: 48 kHz, 105 s, finito, sem clipping | ok | pico 0.836 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 23 |
| fala termina antes da assinatura | ok | 100.19 |
| etiquetas de natureza da imagem presentes no código | ok | ['HIPÓTESE', 'ILUSTRAÇÃO', 'ROTAS ILUSTRATIVAS', 'IMAGEM REAL'] |
| técnicas do estilo no código (grade, flashback, anel, relógio, parada) | ok | grid/flashback/anel/relógio; parada seca em 78 s |
| tiras críticas geradas | ok | ['contraponto.jpg', 'flashback-parada.jpg', 'flicker-noite.jpg', 'freio.jpg', 'grade-2b.jpg', 'grade-7b.jpg', 'luzes-apagam.jpg', 'par-real.jpg'] |
| provas atuais (hash de fontes igual ao índice) | ok | proof-index.json comparado com fontes atuais |
| determinismo: mesmo instante gera mesmo quadro | ok | 0cb5c9d6ed62 / 0cb5c9d6ed62 |
| parada seca: preto deliberado de 2 quadros em 78 s (abaixo do limite de 0,1 s do verificador oficial; decisão do usuário) | ok | duração medida [0.0666667] |
| poster extraído do MP4 final | ok | 260060 |

**Parada seca:** o STYLE pede corte para preto em 78 s e o verificador oficial reprova preto ≥ 0,1 s. Por decisão do usuário (2026-11-09), o preto foi reduzido a 2 quadros (0,067 s): a verificação passa por estar abaixo do limiar dela, não por ausência de preto.

Ciência, leitura, comparação com o demo e os episódios anteriores, escuta e limitações estão em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
