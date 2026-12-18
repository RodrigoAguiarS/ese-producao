# financas_explicador — operação

Canal de finanças pessoais e investimentos. Usa o motor compartilhado, a skill yt-script, o ASR, as medições sonoras e o render do Lemo. A voz com timestamps, o agrupamento curto de legendas e os componentes gráficos ficam neste perfil. Pautas: [FINANCAS_VIDEOS.md](FINANCAS_VIDEOS.md). Arquitetura e comandos gerais: [README.md da raiz](../../README.md).

## Uso por outro modelo

A produção de cada vídeo é conduzida por um modelo em execução própria. O motor não chama LLM nem serviço de geração textual.

O modelo lê o perfil e executa a skill yt-script existente. Sua saída entra no episódio por lines.json, editorial/yt-script.json, TREATMENT.md e FACTS.md, conforme o contrato abaixo. A pipeline valida esses insumos e executa voz, legendas, render e revisões.

## Seleção e isolamento

Sem `--canal`, ese.ps1 seleciona o E SE...? (`canais/e_se/`). Este canal tem raiz própria em `canais/financas_explicador/`: episódios, cache, logs, configuração, revisões e credenciais do YouTube ficam nela. Os comandos rodam na raiz do repositório; caminhos como `episodios/` e `config/` neste documento são relativos à pasta do canal.

O adaptador próprio é `tools/stages.py` (nesta pasta). O motor fica em `../../tools/` e é compartilhado com o E SE...?: mudanças nele podem invalidar checkpoints dos dois canais, sem renovar aprovações. `config/ambiente.local.json` é local; sem ele, o canal herda o da raiz.

## Catálogo e atalhos

As mesmas operações do E SE...? valem aqui, lendo [FINANCAS_VIDEOS.md](FINANCAS_VIDEOS.md) (tabela FIN-xxx com Cluster, Pauta e Gancho; declarada em `catalogo` no canal.json):

~~~powershell
.\yt.ps1 fila --canal financas_explicador                     # ordem do catálogo, duplicatas, audiência fornecida
.\yt.ps1 recomendar --canal financas_explicador               # pesquisa pública + yt-viral; até 3 pautas
.\yt.ps1 recomendar --canal financas_explicador --ids FIN-015,FIN-023 --min-canais 1
.\ese.ps1 momentos status --canal financas_explicador         # também check e sync
.\ese.ps1 youtube videos sync-momentos --canal financas_explicador --dry-run
.\yt.ps1 auditoria --canal financas_explicador
~~~

`recomendar` pesquisa cada pauta em português (pauta + "finanças"), compara cada vídeo encontrado com a mediana do próprio canal e informa o múltiplo; é sinal relativo, não previsão de viralização, e não inicia produção. Títulos de finanças são genéricos: se nenhum canal confirmar, use `--min-canais 1` ou colete uma lista de nicho para `fila --audiencia`. Não se aplicam ao canal: `voz --sync` (a voz global é do E SE...?) e o histórico de recebimentos legados.

`new --pauta FIN-xxx` (ou `--momentos`) vincula a pauta ao episódio: título inicial = texto da pauta, estilo vazio (escolhido na direção), sem recorte de série. A linha do catálogo muda para EM PRODUÇÃO e, com a entrega comprovada, PRODUZIDO; PUBLICADO só com URL.

## Criar e preparar

O wrapper do perfil cria o episódio e completa a voz e o formato do manifesto (o estilo e o FPS vêm da direção):

~~~powershell
.\canais\financas_explicador\financas.ps1 check --production
.\canais\financas_explicador\financas.ps1 new meu-video
~~~

A seleção pela CLI compartilhada também funciona. Como o new genérico cria
um manifesto editorial vazio, completar os parâmetros locais com init:

~~~powershell
.\ese.ps1 new meu-video --canal financas_explicador
.\canais\financas_explicador\financas.ps1 init meu-video
~~~

Não executar as duas formas de criação para o mesmo slug. init não aceita
um episódio que já tenha voz. Não mudar a configuração global do E SE nem
executar yt.ps1 voz --sync para selecionar este perfil.

## Roteiro pela skill existente

Ler config/voice.md e prompts/yt-script.md deste canal e executar a skill
instalada yt-script com suas 21 fórmulas e o pontuador pt-BR compartilhado.
Gerar cinco alternativas, apresentar o top 2, escolher uma delas e vincular
as falas e indicações visuais a beats. O contrato de beats[].visual está no
prompt. O Python yt_script.py valida essa saída; não é um serviço autônomo
que gera texto a partir de um tema. Nenhum gerador substituto foi criado.

Direção como no E SE...?: apresentar ao usuário três opções de estilo do Lemo que
encaixem no tema (catálogo em config/catalogo-estilos.json, sem filtrar pelo
histórico) e registrar a escolhida em `style` no episode.json. Ler STYLE.md, DIRECTOR.md e
TECHNIQUE.md, escrever as três estruturas de TREATMENT.md antes de abrir DEMO.md,
rodar `ese.ps1 estudo-demo meu-video --canal financas_explicador` e planejar os
planos. O FPS é o do STYLE.md, citado em `params.fps_evidence`. FACTS.md traz as
fontes. Dados e taxas hipotéticos ficam identificados. Nada do estilo/branding do E SE...?.

~~~powershell
.\ese.ps1 run meu-video script-check --canal financas_explicador
.\ese.ps1 approve meu-video direction --canal financas_explicador --note "Revisao concreta do roteiro e direcao" --read "DIRECTOR.md;TECHNIQUE.md;STYLE.md;DEMO.md;voice.md;yt-script.md;SKILL.md"
~~~

Revisão não é automática: conferir os materiais antes de usar approve.
O yt.ps1 usa o E SE quando não recebe --canal; para este canal, executar
a etapa script-check com a flag explícita, conforme acima.

## Voz, orçamento e timestamps

~~~powershell
.\canais\financas_explicador\financas.ps1 plan meu-video
~~~

plan consulta apenas dados e cache: não escreve estado, não faz TTS e mostra
caracteres novos e requisições únicas. Depois da autorização do lote, definir
somente params.voice_max_new_characters no episode.json financeiro. O teto
inicia em zero e volta a zero ao terminar ou falhar uma execução de voz.
Ele não participa da identidade da etapa; alterá-lo não invalida a voz.
Não modificar params.elevenlabs.max_new_characters, que fica em zero.

O endpoint é /v1/text-to-speech/{voice_id}/with-timestamps. Modelo
Multilingual v2, speed 1.0, stability 0.38 nas falas do gancho e 0.50 nas demais.
Voz fixa Carla, ID registrado em canal.json; metadados da API confirmaram
idioma pt e sotaque brasileiro. Não há troca ou fallback automático de voz.

Cache exclusivo: cache/voice/with-timestamps. O áudio e seu alinhamento têm
hashes separados; nenhum trim altera a origem dos tempos. Cache incompleto,
timeout ou requisição pendente bloqueiam repetição até diagnóstico do consumo.
O marcador de requisição é exclusivo para impedir compras concorrentes.
A chave é lida pelo helper existente; nunca é copiada para este perfil.

ASR usa a ferramenta compartilhada. Quando a transcrição escreve números
como dígitos, o campo asr pode representar os mesmos valores para a comparação;
nunca trocar os fatos pelo que o ASR ouviu. Essa representação deve preservar
os valores e o significado da fala, sem alterar a narração para satisfazer o ASR.
No ASR final (narração e master), as duas transcrições e o roteiro são comparados com os números numa
grafia única (por extenso), porque o Whisper alterna entre "8,5%" e "oito vírgula cinco por cento";
os limiares (0,85 e 0,95) não mudam e as notas sem normalização ficam no relatório.

## Construir a prévia e revisar

~~~powershell
.\ese.ps1 run meu-video audio-check --canal financas_explicador
.\ese.ps1 run meu-video proof --canal financas_explicador
~~~

A página do vídeo (`index.html` e `src/`) é escrita para cada episódio, no estilo
escolhido, como no E SE...?; o contrato está em prompts/yt-script.md. A etapa
film-data só grava `film-data.json` e `src/legendas.mjs` (legendas do canal).
Inspecionar contact-sheet.jpg, comparacao.jpg (com o demo do estilo), os quadros e readcheck; preencher
validation/visual-review.md com evidências e limites reais. Depois registrar
a revisão visual e executar preview-check. A prévia não depende da audição
humana, mas exige medições de áudio e revisão visual, como o render.

~~~powershell
.\ese.ps1 run meu-video preview-check --canal financas_explicador
~~~

Saída: episodios/meu-video/meu-video-preview.mp4, para revisão.
As legendas estão queimadas no Canvas e também exportadas em SRT. Os blocos
têm 3–4 palavras; podem cruzar falas para evitar restos de uma ou duas palavras.
Não é aplicado o mínimo legado de 1,8 s, exclusivo do outro contrato.

## Master e entrega

O master depende de audio-review com aprovação humana. O agente pode registrar
medições, ficando pending-human; nunca usa --human em nome do usuário.
Após ouvir e aprovar, o próprio usuário executa approve audio-review --human,
com a nota e os arquivos efetivamente inspecionados. Depois executar master,
publicacao-check, validate e a revisão final pelo grafo. Entrega exige inspeção
do MP4, materiais de publicação e reprodução contínua, sem inventar evidências.

publicacao gera capa, poster, textos e créditos locais. Não faz upload. A capa é um quadro da página do
episódio em modo capa (`?capa=1`: sem legendas queimadas), no instante `publicacao.capa.t` do episode.json
(padrão 2 s); o título entra uma vez, pela página (`titulo_pela_pagina: true`) ou por esta etapa. A chave
opcional `publicacao` também traz `descricao`, `fontes` (nome e URL), `creditos` (fontes, texturas e outros
recursos de terceiros, com licença) e `hashtags` para youtube.md e CREDITS; sem ela, CREDITS avisa que os
recursos de terceiros não foram declarados.

Publicação é operação separada: `ese.ps1 youtube ... --canal financas_explicador` usa `.youtube/` e `client_secrets.json` deste canal, nunca a conta do E SE...?. O canal ainda precisa ser autorizado (`youtube auth --canal financas_explicador`); conferir o destino antes do primeiro envio.

## Testes

~~~powershell
python -B -m unittest discover -s tests -q
python -B -m unittest discover -s canais/financas_explicador/tests -q
~~~

Os testes usam dados sintéticos em temporários, sem compra de voz, e exercitam alinhamento, cache, limites de gasto, seleção, gates, ASR editorial, áudio, SRT, navegador, destaque ativo e readcheck. Não são roteiros de produção. Usar o Python configurado em ambiente.local.json.

## Arquivos do perfil

| Arquivo | Conteúdo |
|---|---|
| `FINANCAS_VIDEOS.md` | Diretrizes, pautas, IDs e status |
| `financas.ps1` | Wrapper do canal (check, new, init, plan e demais comandos) |
| `config/` | canal.json, voice.md, yt-script.json, visual.json (regras do canal, sem estilo), legendas.json, catalogo-estilos.json, pipeline-template.json e ambiente.local.json (local) |
| `prompts/yt-script.md` | Entrada da skill yt-script |
| `tools/stages.py` | Etapas próprias do canal |
| `templates/legendas.mjs` | Legendas de 3–4 palavras, copiadas para `src/` do episódio pela etapa film-data |
| `tests/test_financas.py` | Testes do perfil |
