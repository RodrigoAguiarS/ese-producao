# VALIDATION — E se o dia tivesse 48 horas?

Checagens do episódio: todas aprovadas (31/31).

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920 30 fps H.264 | ok | 1080x1920 30/1 h264 |
| duração 111 s (±0,1) dentro de 90–120 s | ok | 111.000 |
| dez cenas contíguas na grade de 0,5 s | ok | [0.0, 8.0, 16.0, 29.5, 41.0, 52.5, 63.0, 69.5, 79.5, 92.0] |
| vinheta nos últimos 3 s, dentro da cena 10 | ok | {'enabled': True, 'duration': 3, 't0': 108.0, 'question': '24 horas de sol, 24 de noite... você se adaptaria?'} |
| stem narracao: 48 kHz, 111 s, finito, sem clipping | ok | pico 0.878 |
| stem musica: 48 kHz, 111 s, finito, sem clipping | ok | pico 0.097 |
| stem efeitos: 48 kHz, 111 s, finito, sem clipping | ok | pico 0.448 |
| stem ambiencia: 48 kHz, 111 s, finito, sem clipping | ok | pico 0.091 |
| stem mix: 48 kHz, 111 s, finito, sem clipping | ok | pico 0.849 |
| silêncio real na chegada do tempo real e quase-silêncio antes da assinatura | ok | 79.4-80.3: 0.0; 107.8-108.3: 0.059 |
| legendas sem sobreposição, ≥ 1,8 s e cobrindo a fala | ok | 20 |
| fala termina antes da assinatura (t0 + 0,25 s) | ok | 107.6 |
| pergunta da vinheta = última fala | ok | 24 horas de sol, 24 de noite... você se adaptaria? |
| números da narração conferem com validation/fisica.json | ok | ['dias por ano ≈ 182', 'mês lunar < 15 dias', 'preamar a cada ~26 h', 'raio equatorial − polar 21 → ~5 km', 'Coriolis pela metade', '~5 bilhões de anos no ritmo atual'] |
| maré do código com período = metade do dia lunar de 48 h (fisica.json) | ok | 25.74351518596279 |
| relógio de sol da praça usa o mesmo modelo do Sol (sunDirAt) | ok | plazaTexture → sunDirAt(hr) |
| exagero declarado na tela (elipses) e premissa dita na voz | ok | rótulo no gramado + S01B |
| técnicas do estilo presentes no código | ok | ['faixa tilt-shift seguindo o sujeito projetado', 'gagueira de time-lapse 10 Hz com câmera lisa', 'speed drop ×3600 → ×1 (cena 9)', 'relógio com leitura de velocidade', 'sombras de |
| sem mapas ou fronteiras (nenhum dado geográfico real no projeto) | ok | assets sem dados geográficos |
| tiras críticas geradas pela etapa proof | ok | ['abertura-speedup.jpg', 'aurora-pergunta-vinheta.jpg', 'janela-gesto.jpg', 'mare-por-do-sol.jpg', 'nuvens-sombra.jpg', 'rack-deserto-orla.jpg', 'rastros-noite.jpg', 'tape-stop-mer |
| provas atuais (hash das fontes igual ao índice da prova) | ok | proof-index.json × fontes atuais |
| determinismo: mesmo instante gera mesmo quadro | ok | 683eefd2577f / 683eefd2577f |
| sem assinatura da biblioteca no projeto (busca do DIRECTOR §11) | ok | nenhuma ocorrência |
| thumbnail: JPEG no formato do vídeo | ok | JPEG (1080, 1920) vs 1080x1920 |
| thumbnail: logo 15% da largura, margem 5%, canto inferior direito (layout) | ok | {'x': 864, 'y': 1704, 'w': 162, 'h': 162} |
| thumbnail: logo medido em pixels no lugar esperado (anel ciano, ±4 px) | ok | esperado (877, 1720, 1008, 1850), medido (877, 1720, 1008, 1850) |
| thumbnail: texto = "E SE" + título do episode.json (sem reescrever) | ok | E SE O DIA TIVESSE 48 HORAS? / título: E se o dia tivesse 48 horas? |
| thumbnail: título com margem ≥ 58 px e fora das faixas do Shorts (250–1440 px) | ok | {'x': 64, 'y': 280, 'w': 952, 'h': 466} |
| thumbnail: contraste do título reduzido a 270 px (p99 − p50 da luma ≥ 120) | ok | 182 |
| thumbnail: recompõe um momento do vídeo (cena 2, praça do relógio) | ok | cena 2: cidade inteira com a praça do relógio de 48 h, fim de tarde (29:12) |
| poster extraído do MP4 final (cidade inteira com o Sol de 24 h, 12,0 s) | ok | 426561 |

Checks oficiais (integração da vinheta, layout, blackdetect, loudness, ASR) em `validation/technical-checks.json`.
Ciência: `FACTS.md`. Leitura, comparações e limitações: `validation/visual-review.md`; som (sem audição humana): `validation/audio-review.md`; revisão final: `validation/final-review.md`.
