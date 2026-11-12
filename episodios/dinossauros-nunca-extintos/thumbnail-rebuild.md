## Thumbnail — tarefa isolada de 2026-11-11

Na pasta G:/ese-producao, reconstruir SOMENTE a thumbnail:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run dinossauros-nunca-extintos thumbnail`

Após reinspecionar as provas e atualizar validation/final-review.md local, entregar a imagem e seus registros:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run dinossauros-nunca-extintos thumbnail-publish`

Não executar build.ps1 para esta tarefa. O projeto local tem thumbnail.html, tools/thumbnail.js (composição estática Canvas 2D, sem executar main.js), tools/validate_extra.py e manifesto. Helpers são compartilhados no produtor. Recursos originais do episódio, motor de gravura e fontes core/fonts/f6.woff2 e f7.woff2 permanecem somente leitura. Dependências instaladas existentes, sem instalação: Python/Pillow, Node/playwright-core/Chromium, FFmpeg/FFprobe. JPEG qualidade 96, 1080 × 1920, 9:16; logo oficial de 162px em x788/y1229.

O legado não tinha episode.json/checkpoint; o registro novo é limitado à thumbnail, com título original e formato confirmado no master. Não migra nem aprova o vídeo. Provas em validation/thumbnail/: seis quadros reais do MP4, folha de contato, redução a 270px, recortes 2:3, 3:4 e 1:1, layout.json, browser.json, video-probe.json, checks.json, inventário SHA-256 inicial e logs. Inspeção exclusiva da imagem em validation/final-review.md; recibo em validation/thumbnail-delivery.json. CREDITS/REBUILD anteriores e qualquer thumbnail substituída são preservados por hash em validation/thumbnail/backups.
