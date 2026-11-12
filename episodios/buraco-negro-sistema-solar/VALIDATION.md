# Validação — E se um buraco negro atravessasse o Sistema Solar?

MP4 SHA-256: `3570dc7d8d10e8052751a510b23354d20db5612a3aa8e06776082fd2b47206a6`.
Oficial: 34/34. Complementar: 42/42.

Formato: 1080 × 1920, 30 fps, H.264/AAC 48 kHz; 64 s, oito cenas. Vinheta 61–64 s.

## Evidências técnicas

- PASS — Provas correspondem às fontes atuais: `{'timeline.json': 'e5627639efbe2847f37bcf2164742b64209ca4dc40e40e5b43247b345623277d', 'src\\main.js': '445b5b8d6349c3208a56135d5f90488b1f08d243bac8bf176dd5854562f709f5', 'src\\engine.js': '775b05998931292d9b428a6f6638f367bc666cdced71d4057174f66ed55001fb', 'src\\sim.js': 'a5510e0c018f721c602c7a95c8d10390b6c595df0abd028cd77a551756c2700e', 'src\\lens.js': '330ec1eae3586d78f131ef027c8684e2797baba7f284a81c30be36ea6485091a', 'outro.json': '141823cfb66660dff905fb8ee35b00ef3b87f1e255`
- PASS — Tiras e folhas correspondem às provas inspecionáveis: `['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg', 'strips\\comets-deflect.jpg', 'strips\\inner-chaos.jpg', 'strips\\lens-sky.jpg', 'strips\\lights-off.jpg', 'strips\\orbits-canon.jpg', 'strips\\outro.jpg', 'strips\\ring-ignition.jpg', 'strips\\stamp.jpg', 'strips\\tide.jpg']`
- PASS — Determinismo em ordem inversa: composição de todas as camadas idêntica (Canvas 2D; tolerância ≤ 2/255 em < 0,1 % dos pixels): `{'frames': 16, 'max_diff': 0, 'max_fraction': 0, 'nota': 'Canvas 2D: espera-se igualdade exata; tolerância ≤ 2/255 em < 0,1 % dos pixels.'}`
- PASS — Tipografias do estilo carregadas (Architects Daughter, B612): `[{'name': 'Architects', 'loaded': True}, {'name': 'B612', 'loaded': True}]`
- PASS — Render só em Canvas 2D (sem WebGL, sem 3D): `Canvas 2D (sem WebGL)`
- PASS — Notas de legenda em até duas linhas, dentro de x 58–960 e y ≤ 1440: `[('s01a', 2, 90, 869, 1413), ('s01b', 2, 90, 868, 1413), ('s02a', 2, 90, 877, 1413), ('s02b', 2, 90, 871, 1413), ('s03', 2, 90, 920, 1413), ('s04', 2, 90, 921, 1413), ('s05', 2, 90, 884, 1028), ('s06a', 2, 90, 907, 1413), ('s06b', 2, 90, 934, 1413), ('s07', 2, 90, 924, 1428), ('s08c', 2, 90, 879, 1413)]`
- PASS — Legendas retêm 0,6 s após a fala e duram ≥ 1,8 s (a pergunta é exibida pela vinheta oficial e sai com a fala do convite): `[('s01a', 0.65), ('s01b', 0.65), ('s02a', 0.65), ('s02b', 0.65), ('s03', 0.65), ('s04', 0.65), ('s05', 0.65), ('s06a', 0.65), ('s06b', 0.65), ('s07', 0.65), ('s08c', 0.65)]`
- PASS — Legenda do convite sai até 0,5 s depois do início da vinheta: `61.27375`
- PASS — Vinheta oficial dentro da oitava cena e sem avisos: `{'enabled': True, 'total': 64, 'duration': 3, 'k': 1, 't0': 61, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 61, 'lock': 62, 'signatureAt': 61.35, 'popAt': 62.62, 'glintAt': 63.48, 'end': 64, 'warnings': [], 'question': 'E você imaginaria a Terra na rota de um objeto invisível?', 'questionStart': 53.944}`
- PASS — Pergunta sincronizada na imagem oficial: `{'imagem': 53.944, 'fala': 53.94375}`
- PASS — Margem lateral ≥ 58 px em todos os textos de leitura de 0 a 56,5 s: `{'medições': 2143, 'violações': []}`
- PASS — Texto funcional ≥ 20 px (0 a 53,5 s, antes do plano geral da cena 8): `{'mínimo_px': 20, 'medições': 1397, 'abaixo': []}`
- PASS — Mapas, globos e imagens de satélite: não aplicável (nenhum mapa é mostrado; carta celeste é esquema fictício): `Sem fronteiras, sem China em quadro.`
- PASS — Stem atual: narracao: `d590839b7e8bcf37633a09de941f0331c13da6d8fc0ffcc1a2f3d97b113b33a5`
- PASS — Stem atual: musica: `15cfce51c211c1a6c1a23a5833948ba358e6c6d72489b3fdd8d0141d1377a81a`
- PASS — Stem atual: efeitos: `8d6b39b5967ca5568aa266dc98761588d5efb8150344ba2e0c2d10e4fd3b8496`
- PASS — Stem atual: ambiencia: `64047f55c91ea29cdc35146beec363241272149e68eea5e3a8876dd79900fa0f`
- PASS — Stem atual: mix: `0eebece41d13b9f66f9bc69b65923a5ce6d927c461b6bcb1b053e130aa6863da`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 3.5762786865234375e-07}`
- PASS — Dois quase-silêncios reais: sem voz, música nem foley; só ruído de sala (≥ 0,9 s, ≥ 18 dB abaixo da fala): `[{'t0': 23.330000000000002, 't1': 24.3875, 'music_peak': 0.0, 'fx_peak': 0.0, 'voice_peak': 0.0, 'ambience_rms_dbfs': -39.3629976343766, 'mix_rms_dbfs': -39.3629976343766}, {'t0': 51.91625, 't1': 53.57375, 'music_peak': 0.0, 'fx_peak': 0.0, 'voice_peak': 0.0, 'ambience_rms_dbfs': -39.29603149609037, 'mix_rms_dbfs': -39.29603149609037}]`
- PASS — Depois do 1.º quase-silêncio entram as cordas (J-cut, 0,30 s antes do corte) e o corte da cena 4: `{'musica_pico_apos_silencio': 0.020499467849731445, 'fx_pico_no_corte': 0.15076255798339844}`
- PASS — Depois do 2.º quase-silêncio o primeiro som é o acorde de vidro do anel (L-cut sob a pergunta) e o corte: `{'fx': 0.3242051601409912, 'musica': 0.07080018520355225, 'vidro_em': 53.62375}`
- PASS — Níveis relativos à voz na fala (RMS): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB: `{'music': -20.5, 'effects': -15.600246397778443, 'ambience': -21.02305044894763}`
- PASS — Pico da mix ≤ 0,86 e stems sem clipping: `{'mix': 0.7855297883591353, 'music': 0.10430906905987458, 'fx': 0.40471699971645775}`
- PASS — Paleta do estilo na partitura: cravo, fagote, spiccato, harpa, celesta e caixinha de música: `{'instrumentos': ['bn', 'box', 'cel', 'harp', 'hc', 'pad', 'sp'], 'notas': 173}`
- PASS — Foley de materiais do estilo no mix: papel (roll, cut, slap), pena, letras, compasso, hachura, régua T, carimbo, cliques de peça: `{'pen': 14, 'roll': 2, 'letters': 25, 'compass': 9, 'hatch': 16, 'stamp': 1, 'slap': 2, 'cut': 7, 'tslide': 5, 'tick': 7, 'click': 21, 'phantom': 1, 'sweep': 3, 'tideSlide': 1, 'tear': 1, 'ring': 1, 'lights': 1, 'ese-signature': 1, 'ese-lock': 1, 'ese-pop': 1, 'ese-glint': 1}`
- PASS — Técnica 1 — ordem de desenho com pena luminosa (linhas de centro, contorno, hachura, cotas, balões, rótulos): `{'pen': 14, 'letters': 25, 'hatch': 16, 'compass': 9}`
- PASS — Técnica 2 — anotações vivas: cotas e gráficos que acompanham a integração (resíduo, e × q, trilhas) e balões ligados às palavras: `{'tick': 7, 'simulações': {'A': {'q': 296.8715887640177, 't': 142}, 'B': {'q': 61.9551633163449, 't': 28.330000000000002}, 'C': {'q': 1.716802784448768, 't': 5.155}}}`
- PASS — Técnica 3 — número de figura riscado e reescrito como transição (FIG. n−1 riscado, FIG. n escrito): `figTag nas cenas 1–7; ver strips`
- PASS — Técnica 4 — bloco de título como história (REVISÕES A/B/C e STATUS INVISÍVEL / DETECTADO PELOS EFEITOS) na cena 8: `cena 8`
- PASS — Técnica 5 — carimbo vermelho usado exatamente uma vez no código e nos eventos: `{'chamadas': 1, 'eventos': 1}`
- PASS — Técnica 6 — linha fantasma para o corpo escuro (tracejado de fantasma, evento phantom): `{'phantom': 1}`
- PASS — Técnica 7 — símbolo que vira real uma vez: o anel de Einstein (brilho com volume) e nenhuma outra coisa fora da linguagem de desenho: `{'ring': 1}`
- PASS — Lente gravitacional por lente pontual (θ − θ_E²/θ = β), não por desenho arbitrário: `src/lens.js`
- PASS — Valores do bloco de título coerentes com as integrações (q ~ 300, ~ 60, ~ 2 UA): `{'A': 296.8715887640177, 'B': 61.9551633163449, 'C': 1.716802784448768}`
- PASS — Números exibidos na tela têm fonte em FACTS.md: `{'1 560': True, '24 000': True, '696 000': True, '7,15': True, '4 960': True, '29,5': True, '50 km/s': True, '1 milhão de km': True, '10 M☉': True, '297 UA': True}`
- PASS — Formato: 1080×1920, H.264, 30 fps: `{'codec_name': 'h264', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '30/1', 'side_data_list': [{}]}`
- PASS — Quadros finais extraídos do MP4 atual (1080×1920): `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 61, 61.6, 62, 62.8, 63.95], 'mp4_sha256': '3570dc7d8d10e8052751a510b23354d20db5612a3aa8e06776082fd2b47206a6'}`
- PASS — Movimento: nenhuma janela de 1 s antes da vinheta sem variação de imagem (< 0,05 de diferença média): `{'janelas_paradas': [], 'menor_media': 0.39262654320987656}`
- PASS — Sem quadros pretos nem ladrilhos pretos de um quadro (fração de pixels < 3/255 estável entre vizinhos): `{'picos': [], 'max_fracao_antes_da_vinheta': 0.0}`
- PASS — Vermelho (carimbo) ausente antes da queda e presente depois; nas cenas 2–7 não aparece (a vinheta oficial tem vermelho próprio): `{'antes': 0.0, 'depois_na_cena_1': 0.02410493827160494, 'cenas_2_a_7_max': 0.0}`
- PASS — Sem créditos de demo na imagem/código narrativo: `Busca textual nos arquivos autorais; último quadro requer inspeção real.`

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência: `FACTS.md`. Originalidade: `comparacao.jpg` e o teste dos seis aspectos na revisão visual. Nenhum check automático declara audição.
A escuta humana em dispositivo físico não ocorreu e permanece pendente e recomendada, fora da aprovação técnica.
As cenas 3, 4 e 5 são esquemas ilustrativos de integrações newtonianas planas (um caso por cenário, resultados rotulados na tela); a lente gravitacional é lente pontual ilustrativa; o corpo é sempre linha fantasma.
Fumaça, lava, impactos e mapas: não aplicáveis (tiras correspondentes marcadas como não aplicáveis).
Divergências registradas: 30 fps (vinheta e validador oficiais) em vez de 24 fps do STYLE; −16 LUFS em vez de −14; legendas na zona do canal.

## Reconstrução

`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.
## Thumbnail (2026-11-12)

`thumbnail.jpg`, 1080 × 1920 (9:16, igual ao MP4 e a `params`), JPEG qualidade 95. Checks reais em `validation/thumbnail-checks.json` (14/14 ok, etapa `thumbnail-check`): resolução/proporção, logo 162 × 162 px (15 %) em x=788, y=1229 (área visível 797–939 × 1239–1381), logo inteiro na faixa y=250–1440 e nos recortes 2:3, 3:4 e 1:1, texto "E SE" + título de `episode.json`, assunto à esquerda do logo, contraste reduzido a 270 px. Prévias em `validation/thumb-*.jpg`; inspeção em `validation/thumbnail-review.md`. Esses checks não fazem parte de `tools/validate_extra.py` (episódio já entregue; a etapa `validate` não foi reexecutada). As revisões do vídeo não foram tocadas.
