# ese-producao

Manual técnico e operacional da infraestrutura do canal **E SE...?**. O projeto organiza pesquisa, direção, narração, animação, som, legendas, validação e entrega de vídeos produzidos por código, com rastreabilidade por episódio.

O orquestrador executa ferramentas locais e serviços de voz configurados. Não escreve roteiros sozinho, não chama modelos de linguagem e não publica vídeos em plataformas. Pesquisa, direção e adaptações autorais pertencem ao operador ou ao agente, com revisões nos pontos previstos pelo protocolo.

## Índice

- [Responsabilidades e fontes de verdade](#responsabilidades)
- [Arquitetura técnica](#arquitetura)
- [Estrutura de diretórios](#estrutura)
- [Pré-requisitos](#requisitos)
- [Instalação e configuração](#instalacao)
- [Pipeline de produção](#pipeline)
- [Referência completa de ese.ps1](#comandos)
- [Gerenciamento e fluxos completos](#fluxos)
- [Direção artística](#direcao)
- [Validações e controle de qualidade](#qualidade)
- [Skills e integrações editoriais](#skills)
- [Ferramentas auxiliares](#auxiliares)
- [Artefatos e manifesto](#artefatos)
- [Recuperação de falhas e troubleshooting](#falhas)
- [Verificação da infraestrutura](#verificacao)
- [Divergências e lacunas conhecidas](#lacunas)
- [Documentação complementar](#documentacao)

<a id="responsabilidades"></a>
## Responsabilidades e fontes de verdade

| Fonte | Responsabilidade |
|---|---|
| Este README | Arquitetura, ambiente, interface implementada e operação |
| [AGENTS.md](AGENTS.md) | Contrato de comportamento dos agentes de IA |
| [PRODUCAO.md](PRODUCAO.md) | Protocolo oficial, autoridade das regras, entregáveis e critérios de aprovação |
| [config/canal.json](config/canal.json) | Perfis, formato, duração e padrões do canal |
| [config/pipeline-template.json](config/pipeline-template.json) | Grafo e contratos iniciais dos episódios novos |
| `episodios/<slug>/episode.json` | Etapas, ferramentas, parâmetros e insumos efetivamente usados pelo episódio |
| [MOMENTOS-HISTORICOS.md](MOMENTOS-HISTORICOS.md) | Pautas, IDs, vínculos, status editorial e publicação da série |
| [YOUTUBE.md](YOUTUBE.md) | Aplicação das skills editoriais ao canal |
| Lemo: `STYLE.md`, `DIRECTOR.md`, `TECHNIQUE.md`, `core/README.md` | Estilo, direção e contratos das ferramentas externas |

A referência de interface foi conferida no código-fonte. As regras editoriais e de aprovação continuam sob a autoridade de PRODUCAO.md. Manifestos antigos conservam seus contratos; mudanças no template não os migram automaticamente. O Lemo é somente leitura neste projeto.

<a id="arquitetura"></a>
## Arquitetura técnica

```mermaid
flowchart LR
    Operador[Operador ou agente] --> CLI[ese.ps1]
    CLI --> Wrapper[tools/ese.ps1]
    Wrapper --> Motor[tools/pipeline.py]
    Config[Configuração e manifesto] --> Motor
    Motor --> Cache[SHA-256 e checkpoints]
    Motor --> Tecnico[Adaptadores técnicos]
    Motor --> Autoral[Scripts e página do episódio]
    Tecnico --> Lemo[Lemo: render e validadores]
    Autoral --> Lemo
    Tecnico --> TTS[ElevenLabs ou Edge TTS]
    Tecnico --> ASR[faster-whisper]
    Lemo --> Midia[Provas e mídia]
    Midia --> Revisoes[Revisões visual, sonora e final]
    Revisoes --> Motor
```

| Componente | Implementação e comportamento |
|---|---|
| Interface PowerShell | Encaminha argumentos ao Python e preserva o código de saída |
| Orquestrador | [tools/pipeline.py](tools/pipeline.py): valida o DAG, ordena dependências, executa subprocessos sequenciais, aplica locks e registra resultados |
| Persistência/cache | [tools/cache.py](tools/cache.py): JSON atômico e hashes; comparação de insumos, saídas e escopos por etapa |
| Regras | [tools/regras.py](tools/regras.py): perfis, exceções, FPS, tratamento e reclassificação contextual dos checks oficiais |
| Ferramentas técnicas | [tools/tecnico.py](tools/tecnico.py), [tools/preflight.py](tools/preflight.py), [tools/audio_check.py](tools/audio_check.py) |
| Voz | [tools/voz_lote.py](tools/voz_lote.py): etapa voice dos episódios novos, com o teto fora da identidade; [tools/voz.py](tools/voz.py): ElevenLabs via HTTP ou Edge via Lemo; [tools/voz_externa.py](tools/voz_externa.py): importação |
| Catálogos/contexto | [tools/catalogo.py](tools/catalogo.py), [tools/contexto.py](tools/contexto.py) e registros Markdown |
| Inspeção | [tools/folha.py](tools/folha.py): folhas reduzidas e índice com hashes |
| Publicação local | Adaptador autoral `make_publicacao.py`, [tools/check_thumbnail.py](tools/check_thumbnail.py) e [tools/check_youtube.py](tools/check_youtube.py) |
| Apoio editorial | `yt.ps1` → [tools/youtube.py](tools/youtube.py) → scripts das skills `yt-*` |

### Integrações externas

- **Lemo-Opuscar:** biblioteca externa de estilos, demos, renderização por navegador, TTS Edge, vinheta e validadores. O runner fornece `LEMO_OPUSCAR_HOME` aos subprocessos. Consulte o [repositório da biblioteca](https://github.com/lemomo-ai/lemo-opuscar).
- **ElevenLabs:** geração online por fala, modelo padrão `eleven_multilingual_v2`, planejamento de caracteres, cache MP3 e conversão WAV. Novas gerações exigem autorização do lote conforme PRODUCAO.md. O adaptador usa `urllib`, sem SDK próprio.
- **Edge TTS:** alternativa online para manifestos com `voice_provider: "edge"`; episódios sem provedor declarado preservam esse comportamento legado.
- **Whisper:** `faster-whisper` em CPU, `int8`, idioma `pt`, modelo padrão `small`; o primeiro uso pode baixar o modelo. Não substitui audição.
- **FFmpeg/ffprobe:** conversão, análise, loudness, quadros e mux. Master copia vídeo H.264 e codifica áudio AAC a 48 kHz/192 kbit/s, com capítulos internos.
- **Node.js/Playwright:** renderização e verificações da página. As dependências Node pertencem à biblioteca preparada, sem instalação automática pelo produtor.
- **YouTube/TikTok:** materiais locais; não há upload, autenticação ou consulta automática ao Studio. As análises usam dados fornecidos pelo usuário.

<a id="estrutura"></a>
## Estrutura de diretórios

```text
ese-producao/
├── README.md                    # Manual técnico e operacional
├── AGENTS.md                    # Contrato dos agentes
├── PRODUCAO.md                  # Protocolo oficial da pipeline
├── PROMPT-VIDEO.md              # Pedidos de criação e retomada
├── MOMENTOS-HISTORICOS.md       # Catálogo editorial ativo
├── YOUTUBE.md                   # Integração editorial
├── CLAUDE.md                    # Importa AGENTS.md e YOUTUBE.md
├── .claude/settings.json        # Hooks de contexto
├── ese.ps1 / yt.ps1             # Interfaces de operação
├── config/
│   ├── ambiente.local.json      # Caminhos locais; ignorado pelo Git
│   ├── canal.json               # Perfis e padrões
│   ├── pipeline-template.json   # Template dos episódios novos
│   ├── catalogo-estilos.json    # Índice derivado do Lemo
│   └── voice.md                 # Voz editorial das skills
├── tools/                      # Motor, ferramentas e adaptadores históricos
├── tests/                      # Regressões sintéticas com unittest
├── episodios/<slug>/            # Fontes, estado, áudio, provas e entregas locais
├── assets/                     # Recursos auxiliares, inclusive Eldoria
├── cache/                      # Cache compartilhado de voz e ASR
├── desempenho/<slug>/          # Relatórios editoriais de retenção
├── logs/                       # Registros auxiliares
├── backups/                    # ZIPs locais dos episódios
└── historico/                  # Documentos editoriais anteriores arquivados
```

`episodios/`, `cache/`, `backups/`, `**/logs/`, locks, bytecode e mídia MP4/WAV/MP3 são ignorados pelo [Git](.gitignore). Versionar infraestrutura não protege as produções locais. `desempenho/` não possui exclusão geral no `.gitignore` atual; revise dados antes de versionar relatórios. Logs de etapas ficam dentro do episódio.

<a id="requisitos"></a>
## Pré-requisitos

| Requisito | Uso e versão |
|---|---|
| Windows PowerShell 5.1 ou PowerShell compatível | Wrappers; compatibilidade 5.1 prevista no protocolo |
| Python | Motor usa só a biblioteca padrão. Mínimo sustentado pelo código: 3.9 (`is_relative_to`, união de dicionários), por análise estática; os testes só rodaram em 3.11. Pacotes em `requirements/base.txt` (e `requirements/edge.txt` para o provedor Edge); nenhuma versão mínima de numpy, scipy, soundfile ou faster-whisper foi verificada |
| Node.js ≥20 | Requisito do `package.json` do Lemo inspecionado |
| FFmpeg e ffprobe | Mesma distribuição; ffprobe deve estar ao lado de ffmpeg |
| Chromium/headless shell | Navegador compatível com o Playwright da biblioteca |
| Lemo preparado | Guias, estilos/demos necessários, render, vinheta, branding e dependências Node |
| Pacotes Python | `doctor` procura `numpy`, `scipy`, `soundfile`, `PIL` (Pillow), `faster_whisper` e, para Edge, `edge_tts` |
| Dependências do estilo | Pacotes/recursos adicionais definidos no STYLE.md e adaptadores |
| Rede | TTS, pesquisa de fontes e eventual download inicial do modelo ASR |

O Lemo consultado declara `playwright-core` e `three` no Node; seus requisitos Python incluem também `soxr`, `fonttools` e dependências por camada. Não constituem lock de dependências do produtor. O Python configurado deve conter os pacotes usados pelas etapas.

<a id="instalacao"></a>
## Instalação e configuração

1. Obtenha este checkout e uma instalação existente do Lemo em diretórios separados. Prepare dependências em ambiente próprio; não instale ou atualize arquivos dentro do Lemo durante a produção.
2. Copie `config/ambiente.exemplo.json` para `config/ambiente.local.json` (ignorado pelo Git) e ajuste os caminhos. Instale os pacotes de forma explícita, no ambiente do Python configurado: `python -m pip install -r requirements/base.txt`. `doctor` e a produção nunca instalam nada.
3. `new` cria `episodios/` quando ela não existe.
4. Rode o diagnóstico e corrija os itens ausentes antes de produzir.

Modelo de configuração; substitua os caminhos ilustrativos:

```json
{
  "schema_version": 1,
  "lemo_root": "C:/Bibliotecas/lemo-opuscar",
  "python": "C:/Ambientes/ese/Scripts/python.exe",
  "node": "C:/Program Files/nodejs/node.exe",
  "ffmpeg": "C:/Ferramentas/ffmpeg/bin/ffmpeg.exe",
  "browser": "C:/Ferramentas/chromium/chrome.exe"
}
```

```powershell
# Na raiz, depois de criar o arquivo de configuração:
Copy-Item .\config\ambiente.exemplo.json .\config\ambiente.local.json   # depois, edite os caminhos
.\ese.ps1 doctor
.\ese.ps1 --help
.\ese.ps1 run --help
```

Precedência (tools/ambiente.py e tools/ambiente.ps1): `lemo_root` do JSON, depois `LEMO_OPUSCAR_HOME`; `python` do JSON, senão o interpretador atual/PATH; `node` e `ffmpeg` do JSON, senão PATH. Valor configurado e inexistente é erro objetivo, sem fallback para outro executável. O JSON só é obrigatório sem `LEMO_OPUSCAR_HOME`; se ambos existem e divergem, vale o JSON e o doctor avisa.

| Variável | Comportamento |
|---|---|
| `ELEVENLABS_API_KEY` | Segredo no ambiente do processo ou no ambiente do usuário Windows, lido pelo Registro. Não gravar no JSON, manifesto ou comandos versionados |
| `LEMO_OPUSCAR_HOME` | Alternativa a `lemo_root` quando o JSON não o define; o runner a exporta (valor resolvido) aos subprocessos, junto com `ESE_PIPELINE=1`. `ESE_HISTORICO=1` libera, por decisão consciente, a execução direta das ferramentas históricas |
| `PLAYWRIGHT_CHROME` | Definida pelo runner quando há `browser` configurado |
| `PLAYWRIGHT_BROWSERS_PATH` | `doctor` usa para localizar navegador quando não há caminho explícito |
| `YT_SKILLS_DIR` | Raiz opcional das skills editoriais |
| `PYTHONUTF8`, `PYTHONDONTWRITEBYTECODE` | Wrappers definem `1`; runner também define `PYTHONIOENCODING=utf-8` |

Configurar chave não autoriza gastos. O canal cria episódios com teto ElevenLabs `0`, permitindo apenas cache até autorização e ajuste documentado do lote.

<a id="pipeline"></a>
## Pipeline de produção

Pesquisa e direção precedem a execução: conferir pedido/acervo, registrar fontes/licenças, selecionar estilo, desenvolver três estruturas, estudar demo e preparar planos/código. `new` apenas inicializa o episódio.

```mermaid
flowchart TD
    D[direction] --> P[preflight]
    D --> V[voice]
    P --> V
    V --> VC[voice-check]
    VC --> T[timeline]
    T --> E[events]
    T --> S[subtitles]
    E --> A[audio]
    A --> AC[audio-check]
    AC --> AR[audio-review: humano]
    E --> R[readcheck]
    S --> R
    R --> PR[proof]
    PR --> VR[visual-review]
    AC --> RE[render]
    VR --> RE
    RE --> PU[publicacao]
    PU --> PC[publicacao-check]
    RE --> M[master]
    A --> M
    AR --> M
    M --> F[final-asr]
    F --> VA[validate]
    S --> VA
    R --> VA
    PC --> VA
    VA --> DE[deliver]
```

O template atual tem **20 etapas**, com quatro revisões: `direction`, `audio-review`, `visual-review`, `deliver`. O motor percorre dependências sequencialmente e para na primeira falha/revisão. O manifesto do episódio é a fonte da execução efetiva.

| Etapa | Resultado principal e pré-condição específica |
|---|---|
| `direction` | Revisão de tratamento, fatos, decisões e guias; exige estudo do demo |
| `preflight` | `validation/preflight.json`; ambiente, perfil, estilo, catálogo e tratamento |
| `voice` | Tomadas WAV, `audio/voice/dur.json`, `validation/voice-usage.json`; falas e provedor definidos |
| `voice-check` | `validation/takes-asr.json`, `audio/voice/words-pt.json`; ASR por tomada |
| `timeline` | `timeline.json`, `outro.json`, `audio/narracao-raw.wav`; adaptador autoral |
| `events` | `events.json`; página e recursos disponíveis |
| `audio` | `narracao.wav`, `musica.wav`, `efeitos.wav`, `ambiencia.wav`, `mix.wav` em `audio/`; adaptador autoral |
| `audio-check` | `validation/audio-checks.json`; integridade, duração, níveis e vinheta |
| `audio-review` | `validation/audio-review.md`; medições e audição pelo usuário |
| `subtitles` | `<slug>.srt`; cues válidos, sem sobreposição e com duração mínima de 1,8 s |
| `readcheck` | `validation/readcheck.json`; verificação oficial da página |
| `proof` | `style-proof.jpg`, `contact-sheet.jpg`, `comparacao.jpg`, `strips/*.jpg`, `validation/proof-index.json`; adaptador autoral |
| `visual-review` | `validation/visual-review.md`; inspeção real e cobertura das tiras |
| `render` | `video-silent.mp4`; medições de áudio e revisão visual válidas |
| `master` | `<slug>.mp4`, `audio/mix-final-aac.wav`, capítulos e loudnorm; áudio aprovado pelo usuário |
| `final-asr` | `validation/full-transcriptions.json`; narração e mix pós-AAC |
| `publicacao` | `thumbnail.jpg`, `youtube.md`, `validation/thumbnail-layout.json`; adaptador autoral após render |
| `publicacao-check` | `validation/thumbnail-checks.json`, `validation/youtube-checks.json` |
| `validate` | `validation/technical-checks.json`, `poster.jpg`, `VALIDATION.md`, checks extras e rastreabilidade |
| `deliver` | Revisão final e registro da entrega; créditos e reconstrução existentes |

`render` não depende de `audio-review` no código. O protocolo exige solicitar audição antes; se o usuário dispensar a espera, ela continua bloqueando master. `publicacao` prepara materiais sem upload. MP4 existente não comprova entrega.

<a id="comandos"></a>
## Referência completa de ese.ps1

Fontes: [tools/pipeline.py](tools/pipeline.py) e [tools/ese.ps1](tools/ese.ps1). São **13 comandos de primeiro nível**, com três operações em `momentos`. Todos os parsers aceitam `-h`/`--help`, sem efeito de produção.

### Convenções e opções globais

```powershell
.\ese.ps1 [--root DIRETORIO] COMANDO [ARGUMENTOS]
# Exemplo concreto de seleção explícita da raiz:
.\ese.ps1 --root . list
```

`--root` é opcional, precede o comando e usa por padrão a raiz deduzida da localização de `pipeline.py`. O wrapper continua lendo o Python do checkout que o contém. Não há `--Resume`, `--force`, `reject`, `reset`, `render` ou `deliver` como comandos de primeiro nível: etapas são alvos de `run` ou `approve`.

Nas sintaxes, `<...>` indica argumento obrigatório e `[...]` indica opcional; substitua marcadores antes de executar. Para episódios existentes, `Pipeline` aceita slug/caminho relativo sob `episodios/` ou absoluto contido nessa pasta. `new` exige identificador simples; `contexto` e `decidir` destinam-se ao slug. Use aspas para espaços e listas com `;`.

Sucesso usa código `0`; erros tratados pelo motor usam `1`. `doctor` retorna `1` quando faltam requisitos. `status` e `run --dry-run` retornam `0` mesmo com etapas inválidas: leia os resultados. `pending-human` não significa aprovação concluída.

### Diagnóstico e inventário

#### `doctor`

```powershell
.\ese.ps1 doctor
```

Sem parâmetros próprios. Requer JSON local legível. Consulta arquivos do Lemo, versões Python/Node/FFmpeg, ffprobe, módulos Python, navegador e `playwright-core`; imprime JSON com `checks` e `note`. Não instala, não gera arquivos de episódio, não abre navegador, não acessa TTS nem carrega modelos. Usa o provedor padrão do canal.

#### `list`

```powershell
.\ese.ps1 list
```

Sem parâmetros próprios. Percorre `episodios/` recursivamente e lista cada pasta com `episode.json`, sem entrar em episódios já encontrados (src/, validation/ etc. não contam), ignorando pastas ocultas e caminhos que saiam de `episodios/`. Imprime um JSON por linha com `episode`, `title`, `style`, `editorial_order`; `episode` é o caminho relativo a `episodios/` (`slug` no primeiro nível, `grupo/parte-1` em agrupamentos), aceito pelos demais comandos. Manifesto ilegível aparece com `erro`. Não verifica conclusão e não modifica arquivos.

### Criação e catálogo editorial

#### `new`

```powershell
.\ese.ps1 new <episode> [--perfil PERFIL] [--momentos MH-XXX]
.\ese.ps1 new exemplo-documentario --perfil documentario-vertical
.\ese.ps1 new exemplo-historico --momentos MH-027
```

| Argumento | Obrigatoriedade, padrão e efeito |
|---|---|
| `episode` | Obrigatório; apenas letras minúsculas sem acento, números e hífens (sem hífen no começo, no fim ou repetido; até 80 caracteres; nomes reservados do Windows recusados); cria sempre no primeiro nível; pasta de destino não pode existir |
| `--perfil` | Opcional; padrão `perfil_padrao` (`short-vertical`); também `documentario-vertical` e `horizontal` |
| `--momentos` | Opcional, sem vínculo por padrão; exige ID PENDENTE, sem manifesto e sem duplicata identificada |

Requer configuração, canal e template; `episodios/` é criada se faltar, só depois de toda a validação (erro não deixa nada criado). Cria

Com `--momentos`, copia título, aplica `hd-2d`/`short-vertical`, grava `serie`, registra diretrizes nas decisões e sincroniza catálogo. Recusa outro perfil nessa combinação. O exemplo MH-027 só é aplicável se a pauta continuar disponível; confira antes. Nenhuma mídia é produzida.

#### `momentos`

```powershell
.\ese.ps1 momentos [status|check|sync] [--importar-historico]
.\ese.ps1 momentos
.\ese.ps1 momentos check
.\ese.ps1 momentos sync
.\ese.ps1 momentos sync --importar-historico
```

| Operação/opção | Pré-condição, resultado e escrita |
|---|---|
| `status` (padrão) | Lê e valida estrutura da tabela; imprime contagens, próximo PENDENTE e IDs em produção. Não escreve |
| `check` | Confere também vínculos e evidências de produzidos/publicados; imprime `check: ok` ou falha. Não escreve nem executa produção |
| `sync` | Confere manifestos, checkpoints, relatórios e hashes; atualiza vínculos/status/evidência no catálogo sob lock na raiz. Não modifica episódios nem aprova mídia |
| `--importar-historico` | Booleano, falso por padrão, só com sync; aceita evidência histórica conferida sem renovar pipeline atual |

Vínculo sem entrega comprovada implica EM PRODUÇÃO; evidência válida implica PRODUZIDO ou PUBLICADO se houver URL explícita. `sync` não descobre URLs. Evidências já registradas são preservadas pelos hashes da mídia/relatórios, sem reabrir entregas automaticamente por mudança posterior de motor. Consulte [MOMENTOS-HISTORICOS.md](MOMENTOS-HISTORICOS.md).

### Contexto e decisões

#### `contexto`

```powershell
.\ese.ps1 contexto [episode]
.\ese.ps1 contexto apollo-13-preso-no-espaco
```

`episode` opcional. Sem ele, seleciona entre episódios com `DECISOES.md` o de alteração mais recente em decisões, pendências ou estado; isso não define ordem editorial. Imprime decisões, pendências, até 12 etapas não concluídas e espera humana. Pode abreviar registros longos; leia documentos integrais. Não modifica estado.

#### `decidir`

```powershell
.\ese.ps1 decidir <episode> <texto> [--tipo TIPO]
.\ese.ps1 decidir exemplo-documentario "Manter o recorte factual aprovado." --tipo decisao
.\ese.ps1 decidir exemplo-documentario "Aguardar audição no celular e no fone." --tipo pendencia
```

Episódio/texto obrigatórios; texto com ao menos oito caracteres após retirar espaços externos. Tipo padrão `decisao`; aceita `decisao`, `restricao`, `pedido`, `pendencia`, `avaliacao`. Exige pasta do episódio existente.

Acrescenta registro com ID/data UTC sem apagar histórico. Os três primeiros tipos vão a `DECISOES.md` (`D001` etc.) e podem invalidar direção por serem insumos. Os dois últimos vão a `PENDENCIAS.md` (`P001` etc.) e não invalidam etapas por si. Cria documento ausente e imprime ID/destino. Não executa etapa nem reescreve checkpoint diretamente.

### Estado e execução

#### `status`

```powershell
.\ese.ps1 status <episode> [--json]
.\ese.ps1 status apollo-13-preso-no-espaco
.\ese.ps1 status apollo-13-preso-no-espaco --json
```

Exige manifesto/configuração válidos. `--json` booleano, falso por padrão. Confere dependências, fingerprints e hashes; imprime resumo ou lista JSON com `id`, `status`, `reason`. Não gera artefatos nem escreve estado.

#### `run`

```powershell
.\ese.ps1 run <episode> <stage> [--dry-run] [--json]
.\ese.ps1 run exemplo-documentario render --dry-run --json
.\ese.ps1 run exemplo-documentario audio-check
```

Episódio/etapa obrigatórios; etapa deve existir no manifesto. Flags booleanas, falsas por padrão. `--dry-run` inspeciona alvo/dependências sem lock, logs ou escrita; com `--json` imprime a lista de etapas (como `status --json`). Na execução, `--json` imprime um único objeto `{episode, stage, ok, steps[{id, status: passed|cached|failed, elapsed_seconds, log}], failed_step, log, error, momentos}` na saída padrão, sem as linhas CACHE/RUN/PASS; o texto do erro vai também para stderr. Falhas anteriores à execução (episódio inexistente, bloqueio) usam o mesmo formato. Códigos de saída: 0 sucesso; 1 falha de etapa, de validação ou de catálogo; 2 uso incorreto da CLI.

Na execução, exige dependências/insumos válidos, trava episódio e retoma automaticamente. Resultados íntegros geram `CACHE`; etapas executadas geram `RUN`/`PASS`. Atualiza checkpoint/histórico, cria log por etapa e outputs declarados. Pode consumir rede/créditos ao alcançar voz não cacheada autorizada. Revisões são aprovadas separadamente.

Timeout padrão por etapa: 3.600 s; template usa 7.200 s para render, com três workers na ferramenta externa. Não há opções CLI de timeout/workers: pertencem ao manifesto. Falhas não são repetidas automaticamente.

### Evidências e inspeção

#### `estudo-demo`

```powershell
.\ese.ps1 estudo-demo <episode>
.\ese.ps1 estudo-demo exemplo-documentario
```

Sem opções próprias. Exige estilo definido/referências acessíveis; pelo protocolo, vem após três estruturas escritas. Sob lock, grava `validation/estudo-demo.json` com referências, hashes e métricas disponíveis; compara ocupação da fala se houver timeline local. Não declara inspeção/audição, não aprova direção nem cria checkpoint de etapa homônima.

#### `rastreio`

```powershell
.\ese.ps1 rastreio <episode>
.\ese.ps1 rastreio exemplo-documentario
```

Sem opções próprias. Exige manifesto/fontes. Sob lock, analisa estaticamente os scripts do episódio (tools/rastreio.py) e compara com inputs/outputs. **Erros (comprovados, código 1):** caminho literal de arquivo existente em strings reais do código (comentários e docstrings são ignorados; JS tem os comentários removidos) e importação local resolvida (`import`/`from` de Python, `import`/`require` relativos de JS). **Avisos (heurísticos, não bloqueiam):** caminhos montados por f-string, `format`, `%` ou concatenação que correspondem a arquivos existentes não declarados, e `params[...]`/`manifest[...]` lidos por script de etapa com `cache` e ausentes de `cache.params`/`cache.manifest`. Grava `validation/rastreabilidade.json` (`sem_declaracao`, `avisos`, `limites`). Não cobre caminhos totalmente calculados, pacotes, parâmetros lidos por módulos importados; a declaração em episode.json segue como fonte de verdade.

#### `folha`

```powershell
.\ese.ps1 folha <episode> [--video ARQUIVO] [--tempos "SEG;SEG"] [--a-cada SEGUNDOS] [--imagens "GLOB;GLOB"] [--nome NOME] [--largura PIXELS] [--colunas N]
.\ese.ps1 folha exemplo-documentario --video video-silent.mp4 --a-cada 6
.\ese.ps1 folha exemplo-documentario --video video-silent.mp4 --tempos "3;3.2;3.4" --nome gesto
.\ese.ps1 folha exemplo-documentario --imagens "strips/*.jpg" --nome tiras --largura 270 --colunas 4
```

| Opção | Padrão e comportamento |
|---|---|
| `--video` | Ausente; vídeo relativo ao episódio, exige tempos/intervalo |
| `--tempos` | Ausente; floats em segundos separados por `;`, não `m:ss` |
| `--a-cada` | Ausente; intervalo float positivo; se informado e não zero, substitui tempos |
| `--imagens` | Ausente; globs relativos ao episódio separados por `;`; lista de padrões prevalece sobre vídeo |
| `--nome` | `folha`, base do nome de saída |
| `--largura` | `270`, inteiro positivo, largura por quadro |
| `--colunas` | Automático: até quatro para quadros verticais ou três para horizontais; fornecer inteiro positivo |

Requer manifesto/mídias; vídeo exige FFmpeg/ffprobe. Pelo menos um modo é obrigatório. Grava JPEGs em `validation/folhas/`, até 12 quadros por imagem, e atualiza `indice.json`; várias folhas usam `-1`, `-2` etc. Não aprova revisão. Hashes das fontes de imagens permitem cobertura por folha; folhas de vídeo não certificam reprodução contínua do MP4.

### Aprovação e preservação

#### `approve`

```powershell
.\ese.ps1 approve <episode> <stage> --note TEXTO [--inspected "GLOB;GLOB"] [--read "GUIA;GUIA"] [--human]
.\ese.ps1 approve exemplo-documentario direction --note "Tratamento, fontes e planos conferidos com os guias lidos." --read "DIRECTOR.md;TECHNIQUE.md;STYLE.md;DEMO.md"
.\ese.ps1 approve exemplo-documentario visual-review --note "Provas inspecionadas; cobertura registrada no relatório." --read "DIRECTOR.md;TECHNIQUE.md"
# Apenas se esses arquivos tiverem sido realmente abertos:
.\ese.ps1 approve exemplo-documentario visual-review --note "Provas abertas e inspecionadas; demais tiras classificadas no relatório." --inspected "style-proof.jpg;contact-sheet.jpg;comparacao.jpg" --read "DIRECTOR.md;TECHNIQUE.md"
```

| Argumento/opção | Exigência e padrão |
|---|---|
| `episode`, `stage` | Obrigatórios; etapa deve ser `kind: review` |
| `--note` | Obrigatória; nota concreta de ao menos 12 caracteres após retirar espaços externos |
| `--inspected` | Vazio por padrão; globs de arquivos realmente abertos, separados por `;`; sem opção, extrai evidências do relatório quando exigido |
| `--read` | Vazio por padrão; guias efetivamente lidos, separados por `;`; exigências em `review.read` |
| `--human` | Booleano falso por padrão; reservado ao usuário para aprovação perceptual |

Exige dependências passed, arquivos declarados e relatório/evidências compatíveis com `review`. Confere mínimos, cobertura, seções e checks definidos no manifesto. Sob lock, grava hashes, nota, autor/data no checkpoint e histórico. Revisão humana sem flag registra `agent-reviewed`, exposto como pending-human. A flag não substitui inspeção/audição real.

Em deliver, PENDENTE ou `Reprodução contínua: não` mantém `review-pending`/pending-review; nem `--human` contorna isso. `run`/`approve`, ao terminarem normalmente em episódio vinculado, também sincronizam o catálogo da série.

#### `backup`

```powershell
.\ese.ps1 backup <episode>
.\ese.ps1 backup apollo-13-preso-no-espaco
```

Sem opções próprias; requer manifesto/configuração legíveis. Sob lock, cria `backups/<slug>-<data-hora>-<id>.zip`, com caminhos relativos ao episódio, exceto `.production.lock`. Inclui fontes, estado, relatórios, logs e mídia; recusa arquivos resolvidos fora do episódio. Não altera aprovações, não inclui biblioteca/modelos/ambiente. Não existe comando de restauração: extraia em destino separado e confira antes de substituir produção.

<a id="fluxos"></a>
## Gerenciamento e fluxos completos

### Produção nova até a entrega

Slug ilustrativo. Execute blocos somente após cumprir pré-condições; comentários representam trabalho autoral e inspeção real, não automação do CLI.

```powershell
.\ese.ps1 doctor
.\ese.ps1 list
.\ese.ps1 momentos status
# Conferir duplicatas e receber pedido de produção antes de criar.
.\ese.ps1 new exemplo-documentario --perfil documentario-vertical
.\ese.ps1 decidir exemplo-documentario "Produzir documentário vertical com o recorte aprovado." --tipo pedido
# Pesquisar fontes/licenças; escolher estilo e preencher manifesto/falas/adaptadores.
# Escrever TREATMENT com três estruturas antes de estudar DEMO.md.
# Registrar observações reais e completar planos.
.\ese.ps1 estudo-demo exemplo-documentario
.\ese.ps1 approve exemplo-documentario direction --note "Fontes, tratamento e planos conferidos; direção pronta para execução." --read "DIRECTOR.md;TECHNIQUE.md;STYLE.md;DEMO.md"
.\ese.ps1 run exemplo-documentario preflight
$pythonEse = (Get-Content -Raw .\config\ambiente.local.json | ConvertFrom-Json).python
& $pythonEse -B .\tools\voz_lote.py --root . --episode .\episodios\exemplo-documentario --plan
# Obter autorização do lote e só então configurar params.voice_max_new_characters no manifesto.
# Se pedido, apresentar storyboard e aguardar aprovação antes de voz/animação/render.
.\ese.ps1 run exemplo-documentario audio-check
.\ese.ps1 run exemplo-documentario proof
.\ese.ps1 rastreio exemplo-documentario
.\ese.ps1 folha exemplo-documentario --imagens "strips/*.jpg" --nome tiras
# Inspecionar provas e preencher visual-review.md e audio-review.md.
.\ese.ps1 approve exemplo-documentario visual-review --note "Provas inspecionadas e cobertura das tiras registrada no relatório." --read "DIRECTOR.md;TECHNIQUE.md"
```

O comando seguinte é executado **pelo usuário**, após ouvir a mix em celular/fone e registrar evidências no relatório:

```powershell
.\ese.ps1 approve exemplo-documentario audio-review --human --note "Ouvi no celular e no fone; voz, pausas e mix aprovadas."
```

```powershell
.\ese.ps1 run exemplo-documentario render
.\ese.ps1 run exemplo-documentario publicacao-check
.\ese.ps1 run exemplo-documentario master
.\ese.ps1 run exemplo-documentario validate
# Reproduzir MP4 continuamente; conferir transições e materiais de publicação.
# Preencher final-review.md, VALIDATION.md, REBUILD.md e CREDITS.
.\ese.ps1 approve exemplo-documentario deliver --note "MP4 reproduzido continuamente e materiais finais conferidos no relatório."
.\ese.ps1 status exemplo-documentario
.\ese.ps1 backup exemplo-documentario
```

`run validate` inclui final-asr e dependências; não aprova deliver. Produção só conclui com revisão final válida. Publicação é ação manual externa.

### Retomada e correção

```powershell
.\ese.ps1 contexto apollo-13-preso-no-espaco
.\ese.ps1 status apollo-13-preso-no-espaco
Get-Content .\episodios\apollo-13-preso-no-espaco\TREATMENT.md
Get-Content .\episodios\apollo-13-preso-no-espaco\DECISOES.md
if (Test-Path .\episodios\apollo-13-preso-no-espaco\PENDENCIAS.md) {
    Get-Content .\episodios\apollo-13-preso-no-espaco\PENDENCIAS.md
}
.\ese.ps1 run apollo-13-preso-no-espaco validate --dry-run --json
# Depois de diagnosticar/corrigir e renovar revisões afetadas:
.\ese.ps1 run apollo-13-preso-no-espaco validate
```

Registre mudanças com decidir e renove direção quando seus insumos mudarem. Não registre decisões fictícias para forçar execução. O motor reutiliza resultados válidos sem flag adicional.

### Rejeição e pendências

Não há `reject` nem estado persistido de rejeição. Use `decidir --tipo avaliacao` para registrar avaliação em PENDENCIAS.md; mudanças acordadas no filme usam decisao/restricao/pedido, correção de insumos e renovação das etapas afetadas. Avaliação isolada não revoga aprovação vigente. Não use approve para representar rejeição nem edite checkpoints para fabricar validade.

```powershell
# Exemplo de avaliação negativa; não revoga automaticamente aprovações:
.\ese.ps1 decidir exemplo-documentario "Transição recusada na revisão; aguardar definição da correção." --tipo avaliacao
```

<a id="direcao"></a>
## Direção artística

O catálogo local lista estilos existentes do Lemo; recomendações editoriais não restringem disponibilidade. Momentos Históricos usa hd-2d por padrão. Fora da série, seleção automática apresenta três alternativas conforme protocolo. O CLI não possui `--style`: preencha o manifesto após a escolha.

Tratamento registra três estruturas, escolha, estudo temporal do demo, planos, adaptação ao formato e direção sonora. FPS vem do estilo e exige citação em `params.fps_evidence`; não confundir FPS de sprites com saída. Consulte títulos e critérios completos em [PRODUCAO.md](PRODUCAO.md).

Storyboard solicitado é uma parada do usuário, sem comando/etapa própria; sua aprovação antecede voz/animação/render. Protótipo não integra o fluxo novo: prototype-check permanece apenas para manifestos históricos.

| Perfil | Resolução | Intervalo total | Duração preferida |
|---|---|---|---|
| short-vertical | 1080 × 1920 | 90–180 s | 95 s |
| documentario-vertical | 1080 × 1920 | 240–300 s | 285 s |
| horizontal | 1920 × 1080 | 90–360 s | 240 s |

Valores do canal incluem vinheta. Episódios novos copiam ElevenLabs, speed 1,15, teto zero, alvo -16 LUFS e vinheta de 3 s. Exceções exigem declaração estruturada e decisão existente, sem flag de contorno.

<a id="qualidade"></a>
## Validações e controle de qualidade

| Camada | Verificação | Limite |
|---|---|---|
| Motor | Schema, IDs, DAG, escopos, insumos/saídas e hashes | Não comprova ciência, originalidade ou inspeção |
| Preflight | Ambiente, perfil, catálogo, FPS e tratamento | Não testa rede TTS, render ou modelo ASR |
| ASR por tomada | Similaridade ≥0,92, dígitos e critical_terms; campo asr pode definir texto esperado | Não comprova qualidade percebida |
| Áudio | Cinco WAVs, finitude, clipping, RMS, loudness, duração e vinheta | Audição humana obrigatória |
| Readcheck/proof | Página, legibilidade e provas de atuação/câmera/transição | Gerar evidência não equivale a inspecioná-la |
| Publicação | Arquivos, dimensões, geometria declarada, textos, limites e fontes | Logo real/composição exigem inspeção |
| ASR final | Similaridade roteiro ≥0,85 e entre voz/mix ≥0,95 | Revisão de termos científicos continua necessária |
| Validate | Validadores oficiais, reavaliação por perfil e checks autorais com hash do MP4 atual | Aprovação técnica não conclui revisão perceptual |

Validadores oficiais mantêm pressupostos históricos de FPS/duração/cenas. regras.py reavalia somente checks previstos por perfil/FPS; as demais falhas permanecem. Relatórios originais são preservados.

Revisões usam `## Evidências inspecionadas` e `## Não inspecionado`. Template exige mínimos de dois arquivos na sonora, um na visual e três na entrega; visual exige cobertura de strips/*.jpg. Folhas de imagens cobrem apenas fontes com hashes atuais. Cite somente arquivos abertos; caminhos relativos ou nomes únicos são resolvidos pelo motor.

Contrato atual de validation/final-review.md:

```markdown
## Estado da revisão final
PENDENTE
Reprodução contínua: não
```

Só usar CONCLUÍDA e reprodução sim após verificação real conforme protocolo. Quadros espaçados não comprovam continuidade. O agente nunca usa --human.

### Cache, validade e bloqueios

| Status exibido | Interpretação |
|---|---|
| passed | Resultado registrado com hashes atuais compatíveis |
| missing | Insumo ausente/ilegível ou expansão inválida |
| blocked | Dependência sem validade |
| stale | Sem resultado atual, conteúdo alterado ou execução anterior falha/interrompida |
| pending-human | Inspeção do agente registrada; falta humano |
| pending-review | Arquivo pronto; revisão final/reprodução pendente |

Checkpoint armazena running/failed em execução e agent-reviewed/review-pending nas pendências; status interpreta validade atual.

`deps` bloqueia execução/reutilização transitivamente. `cache.deps` define quais dependências alteram a identidade do conteúdo; não libera dependências inválidas. Template separa aprovação/conteúdo no render/master para reutilizar mídia após renovação sem mudança dos arquivos. O motor inclui pipeline.py/cache.py na identidade; parâmetros, ambiente e metadados seguem escopos declarados. Manifestos sem cache mantêm identidade abrangente antiga.

<a id="skills"></a>
## Skills e integrações editoriais

As 11 skills yt-* complementam trabalho editorial, sem etapas/aprovações adicionais. CLAUDE.md importa AGENTS.md/YOUTUBE.md. Hooks em [.claude/settings.json](.claude/settings.json) executam contexto.py na compactação/início/retomada; outros agentes recuperam contexto explicitamente.

| Skills | Responsabilidade |
|---|---|
| yt-viral, yt-plan | Priorização com evidências e calendário aprovado |
| yt-script | Alternativas de gancho/roteiro antes da voz |
| yt-package, yt-seo | Título/thumbnail e textos de publicação |
| yt-retention, yt-audit | Dados reais após publicação |
| yt-comment | Rascunhos de respostas no tom do canal |
| yt-shorts, yt-chapters | Cortes/capítulos sob pedido e conforme formato |
| yt-edit | Não se aplica à edição habitual gerada; participa do smoke check técnico |

Localização tenta YT_SKILLS_DIR, ~/.agents/skills e ~/.claude/skills, aceitando raiz com yt-viral/SKILL.md. Perfil oficial em [config/voice.md](config/voice.md), cópia ~/.claude/youtube/voice.md. Voz editorial é distinta da síntese TTS.

### Referência de yt.ps1

**Sete comandos**, sem --root; todos aceitam -h/--help. Wrapper usa Python configurado com fallback ao PATH. Não aprovam nem alteram a pipeline dos episódios.

| Sintaxe completa | Parâmetros, pré-condições, resultado e efeitos |
|---|---|
| `check` | Sem opções. Confere 11 skills, seis ferramentas com dados temporários sintéticos, perfil e catálogo. Retorna 1 se houver problemas; não altera episódios |
| `voz [--sync]` | Flag falsa por padrão. Sem ela compara perfil/cópia; com ela cria/sobrescreve cópia no perfil do usuário. Não sintetiza |
| `fila [--audiencia ARQUIVO] [--json] [--status LISTA]` | Audiência ausente, JSON falso, status padrão PENDENTE,A CONFIRMAR. Lê catálogo/acervo; coleta JSON permite múltiplos sobre mediana pelo swipe.py. Sem dados preserva ordem; não altera catálogo |
| `titulo [title] [--slug SLUG]` | Exige texto ou slug; texto direto prevalece se ambos presentes. Lint local de comprimento/início/final/caixa alta. Retorna 1 nas violações; não altera título |
| `gancho SLUG` | Slug obrigatório, episódio existente; mostra falas iniciadas antes de 15 s, sem nota. Usa timeline e marca estimate; sem timeline estima por 2,3 palavras/s de lines.json. Não grava |
| `retencao SLUG CSV [--visualizacoes N] [--data AAAA-MM-DD] [--eixo auto\|porcentagem\|segundos\|fracao] [--sobrescrever]` | Slug (identificador, aninhado vale) e CSV obrigatórios; timeline com duração; ≥8 pontos e cobertura ≥50%. `--data` AAAA-MM-DD não futura (padrão: data local do computador, registrada no relatório). Eixo ambíguo exige `--eixo`. Recusa relatório existente da mesma data sem `--sobrescrever`. Códigos: 0 gravado; 1 dados insuficientes/inválidos ou relatório existente; 2 uso |
| `auditoria` | Sem opções. Lê catálogo/relatórios, mostra inventário e limitações. Não acessa plataformas nem inspeciona thumbnails automaticamente |

```powershell
.\yt.ps1 check
.\yt.ps1 voz
.\yt.ps1 voz --sync
.\yt.ps1 fila --json --status "PENDENTE,A CONFIRMAR"
.\yt.ps1 fila --audiencia .\coleta.json
.\yt.ps1 titulo "E se você ficasse preso no espaço a caminho da Lua?"
.\yt.ps1 titulo --slug apollo-13-preso-no-espaco
.\yt.ps1 gancho apollo-13-preso-no-espaco
.\yt.ps1 retencao sobreviventes-dos-andes .\export-studio.csv --visualizacoes 1200 --data 2026-12-11
.\yt.ps1 auditoria
```

Coleta/export são arquivos fornecidos, não criados pelos exemplos. Coleta aceita lista ou objeto videos/entries com canal, título, views e URL; canais com <4 vídeos são excluídos da comparação. Retenção aceita delimitadores/decimais usuais, percentuais/tempos; detecção de eixo é heurística e exige conferência em vídeos curtos. Arquivos de relatório da mesma data são sobrescritos.

Regras locais prevalecem sobre heurísticas em inglês: gancho português sem nota, título aprovado sem troca automática e thumbnail com título integral. check ainda executa hookscore.py sintético como teste técnico, sem avaliação editorial do episódio. Consulte [YOUTUBE.md](YOUTUBE.md).

<a id="auxiliares"></a>
## Ferramentas auxiliares

Prefira run para etapas rastreadas. Chamadas diretas podem sobrescrever artefatos sem registrar etapa no checkpoint. Use Python/Node configurados; ROOT, EP e WORK abaixo são argumentos a substituir.

### Catálogo, contexto e voz

```powershell
$pythonEse = (Get-Content -Raw .\config\ambiente.local.json | ConvertFrom-Json).python
& $pythonEse -B .\tools\catalogo.py --check
& $pythonEse -B .\tools\catalogo.py
& $pythonEse -B .\tools\contexto.py apollo-13-preso-no-espaco
& $pythonEse -B .\tools\voz.py --root . --episode .\episodios\apollo-13-preso-no-espaco --plan
```

| Interface completa | Contrato |
|---|---|
| `catalogo.py [--check]` | Sem flag regenera config/catalogo-estilos.json; `--check` é somente leitura e compara slugs, nomes, categorias, demos, recomendações e totais com o que o Lemo gera hoje (falha com código 1 e lista diferenças). |
| `contexto.py [slug]` | Sem slug mesma seleção automática do comando contexto; imprime sem escrita, também usado por hooks |
| `voz.py --root ROOT --episode EP [--plan]` | Root/caminho do episódio obrigatórios. Flag falsa por padrão; ElevenLabs planeja sem rede/escrita; sem flag gera/reutiliza tomadas e relatórios. Edge rejeita planejamento ElevenLabs |
| `voz_lote.py --root ROOT --episode EP [--plan]` | Mesmo contrato de voz.py, usado pela etapa voice do template. Lê o teto de `params.voice_max_new_characters` (ausente = 0), que não participa da identidade da etapa; recusa teto diferente de zero em `params.elevenlabs` |
| `voz_externa.py --root ROOT --episode EP [--ingest PASTA]` | Root/episódio obrigatórios, ingest ausente. Exige episódio sob episodios/. Ingest copia originais sem sobrescrever conteúdo diferente; sem ele valida/converte tomadas com voice_source.kind external |

```powershell
# Somente para episódio preparado para importar arquivos próprios:
& $pythonEse -B .\tools\voz_externa.py --root . --episode .\episodios\exemplo-documentario --ingest C:\Materiais\narracao
& $pythonEse -B .\tools\voz_externa.py --root . --episode .\episodios\exemplo-documentario
```

Importação usa pasta padrão audio/voice-source, um arquivo por ID (.mp3/.wav/.flac/.m4a/.ogg). Ajustes voice_source padrão: onset_db=-55, pre_s=0.03, post_s=0.10, fade_s=0.005, min_s=0.8, max_s=30. Saída PCM 24 bits mono na taxa original, dur.json e validation/voice-import.json. É diferente do WAV TTS PCM 16 bits/24 kHz; não existe voice_provider external: adapte etapa/insumos do manifesto.

### Despacho técnico e validadores

```powershell
& $pythonEse -B .\tools\tecnico.py --help
```

Sintaxe: `tecnico.py ACTION --root ROOT --episode EP`; parâmetros obrigatórios sem defaults de CLI. Ações: preflight, audio-check, voice-check, subtitles, readcheck, master, final-asr, validate, publicacao-check, estudo-demo, rastreio. Pré-condições/outputs são os da tabela da pipeline. Ação legada prototype-check só é aceita como primeiro argumento e não aparece no help normal; usa contrato antigo e gera validation/prototype-checks.json e quadros/folha em prototype/. Não usar em episódios novos.

`check_youtube.py EP` só recebe diretório do episódio, verifica youtube.md e grava validation/youtube-checks.json. O check atual de capa é a função `check_thumbnail.check_episode(episode, root, lib)`, chamada por publicacao-check. A CLI direta tem os subcomandos `atual` e `legado`, descritos na tabela abaixo.

### Utilitários especializados e históricos

Interfaces existentes, sem scaffold genérico. Pré-condição comum: manifesto/recursos compatíveis. Executá-las diretamente não aprova revisões ou registra etapas. Argumentos posicionais são obrigatórios, sem defaults ou parser de ajuda; não executar para inspeção documental. Estas ferramentas (native_*, prepare_part*, thumbnail_stage, publish_thumbnail) são históricas/especializadas e protegidas: chamadas pelo runner (`ESE_PIPELINE=1`) seguem funcionando nos manifestos que as declaram; execução direta exige `ESE_HISTORICO=1` (prepare_part* só assim) e, sem isso, encerra com código 2 sem escrever nada.

| Script e argumentos completos (sob tools/) | Finalidade e artefatos/efeitos |
|---|---|
| `native_preflight.py ROOT EP` | Perfil pixel-rpg-shorts, decisão com hash/parâmetros próprios; grava preflight e cópia oficial |
| `native_timeline.py EP` | story.json, falas/tomadas → timeline, vinheta e narração histórica |
| `native_proof.py ROOT EP` | Página/story/timeline compatíveis → provas, tiras e índice |
| `native_validate.py ROOT EP` | Validadores oficiais/complementares do perfil histórico → relatórios técnicos |
| `native_extra.py ROOT EP`, `native_extra_v2.py ROOT EP` | Checks do renderer nativo → checks extras, poster, log de decodificação e folha final |
| `node native_page.mjs EP`, `node native_page_v2.mjs EP` | Exigem LEMO_OPUSCAR_HOME/página nativa → validation/page-checks.json |
| `stage_licenses.py ROOT EP` | Copia LICENSE Lemo e OFL Barlow para sources/ do episódio existente |
| `export_short.py EP` | Copia master para slug-shorts.mp4, confere hash, grava validation/export.json. Não adapta formato nem recodifica |
| `thumbnail_stage.py WORK` | Exige source_episode, amostras e adaptador de arte; extrai quadros, renderiza capa/provas e executa validador do trabalho |
| `node static_thumbnail_render.cjs WORK` | Exige thumbnail.html, adaptador, manifesto/navegador; gera capa e metadados em validation/thumbnail/ |
| `check_thumbnail.py atual EP [--root R]` / `legado WORK` | `atual`: contrato da etapa publicacao-check (`check_episode`), grava validation/thumbnail-checks.json. `legado`: capa antiga/recortes/preservação via baseline → validation/thumbnail/checks.json; a forma sem subcomando (`check_thumbnail.py WORK`) continua aceita como `legado`, com aviso. `main` segue importável pelos validate_extra.py antigos. Saída 0/1; 2 uso |
| `publish_thumbnail.py WORK` | Somente capa antiga solicitada/conferida; copia capa/registros ao source_episode com backups. Pode alterar manifesto, relatório final, créditos, reconstrução e wrapper de validação |
| `prepare_part2.py`, `prepare_part2_qa.py`, `prepare_part3.py` | Sem argumentos; caminhos fixos de mmorpg-pixel-trilogia. Escrevem roteiros/manifestos/adaptadores; não são reconstrução genérica |

Exemplos de chamada, somente para episódios preparados para esses contratos:

```powershell
$ambienteEse = Get-Content -Raw .\config\ambiente.local.json | ConvertFrom-Json
$episodioEse = (Resolve-Path .\episodios\exemplo-documentario).Path
& $ambienteEse.python -B .\tools\stage_licenses.py . $episodioEse
& $ambienteEse.python -B .\tools\export_short.py $episodioEse
# Antes de executar verificações de página, configurar LEMO_OPUSCAR_HOME:
$env:LEMO_OPUSCAR_HOME = $ambienteEse.lemo_root
& $ambienteEse.node .\tools\native_page_v2.mjs $episodioEse
```

chip_audio.py fornece funções para importação, sem CLI. cache.py, regras.py, preflight.py, audio_check.py e folha.py também atuam como módulos pelas interfaces já descritas.

<a id="artefatos"></a>
## Artefatos e manifesto

| Local relativo ao episódio | Responsabilidade |
|---|---|
| episode.json | Schema 1; título, estilo, perfil, ordem, referências, exceções, parâmetros e etapas |
| production-state.json | Checkpoints atômicos: status, fingerprints, hashes, horários, erros e evidências |
| DECISOES.md / PENDENCIAS.md | Histórico por acréscimo de decisões e acompanhamento |
| TREATMENT.md / FACTS.md | Direção, pesquisa, fontes e limites |
| lines.json | Falas id/text/say?/voice?; campos ASR e ajustes por fala |
| index.html / src/ / tools/ | Página, composição e adaptadores autorais |
| timeline.json / outro.json / events.json | Tempos reais, vinheta e eventos sincronizados |
| audio/voice/ / audio/*.wav | Tomadas, durações, alinhamento, stems, mix e extração AAC |
| stills/ / strips/ / provas JPEG | Evidências de estilo, planos e movimento |
| validation/ / validation/folhas/ | Checks, índices, hashes e relatórios |
| logs/etapa-id.log / logs/history.jsonl | Saída completa dos subprocessos e histórico/cache |
| video-silent.mp4 / slug.mp4 / slug.srt / chapters.ffmeta | Intermediário, master, legendas e capítulos |
| poster.jpg / thumbnail.jpg / youtube.md | Poster extraído, capa composta e campos YouTube/TikTok |
| CREDITS / REBUILD.md / VALIDATION.md / sources/ | Licenças, reconstrução, resultados e fontes |

Etapas declaram id, deps, inputs, outputs, kind (padrão command), command quando executáveis e, opcionalmente, timeout_seconds/cache/review. Cache aceita listas params/env/manifest/deps. Outputs ficam no episódio; estado/logs não podem ser insumos ou saídas de produção.

Placeholders vêm de campos escalares do manifesto, params e ambiente; motor fornece também `{root}`, `{episode}`, `{lib}`, `{slug}`. Comandos são listas de argumentos, sem shell, com diretório corrente no episódio. Diretórios/globs entram por conteúdo; recursos dinâmicos exigem declaração explícita. Contratos e exemplos de escopos em [PRODUCAO.md](PRODUCAO.md).

Cache ElevenLabs guarda identidade remota/MP3; ASR usa áudio/opções/versões/checksum. Apagar cache não apaga entregas, mas pode exigir nova síntese/download. Nunca guardar segredos no manifesto/cache.

<a id="falhas"></a>
## Recuperação de falhas e troubleshooting

Runner para no primeiro erro, salva failed/log completo e mostra últimas 12 linhas/2.400 caracteres. Em timeout/interrupção encerra somente o grupo que iniciou. Lock do sistema é liberado ao terminar processo; arquivo .production.lock permanece e não deve ser removido como rotina.

| Sintoma | Causa provável e ação |
|---|---|
| Wrapper falha antes do comando | JSON local ausente/inválido; conferir caminhos/sintaxe. Mesmo help pelo wrapper lê configuração |
| Fallback Python funciona, etapas falham | PATH funcionou, mas configuração aponta para Python inexistente; corrigir caminho local |
| missing / arquivo ausente | Falta input, output ou script autoral; conferir manifesto e geração responsável. new não implementa filme |
| blocked | Dependência inválida; consultar status, corrigir primeira causa e renovar revisões afetadas |
| stale após edição | Hash/fingerprint mudou; conferir insumos/escopos, sem editar checkpoint |
| Episódio bloqueado | Processo concorrente mantém lock; aguardar/diagnosticar processo iniciado. Não apagar lock ou matar outras produções |
| Etapa desconhecida/ciclo | ID/deps inválidos; conferir manifesto. Template não atualiza episódios antigos |
| FPS/catálogo reprovado | Citação ausente, FPS de sprite confundido ou índice divergente; ler estilo e conferir catálogo antes de regenerar |
| Teto ElevenLabs bloqueia | Zero permite só cache; planejar, obter autorização e ajustar `params.voice_max_new_characters` (episódios antigos: `params.elevenlabs.max_new_characters`) |
| pending.json / timeout HTTP | Consumo remoto não confirmado; conferir histórico/cobrança antes de liberar nova requisição |
| MP3 existe e conversão falha | Diagnosticar FFmpeg; preservar MP3/cache para converter sem nova cobrança |
| ASR diverge em número/nome | Conferir fonte/transcrição, say/asr/critical_terms; não modificar ciência para satisfazer ASR |
| Modelo ausente offline | Disponibilizar modelo local, declarar inputs e params.asr_model; doctor não baixa/testa modelo |
| pending-human | Usuário ouve/aprova; agente registra medições e aguarda |
| pending-review com MP4 pronto | Relatório/reprodução contínua pendente; inspecionar e renovar approve deliver |
| Evidência/cobertura incompleta | Corrigir nomes, registrar abertos/não inspecionados; refazer folhas com hashes alterados |
| new --momentos recusa | Pauta vinculada/a confirmar/duplicada; conferir acervo e retomar existente |
| momentos check rejeita produzido | Evidência/hash/relatório divergente; investigar. Sync não aprova nem recupera mídia |
| yt.ps1 check falha | Conferir skills/scripts/perfil; voz --sync só corrige cópia editorial |
| Retenção incoerente | Conferir eixo/coluna/duração/export e limitações da amostra |

Backups são locais. Para recuperar, extraia em destino separado, confira arquivos/hashes e dependências em REBUILD.md antes de substituir produção. Não importar aprovações automaticamente. Mudanças de GPU/fontes/navegador/versões exigem nova conferência.

<a id="verificacao"></a>
## Verificação da infraestrutura

```powershell
$pythonEse = (Get-Content -Raw .\config\ambiente.local.json | ConvertFrom-Json).python
& $pythonEse -B -m unittest discover -s tests -p "test_*.py"
.\ese.ps1 doctor
& $pythonEse -B .\tools\catalogo.py --check
```

Suítes [test_pipeline.py](tests/test_pipeline.py), [test_regras.py](tests/test_regras.py) e [test_youtube.py](tests/test_youtube.py) usam fixtures temporárias/sintéticas. Integrações editoriais podem ser ignoradas sem scripts das skills. Não renderizam filmes nem aprovam episódios reais. Testes/diagnóstico não comprovam rede TTS, GPU/render ou carregamento ASR.

<a id="lacunas"></a>
## Divergências e lacunas conhecidas

Resolvido nesta manutenção (comportamento atual): `run --json` imprime um objeto JSON único na execução (códigos 0/1; `--dry-run --json` e `status --json` continuam listas); slug só com minúsculas, números e hífens e `new` cria `episodios/`; ambiente resolvido por `tools/ambiente.py` e `tools/ambiente.ps1` (config > `LEMO_OPUSCAR_HOME` para o Lemo; valor configurado inexistente é erro, sem fallback silencioso); `config/ambiente.exemplo.json` e `requirements/`; `catalogo.py --check` compara todos os campos, somente leitura; `rastreio` separa erros comprovados de avisos heurísticos (`tools/rastreio.py`); `check_thumbnail.py` tem os subcomandos `atual` e `legado`; ferramentas históricas exigem `ESE_HISTORICO=1` fora do runner; `gancho` estima por caracteres (17,2/s) e identifica a origem dos tempos; `check` usa texto sintético no hookscore; `retencao` aceita `--eixo`, valida `--data` (AAAA-MM-DD, não futura), recusa sobrescrever sem `--sobrescrever`; `list`, `contexto`, `decidir`, catálogo e `yt.ps1` enxergam episódios aninhados pelo identificador relativo (`grupo/parte-1`).

Ausências intencionais (PRODUCAO.md): sem comandos de rejeição, reset, storyboard ou retomada por flag (`run` já retoma; storyboard é entrega sob pedido; rejeição é `decidir`), sem protótipo no fluxo novo, sem upload ou ingestão do Studio.

Remanescentes:

1. Alterar `tools/pipeline.py` muda a identidade do motor: etapas de episódios existentes aparecem como `stale` até serem refeitas. Arquivos e aprovações não foram tocados.
2. README: demais seções (pré-requisitos, instalação, tabelas de comandos) ainda descrevem o estado anterior em pontos como `new` sem `episodios/`, wrapper e `LEMO_OPUSCAR_HOME`; revisão pendente.
3. Versões mínimas (Python 3.9, Node ≥20 do Lemo) vêm de análise estática; testes só rodaram em Python 3.11.
4. O rastreio não cobre caminhos totalmente calculados nem pacotes.

Nesta revisão foram inspecionados fontes, parsers, configurações sem segredos, template, manifesto representativo, validadores, guias e interfaces das skills. Não foram vistos filmes/provas/capas nem ouvidos áudios; não se afirma aprovação audiovisual ou execução completa de produção.

<a id="documentacao"></a>
## Documentação complementar

- [AGENTS.md](AGENTS.md): comportamento dos agentes.
- [PRODUCAO.md](PRODUCAO.md): protocolo, regras e contratos de produção.
- [PROMPT-VIDEO.md](PROMPT-VIDEO.md): criação, retomada e aprovação sonora.
- [MOMENTOS-HISTORICOS.md](MOMENTOS-HISTORICOS.md): catálogo e conciliação do acervo.
- [YOUTUBE.md](YOUTUBE.md): integração editorial e dados reais.
- [config/voice.md](config/voice.md): voz editorial.
- [config/canal.json](config/canal.json), [config/pipeline-template.json](config/pipeline-template.json), [config/catalogo-estilos.json](config/catalogo-estilos.json): configurações versionadas.
- [CLAUDE.md](CLAUDE.md) e [.claude/settings.json](.claude/settings.json): entrada/hooks do Claude.

Guias externos sob lemo_root: AGENTS.md, DIRECTOR.md, TECHNIQUE.md, core/README.md, core/branding/ese-outro/README.md, styles/README.md, styles/<style>/STYLE.md, styles/<style>/DEMO.md e output/ indicados em PRODUCAO.md. Licenças/créditos dos recursos usados devem constar de cada episódio.

### Alcance da validação documental

A referência cobre os 13 comandos de ese.ps1, suas três operações de Momentos, os sete comandos de yt.ps1, as 20 etapas do template e as interfaces auxiliares/legadas inventariadas acima. Comandos e opções foram comparados aos parsers; exemplos concretos foram aceitos pelos parsers sem execução das ações e analisados sintaticamente pelo PowerShell. Links relativos e âncoras foram conferidos; as 27 dependências do diagrama da pipeline correspondem ao template. Exemplos que dependem de conteúdo autoral não constituem testes de produção.
