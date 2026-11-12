# Validação — E se GTA 6 tivesse uma missão secreta em 16 bits? — Missão 01: O Último Carregamento

MP4: `gta6-pixel-missao-01.mp4` — SHA-256 `f25c806d8927537e5ae2ec183574b9cc5ef692d8425bf4cc09974cecb0ae1ff9`.
Checks oficiais da vinheta/integração: 34/34. Complementares: 38/38.

## Confirmações pedidas

- Resolução **1080×1920**, proporção **9:16** nativa (framebuffer 180×320 ×6, sem barras pretas), **30/1 fps**, duração real **67.999 s** (pedido: 60–98 s; canal: 60–70 s).
- Oito cenas narrativas contíguas: s01 0.00–8.38, s02 8.38–14.38, s03 14.38–21.38, s04 21.38–27.38, s05 27.38–34.38, s06 34.38–40.88, s07 40.88–48.38, s08 48.38–68.00.
- Estilo **pixel-rpg** (16-bit Pixel RPG): paleta indexada de 36 cores, rolagem lateral com parallax, mapa de cima, mosaico, caixa de diálogo como legenda.
- Vinheta oficial E SE...? integrada à oitava cena nos últimos 3 s (65–68 s), checks oficiais de integração e layout.
- Continuidade com a minissérie (HUD da Parte 1, relógio entre o píer e o Farol, conversível Brisa, cidade, interface) e documentos de continuidade atualizados.
- Ausência de recursos de GTA: toda a arte, o som e o código são originais (busca textual no código e CREDITS); fan-fiction sem associação com a Rockstar Games.

## Evidências técnicas

- PASS — Estilo oficial pixel-rpg declarado no manifesto e STYLE.md existente: `pixel-rpg`
- PASS — Framebuffer nativo 180×320 ampliado ×6 sem suavização: todos os blocos 6×6 são uniformes em 14 quadros amostrados: `{'native': {'w': 180, 'h': 320, 'scale': 6}, 'quadros': 21}`
- PASS — Paleta indexada: só as 36 cores (ENDESGA-32 + 4 duplicatas protegidas), no máximo 36 cores por quadro, nenhum bloco fora da paleta: `{'max_cores': 26, 'blocos_fora': 0}`
- PASS — Determinismo em ordem inversa: canvas do jogo e vinheta idênticos bit a bit em 15 quadros: `{'quadros': 22, 'pixels_diferentes': 0}`
- PASS — Técnica 1 — rolagem lateral com parallax (cenas 2, 3, 4 e 6): motor em eventos, ultrapassagem, travelling no porto e beco → rua → fábrica, com tiras de 0,2 s: `{'drive': 5, 'swerve': 4}`
- PASS — Técnica 2 — mapa de cima com a câmera seguindo (cena 5): curvas de 90° com derrapagem, caixa que derruba um Corvo, táxi cruzando: `{'screech': [29.325, 30.485, 32.195, 33.325], 'crash': [31.786]}`
- PASS — Técnica 3 — quadro fixo com a UI no terço de cima (cena 1): janela de missão com cursor que escolhe ACEITAR e janela de voz com retrato: `{'textos_3s': ['MISSÃO SECRETA', 'O ÚLTIMO CARREGAMENTO', 'RECOMPENSA ¢ 0500', 'ACEITAR', 'RECUSAR', '¢ 0120'], 'textos_6.5s': ['VOZ DESCONHECIDA', 'TELEFONE', '¢ 0120', '22:12', 'OBJETIVO: ATENDER'], 'select': 1}`
- PASS — Técnica 4 — zoom por mosaico numa miniatura (cena 7 → 8): a fotografia dentro da maleta aberta expande até a tela cheia (nunca fade alfa), mais cinco mosaicos entre cenas: `{'mosaicos': 5, 'zoom_t': [47.605]}`
- PASS — Técnica 5 — UI como narração: o objetivo da HUD muda a cada cena (ATENDER → IR AO PORTO → ACHAR O CARRO → FUJA → DESPISTE → ABRIR A MALETA → ???), MISSÃO CUMPRIDA e ITEM OBTIDO: `{'3': 'OBJETIVO: ATENDER', '10': 'OBJETIVO: IR AO PORTO', '17': 'OBJETIVO: ACHAR O CARRO', '24': 'FUJA DOS CAPANGAS!', '31': 'DESPISTE OS CARROS', '37': 'DESPISTE OS CARROS', '44': 'OBJETIVO: ABRIR A MALETA', '56': 'OBJETIVO: ???'}`
- PASS — Técnica 6 — cores protegidas e transições: coral só em Beto; o ciano (o impossível) só aparece na fotografia, na moldura, na legenda e na mensagem (medido nos quadros finais abaixo): `ver o check de pixels de cor`
- PASS — Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts): `[('s01', 4, 60, 960, 1380), ('s01v', 2, 60, 960, 1272), ('s02', 3, 60, 960, 1320), ('s03', 3, 60, 960, 1320), ('s04', 3, 60, 960, 1320), ('s05', 3, 60, 960, 1320), ('s06', 3, 60, 960, 1320), ('s07', 4, 60, 960, 1380), ('s08h', 3, 60, 960, 1320), ('s08m', 2, 60, 960, 1272), ('s08c', 3, 60, 960, 1320)]`
- PASS — Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s: `[('s01', 0.6), ('s01v', 0.6), ('s02', 0.6), ('s03', 0.6), ('s04', 0.6), ('s05', 0.6), ('s06', 0.6), ('s07', 0.6), ('s08h', 0.6), ('s08m', 0.6), ('s08q', 0.6), ('s08c', 0.6)]`
- PASS — Oito cenas contíguas; vinheta oficial nos três últimos segundos dentro da oitava, sem avisos: `{'cenas': [('s01', 0.0, 8.375), ('s02', 8.375, 14.375), ('s03', 14.375, 21.375), ('s04', 21.375, 27.375), ('s05', 27.375, 34.375), ('s06', 34.375, 40.875), ('s07', 40.875, 48.375), ('s08', 48.375, 68.0)], 'outro': {'enabled': True, 'total': 68, 'duration': 3, 'k': 1, 't0': 65, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 65, 'lock': 66, 'signatureAt': 65.35, 'popAt': 66.62, 'glintAt': 67.48, 'end': 68, 'warnings': [], 'question': 'E se alguém soubesse todas as suas próximas decisões?', 'questionStart`
- PASS — Pergunta final sincronizada na imagem oficial antes da vinheta: `{'imagem': 57.87, 'fala': 57.87}`
- PASS — Roteiro da missão: ligação com recompensa, conversível até o porto, maleta, emboscada, perseguição, fuga, entrega, fotografia, mensagem e a pergunta final pedida: `{'s01': 'Beto recebe uma ligação misteriosa sobre um carro escondido no porto.', 's01v': 'Tem um carro no porto. Traga a maleta.', 's04': 'Então criminosos chegam para buscar a carga. Beto precisa fugir.', 's08h': 'Dentro, uma fotografia dele mesmo, num dia que ainda não aconteceu.', 's08m': 'Nós sabemos o que você vai fazer.', 's08q': 'E se alguém soubesse todas as suas próximas decisões?'}`
- PASS — Continuidade na tela com a minissérie: HUD da Parte 1 (♥ ¢ relógio, ¢ 0120 sem mudar), relógio de jogo 22:12 → 23:03 antes do Farol das 23:10, Beto de casaco coral no conversível Brisa, veículos e cidade já cadastrados: `{'3': '22:12', '10': '22:20', '17': '22:31', '24': '22:38', '31': '22:44', '37': '22:52', '44': '22:58', '56': '23:03'}`
- PASS — Documentos de continuidade da minissérie atualizados com novos personagens, veículos e locais (sem sobrescrever as decisões anteriores): `{'SERIES_BIBLE.md': {'bytes': 5369, 'secoes_ok': True}, 'CONTINUIDADE.md': {'bytes': 10380, 'secoes_ok': True}, 'PERSONAGENS.md': {'bytes': 5642, 'secoes_ok': True}, 'CIDADE.md': {'bytes': 5153, 'secoes_ok': True}, 'RECURSOS-REUTILIZAVEIS.md': {'bytes': 10036, 'secoes_ok': True}}`
- PASS — Os episódios anteriores não foram modificados: parte-1, parte-2 e parte-3 mantêm VALIDATION.md e MP4 com os hashes registrados: `hashes dos MP4 das três partes conferidos contra os VALIDATION.md`
- PASS — Stem atual: narracao: `705fe4490edb7a7231f122a3a22874c795beb3f10304505105b1cc17e876d096`
- PASS — Stem atual: musica: `39e33d7af016a002b3ba15baedfcb12bd57c8e77acb2dc5aa0b3c7b2679ccf41`
- PASS — Stem atual: efeitos: `81b2ee299cf9be20104d02a116e6d507571f928398646b5299e9c0518f001a7b`
- PASS — Stem atual: ambiencia: `96891731bb3cec970853e6b23bcc5e96cc30423ef581d573e57dc4b673e81cc1`
- PASS — Stem atual: mix: `65a20eb2021a176c4e8fdf3a34bc0e3918d92dbcd489bb5713e2a48b03b7ae0b`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 3.5762786865234375e-07}`
- PASS — Silêncio real (cena 7): zero em voz, música, foley e ambiência (≥ 0,6 s), imediatamente antes de a fotografia subir: `{'t0': 47.005, 't1': 47.605000000000004, 'music_peak': 0.0, 'fx_peak': 0.0, 'ambience_peak': 0.0, 'voice_peak': 0.0, 'mix_peak': 0.0}`
- PASS — Níveis relativos à voz na fala (RMS global): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB: `{'music': -20.5, 'effects': -15.5, 'ambience': -22.5}`
- PASS — Pico da mix ≤ 0,88 e stems sem clipping: `{'mix': 0.7359619947363067, 'music': 0.09722293998883606, 'fx': 0.33330890455790585}`
- PASS — Um som orgânico (respiração de Beto ao fim da fuga) e voz de telefone tratada (banda 350–3400 Hz, taxa reduzida, chiado, eco curto) nas duas falas do chamador: `{'organico': {'what': 'respiração de Beto ao fim da fuga (ruído filtrado, sem crush)', 't': [45.475]}, 'telefone': {'cues': ['s01v', 's08m'], 'processing': 'banda 350–3400 Hz, taxa reduzida, chiado e eco curto'}}`
- PASS — Arranjo por cena: a música cresce da tensão do porto (cena 3) até a perseguição (cena 5) e recua na entrega (cena 7): `{'s03': -41.7, 's04': -37.0, 's05': -35.0, 's06': -35.6, 's07': -38.3}`
- PASS — Música original (Tema da Missão, lá menor, 120 bpm): Am na entrega e depois o acorde suspenso E7sus, sem resolver, até a vinheta: `{'am_entrega': [45, 57, 60, 64, 69], 'e7sus': [40, 57, 59, 62, 64, 69]}`
- PASS — Formato: 1080×1920 (9:16), H.264, 30 fps, duração real 68 s (±0,1), sem barras pretas: `{'codec_name': 'h264', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '30/1', 'duration': '67.999349', 'side_data_list': [{}]}`
- PASS — Quadros finais extraídos do MP4 atual (1080×1920): `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64, 65.0, 65.6, 66.0, 66.8, 67.95], 'mp4_sha256': 'f25c806d8927537e5ae2ec183574b9cc5ef692d8425bf4cc09974cecb0ae1ff9'}`
- PASS — Cores protegidas: coral (Beto) nos quadros com ele em cena; ciano AUSENTE em todas as cenas de jogo (1 a 7) e abundante só na fotografia, na moldura e na mensagem (cena 8 e zoom final): `{'coral_px': {3.0: 540, 19.0: 540, 22.5: 468, 44.5: 540}, 'ciano_px': {5.0: 0, 12.0: 0, 22.0: 0, 30.0: 0, 38.0: 0, 44.0: 0, 47.4: 2952, 52.0: 38772, 56.5: 45108}}`
- PASS — Movimento contínuo: nenhuma janela de 1 s antes da vinheta totalmente parada: `{'janelas_paradas': [], 'menor_media': 0.06015817901234569, 'frames_10fps': 680}`
- PASS — Sem quadros pretos acidentais (fração de pixels < 3/255 estável entre vizinhos; escurecimento da vinheta é planejado): `{'picos': [], 'max_fracao_antes_vinheta': 0.00030092592592592595}`
- PASS — Sem créditos de demo/biblioteca na imagem/código narrativo: `Busca textual nos arquivos autorais; último quadro requer inspeção real.`
- PASS — Sem ativos de GTA/jogos existentes no código: nenhuma ocorrência de nomes de jogo, empresa ou console em src/*.js ("GTA" aparece só na fala/legenda de lines.json e no <title> de metadados do HTML, nunca desenhado no quadro): `Busca textual em src/*.js.`
- PASS — Sem números de fato real na tela: só horas fictícias de HUD (FACTS.md registra a ausência de dados): `FACTS.md`

## Divergências registradas (episode.json → exceptions)

- 30 fps: exigido pelo usuário (STYLE sugere 24); a vinheta oficial e o validador do canal também fixam 30 fps. STYLE.md e validador não foram alterados.
- Estilo repetido: pixel-rpg igual ao dos dois episódios anteriores (universo da minissérie); muda a gramática.
- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical.
- −16 LUFS (STYLE: −14) pelo contrato do canal.
- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.
- Duração de 68 s (pedido 60–98 s; canal 60–70 s); a vinheta fica nos três últimos segundos.
- Premissa fictícia: Porto Coral e a missão são originais; nenhum ativo de GTA.

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.
A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.
As falas do chamador (outra voz TTS, filtrada como telefone) foram checadas só por ASR.

## Reconstrução

`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.