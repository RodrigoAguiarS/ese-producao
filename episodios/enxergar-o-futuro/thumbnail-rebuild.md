## Thumbnail — tarefa isolada de 2026-11-11

Na pasta G:/ese-producao, reconstruir SOMENTE a thumbnail:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run enxergar-o-futuro thumbnail`

Após reinspecionar a imagem e atualizar validation/final-review.md local, copiar a entrega e seus registros:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run enxergar-o-futuro thumbnail-publish`

Não executar build.ps1 para esta tarefa. O projeto local contém thumbnail.html, tools/thumbnail.js (composição estática Three.js, sem executar main.js), tools/validate_extra.py, título canônico e inventário em episode.json. Helpers são compartilhados no produtor. Dependências locais existentes, sem instalação: Python/Pillow, Node/playwright-core/Chromium com ANGLE D3D11 e GPU, three.js, FFmpeg/FFprobe. Recursos originais do episódio e fonte core/fonts/f7.woff2 permanecem somente leitura. JPEG qualidade 96, 1080 × 1920; logo oficial 162px em x788/y1229.

O legado não tinha manifesto/checkpoint. O registro novo é limitado à thumbnail e não aprova nem migra o vídeo. Provas em validation/thumbnail/: seis quadros reais do master, folha de contato, imagem reduzida a 270px, recortes centrais 2:3, 3:4 e 1:1, layout.json, browser.json, video-probe.json, checks.json, inventário SHA-256 inicial e logs. Inspeção exclusiva da imagem em validation/final-review.md; recibo em validation/thumbnail-delivery.json. O publicador preserva qualquer thumbnail substituída e os créditos/instruções anteriores em validation/thumbnail/backups por hash.
