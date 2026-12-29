# Produção do canal E SE...?

Protocolo e autoridade das regras. Entrada: [AGENTS.md](AGENTS.md); exemplos: [PROMPT-VIDEO.md](canais/e_se/PROMPT-VIDEO.md). Preservar leituras integrais exigidas.

Canal: E SE...? (`canais/e_se/`), padrão sem `--canal`. Caminhos de acervo são relativos ao canal; `tools/` e execução de comandos, à raiz do repositório. IA: [README próprio](canais/ia/README.md).

## Regras essenciais

- Executar apenas o trabalho solicitado. Análise, exemplos e leitura de catálogos não iniciam produção.
- Vídeos/documentos em português brasileiro; preservar identificadores, títulos exigidos pelos validadores e idioma original das fontes.
- Lemo é somente leitura. Novos episódios ficam em `episodios/<slug>/`; preservar arquivos e registros dos antigos, sem migrar manifestos ou renovar aprovações por rotina.
- Usar ferramentas existentes; adaptadores autorais só quando necessários. Reutilizar infraestrutura com direção/composição próprias. Sem protótipo no fluxo novo.
- Backup só sob pedido explícito, nunca por rotina de criação/correção/entrega/envio nem como pré-condição de etapa.
- Todo roteiro novo segue efetivamente o yt-script, com pontuação pt-BR e evidências de execução. Método e critérios: [YOUTUBE.md — Roteiros obrigatórios](canais/e_se/YOUTUBE.md#roteiros-obrigatórios-com-yt-script). Identidade, fatos, direção artística e aprovações continuam obrigatórios; a skill prevalece sobre preferências editoriais antigas no seu domínio.

## Entrada e escopo

Pedido mínimo: tema ou ID. Padrão: vídeo completo, roteiro criado do tema, perfil `short-vertical`. Momentos Históricos segue diretrizes/estilo de MOMENTOS-HISTORICOS.md; fora da série, selecionar estilo pelo fluxo abaixo. Roteiro próprio, materiais, formato, estilo ou storyboard explícitos prevalecem sobre os padrões aplicáveis.

Produção cria, revisa e entrega arquivos locais; `publicacao` só prepara materiais. Upload/publicação/agendamento e comentários exigem pedidos separados: PROMPT-ENVIO.md e PROMPT-COMENTARIOS.md.

## Fluxo de trabalho

1. **Entrada:** conferir pedido, acervo e AGENTS.md do Lemo. Momentos Históricos: consultar MOMENTOS-HISTORICOS.md (pauta/estilo padrão/vínculos/status); retomar vinculados. Publicação exige URL explícita.
2. **Novo/retomada:** conferir duplicatas antes de `new`. Na retomada/compactação, executar `contexto <slug>`/`status <slug>`; ler TREATMENT.md, DECISOES.md e PENDENCIAS.md, se existir. Registrar imediatamente pedidos, restrições, escolhas e avaliações pendentes com `decidir`, só por acréscimo: `pedido|restricao|decisao` muda o filme (DECISOES.md); `pendencia|avaliacao` acompanha sem invalidar etapas (PENDENCIAS.md).
3. **Direção e roteiro:** consultar catálogo/styles/README.md; recomendações não excluem estilos. Fora da série, automático apresenta três opções ao usuário. Escolhido: registrar `style` em episode.json, ler STYLE.md inteiro, PROMPT-MESTRE/QUALITY-GUIDELINES e seções usadas de DIRECTOR.md/TECHNIQUE.md. Escrever três estruturas **antes** de abrir DEMO.md; estudar demo, rodar `estudo-demo` e finalizar planos, mesmo com FPS já declarado no STYLE.md. Executar yt-script conforme YOUTUBE.md, preencher `editorial/yt-script.json` e conferir `script-check` antes de aprovar direção. Apresentar os dois ganchos melhores com notas na próxima parada já prevista, sem criar uma aprovação humana adicional por rotina. Storyboard solicitado: preparar/apresentar e aguardar aprovação antes de voz, animação ou render.
4. **Preparação:** preencher `title`, `style`, `perfil`, `editorial_order`, `previous_episodes`, `exceptions`, `params` e falas; mtime não define ordem editorial. Consultar core/README.md e README da vinheta ao criar código/adaptadores. Declarar todos os arquivos/ferramentas/parâmetros consumidos por etapa em episode.json.
5. **Execução:** seguir o grafo. Antes do render: rodar `rastreio`, corrigir declarações, revisar visualmente, rodar `run <slug> audio-check`, registrar medições em `validation/audio-review.md` e pedir audição ao usuário. Voz/pausa recusada altera timeline e descarta render. Usuário pode dispensar espera para render; audição pendente ainda bloqueia master. Rastreio auxilia, sem substituir inventário completo. Correções: diagnosticar causa, renovar só etapas/revisões afetadas e reutilizar resultados válidos.
6. **Revisão e entrega:** seguir os critérios de aprovação abaixo, conferir o MP4 e os materiais de publicação e registrar `deliver`.

## Consumo do agente

Preferir `status`, `contexto`, `folha`, `approve` e `audio-check` a comandos inline repetidos. Usar folhas reduzidas, ampliando detalhes necessários; não reabrir imagens inalteradas. Resumir resultados/erros, guardar logs completos em disco e diagnosticar antes de repetir.

## Fonte de verdade de cada regra

Seguir os donos abaixo. Exceções explícitas deste manual prevalecem sobre guias da biblioteca. Valores: JSON; tabelas aqui descrevem os perfis.

| Regra | Dono | Quem aplica |
|---|---|---|
| Formato, duração, perfil, limites de plano, loudness | config/canal.json (perfis) | tools/regras.py |
| FPS de saída, invariantes visuais, materiais | STYLE.md do estilo (citado em `params.fps_evidence`) | tools/regras.py `fps_check` |
| Método de direção, câmera, atuação, ritmo visual, revisão | DIRECTOR.md e TECHNIQUE.md do Lemo | direção + revisões |
| Rigor científico, originalidade e honestidade das afirmações | output/PROMPT-MESTRE-E-SE.md e QUALITY-GUIDELINES-E-SE.md do Lemo | direção |
| Roteiro, ganchos, progressão narrativa e retenção planejada | yt-script/SKILL.md; aplicação/adaptações do canal em YOUTUBE.md; voz em config/voice.md | script-check + revisão de direção |
| Parâmetros da pontuação pt-BR e texto do convite final | config/yt-script.json | hookscore_pt.py + yt_script.py; este manual descreve o contrato |
| Regra do CTA (como o roteiro fecha) | tools/cta.py, na pasta de cada canal | yt_script.py só chama o arquivo do canal; o motor não conhece nenhum convite |
| Estilos disponíveis | config/catalogo-estilos.json (gerado por tools/catalogo.py) | seleção + preflight |
| Ordem e dependências das etapas | config/pipeline-template.json | tools/pipeline.py |
| Exceções pedidas pelo usuário | `exceptions` de episode.json (estruturadas, com arquivo de decisão) | tools/regras.py `perfil` |
| Decisões e restrições em andamento | episodios/<slug>/DECISOES.md; pendências e avaliações em PENDENCIAS.md | `decidir`, `contexto`, hook |
| Entrega (thumbnail, youtube.md, créditos) | este arquivo | check_thumbnail.py, check_youtube.py |
| Diretrizes editoriais, acervo, pautas e acompanhamento de Momentos Históricos | MOMENTOS-HISTORICOS.md | direção; tools/catalogo.py; `ese.ps1 momentos` |
| Aplicação e exceções das skills do YouTube | YOUTUBE.md; parâmetros pt-BR em config/yt-script.json | yt-script obrigatório para roteiros; demais skills conforme sua etapa |

Preservar verificadores do Lemo; validar por perfil/FPS do estilo, sem quantidade fixa de cenas. Zonas do Shorts só quando aplicáveis; demais falhas reprovam.

## Regras do canal que prevalecem sobre os guias da biblioteca

Aplicar também as substituições explícitas dos entregáveis (ex.: convite falado).

- **Voz:** ElevenLabs: `voice_settings.speed` 1,15 (canal.json), inclusive em estilos lentos. Edge: `rate` próprio, sem conversão automática. Pedido do usuário prevalece.
- **Pausas/ruído:** não deixar pausas mudas. Silêncio dirigido: respiro de ~1 s com ambiência ou base grave audível. Sem chiado granular, vento largo ou whoosh de ruído; preferir ambiência reconhecível ou grave.
- **Acontecimentos reais:** documentários sobre fatos/pessoas/lugares reais são permitidos com fontes em FACTS.md; materiais (fotos, filmagens, áudios, marcas, obras) seguem direitos do DIRECTOR.md §12.
- **Mapas:** desenhar sem fronteiras. Quando o tema exigir fronteiras, usar a referência oficial brasileira (IBGE) e creditá-la em CREDITS. Isso substitui as regras de fronteiras e nomenclatura territorial do DIRECTOR.md §13.
- **Vinheta no horizontal:** manter a oficial (desenhada para 9:16), conferir enquadramento nas provas de todo episódio horizontal e mostrar ajustes necessários ao usuário.

## Perfis de formato

| Perfil | Formato | Duração |
|---|---|---|
| `short-vertical` (padrão) | 1080×1920 | 90–180 s |
| `documentario-vertical` | 1080×1920 | 240–300 s |
| `horizontal` | 1920×1080 | 90–360 s |

Qualquer duração dentro da faixa do perfil vale: não mirar um número nem cortar conteúdo para chegar a ele. O `params.preferred_duration` que o episódio novo recebe é só o valor inicial do manifesto, não alvo do roteiro; ajustá-lo à duração planejada antes de `direction`.

Perfil existente dispensa exceção. Fora dos limites: documentar `exceptions`; registro e citação de FPS na referência técnica.

## Ordem de produção

```text
script-check → direction → preflight → voice → voice-check → timeline
timeline ──→ events ──→ audio → audio-check → audio-asr → audio-review (humano)
timeline ──→ subtitles
events + subtitles → readcheck → proof + determinism → visual-review
audio-check + visual-review → render
render → varredura
render → publicacao → publicacao-check
varredura + audio + audio-review → master → final-asr
final-asr + publicacao-check → validate → deliver
```

Render silencioso exige medições sonoras/revisão visual; audição humana bloqueia master. Runner sequencial.

## Direção (o que o TREATMENT.md precisa conter)

TREATMENT.md exige, sem quantidade fixa de cenas/planos:

1. **Três estruturas:** seções separadas `## Estrutura A`, `## Estrutura B` e `## Estrutura C`, com a escolha justificada.
2. **Estudo do demo** (`## Estudo do demo`): evolução temporal realmente observada, registrada brevemente com ≥1 instante representativo `m:ss`; comparar planos/escala equivalentes e declarar limites de observação/audição. `estudo-demo` gera o arquivo obrigatório da pipeline.
3. **Plano de planos** (`## Plano de planos`): cada plano com `m:ss–m:ss`, escala (aberto/médio/close/detalhe), câmera e mudança no quadro. **Cena é capítulo; plano é unidade de direção.** Cobrir 0:00–encerramento, incluindo vinheta, sem lacunas/sobreposições. Justificar na linha planos acima do limite de canal.json.
4. **Formato:** `## Formato vertical` ou `## Formato horizontal`; escala de personagens/gestos decisivos, área útil, zonas seguras e texto mínimo legível na prévia de 270 px de largura.
5. **Som e música** (`## Som e música`): decidir relação voz/música deste filme (sem herdar valor fixo), onde música lidera, respiros com ambiência e timbres justificados.
6. FACTS.md, exceções e referências pertinentes em `previous_episodes`; lista vazia é permitida.

Formato/som: decisões concretas, sem tamanho mínimo. Validador: presença/intervalos; revisão: adequação, rigor e qualidade.

`approve direction` exige `--read` de DIRECTOR.md, TECHNIQUE.md, STYLE.md, DEMO.md e, no contrato novo, yt-script/SKILL.md e config/voice.md; roda os checks do tratamento e confere o relatório editorial vigente. Na revisão de direção, avaliar motivos, promessa e entrega; pontuação não comprova qualidade narrativa/precisão factual.

## Aprovações e revisão final

| Aprovação | Etapa | Evidência exigida | Quem fecha |
|---|---|---|---|
| Técnica | `validate` | hashes, decodificação, loudness, ASR, checks oficiais reavaliados e checks do episódio | ferramentas |
| Visual e artística | `visual-review` | uma inspeção e um relatório: quadros, tiras, composição, atuação, câmera, ritmo, luz e comparação com a direção/demo; declarar cada tira inspecionada ou não inspecionada | agente |
| Sonora | `audio-review` | medições mais audição em celular e fone | **usuário** (`--human`); o agente só registra medições e deixa pendente |

Revisar conforme DIRECTOR.md §11, TECHNIQUE.md §8 e invariantes do estilo: coerência visual, legibilidade e continuidade de ações/transições. Ampliar detalhes necessários. Código/medições não substituem inspeção.

- Relatórios exigem `## Evidências inspecionadas` e `## Não inspecionado`. Sem `--inspected`, `approve` lê arquivos citados nas evidências (caminho relativo/nome único); não criar script para montar comando. Arquivos devem existir; classificar cada item de `coverage`. Folha inspecionada de `validation/folhas/` cobre suas imagens enquanto folha/imagens mantiverem hashes; refazer folhas sem hashes das imagens. Estado guarda hash de cada arquivo declarado.
- Registrar só inspeções reais; gerar/medir não comprova qualidade percebida.
- Som: agente mede, nunca usa `--human`; usuário ouve em celular/fone e aprova. Até lá, `pending-human`; ASR/RMS/LUFS não são escuta.
- Mudar o relatório ou qualquer insumo depois da aprovação a invalida (SHA-256).
- Avisos de balanço (RMS, LUFS) pedem decisão contextual na revisão sonora.

A revisão final de episódios novos exige em `validation/final-review.md`:

```markdown
## Estado da revisão final
PENDENTE
Reprodução contínua: não
```

Usar `CONCLUÍDA` só após verificar MP4 em reprodução contínua, transições e materiais de publicação. `Reprodução contínua: sim` exige reprodução pelo agente ou confirmação do usuário; `não` mantém entrega pendente mesmo com `CONCLUÍDA`. Ver cada transição em movimento no player, com contexto antes/depois; registrar timestamps, observações e pendências nas seções exigidas. Sem reprodução disponível, pedir inspeção ao usuário: tiras/quadros espaçados não comprovam continuidade. `PENDENTE` = “arquivo pronto, revisão final pendente”, sem concluir `deliver`, mesmo com `--human`. Pode apresentar mídia para revisão sem afirmar entrega aprovada. Preservar contrato original de manifestos antigos.

## Entregáveis

Todo episódio novo entrega MP4, legendas, poster.jpg, thumbnail.jpg, youtube.md, áudios, fontes/código, TREATMENT.md, FACTS.md, DECISOES.md, CREDITS, REBUILD.md e relatórios de validação/revisão. `publicacao` gera capa e textos; `publicacao-check` os confere, sem publicar em plataformas. Inspecionar também capa, recortes e textos na revisão final.

Contrato novo: `editorial/yt-script.json`, `validation/yt-script.json` e `validation/yt-script.md` documentam alternativas, pontuações e roteiro vinculado às falas. Não substituem FACTS.md nem aprovam o filme.

Resposta final: slug, pasta, caminhos do MP4, SRT, thumbnail.jpg e youtube.md, estado real das revisões/entrega e pendências. Produção termina aí; envio retoma com PROMPT-ENVIO.md, inclusive em outra conversa.

### Thumbnail (todo episódio novo)

Compor `thumbnail.jpg` com código/recursos e estilo do episódio; não apenas extrair quadro nem inventar acontecimentos. Alterar capa de episódio entregue só sob pedido.

- **Resolução:** calcular com `regras.thumbnail_size`. Vertical acompanha o vídeo; horizontal usa `thumbnail_horizontal_width` de canal.json e altura proporcional (1280×720 no perfil 16:9).
- **Texto:** usar `title` integral; prefixar “E SE” se não começar com “E se”. Destacar “E SE”, permitir caixa alta conforme o estilo e conferir leitura a 270 px.
- **Logo:** PNG oficial `{lib}/assets/branding/logo-ese.png`, sem redesenhar ou distorcer; largura de 15% da capa e margem interna mínima de 5%. Na vertical, manter à direita do assunto e inteiro no recorte quadrado central, sem cobrir o assunto nem invadir zonas do Shorts. Referência 1080×1920: x=788, y=1229, tamanho 162×162.
- **Provas:** JPEG qualidade ≥90; conferir composição, artefatos, título, logo e legibilidade. Na vertical, gerar recortes centrais 2:3, 3:4 e 1:1 a 270 px; manter assunto e texto essenciais entre y=250–1440 no formato padrão. São provas conservadoras dos recortes, sem garantia de todas as interfaces.
- **Créditos:** listar logo e recursos em CREDITS e REBUILD.md. A capa não substitui `poster.jpg`, extraído do MP4.

### Abertura com o título "E se...?" (todo vídeo)

Exibir título junto com gancho, voz e primeira imagem nos primeiros segundos da cena 1, sem cartela que os atrase. Usar texto da thumbnail, tipografia/escrita do estilo, zonas seguras e readcheck; descrevê-lo no plano de planos da cena 1 em TREATMENT.md.

### Final com pergunta e convite falado (todo vídeo novo)

Por pedido do usuário, a narração termina com duas falas distintas em `lines.json`: penúltima = pergunta final (também na tela via `outro.json`); última = convite de `config/yt-script.json` (`closing_invite`), atualmente: "Inscreva-se no canal e descubra mais cenários incríveis!". Substitui "Inscreva-se no E SE...?" dos guias do Lemo e termina até 0,25 s após início da vinheta, conforme `core/branding/ese-outro/README.md` do Lemo.

Pergunta na tela desde o início da fala, discreta durante o convite, sem tocar a legenda. `outro.json`: `question.lead` = segundos do `t0` do cue da pergunta até início da vinheta; `question.highlight: "last"` põe última palavra em amarelo. Verificador detecta amarelo antes da vinheta; inspeção confirma palavra/composição nas provas.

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

Capítulos em `youtube.md`: só no horizontal, se `scenes` de timeline.json permitir ≥3 de ≥10 s cada; senão, omitir. Não criar cenas para isso. `master` grava capítulos internos no MP4 em todos os formatos. Proibido clickbait que contradiga fatos/ressalvas.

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
python tools/voz_lote.py --root canais/e_se --episode canais/e_se/episodios/<slug> --plan  # ElevenLabs: consulta local, sem gerar nem gastar
python tools/catalogo.py [--check]                  # regenera/confere o catálogo de estilos
```

`doctor` só consulta arquivos, versões e módulos. Não instala, renderiza, acessa TTS nem carrega Whisper.

### Ferramentas compartilhadas e adaptadores autorais

Reutilizar tools/voz.py e tools/tecnico.py: voz, ASR por tomada/cache, legendas, readcheck, master com cópia de vídeo, ASR final e validação. Não reescrever por episódio nem criar perfis próprios de verificação; usar canal.json/`exceptions`.

| Ferramenta | Contrato |
|---|---|
| tecnico.py preflight | Diagnóstico seguro, perfil, FPS do estilo, catálogo de estilos e TREATMENT.md; gera validation/preflight.json. Incompatibilidade bloqueia a produção, sem modificar estilo ou validador |
| tecnico.py estudo-demo | Registra referências e métricas disponíveis do demo em validation/estudo-demo.json. Só compara ocupação de fala com o episódio se timeline.json já existir; não repetir apenas para obter essa métrica |
| tecnico.py voice-check | ASR pt por tomada, similaridade ≥ 0,92, dígitos e critical_terms; takes-asr.json e words-pt.json. Não alterar ciência para satisfazer ASR |
| make_timeline.py (autoral) | Tomadas e timeline real, plano de vinheta; timeline.json, outro.json, audio/narracao-raw.wav. Cada cue tem id, t0, speech_end (fim real da fala), t1 e text; `outro` segue o contrato da vinheta. `scenes` são capítulos contíguos; quantidade vem da direção |
| make_audio.py (autoral) | Lê eventos, produz stems e mix; não reescreve timeline nem tomadas. Gravação original em outra língua (`timeline['historic']`): depois de somar a mix, aplicar `separar_falas_originais` de tools/faixas.py, que deixa na narração só o início de cada legenda da gravação e move o resto para os efeitos (a mix não muda) |
| tecnico.py audio-check | tools/audio_check.py: cenas contíguas, duração no perfil, contrato da vinheta na timeline, duração dos cinco WAVs, amostras finitas, clipping, RMS relativo em t0/speech_end e loudness/true peak da mix. Não executa ASR nem audição |
| conferencias.py audio-asr | Antes da audição humana: ASR da narração e da mix pela cadeia de áudio do master, com os limites do final-asr, e sincronia oficial das legendas (voz audível ≤ 0,08 s do t0); validation/audio-asr.json. Reprovação se corrige antes de pedir a audição |
| conferencias.py determinism | Antes da revisão visual: um quadro por plano renderizado em ordem crescente e decrescente, diferença ≤ 4/255 (`params.determinism_times`/`determinism_tolerance` opcionais); validation/determinism.json. O validate_extra.py repete o teste no MP4 |
| varredura.py | Logo após o render, **antes de mostrar o vídeo ao usuário**: compara cada quadro com os vizinhos e reprova mancha preta/clara ou quadro solto de um quadro só; validation/varredura.json e validation/folhas/varredura.jpg. Abrir a folha: defeito se corrige e renderiza de novo; só movimento ou efeito legítimo já visto entra em `params.varredura_conferidos`, com motivo. Mudança brusca e quadro quase preto são avisos. Não vê defeito pequeno, de vários quadros ou oculto no escuro; não substitui a reprodução contínua. Não copiar por episódio |
| tecnico.py subtitles / readcheck / master / final-asr | SRT sem cues inválidos ou menores que 1,8 s; readcheck oficial; duas passagens de loudnorm sem recodificar o vídeo; transcrição de voz e mix pós-AAC |
| proof.py (autoral) | quadros-estilo reais, dois por cena, comparação com demo e referências pertinentes, **strips/*.jpg** com quadros a cada 0,1–0,2 s, cobrindo gestos críticos e transições |
| tecnico.py validate | Verificadores oficiais sem alteração, com relatório gerado na própria execução, reavaliação por perfil e FPS, depois tools/validate_extra.py do episódio; technical-checks.json |
| tools/validate_extra.py (autoral) | Stems, cues, determinismo, strips, requisitos do estilo e do canal; poster.jpg, VALIDATION.md, validation/extra-checks.json `{"mp4_sha256","checks":[{name,ok,evidence}]}`. Nunca inventar checks aprovados |

CREDITS, REBUILD.md e provas de movimento continuam obrigatórios. Template não comprova ciência, originalidade ou qualidade sonora.

### Manifesto e parâmetros

- `lines.json`: falas com `{id,text,say?,voice?}`. `text` é exibido; `say` ajusta pronúncia. Parâmetros de voz estão em Narração.
- FPS: definir `params.fps` pela saída do estilo, distinguindo-a dos sprites; citar trecho literal em `params.fps_evidence`, com `file` e `quote`. Confirmar primeiro em STYLE.md; consultar DEMO.md para FPS se necessário. Sem declaração, citar o padrão 24 fps de DIRECTOR.md.
- Cada item de `exceptions` exige `tipo`, `valor`, `pedido_usuario: true` e `decisao` com caminho de arquivo existente (ex.: `sources/decisao-x.md`). Exemplos de `tipo`/`valor`: `duracao` → `[90, 240]` segundos; `formato` → `[1920, 1080]` pixels; `fps` → `24` (inteiro). São exemplos, não autorização para mudar o perfil.
- Obter caminhos do Lemo por `LEMO_OPUSCAR_HOME` ou config/ambiente.local.json (o do canal; sem ele, o da raiz); não depender da posição relativa do episódio.
- Hooks .claude/settings.json executam tools/contexto.py na compactação/retomada (canal com o registro de episódio mais recente; `--canal ID` fixa outro); outros agentes executam contexto. Reler guias necessários; resumo não substitui STYLE.md.

### Narração

- Padrões de provedor/voz/parâmetros: canal.json. `params.voice_provider`: `edge|elevenlabs`; ausente preserva Edge. Não trocar voz/modelo automaticamente.
- ElevenLabs: usar `params.elevenlabs.model_id` e `voice_settings`. Velocidade em `voice_settings.speed`; cada fala pode sobrescrever `voice`, `say` e `elevenlabs_voice_settings`. `rate/pitch` pertencem ao Edge.
- ElevenLabs: antes de gerar, executar `voz_lote.py --plan`, informar os caracteres novos e obter autorização do lote. Só então ajustar o teto em `params.voice_max_new_characters` (ausente ou zero permite apenas cache) e voltá-lo a zero depois do lote: ele não participa da identidade da voz e mudá-lo não refaz etapas. Episódios cuja etapa voice ainda chama `voz.py` mantêm o teto em `params.elevenlabs.max_new_characters`. O teto limita caracteres por execução, não créditos ou cota mensal. Edge não usa `--plan` nem esse teto. Não gerar amostras extras sem pedido.
- `params.elevenlabs.context: true` (padrão dos episódios novos do E SE...?, vindo do canal.json): cada fala é pedida com a anterior e a seguinte (`previous_text`/`next_text`) para a entonação continuar entre frases. As vizinhas não entram na identidade da tomada, então refazer uma fala cobra só ela; se ela soar descolada depois de mudar uma vizinha, conferir de ouvido e refazer. Episódios sem o campo seguem como foram gravados.
- Chave: ELEVENLABS_API_KEY do processo/usuário Windows; nunca gravar em episódios/prompts/logs/cache.
- Reutilizar tomadas idênticas. Preservar MP3s do cache se a conversão local falhar. Em erro ou timeout, parar e diagnosticar; se houver `.pending.json`, conferir histórico/consumo antes de liberar outra cobrança.
- Saídas: `audio/voice/<id>.wav` (PCM 16 bit, mono, 24 kHz), `dur.json` e `validation/voice-usage.json`. Seguem voice-check, timeline e revisão sonora humana. Creditar provedor e materiais em CREDITS/REBUILD.
- Mudança de provedor antigo: registrar pedido, declarar novos parâmetros/arquivos em insumos/cache da voz e renovar só etapas/revisões afetadas. Sem migração por rotina.

### Etapas de publicação

Antes de executar, preparar `tools/make_publicacao.py`; reutilizar renderizadores/verificadores e declarar recursos/helpers em `episode.json`.

- `publicacao`, após render: o script gera `thumbnail.jpg`, `youtube.md` e `validation/thumbnail-layout.json` usando código e recursos do episódio. Não publica em plataformas.
- `publicacao-check`: usa os verificadores compartilhados e gera `validation/thumbnail-checks.json` e `validation/youtube-checks.json`. Bloqueia validate se faltar ou reprovar algum material.
- O layout declara `display_text` (título exibido) e `logo` com `x`, `y`, `width`, `height`, `sha256` do PNG oficial. Coordenadas em pixels da capa. O verificador confere arquivo, resolução, qualidade JPEG e geometria declarada; presença real do logo, legibilidade e composição exigem inspeção.
- `proof` gera `validation/proof-index.json` com hashes das fontes e provas.

### Cache e retomada

`run episodio etapa` retoma sem --Resume: executa dependências, reutiliza insumos/saídas idênticos e para no primeiro erro/revisão pendente. `--dry-run`/`status` não escrevem estado; `running` interrompido não conclui. Término do processo libera locks.

Cache de etapa é **local ao episódio**, verificado por SHA-256. `cache/voice`, próprio de cada canal, guarda tomadas técnicas por texto falado, voz, rate, pitch, gerador e versão FFmpeg. Falas aprovadas são copiadas para o episódio; remover o cache não remove entregas.

#### Insumos e escopo

Etapa nova declara `cache.params`, `cache.env`, `cache.manifest` (chaves inteiras consumidas) e `inputs` (todos os arquivos/ferramentas/helpers). Placeholders/comandos expandidos entram no cálculo; `pipeline.py`/`cache.py` são comuns. Template não descobre imports/acessos a parâmetros.

Exemplo de escopo visual:

```json
"cache": {
  "params": ["width", "height", "fps"],
  "env": ["node", "browser", "ffmpeg"],
  "manifest": [],
  "deps": []
}
```

Pastas/configurações completas invalidam com qualquer alteração; restringir inputs só com cobertura completa. Versões não são monitoradas continuamente; mudanças externas do ambiente exigem diagnóstico/renovação das etapas afetadas.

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

Protótipo retirado do template/instruções atuais. Não reescrever manifestos antigos; `prototype-check` só reconstrói os que já o declaram. Catálogo anterior em `historico/`, fora dos comandos ativos; filmes/registros intactos.

Template só para novos episódios. Não migrar manifestos/estados/etapas/escopos/aprovações antigos nem acrescentar etapas/pendências humanas retroativas. Sem `cache`, parâmetros/ambiente/Python compartilhados integram a identidade. Preservar `tools/profile_checks.py` dos antigos; novos usam canal.json/`exceptions`.

A revisão 9 inclui o bloqueio `script-check`. Roteiro novo/remasterização de um legado deve usar novo episódio com o template atual e referência ao original em `previous_episodes`, preservando a entrega e os registros antigos. Retomada sem reescrita mantém o contrato original. Não iniciar remasterização apenas para adotar a regra.

Mudanças no motor podem invalidar checkpoints históricos. Não renovar aprovações automaticamente; atualizar escopos antigos só após conferir insumos e renovar revisões afetadas.

#### ASR e operação

ASR: `cache/asr` por hash áudio/opções/versão faster-whisper/dispositivo/precisão/checksum resultado. Padrão `small`, ajustável em `params.asr_model`; vocabulário científico em `params.asr_prompt`. `asr_device` no ambiente local do canal seleciona `cpu`/int8 (padrão) ou `cuda`/float16; instalação e configuração no README, seção “Transcrição com NVIDIA CUDA no Windows”. Primeira produção pode baixar modelo ausente; doctor/testes não baixam. Offline exige modelo local existente nos inputs. ASR não substitui audição.

Logs completos: `logs/<etapa>-<id>.log`; métricas: `logs/history.jsonl`. `production-state.json` é substituído atomicamente a cada etapa. Falhas exibem até 12 linhas/2400 caracteres finais do log; diagnosticar antes de repetir. Em timeout/interrupção, o runner encerra seu grupo de subprocessos, sem encerrar outras produções.

Regressões usam checkpoints e arquivos sintéticos temporários, sem renderizar vídeos nem registrar aprovações de produção.

### Portabilidade

Produção termina na entrega revisada. `backup`: só sob pedido explícito (README.md); preservar cópias existentes. Config/REBUILD registram dependências externas de reconstrução.

Motor: Python padrão; wrapper: Windows PowerShell 5.1. Caminhos configurados fora dos episódios; fontes/comandos servem a Codex e Claude Code. Não instalar dependências automaticamente. Render entre GPUs/fontes/versões exige nova validação.
