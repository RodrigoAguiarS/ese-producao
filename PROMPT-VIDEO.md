# Pedir ou retomar um vídeo

Leia AGENTS.md, PRODUCAO.md e [YOUTUBE.md](YOUTUBE.md); aplique as skills por etapa e a voz editorial de config/voice.md. Este prompt cobre produção local. Envio: [PROMPT-ENVIO.md](PROMPT-ENVIO.md); comentários: [PROMPT-COMENTARIOS.md](PROMPT-COMENTARIOS.md).

## Novo vídeo

```text
Produza [tema ou MH-XXX] seguindo PROMPT-VIDEO.md.
```

Padrões automáticos: vídeo completo do canal E SE...?, produção e entrega de arquivos locais, vertical curto, roteiro criado a partir do tema e sem backup de rotina. Upload, publicação, agendamento e comentários exigem pedido separado. Estilo padrão na série; fora dela, apresentar opções conforme PRODUCAO.md. Momentos Históricos segue MOMENTOS-HISTORICOS.md, incluindo pesquisa, download e uso de acervo autêntico pertinente, com direitos verificados e ausências justificadas.

Usar `yt-script` antes da voz; `yt-package` e `yt-seo` na preparação dos materiais de publicação, conforme YOUTUBE.md. Não é necessário listar skills no pedido. Informe apenas exceções ao padrão, roteiro próprio, materiais ou storyboard desejado. Autorizações de voz e revisões seguem PRODUCAO.md.

## Retomada ou correção

```text
Retome [slug] seguindo PROMPT-VIDEO.md. Alteração: [descreva ou informe nenhuma].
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
