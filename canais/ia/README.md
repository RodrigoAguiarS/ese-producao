# ia — operação

Canal de inteligência artificial: explicadores e uso prático. Usa o motor compartilhado, a skill yt-script, o ASR, as medições sonoras e o render do Lemo; voz com timestamps, legendas curtas e componentes gráficos são deste perfil. Pautas: [IA_VIDEOS.md](IA_VIDEOS.md). Arquitetura e comandos gerais: [README.md da raiz](../../README.md).

## Uso por outro modelo

O modelo executa a skill yt-script e entrega lines.json, editorial/yt-script.json, TREATMENT.md e FACTS.md conforme este contrato. Motor sem LLM/geração textual: valida insumos e executa voz, legendas, render e revisões.

## Seleção e isolamento

Sem `--canal`, ese.ps1 seleciona o E SE...? (`canais/e_se/`). Este canal tem raiz própria em `canais/ia/` (episódios, cache, logs, configuração, revisões e credenciais do YouTube). Comandos rodam na raiz do repositório; `episodios/` e `config/` aqui são relativos à pasta do canal.

Adaptador próprio: `tools/stages.py` (nesta pasta). O motor (`../../tools/`) é compartilhado com o E SE...?: mudanças nele podem invalidar checkpoints dos dois canais, sem renovar aprovações. `config/ambiente.local.json` é local; sem ele, herda o da raiz.

## Catálogo e atalhos

As operações do E SE...? valem aqui, lendo [IA_VIDEOS.md](IA_VIDEOS.md) (tabela IA-xxx com Cluster, Pauta, Título e Gancho; declarada em `catalogo` no canal.json):

~~~powershell
.\yt.ps1 fila --canal ia                     # ordem do catálogo, duplicatas, audiência fornecida
.\yt.ps1 recomendar --canal ia               # pesquisa pública + yt-viral; até 3 pautas
.\yt.ps1 recomendar --canal ia --ids IA-015,IA-022 --min-canais 1
.\ese.ps1 momentos status --canal ia         # também check e sync
.\ese.ps1 youtube videos sync-momentos --canal ia --dry-run
.\yt.ps1 auditoria --canal ia
~~~

`recomendar` pesquisa cada pauta em português (pauta + "inteligência artificial") e informa o múltiplo de cada vídeo sobre a mediana do próprio canal: sinal relativo, não previsão; não inicia produção. Se nenhum canal confirmar (títulos genéricos), usar `--min-canais 1` ou uma lista de nicho em `fila --audiencia`. Não se aplicam: `voz --sync` (voz global do E SE...?) e o histórico de recebimentos legados.

`new --pauta IA-xxx` (ou `--momentos`) vincula a pauta: título inicial = coluna Título, estilo vazio (definido na direção), sem recorte de série. O catálogo passa a EM PRODUÇÃO e, com a entrega comprovada, PRODUZIDO; PUBLICADO só com URL. No painel, "Buscar temas novos" usa o texto de [config/temas.json](config/temas.json) e grava linhas `A CONFIRMAR`.

## Criar e preparar

O wrapper cria o episódio e completa voz e formato do manifesto (estilo e FPS vêm da direção):

~~~powershell
.\canais\ia\ia.ps1 pronuncia          # uma vez, e sempre que config/pronuncia.json mudar (sem custo de voz)
.\canais\ia\ia.ps1 check --production
.\canais\ia\ia.ps1 new meu-video
~~~

Pela CLI compartilhada, o new genérico cria manifesto editorial vazio; completar com init:

~~~powershell
.\ese.ps1 new meu-video --canal ia
.\canais\ia\ia.ps1 init meu-video
~~~

Não usar as duas formas para o mesmo slug. init recusa episódio que já tenha voz. Não mudar a configuração global do E SE nem executar yt.ps1 voz --sync para selecionar este perfil.

## Roteiro pela skill existente

Ler [voz](config/voice.md) e [prompt](prompts/yt-script.md), executar yt-script instalado (21 fórmulas/pontuador pt-BR): cinco alternativas, apresentar top 2, escolher uma e vincular falas/imagens a beats. Contrato de beats[].visual no prompt; yt_script.py valida a saída, sem gerador substituto.

Style: living-screencast (Lemo Opuscar), fixo para todos os episódios do canal (`estilo_fixo` em canal.json; `new`/`init` já gravam `style` e o preflight recusa outro). Não oferecer opções de estilo. Identidade, mascote, loop e efeitos: [voz editorial](config/voice.md#identidade-visual-fixa). Ler STYLE.md, DIRECTOR.md e TECHNIQUE.md, escrever as três estruturas de TREATMENT.md antes de abrir DEMO.md, rodar `ese.ps1 estudo-demo meu-video --canal ia` e planejar os planos. FPS do STYLE.md, citado em `params.fps_evidence`. FACTS.md traz as fontes; exemplos e dados hipotéticos ficam identificados, e toda demonstração real segue as [diretrizes do canal](IA_VIDEOS.md#diretrizes-permanentes-do-canal). Nada do estilo/branding do E SE...? (identidade, voz, CTA ou estética).

~~~powershell
.\ese.ps1 run meu-video script-check --canal ia
.\ese.ps1 approve meu-video direction --canal ia --note "Revisao concreta do roteiro e direcao" --read "DIRECTOR.md;TECHNIQUE.md;STYLE.md;DEMO.md;voice.md;yt-script.md;SKILL.md"
~~~

Revisão não é automática: conferir os materiais antes de approve. Sem --canal, yt.ps1 usa o E SE; rodar script-check com a flag explícita, como acima.

## Voz, orçamento e timestamps

~~~powershell
.\canais\ia\ia.ps1 plan meu-video
~~~

plan só consulta dados e cache (não escreve estado nem faz TTS) e mostra caracteres novos e requisições únicas. Após a autorização do lote, definir somente params.voice_max_new_characters no episode.json do canal. O teto inicia em zero e volta a zero ao terminar ou falhar a execução de voz; fica fora da identidade da etapa (alterá-lo não invalida a voz). params.elevenlabs.max_new_characters fica em zero; não modificar.

Endpoint `/v1/text-to-speech/{voice_id}/with-timestamps`; parâmetros/voz fixa: [config/voice.md](config/voice.md). Randel - Deep Epic (ID em canal.json): pt/sotaque brasileiro confirmados pela API. Sem troca/fallback automático.

Cache exclusivo: cache/voice/with-timestamps. Áudio e alinhamento têm hashes separados; nenhum trim altera a origem dos tempos. Cache incompleto, timeout ou requisição pendente bloqueiam repetição até diagnóstico do consumo; o marcador de requisição é exclusivo, contra compras concorrentes. A chave é lida pelo helper existente; nunca copiá-la para este perfil.

Legenda e pronúncia: a legenda mostra `text`; `say` só muda como a voz lê nomes e siglas, e os tempos vêm do áudio ([voz editorial](config/voice.md#nomes-e-siglas-em-inglês)).

ASR usa a ferramenta compartilhada. Se a transcrição escreve números como dígitos, o campo asr pode representar os mesmos valores para a comparação, preservando valores e significado; nunca trocar os fatos pelo que o ASR ouviu nem alterar a narração para satisfazê-lo. No ASR final (narração e master), as duas transcrições e o roteiro são comparados com números numa grafia única (por extenso), pois o Whisper alterna "8,5%" e "oito vírgula cinco por cento" (versões como "5.2" também); os limiares (0,85 e 0,95) não mudam e as notas sem normalização ficam no relatório.

## Construir a prévia e revisar

~~~powershell
.\ese.ps1 run meu-video audio-check --canal ia
.\ese.ps1 run meu-video proof --canal ia
~~~

A página (`index.html` e `src/`) é escrita para cada episódio, no estilo escolhido, como no E SE...?; contrato em prompts/yt-script.md. film-data só grava `film-data.json` e `src/legendas.mjs` (legendas do canal). Inspecionar contact-sheet.jpg, comparacao.jpg (com o demo do estilo), os quadros e readcheck; preencher validation/visual-review.md com evidências e limites reais; registrar a revisão visual e executar preview-check. A prévia não depende da audição humana, mas exige medições de áudio e revisão visual, como o render, e a etapa `varredura` do motor aprovada (defeitos de um quadro; [PRODUCAO.md](../../PRODUCAO.md#ferramentas-compartilhadas-e-adaptadores-autorais)).

~~~powershell
.\ese.ps1 run meu-video preview-check --canal ia
~~~

Saída para revisão: episodios/meu-video/meu-video-preview.mp4. Legendas queimadas no Canvas e exportadas em SRT, em blocos de 3–4 palavras que podem cruzar falas para evitar restos de uma ou duas palavras. Não se aplica o mínimo legado de 1,8 s (exclusivo do outro contrato).

## Master e entrega

Master exige audio-review humano: agente registra medições (pending-human), nunca usa --human pelo usuário. Após ouvir/aprovar, o usuário executa approve audio-review --human com nota/arquivos inspecionados. Seguir grafo: master, publicacao-check, validate e revisão final. Entrega exige inspeção do MP4/materiais e reprodução contínua, com evidências reais.

publicacao gera capa, poster, textos e créditos locais; não faz upload. A capa é um quadro da página em modo capa (`?capa=1`: sem legendas queimadas), no instante `publicacao.capa.t` do episode.json (padrão 2 s); o título entra uma vez, pela página (`titulo_pela_pagina: true`) ou por esta etapa. A chave opcional `publicacao` traz também `descricao`, `fontes` (nome e URL), `creditos` (fontes, texturas e outros recursos de terceiros, com licença) e `hashtags` para youtube.md e CREDITS; sem ela, CREDITS avisa que os recursos de terceiros não foram declarados.

Publicação é operação separada: `ese.ps1 youtube ... --canal ia` usa `.youtube/` e `client_secrets.json` deste canal, nunca a conta do E SE...?. A autorização do canal de finanças foi mantida (mesmo canal do YouTube, a renomear no YouTube Studio); conferir o destino antes do primeiro envio. Instagram: desconectado; a chave que havia aqui era do perfil do E SE...? e foi guardada em `arquivo/financas/`.

## Testes

~~~powershell
python -B -m unittest discover -s tests -q
python -B -m unittest discover -s canais/ia/tests -q
~~~

Dados sintéticos em temporários, sem compra de voz; cobrem alinhamento, cache, limites de gasto, seleção, gates, ASR editorial, áudio, SRT, navegador, destaque ativo e readcheck. Não são roteiros de produção. Usar o Python de ambiente.local.json.

## Arquivos do perfil

| Arquivo | Conteúdo |
|---|---|
| `IA_VIDEOS.md` | Diretrizes, pautas, IDs e status |
| `ia.ps1` | Wrapper do canal (check, new, init, plan e demais comandos) |
| `config/` | canal.json, voice.md, yt-script.json, visual.json (regras do canal, sem estilo), legendas.json, temas.json (sugestões do painel), pronuncia.json (dicionário da voz), catalogo-estilos.json, pipeline-template.json e ambiente.local.json (local) |
| `prompts/yt-script.md` | Entrada da skill yt-script |
| `tools/stages.py` | Etapas próprias do canal |
| `tools/cta.py` | Regra do CTA deste canal: convite padrão, convite só de um episódio e proibição de pedir antes do fim |
| `templates/legendas.mjs` | Legendas de 3–4 palavras, copiadas para `src/` do episódio pela etapa film-data |
| `tests/test_ia.py` | Testes do perfil |
