# Pedir ou retomar um vídeo

Os contratos e as revisões estão em PRODUCAO.md. Não é necessário copiar os guias no pedido.

## Novo vídeo

```text
Produza um vídeo completo do canal E SE...? seguindo AGENTS.md e PRODUCAO.md.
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
ALTERAÇÃO SOLICITADA: [descreva ou informe nenhuma]
```

O agente consulta contexto, status, tratamento e decisões antes de agir. Aproveita resultados válidos e mantém explícitas as revisões pendentes.

## Aprovação sonora pelo usuário

Depois de ouvir a mix em celular e fone:

```powershell
.\ese.ps1 approve <slug> audio-review --human --note "Ouvi no celular e no fone: ..."
```
