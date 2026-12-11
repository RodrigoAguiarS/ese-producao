# Produção do canal E SE...?

**PRODUCAO.md define o fluxo e a autoridade de cada regra.** Leia antes de iniciar; consulte novamente os trechos alterados ou necessários. Siga as fontes, leituras e etapas indicadas no manual. Execute apenas o trabalho solicitado.

- **Preservação:** Lemo (`lemo_root` em config/ambiente.local.json) é somente leitura; não alterar arquivos nem instalar dependências lá. Novos episódios ficam em `episodios/<slug>/`. Preservar arquivos, manifestos e aprovações dos antigos.
- **Retomada:** após interrupção ou compactação, executar `.\ese.ps1 contexto <slug>` e `status <slug>`; ler TREATMENT.md, DECISOES.md e, se houver, PENDENCIAS.md.
- **Decisões:** registrar imediatamente pedidos, restrições, decisões e avaliações pendentes do episódio com `decidir`.
- **Execução:** usar ese.ps1 para as operações disponíveis e reutilizar ferramentas existentes. Criar adaptadores autorais apenas quando necessário; reutilizar infraestrutura, sem copiar composições. Declarar em episode.json todos os arquivos e ferramentas consumidos por etapa.
- **Revisão:** listar o que foi e o que não foi inspecionado. Nunca declarar inspeção ou audição que não ocorreu. A audição é do usuário: manter audio-review pendente até sua aprovação; o agente nunca usa `--human`. Se solicitado, preparar e apresentar o storyboard; aguardar aprovação antes de produzir voz, animação ou render. Revisão pendente não é entrega aprovada.
- **Momentos Históricos:** consultar MOMENTOS-HISTORICOS.md e conferir o acervo antes de produzir; retomar episódios vinculados, evitar duplicatas e não inferir publicação.
- **Saídas:** mostrar resumos e erros relevantes; diagnosticar antes de repetir. Inspecionar por folhas reduzidas, ampliando detalhes quando necessário, sem reabrir imagens inalteradas.
