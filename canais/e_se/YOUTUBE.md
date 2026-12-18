# Skills do YouTube no canal E SE...?

Aplicação das 11 skills `yt-*` (`youtube-agent-skill`, em `~/.agents/skills`). Entrada: [AGENTS.md](../../AGENTS.md); autoridade e fluxo: [PRODUCAO.md](../../PRODUCAO.md#fonte-de-verdade-de-cada-regra). O yt-script é a autoridade metodológica obrigatória para roteiros novos, aplicada pela etapa local script-check. As demais skills mantêm seus papéis de apoio por etapa.

Voz editorial: `config/voice.md` (cópia `~/.claude/youtube/voice.md`). Ferramenta: `../../tools/youtube.py`, wrapper `.\yt.ps1`, executado na raiz do repositório (este canal é o padrão). Os demais caminhos deste documento são relativos a `canais/e_se/`. Não alterar Lemo nem código das skills. Consultar skills conforme a tabela; comandos completos: [README.md](../../README.md#referência-de-ytps1).

## Onde cada skill entra

| Momento da pipeline | Skill | Uso | Dono do resultado |
|---|---|---|---|
| Entrada: escolher o próximo tema de MOMENTOS-HISTORICOS.md | **yt-viral** | `.\yt.ps1 recomendar` pesquisa listagens públicas e executa `swipe.py` para recomendar até três pautas; `fila --audiencia arquivo.json` mantém a opção de coleta fornecida | usuário escolhe o que produzir; catálogo e episódios não mudam |
| Roteiro e direção, **antes** da voz | **yt-script obrigatório** | cinco ganchos, pontuação pt-BR, top 2, progressão completa e `[ON SCREEN]`; executar `yt.ps1 roteiro <slug>` e `run <slug> script-check`; após a voz, conferir tempos com `gancho` | editorial/yt-script.json, relatórios e revisão de direção |
| Publicação: `make_publicacao.py` e `youtube.md` | **yt-seo** | primeiras duas linhas da descrição, três consultas de busca, tags de desambiguação | `check_youtube.py` (limites e fontes) |
| Publicação: título e thumbnail | **yt-package** | lint do título: `.\yt.ps1 titulo --slug <slug>` | catálogo (título aprovado) e check_thumbnail.py |
| Depois de publicado, com dados reais | **yt-retention** | `.\yt.ps1 retencao <slug> export.csv --visualizacoes N` cruza o export com timeline.json e o SRT | relatório em `desempenho/<slug>/` |
| Periodicamente, com dados reais | **yt-audit** | `.\yt.ps1 auditoria` mostra os dados que existem; o yt-audit lê títulos, thumbnails e retenção reais | usuário |
| Sob pedido | yt-plan, yt-comment, yt-shorts, yt-chapters | yt-plan: calendário só com temas já aprovados. yt-comment: respostas no tom de `voice.md`. yt-shorts: cortes verticais de um episódio `horizontal` ou `documentario-vertical`. yt-chapters: só no `horizontal` com três capítulos ou mais (PRODUCAO.md) | usuário |
| Não se aplica | yt-edit | edita gravação bruta; o filme é gerado por código, sem pausas mudas | — |

## Identidade do canal e adaptações autorizadas

- **Título e thumbnail:** o título (aprovado no catálogo) começa com "E se" e termina em "?". A thumbnail leva o título integral (PRODUCAO.md). A regra de três palavras e de não repetir o título, do yt-package, não se aplica. Mudar o título de um item do catálogo exige aprovação do usuário.
- **Gancho/fecho:** seguir config/voice.md: título, data, lugar e risco. O final obrigatório de PRODUCAO.md prevalece sobre yt-script: pergunta final e convite exato, nessa ordem.
- **Ritmo:** usar o planejamento de config/voice.md, não 150 palavras/minuto; duração real em `timeline.json`.
- **Idioma e pontuação:** executar `tools/hookscore_pt.py` por `yt.ps1 ganchos`/`roteiro`. O adaptador executa a função `score()` original com critérios portugueses, sem alterar a skill nem traduzir as falas. A nota inglesa direta não seleciona ganchos do canal. `title.py` mantém suas limitações atuais. Nenhuma dessas notas mede audiência.
- **Ganchos:** manter o título como primeira fala; criar cinco continuações diferentes, cada uma vinculada a uma das 21 fórmulas e a uma indicação visual. Pontuar o conjunto título + continuação, comparar qualitativamente as três funções dos primeiros 15 s e apresentar os dois melhores com notas e motivos. Depois da voz, conferir os tempos reais com `yt.ps1 gancho`.
- **Fecho ("ship it, or change it?"):** não criar parada. Apresentar ganchos, descrição e tags na próxima parada de PRODUCAO.md ou pedida pelo usuário (ex.: autorização do lote/revisão final).
- **Teste das três buscas (yt-seo):** se uma palavra das buscas faltar no título aprovado, levar a palavra para as duas primeiras linhas da descrição e informar o usuário. Não trocar o título por conta própria.
- **Fatos:** nunca inventar número, fala, fonte ou métrica. Fontes e licenças continuam em FACTS.md e CREDITS.
- **Sem dados, sem conclusão:** sem coleta de nicho, `fila` mantém a ordem do catálogo e diz que não priorizou; sem exportação do Studio ou curva real da Analytics API, não há análise de retenção; sem pelo menos três vídeos publicados com URL, o yt-audit registra a limitação.

## Roteiros obrigatórios com yt-script

Ler integralmente o SKILL.md e as 21 fórmulas de hooks.json, além de config/voice.md, antes de escrever. Consulta ou menção à skill não basta: executar o adaptador, preservar as saídas e cumprir os critérios. A metodologia prevalece sobre estruturas editoriais antigas e preferências do modelo, respeitando fatos, identidade, direção artística e aprovações. As três estruturas de TREATMENT.md e o estudo do demo permanecem obrigatórios.

1. Criar cinco continuações diferentes em `editorial/yt-script.json` (arquivo vazio estruturado criado por `new`). Cada candidato tem `id`, `formula` (ID de hooks.json), `text` (sem repetir o título), `on_screen` e `reason`. Pontuar antes de fechar a abertura com `yt.ps1 ganchos <arquivo> --titulo "E se ...?"`.
2. Usar gancho → virada → corpo → entrega da promessa → fechamento. Os tempos 15–45 s da virada são referência da skill, ajustados ao formato e ao ritmo real do canal; sem abertura institucional ou convite antecipado. Manter âncora factual cedo quando aplicável, tom documental e ressalvas.
3. Escrever lines.json e vincular todas as falas, uma vez e em ordem, às unidades de `beats`: `phase`, `line_ids`, `purpose` (uma função narrativa) e `on_screen` no formato `[ON SCREEN: ...]`. A marcação não vai para o texto narrado. `opening_line_ids` identifica as primeiras falas contíguas, incluindo o título; a continuação e a imagem devem corresponder ao candidato escolhido.
4. Registrar `selected_hook`, `selection_reason`, as três avaliações em `opening_review` (`confirms_title`, `opens_question`, `proves_payoff`, cada uma com `line_ids` e `note`), a resposta em `payoff_review` e a revisão de fatos em `facts_review`. Referenciar FACTS.md e separar fato, hipótese e reconstrução. Os campos registram o julgamento do autor; presença/nota não prova sua correção.
5. Executar `yt.ps1 roteiro <slug>` para gerar os relatórios JSON/Markdown, incluindo painéis dos dois melhores e roteiro completo com imagens. Apresentá-los na próxima parada já prevista. A etapa `script-check` repete a verificação pela pipeline e bloqueia direção/voz se faltar critério ou evidência vigente. Aprovar direção continua exigindo avaliação editorial real.

Escolher fora do top 2 exige justificativa e aprovação humana vinculada aos insumos atuais. Somente o **usuário**, após avaliar a escolha, executa `yt.ps1 roteiro <slug> --aprovar-escolha --human --note "justificativa concreta"`; o agente nunca usa esse flag nem preenche `selection_approval` em nome do usuário. Alterações de roteiro, fontes, tratamento, perfil editorial, método ou voz editorial invalidam essa exceção. Ela não dispensa cinco alternativas, identidade, cobertura ou revisão factual.

Critérios pontuados: promessa (correspondência lexical ao título), curiosidade (marcas portuguesas de lacuna/pergunta), concretude (nomes/números), clareza/tempo e indicação visual. A função original combina 60% da média com 40% do pior critério; cada relatório mostra como os valores foram obtidos. Não há nota mínima que garanta aprovação editorial. Repetir “você” ou palavras de morte não rende pontos; adjetivos vagos reduzem clareza. Estimativa de abertura considera também o título e a pronúncia em `say`, quando definida nas falas; a voz real/timeline continua sendo a referência temporal final.

Aplicação técnica, schema, comandos e cache: [README.md — yt-script obrigatório](../../README.md#yt-script-obrigatório--ganchos-e-roteiro-em-português). Contratos legados e remasterizações: [PRODUCAO.md — Episódios existentes](../../PRODUCAO.md#episódios-existentes).

## Catálogo e status

Fonte única de temas, IDs, status, vínculos e provas: MOMENTOS-HISTORICOS.md, “Controle de produção”. `fila` só lê: compara manifestos (`serie.episodio` e acontecimento), sinaliza duplicatas e anexa evidência de audiência disponível; não adiciona, remove ou reordena pautas. `recomendar` pesquisa apenas pautas PENDENTE/A CONFIRMAR sem vínculo nem possível duplicata no acervo; A CONFIRMAR continua exigindo conciliação antes da produção. Skills/`yt.ps1` não publicam nem alteram catálogo; conciliação oficial é `ese.ps1 youtube videos sync-momentos`, sob os critérios daquela fonte.

## Dados reais

- **Audiência de nicho (yt-viral):** lista de vídeos públicos, com pelo menos quatro por canal, no formato `[{"channel","title","views","url","duration"}]` ou no JSON de `yt-dlp --flat-playlist -J <canal>` (yt-dlp não está instalado aqui). Só páginas públicas; nunca sessão logada.
- **Pesquisa automática:** `recomendar` lê anonimamente listagens públicas, coleta amostras independentes dos canais e executa a skill. Guarda dados, método, limites, exclusões e resultados em `desempenho/recomendacoes/`. Não inventa recomendações para completar três posições; múltiplos não são probabilidades nem validação histórica. Detalhes, parâmetros e limites: [README.md — recomendar](../../README.md#recomendar--pesquisa-automática-de-pautas).
- **Retenção (yt-retention):** no Studio, vídeo > Análise > Engajamento > gráfico de retenção > baixar. `retencao` aceita ponto e vírgula, vírgula decimal, tempo `m:ss` e eixo em porcentagem ou segundos; confere o cabeçalho para escolher as colunas e avisa se a duração do export difere da do episódio. Informar `--visualizacoes` para a amostra ser avaliada. Os relatórios ficam em `desempenho/<slug>/` (fora de `episodios/`, sem tocar nos manifestos).
- **Coleta direta:** `ese.ps1 youtube analytics auth` autoriza a leitura em token separado; `ese.ps1 youtube analytics retencao <slug>` baixa CSV/JSON e registra período, origem e limites. Configuração, argumentos e erros: [README.md — YouTube Analytics API](../../README.md#youtube-analytics-api--retenção-somente-leitura). O Markdown gerado contém o comando para analisar o CSV com a skill; `no-data` não é retenção zero. Nenhuma coleta aprova/reescreve o filme ou publica conteúdo.
- Os limiares do `retention.py` (por exemplo 25 % de perda nos 30 s iniciais) são para vídeos longos. Em Short, comparar vídeos do canal entre si.

## Comandos

```powershell
.\yt.ps1 check                                   # skills, ferramentas Python, voz e catálogo
.\yt.ps1 voz --sync                              # config/voice.md → ~/.claude/youtube/voice.md
.\yt.ps1 fila                                    # pendentes do catálogo, avisos de duplicata
.\yt.ps1 fila --audiencia coleta.json            # com evidência de audiência
.\yt.ps1 recomendar                             # pesquisa automática; até 3 temas, sem iniciar produção
.\yt.ps1 recomendar --json                      # resultado estruturado, progresso em stderr
.\yt.ps1 titulo "E se ...?"                      # ou --slug <slug>
.\yt.ps1 gancho <slug>                           # 15 s iniciais (timeline.json, ou lines.json antes da voz)
.\yt.ps1 ganchos editorial/yt-script.json --titulo "E se ...?" # pontua alternativas antes de fechar o roteiro
.\yt.ps1 roteiro <slug>                          # executa método e valida roteiro completo; --json disponível
.\yt.ps1 retencao <slug> export-studio.csv --visualizacoes 1200
.\yt.ps1 auditoria
python -B -m unittest tests.test_youtube         # testes sintéticos do adaptador
```

Pedidos de produção: [PROMPT-VIDEO.md](PROMPT-VIDEO.md); seleção de skills conforme “Onde cada skill entra”.

Analisar um vídeo publicado (o usuário informa a URL e o export):

```text
Analise a retenção de sobreviventes-dos-andes com o export em C:\...\retencao.csv (1.200 visualizações).
Use yt-retention e a correlação com o roteiro. Não altere o episódio nem o catálogo.
```
