# Seu fluxo de produção

Abra **G:\ese-producao** como projeto no IntelliJ/Codex/Claude Code. Continue enviando o prompt habitual (PROMPT-VIDEO.md), com tema, roteiro, estilo e observações. AGENTS.md e CLAUDE.md encaminham os agentes para este fluxo.

**Uso simples:** você pode fornecer só o tema. O agente desenvolve pesquisa, roteiro e direção, prepara o episódio e conduz as etapas. Os comandos abaixo são a interface operacional do agente. Pedidos de análise não iniciam produção.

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
| Pautas, cronologia e acompanhamento de A Física do Nobel | NOBEL-FISICA.md | tools/catalogo.py; `ese.ps1 nobel` |

Os verificadores oficiais do Lemo (vinheta) rodam **sem alteração**. Seus checks fixos de formato/FPS, duração (90–120 s no verificador original) e 8–12 cenas são reavaliados por `regras.reclassify_official` contra o perfil atual e o FPS do estilo; o intervalo original não limita o episódio. Qualquer outra falha continua reprovando. Só em perfil sem zonas do Shorts (horizontal) a checagem de pixels dessas zonas é dispensada.

## Perfis de formato

| Perfil | Formato | Duração |
|---|---|---|
| `short-vertical` (padrão) | 1080×1920 | 90–180 s |
| `documentario-vertical` | 1080×1920 | 240–300 s |
| `horizontal` | 1920×1080 | 90–360 s |

Shorts: máximo de 180 s no vídeo final, incluindo a vinheta; duração preferida de 90 s, sem obrigação de preencher os três minutos. [Limite do YouTube](https://support.google.com/youtube/answer/15424877?hl=pt-BR). Faixa ampliada a pedido do usuário em 2026-12-08.

Escolha em `perfil` do episode.json (`.\ese.ps1 new <slug> --perfil horizontal`). Qualquer outro formato ou duração pedido pelo usuário vira exceção estruturada: `{"tipo":"duracao|formato|fps","valor":...,"pedido_usuario":true,"decisao":"sources/decisao-x.md"}` com o arquivo real da decisão. Sem isso o preflight reprova.

**FPS.** `new` deixa `params.fps` vazio de propósito. O agente lê o STYLE.md (e DEMO.md) inteiro, define o FPS de saída do estilo (HD-2D 60, Pixel RPG e Hologram HUD 24 etc.; sem declaração, 24 do DIRECTOR.md) e cola em `params.fps_evidence` `{"file":"STYLE.md","quote":"trecho literal"}`. O preflight confere que a citação existe literalmente e contém o número. FPS dos sprites (8/12 fps) não é FPS de saída.

## Etapas e arquivos a ler

| Etapa | Ler |
|---|---|
| Entrada | AGENTS.md do Lemo, brief atual; `.\ese.ps1 contexto` se for retomada |
| Seleção | config/catalogo-estilos.json (99 estilos; `recomendacao_editorial` marca os que têm atalhos por assunto em output/CATALOGO-ESTILOS-E-SE.md); styles/README.md; dois episódios anteriores. Estilo automático: mostrar 3 opções ao usuário |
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
.\ese.ps1 estudo-demo nome-do-episodio              # após as três estruturas do tratamento
.\ese.ps1 run nome-do-episodio <etapa> [--dry-run]
.\ese.ps1 approve nome-do-episodio <etapa> --note "..." --read "DIRECTOR.md;TECHNIQUE.md"   # evidências lidas do relatório
.\ese.ps1 approve nome-do-episodio audio-review --human --note "..."   # SOMENTE o usuário, depois de ouvir
.\ese.ps1 backup nome-do-episodio
python tools/voz.py --root . --episode episodios/<slug> --plan  # ElevenLabs: consulta local, sem gerar nem gastar
python tools/catalogo.py [--check]                  # regenera/confere o catálogo de estilos
.\ese.ps1 nobel status                            # série A Física do Nobel: contagens e próximo pendente
.\ese.ps1 nobel sync                              # atualiza catálogo por manifestos/checkpoints e hashes
.\ese.ps1 nobel check                             # confere estrutura e evidências sem produzir
```

`doctor` só consulta arquivos, versões e módulos. Não instala, renderiza, acessa TTS nem carrega Whisper.

**Série permanente A Física do Nobel.** Consultar [NOBEL-FISICA.md](NOBEL-FISICA.md) para pautas e diretrizes específicas; o catálogo é a fonte de verdade editorial, sem substituir as regras técnicas deste arquivo. Quando houver pedido de produção, `new <slug> --nobel <ID>` vincula a entrada, aplica o perfil curto vertical e registra o recorte em DECISOES.md. Para esta série, o usuário autorizou a seleção automática do estilo. `run` e `approve` pelo wrapper sincronizam o catálogo após sucesso; conclusão exige validação e entrega, e publicação exige URL explícita. A configuração inicial da série não inicia episódios. As entregas antigas preservam sua evidência histórica; alterações no motor compartilhado podem invalidar checkpoints, sem alterar os vídeos nem renovar aprovações.

## Ordem de produção

```text
direction → preflight → voice → voice-check → timeline
timeline ──→ events ──→ audio → audio-check → audio-review (humano)
timeline ──→ subtitles
events + subtitles → readcheck → proof → visual-review → render
render + audio + audio-review → master → final-asr → validate → deliver
```

O render é silencioso e espera a revisão visual/artística unificada; a audição humana bloqueia o `master`. O runner executa em sequência, sem paralelização.

## Direção (o que o TREATMENT.md precisa conter)

O preflight lê o tratamento e reprova se faltar algo. A direção decide a estrutura; o canal não impõe número de cenas nem de planos.

1. **Três estruturas** (títulos `## Estrutura A/B/C`) e a escolha justificada. Escrever antes de abrir o demo.
2. **Estudo do demo** (`## Estudo do demo`): estudar a evolução temporal, registrar de forma breve o que foi realmente observado e ao menos um instante representativo `m:ss`. Não há cota de seis instantes nem relatório separado obrigatório. `estudo-demo` é uma ferramenta auxiliar opcional. Comparar planos equivalentes em escala equivalente; declarar limites de observação e audição.
3. **Plano de planos** (`## Plano de planos`): lista de planos com `m:ss–m:ss`, escala (aberto, médio, close, detalhe), movimento de câmera e o que muda no quadro. **Cena é capítulo; plano é a unidade de direção.** Nenhum plano passa de 15 s sem a palavra "justificado" na linha. O limite é de canal.json; blocos expositivos longos precisam de transformação visual (zoom, corte de escala, revelação), não de parada.
4. **Adaptação ao formato** (`## Formato vertical|horizontal`): escala dos personagens e gestos decisivos, uso da área útil, zonas seguras, texto mínimo legível na prévia de 270 px de largura.
5. **Som e música** (`## Som e música`): relação voz/música decidida para este filme (não herdar valor fixo), onde a música lidera, silêncios, timbres escolhidos e por quê.
6. FACTS.md, exceções e a lista de `previous_episodes`.

`approve direction` exige `--read` de DIRECTOR.md, TECHNIQUE.md, STYLE.md e DEMO.md e roda esses checks do tratamento.

## Protótipo opcional por risco (10–15 s)

O fluxo padrão não exige protótipo. Registrar em DECISOES.md se há técnica desconhecida, gesto de alto risco ou pedido do usuário que justifique o teste. Não criar script e relatório de protótipo apenas para cumprir uma etapa.

Quando necessário, copiar os três objetos de `optional_steps.prototype` do template para a lista `steps` do manifesto e acrescentar `prototype-review` em `voice.deps` (somente bloqueio; manter `voice.cache.deps` existente). A configuração opcional não é executada automaticamente pelo runner. Inspecionar o trecho antes de produzir em escala; nunca registrar aprovação automática. Declarar os insumos conforme “Escopo do protótipo opcional” em Cache e retomada; usar entrada isolada quando possível. Reaproveitar o código no filme. Avaliações seguintes devem focar o trecho afetado, sem manter um protótipo amplo como dependência recorrente por conveniência. Audição continua pendente para o usuário.

## Aprovações e revisão unificada

| Aprovação | Etapa | Evidência exigida | Quem fecha |
|---|---|---|---|
| Técnica | `validate` | hashes, decodificação, loudness, ASR, checks oficiais reavaliados e checks do episódio | ferramentas |
| Visual e artística | `visual-review` | uma inspeção e um relatório: quadros, tiras, composição, atuação, câmera, ritmo, luz e comparação com a direção/demo; declarar cada tira inspecionada ou não inspecionada | agente |
| Sonora | `audio-review` | medições mais audição em celular e fone | **usuário** (`--human`); o agente só registra medições e deixa pendente |

Regras das revisões:

- Todo relatório de revisão tem as seções `## Evidências inspecionadas` e `## Não inspecionado`. Sem `--inspected`, o `approve` usa os arquivos citados na seção de evidências (caminho relativo ou nome único); não escrever script para montar o comando. Só aceita arquivos que existem e que cobrem os globs de `coverage` da etapa. Uma folha de `validation/folhas/` inspecionada cobre as imagens de que foi feita, enquanto não mudar. O estado guarda o hash de cada arquivo declarado.
- Gerar uma prova não é inspecioná-la. Código presente, parâmetro cumprido ou check de string não comprovam efeito percebido: a revisão descreve o que se vê e ouve.
- O que o agente não pode perceber (audição, timbre, mascaramento, emoção) fica `pending-human`. O agente registra medições (`approve` sem `--human` grava `agent-reviewed`) e pede ao usuário; nunca usa `--human` nem declara escuta.
- Mudar o relatório ou qualquer insumo depois da aprovação a invalida (SHA-256).
- Avisos de balanço (RMS, LUFS) pedem decisão contextual na revisão sonora; ASR e RMS não são audição.

## Consumo do agente (tempo e tokens)

1. **Esforço:** modelo e esforço são escolhidos pelo usuário para a sessão; o agente não os troca.
2. **Ferramentas existentes:** antes de improvisar Python/Node, usar `status`, `contexto`, `folha`, `approve` (lê o relatório), `audio-check` (balanço em `por_cena` e ocupação de fala) e `rastreio`. Lógica recorrente vai para script do episódio em `tools/`, declarado nos inputs, em vez de comandos inline repetidos.
3. **Inspeção e saídas:** usar folhas reduzidas (`folha`, `prototype/folha.jpg`); abrir quadro inteiro só para detalhes não visíveis nelas. Não reabrir imagens sem mudança (hashes em `validation/folhas/indice.json`). Mostrar resumos; filtrar JSON/logs com `Select-String`, `head` ou chaves específicas. `status` já é curto.

## Decisões que sobrevivem à compactação

- `DECISOES.md` do episódio é append-only. `decidir` grava na hora cada pedido do usuário, restrição, exceção, escolha de estilo/voz e avaliação pendente. Nunca deixar decisão só na conversa.
- `.claude/settings.json` registra hooks `PreCompact` e `SessionStart` (compact, resume, startup) que executam `tools/contexto.py` e injetam decisões, etapas não concluídas, pendências humanas e os inegociáveis. Em outros agentes, rodar `contexto` manualmente ao retomar.
- Depois de compactar, reler TREATMENT.md e os guias necessários; resumos não substituem STYLE.md nem DIRECTOR.md.

## O que o agente prepara por episódio

1. `new` cria diretórios, manifesto com perfil, lista vazia de falas e DECISOES.md. Não cria roteiro nem vídeo genérico.
2. Preencher `title`, `style`, `editorial_order`, `previous_episodes` (dois registros explícitos, inclusive externos), `exceptions` e `params` (inclusive `fps` e `fps_evidence`). Não usar mtime para ordem editorial.
3. Escrever TREATMENT.md (seção Direção), FACTS.md, roteiro e `lines.json`: lista de `{id,text,say?,voice?,rate?,pitch?}`. `text` é a fala exibida; `say` permite pronúncia sem mudar legendas. Definir rate explícito; cumprir a seção Direção, aprovar `direction` e rodar `preflight`.
4. Avaliar o risco e registrar a necessidade ou dispensa do protótipo; ativar e inspecionar somente quando justificado.
5. Criar index.html, src/, assets e scripts autorais. Declarar todo input real no manifesto: fontes, shaders, imagens, ferramentas, helpers e arquivos de comparação (nenhum scanner automático de imports). Reutilizar infraestrutura é permitido; composições, câmera, animação e partitura são próprias. Não copiar common.py antigo que calcule LIB por `../..`: usar LEMO_OPUSCAR_HOME ou config.
6. Executar até proof; inspecionar quadros e **todas** as tiras e aprovar `visual-review` com o relatório exigido em Aprovações. Executar `audio-check` e registrar medições em `audio-review`, pendente de audição humana. Seguir a Ordem de produção.
7. Inspecionar o MP4 final e registrar `deliver`. Avaliar cada transição em movimento, com contexto antes/depois, a partir do MP4 final; reutilizar o player disponível, sem criar outro validador. Registrar timestamps, o que foi visto e defeitos corrigidos no relatório final. Se reprodução contínua não estiver disponível, declarar a pendência e pedir essa inspeção ao usuário; tiras, blackdetect e quadros espaçados não aprovam continuidade. Nunca aprovar por mera existência de arquivos.

### Ferramentas compartilhadas e adaptadores autorais

Voz, ASR por tomada com cache, legendas, readcheck, master com cópia de vídeo, ASR final, medição do protótipo e validação técnica são compartilhados (tools/voz.py, tools/tecnico.py). Não reescrever por episódio. Não há perfis de verificação por episódio: o perfil vem de canal.json e `exceptions`.

| Ferramenta | Contrato |
|---|---|
| tecnico.py preflight | Diagnóstico seguro, perfil, FPS do estilo, catálogo de estilos e TREATMENT.md; gera validation/preflight.json. Incompatibilidade bloqueia a produção, sem modificar estilo ou validador |
| tecnico.py estudo-demo | Registra os dados temporais do demo (fala, eventos, stills) e a ocupação de fala dele e do episódio em validation/estudo-demo.json |
| tools/prototype.py (autoral, opcional) | Gera prototype/prototype.mp4 de 10–15 s, no formato e FPS do episódio |
| tecnico.py prototype-check (opcional) | Mede e extrai os quadros do protótipo para inspeção |
| tecnico.py voice-check | ASR pt por tomada, similaridade ≥ 0,92, dígitos e critical_terms; takes-asr.json e words-pt.json. Não alterar ciência para satisfazer ASR |
| make_timeline.py (autoral) | Tomadas e timeline real, plano de vinheta; timeline.json, outro.json, audio/narracao-raw.wav. Cada cue tem t0, speech_end (fim real da fala), t1 e text. `scenes` são capítulos contíguos; quantidade vem da direção |
| make_audio.py (autoral) | Lê eventos, produz stems e mix; não reescreve timeline nem tomadas |
| tecnico.py audio-check | tools/audio_check.py: cenas contíguas, duração no perfil, duração dos cinco WAVs, amostras finitas, clipping, RMS relativo em t0/speech_end e loudness/true peak da mix. Não executa ASR nem audição |
| tecnico.py subtitles / readcheck / master / final-asr | SRT sem cues inválidos ou menores que 1,8 s; readcheck oficial; duas passagens de loudnorm sem recodificar o vídeo; transcrição de voz e mix pós-AAC |
| proof.py (autoral) | quadros-estilo reais, dois por cena, comparação com demo e dois anteriores, **strips/*.jpg** de 0,1–0,2 s nos gestos críticos e trocas |
| tecnico.py validate | Verificadores oficiais sem alteração, reavaliação por perfil e FPS, depois tools/validate_extra.py do episódio; technical-checks.json |
| tools/validate_extra.py (autoral) | Stems, cues, determinismo, strips, requisitos do estilo e do canal; poster.jpg, VALIDATION.md, validation/extra-checks.json `{"mp4_sha256","checks":[{name,ok,evidence}]}`. Nunca inventar checks aprovados |

Entregáveis adicionais (CREDITS, REBUILD.md, provas de movimento) continuam obrigatórios. O template organiza o processo; não comprova ciência, originalidade nem qualidade de som.

### Narração ElevenLabs (opcional)

A etapa `voice` usa tools/voz.py; `params.voice_provider` seleciona `edge` ou `elevenlabs`. Sem esse campo, episódios antigos preservam o Edge. Para novos episódios, config/canal.json define ElevenLabs com Carla (`oJebhZNaPllxk6W0LSBA`), escolhida pelo usuário após contratar o plano pago; novas gerações ficam bloqueadas até autorização de consumo. Configuração por episódio:

```json
"voice_provider": "elevenlabs",
"voice": "<VOICE_ID escolhido pelo usuário>",
"elevenlabs": {
  "model_id": "eleven_multilingual_v2",
  "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "speed": 1.0},
  "max_new_characters": 0
}
```

- A chave vem de `ELEVENLABS_API_KEY` no processo ou no ambiente do usuário do Windows, nunca de arquivos do episódio. Não imprimir nem incluir em manifesto, cache ou relatórios.
- Antes de gerar, executar `--plan`, mostrar os caracteres novos e pedir autorização de consumo ao usuário. Só então definir `max_new_characters` para o lote autorizado; zero permite apenas reaproveitar cache. O teto é de caracteres novos por execução, não de créditos nem cota mensal. A cobrança depende do modelo e da voz; limitar também a chave no painel da ElevenLabs. Não gerar comparações/amostras extras sem pedido.
- Cada fala admite `voice` (ID ElevenLabs), `say` e `elevenlabs_voice_settings`. `rate`/`pitch` são do Edge: os valores globais não afetam ElevenLabs e overrides por fala são rejeitados; usar `voice_settings.speed` para velocidade. Não trocar voz ou modelo automaticamente quando houver erro.
- O cache compartilha MP3s por texto falado, voz, modelo e ajustes. Falas idênticas custam uma requisição; alterações no orquestrador não recompram a mesma fala. A versão da conversão e do FFmpeg identificam o WAV derivado. Preservar o MP3 evita nova cobrança se a conversão local falhar. A chave não participa da identidade.
- O contrato permanece `audio/voice/<id>.wav` (PCM 16 bit, mono, 24 kHz; silêncio das pontas aparado), `dur.json` e `validation/voice-usage.json`. Seguem voice-check, timeline e aprovação sonora humana. Declarar provedor, voz e materiais em CREDITS/REBUILD.
- Sem retry cego: respostas de erro param a etapa. Em timeout ou resultado remoto incerto, um marcador `.pending.json` bloqueia nova cobrança; conferir histórico/consumo antes de removê-lo. A existência de áudio não aprova conteúdo nem som.
- Para tornar ElevenLabs padrão em episódios futuros, definir `voice_provider`, `voice` e `elevenlabs` em config/canal.json depois da escolha do usuário. `new` copia esses valores. Não migrar episódios existentes automaticamente; ao optar neles, acrescentar `voice_provider` e `elevenlabs` a `voice.cache.params` e `validation/voice-usage.json` a outputs, mantendo os demais insumos e renovando as etapas/revisões afetadas.

### Thumbnail (todo episódio novo)

Entregar `thumbnail.jpg` junto com o MP4, sem novo pedido; não acrescentar automaticamente a episódios já entregues.

1. **Formato:** o do vídeo, lido de `params.width`/`params.height` em episode.json: Shorts 1080×1920 (9:16), horizontal 1280×720 (16:9) ou proporção configurada.
2. **Estilo e composição:** seguir STYLE.md (cor, tipografia e materiais). Renderizar imagem própria com o código do episódio (página e `still.mjs` ou `tools/thumbnail.*`), recompondo o momento mais impactante para leitura em miniatura. Usar personagens, cenários e recursos do vídeo; não inventar acontecimentos, gerar imagem fotorrealista nem apenas extrair um quadro.
3. **Logo:** oficial E SE...? em `{lib}/assets/branding/logo-ese.png` (RGBA 1254×1254, somente leitura; não redesenhar nem distorcer), declarado nos inputs, com largura de 15% da imagem. Na vertical, à direita do assunto, na área central segura, sem encostar no rodapé: referência x = largura − tamanho do logo − 12% da largura; y = 64% da altura (1080×1920: x=788, y=1229, 162×162). Manter inteiro no recorte quadrado central e em y=250–1440 nos Shorts; ajustar se cobrir o assunto. Nos outros formatos, margem interna mínima de 5% da largura e conferência dos recortes pertinentes.
4. **Texto:** `title` de episode.json sem reescrever; se não começar com “E se”, prefixar “E SE”. Destacar “E SE”; restante com quebras/tamanhos livres, sem limite de palavras. Usar caixa alta quando o estilo pedir, sua tipografia, contraste e legibilidade a ~270 px de largura.
5. **Validação:** registrar resolução/proporção iguais às do vídeo, ausência de artefatos, posição/tamanho/margem do logo em pixels, texto conforme item 4, legibilidade reduzida e coerência com personagens, cenário e acontecimento do vídeo. Na vertical, gerar recortes centrais 2:3, 3:4 e 1:1 a ~270 px de largura: logo inteiro, sem cobrir o assunto. São provas conservadoras, sem garantia de todos os layouts. Nos Shorts, evitar texto e assunto principal no topo < 250 px e base > 1440 px. Incluir checks com evidência em `tools/validate_extra.py` e inspeção em `validation/final-review.md`.
6. **Entrega:** JPEG com qualidade ≥ 90 na pasta do episódio; listar logo e recursos em CREDITS e REBUILD.md. Não substitui `poster.jpg`, extraído do MP4 pela validação.

### Abertura com o título "E se...?" (todo vídeo)

Exibir o título nos primeiros segundos da cena 1, junto com gancho, voz e primeira imagem, sem cartela que os atrase. Usar o texto definido no item Texto da thumbnail, com tipografia e escrita do estilo, zonas seguras e readcheck. Descrevê-lo no plano de planos da cena 1 em TREATMENT.md.

### YouTube e TikTok: dados para publicação (todo episódio novo)

Todo vídeo novo entrega `youtube.md` na pasta do episódio, junto com o MP4, sem precisar de pedido a cada vez. O arquivo reúne os dados do YouTube e uma seção própria para o TikTok. O usuário copia e cola direto na plataforma, então cada campo fica sozinho num bloco ` ```text `, sem marcação. Modelo dos campos do YouTube: `episodios/guerra-nuclear-mundial/youtube.md`; acrescentar os campos do TikTok definidos abaixo. Episódios já entregues não são alterados automaticamente.

1. **`## Título`:** o `title` do episode.json, sem reescrever (≤ 100 caracteres).
2. **`## Descrição`** (≤ 5000 caracteres, português do Brasil, sem "<" nem ">"):
   - abertura de uma ou duas frases com a pergunta do vídeo e o gancho;
   - resumo do que o vídeo mostra, fiel à narração e ao FACTS.md;
   - as mesmas ressalvas científicas da narração (estimativa × observação × ficção, cenário e fonte de cada número citado);
   - aviso de simulação ou ficção quando houver;
   - a pergunta final do vídeo, convidando para os comentários;
   - `FONTES`: as referências principais com link, todas já registradas em FACTS.md ou CREDITS (doi ou URL);
   - `CRÉDITOS`: resumo do CREDITS (voz sintética, músicas, dados e materiais de terceiros com licença);
   - de 3 a 6 hashtags no fim, incluindo `#ESE` e, em vertical, `#Shorts`.
   - Capítulos (`0:00 …`) só em vídeo horizontal com pelo menos 3 capítulos de 10 s ou mais, tirados de `chapters.ffmeta`; Shorts não exibem capítulos.
3. **`## Tags`:** lista separada por vírgulas, ≤ 500 caracteres.
4. **`## Ao publicar`:** público (criança ou não), divulgação de conteúdo alterado ou sintético (exigida só para conteúdo realista que possa enganar; informar a decisão), categoria sugerida e o arquivo de legendas a enviar.
5. **Validação:** rodar `python tools/check_youtube.py episodios/<slug>` antes de deliver; resultado em `validation/youtube-checks.json`. O check confere formato e limites; o conteúdo continua sendo responsabilidade da revisão final. `youtube.md` e `validation/youtube-checks.json` entram nos inputs de deliver. Não usar linguagem de clickbait que contradiga as ressalvas do vídeo.

Ao final do mesmo arquivo, incluir obrigatoriamente os dados do TikTok:

6. **`## TikTok — Legenda`:** um bloco `text` pronto para copiar, em português do Brasil, com a pergunta/gancho do episódio, resumo curto e fiel ao vídeo, ressalvas científicas indispensáveis e a pergunta final para os comentários. Incluir aviso de simulação ou ficção quando houver. Fechar com 3 a 6 hashtags pertinentes, incluindo `#ESE`; não transportar automaticamente `#Shorts`, tags separadas por vírgulas ou capítulos do YouTube. Manter as atribuições exigidas pelas licenças dos materiais usados e usar somente fontes já registradas em FACTS.md ou CREDITS.
7. **`## TikTok — Ao publicar`:** um bloco `text` com o arquivo de vídeo a enviar, `thumbnail.jpg` como referência de capa (ou o instante do vídeo escolhido para a capa), orientação sobre legendas e a decisão sobre divulgação de conteúdo sintético ou simulado. Registrar qualquer adaptação necessária de formato ou duração, sem declarar que uma versão alternativa foi produzida se ela não existe.
8. **Revisão dos dados do TikTok:** conferir a presença dos dois campos, a fidelidade ao episódio, as ressalvas, os créditos e as hashtags na revisão final. `check_youtube.py` verifica os campos do YouTube; seu resultado não comprova a revisão dos dados do TikTok.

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
- **Render:** `deps: ["visual-review"]` é obrigatório; `cache.deps: []` separa aprovação e conteúdo. Alterar só o relatório artístico exige nova inspeção/aprovação e bloqueia render, master, validação e entrega. Renovada a aprovação com insumos visuais idênticos, render, master e ASR podem ser reutilizados; renovar a revisão de entrega, que consome o relatório. Os inputs/escopos do render incluem código, timeline, parâmetros, ferramentas e recursos visuais, inclusive código, configuração, fonte e logo da vinheta e recursos adicionais da página, mesmo já declarados em proof ou prototype.
- **Revisões `audio-review` e `visual-review`:** `cache.deps: []`. A identidade é o conjunto de arquivos revisados (stems e medições; provas, tiras e `validation/proof-index.json`, que traz os hashes das fontes), mais o relatório e o tratamento; as dependências só bloqueiam. Registrar uma decisão com `decidir` reabre a direção, mas, renovada a direção e refeitas as etapas automáticas, a audição humana e a revisão visual continuam válidas se aqueles arquivos não mudaram. Qualquer mudança neles invalida a revisão.
- **Master:** depende de `render`, `audio` e `audio-review`; só os dois primeiros entram em `cache.deps`. Não lê nem inclui o relatório sonoro nos inputs. Alterar o relatório bloqueia avanço até nova audição humana; depois, master e ASR podem ser reutilizados. `validate` mantém o relatório nos inputs porque o adaptador autoral pode consumi-lo; renovar validação e entrega.
- A separação também permite repetir preflight sem regenerar tomadas quando a voz não mudou. Revisões que participem da identidade podem propagar invalidação mesmo com mídia idêntica.
- Mudanças restritas à mix e insumos exclusivos de áudio não invalidam vídeo silencioso, mas exigem nova revisão sonora. Parâmetros de master, como `params.lufs`, não invalidam etapas visuais. Configurações completas e motor comum podem invalidar todo o fluxo; timeline pode invalidar as cenas seguintes.
- Saídas alteradas manualmente ficam stale: corrigir o script ou registrar nova etapa explícita. Não editar scripts durante execução. Render invalidado é refeito inteiro; não há render incremental por segmento.

### Escopo do protótipo opcional

Usar `inputs` de episode.json, sem outro cache. O template inclui conservadoramente `index.html`, toda a pasta `src`, script autoral, falas e ferramentas. Só restringir arquivos/globs após conferir módulos carregados, imports transitivos/dinâmicos, helpers, assets, fontes, shaders, configurações, dados e tudo que `tools/prototype.py` lê, com parâmetros e ambiente. Cenas posteriores importadas pela página também são insumos. Uma entrada dedicada pode isolar o trecho: substituir `index.html` pelo arquivo aberto e incluir recursos consumidos fora de `src`.

Sem cobertura completa, manter entradas amplas; rastreio geral não comprova cobertura por etapa. `preflight` participa da identidade do protótipo. Excluir um arquivo só evita invalidação se ele também estiver fora dos insumos das dependências de conteúdo. Mudança declarada invalida protótipo e bloqueia checks/revisão; renová-los mesmo com mídia regenerada idêntica. A voz usa `prototype-review` como bloqueio, sem incluí-lo na identidade das tomadas.

### Episódios existentes

O template atual vale para novos episódios. Não migrar automaticamente manifestos, estados, etapas, escopos ou aprovações antigos nem acrescentar protótipo, artistic-review ou pendência humana retroativamente. Manifestos sem `cache` mantêm todos os parâmetros, ambiente e arquivos Python compartilhados na identidade. Episódios com `tools/profile_checks.py` próprio continuam com ele; novos usam canal.json e `exceptions`.

Mudanças em ferramentas e motor comum, inclusive mensagens de contexto em pipeline.py, podem invalidar checkpoints antigos, preservando arquivos produzidos. Nunca renovar aprovações automaticamente. Adotar escopos seletivos exige conferir os insumos reais dos scripts, atualizar explicitamente o manifesto e renovar revisões pertinentes; até lá, manter escopos e invalidação existentes.

### ASR e operação

ASR usa `cache/asr` por hash do áudio, opções, versão faster-whisper e checksum do resultado. Modelo padrão `small`, ajustável em `params.asr_model`; registrar vocabulário científico em `params.asr_prompt`. A primeira produção pode baixar Whisper se ausente; doctor e testes não baixam. Operação estritamente offline exige modelo local existente declarado nos inputs. ASR não substitui audição.

Logs completos: `logs/<etapa>-<id>.log`; métricas: `logs/history.jsonl`. `production-state.json` é substituído atomicamente a cada etapa. Falhas exibem até 12 linhas/2400 caracteres finais do log; diagnosticar antes de repetir. Em timeout/interrupção, o runner encerra seu grupo de subprocessos, sem encerrar outras produções.

Não há troca automática de modelos, chamadas ao Codex/Claude ou estimativa de tokens; execução local não exige novas decisões do modelo. Cache reduz processamento repetido, mas não há redução de tokens aferida. Regressões usam o grafo real do template com arquivos/checkpoints sintéticos temporários, sem renderizar vídeos nem registrar aprovações de produção.

## Backup e portabilidade

`backup` inclui TODO o episódio (fontes, estado, relatórios, tomadas e MP4) em backups/, sem tocar no Lemo. É uma cópia local, não proteção contra perda do disco. Copie o ZIP para outro dispositivo/local e verifique a restauração. Backup não inclui modelos Python/browser nem a biblioteca Lemo: config e REBUILD devem registrar dependências.

O motor é Python padrão; o wrapper é compatível com Windows PowerShell 5.1. Configuração de caminhos fica fora dos episódios; fontes e comandos podem ser usados por Codex e Claude Code. Não instalar dependências automaticamente. Não promete portabilidade do render entre GPUs/fontes/versões sem nova validação.
