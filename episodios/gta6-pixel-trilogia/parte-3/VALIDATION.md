# Validação — E se GTA 6 tivesse sido lançado em 1995? — Parte 3: A Última Missão

MP4: `parte-3.mp4` — SHA-256 `f3d2f38bee9c75d80db0e8b38d4218854a31cf6249c76d67f9125a5eca3a6622`.
Checks oficiais da vinheta/integração: 34/34. Complementares: 39/39.

## Resumo das confirmações pedidas

- Duração real: **64.000 s** (formato 1080×1920, 30/1 fps, H.264/AAC 48 kHz).
- Oito cenas narrativas contíguas: s01 0.00–5.55, s02 5.55–10.80, s03 10.80–16.80, s04 16.80–25.35, s05 25.35–32.25, s06 32.25–40.05, s07 40.05–46.65, s08 46.65–64.00.
- Estilo **pixel-rpg** (16-bit Pixel RPG): framebuffer 180×320 ×6, 36 cores indexadas, mosaico, colapso e inundação de paleta, LUTs, caixa de diálogo como legenda (evidências abaixo).
- Vinheta oficial: 61–64 s, integrada à oitava cena (checks oficiais de integração e de layout).
- Fecho da trilogia: ARQUIVO 02 — SALVO: HOJE nos créditos, ciano ausente depois da inundação, dominante E7sus resolvida em Am e pergunta "E você, salvaria por cima ou começaria de novo?".
- Documentação da série atualizada (CONTINUIDADE, SERIES_BIBLE, PERSONAGENS, CIDADE, RECURSOS, PLANO-PARTE-3); não há Parte 4.

## Evidências técnicas

- PASS — Estilo oficial pixel-rpg declarado no manifesto e STYLE.md existente: `pixel-rpg`
- PASS — Framebuffer nativo 180×320 ampliado ×6 sem suavização: todos os blocos 6×6 são uniformes em 14 quadros amostrados: `{'native': {'w': 180, 'h': 320, 'scale': 6}, 'quadros': 20}`
- PASS — Paleta indexada: só as 36 cores (ENDESGA-32 + 4 duplicatas protegidas), no máximo 36 cores por quadro, nenhum bloco fora da paleta: `{'max_cores': 30, 'blocos_fora': 0}`
- PASS — Determinismo em ordem inversa: canvas do jogo e vinheta idênticos bit a bit em 15 quadros: `{'quadros': 21, 'pixels_diferentes': 0}`
- PASS — Técnica 1 (movimento nativo) — colapso e inundação de paleta: noite → 16 → 8 → 4 → branco por dissolução Bayer → manhã por varredura Bayer; cores por quadro caem a cada degrau e as tiras de 0,2 s existem: `{'bitdrops': [37.2, 37.5, 37.8, 38.1], 'inundacao': [38.4, 39.6], 'cores_por_quadro': {37.0: 24, 37.6: 12, 38.0: 8, 38.9: 25}}`
- PASS — Técnica 2 — salvar arquivos como memória: janela SALVAR JOGO com ARQUIVO 01 × ARQUIVO NOVO, cursor que hesita e seleciona; ARQUIVO 02 salvo nos créditos: `{'cursor': 4, 'select': 1, 'textos_34s': ['SALVAR JOGO', 'SALVAR POR CIMA', 'ARQUIVO 01', 'ARQUIVO NOVO', 'ARQUIVO 02', '¢ 0120', '05:40', 'SEGREDOS 5/5'], 'textos_45s': ['ARQUIVO 02', 'BETO - 100%', 'SALVO: HOJE', '¢ 0120', '05:52', 'SEGREDOS 5/5']}`
- PASS — Técnica 3 — hold com troca de paleta em degraus: a ilha entra em glitch (inversão de 2 degraus) quando o relógio para e as ondas congelam; o mesmo recurso no colapso do Farol: `{'flashes': [[12.56, 12.66], [13.06, 13.16]], 'relogio_para': 12.56}`
- PASS — Técnica 4 — vista de costas no limiar: Beto de costas diante da porta do Arquivo 00, que sobe e deixa escapar a luz ciano: `{'porta': [14.87], 'textos_13.5s': ['ARQUIVO 00', '¢ 0120', '04:44', 'SEGREDOS 5/5', 'ATENÇÃO']}`
- PASS — Técnica 5 — mapa de cima com pan em inteiros e créditos sobre o mapa (Cida, Tonico e figurantes voltando para casa): `{'textos_41.5s': ['PORTO CORAL', 'DE MARINA VAZ', 'MARÉ ALTA', '¢ 0120', '05:52']}`
- PASS — Técnica 6 — UI como narração e transições por mosaico entre cenas (nunca fade alfa): item obtido, cartão do arquivo, janela de voz de Marina: `{'mosaicos': 6, 'textos_4.5s': ['MARIA LUZ', 'ITEM OBTIDO', 'CHAVE DA ILHA', 'ILHA SILÊNCIO', '¢ 0120', '04:12'], 'textos_19s': ['ARQUIVO 01', 'BETO - 100%', 'SALVO: ANTES DE CHEGAR', '¢ 0120', '04:44'], 'textos_24s': ['MARINA VAZ', 'VOZ NO RÁDIO', '¢ 0120', '04:44', 'SEGREDOS 5/5']}`
- PASS — Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts): `[('s01', 4, 60, 960, 1380), ('s02', 3, 60, 960, 1320), ('s03', 3, 60, 960, 1320), ('s04', 4, 60, 960, 1380), ('s04m', 2, 60, 960, 1272), ('s05', 4, 60, 960, 1380), ('s06', 2, 60, 960, 1272), ('s07', 3, 60, 960, 1320), ('s08h', 3, 60, 960, 1320), ('s08c', 3, 60, 960, 1320)]`
- PASS — Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s: `[('s01', 0.6), ('s02', 0.6), ('s03', 0.6), ('s04', 0.6), ('s04m', 0.6), ('s05', 0.6), ('s06', 0.6), ('s07', 0.6), ('s08h', 0.6), ('s08q', 0.6), ('s08c', 0.6)]`
- PASS — Oito cenas contíguas; vinheta oficial em 61–64 s dentro da oitava, sem avisos: `{'cenas': [('s01', 0.0, 5.55), ('s02', 5.55, 10.8), ('s03', 10.8, 16.8), ('s04', 16.8, 25.35), ('s05', 25.35, 32.25), ('s06', 32.25, 40.05), ('s07', 40.05, 46.65), ('s08', 46.65, 64.0)], 'outro': {'enabled': True, 'total': 64, 'duration': 3, 'k': 1, 't0': 61, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 61, 'lock': 62, 'signatureAt': 61.35, 'popAt': 62.62, 'glintAt': 63.48, 'end': 64, 'warnings': [], 'question': 'E você, salvaria por cima ou começaria de novo?', 'questionStart': 53.730000000000004}}`
- PASS — Pergunta final sincronizada na imagem oficial antes da vinheta: `{'imagem': 53.730000000000004, 'fala': 53.73}`
- PASS — Fecho: Marina explica o arquivo e a consequência (voz de rádio); a escolha ("arquivo novo"), a pergunta final e o cartucho guardado: `{'s04m': 'Se salvar por cima, o amanhã nunca chega.', 's06': 'Beto espera. Então decide: arquivo novo.', 's08h': 'No quarto, é manhã de verdade. Beto assopra o cartucho e o guarda.', 's08q': 'E você, salvaria por cima ou começaria de novo?'}`
- PASS — Continuidade na tela: chave da Ilha (Tonico), sala ARQUIVO 00, ARQUIVO 01 em ciano na janela de salvar e ARQUIVO 02 nos créditos: `{'4.5': ['MARIA LUZ', 'ITEM OBTIDO', 'CHAVE DA ILHA', 'ILHA SILÊNCIO', '¢ 0120', '04:12'], '13.5': ['ARQUIVO 00', '¢ 0120', '04:44', 'SEGREDOS 5/5', 'ATENÇÃO'], '29': ['SALVAR JOGO', 'SALVAR POR CIMA', 'ARQUIVO 01', '¢ 0120', '05:40', 'SEGREDOS 5/5'], '45': ['ARQUIVO 02', 'BETO - 100%', 'SALVO: HOJE', '¢ 0120', '05:52', 'SEGREDOS 5/5']}`
- PASS — HUD: SEGREDOS fica 5/5; ATENÇÃO fica ●●● até a escolha e cai a ○○○ na inundação (a cidade deixa de olhar); relógio de jogo cresce e para na ilha (04:44) até 05:52: `{'3': {'secrets': 5, 'attn': 3, 'clock': '04:12'}, '8': {'secrets': 5, 'attn': 3, 'clock': '04:30'}, '14': {'secrets': 5, 'attn': 3, 'clock': '04:44'}, '20': {'secrets': 5, 'attn': 3, 'clock': '04:44'}, '30': {'secrets': 5, 'attn': 3, 'clock': '05:40'}, '37': {'secrets': 5, 'attn': 3, 'clock': '05:40'}, '43': {'secrets': 5, 'attn': 0, 'clock': '05:52'}}`
- PASS — Documentação da trilogia atualizada para o fim da série (7 arquivos) com as seções exigidas: `{'SERIES_BIBLE.md': {'bytes': 5071, 'secoes_ok': True}, 'CONTINUIDADE.md': {'bytes': 8109, 'secoes_ok': True}, 'PERSONAGENS.md': {'bytes': 4887, 'secoes_ok': True}, 'CIDADE.md': {'bytes': 4497, 'secoes_ok': True}, 'ESTILO-VISUAL.md': {'bytes': 6377, 'secoes_ok': True}, 'RECURSOS-REUTILIZAVEIS.md': {'bytes': 9028, 'secoes_ok': True}, 'PLANO-PARTE-3.md': {'bytes': 3491, 'secoes_ok': True}}`
- PASS — Stem atual: narracao: `9437a6594a9c4c4de8ed58276ff8dc26bf07bace8e496b98fff174601171be8e`
- PASS — Stem atual: musica: `25220655bba52751db03e89d3a77974d7718f686aeb397c3a2d658168274660c`
- PASS — Stem atual: efeitos: `9e2fdd4cb9c9058686ea048ad852cc8aba961d0b118a85bdccbcd91f1c850927`
- PASS — Stem atual: ambiencia: `c5bb7ca650eff57010caf22d8a3940e8d264a8b0462cb568cf455e253a0541ee`
- PASS — Stem atual: mix: `486f0f2dc2e9441b7767bcfef46f08842d439bb532a709a990a9a94472a41992`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 3.5762786865234375e-07}`
- PASS — Silêncio real (cena 6): zero em voz, música, foley e ambiência (≥ 0,6 s), logo antes do primeiro degrau do colapso: `{'t0': 36.4, 't1': 37.2, 'music_peak': 0.0, 'fx_peak': 0.0, 'ambience_peak': 0.0, 'voice_peak': 0.0, 'mix_peak': 0.0}`
- PASS — Níveis relativos à voz na fala (RMS global): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB: `{'music': -20.5, 'effects': -15.5, 'ambience': -22.5}`
- PASS — Pico da mix ≤ 0,88 e stems sem clipping: `{'mix': 0.7376685640885773, 'music': 0.07911541539269522, 'fx': 0.36391558670515584}`
- PASS — Um som orgânico (assopro de Beto no cartucho, 51,8 s) e voz de rádio tratada para Marina (banda 350–3400 Hz, taxa reduzida, chiado, eco curto): `{'organico': {'what': 'assopro de Beto no cartucho (ruído filtrado, sem crush)', 't': [51.82]}, 'radio': {'cue': 's04m', 't0': 22.05, 'speech_end': 24.49, 'processing': 'banda 350–3400 Hz, taxa reduzida, chiado e eco curto'}}`
- PASS — A música perde uma camada a cada degrau do colapso (RMS da música cai a cada bit-drop) e a banda inteira volta na inundação: `{'rms_db_por_degrau': [-36.5, -36.8, -38.0, -200.0], 'rms_db_inundacao': -32.1}`
- PASS — Cena 3 quase em silêncio: a música some quando o relógio para (RMS ≥ 30 dB abaixo da voz) e só a porta e o tique restam: `{'musica_db': -72.1, 'voz_db': -17.4}`
- PASS — Música: a dominante E7sus (cenas 5–6) é resolvida — E7 e depois Am sustentado (A C E A) até a vinheta, sem eco no corpo da banda: `{'am_final': [45, 57, 60, 64, 69], 'E7': [57.6]}`
- PASS — Formato: 1080×1920, H.264, 30 fps, duração real 64 s (±0,1): `{'codec_name': 'h264', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '30/1', 'duration': '64.000000', 'side_data_list': [{}]}`
- PASS — Quadros finais extraídos do MP4 atual (1080×1920): `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 61, 61.6, 62, 62.8, 63.95], 'mp4_sha256': 'f3d2f38bee9c75d80db0e8b38d4218854a31cf6249c76d67f9125a5eca3a6622'}`
- PASS — Cores protegidas: coral (Beto e o cartucho dourado) em luar, interior, farol e quarto; ciano (o impossível) abundante até a escolha e AUSENTE depois da inundação (créditos e quarto): `{'coral_px': {3.0: 540, 22.0: 1620, 34.0: 576, 50.0: 576}, 'ciano_px': {12.0: 5472, 22.5: 18036, 36.0: 4932, 44.3: 0, 50.0: 0, 52.5: 0}}`
- PASS — Movimento contínuo: nenhuma janela de 1 s antes da vinheta totalmente parada: `{'janelas_paradas': [], 'menor_media': 0.06897916666666667, 'frames_10fps': 640}`
- PASS — Sem quadros pretos acidentais (fração de pixels < 3/255 estável entre vizinhos; escurecimento da vinheta é planejado): `{'picos': [], 'max_fracao_antes_vinheta': 0.0006790123456790123}`
- PASS — Sem créditos de demo/biblioteca na imagem/código narrativo: `Busca textual nos arquivos autorais; último quadro requer inspeção real.`
- PASS — Sem ativos de GTA/jogos existentes no código: nenhuma ocorrência de nomes de jogo, empresa ou console em src/*.js ("GTA" aparece só na fala/legenda de lines.json e no <title> de metadados do HTML, nunca desenhado no quadro): `Busca textual em src/*.js.`
- PASS — Sem números de fato real na tela: só horas fictícias de HUD (FACTS.md registra a ausência de dados): `FACTS.md`

## Divergências registradas (episode.json → exceptions)

- 30 fps (STYLE: 24 fps): a vinheta oficial e o validador/preflight do canal fixam 30 fps; STYLE.md e validador não foram alterados. Decisão **confirmada pelo usuário** ("Manter 30 fps") na Parte 1 e mantida aqui.
- Estilo repetido: pixel-rpg igual ao das partes 1 e 2 (minissérie em um estilo só); muda a gramática e a composição.
- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical do canal.
- −16 LUFS (STYLE: −14) pelo contrato do canal.
- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.
- Premissa fictícia: Porto Coral e o cartucho são originais, apenas inspirados na ideia de mundo aberto dos anos 90; nenhum ativo de GTA.

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.
A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.
A voz de rádio de Marina (outra voz TTS, filtrada) foi checada só por ASR.

## Reconstrução

`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.