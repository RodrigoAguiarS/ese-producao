## Thumbnail — tarefa isolada de 2026-11-11

Na pasta G:/ese-producao, reconstruir SOMENTE a thumbnail:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run fungos-desaparecessem-terra-remake thumbnail`

Após reinspecionar a imagem e atualizar validation/final-review.md local, entregar somente a imagem e seus registros:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run fungos-desaparecessem-terra-remake thumbnail-publish`

Não executar build.ps1 ou remove_leaf_noise.py para esta tarefa. O projeto produtor inclui thumbnail.html, tools/thumbnail.js (composição estática Three.js sem executar main.js), tools/validate_extra.py e manifesto. Helpers compartilhados no produtor. Modelos, fontes e shaders originais lidos sem alteração. Dependências instaladas existentes: Python/Pillow, Node/playwright-core/Chromium, GPU ANGLE D3D11, three.js e FFmpeg/FFprobe. Câmera ortográfica, materiais facetados, GTAO e supersampling 2×. JPEG qualidade 96, 1080 × 1920; logo oficial de 162px em x788/y1229.

O legado não tinha episode.json nem checkpoint. O manifesto novo é limitado à thumbnail e registra o título integral confirmado em PRODUCTION-SUMMARY.md: E se todos os fungos desaparecessem da Terra? A vida que não vemos é o título interno do tratamento. A fonte dos quadros é a versão final sem ruídos de movimento indicada no início deste documento e em VALIDATION-SEM-RUIDOS-DE-MOVIMENTO.md; nenhuma mix foi modificada ou reexecutada.

Evidências em validation/thumbnail/: seis quadros reais da versão final, folha de contato, redução a 270px, recortes centrais 2:3, 3:4 e 1:1, layout.json, browser.json, video-probe.json, checks.json, inventário SHA-256 inicial e logs. Inspeção exclusiva da imagem em validation/final-review.md; recibo em validation/thumbnail-delivery.json. CREDITS/REBUILD anteriores e qualquer thumbnail substituída são preservados por hash em validation/thumbnail/backups.

O validador antigo tools/validate_extra.py foi preservado integralmente ap?s uma entrada opcional. Executar somente `python tools/validate_extra.py --thumbnail` na pasta legada chama os checks da imagem sem entrar na rotina audiovisual original. Sem esse argumento, permanece o comportamento anterior; n?o executar esse modo para esta tarefa.
