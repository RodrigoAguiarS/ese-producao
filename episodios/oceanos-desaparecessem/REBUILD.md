# Reconstrução

No PowerShell, na raiz produtora (`G:\ese-producao`): `.\ese.ps1 run oceanos-desaparecessem validate`. O comando retoma caches por hash e para na primeira falha ou revisão pendente. As etapas `direction`, `visual-review`, `audio-review` e `deliver` registram inspeções reais do agente (`.\ese.ps1 approve ...`); não são aprovadas por comando. Depois de qualquer alteração visual ou sonora, reinspecionar a evidência afetada.

Ordem: direction → preflight → voice → voice-check → assets → timeline → events → audio → audio-check → audio-review → subtitles → readcheck → proof → visual-review → render → master → final-asr → validate → deliver.

Dependências externas (não copiadas): `config/ambiente.local.json` do workspace produtor; Lemo em `G:/lemo-opuscar/lemo-opuscar`, somente leitura (core/render, core/three, core/lib.js, componente oficial da vinheta, three.js, playwright-core, coastlines.geojson de output/terra-com-aneis). Python 3.11.9 do ambiente existente, Node 24.13.0, FFmpeg 9.0.1, Chrome escolhido por core/render/browser.mjs, **GPU com WebGL2** (o render 3D usa a GPU; em software seria muito lento), pacotes e versões em `sources/dependencies.json`. Rede: serviço de voz Microsoft (edge-tts) se as tomadas não estiverem em cache; GitHub (google/fonts) para Inter e JetBrains Mono na etapa `assets`; Hugging Face para o modelo Whisper small na primeira execução.

Dados: `assets/` é gerado deterministicamente por `tools/prepare_assets.py` (demora ≈ 2,5 min): máscara de terra a partir das costas Natural Earth, relevo esquemático calibrado à média de 3 682 m (NOAA), cores, plâncton, nuvens e texturas de normal/altura. Não há download de dados batimétricos.

Fontes do filme: `index.html`, `src/main.js` (linha do tempo, câmera, estados), `src/world.js` (peças, materiais, luzes), `src/marks.js` (rótulos, cotas, legendas). Adaptadores autorais: `tools/make_timeline.py`, `tools/make_audio.py`, `tools/proof.py`, `tools/check_page.mjs`, `tools/validate_extra.py`. `tools/_author_manifest.py` e `tools/_patch*.py` são ferramentas de autoria de uso único (histórico), não fazem parte da reconstrução.

Saídas: MP4, SRT, poster, quatro stems mais mix, tomadas, timeline/outro/events, tratamento, fatos, créditos, provas, tiras, relatórios e logs. Backup via `.\ese.ps1 backup oceanos-desaparecessem` inclui o episódio, não binários/modelos/Lemo. Para restaurar, manter esses caminhos ou atualizar a configuração local e reconstruir/validar; o render WebGL varia ±1/255 em < 0,1 % dos pixels entre execuções (GPU), então não se promete identidade bit a bit entre máquinas, drivers ou versões.

## Somente thumbnail

Na raiz produtora: `.\ese.ps1 run oceanos-desaparecessem thumbnail`. Etapa independente, sem dependências de produção/revisão do vídeo. Não usar `validate` para este pedido: o modo isolado `tools/validate_extra.py --thumbnail-only` verifica a thumbnail sem extrair poster, analisar áudio ou renovar revisão do vídeo. O runner mantém seus logs e estado normalmente; nenhuma aprovação é efetuada.

Código autoral: `thumbnail.html`, `tools/thumbnail-scene.mjs`, `tools/thumbnail-render.mjs`, `tools/thumbnail.py`. A cena importa `src/world.js` e as sete entradas de `assets/`; mantém o PBR e a iluminação do episódio, reencaixa a água e a crosta da separação em 4 s e exclui a nuvem do recorte. Supersampling 2×; GTAO desligado somente nesta imagem para evitar placas retangulares de sombra. Tipografia: `fonts/Inter.ttf` e `fonts/JetBrainsMono.ttf`, OFL. Logo oficial: `{lib}/assets/branding/logo-ese.png`, somente leitura, x=864, y=1704, 162 × 162 px, margens 54 px. Texto derivado e conferido com `episode.json.title`.

Infraestrutura compartilhada: core/render/{page,serve,browser}.mjs, core/three/post.js e módulos three.js/RoomEnvironment/postprocessing/shaders, playwright-core, Chrome com WebGL2, Node, Python/Pillow, FFmpeg e ffprobe; caminhos em config/ambiente.local.json, Lemo somente leitura. O helper openDemo inicializa a página do episódio antes de navegar para thumbnail.html; seus imports, fontes e timeline/outro estão declarados na etapa. Isso não renderiza nem regrava um arquivo de vídeo.

Saídas: `thumbnail.jpg` (1080 × 1920, JPEG 96, 4:4:4), imagem PNG de inspeção, miniatura de 270 px, quadros do MP4 em 4/12/20/48/52 s, layout medido, hashes e checks em `validation/thumbnail-*`. Se existir thumbnail, o script a preserva com data em `stills/thumbnail-history/` antes de sobrescrever. A reconstrução não altera MP4, WAVs, SRT nem poster: hashes anteriores/depois são conferidos. Inspeção real da composição e da leitura reduzida: adendo em `validation/final-review.md`; não é aprovação do vídeo.

Corre??o do posicionamento solicitada pelo usu?rio: logo ? direita do planeta e acima do rodap?, conforme regra atualizada em PRODUCAO.md. Provas de recorte central 2:3, 3:4 e 1:1 em validation/thumbnail-crop-*.jpg. Captura de refer?ncia preservada em sources/thumbnail-corte-relatado.png.
