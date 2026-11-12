# Validação — E se chovesse sem parar durante um ano?

MP4: `chovesse-sem-parar-durante-um-ano.mp4` — SHA-256 `f160aa3a1f916743e7b65c112421a08aa511d3e75c376022f3e4c9358e3ee73b`.
Checks oficiais: 34/34. Complementares: 35/35.

## Resultados reais

- PASS — Provas correspondem às fontes atuais: `{'timeline.json': '96fe3e55a8a9751698bad96e29c1e0816a5a4b92fa0048381331057f9f611793', 'outro.json': '850f6836d1d96b6e53be577aaa8889b2e42588c57c6d5e54df38a901336e310d', 'src/main.js': 'a1c8f487838f1d332a742a6f6bd75fe8979c5bf421592c4f28f95988d9997389', 'src/film.js': '8d49f0d69b91b18aef2f63cb849242d83de9b5c712acb49a2c8d6af8459059dd', 'src/engine.js': 'e3dd552ee4cbc8892fc681a027d162d55a7f5887d12fa0f051adc22259b521de', 'index.html': '23442a76bdfd7eb5d791c14737652e4fd89f3c9f271c020fd2dc3cf931e39330'}`
- PASS — Folhas e tiras correspondem às provas: `['contact-sheet.jpg', 'style-proof.jpg', 'comparacao.jpg', 'strips/primeiro-pingo.jpg', 'strips/rua-alaga.jpg', 'strips/deslizamento.jpg', 'strips/ponte-cede.jpg', 'strips/lavoura.jpg', 'strips/apagao-corte.jpg', 'strips/contramao.jpg', 'strips/mare-transicoes.jpg', 'strips/outro.jpg']`
- PASS — Exatamente oito cenas contíguas: `[{'id': 's01', 'title': 'COMEÇA A CHOVER', 't0': 0, 't1': 9.133333}, {'id': 's02', 'title': 'RUAS E RIOS', 't0': 9.133333, 't1': 15.733333}, {'id': 's03', 'title': 'O CHÃO CEDE', 't0': 15.733333, 't1': 22.966667}, {'id': 's04', 'title': 'A ÁGUA DESCE', 't0': 22.966667, 't1': 30.2}, {'id': 's05', 'title': 'SEM COLHEITA', 't0': 30.2, 't1': 37.266667}, {'id': 's06', 'title': 'APAGÃO E ÁGUA', 't0': 37.266667, 't1': 44.533333}, {'id': 's07', 'title': 'A CONTRAMÃO', 't0': 44.533333, 't1': 50.333333}, {'id': 's08', 'title': 'UM ANO DE CHUVA', 't0': 50.333333, 't1': 64}]`
- PASS — Vinheta oficial nos últimos três segundos da cena 8: `{'enabled': True, 'duration': 3, 't0': 61, 'question': 'E se o céu nunca mais abrisse... para onde você iria?'}`
- PASS — Legendas: cauda após a fala e duração mínima de 1,8 s: `[('S1', 0.65, 9.03, 9.093333), ('S2', 9.351429, 15.641429, 15.693333), ('S3', 15.962857, 22.852857, 22.926667), ('S4', 23.174286, 30.104286, 30.16), ('S5', 30.425714, 37.155714, 37.226667), ('S6', 37.477143, 44.447143, 44.493333), ('S7', 44.768571, 50.228571, 50.293333), ('S8A', 50.55, 55.87, 56.0), ('S8B', 56.1, 59.18, 59.63)]`
- PASS — Legendas sem sobreposição: `[('S1', 9.093333), ('S2', 15.693333), ('S3', 22.926667), ('S4', 30.16), ('S5', 37.226667), ('S6', 44.493333), ('S7', 50.293333), ('S8A', 56.0), ('S8B', 59.63)]`
- PASS — Movimentos reais declarados na página: `['rain', 'waterLevel', 'river', 'car', 'people', 'manhole', 'saturationFront', 'landslide', 'bridgeFall', 'cropWave', 'truck', 'sparks', 'blackoutWave', 'cutaway', 'contaminantFront', 'route', 'tents', 'tower']`
- PASS — Avisos científicos chegam ao espectador: `Rótulos desenhados em src/film.js`
- PASS — Narração declara limite da premissa e condicional sanitário: `['Imagine: começa a chover no planeta inteiro. Sozinha, a atmosfera secaria em oito horas. Aqui, não seca.', 'Três milímetros por hora parece pouco. Mas, em dias, ruas baixas alagam e rios transbordam.', 'Em semanas, o solo satura. Encharcada, a terra perde firmeza, e encostas começam a deslizar.', 'O planeta não afunda: a água corre para o mar. Mas cidades em planícies alagam, e pontes e estradas cedem.', 'Nas lavouras, raízes sem oxigênio morrem. Sem colheita e sem estrada, a comida falta nos mercados.', 'Subestações inundadas apagam bairros. Esgoto contamina a água, e doenças como a cólera `
- PASS — Sem afirmação de planeta submerso ou fronteiras: `Busca textual em código e falas`
- PASS — Recorde citado como quase: 26,28 m < 26,47 m: `{'chuva_m': 26.28, 'recorde_m': 26.47}`
- PASS — Acumulados por etapa batem com 72 mm/dia: `DIA 5, SEMANA 3, MÊS 2, 4, 6, 9 e DIA 365`
- PASS — Isotype de 46 ícones, dado real rotulado: `Cena 7: 1 ícone = 1 milhão`
- PASS — Comparações incluem demo e dois anteriores: `['G:/lemo-opuscar/lemo-opuscar/styles/iso-infographic/poster.jpg', 'G:/ese-producao/episodios/terra-temperatura-aumentasse-20-graus/contact-sheet.jpg', 'G:/ese-producao/episodios/ia-controlasse-todas-cidades/contact-sheet.jpg']`
- PASS — Nove tiras críticas atuais: `['primeiro-pingo', 'rua-alaga', 'deslizamento', 'ponte-cede', 'lavoura', 'apagao-corte', 'contramao', 'mare-transicoes', 'outro']`
- PASS — Fontes de pesquisa constam de FACTS: `['https://www.noaa.gov/node/8547', 'https://wmo.int/zh-hans/asu-map?map=Rain_043', 'https://www.nsw.gov.au/regional-and-primary-industries/climate-and-emergencies/flood-advice-for-landholders/on-farm-flood-recovery/managing-waterlogging-crops', 'https://www.cdc.gov/floods/safety/floodwater-after-a-disaster-or-emergency-safety.html', 'https://www.who.int/health-topics/floods', 'https://www.cdc.gov/leptospirosis/about/index.html', 'https://www.internal-displacement.org/global-report/grid2025/', 'https://nhess.copernicus.org/articles/6/357/2006/nhess-6-357-2006.pdf']`
- PASS — Repetição de estilo registrada como exceção: `['Terceira repetição seguida de iso-infographic por exigência expressa do usuário; estrutura (vale vertical), câmera, assinatura (contramão), paleta de chão frio e partitura são novas.', '30 fps e -16 LUFS seguem o padrão operacional do canal; STYLE.md sugere -14 LUFS e não fixa FPS.', 'Jost indisponível na biblioteca (demo/fonts só tem a licença); usada Bahnschrift, sans geométrica do sistema.', 'Nono cue S8B é a pergunta final dentro da oitava cena; continuam oito cenas.']`
- PASS — Sem APIs pagas: `[]`
- PASS — Pergunta final antes da vinheta: `{'pergunta': 'E se o céu nunca mais abrisse... para onde você iria?', 'fim_voz': 59.18}`
- PASS — Técnicas iso implementadas: `window.STYLE_TECHNIQUES`
- PASS — Sem ativos visuais externos: `Arte inteiramente procedural; sem fotos, mapas, fronteiras, texturas, modelos ou footage externos.`
- PASS — Sem crédito de demo no vídeo: `Busca textual`
- PASS — Formato vertical parametrizado: `{'width': 1080, 'height': 1920, 'fps': 30, 'voice': 'pt-BR-AntonioNeural', 'rate': '+0%', 'pitch': '-2Hz', 'preferred_duration': 64, 'duration_range': [60, 70], 'scenes': 8, 'outro_duration': 3, 'lufs': -16, 'asr_model': 'small', 'asr_prompt': 'atmosfera, milímetros, encostas, planícies, subestações, esgoto, cólera, lavouras, oxigênio, multidões, recorde mundial'}`
- PASS — Transformação visível dentro de cada cena (não é estática): `[{'cena': 1, 'media': 42.58, 'pct_mudou': 85.8}, {'cena': 2, 'media': 24.87, 'pct_mudou': 41.0}, {'cena': 3, 'media': 21.81, 'pct_mudou': 34.8}, {'cena': 4, 'media': 35.87, 'pct_mudou': 66.8}, {'cena': 5, 'media': 20.54, 'pct_mudou': 35.8}, {'cena': 6, 'media': 42.13, 'pct_mudou': 60.1}, {'cena': 7, 'media': 37.6, 'pct_mudou': 67.2}, {'cena': 8, 'media': 44.05, 'pct_mudou': 57.8}]`
- PASS — Render determinístico no mesmo instante: `{'erro_max_8bit': 0.0}`
- PASS — Stem atual: narracao: `0a9675b4df2d06993944c88a01d5a8eb99e3492d9027b521269acc4a5982e94d`
- PASS — Stem atual: musica: `1533e49ba158e91fd081c2eaac6954efaab41e086f59918e57ce82410b988642`
- PASS — Stem atual: efeitos: `00d107a908376ad9e557eefd85fa22ff139d07f50e3c7d01d38f54663925a506`
- PASS — Stem atual: ambiencia: `4daa2b677825d077c664fd0187a5a41ce641204a38182f40e1801617d1a60f79`
- PASS — Stem atual: mix: `b5e161105b635a938ab70330ef0d8d12da9432980295b8e42e2ac9e2779a9889`
- PASS — Mix corresponde à soma dos quatro stems: `3.5762786865234375e-07`
- PASS — ASR atual da voz e da mix: `{'voice': 0.9798449612403101, 'mix': 0.9767441860465116}`
- PASS — ffprobe: 1080×1920, 30 fps, 64 s: `{'width': 1080, 'height': 1920, 'fps': '30/1', 'duration': '64.000000'}`
- PASS — Quadros finais verticais extraídos do MP4: `[0, 1.2, 4.5, 8, 12, 16, 21.5, 27, 32, 36, 39, 43, 47, 50, 54, 58, 61, 62, 63.95]`
- PASS — Pôster extraído do vídeo final: `stills/final/27.00.jpg`

## Inspeção e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. `FACTS.md` separa fato, cálculo, inferência e ficção, e indica o alcance da leitura de cada fonte.
Não houve audição subjetiva em dispositivo físico; ASR e medições não substituem essa etapa. A imagem foi inspecionada em quadros, folhas de contato e tiras de 0,2 s, não em reprodução audiovisual contínua.

## Reconstrução

`build.ps1` retoma o pipeline. `CREDITS` registra recursos e licenças.

## Thumbnail (2026-11-12)

`thumbnail.jpg`, 1080 × 1920 (9:16, igual ao MP4 e a `params`), JPEG qualidade 95. Checks reais em `validation/thumbnail-checks.json` (14/14 ok, etapa `thumbnail-check`): resolução/proporção, logo 162 × 162 px (15 %) em x=788, y=1229 (área visível 797–939 × 1239–1381), logo inteiro na faixa y=250–1440 e nos recortes 2:3, 3:4 e 1:1, texto "E SE" + título de `episode.json`, assunto à esquerda do logo, contraste reduzido a 270 px. Prévias em `validation/thumb-*.jpg`; inspeção em `validation/thumbnail-review.md`. Esses checks não fazem parte de `tools/validate_extra.py` (episódio já entregue; a etapa `validate` não foi reexecutada). As revisões do vídeo não foram tocadas.
