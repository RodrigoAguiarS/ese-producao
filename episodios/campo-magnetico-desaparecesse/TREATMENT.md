# TREATMENT — E se o campo magnético da Terra desaparecesse por 24 horas?

Tratamento escrito **antes** de abrir `DEMO.md` ou qualquer arquivo de `styles/paper-lantern/demo/`. Guias lidos nesta sessão: AGENTS.md (Lemo), PRODUCAO.md, CATALOGO-ESTILOS-E-SE.md, PROMPT-MESTRE-E-SE.md, QUALITY-GUIDELINES-E-SE.md, DIRECTOR.md, `styles/paper-lantern/STYLE.md` (inteiro), README da vinheta. 1080 × 1920, 30 fps (o STYLE.md não fixa outra taxa), português do Brasil, **oito cenas**, alvo 64 s com a vinheta de 3 s **dentro** do total (`t0 = 61 s`, conforme `plan.mjs --total 64`).

## Direção de arte

### Episódios anteriores (rotação)

O Lemo não traz um registro editorial explícito de ordem; a ordem abaixo foi inferida pela data dos arquivos de registro em `output/` (lacuna declarada, não é prova editorial) e confirmada pelos `TREATMENT.md`:

| Posição | Episódio | Estilo (lido no TREATMENT.md) |
|---|---|---|
| anterior 1 | `satelites-param-de-funcionar` | 80s Cel Anime (`cel-anime-80s`) |
| anterior 2 | `terra-com-aneis` | Silkscreen Travel Poster (`silkscreen-poster`) |

Outros episódios (`gravidade-terra-desaparecesse` — iso-infographic; `fungos…-remake` — lowpoly-island; `dinossauros…` — engraving) foram consultados só para evitar semelhança de composição. Este episódio **não repete** nenhum dos dois estilos anteriores nem famílias praticamente idênticas (cel pintado e serigrafia chapada vs. camadas de papel com luz por trás).

### Candidatos avaliados (ordem do PROMPT-MESTRE: qualidade visual → capacidade narrativa → originalidade)

1. **Paper-cut Lightbox (`paper-lantern`) — ESCOLHIDO.** O tema é *um escudo invisível que vira visível*. Camadas de papel iluminadas por trás tornam a proteção algo tangível: cada casca do campo é uma folha recortada que brilha. "A luz que se apaga" é a jogada nativa do estilo, então o desaparecimento do campo é o clímax (lâmpada apagada = silêncio) e o retorno é a lâmpada acesa camada por camada. Janelas recortadas acendem como auroras e como telas de satélite; folhas com profundidade permitem *rack focus* entre bússola e GPS. Funciona bem em 9:16 (pilha vertical, câmera de lente macro) e a prévia da biblioteca registra números que funcionaram. Distante de um HUD.
2. **Satellite Briefing (`satellite-briefing`)** — excelente para escala orbital, mas o STYLE.md exige **fotografia de satélite real e georreferenciada** e proíbe desenhar o que está no chão; a magnetosfera e partículas são invisíveis e precisariam ser "linhas de analista" sobre imagem baixada (fonte/licença a autorizar). Não encena bússola, cientistas e situações humanas. Rejeitado.
3. **Sports Telestrator (`telestrator`)** — setas e anéis sobre trajetórias seriam ótimos para partículas, mas o estilo é feito de **filmagem real de partida** e embalagem de estúdio esportivo; o tema não tem material. Rejeitado.

(Outros considerados e descartados rápido: `hologram-hud` — repetido em três episódios e o brief pede para evitar interfaces holográficas; `blueprint`/`chalkboard` — já usados em episódios recentes da biblioteca; `whiteboard` — correto porém visualmente pobre para o clímax.)

### Paleta e luz (espaço de variação — PROMPT-MESTRE §4)

- **Escada de valores (um tom por pilha):** céu `#050a22` → fundo `#33478a` → meio `#22336a` → frente `#080c20` (quase preto). Frio, noturno, índigo.
- **Luz:** o Sol é a lâmpada. Âmbar `#ffb862`/dourado, à esquerda fora de quadro; é o único elemento quente saturado. Âmbar = vento solar e atividade solar.
- **Acento único:** **verde-água `#4df0c4`** = o campo magnético e a aurora (mesma cor, porque a aurora é o campo visto de perto). Verde-água aceso = campo presente; apagado = campo ausente. Um segundo acento só no Sol (âmbar), porque a história tem dois lados: Sol × escudo.
- **Foco principal:** uma só Terra de papel (disco azul-petróleo com continentes recortados), sempre à esquerda ou central, iluminada por trás pelo Sol.
- **Com figuras:** poucas, silhuetas articuladas simples (caminhante, cientistas). Sem personagens nomeados.
- **Fonte:** IM Fell English (OFL, já em `core/fonts`) para legendas e tiras de papel; Barlow Condensed SemiBold (OFL, da vinheta) apenas dentro da vinheta. Sem baixar nada.
- **Som:** celesta, caixa de música, piano de feltro, harpa, flauta de bambu, cordas suaves; foley de papel e luz. Sem bateria.

## Três estruturas candidatas

**A. A descida (altitude como espinha).** A câmera desce da magnetosfera até o chão e volta: espaço profundo → órbita → bússola no solo → corte da atmosfera → polo → sala de controle → retorno ao espaço. Cada cena é um estrato diferente da mesma pilha de papel. Hook: um furo de luz na escuridão que vira a Terra.

**B. Uma lâmpada, um planeta.** Uma câmera quase fixa numa única Terra; tudo é contado só com mudanças de luz (a luz verde se apaga, a âmbar entra, partículas passam). Elegante, mas as cenas de bússola, cientistas e satélites ficariam sem situação humana e as oito cenas se pareceriam.

**C. Relé de caixas.** Oito caixinhas de papel, cada uma com sua escada de cores, ligadas por uma partícula âmbar que passa de mão em mão. Boa variedade, mas fragmenta a ideia de escudo único e exige oito conjuntos de motivos em 64 s.

**Escolha: A, com um *bookend* de C.** A descida dá a cada cena um ambiente e uma escala próprios (satisfaz "alternar espacial, científico, orbital e humano"), mantém o escudo como protagonista e deixa o retorno natural (a mesma lâmpada acende de novo). A partícula âmbar da primeira cena é a mesma que atravessa as cenas, ligando-as.

## Logline e arco

Um escudo que ninguém vê — feito de camadas de campo verde-água — se apaga por um dia; a luz âmbar do Sol passa a chegar mais perto, e o que importa é o que isso mudaria (e o que não mudaria) em satélites, bússolas, atmosfera, auroras e na rotina de quem monitora o Sol, até a lâmpada voltar a acender.

- **Preparação (S1):** escudo aceso, partículas desviadas.
- **Virada (S2):** a lâmpada verde-água apaga; silêncio.
- **Consequências, sem exagero (S3–S7):** cada uma com seu limite dito (alguns satélites, não todos; GPS ≠ bússola; atmosfera ainda protege; auroras não globais por automatismo; depende do Sol naquele dia).
- **Final (S8):** o campo volta, camada por camada; o escudo é importante por escalas longas; pergunta e convite.

## Benchmark

- *Powers of Ten* (Eames): aprender a **mudança de escala contínua com uma única câmera** e a lógica de "uma leitura principal por cena"; não copiar layout, tipografia ou música.
- Lotte Reiniger / sombras recortadas: aprender a **leitura de silhueta e articulação por rotação**; nenhum quadro, personagem ou design.
- Caixas de luz de papel recortado: pilha, luz atrás, sombras. Nenhum design de lâmpada específico.

## Motivos próprios (vocabulário de formas do tema — nada reaproveitado de episódios anteriores ou do demo)

Disco da Terra com continentes recortados; cascas do campo como arcos recortados (arcos de campo dipolar e a cauda); partículas âmbar como furos redondos pequenos; satélites de papel (corpo + painéis); bússola de papel com agulha articulada; telefone com marcador de GPS e feixe de satélite; camadas da atmosfera em faixas; ovais de aurora como furos em forma de anel; relógio de 24 marcas; janela da sala de controle com silhuetas; gráfico de atividade solar como barras recortadas; avião e torre de energia como silhuetas distantes.

## Plano de oito cenas (tempos-alvo; serão travados pela medição real da voz)

Câmeras: nunca duas cenas seguidas com a mesma direção; um enquadramento só volta como *bookend* (S1↔S8).

| # | Tempo-alvo | Fala (resumo) | Enquadramento / câmera | Mecanismo físico mostrado | Transição de saída |
|---|---|---|---|---|---|
| 1 | 0 – ~8 s | pergunta + "escudo invisível" | Geral, **dolly in** quase frontal. Abre num furo de luz âmbar na escuridão que se alarga; a lâmpada acende (fundo → camadas → verde-água). Terra à esquerda-centro, cascas do campo, partículas âmbar curvando-se em volta | O campo magnético desvia partículas carregadas do vento solar; forma comprimida do lado do Sol e cauda do lado noturno | luz verde-água apaga (a própria virada) |
| 2 | ~8 – 15 s | "ele sumisse de repente… experimento, não inversão de polos… vento solar mais perto" | **Dolly out** + leve deriva lateral. As cascas verdes desaparecem; partículas âmbar passam a seguir reto até o anel fino da atmosfera. Tiras de papel: "Linhas de campo: representação científica" / "Experimento mental — não é inversão de polos" | Sem campo global, o vento solar interage com o ambiente (atmosfera superior) muito mais perto do planeta; é um experimento mental | dissolução 0,6 s |
| 3 | ~15 – 22 s | satélites mais expostos; alguns poderiam falhar | **Travelling lateral com paralaxe**: arco de órbita com 5 satélites de papel; partículas âmbar atravessam; **um** satélite pisca e perde a janela acesa; os outros seguem acesos. Tira: "Depende das condições e da proteção" | Partículas energéticas atingem eletrônica (falhas pontuais, não explosões) | cortina de papel (plano próximo) |
| 4 | ~22 – 29 s | bússola perde referência; GPS usa sinais de satélite | **Rack focus** entre camadas: bússola em primeiro plano, a agulha vagueia e perde direção; desfoca para o telefone/GPS ao fundo, feixe de satélite, marcador firme. Caminhante em silhueta | Bússola = campo geomagnético; GPS = sinais de rádio de satélites | dissolução 0,6 s |
| 5 | ~29 – 36 s | partículas na alta atmosfera; atmosfera ainda protege | **Tilt down na pilha**: faixas da atmosfera; brilho em furos na alta atmosfera (colisões); poucas partículas descem; vila com janelas acesas embaixo, tranquila | Colisões na alta atmosfera absorvem a energia; a atmosfera continua a proteger | íris em volta do brilho |
| 6 | ~36 – 43 s | auroras mudam de distribuição, não são globais automaticamente | **Vista de cima da pilha** sobre o polo: ovais de aurora como furos que se deslocam e se deformam; o resto do globo permanece escuro. Tira: "A aurora depende de mecanismos físicos específicos" | Aurora = elétrons guiados por linhas de campo + colisão com O e N; muda com o campo | luz apaga e acende (3 batidas) |
| 7 | ~43 – 52 s | cientistas monitoram o Sol; impactos dependem da atividade solar | **Quadro travado, só a luz muda** (*two windows, one light*): janela da sala de controle com silhuetas, relógio de 24 marcas que acende uma a uma; duas janelas distantes (avião em rota polar e torre de energia) ficam em risco apenas quando o brilho âmbar sobe. Gráfico de barras recortado: dia calmo × dia ativo | Impacto em satélites, aviação e rede elétrica depende da intensidade da atividade solar | cortina de papel |
| 8 | ~52 – 64 s | campo volta; escudo importa em escalas longas; pergunta; convite; vinheta | **Dolly out** longo; a lâmpada verde-água acende de novo camada por camada; ao fundo o disco dá lugar à borda da caixa (*pull out*); pergunta na tela nos ~5 s finais; **vinheta oficial 61–64 s** | Retorno hipotético; proteção ao longo de escalas longas (atmosfera, habitabilidade) | — |

## Mapa de batidas e som (resumo; detalhado na partitura de `make_audio.py`)

- **Silêncios reais (≥ 2):** (1) 0,0–0,35 s inicial: só ambiência de câmara; (2) **S2: ~0,7 s de quase silêncio quando a luz verde apaga** — só um tom de ambiente cai; a primeira coisa depois é o clique do interruptor invertido + uma nota grave de caixa de música (a mais importante do filme); (3) S6→S7: luz apaga e acende, 0,5 s de silêncio; (4) S8: antes do retorno do campo, 0,4 s.
- **Transições sonoras:** J-cut — o zumbido grave da atmosfera da S5 entra 0,5 s antes do corte da S4; L-cut — os tons de satélite da S3 continuam 0,4 s sobre a cortina da S4.
- **Foley amarrado à ação:** clique de interruptor + brilho ascendente a cada acendimento; farfalhar de papel nos deslizamentos de folha; tique de cartolina no relógio da S7; "tap" quando o satélite perde a janela; chimes (celesta) na revelação da tira de papel; whoosh suave nas cortinas.
- **Música:** estados — S1 celesta + cordas suaves (curiosidade); S2 queda para pad grave; S3–S5 harpa/caixa de música em ostinato crescente; S6 flauta de bambu sobre cordas; S7 piano de feltro, pulso discreto; S8 cordas abrem em acorde maior suspenso; vinheta assinatura oficial.
- **Mixagem:** conforme guia (música ~20 dB abaixo da voz, efeitos −12…−18, ambiência −20…−24, ducking 120–200 ms / 350–500 ms; master −16 LUFS, TP ≤ −1 dBTP; `music_envelope` sob a vinheta).

## Legendas e texto

- **Legenda queimada**: serifa quente IM Fell English, ~38 px, off-white `#f3e6c8` com sombra suave, até 2 linhas, ≥ 1,8 s e ≥ fala + 0,6 s. Zona segura do Shorts: lados ≥ 58 px e **base do bloco de texto em y ≤ 1440 px** (bloco ocupa ~y 1340–1440). Como o STYLE.md pede que a legenda fique na faixa mais escura da camada da frente, **toda cena tem uma folha de frente quase preta que sobe até y ≈ 1470** (horizonte de papel recortado, borda superior irregular própria da cena), e a legenda assenta sobre ela; nada aceso fica atrás do texto.
- **Texto em papel** (tiras recortadas que crescem de uma borda): avisos científicos — "Experimento mental", "Linhas de campo: representação científica", "Não é inversão de polos", "Depende das condições e da proteção", "A aurora depende de mecanismos físicos específicos", "O impacto depende da atividade solar". As palavras exibidas como papel **não** são repetidas na legenda do mesmo instante.
- **Pergunta final** (`outro.json`): "E você, imaginava que a Terra possuía um escudo invisível?" (longa; o componente quebra em até 3 linhas), na tela nos últimos segundos da S8 antes da vinheta.

## Técnicas características do `paper-lantern` (≥ 3), com a cena de cada uma

1. **A lâmpada acende** (jogada nativa, retroiluminação por camada com `trans` e escalonamento ~0,4 s) — S1 (abertura) e S8 (retorno); o apagão verde-água da S2 é a mesma jogada ao contrário.
2. **Furos recortados como janelas emissivas** (`destination-out` + mapa de brilho com *switch on*) — aurora (S6), partículas e colisões (S1, S2, S5), janelas dos satélites (S3) e da sala de controle (S7).
3. **Rack focus entre camadas** (profundidade de campo da lente) — bússola × GPS (S4).
4. **Cortina de plano próximo** e **íris** como transições dentro do próprio meio — S3→S4, S5→S6, S7→S8.
5. **Papel que se escreve** (tira que cresce da borda) — avisos científicos (S2, S3, S6, S7).
6. **Dois janelas, uma luz** — S7.
7. **Luz apaga/acende com silêncio** — S2 e S6→S7.

## Plano da vinheta oficial

`node core/branding/ese-outro/tools/plan.mjs --total 64` → `t0 = 61,0 s`; assinatura sonora 61,35 s; narração deve terminar ≤ 61,25 s. Última fala (convite) termina ≈ 61,0; penúltima é a pergunta. A pergunta aparece em tela antes de `t0`; legendas saem até ~0,3 s depois de `t0`. A vinheta é incorporada à S8 (nenhuma nona cena).

## Voz

`pt-BR-AntonioNeural` (edge-tts), pitch −2 Hz como o padrão do canal. **Rate +5 %** (padrão do canal é +0 %; divergência registrada): o roteiro com todas as ressalvas científicas fica com ~54 s de fala e cabe antes de `t0` com respiro entre tomadas e sem cortar hedges. O roteiro foi encurtado de 158 para ~110 palavras depois de medir a primeira geração (64 s de voz, incompatível com 61 s úteis).

## Verificação "não é o demo / não são os anteriores" (preenchida na validação)

Comparações previstas: estrutura (descida vertical + bookend vs. história do demo), abertura (furo de luz na escuridão), plano-assinatura (Terra com cascas de campo verde-água e a lâmpada que apaga), caminho de câmera (dolly in → out → lateral → rack → tilt → topo → fixo → pull out), forma da trilha (celesta → queda → ostinato → abertura), final (campo volta + pergunta + vinheta). Será registrado no `VALIDATION.md` e em `comparacao.jpg`.

## Ajustes de execução (registrados depois de medir voz e provas)

- **Legendas:** uma legenda por cena (as frases da cena juntas, até duas linhas, IM Fell English 36 px), cada uma ≥ fala + 0,6 s e sem sobreposição, como pede o DIRECTOR §7; as tomadas continuam separadas em `timeline.json › takes` para animação e som. A **pergunta final não é legendada**: ela aparece na tela como texto da vinheta (lead 7 s, no instante em que é falada) e as mesmas palavras não aparecem duas vezes.
- **Tiras de papel (readcheck):** os textos curtos foram reescritos para ficarem inteiros em tela o tempo que o readcheck exige: "Experimento mental", "Linhas de campo: representação científica", "Experimento mental: não é inversão de polos", "Depende da proteção", "Bússola", "GPS", "Depende de mecanismos físicos", "Dia calmo", "Dia ativo". A hipótese e a ressalva científica continuam também na narração.
- **Cortes e transições finais:** S1→S2 é corte seco (a escuridão do apagão é a transição); S6→S7 é *dip* (luz apaga e acende); cortinas em S3→S4 e S7→S8; íris em S5→S6; dissoluções nas outras.
- **Horizonte:** toda cena tem a faixa escura da frente (crista de papel) para a legenda; em S3 ela é o limbo noturno da Terra, em S7 a silhueta dos cientistas.

## Ajuste pós-entrega: sem música de fundo (pedido do usuário)

A trilha musical planejada acima (celesta, caixa de música, harpa, piano de feltro, flauta, cordas) **foi removida do mix**, por precaução com direitos autorais, embora fosse síntese própria. O som passa a ser: narração + efeitos de ação (foley de papel e luz, cliques, faíscas, e sinos curtos amarrados a cada ação, por exemplo as cascas acendendo) + ambiência + a assinatura sonora oficial da vinheta. Os silêncios reais (apagão do campo em S1→S2 e dip S6→S7) e os J-cut/L-cut continuam, agora só com ambiência e efeitos. As seções "Mapa de batidas e som" e "Música" acima descrevem o plano original e não valem para a versão entregue.
