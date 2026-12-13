# Pedir ou retomar um vídeo

Os contratos e as revisões estão em PRODUCAO.md. Não é necessário copiar os guias no pedido.

Este prompt é exclusivo da produção local. Envio ao YouTube fica em [PROMPT-ENVIO.md](PROMPT-ENVIO.md); consulta e respostas a comentários ficam em [PROMPT-COMENTARIOS.md](PROMPT-COMENTARIOS.md). Essas tarefas podem ser executadas em outra conversa, por outro modelo.

## Novo vídeo

```text
Produza um vídeo completo do canal E SE...? seguindo AGENTS.md e PRODUCAO.md.
ESCOPO: criar, revisar e entregar os arquivos locais. Não executar upload, publicação, agendamento ou operações de comentários.
TEMA OU ID: [tema ou MH-XXX de MOMENTOS-HISTORICOS.md]
ESTILO: [padrão da série / automático fora da série / nome do estilo]
FORMATO: vertical curto
ROTEIRO: crie a partir do tema
OBSERVAÇÕES: nenhuma
```

Só o tema é obrigatório. Fora da série, estilo automático apresenta opções para escolha; Momentos Históricos usa seu padrão editorial. Roteiro próprio, materiais, formato diferente e storyboard podem ser informados nas observações. Voz e vídeo seguem a configuração do canal; novos gastos com ElevenLabs exigem autorização do lote previsto.

## Retomada ou correção

```text
Retome [slug] seguindo AGENTS.md e PRODUCAO.md.
ESCOPO: produção local, sem enviar ao YouTube ou operar comentários.
ALTERAÇÃO SOLICITADA: [descreva ou informe nenhuma]
```

O agente consulta contexto, status, tratamento e decisões antes de agir. Aproveita resultados válidos e mantém explícitas as revisões pendentes.

## Encerramento da produção

Gerar todos os entregáveis locais de PRODUCAO.md, incluindo MP4, legenda SRT, thumbnail.jpg e youtube.md com os metadados SEO. A etapa `publicacao` prepara esses materiais no disco; não envia à plataforma.

Na resposta final, informar o slug, a pasta do episódio, os caminhos desses quatro arquivos e o estado real das revisões/entrega. Listar pendências quando houver; não aprovar audição pelo usuário nem declarar entrega aprovada com revisão pendente. Encerrar a tarefa aí. O operador reutiliza esse resumo com PROMPT-ENVIO.md em outra conversa, sem precisar reproduzir a conversa de criação.

## Aprovação sonora pelo usuário

Depois de ouvir a mix em celular e fone:

```powershell
.\ese.ps1 approve <slug> audio-review --human --note "Ouvi no celular e no fone: ..."
```
