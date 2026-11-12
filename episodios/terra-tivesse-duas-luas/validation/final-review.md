# Revisão final — entrega

Arquivo: `terra-tivesse-duas-luas.mp4` (sha256 6d0221a1ae6add171cfa15feb29ec09c5cee2ce481dc5da361123672474f1722), 1080×1920, 30 fps, H.264, 100,0 s, 10 capítulos = 10 cenas, vinheta oficial em 97–100 s dentro da cena 10.

## Verificações executadas
- `validate`: 34/34 checks oficiais (integração da vinheta, layout das zonas seguras, decodificação integral, blackdetect, loudness −16,0 LUFS, true peak −1,9 dBTP, sincronia das legendas, ASR da última fala) e 22/22 checks do episódio (`validation/extra-checks.json`, `VALIDATION.md`). A primeira rodada reprovou blackdetect e sincronia; ambos corrigidos na origem e documentados em `validation/visual-review.md`.
- Inspecionei quadros extraídos do próprio MP4 (0,5 / 15 / 34,2 / 36,6 / 55,5 / 71,55 / 83 / 99,9 s): título rolando, explode dos bojos, eclipse total, sombra da Lua II na Lua, conjunções, quadro de glitch na ressonância, três destinos e último quadro estável da vinheta (logotipo + INSCREVA-SE).
- ASR final (`validation/full-transcriptions.json`): a transcrição da mix pós-AAC reproduz o roteiro, inclusive "180 mil quilômetros", "dez vezes", "13 horas e meia", "três para um" e a pergunta final. Divergências do reconhecedor, sem mudança de texto: "Mangasais estuários" por "Manguezais e estuários" (voz isolada e mix); "tornaria o nosso" por "tornariam nosso" (liaison da voz sintética); na voz isolada, "Até a Rapaça" por "A Terra passa" (a mix acerta). Nenhum termo científico encoberto por música.

## Conformidade com o pedido
- Tema, estilo `hologram-hud`, 100 s, 10 cenas, 9:16, vinheta nos últimos 3 s sem 11ª cena, pergunta final exata do usuário.
- Progressão das 10 etapas do brief na ordem; coerência científica: segunda lua de massa lunar em órbita interna inicialmente estável (180 000 km, 3,59 raios de Hill mútuos); nenhuma catástrofe imediata afirmada; estimativas e ilustrações rotuladas na tela e com ressalvas na voz.
- Storyboard de 10 cenas criado com quadros reais e validado antes do render (`storyboard.jpg`, `validation/storyboard-review.md`), sem parada para aprovação, conforme pedido. A folha foi regenerada depois das correções finais para corresponder à timeline entregue.
- Lemo intocado (somente leitura); engine copiado sem alteração.

## Limitações que permanecem
- **Sem audição humana**: nenhuma escuta foi feita nesta sessão; balanço, timbre e cansaço do arpejo foram avaliados só por medição e espectrograma. Ouvir no celular antes de publicar.
- Os três pads da cena 9 são pequenos; a ejeção (C) fica discreta em tela de celular.
- 30 fps em vez dos 24 fps do STYLE (validador oficial), −16 LUFS em vez de −14, pesos Rajdhani Light/Medium indisponíveis: exceções registradas em `episode.json`.
- Números de migração de maré e freio da rotação são ordens de grandeza com a dissipação atual (FACTS #15–16); a cena 9 é ilustração, não simulação N-corpos.

## Thumbnail (adicionada em 2026-11-11, regra nova do canal)
- `thumbnail.jpg`, 1080×1920 (mesmo formato do vídeo), feita com o código do episódio (`thumb/thumb.js`, renderizada por `tools/thumbnail.mjs`), sem alterar `src/` nem o vídeo.
- Retrata o momento da abertura (cena 1): a LUA II travada pelo HUD em primeiro plano, a Terra com a costa atlântica e a Lua ao fundo, nas órbitas com a razão real 2,14. Nada que o vídeo não mostre.
- Texto (regra alterada pelo usuário): "E SE" em destaque + "A TERRA TIVESSE / 2 LUAS?", exatamente o título do episode.json, Rajdhani SemiBold sobre placa escura, a partir de y 290; o sistema desceu para não encostar na placa.
- Logo oficial do Lemo (`assets/branding/logo-ese.png`, sem alteração): 162 px (15% da largura), margem de 54 px (5%), canto inferior direito. Posição conferida no layout e medida em pixels (anel ciano esperado × encontrado, diferença ≤ 4 px).
- Inspeção: vi a imagem em tamanho cheio e reduzida a 270 px de largura. Título legível, sujeito claro, sem artefatos. A LUA II fica perto da borda direita (caixa de trava até x ≈ 1000), mas dentro da imagem.
- Checks em `validation/extra-checks.json` (8 itens de thumbnail: formato, logo no layout e medido em pixels, texto = título, faixas do Shorts, margem lateral, contraste a 270 px, atualidade).
