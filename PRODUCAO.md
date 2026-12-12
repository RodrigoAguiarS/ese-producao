# Produção do canal E SE...?

Manual de execução e referência técnica. O usuário pode informar só o tema; PROMPT-VIDEO.md traz exemplos de pedido.

## Regras essenciais

- Executar apenas o trabalho solicitado. Análise, exemplos e leitura de catálogos não iniciam produção.
- Vídeos e documentos em português brasileiro; preservar identificadores, títulos de seção exigidos pelos validadores e fontes no idioma original.
- Lemo é somente leitura. Novos episódios ficam em `episodios/<slug>/`; preservar arquivos e registros dos antigos, sem migrar manifestos ou renovar aprovações por rotina.
- Usar ferramentas existentes e adaptadores autorais apenas quando necessários. Reutilizar infraestrutura, com composição e direção próprias. O fluxo novo não possui protótipo.

## Fluxo de trabalho

1. **Entrada:** conferir pedido, acervo e AGENTS.md do Lemo. Para Momentos Históricos, consultar MOMENTOS-HISTORICOS.md: pauta, estilo padrão, vínculo e acompanhamento pertencem ao catálogo. Retomar episódios vinculados; publicação exige URL explícita.
2. **Novo ou retomada:** criar com `new` após conferir duplicatas. Na retomada ou após compactação, executar `contexto <slug>` e `status <slug>` e ler TREATMENT.md, DECISOES.md e, se houver, PENDENCIAS.md. Registrar imediatamente pedidos, restrições, escolhas e avaliações pendentes com `decidir`; os registros só recebem acréscimos. O que muda o filme é `pedido`, `restricao` ou `decisao` (DECISOES.md); `pendencia` e `avaliacao` vão para PENDENCIAS.md, que não invalida etapas.
3. **Direção:** consultar o catálogo e styles/README.md; recomendações editoriais não excluem outros estilos. Fora da série, estilo automático apresenta três opções ao usuário. Após a escolha, registrar `style` em episode.json e ler o STYLE.md inteiro. Ler PROMPT-MESTRE/QUALITY-GUIDELINES e as seções usadas de DIRECTOR.md/TECHNIQUE.md; escrever três estruturas antes de abrir o DEMO.md. Depois estudar o demo, rodar `estudo-demo` e finalizar planos. O estudo é obrigatório, mesmo se o STYLE.md já declarar o FPS. Se houver pedido de storyboard, prepará-lo e apresentá-lo; aguardar aprovação antes de produzir voz, animação ou render.
4. **Preparação:** preencher `title`, `style`, `perfil`, `editorial_order`, `previous_episodes`, `exceptions`, `params` e falas; não usar mtime para ordem editorial. Criar código e adaptadores do episódio, consultando core/README.md e o README da vinheta. Declarar todos os arquivos, ferramentas e parâmetros consumidos por etapa em episode.json.
5. **Execução:** seguir o grafo abaixo. Antes do render, rodar `rastreio`, corrigir declarações ausentes e fazer a revisão visual. Também antes do render, rodar `run <slug> audio-check`, registrar as medições em `validation/audio-review.md` e pedir a audição ao usuário: voz ou pausa recusada muda a timeline e descarta o render. Se o usuário dispensar a espera, o render segue e a audição pendente continua bloqueando master. O rastreio é auxiliar e não substitui o inventário completo de insumos. Para correções, diagnosticar a causa e renovar somente etapas e revisões afetadas, reutilizando resultados válidos.
6. **Revisão e entrega:** seguir os critérios de aprovação abaixo, conferir o MP4 e os materiais de publicação e registrar `deliver`.

## Consumo do agente

Preferir `status`, `contexto`, `folha`, `approve` e `audio-check` a comandos inline repetidos. Usar folhas reduzidas, ampliando detalhes quando necessário; não reabrir imagens inalteradas. Mostrar resumos e erros relevantes, com logs completos em disco. Diagnosticar antes de repetir.

## Fonte de verdade de cada regra

Seguir a fonte indicada abaixo. As exceções explícitas deste manual prevalecem sobre os guias da biblioteca.

| Regra | Dono | Quem aplica |
|---|---|---|
| Formato, duração, perfil, limites de plano, loudness | config/canal.json (perfis) | tools/regras.py |
| FPS de saída, invariantes visuais, materiais | STYLE.md do estilo (citado em `params.fps_evidence`) | tools/regras.py `fps_check` |
| Método de direção, câmera, atuação, ritmo, revisão | DIRECTOR.md e TECHNIQUE.md do Lemo | direção + revisões |
| Rigor científico, originalidade, texto do canal | output/PROMPT-MESTRE-E-SE.md e QUALITY-GUIDELINES-E-SE.md do Lemo | direção |
| Estilos disponíveis | config/catalogo-estilos.json (gerado por tools/catalogo.py) | seleção + preflight |
| Ordem e dependências das etapas | config/pipeline-template.json | tools/pipeline.py |
| Exceções pedidas pelo usuário | `exceptions` de episode.json (estruturadas, com arquivo de decisão) | tools/regras.py `perfil` |
| Decisões e restrições em andamento | episodios/<slug>/DECISOES.md; pendências e avaliações em PENDENCIAS.md | `decidir`, `contexto`, hook |
| Entrega (thumbnail, youtube.md, créditos) | este arquivo | check_thumbnail.py, check_youtube.py |
| Pautas e acompanhamento de Momentos Históricos | MOMENTOS-HISTORICOS.md | tools/catalogo.py; `ese.ps1 momentos` |

Os verificadores do Lemo são preservados. A validação segue o perfil do episódio e o FPS do estilo, sem quantidade fixa de cenas. Zonas do Shorts são verificadas apenas quando aplicáveis; as demais falhas continuam reprovando.

## Regras do canal que prevalecem sobre os guias da biblioteca

Aplicar estas regras e as substituições explícitas indicadas nos entregáveis, como o convite falado.

- **Voz:** no ElevenLabs, o padrão é `voice_settings.speed` 1,15 (canal.json), mesmo que o estilo sugira narração lenta. Edge usa `rate` próprio, sem conversão automática. Um pedido do usuário para o episódio prevalece.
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

Escolher um perfil existente não exige exceção. Pedidos fora dos limites configurados exigem `exceptions` documentadas; formato do registro e citação de FPS estão na referência técnica.

## Ordem de produção

```text
direction → preflight → voice → voice-check → timeline
timeline ──→ events ──→ audio → audio-check → audio-review (humano)
timeline ──→ subtitles
events + subtitles → readcheck → proof → visual-review
audio-check + visual-review → render
render → publicacao → publicacao-check
render + audio + audio-review → master → final-asr
final-asr + publicacao-check → validate → deliver
```

O render gera vídeo sem áudio e depende das medições sonoras e da revisão visual/artística. A audição humana bloqueia master, não o render. O runner executa as etapas sequencialmente.

## Direção (o que o TREATMENT.md precisa conter)

Sem quantidade fixa de cenas ou planos. TREATMENT.md deve conter:

1. **Três estruturas:** seções separadas `## Estrutura A`, `## Estrutura B` e `## Estrutura C`, com a escolha justificada.
2. **Estudo do demo** (`## Estudo do demo`): estudar a evolução temporal, registrar de forma breve o que foi realmente observado e ao menos um instante representativo `m:ss`. `estudo-demo` gera o arquivo exigido pela pipeline. Comparar planos equivalentes em escala equivalente; declarar limites de observação e audição.
3. **Plano de planos** (`## Plano de planos`): lista de planos com `m:ss–m:ss`, escala (aberto, médio, close, detalhe), movimento de câmera e o que muda no quadro. **Cena é capítulo; plano é a unidade de direção.** Cobrir o filme de 0:00 ao encerramento, incluindo a vinheta, sem lacunas ou sobreposições. Planos acima do limite de canal.json exigem justificativa na linha.
4. **Adaptação ao formato:** usar `## Formato vertical` ou `## Formato horizontal`, conforme o episódio. Registrar escala dos personagens e gestos decisivos, uso da área útil, zonas seguras, texto mínimo legível na prévia de 270 px de largura.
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

Revisar conforme DIRECTOR.md §11, TECHNIQUE.md §8 e invariantes do estilo. Conferir coerência visual dos elementos presentes, legibilidade e continuidade das ações e transições. Ampliar detalhes quando necessário. Código e medições não substituem a inspeção do resultado.

- Todo relatório de revisão tem as seções `## Evidências inspecionadas` e `## Não inspecionado`. Sem `--inspected`, o `approve` usa os arquivos citados na seção de evidências (caminho relativo ou nome único); não escrever script para montar o comando. Só aceita arquivos existentes; cada item de `coverage` deve estar inspecionado ou listado como não inspecionado. Uma folha de `validation/folhas/` inspecionada cobre as imagens de que foi feita, enquanto nem a folha nem as imagens mudarem; folhas sem o hash das imagens precisam ser refeitas. O estado guarda o hash de cada arquivo declarado.
- Registrar apenas inspeções reais. Gerar arquivos e medir parâmetros não comprovam qualidade percebida.
- Som: o agente registra medições; o usuário ouve em celular e fone e aprova com `--human`. O agente nunca usa essa opção. Sem audição, manter `pending-human`; ASR, RMS e LUFS não são escuta.
- Mudar o relatório ou qualquer insumo depois da aprovação a invalida (SHA-256).
- Avisos de balanço (RMS, LUFS) pedem decisão contextual na revisão sonora.

A revisão final de episódios novos exige em `validation/final-review.md`:

```markdown
## Estado da revisão final
PENDENTE
Reprodução contínua: não
```

Usar `CONCLUÍDA` somente após verificar o MP4 em reprodução contínua, as transições e os materiais de publicação. Marcar `Reprodução contínua: sim` somente se ela ocorreu (pelo agente ou confirmada pelo usuário); com `não`, a entrega fica pendente mesmo que o estado diga `CONCLUÍDA`. Conferir cada transição em movimento no MP4, com contexto antes/depois, usando o player disponível. Registrar timestamps, observações e pendências nas seções exigidas. Se a reprodução não estiver disponível, pedir a inspeção ao usuário; tiras e quadros espaçados não comprovam continuidade. `PENDENTE` registra “arquivo pronto, revisão final pendente” e não conclui `deliver`, mesmo com `--human`. A mídia pode ser apresentada para revisão sem afirmar entrega aprovada. Manifestos antigos mantêm seu contrato original.

## Entregáveis

Todo episódio novo entrega MP4, legendas, poster.jpg, thumbnail.jpg, youtube.md, áudios, fontes/código, TREATMENT.md, FACTS.md, DECISOES.md, CREDITS, REBUILD.md e relatórios de validação/revisão. `publicacao` gera capa e textos; `publicacao-check` os confere, sem publicar em plataformas. Inspecionar também capa, recortes e textos na revisão final.

### Thumbnail (todo episódio novo)

Gerar `thumbnail.jpg` por composição própria com o código e os recursos do episódio; seguir o estilo. Não apenas extrair um quadro nem inventar acontecimentos. Episódios já entregues só recebem capa sob pedido.

- **Resolução:** calcular com `regras.thumbnail_size`. Vertical acompanha o vídeo; horizontal usa `thumbnail_horizontal_width` de canal.json e altura proporcional (1280×720 no perfil 16:9).
- **Texto:** usar `title` integral; prefixar “E SE” se não começar com “E se”. Destacar “E SE”, permitir caixa alta conforme o estilo e conferir leitura a 270 px.
- **Logo:** PNG oficial `{lib}/assets/branding/logo-ese.png`, sem redesenhar ou distorcer; largura de 15% da capa e margem interna mínima de 5%. Na vertical, manter à direita do assunto e inteiro no recorte quadrado central, sem cobrir o assunto nem invadir zonas do Shorts. Referência 1080×1920: x=788, y=1229, tamanho 162×162.
- **Provas:** JPEG qualidade ≥90; conferir composição, artefatos, título, logo e legibilidade. Na vertical, gerar recortes centrais 2:3, 3:4 e 1:1 a 270 px; manter assunto e texto essenciais entre y=250–1440 no formato padrão. São provas conservadoras dos recortes, sem garantia de todas as interfaces.
- **Créditos:** listar logo e recursos em CREDITS e REBUILD.md. A capa não substitui `poster.jpg`, extraído do MP4.

### Abertura com o título "E se...?" (todo vídeo)

Exibir o título nos primeiros segundos da cena 1, junto com gancho, voz e primeira imagem, sem cartela que os atrase. Usar o texto definido no item Texto da thumbnail, com tipografia e escrita do estilo, zonas seguras e readcheck. Descrevê-lo no plano de planos da cena 1 em TREATMENT.md.

### Final com pergunta e convite falado (todo vídeo novo)

Pedido do usuário: a narração termina com duas falas em `lines.json`. A penúltima é a pergunta final do episódio, também exibida na tela por `outro.json`. A última é o convite, com este texto: "Inscreva-se no canal e descubra mais cenários incríveis!". Ele substitui o texto "Inscreva-se no E SE...?" dos guias do Lemo. O convite termina até 0,25 s depois do início da vinheta, conforme `core/branding/ese-outro/README.md` do Lemo.

Na tela, a pergunta entra quando começa a ser falada e permanece, discreta, durante o convite, sem encostar na legenda. Em `outro.json`, definir `question.lead` como os segundos entre o início da fala da pergunta (`t0` do cue) e o início da vinheta, e `question.highlight` como `"last"`: a última palavra fica em amarelo por orientação do canal. O verificador oficial detecta amarelo antes da vinheta; a inspeção confirma a palavra destacada. Conferir a composição nas provas.

Contrato da vinheta:

- `timeline.json` declara `outro` com `enabled: true`, `duration`, `t0` (início da vinheta) e `question`. Sem isso, o verificador oficial considera a vinheta desativada; por isso `audio-check` o exige antes do render.
- A última legenda sai até 0,5 s depois de `t0`. Este limite prevalece sobre a permanência de fala + 0,6 s do DIRECTOR.md §7.
- Em vídeo vertical, a página expõe `window.OUTRO_LAYOUT = outro.layout()`, obrigatório aqui, embora o README da vinheta o chame de opcional. `validate` só o confere depois do render: conferir nas provas.

Contar as duas falas na duração e nos caracteres do lote de voz. Episódios já entregues não mudam.

### YouTube e TikTok (todo episódio novo)

Gerar `youtube.md` na etapa publicacao. Cada campo abaixo tem seu próprio título `##` e bloco `text`, pronto para copiar. Manter português brasileiro, fidelidade à narração/FACTS.md e créditos exigidos pelas licenças.

| Campo | Conteúdo |
|---|---|
| Título | `title` integral, até 100 caracteres. |
| Descrição | Até 5000 caracteres: pergunta/gancho, resumo fiel, ressalvas e identificação de simulação/ficção quando aplicáveis, pergunta final, FONTES com links já registrados em FACTS.md/CREDITS, CRÉDITOS e 3–6 hashtags, incluindo #ESE, e #Shorts em vídeo vertical cuja duração em timeline.json seja de até 180 s, incluindo a vinheta. Acima disso, tratar como vídeo comum, sem #Shorts. Sem `<` ou `>`. |
| Tags | Lista por vírgulas, até 500 caracteres. |
| Ao publicar | Público infantil ou não, decisão sobre divulgação de conteúdo sintético, categoria sugerida e arquivo de legendas. |
| TikTok — Legenda | Gancho, resumo curto, ressalvas, pergunta final e atribuições necessárias; 3–6 hashtags com #ESE. Não copiar automaticamente #Shorts, tags ou capítulos do YouTube. |
| TikTok — Ao publicar | Arquivo de vídeo, referência de capa, legendas e decisão sobre divulgação de conteúdo sintético. Registrar adaptações necessárias sem declarar versões inexistentes. |

Em `youtube.md`, incluir capítulos apenas no horizontal quando a estrutura permitir pelo menos três, cada um com no mínimo dez segundos, derivados de `scenes` em timeline.json. Caso contrário, omitir; não criar cenas para cumprir essa condição. O `master` grava capítulos internos no MP4 em todos os formatos. Não usar clickbait que contradiga fatos ou ressalvas.

## Referência técnica

### Comandos

```powershell
.\ese.ps1 doctor
.\ese.ps1 new nome-do-episodio [--perfil short-vertical|documentario-vertical|horizontal]
.\ese.ps1 list
.\ese.ps1 contexto nome-do-episodio                 # decisões, pendências, inegociáveis
.\ese.ps1 decidir nome-do-episodio "texto" --tipo decisao|restricao|pedido|pendencia|avaliacao
.\ese.ps1 status nome-do-episodio [--json]           # curto por padrão; --json só para diagnóstico
.\ese.ps1 folha nome-do-episodio --video video-silent.mp4 --a-cada 6     # folha reduzida (≤ 12 quadros por imagem)
.\ese.ps1 folha nome-do-episodio --imagens "strips/*.jpg" --nome tiras  # tiras numa folha só
.\ese.ps1 estudo-demo nome-do-episodio              # obrigatório, após as três estruturas do tratamento
.\ese.ps1 rastreio nome-do-episodio                 # arquivos consumidos e não declarados; rodar antes do render
.\ese.ps1 run nome-do-episodio <etapa> [--dry-run]
.\ese.ps1 approve nome-do-episodio <etapa> --note "..." --read "DIRECTOR.md;TECHNIQUE.md"   # evidências lidas do relatório
.\ese.ps1 approve nome-do-episodio audio-review --human --note "..."   # SOMENTE o usuário, depois de ouvir
.\ese.ps1 backup nome-do-episodio
python tools/voz_lote.py --root . --episode episodios/<slug> --plan  # ElevenLabs: consulta local, sem gerar nem gastar
python tools/catalogo.py [--check]                  # regenera/confere o catálogo de estilos
```

`doctor` só consulta arquivos, versões e módulos. Não instala, renderiza, acessa TTS nem carrega Whisper.

### Ferramentas compartilhadas e adaptadores autorais

Voz, ASR por tomada com cache, legendas, readcheck, master com cópia de vídeo, ASR final e validação técnica são compartilhados (tools/voz.py, tools/tecnico.py). Não reescrever por episódio. Não há perfis de verificação por episódio: o perfil vem de canal.json e `exceptions`.

| Ferramenta | Contrato |
|---|---|
| tecnico.py preflight | Diagnóstico seguro, perfil, FPS do estilo, catálogo de estilos e TREATMENT.md; gera validation/preflight.json. Incompatibilidade bloqueia a produção, sem modificar estilo ou validador |
| tecnico.py estudo-demo | Registra referências e métricas disponíveis do demo em validation/estudo-demo.json. Só compara ocupação de fala com o episódio se timeline.json já existir; não repetir apenas para obter essa métrica |
| tecnico.py voice-check | ASR pt por tomada, similaridade ≥ 0,92, dígitos e critical_terms; takes-asr.json e words-pt.json. Não alterar ciência para satisfazer ASR |
| make_timeline.py (autoral) | Tomadas e timeline real, plano de vinheta; timeline.json, outro.json, audio/narracao-raw.wav. Cada cue tem id, t0, speech_end (fim real da fala), t1 e text; `outro` segue o contrato da vinheta. `scenes` são capítulos contíguos; quantidade vem da direção |
| make_audio.py (autoral) | Lê eventos, produz stems e mix; não reescreve timeline nem tomadas |
| tecnico.py audio-check | tools/audio_check.py: cenas contíguas, duração no perfil, contrato da vinheta na timeline, duração dos cinco WAVs, amostras finitas, clipping, RMS relativo em t0/speech_end e loudness/true peak da mix. Não executa ASR nem audição |
| tecnico.py subtitles / readcheck / master / final-asr | SRT sem cues inválidos ou menores que 1,8 s; readcheck oficial; duas passagens de loudnorm sem recodificar o vídeo; transcrição de voz e mix pós-AAC |
| proof.py (autoral) | quadros-estilo reais, dois por cena, comparação com demo e referências pertinentes, **strips/*.jpg** com quadros a cada 0,1–0,2 s, cobrindo gestos críticos e transições |
| tecnico.py validate | Verificadores oficiais sem alteração, com relatório gerado na própria execução, reavaliação por perfil e FPS, depois tools/validate_extra.py do episódio; technical-checks.json |
| tools/validate_extra.py (autoral) | Stems, cues, determinismo, strips, requisitos do estilo e do canal; poster.jpg, VALIDATION.md, validation/extra-checks.json `{"mp4_sha256","checks":[{name,ok,evidence}]}`. Nunca inventar checks aprovados |

Entregáveis adicionais (CREDITS, REBUILD.md, provas de movimento) continuam obrigatórios. O template organiza o processo; não comprova ciência, originalidade nem qualidade de som.

### Manifesto e parâmetros

- `lines.json`: falas com `{id,text,say?,voice?}`. `text` é exibido; `say` ajusta pronúncia. Parâmetros de voz estão em Narração.
- FPS: definir `params.fps` pela saída do estilo, distinguindo-a dos sprites; citar trecho literal em `params.fps_evidence`, com `file` e `quote`. Confirmar primeiro em STYLE.md; consultar DEMO.md para FPS se necessário. Sem declaração, citar o padrão 24 fps de DIRECTOR.md.
- Cada item de `exceptions` exige `tipo`, `valor`, `pedido_usuario: true` e `decisao` com caminho de arquivo existente (ex.: `sources/decisao-x.md`). Exemplos de `tipo`/`valor`: `duracao` → `[90, 240]` segundos; `formato` → `[1920, 1080]` pixels; `fps` → `24` (inteiro). São exemplos, não autorização para mudar o perfil.
- Obter caminhos do Lemo por `LEMO_OPUSCAR_HOME` ou config/ambiente.local.json; não depender da posição relativa do episódio.
- No Claude, os hooks de .claude/settings.json executam tools/contexto.py na compactação/retomada. Em outros agentes, executar contexto explicitamente. Reler guias necessários; o resumo não substitui STYLE.md.

### Narração

- Provedor, voz e parâmetros padrão vêm de canal.json. `params.voice_provider` aceita `edge` ou `elevenlabs`; episódios sem esse campo preservam Edge. Não trocar voz ou modelo automaticamente.
- ElevenLabs: usar `params.elevenlabs.model_id` e `voice_settings`. Velocidade em `voice_settings.speed`; cada fala pode sobrescrever `voice`, `say` e `elevenlabs_voice_settings`. `rate/pitch` pertencem ao Edge.
- ElevenLabs: antes de gerar, executar `voz_lote.py --plan`, informar os caracteres novos e obter autorização do lote. Só então ajustar o teto em `params.voice_max_new_characters` (ausente ou zero permite apenas cache) e voltá-lo a zero depois do lote: ele não participa da identidade da voz e mudá-lo não refaz etapas. Episódios cuja etapa voice ainda chama `voz.py` mantêm o teto em `params.elevenlabs.max_new_characters`. O teto limita caracteres por execução, não créditos ou cota mensal. Edge não usa `--plan` nem esse teto. Não gerar amostras extras sem pedido.
- A chave vem de ELEVENLABS_API_KEY no ambiente do processo ou usuário do Windows; nunca gravar em episódios, prompts, logs ou cache.
- Reutilizar tomadas idênticas. Preservar MP3s do cache se a conversão local falhar. Em erro ou timeout, parar e diagnosticar; se houver `.pending.json`, conferir histórico/consumo antes de liberar outra cobrança.
- Saídas: `audio/voice/<id>.wav` (PCM 16 bit, mono, 24 kHz), `dur.json` e `validation/voice-usage.json`. Seguem voice-check, timeline e revisão sonora humana. Creditar provedor e materiais em CREDITS/REBUILD.
- Para mudar provedor em episódio antigo, registrar o pedido e declarar parâmetros e arquivos novos nos insumos/cache da voz; renovar apenas etapas e revisões afetadas. Não migrar por rotina.

### Etapas de publicação

Antes de executar, preparar `tools/make_publicacao.py` como os demais adaptadores autorais do episódio. Reutilizar renderizadores e verificadores existentes; declarar os recursos e helpers consumidos em `episode.json`.

- `publicacao`, após render: o script gera `thumbnail.jpg`, `youtube.md` e `validation/thumbnail-layout.json` usando código e recursos do episódio. Não publica em plataformas.
- `publicacao-check`: usa os verificadores compartilhados e gera `validation/thumbnail-checks.json` e `validation/youtube-checks.json`. Bloqueia validate se faltar ou reprovar algum material.
- O layout declara `display_text` (título exibido) e `logo` com `x`, `y`, `width`, `height`, `sha256` do PNG oficial. Coordenadas em pixels da capa. O verificador confere arquivo, resolução, qualidade JPEG e geometria declarada; presença real do logo, legibilidade e composição exigem inspeção.
- `proof` gera `validation/proof-index.json` com hashes das fontes e provas.

### Cache e retomada

`run episodio etapa` retoma por padrão: executa dependências, reutiliza etapas com insumos e saídas idênticos e para no primeiro erro ou revisão pendente. Não é necessário --Resume. `--dry-run` e `status` não escrevem estado. Etapas `running` interrompidas não contam como concluídas; o término do processo libera os locks.

Cache de etapa é **local ao episódio**, verificado por SHA-256. `cache/voice` guarda tomadas técnicas por texto falado, voz, rate, pitch, gerador e versão FFmpeg. Falas aprovadas são copiadas para o episódio; remover o cache não remove entregas.

#### Insumos e escopo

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

#### Dependências e invalidação

- `deps` bloqueia execução e reutilização enquanto qualquer dependência estiver inválida, inclusive transitivamente.
- `cache.deps` seleciona as dependências que também alteram a identidade do resultado, por impressão digital e hashes das saídas. Se ausente, todas participam. Não excluir dependência que altere conteúdo.
- **Render:** `deps: ["audio-check", "visual-review"]` é obrigatório; `cache.deps: []` separa aprovação e conteúdo. Alterar só o relatório artístico exige nova inspeção/aprovação e bloqueia render, master, validação e entrega. Renovada a aprovação com insumos visuais idênticos, render, master e ASR podem ser reutilizados; renovar a revisão de entrega, que consome o relatório. Os inputs/escopos do render incluem código, timeline, parâmetros, ferramentas e recursos visuais, inclusive código, configuração, fonte e logo da vinheta e recursos adicionais da página, mesmo já declarados em proof.
- **Revisões `audio-review` e `visual-review`:** `cache.deps: []`. A identidade é o conjunto de arquivos revisados (stems e medições; provas, tiras e `validation/proof-index.json`, que traz os hashes das fontes), mais o relatório e, na visual, o tratamento; as dependências só bloqueiam. Registrar pedido, restrição ou decisão com `decidir`, ou editar TREATMENT.md ou FACTS.md, reabre a direção: concluir fontes, licenças e planos antes de aprová-la. Pendência e avaliação não reabrem. Renovada a direção e refeitas as etapas automáticas, a audição humana e a revisão visual continuam válidas se aqueles arquivos não mudaram. Qualquer mudança neles invalida a revisão.
- **Master:** depende de `render`, `audio` e `audio-review`; só os dois primeiros entram em `cache.deps`. Não lê nem inclui o relatório sonoro nos inputs. Alterar o relatório bloqueia avanço até nova audição humana; depois, master e ASR podem ser reutilizados. `validate` mantém o relatório nos inputs porque o adaptador autoral pode consumi-lo; renovar validação e entrega.
- A separação também permite repetir preflight sem regenerar tomadas quando a voz não mudou. Revisões que participem da identidade podem propagar invalidação mesmo com mídia idêntica.
- Mudanças restritas à mix e insumos exclusivos de áudio não invalidam vídeo silencioso, mas exigem nova revisão sonora. Parâmetros de master, como `params.lufs`, não invalidam etapas visuais. Configurações completas e motor comum podem invalidar todo o fluxo; timeline pode invalidar as cenas seguintes.
- Saídas alteradas manualmente ficam stale: corrigir o script ou registrar nova etapa explícita. Não editar scripts durante execução. Render invalidado é refeito inteiro; não há render incremental por segmento.

#### Episódios existentes

A retirada do protótipo vale para o template e as instruções atuais. Manifestos antigos não são reescritos. O adaptador histórico `prototype-check` permanece apenas para reconstruções que já declaram essa etapa; não é oferecido no fluxo novo. O catálogo editorial anterior fica arquivado em `historico/`, fora dos comandos ativos. Filmes e registros antigos permanecem intactos.

O template atual vale para novos episódios. Não migrar automaticamente manifestos, estados, etapas, escopos ou aprovações antigos nem acrescentar etapas ou pendências humanas retroativamente. Manifestos sem `cache` mantêm todos os parâmetros, ambiente e arquivos Python compartilhados na identidade. Episódios com `tools/profile_checks.py` próprio continuam com ele; novos usam canal.json e `exceptions`.

Preservar registros históricos não garante checkpoints atuais: mudanças no motor podem invalidá-los. Não renovar aprovações automaticamente. Atualizar escopos antigos apenas após conferir insumos e renovar as revisões afetadas.

#### ASR e operação

ASR usa `cache/asr` por hash do áudio, opções, versão faster-whisper e checksum do resultado. Modelo padrão `small`, ajustável em `params.asr_model`; registrar vocabulário científico em `params.asr_prompt`. A primeira produção pode baixar Whisper se ausente; doctor e testes não baixam. Operação estritamente offline exige modelo local existente declarado nos inputs. ASR não substitui audição.

Logs completos: `logs/<etapa>-<id>.log`; métricas: `logs/history.jsonl`. `production-state.json` é substituído atomicamente a cada etapa. Falhas exibem até 12 linhas/2400 caracteres finais do log; diagnosticar antes de repetir. Em timeout/interrupção, o runner encerra seu grupo de subprocessos, sem encerrar outras produções.

Regressões usam checkpoints e arquivos sintéticos temporários, sem renderizar vídeos nem registrar aprovações de produção.

### Backup e portabilidade

`backup` inclui TODO o episódio (fontes, estado, relatórios, tomadas e MP4) em backups/, sem tocar no Lemo. É uma cópia local, não proteção contra perda do disco. Copie o ZIP para outro dispositivo/local e verifique a restauração. Backup não inclui modelos Python/browser nem a biblioteca Lemo: config e REBUILD devem registrar dependências.

O motor é Python padrão; o wrapper é compatível com Windows PowerShell 5.1. Configuração de caminhos fica fora dos episódios; fontes e comandos podem ser usados por Codex e Claude Code. Não instalar dependências automaticamente. Não promete portabilidade do render entre GPUs/fontes/versões sem nova validação.
