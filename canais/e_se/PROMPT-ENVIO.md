# Enviar ou agendar vídeos prontos no YouTube

Opera arquivos prontos pela integração oficial, inclusive em outra conversa/modelo. Criação/correções: [PROMPT-VIDEO.md](PROMPT-VIDEO.md); comentários: [PROMPT-COMENTARIOS.md](PROMPT-COMENTARIOS.md).

## Pedido de envio

Preencha por vídeo; exemplos não impõem decisões editoriais.

```text
Trabalhe somente no envio ao YouTube de um vídeo pronto do projeto G:\ese-producao.
Leia AGENTS.md, PRODUCAO.md e a seção YouTube Data API v3 do README.md.
CANAL: E SE...? (canais/e_se)
EPISÓDIO: [slug ou caminho da pasta dentro de canais/e_se/episodios/]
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

Escolha na tabela [README.md — Validação, metadados e aprovação](../../README.md#validação-metadados-e-aprovação). `--category "Ciência e tecnologia"` converte o nome para ID; a API valida disponibilidade no Brasil. Informar bloqueios sem substituir a escolha. Idioma suportado: pt-BR.

## Procedimento do operador ou agente

1. Retomar conforme AGENTS.md; consultar só os trechos adicionais necessários. Não reabrir demos/reavaliar direção, mídia ou fontes por rotina, nem executar produção.
2. Conferir arquivos/registro com `youtube status <slug>`; antes do envio real, conta/canal e remoto com `youtube status <slug> --remote`. Não exibir credenciais, tokens ou URLs secretas de sessão.
3. Aplicar as decisões via CLI (`--category`, `--paid-promotion yes|no`, `--synthetic-media yes|no`, `--made-for-kids yes|no`), preferindo-a a editar manifestos/insumos aprovados. Respeitar registros existentes; não inferir decisões de youtube.md. Mudança de conteúdo volta à produção.
4. Rodar `youtube upload <slug> ... --dry-run` ou `youtube schedule <slug> ... --at "AAAA-MM-DDTHH:MM:SS-03:00" --dry-run`. Apresentar título, categoria, privacidade, declarações, data/fuso, MP4, SRT e capa. Plano local não confirma aceitação/envio remoto.
5. ID existente: retomar sem duplicar upload. `youtube assets <slug>` retoma só SRT/capa; `--update-existing` altera privacidade/agendamento/promoção paga do mesmo ID, sem mudar SEO ou filme.
6. Público/agendado: seguir integralmente [README.md — autorização de publicação](../../README.md#validação-metadados-e-aprovação): apresentar canal, episódio, metadados, arquivos/hashes e data/fuso; perguntar na conversa e aguardar autorização explícita do plano. Registrar autorização real com `--approval-note`; mudança de canal, conteúdo, declarações, privacidade ou data exige nova revisão/autorização. Pode autorizar conjunto identificado de planos revisados. Alternativa manual: `PUBLICAR <slug>`; agente não a digita. Privado explicitamente solicitado pode ser enviado após validação.
7. Conferir resultado. Capa pendente de processamento: registrar, consultar estado e retomar `youtube assets <slug>` após processar. Diagnosticar erros antes de repetir; preservar journal, IDs e hashes. Sem materiais confirmados, envio não está completo.
8. Informar ID, URL, estado confirmado, materiais enviados/pendentes e agendamento. Privado/agendado não comprova publicação pública; não promover catálogo por inferência.

Não usar `--human`, instalar dependências, alterar Lemo ou renovar aprovações. Entrega inválida bloqueia envio: informar ao responsável pela produção, sem refazer o filme. Aprovações técnicas, sonoras e finais permanecem obrigatórias. Parâmetros/erros: [README.md](../../README.md#youtube-api).

## Inventário e organização de Momentos Históricos

```text
Liste todos os vídeos do meu canal com .\ese.ps1 youtube videos list --all.
Mostre título, URL, privacidade e data. Se eu pedir Shorts, use --shorts e identifique a classificação como estimativa.
Prepare a conciliação com MOMENTOS-HISTORICOS.md usando youtube videos sync-momentos --dry-run.
Se eu solicitar aplicar, use --apply somente nas correspondências prontas, com vídeo público/processado e entrega local comprovada.
Informe ambiguidades, conflitos e pendências; não invente vínculos, URLs ou aprovações e não publique nenhum vídeo nessa organização.
```

Para um título remoto diferente ou duplicado, o usuário pode indicar `--link MH-XXX=ID_OU_URL`. O comando preserva registros conflitantes para conciliação. Apenas produzir o inventário não altera o catálogo; Shorts prováveis não são prova de publicação pública.
