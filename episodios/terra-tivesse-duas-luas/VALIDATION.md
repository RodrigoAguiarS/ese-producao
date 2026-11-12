# VALIDATION — E se a Terra tivesse 2 luas?

Checagens do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920 30 fps H.264 | ok | 1080x1920 30/1 h264 |
| duração 100 s (±0,1) | ok | 100.000 |
| dez cenas na grade de batida (0,5 s), sem 11ª cena | ok | [0.0, 8.0, 17.0, 26.0, 38.0, 48.0, 57.0, 65.0, 77.0, 87.0] |
| vinheta nos últimos 3 s, dentro da cena 10 | ok | {'enabled': True, 'duration': 3, 't0': 97.0, 'question': 'Duas luas tornariam nosso planeta mais incrível... ou muito mais imprevisível?'} |
| stem narracao: 48 kHz, 100 s, finito, sem clipping | ok | pico 0.760 |
| stem musica: 48 kHz, 100 s, finito, sem clipping | ok | pico 0.106 |
| stem efeitos: 48 kHz, 100 s, finito, sem clipping | ok | pico 0.268 |
| stem ambiencia: 48 kHz, 100 s, finito, sem clipping | ok | pico 0.036 |
| stem mix: 48 kHz, 100 s, finito, sem clipping | ok | pico 0.766 |
| duas batidas de silêncio digital verdadeiro na mix (STYLE §7) | ok | {'34.0-34.5': 0.0, '71.0-71.5': 0.0} |
| legendas sem sobreposição, ≥ 1,8 s e cobrindo a fala | ok | 21 |
| fala termina antes da assinatura (t0 + 0,25 s) | ok | 95.43 |
| pergunta final é a do usuário | ok | Duas luas tornariam nosso planeta mais incrível... ou muito mais imprevisível? |
| rótulos de natureza da imagem no código | ok | ['CENÁRIO HIPOTÉTICO', 'ESQUEMA · TAMANHOS FORA DE ESCALA', 'DIÂMETROS NO CÉU ×16 · ESQUEMA', 'BOJOS EXAGERADOS', 'DESVIO EXAGERADO', 'EXCENTRICIDADE EXAGERADA', 'ESTIMATIVA', 'ILU |
| técnicas do estilo presentes no código | ok | ['scan', 'trava', 'rolagem', 'explode', 'loupe', 'chips', 'glitch', 'power-down'] |
| acento só em valores travados (uso de TH.acc restrito a chip e medidor travado) | ok | 2 linhas com TH.acc |
| mapa: costa sem fronteiras e sem longitudes asiáticas a leste de 50° L (China fora de quadro) | ok | lon -119.94..49.86 |
| tiras críticas geradas pela etapa proof | ok | ['abertura-lock-scan.jpg', 'colisao-ejecao.jpg', 'conjuncao.jpg', 'explode-faixas.jpg', 'explode-oceano.jpg', 'luar-roedor.jpg', 'power-down-vinheta.jpg', 'silencio-trava-glitch.jp |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json comparado com fontes atuais |
| storyboard gerado do código atual da timeline | ok | storyboard-index.json |
| determinismo: mesmo instante gera mesmo quadro | ok | 3be2ac2c83d4 / 3be2ac2c83d4 |
| thumbnail: JPEG no formato do vídeo | ok | JPEG (1080, 1920) vs 1080x1920 |
| thumbnail: logo 15% da largura, margem 5%, canto inferior direito (layout) | ok | {'x': 864, 'y': 1704, 'w': 162, 'h': 162} |
| thumbnail: logo medido em pixels no lugar esperado (anel ciano, ±4 px) | ok | esperado (877, 1720, 1008, 1850), medido (877, 1720, 1009, 1850) |
| thumbnail: texto = "E SE" + título do episode.json (sem reescrever) | ok | E SE A TERRA TIVESSE 2 LUAS? / título: E se a Terra tivesse 2 luas? |
| thumbnail: margem lateral do título ≥ 58 px | ok | {'x': 75.0770263671875, 'y': 290, 'w': 929.845947265625, 'h': 468.4} |
| thumbnail: título fora das faixas de interface do Shorts (250–1440 px) | ok | {'x': 75.0770263671875, 'y': 290, 'w': 929.845947265625, 'h': 468.4} |
| thumbnail: contraste do título reduzido a 270 px (p99 − p50 da luma ≥ 120) | ok | 250 |
| thumbnail: gerada depois da última edição de thumb.js | ok | mtime thumbnail ≥ thumb.js |
| poster extraído do MP4 final (plano-assinatura, 36,6 s) | ok | 175286 |

Checks oficiais (integração da vinheta, layout, blackdetect, loudness, ASR) estão em `validation/technical-checks.json`.
Ciência, leitura, comparações, escuta (não realizada) e limitações: `validation/visual-review.md`, `validation/audio-review.md`, `validation/storyboard-review.md` e `validation/final-review.md`.
