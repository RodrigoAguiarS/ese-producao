# Prompt reutilizável para produzir vídeos

Abra `G:\ese-producao` no agente e copie o bloco abaixo. Troque o tema; os demais campos são opcionais. Não é preciso colar os guias junto: eles devem ser lidos no projeto.

```text
Produza um novo vídeo completo do canal E SE...?

TEMA: [E se ...?]
ESTILO: automático
ROTEIRO: crie a partir do tema
OBSERVAÇÕES: nenhuma

Siga AGENTS.md e PRODUCAO.md deste projeto. Localize o Lemo por config/ambiente.local.json e consulte os guias por etapa, incluindo o PROMPT-MESTRE-E-SE.md e as diretrizes de qualidade. Use os padrões de config/canal.json quando eu não especificar outra preferência; resolva conflitos com estilo e validadores antes das etapas caras.

Conduza pesquisa, roteiro, seleção de estilo, direção e produção até a entrega. Se o estilo for automático, escolha conforme o catálogo e o histórico editorial. Leia o STYLE.md inteiro e escreva o tratamento com três estruturas antes de estudar o demo. Preserve originalidade e rigor científico.

Execute pelo ese.ps1, com manifesto completo, provas e inspeções reais de imagem e áudio, conforme os guias. Corrija falhas diagnosticadas e prossiga sem pedir confirmação de rotina. Pergunte apenas se faltar uma decisão indispensável; se eu solicitar storyboard para aprovação, aguarde minha aprovação antes de produzir.

Entregue MP4, legendas, poster.jpg, thumbnail.jpg no estilo e formato do vídeo com logo oficial e texto “E SE” + título conforme PRODUCAO.md, áudio, fontes do projeto, créditos e relatórios exigidos. Preserve o Lemo e episódios anteriores. Termine com os caminhos dos arquivos, verificações e pendências; não declare conclusão sem as evidências obrigatórias.
```

## Como personalizar

- **Estilo:** substitua `automático` pelo nome ou slug desejado.
- **Roteiro:** cole seu texto para preservar sua intenção, com os ajustes necessários de rigor, clareza e duração.
- **Observações:** informe somente diferenças ou exigências deste vídeo: duração, formato, voz, materiais próprios, elementos obrigatórios, restrições ou storyboard para aprovação.
- **Série:** informe em observações a série, o capítulo e a referência de continuidade existente.

Sem alterações, os guias atuais definem português brasileiro, vídeo vertical 1080 × 1920, 90 s preferenciais dentro de 90–120 s, 8–12 cenas, pergunta final e vinheta oficial nos últimos três segundos. Os arquivos oficiais continuam sendo a referência se esses padrões mudarem.

## Retomar um episódio existente

Use este bloco em vez do pedido de vídeo novo:

```text
Retome o episódio [slug] seguindo AGENTS.md e PRODUCAO.md. Antes de alterar arquivos, execute status pelo ese.ps1 e leia o checkpoint, TREATMENT.md e as pendências relevantes. Continue do primeiro ponto inválido ou pendente, aproveitando somente resultados válidos. Conduza até a entrega com as inspeções obrigatórias e informe arquivos, verificações e limitações. Preserve decisões aprovadas e versões entregues; pergunte apenas por decisões indispensáveis.
ALTERAÇÃO SOLICITADA: [nenhuma / descreva]
```

Este modelo orienta o agente a operar a pipeline existente. Não instala ferramentas, não configura agentes ou modelos e não inicia uma produção apenas por este arquivo ser consultado. O runner executa scripts e interrompe em falhas ou revisões pendentes; cabe ao agente inspecionar, corrigir e registrar o trabalho real.
