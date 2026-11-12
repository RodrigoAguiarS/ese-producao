## Thumbnail — tarefa isolada de 2026-11-11

Executar SOMENTE a etapa thumbnail na pasta G:/ese-producao:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run satelites-param-de-funcionar thumbnail`

Inspecionar novamente as provas e atualizar validation/final-review.md local antes de publicar:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run satelites-param-de-funcionar thumbnail-publish`

Não executar build.ps1 para esta tarefa. O projeto local preserva thumbnail.html, tools/thumbnail.js (composição nova), tools/art-adapter.cjs (somente funções de desenho do mesmo episódio), tools/validate_extra.py e manifesto. Infraestrutura de thumbnail compartilhada no produtor; dependências existentes: Python/Pillow, Node/playwright-core/Chromium, FFmpeg/FFprobe. Nenhuma instalação. Os shaders são os de src/post.js original; fonte, dados e cel.js são lidos dos caminhos originais.

O legado não tinha episode.json ou checkpoint. O manifesto novo se limita à thumbnail: título integral transcrito de CREDITS, coerente com tratamento/RESUMO, dimensões confirmadas por FFprobe. Não migra nem aprova o vídeo. Provas e checks em validation/thumbnail/; inspeção em validation/final-review.md. CREDITS e REBUILD anteriores e qualquer thumbnail substituída ficam em validation/thumbnail/backups por hash. O ZIP antigo permanece intacto; os novos fontes e registros estão no projeto produtor e no manifesto.
