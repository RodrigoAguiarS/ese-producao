# Produção independente do canal E SE...?

Esta pasta é a camada do produtor. **PRODUCAO.md é a autoridade** (uma tabela diz qual arquivo decide cada regra). Leia-o uma vez por tarefa.
O prompt habitual de episódio continua válido; não peça que o usuário o reformule.

- Lemo (`lemo_root` em config/ambiente.local.json) é somente leitura: nunca editar, instalar, mover ou remover arquivos lá.
- Novos episódios ficam em episodios/<slug>/. Episódios antigos preservados.
- STYLE.md escolhido, lido inteiro, define imagem, materiais e FPS. Formato, duração e loudness vêm de canal.json; voz segue o provedor e as escolhas registradas do usuário. DIRECTOR.md e TECHNIQUE.md orientam a direção; ler estilo → escrever três estruturas → estudar demo → finalizar planos.
- Fluxo atual sem protótipo: inspecionar provas, gestos e transições; preservar manifestos antigos para reconstrução.
- Retomada e compactação: rodar `.\ese.ps1 contexto <slug>` e `status`; ler TREATMENT.md e DECISOES.md. **Registrar na hora, com `decidir`, toda decisão, restrição ou pedido do usuário e toda avaliação pendente.** Um hook reimprime isso após compactar.
- Aprovações: técnica (validate), visual e artística juntas (visual-review) e sonora (audio-review). Cada revisão lista o que foi aberto (`--inspected`) e o que não foi. **Nunca registrar inspeção ou audição que não ocorreu.** Você não consegue ouvir: o audio-review fica pendente para o usuário (`--human` é só dele; nunca o use). Storyboard solicitado exige parar e obter a aprovação do usuário.
- Executar tarefas determinísticas com ese.ps1; logs completos em disco; mostrar resumo e erro relevante. Diagnosticar antes de repetir.
- Declarar TODOS os arquivos e ferramentas consumidos por etapa em episode.json. Compartilhar infraestrutura; não copiar composições anteriores. Não criar documentos, scripts ou validadores novos se um existente resolve.
- Todo episódio novo gera capa e textos em `publicacao` e os confere em `publicacao-check`. Entrega com revisão pendente não é aprovada; seguir PRODUCAO.md.
- Série **Momentos Históricos**: consultar `MOMENTOS-HISTORICOS.md`; usar `momentos status/check/sync` e, somente sob pedido de produção, `new <slug> --momentos <ID>`. Conferir o acervo, evitar duplicatas e não inferir publicação.
- Consumo (PRODUCAO.md, "Consumo do agente"): preferir `status`, `folha`, `approve` (lê o relatório) e `audio-check` a scripts inline; inspecionar por folhas reduzidas e não reabrir imagens sem mudança; imprimir só resumos. Não prometer economia percentual.
