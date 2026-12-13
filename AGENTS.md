# Produção do canal E SE...?

**Leia PRODUCAO.md antes de agir:** define fluxo, leituras obrigatórias e autoridade das regras. Execute só o pedido; depois consulte os trechos necessários/alterados.

- **Preservação:** Lemo (`lemo_root` em config/ambiente.local.json) é somente leitura: não editar nem instalar dependências. Novos episódios: `episodios/<slug>/`; preservar arquivos, manifestos e aprovações antigos.
- **Retomada/compactação:** executar `.\ese.ps1 contexto <slug>` e `status <slug>`; ler TREATMENT.md, DECISOES.md e PENDENCIAS.md, se existir. Registrar imediatamente pedidos, restrições, decisões e avaliações pendentes com `decidir`.
- **Execução:** usar ese.ps1 e ferramentas existentes; adaptadores autorais só quando necessários. Reutilizar infraestrutura, sem copiar composições. Declarar arquivos/ferramentas consumidos por etapa em episode.json.
- **Revisão:** declarar inspecionado/não inspecionado; nunca inventar inspeção/audição. Só o usuário aprova audio-review; agente nunca usa `--human`. Storyboard solicitado: apresentar e aguardar aprovação antes de voz, animação ou render. Revisão pendente não é entrega aprovada.
- **Momentos Históricos:** consultar MOMENTOS-HISTORICOS.md e acervo; retomar vínculos, evitar duplicatas e não inferir publicação.
- **Saídas:** resumir resultados/erros; diagnosticar antes de repetir. Usar folhas reduzidas, ampliar quando necessário e não reabrir imagens inalteradas.
