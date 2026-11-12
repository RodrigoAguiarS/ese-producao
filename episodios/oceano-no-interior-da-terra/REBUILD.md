# Reconstrução

No PowerShell, na pasta deste episódio: `./build.ps1`.

O wrapper chama `G:/ese-producao/ese.ps1 run oceano-no-interior-da-terra validate` e retoma caches por hash; para entrega com revisão atualizada, executar a inspeção final e registrar deliver somente quando o relatório refletir o observado. Não aprova revisões automaticamente. Depois de qualquer alteração visual ou sonora, reinspecionar a evidência afetada. Não executar configure.py para retomar: é ferramenta de autoria inicial do manifesto.

Dependências externas: `config/ambiente.local.json` do workspace produtor; Lemo em `G:/lemo-opuscar/lemo-opuscar`, somente leitura. Python 3.11.9 do ambiente existente, Node 24.13.0, FFmpeg 9.0.1, Chrome escolhido por core/render/browser.mjs, playwright-core 1.63.0; pacotes e versões em `sources/dependencies.json`. Não se instala ou modifica a biblioteca. Primeiro ASR pode usar modelo small local/cache Hugging Face; serviço de voz Microsoft exige rede se a tomada não estiver em cache.

Fontes OFL auto-hospedadas em fonts/; prepare_assets.py usa arquivos existentes ou baixa do Google Fonts, sem instalação. Todos os desenhos são vetores autorais determinísticos; infraestrutura do estilo importada da biblioteca por URL absoluta. Requer a mesma biblioteca para servir o projeto pelo servidor oficial /@film/.

Saídas: MP4, SRT, poster, quatro stems mais mix, tomadas, timeline/outro/events, tratamentos, fatos, créditos, provas, tiras, relatórios e logs. Relatórios de revisão são inspeções reais, não tarefas que possam ser substituídas por um comando que retorna sucesso. Backup via ese.ps1 inclui o episódio, não binários/modelos/Lemo. Para restauração, manter esses caminhos ou atualizar configuração local e reconstruir/validar; não prometer identidade entre GPUs/browser/fontes diferentes.
