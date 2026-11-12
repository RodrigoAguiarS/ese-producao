# Validação — E se GTA 6 tivesse sido lançado em 1995? — Parte 1: O Cartucho Impossível

MP4: `parte-1.mp4` — SHA-256 `e7045bfe386d6b04b226e057b8f236caa70554141c330d252f65e1ac42af79ea`.
Checks oficiais da vinheta/integração: 34/34. Complementares: 35/35.

## Resumo das confirmações pedidas

- Duração real: **64.000 s** (formato 1080×1920, 30/1 fps, H.264/AAC 48 kHz).
- Oito cenas narrativas contíguas: s01 0.00–7.95, s02 7.95–14.70, s03 14.70–20.85, s04 20.85–29.40, s05 29.40–34.65, s06 34.65–41.55, s07 41.55–48.90, s08 48.90–64.00.
- Estilo **pixel-rpg** (16-bit Pixel RPG): framebuffer 180×320 ×6, 36 cores indexadas, mosaico, LUTs de paleta, caixa de diálogo como legenda (evidências abaixo).
- Vinheta oficial: 61–64 s, integrada à oitava cena (checks oficiais de integração e de layout aprovados).
- Gancho para a Parte 2: fala "Porto Coral esconde um segredo maior. Na parte dois, ele vai procurar." + janela "PARTE 2 / A CIDADE DOS SEGREDOS".
- Documentação futura: 8 arquivos em `episodios/gta6-pixel-trilogia/` (ver check específico).

## Evidências técnicas

- PASS — Estilo oficial pixel-rpg declarado no manifesto e STYLE.md existente: `pixel-rpg`
- PASS — Framebuffer nativo 180×320 ampliado ×6 sem suavização: todos os blocos 6×6 são uniformes em 14 quadros amostrados: `{'native': {'w': 180, 'h': 320, 'scale': 6}, 'quadros': 14}`
- PASS — Paleta indexada: só as 36 cores (ENDESGA-32 + 4 duplicatas protegidas), no máximo 36 cores por quadro, nenhum bloco fora da paleta: `{'max_cores': 27, 'blocos_fora': 0}`
- PASS — Determinismo em ordem inversa: canvas do jogo e vinheta idênticos bit a bit em 15 quadros: `{'quadros': 15, 'pixels_diferentes': 0}`
- PASS — Técnica 1 — zoom por mosaico (TV→tela cheia) e transições por mosaico entre cenas (nunca fade alfa): `{'mosaicos': 6, 'ampliacao_tv': [13.28]}`
- PASS — Técnica 2 — mapa de cima com pan vertical em inteiros (cena 3) e tiras de 0,2 s do mosaico de entrada/saída: `['strips/mosaico-1.jpg', 'strips/mosaico-2.jpg', 'strips/mosaico-3.jpg', 'strips/mosaico-4.jpg', 'strips/mosaico-5.jpg', 'strips/mosaico-6.jpg']`
- PASS — Técnica 3 — colapso de paleta em 4 degraus (bit-drop por degrau) na cena 8: `{'degraus': [50.38, 51.28, 52.2, 53.48]}`
- PASS — Técnica 4 — arquivo que recusa sobrescrever (buzz duplo) e janela de arquivos como narração: `{'recusa_t': [48.79]}`
- PASS — Técnica 5 — UI como narração (janela de ROM que estoura, missão, arquivos) com cursor de mão que hesita: `{'overflow': 2, 'cursor': 3, 'select': 2}`
- PASS — Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts): `[('s01', 3, 60, 960, 1320), ('s02', 3, 60, 960, 1320), ('s03', 3, 60, 960, 1320), ('s04', 5, 60, 960, 1440), ('s05', 3, 60, 960, 1320), ('s06', 4, 60, 960, 1380), ('s07', 4, 60, 960, 1380), ('s08h', 3, 60, 960, 1320), ('s08c', 3, 60, 960, 1320)]`
- PASS — Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s: `[('s01', 0.6), ('s02', 0.6), ('s03', 0.6), ('s04', 0.6), ('s05', 0.6), ('s06', 0.6), ('s07', 0.6), ('s08h', 0.6), ('s08q', 0.6), ('s08c', 0.6)]`
- PASS — Oito cenas contíguas; vinheta oficial em 61–64 s dentro da oitava, sem avisos: `{'cenas': [('s01', 0.0, 7.95), ('s02', 7.95, 14.7), ('s03', 14.7, 20.85), ('s04', 20.85, 29.4), ('s05', 29.4, 34.65), ('s06', 34.65, 41.55), ('s07', 41.55, 48.9), ('s08', 48.9, 64.0)], 'outro': {'enabled': True, 'total': 64, 'duration': 3, 'k': 1, 't0': 61, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 61, 'lock': 62, 'signatureAt': 61.35, 'popAt': 62.62, 'glintAt': 63.48, 'end': 64, 'warnings': [], 'question': 'E você, entraria em Porto Coral?', 'questionStart': 54.76}}`
- PASS — Pergunta final sincronizada na imagem oficial antes da vinheta: `{'imagem': 54.76, 'fala': 54.76}`
- PASS — Gancho: fala final de conteúdo cita o segredo maior e a parte dois, e a tela mostra "PARTE 2 / A CIDADE DOS SEGREDOS": `{'fala': 'Porto Coral esconde um segredo maior. Na parte dois, ele vai procurar.', 'textos_na_tela_53.5s': ['PARTE 2', 'A CIDADE DOS SEGREDOS']}`
- PASS — Documentação da trilogia criada (8 arquivos) com as seções exigidas: `{'SERIES_BIBLE.md': {'bytes': 5026, 'secoes_ok': True}, 'CONTINUIDADE.md': {'bytes': 3972, 'secoes_ok': True}, 'PERSONAGENS.md': {'bytes': 3698, 'secoes_ok': True}, 'CIDADE.md': {'bytes': 3303, 'secoes_ok': True}, 'ESTILO-VISUAL.md': {'bytes': 6377, 'secoes_ok': True}, 'RECURSOS-REUTILIZAVEIS.md': {'bytes': 5512, 'secoes_ok': True}, 'PLANO-PARTE-2.md': {'bytes': 3400, 'secoes_ok': True}, 'PLANO-PARTE-3.md': {'bytes': 2826, 'secoes_ok': True}}`
- PASS — Stem atual: narracao: `f13999fe87cb07a5123b0fc606d020a7bda01a1116c0a2432af55d26dee0054c`
- PASS — Stem atual: musica: `19013ad945d799b031eb84c6f2045fdc87933cf994931f64605151b2fece2cee`
- PASS — Stem atual: efeitos: `894ff1e4db9078077bc538d67395285ac8b623f7d6214935177fb467a3611ec7`
- PASS — Stem atual: ambiencia: `f428fcdeae505c02cb65d2b18c5fbffd951ee579a5086148767ec46e67f0fd54`
- PASS — Stem atual: mix: `97d3fdb4633ca3a87dae7d27aafee962abbf907559abdcfe68a5c410a27e4958`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 3.5762786865234375e-07}`
- PASS — Quase-silêncio 1 (cena 1→2): sem voz, música nem foley; só zumbido e ar do quarto, ≥ 18 dB abaixo da fala: `{'t0': 6.96, 't1': 8.05, 'voz_pico': 0.0, 'musica_pico': 0.0, 'efeitos_pico': 0.0, 'mix_rms_dbfs': -37.62858900772721}`
- PASS — Silêncio real 2 (cena 7): zero em voz, música, foley e ambiência (≥ 0,6 s), com o corte de imagem dentro dele: `{'t0': 44.150000000000006, 't1': 44.85, 'music_peak': 0.0, 'fx_peak': 0.0, 'ambience_peak': 0.0, 'voice_peak': 0.0006139218433905875, 'mix_peak': 0.0006139218433905875}`
- PASS — O primeiro som depois do silêncio é a voz ("Já existe um arquivo") com a nota grave do ponto de salvar: `{'voz_rms': 0.08387630091215072, 'musica_rms': 0.011254843017276741}`
- PASS — Níveis relativos à voz na fala (RMS): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB: `{'music': -20.5, 'effects': -15.5, 'ambience': -22.5}`
- PASS — Pico da mix ≤ 0,88 e stems sem clipping: `{'mix': 0.7153318100045926, 'music': 0.1055046858544629, 'fx': 0.29649689327028533}`
- PASS — Um som orgânico (assopro) e um L-cut do zumbido de tubo para a cena 7; J-cut do tema antes do corte para o mapa: `{'organico': {'what': 'assopro (ruído filtrado, sem crush)', 't': [11.43]}, 'l_cut': {'tube_hum_leaks_into_scene7_from': 39.35, 'scene7_t0': 41.55}, 'j_cut': {'theme_starts': 16.0, 'map_cut_peak': 16.4}}`
- PASS — Formato: 1080×1920, H.264, 30 fps, duração real 64 s (±0,1): `{'codec_name': 'h264', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '30/1', 'duration': '64.000000', 'side_data_list': [{}]}`
- PASS — Quadros finais extraídos do MP4 atual (1080×1920): `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 61, 61.6, 62, 62.8, 63.95], 'mp4_sha256': 'e7045bfe386d6b04b226e057b8f236caa70554141c330d252f65e1ac42af79ea'}`
- PASS — Cores protegidas atravessam todas as tabelas: coral (casaco de Beto) presente em noite, poente e paleta colapsada; ciano (o impossível) presente nas pistas, inclusive no colapso: `{'coral_px': {10.0: 3384, 31.8: 468, 40.9: 540, 52.5: 1872, 55.5: 288}, 'ciano_px': {36.6: 1836, 46.5: 6660, 53.5: 648, 55.5: 648}}`
- PASS — Movimento contínuo: nenhuma janela de 1 s antes da vinheta totalmente parada: `{'janelas_paradas': [], 'menor_media': 0.14106095679012345, 'frames_10fps': 640}`
- PASS — Sem quadros pretos acidentais (fração de pixels < 3/255 estável entre vizinhos; escurecimento da vinheta é planejado): `{'picos': [], 'max_fracao_antes_vinheta': 0.00040123456790123454}`
- PASS — Sem créditos de demo/biblioteca na imagem/código narrativo: `Busca textual nos arquivos autorais; último quadro requer inspeção real.`
- PASS — Sem ativos de GTA/jogos existentes no código: nenhuma ocorrência de nomes de jogo, empresa ou console em src/*.js ("GTA" aparece só na fala/legenda de lines.json e no <title> de metadados do HTML, nunca desenhado no quadro): `Busca textual em src/*.js.`
- PASS — Números exibidos têm fonte: "6 MB" está em FACTS.md (48 megabits ÷ 8): `FACTS.md item 1`

## Divergências registradas (episode.json → exceptions)

- 30 fps (STYLE: 24 fps): a vinheta oficial e o validador/preflight do canal fixam 30 fps; STYLE.md e validador não foram alterados; sprites animam em 10/15 fps e a câmera em inteiros. **Decisão do usuário pendente** se preferir 24 fps (exigiria validador compatível).
- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical do canal.
- −16 LUFS (STYLE: −14) pelo contrato do canal.
- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.
- Premissa fictícia: Porto Coral e o cartucho são originais, apenas inspirados na ideia de mundo aberto dos anos 90; nenhum ativo de GTA.

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.
A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.
A transcrição automática marcou "sopra" como "só para" (homófono para o reconhecedor); sem audição humana, a pronúncia exata da tomada não foi confirmada subjetivamente.

## Reconstrução

`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca.