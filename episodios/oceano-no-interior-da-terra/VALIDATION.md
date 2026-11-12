# Validação — O oceano sem ondas

MP4 SHA-256: `723babc856a688156b3caf9446b2207ed1c8c9dee14aea103374199cabd8a6bd`.
Oficial: 34/34. Complementar: 23/23.

Formato: 1080 × 1920, 30 fps, H.264/AAC 48 kHz; 64 s, oito cenas. Vinheta 61–64 s.

## Evidências técnicas

- PASS — Provas correspondem às fontes atuais: `{'timeline.json': '327a67b4297113013a65efc88d6598832b49180df1abd55279327d81b81b362a', 'src\\main.js': '14ba0b61defb0438e805d86c98426215614bb1b8e1da2fa129e5f480eeacb3b9', 'src\\drawings.js': '0a86cdf7d63aefe407912136b822048933ce320270091a6f9f8010f18f145ae5', 'outro.json': '2dcd66ee31be8ca95543a9d67d397e33e569b6ac74258d263189413dbb9b5c1f'}`
- PASS — Tiras e folhas correspondem às provas inspecionáveis: `['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg', 'strips\\loupe.jpg', 'strips\\melt.jpg', 'strips\\outro.jpg', 'strips\\press-1.jpg', 'strips\\press-2.jpg', 'strips\\press-3.jpg', 'strips\\press-4.jpg', 'strips\\press-5.jpg', 'strips\\press-6.jpg', 'strips\\press-7.jpg', 'strips\\wash.jpg']`
- PASS — Determinismo visual em ordem inversa: `[{'t': 62.5, 'sha256': 'f66f9d4f0cb0e1e81105bbaa185f53f0cb28d4a79eeb34df3b062deb1b9c3812', 'ok': True}, {'t': 55, 'sha256': '81e0206a409679efd770df2d48535c97127b10fa9e7cef90989ef934afad4197', 'ok': True}, {'t': 48.7, 'sha256': '69277f319dbc3f7d782e399de929532e4bae37f725727a3817d9213d32edc7cb', 'ok': True}, {'t': 42, 'sha256': 'c2f82377764386953b6eee99715a417161bf69adcd2f9778e9bc6ed56f07d8ea', 'ok': True}, {'t': 35.2, 'sha256': '7a5754dea2e0ff95797f638e14c8c81f9e41fe5417f0e7e868bf94bb751d1818', '`
- PASS — Tipografias de estilo carregadas: `[{'name': 'Bodoni Moda', 'loaded': True}, {'name': 'Pinyon Script', 'loaded': True}]`
- PASS — Legendas em até duas linhas e zonas móveis: `[{'id': 's01', 'lines': ['E se houvesse outro oceano dentro da', 'Terra? Mas sem uma única onda.'], 'width': 575.314453125, 'x0': 247.3427734375, 'x1': 822.6572265625, 'y0': 1296, 'y1': 1425, 'size': 46}, {'id': 's02', 'lines': ['Entre 410 e 660 quilômetros,', 'minerais podem armazenar água.'], 'width': 541.48828125, 'x0': 264.255859375, 'x1': 805.744140625, 'y0': 1296, 'y1': 1425, 'size': 46}, {'id': 's03', 'lines': ['Na ringwoodita, hidrogênio fica ligado à', 'estrutura cristalina. Não são cav`
- PASS — Legendas retêm 0,6 s após fala e duram ≥1,8 s: `[('s01', 0.6500000000000004), ('s02', 0.6500000000000004), ('s03', 0.6500000000000021), ('s04', 0.6499999999999986), ('s05', 0.6499999999999986), ('s06', 0.6499999999999986), ('s07', 0.6500000000000057), ('s08q', 0.6500000000000057), ('s08c', 0.6499999999999986)]`
- PASS — Vinheta oficial dentro da oitava cena e sem avisos: `{'enabled': True, 'total': 64, 'duration': 3, 'k': 1, 't0': 61, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 61, 'lock': 62, 'signatureAt': 61.35, 'popAt': 62.62, 'glintAt': 63.48, 'end': 64, 'warnings': [], 'question': 'Que segredos cabem numa pedra?', 'questionStart': 53.25}`
- PASS — Pergunta sincronizada na imagem oficial: `53.25`
- PASS — Stem atual: narracao: `dab97235249e52e722fb9030fcb94a99240029c84382c97cc6ea34c74c6ce6fd`
- PASS — Stem atual: musica: `454292227b4c0f8e8883e608ff13e0b212baad783340e4a035209071a95659fb`
- PASS — Stem atual: efeitos: `35239c1732209f9d96418dea072e1b156e5a0209d0fc1952fab0a375fcdb1c8a`
- PASS — Stem atual: ambiencia: `454292227b4c0f8e8883e608ff13e0b212baad783340e4a035209071a95659fb`
- PASS — Stem atual: mix: `11e5d3941dd1ef4fa52cee07f8a58987190e37f376ecb9c377ba324b1b278dab`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 0.0}`
- PASS — Dois silêncios reais de mix: `[{'t0': 29.48, 't1': 30.725, 'voice_dbfs': -200.0, 'mix_dbfs': -200.0, 'nonvoice_max': 0.0}, {'t0': 42.95, 't1': 44.225, 'voice_dbfs': -200.0, 'mix_dbfs': -200.0, 'nonvoice_max': 0.0}]`
- PASS — Música de fundo em silêncio digital: `{'max_sample': 0.0}`
- PASS — Ambiência em silêncio digital: `{'max_sample': 0.0}`
- PASS — Sem ruídos ou efeitos antes da vinheta: `{'max_sample_before_61': 0.0}`
- PASS — Mix narrativa contém exclusivamente a voz: `Comparação de todas as amostras de0 a61 s nos WAVs PCM24.`
- PASS — Narração original e imagem silenciosa preservadas: `{'voice_sha256': 'dab97235249e52e722fb9030fcb94a99240029c84382c97cc6ea34c74c6ce6fd', 'silent_video_sha256': '13fe16645e337022c9cc5ae3b207fe353aa944c3b519d06ae13477660f9f3774'}`
- PASS — Partitura retirada e assinatura oficial preservada: `{'score_events': 0, 'outro_events': [{'t': 61.35, 'type': 'ese-signature'}, {'t': 62, 'type': 'ese-lock'}, {'t': 62.62, 'type': 'ese-pop'}, {'t': 63.48, 'type': 'ese-glint'}]}`
- PASS — Quadros finais extraídos do MP4 atual: `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 61, 61.6, 62, 62.8, 63.95], 'mp4_sha256': '723babc856a688156b3caf9446b2207ed1c8c9dee14aea103374199cabd8a6bd'}`
- PASS — Sem créditos de demo na imagem/código narrativo: `Busca textual nos três arquivos autorais; último quadro requer inspeção real.`

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência: `FACTS.md`. Originalidade: comparação lado a lado e teste dos seis aspectos na revisão visual. Nenhum check automático declara audição.
A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.
Sem simulação física validada; rede e seção são ilustrações. Não há fotos de amostras reais, fumaça, lava ou mapas.

## Reconstrução

`build.ps1` retoma o pipeline; `REBUILD.md` identifica runtime e dependências. `CREDITS` lista fontes, licenças e marca.