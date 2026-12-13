# Enviar ou agendar vídeos prontos no YouTube

Use em uma conversa separada da criação, inclusive com um modelo de menor custo. A criação e as correções do filme pertencem a [PROMPT-VIDEO.md](PROMPT-VIDEO.md); comentários pertencem a [PROMPT-COMENTARIOS.md](PROMPT-COMENTARIOS.md). Este prompt opera arquivos já produzidos e usa somente a integração oficial existente.

## Pedido de envio

Copie o bloco e preencha os campos. As decisões editoriais são por vídeo; os exemplos não são padrões impostos.

```text
Trabalhe somente no envio ao YouTube de um vídeo pronto do projeto G:\ese-producao.
Leia AGENTS.md, PRODUCAO.md e a seção YouTube Data API v3 do README.md.
EPISÓDIO: [slug ou caminho da pasta dentro de episodios/]
MODO: [somente preparar o plano / enviar privado / publicar agora / agendar]
DATA E HORA: [se agendar: DD/MM/AAAA às HH:MM, horário de Fortaleza; caso contrário, não se aplica]
CATEGORIA: [nome de uma das categorias abaixo]
PROMOÇÃO PAGA: [sim / não]
CONTEÚDO ALTERADO OU SINTÉTICO (IA): [sim / não]
PÚBLICO INFANTIL: [sim / não]
IDIOMA: português do Brasil (pt-BR).
MATERIAIS: usar o MP4, o SRT, thumbnail.jpg e youtube.md já existentes e aprovados no episódio.

Confira contexto, status e as aprovações existentes. Faça primeiro o dry-run e apresente o plano.
Execute somente o modo solicitado. Para publicação pública ou agendamento, apresente o plano e me pergunte na conversa se pode executar; aguarde minha autorização explícita e registre-a com --approval-note.
Não crie nem refaça vídeo, voz, animação, thumbnail, legendas ou SEO; não renove aprovações.
Se faltar arquivo, decisão ou aprovação, informe a pendência e interrompa o envio.
```

Se o pedido incluir vários vídeos, preencher as decisões de cada episódio e apresentar os planos separadamente. Não inventar datas ou copiar configurações de outro filme. Se o modo não foi escolhido, limitar-se a preparar o plano; a CLI usa privado por padrão quando um upload é explicitamente solicitado sem outra privacidade.

## Categorias pelo nome

- Animais
- Automóveis
- Ciência e tecnologia
- Comédia
- Educação
- Entretenimento
- Esportes
- Filme e animação
- Instruções e estilo
- Jogos
- Música
- Notícias e política
- Pessoas e blogs
- Sem fins lucrativos e ativismo
- Viagens e eventos

O adaptador aceita o nome com `--category "Ciência e tecnologia"` e converte para o ID. A disponibilidade é validada pela API para o Brasil; informar eventual bloqueio sem trocar a escolha do usuário. Idioma pt-BR é o padrão atualmente suportado pelo adaptador.

## Procedimento do operador ou agente

1. Executar `contexto <slug>` e `status <slug>`. Ler TREATMENT.md, DECISOES.md e PENDENCIAS.md, se houver, conforme a regra de retomada; consultar apenas as partes adicionais necessárias. Não reabrir demos nem reavaliar direção, mídia ou fontes por rotina. Nenhuma etapa de produção deve ser executada nesta tarefa.
2. Conferir os arquivos e o registro local com `youtube status <slug>`. Para enviar de fato, conferir também conta/canal e estado remoto com `youtube status <slug> --remote`. Nunca exibir credenciais, tokens ou URLs secretas de sessão.
3. Traduzir as decisões fornecidas em opções CLI: `--category`, `--paid-promotion yes|no`, `--synthetic-media yes|no` e `--made-for-kids yes|no`. Preferir opções CLI para não editar insumos/manifestos de episódios prontos, respeitando os registros e as decisões existentes. Se houver mudança de conteúdo, devolver a correção ao fluxo de produção. Não inferir decisões ausentes do texto livre de youtube.md.
4. Rodar `youtube upload <slug> ... --dry-run`, ou `youtube schedule <slug> ... --at "AAAA-MM-DDTHH:MM:SS-03:00" --dry-run`. Apresentar título, categoria, privacidade, declarações, data/fuso quando aplicável, MP4, SRT e capa. O dry-run é local; ele não confirma aceitação remota. Não declarar que o vídeo foi enviado com base nesse plano.
5. Se o vídeo já tem ID, usar a retomada e os comandos existentes, sem duplicar o upload. `youtube assets <slug>` adiciona/retoma apenas SRT e capa; `--update-existing` aplica privacidade/agendamento/promoção paga ao ID conhecido. Não alterar metadados SEO ou assumir que `--update-existing` autoriza mudar o filme.
6. No modo público ou agendado, apresentar canal, episódio, título, categoria, privacidade, declarações, arquivos/hashes e data/fuso quando aplicável; perguntar na conversa se pode executar e aguardar autorização explícita do usuário para esse plano. Depois, executar o comando com `--approval-note "Descrição da autorização realmente recebida"`. A nota fica registrada com o hash do plano; não substitui a autorização real nem permite alterar o plano aprovado. Se mudar canal, conteúdo, declarações, privacidade ou data, apresentar o novo plano para nova autorização. O usuário pode autorizar um conjunto identificado de planos revisados. Não é necessário digitar no terminal; sem a opção, a CLI mantém `PUBLICAR <slug>` como alternativa manual. No modo privado explicitamente solicitado, pode executar o envio após a validação, sem converter esse pedido em publicação pública.
7. Conferir o resultado. Se a thumbnail aguarda processamento, registrar a pendência, consultar o estado e retomar com `youtube assets <slug>` quando o processamento terminar. Em erro, diagnosticar antes de repetir; preservar journal, IDs e hashes. Sem materiais confirmados, não declarar envio completo.
8. Informar ID, URL, estado confirmado, materiais enviados/pendentes e agendamento quando houver. Privado ou agendado não significa já publicado publicamente. Não marcar o catálogo como publicado por inferência.

Não aprovar etapas com `--human`, instalar dependências ou alterar o Lemo. Se a entrega deixou de ser válida, informar o bloqueio para o responsável pela produção; não refazer o filme durante a tarefa de envio. As aprovações técnicas, sonoras e finais continuam obrigatórias. A referência completa de parâmetros e erros é o [README.md](README.md#youtube-api).

## Inventário e organização de Momentos Históricos

```text
Liste todos os vídeos do meu canal com .\ese.ps1 youtube videos list --all.
Mostre título, URL, privacidade e data. Se eu pedir Shorts, use --shorts e identifique a classificação como estimativa.
Prepare a conciliação com MOMENTOS-HISTORICOS.md usando youtube videos sync-momentos --dry-run.
Se eu solicitar aplicar, use --apply somente nas correspondências prontas, com vídeo público/processado e entrega local comprovada.
Informe ambiguidades, conflitos e pendências; não invente vínculos, URLs ou aprovações e não publique nenhum vídeo nessa organização.
```

Para um título remoto diferente ou duplicado, o usuário pode indicar `--link MH-XXX=ID_OU_URL`. O comando preserva registros conflitantes para conciliação. Apenas produzir o inventário não altera o catálogo; Shorts prováveis não são prova de publicação pública.
