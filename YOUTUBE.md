# Skills do YouTube no canal E SE...?

Apoio editorial das 11 skills `yt-*` (repositório `youtube-agent-skill`, instaladas em `~/.agents/skills`). Elas **complementam** a pipeline: não criam etapas, aprovações nem validadores, e não substituem AGENTS.md, PRODUCAO.md, o STYLE.md, a direção, o storyboard (quando pedido) nem os verificadores. Em conflito, valem AGENTS.md e PRODUCAO.md. A publicação é sempre manual.

Perfil de voz das skills: `config/voice.md` (cópia em `~/.claude/youtube/voice.md`). Ferramenta do canal: `tools/youtube.py` (wrapper `.\yt.ps1`). Código do Lemo e das skills não é alterado.

## Onde cada skill entra

| Momento da pipeline | Skill | Uso | Dono do resultado |
|---|---|---|---|
| Entrada: escolher o próximo tema de MOMENTOS-HISTORICOS.md | **yt-viral** | `.\yt.ps1 fila --audiencia coleta.json` ordena os pendentes pelo múltiplo de cada vídeo sobre a mediana do próprio canal | usuário aprova a ordem; o catálogo não muda sozinho |
| Direção: roteiro (`lines.json`) e TREATMENT.md, **antes** da voz | **yt-script** | cinco ganchos a partir das 21 fórmulas, retenção marcada por `[ON SCREEN]`; depois `.\yt.ps1 gancho <slug>` | TREATMENT.md e a revisão da direção |
| Publicação: `make_publicacao.py` e `youtube.md` | **yt-seo** | primeiras duas linhas da descrição, três consultas de busca, tags de desambiguação | `check_youtube.py` (limites e fontes) |
| Publicação: título e thumbnail | **yt-package** | lint do título: `.\yt.ps1 titulo --slug <slug>` | catálogo (título aprovado) e check_thumbnail.py |
| Depois de publicado, com dados reais | **yt-retention** | `.\yt.ps1 retencao <slug> export.csv --visualizacoes N` cruza o export com timeline.json e o SRT | relatório em `desempenho/<slug>/` |
| Periodicamente, com dados reais | **yt-audit** | `.\yt.ps1 auditoria` mostra os dados que existem; o yt-audit lê títulos, thumbnails e retenção reais | usuário |
| Sob pedido | yt-plan, yt-comment, yt-shorts, yt-chapters | yt-plan: calendário só com temas já aprovados. yt-comment: respostas no tom de `voice.md`. yt-shorts: cortes verticais de um episódio `horizontal` ou `documentario-vertical`. yt-chapters: só no `horizontal` com três capítulos ou mais (PRODUCAO.md) | usuário |
| Não se aplica | yt-edit | edita gravação bruta; o filme é gerado por código, sem pausas mudas | — |

## Regras do canal que prevalecem sobre as skills

- **Título e thumbnail:** o título (aprovado no catálogo) começa com "E se" e termina em "?". A thumbnail leva o título integral (PRODUCAO.md). A regra de três palavras e de não repetir o título, do yt-package, não se aplica. Mudar o título de um item do catálogo exige aprovação do usuário.
- **Gancho:** a primeira fala é o título, seguida de data, lugar e risco (voice.md). O yt-script manda não pedir inscrição e fazer uma só chamada; no canal vale o final de PRODUCAO.md: pergunta final e depois "Inscreva-se no canal e descubra mais cenários incríveis!".
- **Ritmo:** não usar 150 palavras por minuto. Os roteiros entregues têm de 2,0 a 2,6 palavras por segundo; o tempo real vem de `timeline.json`.
- **Idioma:** `hookscore.py` e `title.py` foram escritos com padrões do inglês. O `hookscore.py` dá nota baixa a ganchos portugueses já aprovados (o do episódio dos Andes recebe 43/100, "WEAK"); por isso `yt.ps1 gancho` mostra a estrutura dos 15 primeiros segundos sem nota. Pontuações heurísticas não medem audiência. Só os dados do Studio medem.
- **Ganchos do yt-script em português:** não rodar `hookscore.py` nem apresentar notas, mesmo que a skill peça. Como a primeira fala é sempre o título, os cinco ganchos variam da segunda frase em diante; compará-los pelas três funções dos 15 s iniciais (confirmar o título, abrir uma pergunta, provar que há desfecho) e mostrar ao usuário os dois melhores com esse motivo. Depois de escrever `lines.json`, conferir com `yt.ps1 gancho`, que informa se os tempos vêm da voz real ou da estimativa por caracteres.
- **Fecho das skills ("ship it, or change it?"):** não cria parada nova. As paradas são as de PRODUCAO.md e as que o usuário pedir. Ganchos, descrição e tags são apresentados junto da próxima parada prevista (por exemplo, a autorização do lote de voz ou a revisão final), sem interromper a produção só para isso.
- **Teste das três buscas (yt-seo):** se uma palavra das buscas faltar no título aprovado, levar a palavra para as duas primeiras linhas da descrição e informar o usuário. Não trocar o título por conta própria.
- **Fatos:** nunca inventar número, fala, fonte ou métrica. Fontes e licenças continuam em FACTS.md e CREDITS.
- **Sem dados, sem conclusão:** sem coleta de nicho, `fila` mantém a ordem do catálogo e diz que não priorizou; sem exportação do Studio, não há análise de retenção; sem pelo menos três vídeos publicados com URL, o yt-audit registra a limitação.

## Catálogo e status

MOMENTOS-HISTORICOS.md continua sendo a única fonte de temas, IDs e status. `fila` apenas lê: confere duplicatas contra os manifestos de `episodios/` (vínculo `serie.episodio` e nome do acontecimento) e anexa evidência de audiência quando há coleta. Não adiciona, remove nem reordena pautas.

O status se atualiza pelo mecanismo existente (`run`, `approve` e `momentos sync`), depois da entrega validada. `PUBLICADO` exige URL explícita, sem inferir publicação da existência de arquivos. A integração oficial separada (`ese.ps1 youtube videos sync-momentos`) pode consultar os uploads e registrar URLs confirmadas pela API com `--apply`, conforme MOMENTOS-HISTORICOS.md: vídeo público/processado do canal, associação sem ambiguidades e evidências locais de entrega válidas. As skills editoriais e `yt.ps1` continuam sem publicar nem alterar o catálogo por conta própria.

## Dados reais

- **Audiência de nicho (yt-viral):** lista de vídeos públicos, com pelo menos quatro por canal, no formato `[{"channel","title","views","url","duration"}]` ou no JSON de `yt-dlp --flat-playlist -J <canal>` (yt-dlp não está instalado aqui). Só páginas públicas; nunca sessão logada.
- **Retenção (yt-retention):** no Studio, vídeo > Análise > Engajamento > gráfico de retenção > baixar. `retencao` aceita ponto e vírgula, vírgula decimal, tempo `m:ss` e eixo em porcentagem ou segundos; confere o cabeçalho para escolher as colunas e avisa se a duração do export difere da do episódio. Informar `--visualizacoes` para a amostra ser avaliada. Os relatórios ficam em `desempenho/<slug>/` (fora de `episodios/`, sem tocar nos manifestos).
- Os limiares do `retention.py` (por exemplo 25 % de perda nos 30 s iniciais) são para vídeos longos. Em Short, comparar vídeos do canal entre si.

## Comandos

```powershell
.\yt.ps1 check                                   # skills, ferramentas Python, voz e catálogo
.\yt.ps1 voz --sync                              # config/voice.md → ~/.claude/youtube/voice.md
.\yt.ps1 fila                                    # pendentes do catálogo, avisos de duplicata
.\yt.ps1 fila --audiencia coleta.json            # com evidência de audiência
.\yt.ps1 titulo "E se ...?"                      # ou --slug <slug>
.\yt.ps1 gancho <slug>                           # 15 s iniciais (timeline.json, ou lines.json antes da voz)
.\yt.ps1 retencao <slug> export-studio.csv --visualizacoes 1200
.\yt.ps1 auditoria
python -B -m unittest tests.test_youtube         # testes sintéticos do adaptador
```

Produzir um episódio do catálogo (pedido do usuário; só então a produção começa):

```text
Produza o episódio MH-027 seguindo AGENTS.md, PRODUCAO.md e YOUTUBE.md.
Antes de escrever, use yt-script (cinco ganchos, retenção por beat) e o voice.md. Na publicação, use yt-seo e confira o título.
```

Analisar um vídeo publicado (o usuário informa a URL e o export):

```text
Analise a retenção de sobreviventes-dos-andes com o export em C:\...\retencao.csv (1.200 visualizações).
Use yt-retention e a correlação com o roteiro. Não altere o episódio nem o catálogo.
```
