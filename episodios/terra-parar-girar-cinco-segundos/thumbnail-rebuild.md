## Thumbnail — tarefa isolada de 2026-11-11

Na pasta G:/ese-producao, reconstruir SOMENTE a thumbnail:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run terra-parar-girar-cinco-segundos thumbnail`

Após reinspecionar a imagem e atualizar validation/final-review.md local, entregar somente imagem e seus registros:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run terra-parar-girar-cinco-segundos thumbnail-publish`

Não executar build.ps1/build.sh para essa tarefa. O projeto local inclui thumbnail.html, tools/thumbnail.js (composição estática nova), tools/art-adapter.cjs (funções originais de film.js sem executar a timeline), tools/validate_extra.py e manifesto. Helpers compartilhados no produtor. Dependências existentes sem instalação: Python/Pillow, Node/playwright-core/Chromium e FFmpeg/FFprobe. Modelos, dados e fontes são lidos nos caminhos originais. Não há shaders externos; wireframe e glow usam Canvas 2D do próprio episódio.

O legado não tinha episode.json/checkpoint. O manifesto novo é limitado à thumbnail: título transcrito literalmente de TREATMENT.md, formato confirmado por FFprobe. Não migra nem aprova o vídeo. JPEG qualidade 96, 1080 × 1920, 9:16; logo oficial de 162px em x828/y1235. A posição foi ajustada dentro da área segura para não cobrir o litoral.

Evidências em validation/thumbnail/: seis quadros reais do MP4 entregue, folha de contato, redução a 270px, recortes centrais 2:3, 3:4 e 1:1, layout.json, browser.json, video-probe.json, checks.json, inventário SHA-256 inicial e logs. Inspeção exclusiva da imagem em validation/final-review.md; recibo em validation/thumbnail-delivery.json. CREDITS/REBUILD anteriores e qualquer thumbnail substituída são preservados por hash em validation/thumbnail/backups. O ZIP original permanece intacto e não contém esta adição; fontes novas ficam no projeto produtor indicado no manifesto.
