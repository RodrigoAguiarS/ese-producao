# Pedir ou retomar um vídeo

Leia AGENTS.md e PRODUCAO.md; não copie os guias no pedido. Este prompt cobre produção local. Envio: [PROMPT-ENVIO.md](PROMPT-ENVIO.md); comentários: [PROMPT-COMENTARIOS.md](PROMPT-COMENTARIOS.md). Podem ser operados em outra conversa/modelo.

## Novo vídeo

```text
Produza um vídeo completo do canal E SE...? seguindo AGENTS.md e PRODUCAO.md.
ESCOPO: criar, revisar e entregar os arquivos locais. Não executar upload, publicação, agendamento ou operações de comentários.
BACKUP: não criar backups do episódio por rotina; somente se eu pedir explicitamente.
TEMA OU ID: [tema ou MH-XXX de MOMENTOS-HISTORICOS.md]
ESTILO: [padrão da série / automático fora da série / nome do estilo]
FORMATO: vertical curto
ROTEIRO: crie a partir do tema
ACERVO (Momentos Históricos): pesquise, baixe e use registros autênticos pertinentes, conforme MOMENTOS-HISTORICOS.md; justifique ausências.
OBSERVAÇÕES: nenhuma
```

Só o tema é obrigatório. Estilo automático fora da série apresenta opções; na série, vale seu padrão. Informe roteiro próprio, materiais, formato ou storyboard em OBSERVAÇÕES. Voz/vídeo seguem o canal; gastos ElevenLabs exigem autorização do lote (PRODUCAO.md).

## Retomada ou correção

```text
Retome [slug] seguindo AGENTS.md e PRODUCAO.md.
ESCOPO: produção local, sem enviar ao YouTube ou operar comentários.
BACKUP: não criar backups do episódio por rotina; somente se eu pedir explicitamente.
ALTERAÇÃO SOLICITADA: [descreva ou informe nenhuma]
```

O agente consulta contexto, status, tratamento e decisões antes de agir. Aproveita resultados válidos e mantém explícitas as revisões pendentes.

## Encerramento da produção

Entregar os materiais de PRODUCAO.md. `publicacao` só prepara arquivos locais.

Na resposta final: slug, pasta, caminhos do MP4, SRT, thumbnail.jpg e youtube.md, estado real das revisões/entrega e pendências. Não aprovar audição pelo usuário nem entrega com revisão pendente. Encerrar aí; o resumo permite usar PROMPT-ENVIO.md em outra conversa.

## Aprovação sonora pelo usuário

Depois de ouvir a mix em celular e fone:

```powershell
.\ese.ps1 approve <slug> audio-review --human --note "Ouvi no celular e no fone: ..."
```
