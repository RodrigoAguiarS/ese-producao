# Validação — IA controlando todas as cidades

MP4: `ia-controlasse-todas-cidades.mp4` — SHA-256 `54c36c1213a62d75984f09c07408b92fe20b61b4b3c69261e8b1f30fe26af60d`.
Checks oficiais: 34/34. Complementares: 17/17.

## Resultados reais

- PASS — Provas correspondem às fontes atuais: `{'timeline.json': '6e60fd9b6379ae2cb33ec68899a400b98d1d27cf12aa34e2849699940f0ecd20', 'outro.json': 'aaa2e1bcb5e3c993728a5bee083057a28c027f3da7f680fc4b4819be1819a494', 'src/main.js': 'eb16454e68f9ab4781624c8fc28a94c00505debcf1153fd2841ff9072b7042ba', 'src/film.js': '356e4970593acda2dda1b6787db7569ea26fc466479a41686a98b234d57d02d7', 'src/engine.js': 'e3dd552ee4cbc8892fc681a027d162d55a7f5887d12fa0f051adc22259b521de', 'index.html': '90cd0af27ac78eacf8c36e84f1875509aa2f0d82529fd6e41895f36ea0f2c9da'}`
- PASS — Folhas/tiras correspondem às provas: `['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg', 'strips/ambulancia.jpg', 'strips/cutaway.jpg', 'strips/recursos.jpg', 'strips/domino.jpg', 'strips/outro.jpg']`
- PASS — Exatamente oito cenas contíguas: `[{'id': 's01', 'title': 'A CIDADE PERFEITA', 't0': 0, 't1': 7}, {'id': 's02', 'title': 'O FIM DO CAOS', 't0': 7, 't1': 14}, {'id': 's03', 'title': 'UMA CIDADE QUE PENSA', 't0': 14, 't1': 22.5}, {'id': 's04', 'title': 'O CONTROLE INVISÍVEL', 't0': 22.5, 't1': 30.5}, {'id': 's05', 'title': 'DECISÕES QUESTIONÁVEIS', 't0': 30.5, 't1': 38}, {'id': 's06', 'title': 'HUMANOS SEM CONTROLE', 't0': 38, 't1': 47}, {'id': 's07', 'title': 'O EFEITO DOMINÓ', 't0': 47, 't1': 55}, {'id': 's08', 'title': 'QUEM CONTROLA O FUTURO?', 't0': 55, 't1': 64}]`
- PASS — Vinheta oficial nos últimos três segundos da cena 8: `{'enabled': True, 'duration': 3, 't0': 61, 'question': 'Se uma inteligência artificial controlasse nossas cidades, quem controlaria a inteligência artificial?'}`
- PASS — Legendas com cauda após fala: `[('S1', 0.45, 5.91, 6.51), ('S2', 7.35, 13.39, 13.9), ('S3', 14.25, 22.08, 22.4), ('S4', 22.8, 30.38, 30.4), ('S5', 30.75, 37.64, 37.9), ('S6', 38.25, 46.61, 46.9), ('S7', 47.15, 54.8, 54.9), ('S8', 55.15, 60.25, 60.7)]`
- PASS — Movimento urbano implementado: `['vehicles:true', 'signals:true', 'pulses:true', 'utilities:true', 'people:true', 'cascade:true']`
- PASS — Técnicas iso específicas implementadas: `window.STYLE_TECHNIQUES`
- PASS — Stem atual: narracao: `bfd78bbf800eff96bc5a87c86ec41ca56e1f66bd4b36f1a8b551f0c18258e0a3`
- PASS — Stem atual: musica: `8ee8af3a139cb4b6d902eb3c971059cd3439b6406bc5da9b09d0c4202ec739fa`
- PASS — Stem atual: efeitos: `8151d6b467b4ec8d8288e46b340fcf74d83e9cdf0b8c62e221c8ded3a21b5640`
- PASS — Stem atual: ambiencia: `3eaed3149718b79972f65f9dca4c0e0d358984fb6a4ef471f76ca3c66519e159`
- PASS — Stem atual: mix: `ef33a426665460440643ddf554abeb1c2a95b26bc4b648425cba143385615654`
- PASS — Mix corresponde à soma dos quatro stems: `3.5762786865234375e-07`
- PASS — ASR atual da voz e mix: `{'voice': 0.9858287122612446, 'mix': 0.9858287122612446}`
- PASS — ffprobe: 1080×1920, 30 fps, 64 s: `{'width': 1080, 'height': 1920, 'fps': '30/1', 'duration': '64.000000'}`
- PASS — Quadros finais verticais extraídos do MP4: `[0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 61, 62, 63.95]`
- PASS — Sem crédito de demo no código narrativo: `Busca textual`

## Inspeção e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. O episódio usa condicionais e `FACTS.md` separa fatos, plausibilidade e ficção.
Não houve audição subjetiva em dispositivo físico; ASR e medições não substituem essa etapa. A imagem foi inspecionada por quadros, folhas de contato e tiras, não por reprodução audiovisual integral em velocidade normal.

## Reconstrução

`build.ps1` retoma o pipeline. `CREDITS` registra recursos e licenças.