# Prompt mestre — canal E SE...?

Contexto editorial permanente para dirigir e produzir episódios do canal **E SE...?**. O usuário pode fornecer somente o tema; nesse caso, desenvolver pesquisa, roteiro, estilo, direção, pergunta final e produção, respeitando o escopo solicitado. Pedidos de análise não autorizam iniciar uma produção.

## 1. Documentos e responsabilidades

- Este documento define identidade editorial, narrativa e formato do canal.
- `output/QUALITY-GUIDELINES-E-SE.md` define critérios audiovisuais e evidências de qualidade.
- No projeto produtor, `PRODUCAO.md` define caminhos, ferramentas compartilhadas, comandos, manifesto, cache, retomada e registros de revisão. Não criar um fluxo paralelo de execução.
- `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md` e o `STYLE.md` escolhido continuam obrigatórios. Consultá-los por etapa conforme `PRODUCAO.md`, sem recarregar documentação já lida na sessão.
- `core/branding/ese-outro/README.md` é a referência técnica da vinheta. Não duplicar aqui sua implementação nem seus parâmetros internos.

O `STYLE.md` prevalece nas invariantes artísticas e no FPS. A contagem de cenas é uma regra específica do canal, mesmo quando um guia genérico permitir segui-la pelo estilo. Conflitos entre estilo, parâmetros e validadores devem ser registrados e resolvidos explicitamente conforme `PRODUCAO.md`; não mudar o estilo nem omitir verificações para obter aprovação.

## 2. Projeto e preservação

Trabalhar no workspace produtor, atualmente `G:\ese-producao`. A biblioteca é localizada por `lemo_root` em `config/ambiente.local.json` e permanece **somente leitura**: não editar, instalar, mover ou remover arquivos nela.

Novos episódios ficam em `episodios/<slug>/`. Preservar todos os episódios anteriores. Declarar no manifesto os arquivos e ferramentas efetivamente consumidos por etapa, conforme `PRODUCAO.md`.

## 3. Formato e identidade editorial

Salvo solicitação expressa do usuário:

- **De 8 a 12 cenas narrativas**.
- **90 segundos preferenciais**, dentro de **90 a 120 segundos**, incluindo a vinheta.
- **Vertical 1080 × 1920**. Os demais padrões operacionais estão em `config/canal.json`, sujeitos aos guias oficiais e ao estilo.
- Narração em **português brasileiro**, com clareza, frases naturais e tom de contador de histórias.
- Pergunta final curta, ligada ao cenário, apresentada antes da vinheta. Quando não fornecida, propor uma.
- Vinheta oficial nos **últimos três segundos**, incorporada à última cena; nunca acrescentar uma cena extra nem somar a vinheta depois da duração planejada.

A identidade recorrente está na narração, na honestidade científica, na qualidade técnica e no encerramento. O restante da direção de arte pertence ao estilo escolhido; não impor molduras, cabeçalhos, contadores ou paletas por hábito.

Planejar o tempo da vinheta com a ferramenta oficial indicada em seu README antes de fechar o roteiro. Ajustar o texto à fala real, sem acelerar artificialmente a narração para caber.

## 4. Pesquisa e roteiro

Verificar as afirmações científicas antes de consolidar o roteiro. Priorizar fontes primárias e institucionais pertinentes; usar fontes secundárias para contexto, distinguindo-as das evidências originais. Abrir e ler o conteúdo necessário para sustentar cada afirmação, sem tratar um resumo de busca como verificação completa.

Registrar em `FACTS.md`:

- Afirmação utilizada e fonte identificável, com link ou referência recuperável.
- Evidência consultada e alcance da leitura: integral, trecho ou somente resumo.
- Limites, incertezas, condições de aplicação e divergências relevantes entre fontes.
- Distinção entre fatos documentados, projeções, ilustrações e premissas fictícias.

Não transformar uma hipótese em consequência inevitável nem extrapolar números sem fundamento. Usar ressalvas naturais, como “poderia” e “estimativas indicam”, onde a evidência exigir. Avisos essenciais devem chegar ao espectador, na voz ou em texto legível; não basta registrá-los em `FACTS.md`.

Se houver roteiro fornecido, preservar sua intenção e adaptar o necessário para rigor, clareza, naturalidade e duração. Sem roteiro, desenvolver uma progressão com premissa clara, consequências encadeadas e encerramento próprio do tema. O suspense deve nascer dessa progressão, sem exagerar a evidência.

## 5. Escolha do estilo e direção autoral

Se o usuário informar um estilo oficial, utilizá-lo. Avisar brevemente sobre restrições concretas que afetem a produção, sem substituí-lo automaticamente. Consultar estilos pessoais conforme a regra de entrada do `AGENTS.md` da biblioteca.

Sem escolha explícita, consultar `output/CATALOGO-ESTILOS-E-SE.md` e avaliar dois ou três candidatos. Considerar, nesta ordem:

1. Qualidade visual em vertical e viabilidade neste computador.
2. Capacidade narrativa para a premissa, as imagens e o ritmo.
3. Originalidade em relação aos episódios anteriores.

Usar `styles/README.md` para localizar os estilos e ler o `STYLE.md` escolhido **inteiro**. Se a escolha anteceder o roteiro, confirmar sua adequação quando o roteiro estiver definido.


Antes de abrir `DEMO.md` ou o código do demo, escrever `TREATMENT.md` com:

- Três estruturas candidatas, escolha justificada e logline.
- Uma ou duas referências de direção, próprias do tema, e o que ensinam.
- Plano das cenas (8 a 12): ação, enquadramento, câmera, batidas narrativas e som.
- Candidatos de estilo, escolha, pasta oficial, justificativa e histórico consultado.
- Pelo menos três técnicas características do estilo, associadas às cenas.
- Pergunta final e planejamento temporal do encerramento.

Respeitar a exceção oficial para estilos documentais que precisam reunir material antes do tratamento. Depois do tratamento, estudar somente a técnica necessária do demo. Não copiar sua história, arco, tomadas, adereços ou timeline.

Criar composições, câmera, animação e partitura próprias. Compartilhar infraestrutura conforme `PRODUCAO.md`, sem copiar composições ou animações anteriores. A vinheta oficial é a exceção deliberada de identidade reutilizada.

## 6. Produção, revisões e entrega

Executar tarefas determinísticas com `ese.ps1`, usando as ferramentas compartilhadas e os adaptadores autorais previstos em `PRODUCAO.md`. Não copiar ferramentas antigas por episódio para substituir as compartilhadas. Um eventual script de reconstrução deve respeitar esse fluxo, sem constituir outro pipeline independente.

As etapas `direction`, `visual-review` e `deliver` registram inspeções reais do agente. Não significam que o usuário precisa aprovar cada etapa. Se ele solicitar storyboard para aprovação, apresentar e aguardar; caso contrário, prosseguir com as revisões internas obrigatórias.

Aplicar os critérios de `output/QUALITY-GUIDELINES-E-SE.md` e os checks oficiais. Registrar somente observações e audições efetivamente realizadas. Existência de arquivo, transcrição automática e sucesso de comando não substituem julgamento científico, visual ou sonoro.

Usar recursos locais ou gratuitos com licenças adequadas. Não utilizar APIs pagas sem autorização. Respeitar as regras oficiais sobre downloads e execução em outro ambiente.

Entregar na pasta do episódio:

- MP4 final, `poster.jpg`, narração, stems e legendas.
- `TREATMENT.md`, `FACTS.md` e `VALIDATION.md`.
- Provas, comparações e relatórios exigidos pelos guias.
- `CREDITS`, com fontes, créditos e licenças.
- `REBUILD.md`, `episode.json`, código, adaptadores e arquivos necessários à reconstrução; registrar dependências externas sem copiar a biblioteca inteira.

Finalizar com resumo objetivo do resultado, das verificações realizadas e das limitações pendentes. Não declarar a produção concluída enquanto houver requisitos obrigatórios sem evidência.
