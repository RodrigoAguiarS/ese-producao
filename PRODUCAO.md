# Produção do canal E SE...?

Abra **G:\ese-producao** como projeto no IntelliJ/Codex/Claude Code. Continue enviando o prompt habitual (PROMPT-VIDEO.md), com tema, roteiro, estilo e observações. AGENTS.md e CLAUDE.md encaminham os agentes para este fluxo.

**Uso simples:** você pode fornecer só o tema. O agente desenvolve pesquisa, roteiro e direção, prepara o episódio e conduz as etapas. Os comandos abaixo são a interface operacional do agente. Pedidos de análise não iniciam produção.

## Escopo e prioridades

- Imagem, materiais e FPS seguem o STYLE.md. Formato, duração e loudness seguem config/canal.json. Voz usa os parâmetros do provedor e as escolhas registradas do usuário.
- Documentos técnicos e vídeos em **português brasileiro**. Manter nomes de arquivos, comandos, chaves JSON e títulos de seção exigidos pelos validadores. Fontes externas podem permanecer no idioma original.
- Pedido atual do usuário define o trabalho. Exemplos, prompts reutilizáveis e catálogos só orientam tarefas solicitadas; sua leitura não inicia episódios.
- Lemo é somente leitura. Novos episódios ficam em `episodios/<slug>/`; preservar fontes, vídeos, manifestos, decisões e aprovações dos antigos.
- O fluxo atual não possui etapa de protótipo. Conferir quadros, gestos e cortes nas provas e no MP4 final.

## Começar, retomar ou corrigir

1. **Novo episódio:** conferir o acervo e, para a série, o ID em MOMENTOS-HISTORICOS.md. Criar com `new`; pesquisar fatos e desenvolver a direção antes de produzir.
2. **Retomada:** executar `contexto <slug>` e `status <slug>`, ler TREATMENT.md e DECISOES.md; continuar do primeiro ponto inválido ou pendente.
3. **Correção:** registrar o pedido com `decidir`, localizar a causa e alterar os insumos responsáveis. Renovar as provas e revisões afetadas; reutilizar voz e áudio válidos. Não introduzir um teste separado a cada ajuste.
4. **Só análise:** consultar arquivos sem iniciar produção, gerar voz ou alterar o acervo.

## Fonte de verdade de cada regra

Cada regra tem um único dono. Os outros documentos apenas apontam para ele; se divergirem, vale o dono.

| Regra | Dono | Quem aplica |
|---|---|---|
| Formato, duração, perfil, limites de plano, loudness | config/canal.json (perfis) | tools/regras.py |
| FPS de saída, invariantes visuais, materiais | STYLE.md do estilo (citado em `params.fps_evidence`) | tools/regras.py `fps_check` |
| Método de direção, câmera, atuação, ritmo, revisão | DIRECTOR.md e TECHNIQUE.md do Lemo | direção + revisões |
| Rigor científico, originalidade, texto do canal | output/PROMPT-MESTRE-E-SE.md e QUALITY-GUIDELINES-E-SE.md do Lemo | direção |
| Estilos disponíveis | config/catalogo-estilos.json (gerado por tools/catalogo.py) | seleção + preflight |
| Ordem e dependências das etapas | config/pipeline-template.json | tools/pipeline.py |
| Exceções pedidas pelo usuário | `exceptions` de episode.json (estruturadas, com arquivo de decisão) | tools/regras.py `perfil` |
| Decisões e restrições em andamento | episodios/<slug>/DECISOES.md | `decidir`, `contexto`, hook |
| Entrega (thumbnail, youtube.md, créditos) | este arquivo | check_thumbnail.py, check_youtube.py |
| Pautas e acompanhamento de Momentos Históricos | MOMENTOS-HISTORICOS.md | tools/catalogo.py; `ese.ps1 momentos` |

Os verificadores do Lemo são preservados. A validação segue o perfil do episódio e o FPS do estilo, sem quantidade fixa de cenas. Zonas do Shorts são verificadas apenas quando aplicáveis; as demais falhas continuam reprovando.

## Regras do canal que prevalecem sobre os guias da biblioteca

Valem sobre DIRECTOR.md, TECHNIQUE.md e STYLE.md quando houver divergência.

- **Voz:** o padrão é `speed` 1,15 (canal.json), mesmo que o estilo sugira narração lenta. Um pedido do usuário para o episódio prevalece.
- **Pausas e ruído:** nenhuma pausa muda. Onde a direção pedir silêncio, fazer um respiro de cerca de 1 s com ambiência ou base grave audível. Não usar chiado granular, vento largo nem whoosh de ruído; preferir ambiência reconhecível ou grave.
- **Acontecimentos reais:** documentários sobre fatos, pessoas e lugares reais são permitidos, com fontes em FACTS.md. A restrição de direitos do DIRECTOR.md §12 continua valendo para os materiais usados (fotos, filmagens, áudios, marcas e obras).
- **Mapas:** desenhar sem fronteiras. Quando o tema exigir fronteiras, usar a referência oficial brasileira (IBGE) e creditá-la em CREDITS. Isso substitui as regras de fronteiras e nomenclatura territorial do DIRECTOR.md §13.
- **Vinheta no horizontal:** manter a vinheta oficial. Ela foi desenhada para 9:16: em todo episódio horizontal, conferir o enquadramento nas provas e mostrar ao usuário o que precisar de ajuste.

## Perfis de formato

| Perfil | Formato | Duração |
|---|---|---|
| `short-vertical` (padrão) | 1080×1920 | 90–180 s |
| `documentario-vertical` | 1080×1920 | 240–300 s |
| `horizontal` | 1920×1080 | 90–360 s |

Escolha em `perfil` do episode.json (`.\ese.ps1 new <slug> --perfil horizontal`). Qualquer outro formato ou duração pedido pelo usuário vira exceção estruturada: `{"tipo":"duracao|formato|fps","valor":...,"pedido_usuario":true,"decisao":"sources/decisao-x.md"}` com o arquivo real da decisão. Sem isso o preflight reprova.

**FPS e ordem de leitura:** ler o STYLE.md inteiro; escrever as três estruturas; só então estudar o DEMO.md e finalizar o plano de planos. Definir `params.fps` pelo estilo e registrar a citação literal em `params.fps_evidence`. Usar o demo apenas se necessário para confirmar o FPS; sem declaração, citar o padrão de 24 fps do DIRECTOR.md. FPS dos sprites não é FPS de saída.

## Etapas e arquivos a ler

| Etapa | Ler |
|---|---|
| Entrada | AGENTS.md do Lemo, brief atual; `.\ese.ps1 contexto` se for retomada |
| Seleção | config/catalogo-estilos.json; styles/README.md; referências pertinentes. `recomendacao_editorial` indica atalhos por assunto, sem excluir os demais estilos. Fora da série, estilo automático: mostrar 3 opções ao usuário; na série, seguir MOMENTOS-HISTORICOS.md |
| Direção | PROMPT-MESTRE e QUALITY-GUIDELINES; DIRECTOR.md e TECHNIQUE.md (seções usadas); STYLE.md **inteiro**; só depois DEMO.md e `estudo-demo` |
| Técnica | core/README.md nas seções usadas; README da vinheta |
| Execução | episode.json, estado atual e fontes da etapa |
| Revisão | DIRECTOR.md §11, TECHNIQUE.md §8, invariantes, imagens reais, tiras, demo |
| Retomada | `contexto`, `status`, TREATMENT.md, DECISOES.md; abrir só os logs pertinentes |

## Comandos

```powershell
.\ese.ps1 doctor
.\ese.ps1 new nome-do-episodio [--perfil short-vertical|documentario-vertical|horizontal]
.\ese.ps1 list
.\ese.ps1 contexto nome-do-episodio                 # decisões, pendências, inegociáveis
.\ese.ps1 decidir nome-do-episodio "texto" --tipo decisao|restricao|pedido|pendencia
.\ese.ps1 status nome-do-episodio [--json]           # curto por padrão; --json só para diagnóstico
.\ese.ps1 folha nome-do-episodio --video video-silent.mp4 --a-cada 6     # folha reduzida (≤ 12 quadros por imagem)
.\ese.ps1 folha nome-do-episodio --imagens "strips/*.jpg" --nome tiras  # tiras numa folha só
.\ese.ps1 estudo-demo nome-do-episodio              # obrigatório, após as três estruturas do tratamento
.\ese.ps1 rastreio nome-do-episodio                 # arquivos consumidos e não declarados; rodar antes do render
.\ese.ps1 run nome-do-episodio <etapa> [--dry-run]
.\ese.ps1 approve nome-do-episodio <etapa> --note "..." --read "DIRECTOR.md;TECHNIQUE.md"   # evidências lidas do relatório
.\ese.ps1 approve nome-do-episodio audio-review --human --note "..."   # SOMENTE o usuário, depois de ouvir
.\ese.ps1 backup nome-do-episodio
python tools/voz.py --root . --episode episodios/<slug> --plan  # ElevenLabs: consulta local, sem gerar nem gastar
python tools/catalogo.py [--check]                  # regenera/confere o catálogo de estilos
.\ese.ps1 momentos status                         # série Momentos Históricos: contagens e próximo pendente
.\ese.ps1 momentos sync                              # atualiza catálogo por manifestos/checkpoints e hashes
.\ese.ps1 momentos check                             # confere estrutura e evidências sem produzir
```

`doctor` só consulta arquivos, versões e módulos. Não instala, renderiza, acessa TTS nem carrega Whisper.

**Série Momentos Históricos.** MOMENTOS-HISTORICOS.md é a autoridade editorial. Consultar `momentos status/check/sync`; iniciar somente sob pedido com `new <slug> --momentos <ID>`. O ID impede duplicatas; o manifesto guarda o recorte e as diretrizes do episódio. HD-2D é o padrão da série, substituível por pedido do usuário. Os comandos de acompanhamento não iniciam produção e não aprovam arquivos. Publicação exige URL explícita.

## Ordem de produção

```text
direction → preflight → voice → voice-check → timeline
timeline ──→ events ──→ audio → audio-check → audio-review (humano)
timeline ──→ subtitles
events + subtitles → readcheck → proof → visual-review → render
render → publicacao → publicacao-check
render + audio + audio-review → master → final-asr
final-asr + publicacao-check → validate → deliver
```

O render é silencioso e espera a revisão visual/artística unificada; a audição humana bloqueia o `master`. O runner executa em sequência, sem paralelização.

## Direção (o que o TREATMENT.md precisa conter)

O preflight lê o tratamento e reprova se faltar algo. A direção decide a estrutura; o canal não impõe número de cenas nem de planos.

1. **Três estruturas** (títulos `## Estrutura A/B/C`) e a escolha justificada. Escrever antes de abrir o demo.
2. **Estudo do demo** (`## Estudo do demo`): estudar a evolução temporal, registrar de forma breve o que foi realmente observado e ao menos um instante representativo `m:ss`. Rodar `estudo-demo` é obrigatório: ele gera `validation/estudo-demo.json`, exigido por `direction` e `preflight`. Comparar planos equivalentes em escala equivalente; declarar limites de observação e audição.
3. **Plano de planos** (`## Plano de planos`): lista de planos com `m:ss–m:ss`, escala (aberto, médio, close, detalhe), movimento de câmera e o que muda no quadro. **Cena é capítulo; plano é a unidade de direção.** Cobrir o filme de 0:00 ao encerramento, incluindo a vinheta, sem lacunas ou sobreposições. Planos acima do limite de canal.json exigem justificativa na linha.
4. **Adaptação ao formato** (`## Formato vertical|horizontal`): escala dos personagens e gestos decisivos, uso da área útil, zonas seguras, texto mínimo legível na prévia de 270 px de largura.
5. **Som e música** (`## Som e música`): relação voz/música decidida para este filme (não herdar valor fixo), onde a música lidera, respiros com ambiência (nunca mudos), timbres escolhidos e por quê.
6. FACTS.md, exceções e referências pertinentes em `previous_episodes`; lista vazia é permitida.

Formato e som devem registrar decisões concretas, sem tamanho mínimo de texto. O validador confere presença e intervalos; a revisão avalia adequação, rigor e qualidade.

`approve direction` exige `--read` de DIRECTOR.md, TECHNIQUE.md, STYLE.md e DEMO.md e roda esses checks do tratamento.

## Aprovações e revisão final

| Aprovação | Etapa | Evidência exigida | Quem fecha |
|---|---|---|---|
| Técnica | `validate` | hashes, decodificação, loudness, ASR, checks oficiais reavaliados e checks do episódio | ferramentas |
| Visual e artística | `visual-review` | uma inspeção e um relatório: quadros, tiras, composição, atuação, câmera, ritmo, luz e comparação com a direção/demo; declarar cada tira inspecionada ou não inspecionada | agente |
| Sonora | `audio-review` | medições mais audição em celular e fone | **usuário** (`--human`); o agente só registra medições e deixa pendente |

Conferir coerência visual dos elementos presentes, legibilidade e continuidade das ações e transições. Ampliar detalhes quando necessário. Código e medições não substituem a inspeção do resultado.

Regras das revisões:

- Todo relatório de revisão tem as seções `## Evidências inspecionadas` e `## Não inspecionado`. Sem `--inspected`, o `approve` usa os arquivos citados na seção de evidências (caminho relativo ou nome único); não escrever script para montar o comando. Só aceita arquivos existentes; cada item de `coverage` deve estar inspecionado ou listado como não inspecionado. Uma folha de `validation/folhas/` inspecionada cobre as imagens de que foi feita, enquanto não mudar. O estado guarda o hash de cada arquivo declarado.
- Gerar uma prova não é inspecioná-la. Código presente, parâmetro cumprido ou check de string não comprovam efeito percebido: a revisão descreve o que se vê e ouve.
- O que o agente não pode perceber (audição, timbre, mascaramento, emoção) fica `pending-human`. O agente registra medições (`approve` sem `--human` grava `agent-reviewed`) e pede ao usuário; nunca usa `--human` nem declara escuta.
- Mudar o relatório ou qualquer insumo depois da aprovação a invalida (SHA-256).
- Avisos de balanço (RMS, LUFS) pedem decisão contextual na revisão sonora; ASR e RMS não são audição.

A revisão final de episódios novos exige em `validation/final-review.md`:

```markdown
## Estado da revisão final
PENDENTE
Reprodução contínua: não
```

Usar `CONCLUÍDA` somente após verificar o MP4 em reprodução contínua, as transições e os materiais de publicação. Marcar `Reprodução contínua: sim` somente se ela ocorreu (pelo agente ou confirmada pelo usuário); com `não`, a entrega fica pendente mesmo que o estado diga `CONCLUÍDA`. Registrar o que foi inspecionado e as pendências nas seções exigidas. `PENDENTE` registra “arquivo pronto, revisão final pendente” e não conclui `deliver`, mesmo com `--human`. A mídia pode ser apresentada para revisão sem afirmar entrega aprovada. Manifestos antigos mantêm seu contrato original.

## Consumo do agente (tempo e tokens)

1. **Ferramentas existentes:** antes de improvisar Python/Node, usar `status`, `contexto`, `folha`, `approve` (lê o relatório), `audio-check` (balanço em `por_cena` e ocupação de fala) e `rastreio`. Lógica recorrente vai para script do episódio em `tools/`, declarado nos inputs, em vez de comandos inline repetidos.
2. **Inspeção e saídas:** usar folhas reduzidas (`folha`); abrir quadro inteiro só para detalhes não visíveis nelas. Não reabrir imagens sem mudança (hashes em `validation/folhas/indice.json`). Mostrar resumos; filtrar JSON/logs com `Select-String`, `head` ou chaves específicas. `status` já é curto.

## Decisões que sobrevivem à compactação

- `DECISOES.md` do episódio é append-only. `decidir` grava na hora cada pedido do usuário, restrição, exceção, escolha de estilo/voz e avaliação pendente. Nunca deixar decisão só na conversa.
- `.claude/settings.json` registra hooks `PreCompact` e `SessionStart` (compact, resume, startup) que executam `tools/contexto.py` e injetam decisões, etapas não concluídas, pendências humanas e os inegociáveis. Em outros agentes, rodar `contexto` manualmente ao retomar.
- Depois de compactar, reler TREATMENT.md e os guias necessários; resumos não substituem STYLE.md nem DIRECTOR.md.

## O que o agente prepara por episódio

1. `new` cria diretórios, manifesto com perfil, lista vazia de falas e DECISOES.md. Não cria roteiro nem vídeo genérico.
2. Preencher `title`, `style`, `editorial_order`, `previous_episodes` (referências pertinentes, sem quantidade obrigatória), `exceptions` e `params` (inclusive `fps` e `fps_evidence`). Não usar mtime para ordem editorial.
3. Escrever TREATMENT.md (seção Direção), FACTS.md, roteiro e `lines.json`: lista de `{id,text,say?,voice?,rate?,pitch?}`. `text` é a fala exibida; `say` permite pronúncia sem mudar legendas. No ElevenLabs, usar `voice_settings.speed` ou `elevenlabs_voice_settings.speed`; `rate/pitch` são exclusivos do Edge; cumprir a seção Direção, aprovar `direction` e rodar `preflight`.
4. Criar index.html, src/, assets e scripts autorais. Declarar todo input real no manifesto: fontes, shaders, imagens, ferramentas, helpers e arquivos de comparação (nenhum scanner automático de imports). Reutilizar infraestrutura é permitido; composições, câmera, animação e partitura são próprias. Não copiar common.py antigo que calcule LIB por `../..`: usar LEMO_OPUSCAR_HOME ou config.
5. Executar até proof; rodar `rastreio` e declarar o que faltar antes do render; inspecionar quadros e **todas** as tiras e aprovar `visual-review` com o relatório exigido em Aprovações. Executar `audio-check` e registrar medições em `audio-review`, pendente de audição humana. Seguir a Ordem de produção.
6. Gerar e conferir os materiais com `publicacao` e `publicacao-check`. Inspecionar o MP4 final e registrar `deliver`. Avaliar cada transição em movimento, com contexto antes/depois, a partir do MP4 final; reutilizar o player disponível, sem criar outro validador. Registrar timestamps, o que foi visto e defeitos corrigidos no relatório final. Se reprodução contínua não estiver disponível, declarar a pendência e pedir essa inspeção ao usuário; tiras, blackdetect e quadros espaçados não aprovam continuidade. Nunca aprovar por mera existência de arquivos.

### Ferramentas compartilhadas e adaptadores autorais

Voz, ASR por tomada com cache, legendas, readcheck, master com cópia de vídeo, ASR final e validação técnica são compartilhados (tools/voz.py, tools/tecnico.py). Não reescrever por episódio. Não há perfis de verificação por episódio: o perfil vem de canal.json e `exceptions`.

| Ferramenta | Contrato |
|---|---|
| tecnico.py preflight | Diagnóstico seguro, perfil, FPS do estilo, catálogo de estilos e TREATMENT.md; gera validation/preflight.json. Incompatibilidade bloqueia a produção, sem modificar estilo ou validador |
| tecnico.py estudo-demo | Registra os dados temporais do demo (fala, eventos, stills) e a ocupação de fala dele e do episódio em validation/estudo-demo.json |
| tecnico.py voice-check | ASR pt por tomada, similaridade ≥ 0,92, dígitos e critical_terms; takes-asr.json e words-pt.json. Não alterar ciência para satisfazer ASR |
| make_timeline.py (autoral) | Tomadas e timeline real, plano de vinheta; timeline.json, outro.json, audio/narracao-raw.wav. Cada cue tem t0, speech_end (fim real da fala), t1 e text. `scenes` são capítulos contíguos; quantidade vem da direção |
| make_audio.py (autoral) | Lê eventos, produz stems e mix; não reescreve timeline nem tomadas |
| tecnico.py audio-check | tools/audio_check.py: cenas contíguas, duração no perfil, duração dos cinco WAVs, amostras finitas, clipping, RMS relativo em t0/speech_end e loudness/true peak da mix. Não executa ASR nem audição |
| tecnico.py subtitles / readcheck / master / final-asr | SRT sem cues inválidos ou menores que 1,8 s; readcheck oficial; duas passagens de loudnorm sem recodificar o vídeo; transcrição de voz e mix pós-AAC |
| proof.py (autoral) | quadros-estilo reais, dois por cena, comparação com demo e referências pertinentes, **strips/*.jpg** de 0,1–0,2 s nos gestos críticos e trocas |
| tecnico.py validate | Verificadores oficiais sem alteração, reavaliação por perfil e FPS, depois tools/validate_extra.py do episódio; technical-checks.json |
| tools/validate_extra.py (autoral) | Stems, cues, determinismo, strips, requisitos do estilo e do canal; poster.jpg, VALIDATION.md, validation/extra-checks.json `{"mp4_sha256","checks":[{name,ok,evidence}]}`. Nunca inventar checks aprovados |

Entregáveis adicionais (CREDITS, REBUILD.md, provas de movimento) continuam obrigatórios. O template organiza o processo; não comprova ciência, originalidade nem qualidade de som.

### Narração

- Provedor, voz e parâmetros padrão vêm de canal.json. `params.voice_provider` aceita `edge` ou `elevenlabs`; episódios sem esse campo preservam Edge. Não trocar voz ou modelo automaticamente.
- ElevenLabs: usar `params.elevenlabs.model_id`, `voice_settings` e `max_new_characters`. Velocidade em `voice_settings.speed`; cada fala pode sobrescrever `voice`, `say` e `elevenlabs_voice_settings`. `rate/pitch` pertencem ao Edge.
- Antes de gerar, executar `voz.py --plan`, informar os caracteres novos e obter autorização do lote. Só então ajustar o teto; zero permite apenas cache. O teto limita caracteres por execução, não créditos ou cota mensal. Não gerar amostras extras sem pedido.
- A chave vem de ELEVENLABS_API_KEY no ambiente do processo ou usuário do Windows; nunca gravar em episódios, prompts, logs ou cache.
- Reutilizar tomadas idênticas. Preservar MP3s do cache se a conversão local falhar. Em erro ou timeout, parar e diagnosticar; se houver `.pending.json`, conferir histórico/consumo antes de liberar outra cobrança.
- Saídas: `audio/voice/<id>.wav` (PCM 16 bit, mono, 24 kHz), `dur.json` e `validation/voice-usage.json`. Seguem voice-check, timeline e revisão sonora humana. Creditar provedor e materiais em CREDITS/REBUILD.
- Para mudar provedor em episódio antigo, registrar o pedido e declarar parâmetros e arquivos novos nos insumos/cache da voz; renovar apenas etapas e revisões afetadas. Não migrar por rotina.

### Etapas de publicação

Antes de executar, preparar `tools/make_publicacao.py` como os demais adaptadores autorais do episódio. Reutilizar renderizadores e verificadores existentes; declarar os recursos e helpers consumidos em `episode.json`.

- `publicacao`, após render: o script gera `thumbnail.jpg`, `youtube.md` e `validation/thumbnail-layout.json` usando código e recursos do episódio. Não publica em plataformas.
- `publicacao-check`: usa os verificadores compartilhados e gera `validation/thumbnail-checks.json` e `validation/youtube-checks.json`. Bloqueia validate se faltar ou reprovar algum material.
- O layout declara `display_text` (título exibido) e `logo` com `x`, `y`, `width`, `height`, `sha256` do PNG oficial. Coordenadas em pixels da capa. O verificador confere arquivo, resolução, qualidade JPEG e geometria declarada; presença real do logo, legibilidade e composição exigem inspeção.
- Inspecionar capa, recortes e textos na revisão final. Gerar o índice `validation/proof-index.json` na etapa proof, com hashes das fontes e provas.

### Thumbnail (todo episódio novo)

Gerar `thumbnail.jpg` por composição própria com o código e os recursos do episódio; seguir o estilo. Não apenas extrair um quadro nem inventar acontecimentos. Episódios já entregues só recebem capa sob pedido.

- **Resolução:** calcular com `regras.thumbnail_size`. Vertical acompanha o vídeo; horizontal usa `thumbnail_horizontal_width` de canal.json e altura proporcional (1280×720 no perfil 16:9).
- **Texto:** usar `title` integral; prefixar “E SE” se não começar com “E se”. Destacar “E SE”, permitir caixa alta conforme o estilo e conferir leitura a 270 px.
- **Logo:** PNG oficial `{lib}/assets/branding/logo-ese.png`, sem redesenhar ou distorcer; largura de 15% da capa e margem interna mínima de 5%. Na vertical, manter à direita do assunto e inteiro no recorte quadrado central, sem cobrir o assunto nem invadir zonas do Shorts. Referência 1080×1920: x=788, y=1229, tamanho 162×162.
- **Provas:** JPEG qualidade ≥90; conferir composição, artefatos, título, logo e legibilidade. Na vertical, gerar recortes centrais 2:3, 3:4 e 1:1 a 270 px; manter assunto e texto essenciais entre y=250–1440 no formato padrão. São provas conservadoras dos recortes, sem garantia de todas as interfaces.
- **Rastreio:** declarar logo e recursos nos inputs; listar créditos/licenças em CREDITS e reconstrução em REBUILD.md. `publicacao-check` confere arquivo e geometria declarada; a revisão final inspeciona o resultado. A capa não substitui `poster.jpg`, extraído do MP4.

### Abertura com o título "E se...?" (todo vídeo)

Exibir o título nos primeiros segundos da cena 1, junto com gancho, voz e primeira imagem, sem cartela que os atrase. Usar o texto definido no item Texto da thumbnail, com tipografia e escrita do estilo, zonas seguras e readcheck. Descrevê-lo no plano de planos da cena 1 em TREATMENT.md.

### Final com pergunta e convite falado (todo vídeo novo)

Pedido do usuário: a narração termina com duas falas em `lines.json`. A penúltima é a pergunta final do episódio, também exibida na tela por `outro.json`. A última é o convite, com este texto: "Inscreva-se no E SE...? e descubra mais cenários incríveis!". O convite termina até 0,25 s depois do início da vinheta, conforme `core/branding/ese-outro/README.md` do Lemo.

Na tela, a pergunta entra quando começa a ser falada e permanece, discreta, durante o convite, sem encostar na legenda. Em `outro.json`, definir `question.lead` como os segundos entre o início da fala da pergunta (`t0` do cue) e o início da vinheta, e `question.highlight` como `"none"`. Conferir a composição nas provas. Contar as duas falas na duração e nos caracteres do lote de voz. Episódios já entregues não mudam.

### YouTube e TikTok (todo episódio novo)

Gerar `youtube.md` na etapa publicacao. Cada campo abaixo tem seu próprio título `##` e bloco `text`, pronto para copiar. Manter português brasileiro, fidelidade à narração/FACTS.md e créditos exigidos pelas licenças.

| Campo | Conteúdo |
|---|---|
| Título | `title` integral, até 100 caracteres. |
| Descrição | Até 5000 caracteres: pergunta/gancho, resumo fiel, ressalvas e identificação de simulação/ficção quando aplicáveis, pergunta final, FONTES com links já registrados em FACTS.md/CREDITS, CRÉDITOS e 3–6 hashtags, incluindo #ESE, e #Shorts em vertical de até 3 minutos (o documentário vertical é publicado como vídeo comum, sem #Shorts). Sem `<` ou `>`. |
| Tags | Lista por vírgulas, até 500 caracteres. |
| Ao publicar | Público infantil ou não, decisão sobre divulgação de conteúdo sintético, categoria sugerida e arquivo de legendas. |
| TikTok — Legenda | Gancho, resumo curto, ressalvas, pergunta final e atribuições necessárias; 3–6 hashtags com #ESE. Não copiar automaticamente #Shorts, tags ou capítulos do YouTube. |
| TikTok — Ao publicar | Arquivo de vídeo, referência de capa, legendas e decisão sobre divulgação de conteúdo sintético. Registrar adaptações necessárias sem declarar versões inexistentes. |

Capítulos só em horizontal: pelo menos três de dez segundos, derivados das cenas (`scenes`) de timeline.json, a mesma origem dos capítulos gravados no MP4 pelo `master`. Shorts não exibem capítulos. Não usar clickbait que contradiga fatos ou ressalvas.

`publicacao-check` grava thumbnail-checks.json e youtube-checks.json em validation/. Conferir os textos e a capa na revisão final: os checks de estrutura e limites não comprovam fidelidade ou direitos. Não alterar materiais de episódios antigos automaticamente.

## Cache e retomada

`run episodio etapa` retoma por padrão: executa dependências, reutiliza etapas com insumos e saídas idênticos e para no primeiro erro ou revisão pendente. Não é necessário --Resume. `--dry-run` e `status` não escrevem estado. Etapas `running` interrompidas não contam como concluídas; o término do processo libera os locks.

Cache de etapa é **local ao episódio**, verificado por SHA-256. `cache/voice` guarda tomadas técnicas por texto falado, voz, rate, pitch, gerador e versão FFmpeg. Falas aprovadas são copiadas para o episódio; remover o cache não remove entregas.

### Insumos e escopo

Cada etapa nova declara `cache.params`, `cache.env` e `cache.manifest`: chaves inteiras dos parâmetros, ambiente e metadados consumidos. Declarar em `inputs` todos os arquivos, ferramentas e helpers usados; placeholders e comandos expandidos também entram no cálculo. `pipeline.py` e `cache.py` são insumos comuns. O template não descobre imports nem acessos a parâmetros.

Exemplo de escopo visual:

```json
"cache": {
  "params": ["width", "height", "fps"],
  "env": ["node", "browser", "ffmpeg"],
  "manifest": [],
  "deps": []
}
```

Pastas e configurações completas invalidam a etapa com qualquer alteração no conjunto. Restringir inputs somente com cobertura completa. Versões instaladas não são monitoradas continuamente: após mudanças externas do ambiente, repetir diagnóstico e renovar etapas afetadas.

### Dependências e invalidação

- `deps` bloqueia execução e reutilização enquanto qualquer dependência estiver inválida, inclusive transitivamente.
- `cache.deps` seleciona as dependências que também alteram a identidade do resultado, por impressão digital e hashes das saídas. Se ausente, todas participam. Não excluir dependência que altere conteúdo.
- **Render:** `deps: ["visual-review"]` é obrigatório; `cache.deps: []` separa aprovação e conteúdo. Alterar só o relatório artístico exige nova inspeção/aprovação e bloqueia render, master, validação e entrega. Renovada a aprovação com insumos visuais idênticos, render, master e ASR podem ser reutilizados; renovar a revisão de entrega, que consome o relatório. Os inputs/escopos do render incluem código, timeline, parâmetros, ferramentas e recursos visuais, inclusive código, configuração, fonte e logo da vinheta e recursos adicionais da página, mesmo já declarados em proof.
- **Revisões `audio-review` e `visual-review`:** `cache.deps: []`. A identidade é o conjunto de arquivos revisados (stems e medições; provas, tiras e `validation/proof-index.json`, que traz os hashes das fontes), mais o relatório e o tratamento; as dependências só bloqueiam. Registrar uma decisão com `decidir` reabre a direção, mas, renovada a direção e refeitas as etapas automáticas, a audição humana e a revisão visual continuam válidas se aqueles arquivos não mudaram. Qualquer mudança neles invalida a revisão.
- **Master:** depende de `render`, `audio` e `audio-review`; só os dois primeiros entram em `cache.deps`. Não lê nem inclui o relatório sonoro nos inputs. Alterar o relatório bloqueia avanço até nova audição humana; depois, master e ASR podem ser reutilizados. `validate` mantém o relatório nos inputs porque o adaptador autoral pode consumi-lo; renovar validação e entrega.
- A separação também permite repetir preflight sem regenerar tomadas quando a voz não mudou. Revisões que participem da identidade podem propagar invalidação mesmo com mídia idêntica.
- Mudanças restritas à mix e insumos exclusivos de áudio não invalidam vídeo silencioso, mas exigem nova revisão sonora. Parâmetros de master, como `params.lufs`, não invalidam etapas visuais. Configurações completas e motor comum podem invalidar todo o fluxo; timeline pode invalidar as cenas seguintes.
- Saídas alteradas manualmente ficam stale: corrigir o script ou registrar nova etapa explícita. Não editar scripts durante execução. Render invalidado é refeito inteiro; não há render incremental por segmento.

### Episódios existentes

A retirada do protótipo vale para o template e as instruções atuais. Manifestos antigos não são reescritos. O adaptador histórico `prototype-check` permanece apenas para reconstruções que já declaram essa etapa; não é oferecido no fluxo novo. O catálogo editorial anterior fica arquivado em `historico/`, fora dos comandos ativos. Filmes e registros antigos permanecem intactos.

O template atual vale para novos episódios. Não migrar automaticamente manifestos, estados, etapas, escopos ou aprovações antigos nem acrescentar etapas ou pendências humanas retroativamente. Manifestos sem `cache` mantêm todos os parâmetros, ambiente e arquivos Python compartilhados na identidade. Episódios com `tools/profile_checks.py` próprio continuam com ele; novos usam canal.json e `exceptions`.

Mudanças em ferramentas e motor comum, inclusive mensagens de contexto em pipeline.py, podem invalidar checkpoints antigos, preservando arquivos produzidos. Nunca renovar aprovações automaticamente. Adotar escopos seletivos exige conferir os insumos reais dos scripts, atualizar explicitamente o manifesto e renovar revisões pertinentes; até lá, manter escopos e invalidação existentes.

### ASR e operação

ASR usa `cache/asr` por hash do áudio, opções, versão faster-whisper e checksum do resultado. Modelo padrão `small`, ajustável em `params.asr_model`; registrar vocabulário científico em `params.asr_prompt`. A primeira produção pode baixar Whisper se ausente; doctor e testes não baixam. Operação estritamente offline exige modelo local existente declarado nos inputs. ASR não substitui audição.

Logs completos: `logs/<etapa>-<id>.log`; métricas: `logs/history.jsonl`. `production-state.json` é substituído atomicamente a cada etapa. Falhas exibem até 12 linhas/2400 caracteres finais do log; diagnosticar antes de repetir. Em timeout/interrupção, o runner encerra seu grupo de subprocessos, sem encerrar outras produções.

Não há troca automática de modelos, chamadas ao Codex/Claude ou estimativa de tokens; execução local não exige novas decisões do modelo. Cache reduz processamento repetido, mas não há redução de tokens aferida. Regressões usam o grafo real do template com arquivos/checkpoints sintéticos temporários, sem renderizar vídeos nem registrar aprovações de produção.

## Backup e portabilidade

`backup` inclui TODO o episódio (fontes, estado, relatórios, tomadas e MP4) em backups/, sem tocar no Lemo. É uma cópia local, não proteção contra perda do disco. Copie o ZIP para outro dispositivo/local e verifique a restauração. Backup não inclui modelos Python/browser nem a biblioteca Lemo: config e REBUILD devem registrar dependências.

O motor é Python padrão; o wrapper é compatível com Windows PowerShell 5.1. Configuração de caminhos fica fora dos episódios; fontes e comandos podem ser usados por Codex e Claude Code. Não instalar dependências automaticamente. Não promete portabilidade do render entre GPUs/fontes/versões sem nova validação.
