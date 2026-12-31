# Inteligência Artificial — Catálogo de vídeos

Fonte editorial do canal `ia`: diretrizes, pautas, IDs, títulos, ganchos, vínculos e provas. Operação: [README.md](README.md); voz: [config/voice.md](config/voice.md); roteiro: [prompts/yt-script.md](prompts/yt-script.md). Leitura não inicia produção.

## Diretrizes permanentes do canal

- Linha: explicadores e uso prático de inteligência artificial para quem não é da área, com validade longa. Não fazer noticiário nem corrida de lançamentos.
- Perfil, duração, voz e legendas: seguir `config/canal.json`, `config/visual.json` e `config/voice.md`; Style: living-screencast (Lemo Opuscar), fixo para todos os episódios do canal; FPS do STYLE.md (`short-vertical` 1080 × 1920, 45–65 s, preferir cerca de 60 s). Não herdar título "E se", vinheta, CTA ou estética do E SE.
- Identidade, loop visual, efeitos de interface, CTA e pronúncia: seguir [config/voice.md](config/voice.md).
- Gancho sugerido: ponto de partida, sem aprovação. Aplicar yt-script obrigatório: cinco alternativas pontuadas (sugestão pode ser uma), top 2 e escolha em `editorial/yt-script.json`.
- Fontes primárias: documentação, anúncios, páginas de preço, privacidade e segurança das próprias empresas, artigos científicos, órgãos públicos. Registrar em FACTS.md com data de consulta e versão da ferramenta; a coluna Fontes é ponto de partida, não pesquisa concluída.
- Recursos, preços e limites mudam: nunca afirmar sem fonte e data. Preferir o que vale para várias ferramentas; citar uma ferramenta pelo nome não é indicação.
- Demonstração real (resposta, tela, imagem ou áudio): registrar ferramenta, modelo, data e pedido usado, sem dados pessoais. Nunca inventar resposta e apresentá-la como real; exemplo montado é identificado na tela como ilustrativo.
- Conteúdo sintético realista é identificado na tela, e a pergunta de conteúdo sintético é respondida no envio.
- Golpes: ensinar a reconhecer e se proteger, nunca o passo a passo para aplicar. Nada de voz clonada ou rosto de pessoa real.
- Sem promessa de ganho ou emprego, sem "a melhor IA", sem previsão apresentada como fato, sem imitar a identidade oficial de empresas.
- Sincronização não aprova mídia; critérios de entrega em [README.md — Master e entrega](README.md#master-e-entrega).

## Controle de produção

| Status | Significado |
|---|---|
| A CONFIRMAR | Tema acrescentado pelo painel; conferir repetição e fontes antes de iniciar. |
| PENDENTE | Pauta sem manifesto; conferir o acervo antes de criar. |
| EM PRODUÇÃO | Manifesto vinculado, sem entrega comprovada. |
| PRODUZIDO | Master, validação e entrega comprovados por checkpoints, relatórios e hashes. |
| PUBLICADO | URL do vídeo enviado ao YouTube (público ou agendado) com entrega comprovada. |

Regras:

- IDs IA-001… são permanentes: não reutilizar. Preservar colunas; não usar `|` nas células; `—` = não registrado.
- Sem manifesto, o status é PENDENTE ou A CONFIRMAR. `new --pauta` só aceita PENDENTE. Vínculo, status e evidência são mantidos por `ese.ps1 momentos sync --canal ia` (também ao fim de `run`/`approve` de episódio vinculado) a partir de manifesto, checkpoints, relatórios e hashes; não editar à mão. A URL entra por `youtube videos sync-momentos`, nunca por inferência.
- Não inventar fontes nem URLs. MP4, capa e textos de publicação não comprovam conclusão nem publicação.
- Pautas do mesmo grupo não devem repetir a mesma promessa; ao produzir uma, conferir os vídeos já vinculados do grupo.

```powershell
.\canais\ia\ia.ps1 check --production            # confere o perfil
.\canais\ia\ia.ps1 new nome-do-video --pauta IA-001   # somente sob pedido; o título inicial é o da coluna Título
.\canais\ia\ia.ps1 plan nome-do-video            # caracteres de voz, sem gastar
.\ese.ps1 momentos status --canal ia              # contagens e próxima pauta
.\yt.ps1 recomendar --canal ia                    # pautas com mais sinal de audiência pública (não inicia produção)
```

## Decisões vigentes

- 2026-12-29: estilo fixo `living-screencast` com terminal como palco; efeitos de interface sem trilha; CTA "Salva e comenta sua dúvida."; loop visual; dicionário de pronúncia. Pedidos do usuário.
- 2026-12-29: canal de finanças transformado em canal de IA, linha de explicadores e uso prático, a pedido do usuário. 36 pautas em 5 grupos, todas PENDENTE, sem fontes pesquisadas. Material de finanças guardado em `arquivo/financas/`.

## Grupos

| Grupo | Tema | IDs |
|---|---|---|
| 1 | Como a IA funciona | IA-001 a IA-007 |
| 2 | IA no dia a dia | IA-008 a IA-014 |
| 3 | Erros e limites | IA-015 a IA-021 |
| 4 | Golpes e segurança | IA-022 a IA-029 |
| 5 | Trabalho e estudo | IA-030 a IA-036 |

## Catálogo

| ID | Cluster | Pauta | Título | Gancho sugerido (0–3 s) | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|---|---|
| IA-001 | 1 | O que é, afinal, uma inteligência artificial | O que a inteligência artificial é de verdade? | “Você usa IA todo dia e talvez nem saiba onde.” | — | PENDENTE | — | — | — | — |
| IA-002 | 1 | Como um chatbot escreve uma resposta | Como um chatbot escreve a resposta? | “Ele não procura a resposta pronta. Ele monta.” | — | PENDENTE | — | — | — | — |
| IA-003 | 1 | O que são tokens | Por que a IA lê em pedaços e não em palavras? | “A IA não lê como você. Ela lê em pedaços.” | — | PENDENTE | — | — | — | — |
| IA-004 | 1 | Como um modelo aprende no treinamento | Como uma IA aprende? | “Ninguém escreveu as respostas uma por uma.” | — | PENDENTE | — | — | — | — |
| IA-005 | 1 | Janela de contexto: por que ela esquece a conversa | Por que o chatbot esquece o começo da conversa? | “Conversa longa demais? Ele pode perder o começo.” | — | PENDENTE | — | — | — | — |
| IA-006 | 1 | Como a IA cria imagens a partir de texto | Como uma frase vira imagem? | “Essa imagem começou como ruído.” | — | PENDENTE | — | — | — | — |
| IA-007 | 1 | Diferença entre IA, aprendizado de máquina e IA generativa | IA, machine learning e IA generativa são a mesma coisa? | “Três nomes que todo mundo mistura.” | — | PENDENTE | — | — | — | — |
| IA-008 | 2 | Como fazer um pedido que a IA entende | Como pedir as coisas para uma IA? | “A resposta veio genérica? Olhe o seu pedido.” | — | PENDENTE | — | — | — | — |
| IA-009 | 2 | Dar exemplo no pedido muda a resposta | O que muda quando você mostra um exemplo à IA? | “Um exemplo vale mais que um parágrafo de instrução.” | — | PENDENTE | — | — | — | — |
| IA-010 | 2 | Resumir um documento longo sem perder o que importa | Como resumir um documento longo com IA? | “Pedir só “resuma” é o erro.” | — | PENDENTE | — | — | — | — |
| IA-011 | 2 | Escrever uma mensagem difícil com ajuda da IA | Dá para usar IA numa conversa difícil? | “Travou numa mensagem delicada? Comece assim.” | — | PENDENTE | — | — | — | — |
| IA-012 | 2 | Planejar a semana com um assistente de IA | A IA consegue organizar sua semana? | “Ela organiza, desde que você conte uma coisa.” | — | PENDENTE | — | — | — | — |
| IA-013 | 2 | Estudar um assunto pedindo perguntas em vez de respostas | Como estudar com IA sem só copiar resposta? | “Não peça a resposta. Peça a pergunta.” | — | PENDENTE | — | — | — | — |
| IA-014 | 2 | Usar a câmera do celular para perguntar sobre o que se vê | O que dá para perguntar à IA com uma foto? | “Sua câmera também faz perguntas.” | — | PENDENTE | — | — | — | — |
| IA-015 | 3 | Por que a IA inventa informação | Por que a IA inventa coisas com tanta certeza? | “Ela pode errar com toda a confiança.” | — | EM PRODUÇÃO | episodios/ia-inventa-com-certeza/episode.json | — | — | validação/entrega pendente |
| IA-016 | 3 | Como conferir uma resposta da IA | Como saber se a IA acertou? | “Antes de repassar, faça esta checagem.” | — | PENDENTE | — | — | — | — |
| IA-017 | 3 | Por que a IA pode errar contas | Por que a IA erra conta simples? | “Escreve um texto bonito e tropeça na soma.” | — | PENDENTE | — | — | — | — |
| IA-018 | 3 | Viés nas respostas | A IA é neutra? | “Ela aprendeu com a gente. Inclusive os defeitos.” | — | PENDENTE | — | — | — | — |
| IA-019 | 3 | Conhecimento com data: o que o modelo não sabe | Por que a IA não sabe o que aconteceu ontem? | “Para o modelo, o tempo pode ter parado.” | — | PENDENTE | — | — | — | — |
| IA-020 | 3 | O que não colar num chatbot | O que você nunca deveria colar num chatbot? | “Pare antes de colar esse documento.” | — | PENDENTE | — | — | — | — |
| IA-021 | 3 | A IA entende ou só imita | A inteligência artificial entende o que diz? | “Parece que entende. A história é mais estranha.” | — | PENDENTE | — | — | — | — |
| IA-022 | 4 | Golpe com voz clonada de um parente | E se a voz no telefone não for do seu filho? | “A voz é igual. A pessoa, não.” | — | PENDENTE | — | — | — | — |
| IA-023 | 4 | Combinar uma palavra de segurança na família | Sua família tem uma palavra de segurança? | “Uma palavra combinada pode travar o golpe.” | — | PENDENTE | — | — | — | — |
| IA-024 | 4 | Como desconfiar de um vídeo falso | Como desconfiar de um vídeo feito por IA? | “Não confie só nos dedos da mão.” | — | PENDENTE | — | — | — | — |
| IA-025 | 4 | Imagem falsa em notícia: conferir a origem | Essa foto é real? | “Antes de compartilhar, procure de onde ela saiu.” | — | PENDENTE | — | — | — | — |
| IA-026 | 4 | Mensagem de phishing escrita por IA | Como reconhecer um golpe sem erro de português? | “O golpe agora escreve sem errar.” | — | PENDENTE | — | — | — | — |
| IA-027 | 4 | Falso investimento anunciado por celebridade sintética | Aquele famoso recomendou mesmo esse investimento? | “O rosto é dele. As palavras, talvez não.” | — | PENDENTE | — | — | — | — |
| IA-028 | 4 | Privacidade: o que acontece com o que você digita | Para onde vai o que você escreve para a IA? | “Sua conversa pode não terminar quando você fecha a tela.” | — | PENDENTE | — | — | — | — |
| IA-029 | 4 | Aplicativos falsos com nome de IA | Como não instalar um aplicativo de IA falso? | “O ícone parece certo. O desenvolvedor, não.” | — | PENDENTE | — | — | — | — |
| IA-030 | 5 | IA no currículo sem parecer robô | Como usar IA no currículo sem parecer robô? | “Seu currículo ficou igual ao de todo mundo?” | — | PENDENTE | — | — | — | — |
| IA-031 | 5 | Treinar entrevista de emprego com IA | Dá para treinar entrevista com IA? | “Faça a entrevista antes da entrevista.” | — | PENDENTE | — | — | — | — |
| IA-032 | 5 | Explicar uma planilha ou fórmula | A IA consegue explicar aquela planilha? | “Aquela fórmula que ninguém entende.” | — | PENDENTE | — | — | — | — |
| IA-033 | 5 | Ata e tarefas a partir de anotações de reunião | Como transformar anotação de reunião em tarefas? | “Saiu da reunião sem saber quem faz o quê?” | — | PENDENTE | — | — | — | — |
| IA-034 | 5 | Usar IA na escola sem deixar de aprender | Usar IA no dever de casa é cola? | “Depende de quem fez o raciocínio.” | — | PENDENTE | — | — | — | — |
| IA-035 | 5 | Que tarefas a IA muda no trabalho | A IA vai fazer o seu trabalho? | “A pergunta melhor é: qual parte dele?” | — | PENDENTE | — | — | — | — |
| IA-036 | 5 | Automatizar uma tarefa repetitiva pela primeira vez | Qual tarefa chata você pode passar para a IA? | “Você faz isso toda semana, do mesmo jeito.” | — | EM PRODUÇÃO | episodios/tarefa-chata-para-ia/episode.json | — | — | validação/entrega pendente |

## Ganchos com afirmação a conferir

Antes de fechar o roteiro, confirmar em fonte primária datada ou reescrever com ressalva:

- IA-002 e IA-004: "ele monta" e "ninguém escreveu uma por uma" são simplificações; há respostas buscadas na internet e exemplos escritos por pessoas no treinamento.
- IA-005 e IA-019: o comportamento depende do produto (memória entre conversas e busca na internet mudam a resposta).
- IA-006: "começou como ruído" vale para modelos de difusão, não para todo gerador de imagem.
- IA-017: ferramentas com execução de código calculam de outro jeito.
- IA-024: dizer quais sinais visuais ainda valem na data; eles envelhecem.
- IA-028: "pode não terminar" exige a política de retenção vigente das ferramentas citadas.

## Prompt reutilizável

```text
Produza o vídeo IA-0XX de canais/ia/IA_VIDEOS.md no canal ia.
Siga o README.md e o prompts/yt-script.md do canal; use o gancho sugerido como um dos cinco candidatos.
Style: living-screencast (Lemo Opuscar), fixo para todos os episódios do canal.
Só arquivos locais; sem upload. Mostre o top 2 de ganchos e o orçamento de voz antes de gerar áudio.
```

Após a entrega validada, a linha do ID é atualizada pela sincronização ("Controle de produção").
