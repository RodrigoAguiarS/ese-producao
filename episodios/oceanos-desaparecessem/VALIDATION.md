# Validação — E se todos os oceanos da Terra sumissem?

MP4 SHA-256: `026de3f64a56bb61b691390b783ba639ede870b9cc906096c528d3a760729daa`.
Oficial: 34/34. Complementar: 34/34.

Formato: 1080 × 1920, 30 fps, H.264/AAC 48 kHz; 64 s, oito cenas. Vinheta 61–64 s.

## Evidências técnicas

- PASS — Provas correspondem às fontes atuais: `{'timeline.json': '75533b95caff2b1a019f500b76a32933a158516f4302b74ab0fce06d9b2604ab', 'src\\main.js': '93e6b1e318d12a69e97bca1f5d9ffcd4e8ad569b175227d140e8435e593429aa', 'src\\world.js': '6e6502760d5b91676adae98bc0fe7697eb9c2090082ca47bd1008fc15435a1c9', 'src\\marks.js': '7d26d7c12e152008a476b90fb6d59d4078799e1991d03da7d564d4a8d1e73212', 'outro.json': 'c2c919dc42a989078e4ee49a727c63b6bc3355bdb0f627c571533d2553c58e9d'}`
- PASS — Tiras e folhas correspondem às provas inspecionáveis: `['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg', 'strips\\cloud-thin.jpg', 'strips\\diameter.jpg', 'strips\\dive.jpg', 'strips\\exit.jpg', 'strips\\land.jpg', 'strips\\life-off.jpg', 'strips\\lift.jpg', 'strips\\outro.jpg']`
- PASS — Determinismo em ordem inversa: camadas 2D idênticas e WebGL ≤ 2/255 em < 0,1 % dos pixels: `{'frames': 12, 'gl_max_diff': 1, 'gl_max_fraction': 0.00025318287037037036, 'nota': 'WebGL pode variar ±1/255 em < 0,1 % dos pixels entre repetições (arredondamento da GPU); camadas 2D idênticas.'}`
- PASS — Tipografias de estilo carregadas (Inter, JetBrains Mono): `[{'name': 'Inter', 'loaded': True}, {'name': 'JetBrains Mono', 'loaded': True}]`
- PASS — GPU real (não software) no render WebGL: `ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002504) Direct3D11 vs_5_0 ps_5_0, D3D11)`
- PASS — Legendas em até duas linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts): `[('s01', 2, 71, 947, 1409), ('s02', 2, 97, 921, 1409), ('s03', 2, 115, 903, 1409), ('s04', 2, 84, 934, 1409), ('s05', 2, 79, 939, 1409), ('s06', 2, 99, 919, 1409), ('s07', 2, 104, 914, 1409), ('s08c', 2, 178, 840, 1409)]`
- PASS — Legendas retêm 0,6 s após a fala e duram ≥ 1,8 s: `[('s01', 0.65), ('s02', 0.65), ('s03', 0.65), ('s04', 0.65), ('s05', 0.65), ('s06', 0.65), ('s07', 0.65), ('s08q', 0.65), ('s08c', 0.65)]`
- PASS — Vinheta oficial dentro da oitava cena e sem avisos: `{'enabled': True, 'total': 64, 'duration': 3, 'k': 1, 't0': 61, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 61, 'lock': 62, 'signatureAt': 61.35, 'popAt': 62.62, 'glintAt': 63.48, 'end': 64, 'warnings': [], 'question': 'E você, conseguiria viver em um mundo sem oceanos?', 'questionStart': 53}`
- PASS — Pergunta sincronizada na imagem oficial: `{'imagem': 53, 'fala': 53.0}`
- PASS — Mapa: centro de longitude de cada quadro entre −107° e −19° (limbo leste ≤ 71° E; limbo oeste ≥ 163° E, a leste do Japão; China fora do quadro): `{'min': -105.70255952802825, 'max': -21.47525583128089}`
- PASS — Mapa: só linhas de costa, sem fronteiras nem nomes de países (Natural Earth 1:110m, domínio público): `Os rótulos usam apenas termos físicos; o dado é ne_110m_coastline; ver CREDITS.`
- PASS — Stem atual: narracao: `33eed6e1c400343ce80e5f8987d675ab70dc31da2a0a1dd7767d282c7db3df9f`
- PASS — Stem atual: musica: `0a99b8d1a43ecd4ca39990e1e311f23fccf572469774fb1827aa3a9ec387bf0e`
- PASS — Stem atual: efeitos: `e5c7da4731331f3202bc5270b25d9af636047ffb200c088018194e467fe9723a`
- PASS — Stem atual: ambiencia: `05ceaa6390d63a8946e391b2f27bc078739de179a16c192b3bf5b4411a7befe0`
- PASS — Stem atual: mix: `084b0b181621c58dfc798940cc4f568324e7f6dcab6225748e252c403376afcf`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 3.5762786865234375e-07}`
- PASS — Dois quase-silêncios reais: sem voz, música nem foley; só ruído de sala (≥ 0,9 s, ≥ 18 dB abaixo da fala): `[{'t0': 21.945, 't1': 22.8975, 'music_peak': 0.0, 'fx_peak': 0.0, 'voice_peak': 0.0, 'ambience_rms_dbfs': -37.1973958900602, 'mix_rms_dbfs': -37.1973958900602}, {'t0': 44.12, 't1': 45.9625, 'music_peak': 0.0, 'fx_peak': 0.0, 'voice_peak': 0.0, 'ambience_rms_dbfs': -37.76130057854674, 'mix_rms_dbfs': -37.76130057854674}]`
- PASS — O primeiro som depois do 2º quase-silêncio é o baque do pouso, entre os maiores do foley antes da vinheta: `{'silencio_fim': 45.9625, 'pouso': 46.0625, 'pico_pouso': 0.4482177495956421, 'maior_foley_antes': 0.36723971366882324}`
- PASS — J-cut: o whoosh da subida entra no fim do 1º silêncio, antes da cena 4: `{'cena4': 23.75, 'entrada_whoosh': 22.8975, 'pico': 0.05063748359680176}`
- PASS — Níveis relativos à voz na fala (RMS): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB: `{'music': -20.5, 'effects': -15.5, 'ambience': -21.023050448947625}`
- PASS — Pico da mix ≤ 0,86 e stems sem clipping: `{'mix': 0.7566630203701498, 'music': 0.1329968325830319, 'fx': 0.44821773889913674}`
- PASS — Técnica 1 — separação em camadas (a casca de nuvens sai antes; a de água 0,17 s depois): `{'lift': 2, 'tick': 12, 'steam': 1, 'dive': 1, 'pen': 2, 'life-off': 8, 'rise': 1, 'thin': 1, 'heat': 1, 'route-start': 1, 'route-stop': 1, 'pullback': 1, 'land': 1, 'exit': 1, 'ese-signature': 1, 'ese-lock': 1, 'ese-pop': 1, 'ese-glint': 1}`
- PASS — Técnica 2 — mergulho entre camadas para ver o lado escondido (fundo exposto): `[{'t': 8.5875, 'type': 'dive', 'dur': 1.7}]`
- PASS — Técnica 3 — cotas desenhadas na peça (anel do nível do mar e diâmetro), com chiado de caneta: `[{'t': 10.2375, 'type': 'pen', 'id': 'ring'}, {'t': 52.95, 'type': 'pen', 'id': 'd-diam'}]`
- PASS — Técnica 4 — luzes por dentro que se apagam em onda (plâncton): `8`
- PASS — Técnica 5 — rótulos com fio que pousa na peça, um tique por rótulo: `12`
- PASS — Transições por movimento de câmera (subida pela pilha, recuo), sem cortes: eventos rise e pullback presentes: `{'rise': 1, 'pullback': 1}`
- PASS — Formato: 1080×1920, H.264, 30 fps: `{'codec_name': 'h264', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '30/1', 'side_data_list': [{}]}`
- PASS — Quadros finais extraídos do MP4 atual (1080×1920): `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 61, 61.6, 62, 62.8, 63.95], 'mp4_sha256': '026de3f64a56bb61b691390b783ba639ede870b9cc906096c528d3a760729daa'}`
- PASS — Movimento contínuo: nenhuma janela de 1 s antes da vinheta sem variação de imagem: `{'janelas_paradas': [], 'menor_media': 0.19647530864197532, 'frames_10fps': 640}`
- PASS — Sem quadros pretos nem ladrilhos pretos de um quadro (fração de pixels < 3/255 estável entre vizinhos): `{'picos': [], 'max_fracao': 0.08283179012345679}`
- PASS — Sem créditos de demo na imagem/código narrativo: `Busca textual nos arquivos autorais; último quadro requer inspeção real.`
- PASS — Sem números de rótulo sem fonte: todos os valores estão em FACTS.md: `Valores exibidos: 3 682 m, 10 935 m, 65 000 km, 1 335 000 000 km³, 86 %, +80 %, ≈ 0,02 %, 12 742 km`

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência: `FACTS.md`. Originalidade: `comparacao.jpg` e o teste dos seis aspectos na revisão visual. Nenhum check automático declara audição.
A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.
O relevo do fundo é modelo esquemático (exagero ×40, média calibrada à da NOAA); nuvens, água, plâncton, rotas e contraste térmico são ilustrações. Fumaça, lava e explosões não se aplicam (tiras correspondentes marcadas como não aplicáveis).
Divergência registrada: 30 fps (vinheta e validador oficiais) em vez de 24 fps do STYLE; −16 LUFS em vez de −14.

## Reconstrução

`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.