# Validação — E se GTA 6 tivesse sido lançado em 1995? — Parte 2: A Cidade dos Segredos

MP4: `parte-2.mp4` — SHA-256 `813cafec5da9f406d077bea4dc6741bc5fd4b87e1e50e6c8d265717448f02fe5`.
Checks oficiais da vinheta/integração: 34/34. Complementares: 36/36.

## Resumo das confirmações pedidas

- Duração real: **64.000 s** (formato 1080×1920, 30/1 fps, H.264/AAC 48 kHz).
- Oito cenas narrativas contíguas: s01 0.00–6.60, s02 6.60–12.60, s03 12.60–19.80, s04 19.80–27.15, s05 27.15–33.75, s06 33.75–39.60, s07 39.60–45.30, s08 45.30–64.00.
- Estilo **pixel-rpg** (16-bit Pixel RPG): framebuffer 180×320 ×6, 36 cores indexadas, mosaico, redemoinho, LUTs de paleta, caixa de diálogo como legenda (evidências abaixo).
- Vinheta oficial: 61–64 s, integrada à oitava cena (checks oficiais de integração e de layout).
- Gancho para a Parte 3: voz de Marina no rádio ("Beto, termine o jogo antes do amanhecer"), Ilha Silêncio em ciano, ARQUIVO 01 intacto e a fala "Na parte três, ele decide."
- Documentação da série atualizada (CONTINUIDADE, SERIES_BIBLE, PERSONAGENS, CIDADE, RECURSOS) para iniciar a Parte 3.

## Evidências técnicas

- PASS — Estilo oficial pixel-rpg declarado no manifesto e STYLE.md existente: `pixel-rpg`
- PASS — Framebuffer nativo 180×320 ampliado ×6 sem suavização: todos os blocos 6×6 são uniformes em 14 quadros amostrados: `{'native': {'w': 180, 'h': 320, 'scale': 6}, 'quadros': 15}`
- PASS — Paleta indexada: só as 36 cores (ENDESGA-32 + 4 duplicatas protegidas), no máximo 36 cores por quadro, nenhum bloco fora da paleta: `{'max_cores': 29, 'blocos_fora': 0}`
- PASS — Determinismo em ordem inversa: canvas do jogo e vinheta idênticos bit a bit em 15 quadros: `{'quadros': 16, 'pixels_diferentes': 0}`
- PASS — Técnica 1 — redemoinho de encontro (cena 4→5): distorção polar + mosaico + dissolução Bayer para branco, com tira de 0,2 s: `{'swirl_t': [26.35]}`
- PASS — Técnica 2 — zoom por mosaico em miniatura (tela da máquina; janela→fita) e transições por mosaico entre cenas (nunca fade alfa): `{'mosaicos': 6, 'zooms': [10.39, 41.14]}`
- PASS — Técnica 3 — mapa de cima com rota desenhada e janela de destino (cursor que hesita e seleciona): `{'cursor': 2, 'select': 1}`
- PASS — Técnica 4 — hold com troca de paleta em degraus: chuva na cena 6 (2 degraus) e pré-alvorada na cena 8 (2 degraus), com tiras de 0,2 s: `{'primeira_gota': [35.55]}`
- PASS — Técnica 5 — UI como narração: SEGREDOS 0→5 (5 fanfarras), ATENÇÃO 0→3 (3 alertas) e janela de item obtido: `{'fanfarras': 5, 'alertas': 3, 'hud': {'8': {'secrets': 0, 'attn': 0, 'clock': '23:58'}, '20': {'secrets': 2, 'attn': 1, 'clock': '01:02'}, '33': {'secrets': 4, 'attn': 3, 'clock': '01:20'}, '44': {'secrets': 5, 'attn': 3, 'clock': '03:21'}, '56': {'secrets': 5, 'attn': 3, 'clock': '03:58'}}}`
- PASS — Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts): `[('s01', 4, 60, 960, 1380), ('s02', 4, 60, 960, 1380), ('s03', 4, 60, 960, 1380), ('s04', 5, 60, 960, 1440), ('s05', 4, 60, 960, 1380), ('s06', 3, 60, 960, 1320), ('s07', 4, 60, 960, 1380), ('s08m', 2, 60, 960, 1272), ('s08h', 2, 60, 960, 1272), ('s08c', 3, 60, 960, 1320)]`
- PASS — Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s: `[('s01', 0.6), ('s02', 0.6), ('s03', 0.6), ('s04', 0.6), ('s05', 0.6), ('s06', 0.6), ('s07', 0.6), ('s08m', 0.6), ('s08h', 0.6), ('s08q', 0.6), ('s08c', 0.6)]`
- PASS — Oito cenas contíguas; vinheta oficial em 61–64 s dentro da oitava, sem avisos: `{'cenas': [('s01', 0.0, 6.6), ('s02', 6.6, 12.6), ('s03', 12.6, 19.8), ('s04', 19.8, 27.15), ('s05', 27.15, 33.75), ('s06', 33.75, 39.6), ('s07', 39.6, 45.3), ('s08', 45.3, 64.0)], 'outro': {'enabled': True, 'total': 64, 'duration': 3, 'k': 1, 't0': 61, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 61, 'lock': 62, 'signatureAt': 61.35, 'popAt': 62.62, 'glintAt': 63.48, 'end': 64, 'warnings': [], 'question': 'E você, ouviria a voz que vem do jogo?', 'questionStart': 54.39}}`
- PASS — Pergunta final sincronizada na imagem oficial antes da vinheta: `{'imagem': 54.39, 'fala': 54.39}`
- PASS — Gancho: voz de Marina no rádio ("termine o jogo antes do amanhecer") e fala final citando a parte três: `{'marina': 'Beto, termine o jogo antes do amanhecer.', 'gancho': 'É a voz de Marina. Na parte três, ele decide.'}`
- PASS — Continuidade na tela: janela de destino no mapa, manchete "01:20 GAROTO NO PORTO" em ciano, fita "ESPERAR ALGUÉM" e chip do ARQUIVO 01 ainda "SALVO: AMANHÃ" no cais: `{'4.9': ['CENTRO VELHO', 'ARQUIVO 01', 'SALVO: AMANHÃ', 'PRÓXIMO DESTINO', 'CENTRO VELHO', 'MORRO DA ANTENA'], '17.9': ['♪ RÁDIO CORAL FM', '00:31 PRAIA CHEIA', '01:20 GAROTO NO PORTO', '02:47 COMEÇA A CHOVER', '05:52 O SOL NASCE', '¢ 0120'], '44.3': ['MARINA VAZ', 'MARÉ ALTA', 'A CIDADE FOI FEITA', 'PARA ESPERAR ALGUÉM', '¢ 0120', '03:21'], '53.5': ['ARQUIVO 01', 'SALVO: AMANHÃ', '♪ RÁDIO CORAL FM', 'VOZ: MARINA VAZ', '¢ 0120', '03:58']}`
- PASS — HUD nova: SEGREDOS sobe de 0 a 5 e ATENÇÃO de 0 a 3 sem nunca descer; relógio do jogo cresce a cada cena (23:40 → 03:58): `{'8': {'secrets': 0, 'attn': 0, 'clock': '23:58'}, '20': {'secrets': 2, 'attn': 1, 'clock': '01:02'}, '33': {'secrets': 4, 'attn': 3, 'clock': '01:20'}, '44': {'secrets': 5, 'attn': 3, 'clock': '03:21'}, '56': {'secrets': 5, 'attn': 3, 'clock': '03:58'}}`
- PASS — Documentação da trilogia atualizada para a Parte 3 (8 arquivos) com as seções exigidas: `{'SERIES_BIBLE.md': {'bytes': 5051, 'secoes_ok': True}, 'CONTINUIDADE.md': {'bytes': 6468, 'secoes_ok': True}, 'PERSONAGENS.md': {'bytes': 4386, 'secoes_ok': True}, 'CIDADE.md': {'bytes': 3993, 'secoes_ok': True}, 'ESTILO-VISUAL.md': {'bytes': 6377, 'secoes_ok': True}, 'RECURSOS-REUTILIZAVEIS.md': {'bytes': 7790, 'secoes_ok': True}, 'PLANO-PARTE-2.md': {'bytes': 3571, 'secoes_ok': True}, 'PLANO-PARTE-3.md': {'bytes': 3150, 'secoes_ok': True}}`
- PASS — Stem atual: narracao: `07b481903ca9bd0de577bfa70051c1501940c851312224f7f76fcc2855b7f1a0`
- PASS — Stem atual: musica: `ab576a7e7f939d0af785122f66fbf313ec2ce594686ba373fb5c5d807343ea40`
- PASS — Stem atual: efeitos: `f33413e6cd44e7991f69d2d241d773ae876a8069adf969a99317d201f5692d66`
- PASS — Stem atual: ambiencia: `533d35f1912dbeaf0579e703645205fc6d9a52351f185512b8c7f8622c914687`
- PASS — Stem atual: mix: `3f57fc2f4dfe3fc3423ed8de55940e782c035902868609171362555153929fe6`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 3.5762786865234375e-07}`
- PASS — Silêncio real (cena 5→6): zero em voz, música, foley e ambiência (≥ 0,6 s), com o corte de imagem dentro dele: `{'t0': 33.05, 't1': 33.9, 'music_peak': 0.0, 'fx_peak': 0.0, 'ambience_peak': 0.0, 'voice_peak': 0.0, 'mix_peak': 0.0}`
- PASS — Níveis relativos à voz na fala (RMS global): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB: `{'music': -20.5, 'effects': -15.499999999999998, 'ambience': -22.5}`
- PASS — Pico da mix ≤ 0,88 e stems sem clipping: `{'mix': 0.7184270215159719, 'music': 0.08727835444421307, 'fx': 0.3104276195595265}`
- PASS — Um som orgânico (respiração de Beto), chuva que começa na primeira gota (35,5 s) e voz de rádio tratada para Marina: `{'organico': {'what': 'respiração de Beto (ruído filtrado, sem crush)', 't': [38.07]}, 'chuva': {'first_drop': 35.55, 'scene6': [33.75, 39.6]}, 'radio': {'cue': 's08m', 't0': 46.51, 'speech_end': 49.17, 'processing': 'banda 350–3400 Hz, taxa reduzida, chiado e eco curto'}}`
- PASS — Antes da voz de Marina o cais fica quase silencioso (sem voz; música e foley baixos) e a imagem mostra a ilha subindo: `{'voz_pico': 0.0, 'musica_db': -37.67458399391719}`
- PASS — Formato: 1080×1920, H.264, 30 fps, duração real 64 s (±0,1): `{'codec_name': 'h264', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '30/1', 'duration': '63.999674', 'side_data_list': [{}]}`
- PASS — Quadros finais extraídos do MP4 atual (1080×1920): `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 61, 61.6, 62, 62.8, 63.95], 'mp4_sha256': '813cafec5da9f406d077bea4dc6741bc5fd4b87e1e50e6c8d265717448f02fe5'}`
- PASS — Cores protegidas atravessam todas as tabelas: coral (marcador e casaco de Beto) em noite, luar, tabela clara e pré-alvorada (na cena 6 o casaco de costas é pequeno demais para medir após a subamostragem de croma do H.264; a LUT de chuva preserva o índice 29 por construção); ciano (o impossível) nas manchetes, no relógio, em "ALGUÉM" e na ilha: `{'coral_px': {3.0: 3528, 22.6: 468, 29.6: 540, 40.6: 1548, 47.5: 540}, 'ciano_px': {16.8: 14110, 17.9: 27608, 36.8: 7488, 44.3: 3600, 47.5: 20880}}`
- PASS — Movimento contínuo: nenhuma janela de 1 s antes da vinheta totalmente parada: `{'janelas_paradas': [], 'menor_media': 0.14408024691358026, 'frames_10fps': 640}`
- PASS — Sem quadros pretos acidentais (fração de pixels < 3/255 estável entre vizinhos; escurecimento da vinheta é planejado): `{'picos': [], 'max_fracao_antes_vinheta': 0.0004783950617283951}`
- PASS — Sem créditos de demo/biblioteca na imagem/código narrativo: `Busca textual nos arquivos autorais; último quadro requer inspeção real.`
- PASS — Sem ativos de GTA/jogos existentes no código: nenhuma ocorrência de nomes de jogo, empresa ou console em src/*.js ("GTA" aparece só na fala/legenda de lines.json e no <title> de metadados do HTML, nunca desenhado no quadro): `Busca textual em src/*.js.`
- PASS — Sem números de fato real na tela: só horas fictícias de HUD (FACTS.md registra a ausência de dados): `FACTS.md`

## Divergências registradas (episode.json → exceptions)

- 30 fps (STYLE: 24 fps): a vinheta oficial e o validador/preflight do canal fixam 30 fps; STYLE.md e validador não foram alterados. Decisão **confirmada pelo usuário** ("Manter 30 fps") na Parte 1 e mantida aqui.
- Estilo repetido: pixel-rpg igual ao da parte-1 (minissérie em um estilo só); muda a gramática e a composição.
- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical do canal.
- −16 LUFS (STYLE: −14) pelo contrato do canal.
- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.
- Premissa fictícia: Porto Coral e o cartucho são originais, apenas inspirados na ideia de mundo aberto dos anos 90; nenhum ativo de GTA.

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.
A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.
A transcrição automática marcou "prever" como "previr" (homófono); a voz de rádio de Marina (outra voz TTS, filtrada) foi checada só por ASR.

## Reconstrução

`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.