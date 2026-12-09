# Produção independente do canal E SE...?

Esta pasta é a camada do produtor. **PRODUCAO.md é a autoridade** (uma tabela diz qual arquivo decide cada regra). Leia-o uma vez por tarefa.
O prompt habitual de episódio continua válido; não peça que o usuário o reformule.

- Lemo (`lemo_root` em config/ambiente.local.json) é somente leitura: nunca editar, instalar, mover ou remover arquivos lá.
- Novos episódios ficam em episodios/<slug>/. Episódios antigos preservados.
- STYLE.md escolhido, lido inteiro, prevalece sobre qualquer padrão do canal, inclusive FPS. DIRECTOR.md e TECHNIQUE.md orientam a direção; tratamento com três estruturas ANTES do demo; depois o estudo temporal do demo.
- O protótipo de 10–15 s é opcional, por risco técnico ou pedido do usuário (PRODUCAO.md); não repetir um protótipo como rotina a cada ajuste do filme.
- Retomada e compactação: rodar `.\ese.ps1 contexto <slug>` e `status`; ler TREATMENT.md e DECISOES.md. **Registrar na hora, com `decidir`, toda decisão, restrição ou pedido do usuário e toda avaliação pendente.** Um hook reimprime isso após compactar.
- Aprovações: técnica (validate), visual e artística juntas (visual-review) e sonora (audio-review). Cada revisão lista o que foi aberto (`--inspected`) e o que não foi. **Nunca registrar inspeção ou audição que não ocorreu.** Você não consegue ouvir: o audio-review fica pendente para o usuário (`--human` é só dele; nunca o use). Storyboard solicitado exige parar e obter a aprovação do usuário.
- Executar tarefas determinísticas com ese.ps1; logs completos em disco; mostrar resumo e erro relevante. Diagnosticar antes de repetir.
- Declarar TODOS os arquivos e ferramentas consumidos por etapa em episode.json. Compartilhar infraestrutura; não copiar composições anteriores. Não criar documentos, scripts ou validadores novos se um existente resolve.
- Todo episódio novo entrega também `thumbnail.jpg` e `youtube.md` (regras em PRODUCAO.md), sem pedido a cada vídeo.
- Série permanente **A Física do Nobel**: consultar `NOBEL-FISICA.md` para cronologia, diretrizes e vínculos; usar `nobel status/check/sync` e, somente quando houver pedido de produção, `new <slug> --nobel <ID>`. Não duplicar episódios já vinculados nem inferir publicação.
- Consumo (PRODUCAO.md, "Consumo do agente"): o esforço é o da sessão, escolhido pelo usuário; não trocar sozinho. Preferir `status`, `folha`, `approve` (lê o relatório) e `audio-check` a scripts inline; inspecionar por folhas reduzidas e não reabrir imagens sem mudança; imprimir só resumos. Não prometer economia percentual.
