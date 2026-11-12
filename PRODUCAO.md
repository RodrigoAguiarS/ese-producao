# Seu fluxo de produção

Abra **G:\ese-producao** como projeto no IntelliJ/Codex/Claude Code. Pode adicionar a pasta do Lemo como referência de leitura. Continue enviando o prompt habitual, com tema, roteiro, estilo e observações. AGENTS.md e CLAUDE.md encaminham os agentes para este fluxo.

**Uso simples:** você pode fornecer somente o tema. O agente desenvolve pesquisa, roteiro e direção, prepara o episódio e conduz as etapas. Os comandos abaixo são a interface operacional do agente; você não precisa executá-los a cada produção. Pedidos de análise não iniciam produção.

## Limites e fontes oficiais

O Lemo existente e seus episódios não são alterados. Configuração local em config/ambiente.local.json; padrões operacionais em config/canal.json. A configuração não substitui nem enfraquece os guias originais. Consulte os documentos pelo caminho lemo_root, sem copiar seu conteúdo para cada prompt.

| Etapa | Ler |
|---|---|
| Entrada | AGENTS.md do Lemo, brief atual; procurar estilos pessoais conforme a regra oficial |
| Seleção | output/CATALOGO-ESTILOS-E-SE.md; styles/README.md se necessário; registros e provas dos dois episódios anteriores |
| Planejamento | output/PROMPT-MESTRE-E-SE.md, output/QUALITY-GUIDELINES-E-SE.md, DIRECTOR.md pertinente e STYLE.md escolhido **inteiro** |
| Técnica | Após TREATMENT.md: DEMO.md e somente módulos técnicos necessários; TECHNIQUE.md e core/README.md nas seções usadas; README da vinheta |
| Execução | episode.json, estado atual e fontes da etapa; scripts executam o restante |
| Revisão | DIRECTOR.md §11, diretrizes do canal, invariantes, imagens reais, tiras críticas e comparações exigidas |
| Retomada | status, TREATMENT.md e decisões/pendências; abrir somente logs pertinentes; sessão nova carrega novamente as regras necessárias |

Não aplicar automaticamente defaults conflitantes: STYLE.md prevalece nas invariantes/FPS; documentar divergências de loudness e validação para decisão explícita. O validador oficial da vinheta atualmente fixa 30 fps; não fingir aprovação com outro FPS nem alterar o estilo para passar. Episódios antigos não são modernizados automaticamente.

## Comandos

Executar na pasta de produção, em PowerShell:

```powershell
.\ese.ps1 doctor
.\ese.ps1 new nome-do-episodio
.\ese.ps1 list
.\ese.ps1 status nome-do-episodio
.\ese.ps1 run nome-do-episodio proof --dry-run
.\ese.ps1 approve nome-do-episodio direction --note "Tratamento, fatos, estilo e exceções conferidos; detalhes no tratamento."
.\ese.ps1 run nome-do-episodio preflight
.\ese.ps1 run nome-do-episodio proof
# Inspecionar as provas e escrever validation/visual-review.md antes:
.\ese.ps1 approve nome-do-episodio visual-review --note "Provas e comparação inspecionadas; resultado documentado no relatório visual."
.\ese.ps1 run nome-do-episodio audio-check
# Inspecionar mix, stems e medições; escrever validation/audio-review.md antes:
.\ese.ps1 approve nome-do-episodio audio-review --note "Medições e evidências sonoras inspecionadas; alcance da audição e avisos documentados."
.\ese.ps1 run nome-do-episodio validate
# Inspecionar o MP4 final, som, relatórios e escrever validation/final-review.md antes:
.\ese.ps1 approve nome-do-episodio deliver --note "Revisão final documentada, com limitações e evidências dos checks."
.\ese.ps1 backup nome-do-episodio
```

`doctor` apenas consulta arquivos, versões e presença de módulos/browser. Não instala, renderiza, acessa TTS nem carrega Whisper. Ajuste os caminhos no JSON se mover as ferramentas. A configuração atual usa o Python já existente do Lemo para execução, sem instalar ou modificar pacotes. Não execute setup.sh deps como diagnóstico.

## Ordem de produção

O template revisão 2 usa esta sequência lógica:

```text
direction → preflight → voice → voice-check → timeline
timeline ──→ events ──→ audio → audio-check → audio-review
timeline ──→ subtitles
events + subtitles → readcheck → proof → visual-review
visual-review + audio-review → render → master → final-asr → validate → deliver
```

As provas visuais e o áudio podem ser preparados separadamente após seus insumos estarem prontos, mas o runner atual executa em sequência, sem paralelização automática.

`preflight` antecipa incompatibilidades conhecidas: ferramentas presentes, estilo definido, formato/FPS e planejamento compatíveis com os validadores oficiais. Não renderiza, instala, acessa TTS nem carrega modelos. Não substitui a pesquisa, a conferência de licenças, a leitura do estilo ou a validação final.

O render aguarda as revisões visual e sonora. São inspeções do agente, não pedidos automáticos de aprovação ao usuário. Storyboard solicitado pelo usuário continua exigindo sua aprovação explícita.

## O que o agente prepara por episódio

1. `new` cria somente diretórios, manifesto e lista vazia de falas. Não cria roteiro, desenho nem um vídeo genérico.
2. Preencher `title`, `style` (slug oficial), `editorial_order`, `previous_episodes` (dois registros explícitos, inclusive externos), `exceptions` e `params` em episode.json. Não usar mtime para ordem editorial. O histórico antigo continua acessível pelos registros originais em output/.
3. Escrever TREATMENT.md com três estruturas e escolha, FACTS.md, roteiro e `lines.json`: lista de `{id,text,say?,voice?,rate?,pitch?}`. `text` é a fala exibida; `say` permite pronúncia sem mudar legendas. Não usar speed: definir rate explícito. Após a revisão de direção, executar `preflight` antes da geração de voz e das etapas caras.
4. Estudar apenas a técnica do demo depois do tratamento e criar index.html, src/, assets e scripts autorais. Declarar todo input real no manifesto: fontes, shaders, imagens, ferramentas importadas e arquivos de comparação. Os caminhos de exemplo são um ponto de partida, não um scanner automático de imports.
5. Implementar os adaptadores locais listados abaixo. Reutilizar infraestrutura é permitido; composições, câmera, animação e partitura são próprias. Não copiar common.py antigo que calcule LIB por `../..`: usar LEMO_OPUSCAR_HOME ou config.
6. Executar até proof, inspecionar e registrar visual-review. Executar audio-check e registrar audio-review antes do render. No relatório sonoro, relacionar os avisos às decisões de mixagem e documentar o que foi ouvido, em que dispositivo e quais limitações permanecem. Não chamar medição ou ASR de audição.
7. Executar até validate, inspecionar o arquivo final e registrar deliver. Nunca aprovar por mera existência de arquivos nem alegar escuta humana indisponível. Se faltar inspeção obrigatória, manter a pendência explícita.

### Ferramentas compartilhadas e adaptadores autorais

Voz, ASR por tomada com cache, legendas, readcheck, master com cópia de vídeo e ASR final são ferramentas compartilhadas prontas em tools/voz.py e tools/tecnico.py. Não reescrever essas ferramentas por episódio. A validação técnica compartilhada chama os verificadores oficiais e exige o relatório complementar do episódio. O template contém etapas bloqueadas até os arquivos reais existirem; não há scripts vazios que retornam sucesso.

| Ferramenta | Contrato |
|---|---|
| Compartilhada: tecnico.py preflight | Reutilizar o diagnóstico seguro e verificar compatibilidade conhecida antes de TTS/render; gerar validation/preflight.json com checks reais e limitações. Incompatibilidades bloqueiam a produção, sem modificar estilo ou validador. |
| Compartilhada: tecnico.py voice-check | ASR pt por tomada, comparação ≥ 0,92, dígitos e critical_terms opcionais em lines.json; gerar takes-asr.json e words-pt.json. `asr` permite expectativa alternativa só após diagnóstico documentado. Números escritos/falados podem exigir conferência; não alterar ciência para satisfazer ASR. |
| make_timeline.py | Montar tomadas e timeline real, 8 a 12 cenas, plano de vinheta; gerar timeline.json, outro.json e audio/narracao-raw.wav. Cada cue deve conter t0, speech_end (fim real da fala), t1 (fim da legenda) e text. Não usar o fim da legenda como estimativa silenciosa de speech_end. |
| make_audio.py | Ler eventos exportados, produzir stems e mix originais; não reescrever timeline nem tomadas |
| Compartilhada: tecnico.py audio-check | Implementação em tools/audio_check.py: verificar 8 a 12 cenas contíguas e duração de 90–120 s, duração dos cinco WAVs, amostras finitas, clipping e presença de voz/mix; medir RMS relativo nos mesmos intervalos t0/speech_end e loudness/true peak da mix antes do master. Gerar validation/audio-checks.json, com hashes e avisos. Referências de balanço exigem revisão contextual, não aprovação sonora automática. Não executa ASR nem audição. |
| Compartilhada: tecnico.py subtitles | Gerar <slug>.srt a partir da timeline; recusar cues inválidos, sobrepostos ou menores que 1,8 s |
| Compartilhada: tecnico.py readcheck | Chamar core/render/readcheck.mjs, propagar falha e salvar validation/readcheck.json com o resultado verdadeiro |
| proof.py | Gerar 3 quadros reais, dois por cena e comparação demo/dois anteriores; style-proof.jpg, contact-sheet.jpg e comparacao.jpg |
| Compartilhada: tecnico.py master | Duas passagens de loudnorm, recusar vídeo incompatível em vez de converter silenciosamente; copiar H.264 e produzir MP4, capítulos e mix-final-aac.wav |
| Compartilhada: tecnico.py final-asr | Transcrever voz e mix pós-AAC com cache e hashes; gerar full-transcriptions.json e conferir divergências |
| Compartilhada: tecnico.py validate | Exigir transcrições atuais, chamar validate_integration.py e check_layout.mjs oficiais e depois tools/validate_extra.py do episódio; gerar technical-checks.json |
| tools/validate_extra.py autoral | Conferir stems, cues, determinismo, strips e demais requisitos do estilo/canal, gerar poster.jpg, VALIDATION.md e validation/extra-checks.json no formato {"mp4_sha256":"...","checks":[{"name":"...","ok":true,"evidence":"..."}]}; retornar falha se faltar evidência. Nunca inventar checks aprovados. |

Entregáveis adicionais (CREDITS, REBUILD.md, provas de movimento e revisão cinematográfica) continuam obrigatórios conforme os guias. As provas e adaptações variam por estilo. O template organiza o processo; não comprova automaticamente ciência, originalidade ou qualidade de som.

### Thumbnail (todo episódio novo, decisão do usuário em 2026-11-11)

Todo vídeo novo entrega `thumbnail.jpg` na pasta do episódio, junto com o MP4, sem precisar de pedido a cada vez. Episódios já entregues não recebem thumbnail automaticamente.

1. **Formato:** o mesmo do vídeo, lido de `params.width`/`params.height` do episode.json: Shorts 1080×1920 (9:16), horizontal 1280×720 (16:9) ou outra proporção configurada para o episódio.
2. **Estilo:** o mesmo STYLE.md do episódio (`pixel-rpg`, `iso-infographic`, `hologram-hud` etc.), com suas invariantes de cor, tipografia e materiais.
3. **Composição:** imagem própria, renderizada com o código do episódio (página e `still.mjs` ou script autoral `tools/thumbnail.*`), a partir do momento mais impactante do vídeo. Reutilizar personagens, cenários e recursos do próprio episódio. Não inventar acontecimentos que o vídeo não mostra nem gerar imagem fotorrealista. Não é um quadro qualquer do MP4: recompor enquadramento e destaque para leitura em miniatura.
4. **Logo (posição corrigida pelo usuário em 2026-11-11):** logo oficial E SE...? em `{lib}/assets/branding/logo-ese.png` (PNG RGBA 1254×1254; somente leitura, sem redesenhar nem distorcer), com largura de 15% da largura da imagem. Em thumbnails verticais, colocar à direita do assunto, dentro da área central segura, nunca encostado no rodapé: referência inicial x = largura − tamanho do logo − 12% da largura; y = 64% da altura (em 1080×1920: x=788, y=1229, tamanho 162×162). O logo inteiro deve permanecer dentro do recorte quadrado central e da faixa y=250–1440 em Shorts; ajustar a composição se cobrir o assunto. Em outros formatos, usar posição interna com margem mínima de 5% da largura e conferir os recortes de exibição pertinentes. Declarar o arquivo nos inputs. Essa regra substitui o canto inferior direito com margem de 5%, que deixou o logo cortado no cartão mostrado pelo usuário.
5. **Texto (alterado pelo usuário em 2026-11-11):** "E SE" seguido do título do vídeo, tirado de `title` no episode.json, sem reescrever: se o título já começa com "E se", usar o título inteiro; se não, prefixar "E SE". "E SE" em destaque; o restante pode quebrar em linhas e ter tamanhos diferentes, sem limite de palavras. Caixa alta quando o estilo pedir. Legível em miniatura (conferir reduzida a ~270 px de largura), com contraste e impacto, na tipografia do estilo.
6. **Validação:** conferir e registrar resolução e proporção iguais às do vídeo, ausência de artefatos, posição, tamanho e margem do logo medidos em pixels, texto igual a "E SE" + título do episode.json, legibilidade reduzida e coerência com o episódio (personagens, cenário e acontecimento existem no vídeo). Em thumbnails verticais, gerar prévias com recorte central 2:3, 3:4 e 1:1, reduzidas a cerca de 270 px de largura, e confirmar que o logo permanece inteiro, sem cobrir o assunto; esses recortes são provas conservadoras, não garantia de todos os layouts das plataformas. Incluir esses checks com evidência em `tools/validate_extra.py` e a inspeção em `validation/final-review.md`. Em Shorts, evitar texto e sujeito principal nas faixas de interface (topo < 250 px, base > 1440 px).
7. **Entrega:** `thumbnail.jpg` (JPEG, qualidade ≥ 90) na pasta do episódio; listar em CREDITS e REBUILD.md o logo e os recursos usados. A thumbnail não substitui `poster.jpg`, que continua sendo extraído do MP4 pela validação.

## Cache e retomada

`run episodio etapa` já retoma por padrão: executa as dependências, reutiliza etapas com insumos e saídas idênticos e para no primeiro erro ou revisão pendente. Não é necessário --Resume. `--dry-run` e status são consultas e não escrevem estado. Etapas running após interrupção nunca contam como concluídas; locks do sistema operacional são liberados quando o processo termina.

Cache de etapa é **local ao episódio** e verificado por SHA-256. O cache em cache/voice é somente de tomadas técnicas, com texto falado, voz, rate, pitch, gerador e versão FFmpeg. As falas aprovadas são copiadas para o episódio. A remoção do cache não remove os arquivos entregues.

### Escopo por etapa (template revisão 2)

Cada etapa nova declara `cache.params`, `cache.env` e `cache.manifest`: listas das chaves de parâmetros, ambiente local e metadados editoriais que consome. Ferramentas e helpers utilizados devem constar em `inputs`; arquivos com placeholders e comandos expandidos também entram no cálculo. O motor (`pipeline.py` e `cache.py`) continua sendo insumo comum de todas as etapas.

Exemplo de uma etapa visual:

```json
"cache": {
  "params": ["width", "height", "fps"],
  "env": ["node", "browser", "ffmpeg"],
  "manifest": [],
  "deps": ["visual-review"]
}
```

`deps` da etapa sempre bloqueia a execução enquanto qualquer dependência estiver inválida. `cache.deps`, quando informado, é o subconjunto que também altera a identidade do resultado. O render depende de `visual-review` **e** `audio-review`, mas somente a revisão visual entra em `cache.deps`. Assim, uma mudança sonora exige nova revisão antes de prosseguir e permite reutilizar o vídeo silencioso depois dela, se os insumos visuais não mudaram. A mesma separação impede que a repetição de um preflight, sem mudança da voz, regenere tomadas.

Sem `cache.deps`, todas as dependências entram na identidade. Não excluir uma dependência que altere o conteúdo produzido. Ao adaptar um script autoral, acrescentar os parâmetros, metadados, ferramentas e recursos que ele efetivamente lê. O template não descobre imports nem acessos a parâmetros automaticamente.

As listas selecionam chaves inteiras. Se um input aponta para um arquivo de configuração completo ou uma pasta, qualquer alteração naquele conjunto invalida a etapa. Isso mantém a segurança, mas é mais conservador do que declarar arquivos específicos. Versões instaladas não são monitoradas continuamente: repetir o diagnóstico e renovar as etapas afetadas após alterações externas do ambiente.

### Compatibilidade com episódios existentes

Manifestos sem o campo `cache` preservam o cálculo conservador anterior: todos os parâmetros, ambiente e arquivos Python compartilhados participam da identidade. Nenhum manifesto antigo recebe etapas ou escopos automaticamente. Mudanças no código das ferramentas podem invalidar checkpoints antigos de forma legítima, exigindo reexecução ou nova inspeção; os arquivos do episódio não são apagados nem migrados.

O template revisão 2 vale para novos episódios. Adotar as novas etapas num episódio existente exige atualização explícita do manifesto, declaração completa dos insumos e renovação das revisões pertinentes. Não copiar escopos seletivos para scripts antigos sem conferir o que eles consomem.

ASR usa cache/asr com hash do áudio, opções, versão faster-whisper e checksum do resultado. O modelo `small` é o padrão, podendo ser ajustado por params.asr_model; params.asr_prompt deve registrar vocabulário científico pertinente. A primeira execução de produção pode baixar o modelo Whisper se ele não existir localmente; doctor e os testes não baixam. Para operação estritamente offline, usar pasta de modelo existente e declará-la nos inputs. A saída ASR não equivale à audição subjetiva.

No template revisão 2, mudança restrita à mix e aos insumos exclusivos de áudio não invalida o vídeo silencioso após a nova revisão sonora. Parâmetros de master, como `params.lufs`, também não invalidam as etapas visuais. Mudanças em configurações completas consumidas pela direção ou no motor comum ainda podem invalidar o fluxo inteiro. Mudança na timeline pode invalidar todas as cenas seguintes. Alterar saídas manualmente as torna stale; corrigir o script ou registrar nova etapa explícita. Não editar scripts no meio de uma execução.

Logs completos: logs/<etapa>-<id>.log. Métricas de execução e cache: logs/history.jsonl. production-state.json é substituído atomicamente após cada etapa. Falhas exibem até 12 linhas/2400 caracteres do fim do log. Não há retry cego. O runner encerra seu grupo de subprocessos em timeout/interrupção; não encerra processos de outras produções.

Não há render incremental por segmento nesta versão: o render oficial continua completo quando invalidado. Não há troca automática de modelos, chamadas ao Codex/Claude ou estimativa de tokens. High é recomendado para direção/QA difícil; Medium para implementação delimitada; execução local não precisa de novas decisões do modelo.

## Backup e portabilidade

`backup` inclui TODO o episódio (fontes, estado, relatórios, tomadas e MP4) em backups/, sem tocar no Lemo. É uma cópia local, não proteção contra perda do disco. Copie o ZIP para outro dispositivo/local e verifique a restauração. Backup não inclui modelos Python/browser nem a biblioteca Lemo: config e REBUILD devem registrar dependências.

O motor é Python padrão; o wrapper é compatível com Windows PowerShell 5.1. Configuração de caminhos fica fora dos episódios; fontes e comandos podem ser usados por Codex e Claude Code. Não instalar dependências automaticamente. Não promete portabilidade do render entre GPUs/fontes/versões sem nova validação.
