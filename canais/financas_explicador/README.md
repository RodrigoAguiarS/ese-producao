# financas_explicador — operação

Integração implementada. Usa o motor, a skill yt-script, o ASR, as medições
sonoras e o render do Lemo existentes. A voz com timestamps, o agrupamento
curto de legendas e os componentes gráficos ficam neste perfil.

## Uso por outro modelo

O escopo desta implementação é a infraestrutura e o perfil. A produção de
novos vídeos será conduzida por outro modelo, em outra execução. Nenhum LLM,
serviço de geração textual ou dependência deste chat foi acrescentado ao motor.

O outro modelo lê o perfil e executa a skill yt-script existente. Sua saída
entra no episódio por lines.json, editorial/yt-script.json, TREATMENT.md e
FACTS.md, conforme o contrato descrito abaixo. A pipeline valida esses insumos
e executa voz, legendas, render e revisões. Nenhum episódio ou conteúdo gerado
acompanha os arquivos desta implementação.

## Seleção e isolamento

Sem --canal, ese.ps1 seleciona o E SE (canais/e_se). O perfil explícito tem raiz
própria: canais/financas_explicador. Episódios, cache, logs, configuração e
revisões financeiras ficam nessa raiz, sem migração do acervo anterior.

Apenas três arquivos compartilhados foram editados no diff aprovado:
tools/pipeline.py, tools/yt_script.py e tools/hookscore_pt.py. Os padrões
editoriais antigos permanecem como fallback. A mudança dos hashes desses
scripts pode invalidar checkpoints antigos; nenhuma aprovação ou checkpoint
legado foi renovado automaticamente.

## Criar e preparar

O wrapper do perfil cria e completa FPS/estilo do manifesto:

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

Preencher FACTS.md e TREATMENT.md com fontes, três estruturas e direção.
O estilo financeiro usa config/visual.json, não o estilo/branding do E SE.
O FPS de 30 é deste estilo. Dados e taxas hipotéticos ficam identificados.

~~~powershell
.\ese.ps1 run meu-video script-check --canal financas_explicador
.\ese.ps1 approve meu-video direction --canal financas_explicador --note "Revisao concreta do roteiro e direcao" --read "voice.md;visual.json;yt-script.md;SKILL.md"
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

## Construir a prévia e revisar

~~~powershell
.\ese.ps1 run meu-video audio-check --canal financas_explicador
.\ese.ps1 run meu-video proof --canal financas_explicador
~~~

Inspecionar contact-sheet.jpg, os quadros e readcheck; preencher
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

publicacao gera capa, poster, textos e créditos locais. Não faz upload. A
Publicação é operação separada: `ese.ps1 youtube ... --canal financas_explicador`
usa `.youtube/` e `client_secrets.json` deste canal, nunca a conta do E SE.
Autorizar e conferir o canal de destino antes do primeiro envio.

## Testes

~~~powershell
python -B -m unittest discover -s tests -q
python -B -m unittest discover -s canais/financas_explicador/tests -q
~~~

Foram aprovadas 361 regressões existentes e 27 verificações novas. Os testes
novos usam dados sintéticos em temporários, sem compra de voz, e exercitam
alinhamento, cache, limites de gasto, seleção, gates, ASR editorial, áudio,
SRT, navegador, destaque ativo e readcheck real. Não são roteiros de produção.

## Inventário de fontes do novo perfil

~~~text
G:\ese-producao\canais\financas_explicador\README.md
G:\ese-producao\canais\financas_explicador\financas.ps1
G:\ese-producao\canais\financas_explicador\config\ambiente.local.json
G:\ese-producao\canais\financas_explicador\config\canal.json
G:\ese-producao\canais\financas_explicador\config\voice.md
G:\ese-producao\canais\financas_explicador\config\yt-script.json
G:\ese-producao\canais\financas_explicador\config\visual.json
G:\ese-producao\canais\financas_explicador\config\legendas.json
G:\ese-producao\canais\financas_explicador\config\pipeline-template.json
G:\ese-producao\canais\financas_explicador\prompts\yt-script.md
G:\ese-producao\canais\financas_explicador\tools\stages.py
G:\ese-producao\canais\financas_explicador\templates\index.html
G:\ese-producao\canais\financas_explicador\templates\film.mjs
G:\ese-producao\canais\financas_explicador\templates\style.css
G:\ese-producao\canais\financas_explicador\tests\test_financas.py
~~~

Os dez primeiros arquivos foram preparados na etapa anterior. Os cinco últimos
foram acrescentados na integração aprovada. Artefatos, episódios e cache gerados
ficam nesta mesma raiz. ambiente.local.json contém caminhos locais, sem segredos;
adaptar em outra máquina. Os relatórios de futuros vídeos ficam na pasta validation
de cada episódio. A conferência de preservação comparou 426 configurações
e arquivos de estado anteriores por SHA-256, sem diferenças. O código passou
nas 361 regressões existentes, nos 27 testes novos e em git diff --check.
