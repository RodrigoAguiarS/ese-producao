# Skills do YouTube no canal E SE...?

As 11 skills `yt-*` (`youtube-agent-skill`, em `~/.agents/skills`) complementam a pipeline. Em conflito, AGENTS.md/PRODUCAO.md prevalecem. Não substituem direção, STYLE.md, storyboard solicitado ou verificadores, nem criam etapas, aprovações ou validadores. Publicação exige operação explícita separada.

Voz editorial: `config/voice.md` (cópia `~/.claude/youtube/voice.md`). Ferramenta: `tools/youtube.py`, wrapper `.\yt.ps1`. Não alterar Lemo nem código das skills. Consultar skills conforme a tabela; comandos completos: [README.md](README.md#referência-de-ytps1).

## Onde cada skill entra

Na produção de um episódio, aplicar automaticamente `yt-script`, `yt-package` e `yt-seo` nas etapas abaixo; ler seus SKILL.md quando chegar à etapa, sem carregar todas as 11 skills. Usar config/voice.md como perfil editorial existente, sem pedir três vídeos para recriá-lo. Não abrir auditoria, pesquisa de concorrentes, calendário, análise de retenção, cortes ou comentários por rotina: seguir as condições da tabela. `yt-shorts` extrai cortes de vídeos maiores; não é requisito para produzir um Short original. Instruções locais abaixo prevalecem sobre heurísticas e paradas das skills.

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
- **Gancho/fecho:** seguir config/voice.md: título, data, lugar e risco. O final obrigatório de PRODUCAO.md prevalece sobre yt-script: pergunta final e convite exato, nessa ordem.
- **Ritmo:** usar o planejamento de config/voice.md, não 150 palavras/minuto; duração real em `timeline.json`.
- **Idioma:** `hookscore.py`/`title.py` usam padrões ingleses; suas notas não medem audiência. `yt.ps1 gancho` mostra os 15 s iniciais sem nota. Audiência exige dados do Studio.
- **Ganchos do yt-script em português:** não rodar `hookscore.py` nem apresentar notas, mesmo que a skill peça. Como a primeira fala é sempre o título, os cinco ganchos variam da segunda frase em diante; compará-los pelas três funções dos 15 s iniciais (confirmar o título, abrir uma pergunta, provar que há desfecho) e mostrar ao usuário os dois melhores com esse motivo. Depois de escrever `lines.json`, conferir com `yt.ps1 gancho`, que informa se os tempos vêm da voz real ou da estimativa por caracteres.
- **Fecho ("ship it, or change it?"):** não criar parada. Apresentar ganchos, descrição e tags na próxima parada de PRODUCAO.md ou pedida pelo usuário (ex.: autorização do lote/revisão final).
- **Teste das três buscas (yt-seo):** se uma palavra das buscas faltar no título aprovado, levar a palavra para as duas primeiras linhas da descrição e informar o usuário. Não trocar o título por conta própria.
- **Fatos:** nunca inventar número, fala, fonte ou métrica. Fontes e licenças continuam em FACTS.md e CREDITS.
- **Sem dados, sem conclusão:** sem coleta de nicho, `fila` mantém a ordem do catálogo e diz que não priorizou; sem exportação do Studio ou curva real da Analytics API, não há análise de retenção; sem pelo menos três vídeos publicados com URL, o yt-audit registra a limitação.

## Catálogo e status

Fonte única de temas, IDs, status, vínculos e provas: MOMENTOS-HISTORICOS.md, “Controle de produção”. `fila` só lê: compara manifestos (`serie.episodio` e acontecimento), sinaliza duplicatas e anexa evidência de audiência disponível; não adiciona, remove ou reordena pautas. Skills/`yt.ps1` não publicam nem alteram catálogo; conciliação oficial é `ese.ps1 youtube videos sync-momentos`, sob os critérios daquela fonte.

## Dados reais

- **Audiência de nicho (yt-viral):** lista de vídeos públicos, com pelo menos quatro por canal, no formato `[{"channel","title","views","url","duration"}]` ou no JSON de `yt-dlp --flat-playlist -J <canal>` (yt-dlp não está instalado aqui). Só páginas públicas; nunca sessão logada.
- **Retenção (yt-retention):** no Studio, vídeo > Análise > Engajamento > gráfico de retenção > baixar. `retencao` aceita ponto e vírgula, vírgula decimal, tempo `m:ss` e eixo em porcentagem ou segundos; confere o cabeçalho para escolher as colunas e avisa se a duração do export difere da do episódio. Informar `--visualizacoes` para a amostra ser avaliada. Os relatórios ficam em `desempenho/<slug>/` (fora de `episodios/`, sem tocar nos manifestos).
- **Coleta direta:** `ese.ps1 youtube analytics auth` autoriza a leitura em token separado; `ese.ps1 youtube analytics retencao <slug>` baixa CSV/JSON e registra período, origem e limites. Configuração, argumentos e erros: [README.md — YouTube Analytics API](README.md#youtube-analytics-api--retenção-somente-leitura). O Markdown gerado contém o comando para analisar o CSV com a skill; `no-data` não é retenção zero. Nenhuma coleta aprova/reescreve o filme ou publica conteúdo.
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

Produção só começa sob pedido. Exemplo:

```text
Produza MH-027 seguindo PROMPT-VIDEO.md.
```

Analisar um vídeo publicado (o usuário informa a URL e o export):

```text
Analise a retenção de sobreviventes-dos-andes com o export em C:\...\retencao.csv (1.200 visualizações).
Use yt-retention e a correlação com o roteiro. Não altere o episódio nem o catálogo.
```
