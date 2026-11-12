# TREATMENT — A Última Chama de Eldoria · Capítulo 4: A Muralha

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão: `AGENTS.md`, `CLAUDE.md` e `PRODUCAO.md` do produtor, `config/canal.json`, `config/ambiente.local.json`, `AGENTS.md` do Lemo, `DIRECTOR.md`, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md`, `styles/pixel-rpg/STYLE.md` **inteiro**; da série, `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md`, `REFERENCIA-VISUAL.md` e a folha `ref/folha-herois.jpg`; do Capítulo 3, `TREATMENT.md`, `ROTEIRO-EDITAVEL.md`, `FACTS.md`, `REBUILD.md`, `CREDITS`, `episode.json`, `lines.json`, `falas-texto.json`, folha de contato e o código autoral (`src/film.js`, `tools/*.py`, `src/serie/*.js`), estudado como infraestrutura da série; dos Capítulos 1 e 2, o registro de continuidade, `lines.json` do Cap. 1 (voz de Ignira) e a folha de contato do Cap. 2.

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 4 de 10, slug `eldoria-capitulo-04`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo dos Capítulos 1–3 por continuidade da série. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série, `src/serie/`, cópia conferida por hash: os nove módulos idênticos aos registrados em `REFERENCIA-VISUAL.md`). |
| Duração / cenas | **105 s** com a vinheta, **10 cenas** (uma por item da progressão do brief). Vinheta oficial nos últimos 3 s da cena 10 (`t0 = 102`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): validador oficial da vinheta e `config/canal.json`, como nos Capítulos 1–3. Sprites em passos de 8–12 fps, brilhos a 15 fps; câmera e parallax em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | **Mudança pedida pelo brief** ("priorizar diálogos entre os protagonistas, sem depender exclusivamente de narração externa"; `ROTEIRO-EDITAVEL.md` com PRONÚNCIA para todas as falas). Proposta: **diálogos falados** — narrador `pt-BR-AntonioNeural` (padrão do canal) e uma voz própria por personagem (amostras em `storyboard/vozes/`, escolha do usuário na aprovação do storyboard). Cada fala aparece na caixa com retrato do personagem; blips de texto continuam como foley sutil sob a digitação. Alternativa, se o usuário preferir: personagens só em texto de jogo, como nos Capítulos 2 e 3 (o roteiro e a timeline funcionam nas duas formas). Ignira não fala neste capítulo (só a brasa reage). |
| Falas editáveis | `ROTEIRO-EDITAVEL.md` reúne **todas** as falas por cena, com ORIGINAL, NOVO e PRONÚNCIA. Narração e diálogos falados ficam em `lines.json`; a animação lê a timeline e não depende do texto, então trocar uma fala exige só nova voz, timeline, render e revisões, sem redesenhar cenas. |
| Storyboard | **Solicitado** ("não pular o storyboard"): 9 planos renderizados com o código real, em folha única, mais a folha de modelo de Thessa; **parar e aguardar aprovação** antes da voz e da produção. |
| Thumbnail | **Não gerar** (o usuário insere `thumbnail.png`). `poster.jpg` continua entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Pesquisa científica | Exceção do usuário válida para toda a série (Capítulo 1): nenhuma afirmação científica; muralha, fendas, Rasgados, magias e símbolos são ficção do mundo de Eldoria (`FACTS.md`). |

### Conflitos e lacunas entre o brief e o cânone (o cânone registrado prevalece)

1. **"Após descobrirem que o eclipse foi provocado, seguem em busca de respostas."** Coerente com o fim do Cap. 3: o ponto da anomalia fica **sem nome, ao sul, em terras de pedra avermelhada**. Pedrarrubra (bíblia §3: muralhas de arenito, fronteira) é o caminho natural para o sul: Iros diz que o ponto fica **além** da muralha. A muralha não é o ponto; o ponto continua sem nome.
2. **Thessa já foi vista** no Cap. 1 (adarve, bandeiras vermelhas, viu a luz dourada sem falar). Este capítulo é o primeiro encontro com o grupo; ela não cita o Cap. 1. A brasa de Ignira reage quando ela se aproxima.
3. **Aparência de Thessa.** O rig de `chars.js` pinta a parte de baixo com a rampa vermelho-vivo (`dred/red/hot`); a bíblia diz **túnica vinho**, e o vermelho-vivo é a cor do Avesso (§2.7). O novo módulo da série (`serie/muralha.js`, sem alterar `chars.js`) desenha Thessa com a rampa **vinho** (`plum/dred/red`) por troca de índices, exatamente como o Cap. 3 desenhou as estrelas do manto de Iros: não é troca de roupa, é o detalhe canônico enfim desenhado. Escudo-torre de aço com sol gravado (o sol em mostarda/areia, **nunca** os índices do ouro), lança curta, trança longa, armadura prateada, pele escura. Ponto para aprovação (§16).
4. **Magia branco-prata (aço consagrado, Thessa).** A bíblia lista a cor, mas não diz o que ela faz. Proposta coerente com §2.3 (aço comum atravessa os Rasgados; só o ouro desfaz): o escudo consagrado acende em branco-prata e **repele** a sombra — empurra, não fere. Os guardas da muralha usam lanças comuns, que atravessam ("SEM EFEITO!"). Ponto para aprovação.
5. **Magia verde (seiva, Nara).** Listada na bíblia, nunca mostrada. O brief pede que Nara "auxilie na proteção e movimentação dos aliados". Proposta: a **flecha de seiva** crava na muralha e faz brotar um **cipó verde** luminoso que serve de corda: Nara puxa Iros para fora do alcance de um Rasgado e Kael desce pelo cipó até o pé da muralha. Não fere nada. Ponto para aprovação.
6. **Iros e a luz vermelha.** O Cap. 3 já mostrou a contagem de turnos até o pôr do sol. Aqui a leitura de Iros é **espacial**: com o astrolábio ele calcula onde a luz vermelha vai tocar primeiro (os vãos entre as ameias deixam passar faixas de luz; a sombra da muralha protege) e marca três pontos no chão — as fendas abrem exatamente ali. É conhecimento, não magia (sob o sol vermelho, a luz azul de Iros não prende nada, regra do Cap. 3).
7. **Brasas.** Bíblia §2.2: fendas abrem sob luz vermelha, **inclusive brasas**. Detalhe do mundo usado na cena 3: ao entardecer, os guardas apagam os braseiros da muralha.
8. **O símbolo dos guardiões.** A bíblia não o desenha. Proposta: **um anel de sol com uma chama no centro**, gravado num bloco antigo da fundação que a batalha expõe. O sol do escudo de Thessa é o **mesmo anel, com o centro vazio**: o espectador vê a semelhança por um corte de mosaico; ninguém explica. Iros, que estuda runas, reconhece o sinal como "dos guardiões do Santuário"; Thessa o cobre e se cala. Nada sobre a família dela, sobre Aurin ser uma pessoa (Cap. 7) ou sobre a mentira (Cap. 8). Ponto para aprovação.
9. **A escuridão no horizonte.** Ao sul, além da muralha: uma mancha que **apaga as estrelas**, com borda que treme como a dos Rasgados e um ponto vermelho na base (o mesmo do fim do Cap. 3). Não é o Avesso por dentro; ninguém atravessa nada (Cap. 5).
10. **Rasgados.** Aparência oficial (`rasgado()`), três tamanhos; aqui eles **escalam** a face da muralha (pose nova por rotação do mesmo desenho, sem mudar a criatura).

### Tempo do mundo

Dois ou três dias depois do Cap. 3 (a viagem de Céu-Alto ao sul é comprimida na cena 1). O capítulo vai da **tarde quente** ao **anoitecer**: o perigo é o entardecer vermelho (bíblia §2.2), e a noite fecha as fendas.

## 1. Três estruturas candidatas

**A. A muralha como tabuleiro.** O quadro vertical vira um corte da fortaleza: adarve no alto, face de arenito, pé da muralha embaixo. O jogo que o capítulo esconde é o de **defesa de posição**: a luz vermelha entra pelos vãos das ameias e desce a face; Iros marca no chão onde as fendas vão abrir (marcadores de alvo da interface); Thessa distribui escudos; os Rasgados sobem a face; Kael desce por ela. A apresentação de Thessa é uma **ficha de personagem** (stat screen) e a entrada dela no grupo é a quarta linha da janela de grupo, com HP e **MP**, sistema que estreia neste capítulo. Força: usa a altura do 9:16 como ninguém nos capítulos anteriores; a ação da batalha é vertical.

**B. A guarda de um dia.** O episódio inteiro como os turnos de sentinela da muralha (TURNO DA TARDE → TURNO DO ENTARDECER → TURNO DA NOITE), com a ronda de Thessa ao longo do adarve. Íntimo e próprio de Thessa, mas faz o grupo esperar e repete a forma de "relógio" do Cap. 3.

**C. O escudo e o espelho.** Thessa conta a chegada do grupo por flashback na noite seguinte, olhando o reflexo no escudo. Prende o capítulo ao ponto de vista dela, mas tira a força do primeiro encontro (o espectador já saberia quem ela é) e força narração externa — o contrário do que o brief pede.

**Escolha: A.** Abertura, final e forma da trilha saem do tema: abre com o grupo **vindo em direção à câmera** por um desfiladeiro de arenito tremido de calor (profundidade, um eixo que nenhum capítulo usou); termina com os quatro **diante da muralha**, pequenos contra a pedra, e a escuridão subindo no horizonte; a trilha é uma **passacaglia de pedra** — um baixo de quatro notas que se repete como fiadas de pedra, com uma camada nova por cena, desmontada no ataque e reerguida pelos quatro no fim.

## 2. Logline e arco

**Logline:** na Muralha de Pedrarrubra, uma escudeira que reconhece Ignira e não diz por quê ensina o grupo a defender a pedra contra a luz vermelha — e decide segui-los quando a batalha expõe um sinal antigo que ela também conhece.

- **Situação:** seguindo a pista do Cap. 3, Kael, Nara e Iros chegam a Pedrarrubra; a fortaleza se prepara para o entardecer.
- **Virada 1:** Thessa barra o caminho, reconhece a brasa de Ignira e se cala.
- **Ponto de tensão:** Iros prevê onde a luz vermelha vai tocar; as fendas abrem; os Rasgados escalam a muralha.
- **Virada 2:** os quatro juntos: escudo de prata, cipó de seiva, a previsão de Iros e o ouro de Ignira descendo a face da muralha.
- **Final:** um símbolo dos guardiões do Santuário aparece na fundação; Thessa o esconde e decide acompanhar o grupo. No horizonte, uma escuridão apaga as estrelas.

## 3. Referências de direção (próprias do tema)

1. **Os Sete Samurais (Akira Kurosawa, 1954): a defesa como organização do espaço.** *Aprender:* o líder que lê o terreno e distribui os defensores antes do ataque; a geografia clara da fortificação (o espectador sabe onde está cada um); o ataque que chega pelos pontos previstos. *Não tomar:* personagens, cenários, enquadramentos, música, nada de samurais.
2. **A gramática de "defesa de posição" e de janelas de formação dos RPGs táticos de meados dos anos 90** (ficha de personagem ao recrutar, grade de posições, marcadores de alvo no chão, MP como recurso). *Aprender:* a interface dizendo quem entra no grupo e onde cada um luta; o alvo marcado antes do golpe. *Não tomar:* nenhum nome, personagem, interface, fonte, melodia, efeito ou layout de jogo existente.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **UI do jogo como narração** (§8) | 4, 6, 8, 10 | Cena 4: a **ficha de personagem** de Thessa entra em janela ("THESSA · ESCUDEIRA", classe, HP/MP, ESCUDO-TORRE, LANÇA CURTA). Cena 6: **marcadores de alvo** piscam no chão onde Iros prevê as fendas. Cena 8: janela de grupo com **HP e MP** (estreia do MP), menus e mensagens. Cena 10: a quarta linha da janela de grupo se preenche ("THESSA ENTROU NO GRUPO!") com fanfarra de item. |
| **Luz por índice e faixas em xadrez** (§2) | 3, 6, 7 | Cena 6: a luz vermelha do poente entra pelos vãos das ameias em **faixas** que descem a face e o chão; dentro das faixas os índices passam à rampa vermelha da série, fora delas fica a sombra azulada; bordas em xadrez 50 %. Cena 3: cada braseiro apagado tira um anel Bayer de luz quente (o quadro escurece por degraus). |
| **Zoom por mosaico / match cut** (§5, §8) | 5, 9 | Cena 5: mosaico da brasa de Ignira para o olho de Thessa. Cena 9: mosaico do **símbolo** gravado na pedra para o **sol do escudo** de Thessa, na mesma posição de tela (o mesmo anel; o do escudo sem a chama). |
| **Encounter swirl** (§5, §8) | 7 → 8 | Torção polar + mosaico + dissolução Bayer para branco entrando na batalha. |
| **Batalha e turnos** (§6), aqui em **corte vertical** | 8 | Grupo no adarve (alto do quadro), Rasgados subindo a face, janelas embaixo; turnos de Thessa (ESCUDO), Nara (SEIVA), Iros (aviso) e Kael (IGNIRA). |
| **Cor protegida** (§3) | 5, 8, 9, 10 | O ouro (38–41) só em Ignira e na luz dela: a brasa que reage a Thessa; o risco dourado vertical da descida de Kael; no quadro final, a brasa nas costas de Kael é o único ouro, oposta ao ponto vermelho do horizonte. O sol do escudo e o símbolo usam mostarda/areia. |
| **Caixa de diálogo como legenda, digitada** (§4) | todas | Narração sem retrato; cada personagem com retrato 32×32 e blips de altura própria; Thessa com moldura de pedra (pele `stone` da série, a muralha) nas falas dela. |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (tempo 0,5 s, compasso 2 s); cortes em compasso ou meio compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~186 e 236 (≤ 1440 px); abaixo dela o mundo continua sem informação essencial. Janelas da batalha entre y_fb 140 e 184. Nada importante à direita acima de y 150 fora das janelas (coluna de ícones do Shorts).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–9 | **A estrada vermelha** | Desfiladeiro de arenito sob a tarde quente; o ar treme (linhas deslocadas em xadrez). Três silhuetas pequenas surgem no fundo e **vêm em direção à câmera**: Iros à frente com o astrolábio, Nara, Kael (a brasa de ouro no ombro). Trocam de escala em degraus (figura pequena → sprite) ao passar marcos de pedra. Iros aponta para além: "O ponto fica além da muralha!" | Plano fixo baixo com profundidade (aproximação frontal), 3 camadas | Gancho: calor, pedra vermelha, o grupo vindo até nós; novo eixo de movimento | Vento quente com areia (ruído filtrado), passos no cascalho; o baixo de pedra sozinho (triângulo), depois o motivo em pulso 25 % |
| 2 | 9–19 | **Pedrarrubra** | A câmera **desce** por uma torre de portão: estandartes vinho batendo, ameias, a face de arenito em fiadas, seteiras, até o portão enorme onde os três, pequenos, param e olham para cima. Título "A MURALHA · CAPÍTULO 4" por dissolução Bayer, ≥ 4 s, sobre a face de pedra | Inclinação para baixo em pixels inteiros (≈ 300 px), depois fixo sob o título | Escala da fortaleza, de cima para baixo (o contrário das revelações anteriores) | Estandartes estalando, vento alto; o motivo completo pela primeira vez com eco; sino de alarme entra no fim (J-cut) |
| 3 | 19–27 | **O alerta** | Adarve em perfil: guardas correm, o sino bate; Thessa (fora de quadro): "Guardas, apaguem as brasas!"; guardas jogam areia nos braseiros um a um, cada um solta vapor e tira um anel de luz quente; o quadro escurece por degraus até a luz rasante do sol baixo. Silêncio real quando o último braseiro apaga | Rolagem lateral → fixa quando o último apaga | Regra do mundo (brasas são luz vermelha) como preparação militar; tensão | Sino, passos em pedra, areia caindo, vapor; a passacaglia ganha caixa de ruído (marcha); **silêncio real** ~0,5 s no último braseiro |
| 4 | 27–39 | **Thessa** | Os três sobem a escada para o adarve; uma lança curta desce na frente de Kael e barra o caminho. Contra-plongée: Thessa, trança ao vento, escudo-torre nas costas com o sol gravado. **Ficha de personagem** desliza (THESSA · ESCUDEIRA · HP/MP · ESCUDO-TORRE · LANÇA CURTA). Thessa: "Ninguém sobe na muralha ao entardecer." Kael: "Viemos ajudar." Thessa: "Então fiquem atrás do meu escudo." | Fixo em contra-plongée, UI num terço (ficha à direita) | Apresentar Thessa pela gramática do gênero; firme, protetora | Lança batendo na pedra (metal), blips; entra a voz de Thessa na trilha: trompa de pulso 50 % grave, notas longas |
| 5 | 39–48 | **Ela reconhece Ignira** | A brasa de Ignira pulsa sozinha quando Thessa se aproxima (close do ombro de Kael). Mosaico da brasa para o **olho de Thessa** (retrato grande). Thessa: "Essa brasa… Onde achou essa espada?" Kael: "Num templo em ruínas. Você a conhece?" Thessa vira o rosto: "Conheço histórias." | Insertos: close da brasa → mosaico → retratos grandes alternados (quadro dentro do quadro) | O segredo de Thessa mostrado pelo rosto, não dito | Estalo da brasa, batida de coração (o som orgânico do capítulo, em Thessa), vento; só a trompa e o baixo |
| 6 | 48–56 | **A luz vermelha** | Plongée do alto das ameias sobre a planície de fora: os pilares de pedra da planície projetam sombras longas em direção à muralha; o sol desce e a luz que passa entre as sombras fica vermelha, faixa a faixa (rampa vermelha só dentro das faixas). Iros, com o astrolábio: "Três pontos! É ali que as fendas vão abrir!" — três **marcadores de alvo** piscam no chão. Silêncio real quando a primeira faixa toca o primeiro marcador | Plongée fixo segurando a luz que muda | A previsão de Iros como geometria; a regra do mundo visível | Zumbido grave do poente, travas do astrolábio, blips dos marcadores; camadas da passacaglia saem uma por faixa (desmontar a parede); **silêncio real** ~0,6 s; o primeiro som depois é o estalo da fenda |
| 7 | 56–64 | **O ataque** | Plano geral de fora: a muralha inteira em vermelho rasante; três fendas abrem no chão, exatamente nos marcadores; Rasgados saem e **escalam** a face. No adarve, Thessa ergue a lança: "Escudos à frente!" Redemoinho de encontro | Geral fixo de baixo para cima → swirl | O ataque pelos pontos previstos | Estalos de fenda, garras na pedra, gritos de guarda distantes; marcha em colcheias até o swirl |
| 8 | 64–80 | **A batalha da muralha** | Corte vertical: adarve no alto com os quatro **de frente** (guardas nas pontas), a face de arenito, Rasgados subindo. Janela de grupo com HP/MP. Um guarda espeta a lança: atravessa ("SEM EFEITO!"). Turno de Thessa: ESCUDO → o escudo-torre acende branco-prata, uma parede de luz empurra os Rasgados face abaixo ("REPELIDOS!"). Um Rasgado salta em Iros; turno de Nara: SEIVA → a flecha crava, o cipó verde brota e puxa Iros para longe ("CIPÓ DE SEIVA!"). Iros, apontando o sol que encosta no horizonte: "Última luz! Agora, Kael!" Turno de Kael: IGNIRA → Kael salta do adarve, desce pelo cipó com Ignira acesa e o **risco dourado vertical** atravessa a face de cima a baixo, desfazendo os Rasgados ("DESFEITOS!"). O sol some: as fendas fecham | Batalha em corte vertical, fixa; tremores; o risco dourado percorre a altura do quadro | Os quatro sistemas juntos (prata, seiva, leitura do céu, ouro) | Marcha completa com a trompa de Thessa; escudo (sino metálico + zumbido branco), flecha e cipó (estalo vegetal, rangido), salto, descida (whoosh longo), golpe e dissolução dourada; a banda sobe meio tom no risco dourado |
| 9 | 80–89 | **O símbolo** | Anoitecer azul ao pé da muralha. Um bloco da fundação, rachado na batalha, cai e revela um **anel de sol com uma chama no centro**. Thessa se ajoelha, toca o sinal. Iros: "Esse é o sinal dos guardiões do Santuário!" Mosaico do símbolo para o **sol do escudo** dela (mesmo anel, centro vazio). Thessa cobre a pedra com areia e se levanta, calada. Nara, baixo, para Kael: "Ela sabe mais do que diz." A brasa de Ignira pulsa uma vez | Inserto de cima no símbolo → match cut por mosaico → plano médio a três | A pista do capítulo e o segredo de Thessa | Pedra rachando e caindo, areia escorrendo; o baixo de pedra sozinho, grave; sino baixo no match cut; estalo da brasa no silêncio de Ignira |
| 10 | 89–105 | **Os quatro** | No adarve, à luz da lua: Thessa prende o escudo nas costas: "Essa ameaça não vai parar aqui. Eu vou com vocês." Janela de grupo: a quarta linha se preenche — "THESSA ENTROU NO GRUPO!" (fanfarra). Corte para o plano geral noturno: os quatro **diante da muralha**, pequenos contra a pedra; ao sul, no horizonte, uma escuridão sobe e **apaga as estrelas**, com um ponto vermelho na base. Narração; pergunta; vinheta | Plano médio fixo → geral noturno estável sob a pergunta (a câmera desce devagar 1 tela antes de parar) | Grupo completo e gancho do Cap. 5 | Fivela, fanfarra de item (pulso + triângulo), grilos, vento noturno; pulso grave da escuridão; a passacaglia reerguida pelos quatro e o motivo terminando **na dominante sem resolver**; pad grave (passa-baixa ~260 Hz) sob a pergunta e a vinheta |

**Plano-assinatura:** cena 8 — Kael salta do adarve e desce a face da muralha pelo cipó de Nara com Ignira acesa; um **risco dourado vertical** corta o quadro de cima a baixo e os Rasgados que escalavam se desfazem em faíscas de ouro, enquanto o escudo de prata de Thessa segura o alto.

**Movimentos de câmera:** fixo com aproximação em profundidade (1), inclinação para baixo (2), rolagem lateral (3), contra-plongée fixo com UI num terço (4), insertos + mosaico + retratos (5), plongée fixo segurando a luz (6), geral de baixo + swirl (7), corte vertical fixo com tremores e o risco que percorre o quadro (8), inserto de cima → mosaico → médio (9), médio → descida lenta → geral noturno (10). Nenhuma direção de câmera repetida em duas cenas seguidas.

## 6. Falas e beat sheet (rascunho; ajustar às tomadas reais)

Narrador (N) e personagens falados (proposta; ver §0 Vozes). Âncoras de início:

| Cena | Âncora | Quem | Fala |
|---|---|---|---|
| 1 | 2,3 | N | "Seguindo a pista de Céu-Alto, os três chegaram às terras de pedra vermelha." |
| 1 | 6,9 | Iros | "O ponto fica além da muralha!" |
| 2 | 9,4 | N | "Ali se erguia a Muralha de Pedrarrubra, que guarda as fronteiras de Eldoria." · título 14,3–18,6 |
| 3 | 19,3 | N | "O entardecer se aproximava, e a fortaleza inteira entrou em alerta." |
| 3 | 23,8 | Thessa (fora de quadro) | "Guardas, apaguem as brasas!" |
| 4 | 27,5–30,5 | — | ficha: THESSA · ESCUDEIRA |
| 4 | 30,8 | Thessa | "Ninguém sobe na muralha ao entardecer." |
| 4 | 33,9 | Kael | "Viemos ajudar." |
| 4 | 35,9 | Thessa | "Então fiquem atrás do meu escudo." |
| 5 | 40,0 | Thessa | "Essa brasa… Onde achou essa espada?" |
| 5 | 43,0 | Kael | "Num templo em ruínas. Você a conhece?" |
| 5 | 45,9 | Thessa | "Conheço histórias." |
| 6 | 48,3 | N | "Quando o sol ficou vermelho, Iros viu onde a luz tocaria primeiro." |
| 6 | 52,6 | Iros | "Três pontos! É ali que as fendas vão abrir!" |
| 7 | 56,3 | N | "As fendas se abriram, e os espectros avançaram contra a muralha." |
| 7 | 60,9 | Thessa | "Escudos à frente!" |
| 8 | 64,4 | N | "Armas comuns atravessavam as sombras." |
| 8 | 72,4 | Iros | "Última luz! Agora, Kael!" |
| 8 | 75,6 | N | "Só a luz dourada de Ignira podia desfazê-los." |
| 9 | 81,2 | Iros | "Esse é o sinal dos guardiões do Santuário!" |
| 9 | 86,0 | Nara | "Ela sabe mais do que diz." |
| 10 | 89,4 | Thessa | "Essa ameaça não vai parar aqui. Eu vou com vocês." |
| 10 | 93,2–96,0 | — | mensagem: THESSA ENTROU NO GRUPO! |
| 10 | 96,2 | N | "E, no horizonte, a escuridão começava a subir." |
| 10 | 98,3 | N | pergunta: "E você, confiaria em quem guarda segredos?" |

Não há fato do mundo real no roteiro (exceção da série). Narração usa "espectros" (nome narrado desde a v2 do Cap. 1); o texto do jogo diz "Rasgados". Thessa não mente: "Conheço histórias" e o silêncio diante do símbolo são verdade incompleta (a mentira é do Cap. 8). Sem convite falado na vinheta (precedente do canal); o botão INSCREVA-SE permanece.

## 7. Mapa de cues e partitura

120 bpm, **si dórico** (o motivo da série transposto: Si–Ré–Mi–Fá♯ · Lá–Fá♯, dominante = Fá♯), variação regional "pedra". Eco estilo 16-bit (taps ~210/350 ms, realimentação 0,35, passa-baixa no laço). Forma: **passacaglia de pedra** — um baixo de triângulo de quatro notas (Si–Lá–Sol–Fá♯, um compasso cada) que se repete como fiadas de pedra; cada cena empilha uma fiada (camada) por cima; na cena 6 as fiadas saem uma por faixa de luz (a parede desmontando) até o silêncio; a batalha reergue tudo em marcha; o fim empilha as quatro vozes do grupo. Vozes da série mantidas: Kael (pulso 50 %/25 %), Iros (arpejo de triângulo), Nara (staccato de pulso 12,5 %) e, **nova**, Thessa (trompa de pulso 50 % grave em oitavas, notas longas).

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–4 | 1 | Vento quente; o baixo de pedra sozinho; no compasso 3 entra o motivo em pulso 25 % (Kael) com staccato de Nara e arpejo de Iros espaçados |
| 5–9 | 2 | Motivo completo e aberto com eco sobre o baixo; pedal sob o título; sino de alarme no fim (J-cut) |
| 10–13 | 3 | Marcha: caixa de ruído LFSR em colcheias sobre o baixo; corte para **silêncio real** no último braseiro (~26,0–26,5 s) |
| 14–19 | 4 | A trompa de Thessa entra (quatro notas longas, uma por compasso); blips por cima |
| 20–24 | 5 | Só baixo e trompa, piano; batida de coração; o motivo sobe até a dominante e para |
| 24–28 | 6 | Drone do poente; as fiadas saem uma por faixa de luz (bit-drop por faixa); **silêncio real** 0,5 s quando a faixa toca o marcador (55,0–55,5 s); estalo de fenda J-cut |
| 28–32 | 7 | Marcha em colcheias crescendo; garras como percussão; até o swirl |
| 32–40 | 8 | Batalha: baixo + marcha em semicolcheias + as quatro vozes; meio tom acima no risco dourado; corte seco no sol que some (77,5 s), um compasso só de baixo |
| 40–44 | 9 | Baixo de pedra grave sozinho; sino baixo no match cut; o motivo em caixa de música só até a dominante |
| 44–52 | 10 | As quatro vozes empilhadas sob "Eu vou com vocês"; fanfarra de item; motivo completo devagar terminando **na dominante (Fá♯) sem resolver**; pad grave (passa-baixa ~260 Hz) sob a pergunta e a vinheta; nada melódico na faixa da voz depois dela |

Silêncios reais: (a) cena 3, último braseiro apagado (~26,0–26,5 s), zero digital em todos os stems; (b) cena 6, a luz vermelha toca o primeiro marcador (55,0–55,5 s), zero digital; o primeiro som depois é o estalo da fenda. Som como transição: J-cut do sino de alarme no fim da cena 2; L-cut da batida de coração da cena 5 sobre o corte para a cena 6; J-cut do estalo de fenda no fim da cena 6.

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Vento quente com areia | Passos no cascalho, astrolábio (trava), couro | Baixo de pedra + motivo em pulso |
| 2 | Vento alto | Estandartes estalando, brilho do título; sino (J-cut) | Motivo aberto com eco |
| 3 | Vento no adarve | Sino de alarme, passos em pedra, areia jogada, vapor do braseiro | Marcha; silêncio |
| 4 | Vento no adarve | Lança batendo na pedra, passos na escada, fivelas, blips | Trompa de Thessa |
| 5 | Vento baixo | Estalo da brasa, batida de coração | Baixo + trompa |
| 6 | Zumbido do poente | Travas do astrolábio, marcadores, bit-drop por faixa | Fiadas saindo; silêncio |
| 7 | Vento que cai | Estalos de fenda, garras na pedra, swirl | Marcha crescendo |
| 8 | — | Lança atravessando (vazio), escudo (sino metálico), parede de prata, flecha, cipó brotando, puxão, salto, descida, golpe, dissolução, fendas fechando, cursor, seleção | Batalha a quatro vozes |
| 9 | Noite, grilos | Pedra rachando e caindo, areia escorrendo, mão na pedra, estalo da brasa | Baixo grave + sino |
| 10 | Grilos, vento noturno | Fivela do escudo, fanfarra, passos, pulso grave da escuridão | Quatro vozes; dominante; pad |

Mix (canal/QUALITY): música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB, ambiência 20–24 dB; ducking ataque ~150 ms / liberação ~400 ms; vinheta com `music_envelope` e `add_outro_sounds` oficiais (assinatura a −11,5 dB, memória do canal). Fim planejado contra o problema de LRA/ASR: pad grave nos últimos ~6 s e nada melódico na faixa 300–600 Hz depois da pergunta.

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4) com a fonte própria da série (capital 7 px = 42 px na tela), digitando a ~39 car/s (narração) e na velocidade de cada personagem quando falado (Iros mais rápido, Thessa mais lenta). ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s).
- Narração sem retrato. Kael, Nara, Iros e Thessa com retrato 32×32; Thessa em moldura de pedra. "Guardas, apaguem as brasas!" (fora de quadro) com o retrato de Thessa em silhueta (ela ainda não foi apresentada).
- Mensagens de batalha e sistema na janela fina do alto (y_fb ≥ 44), ~2,6–2,9 s cada (memória da série). Menus de batalha como gesto de interface (o comando é anunciado pela mensagem). A ficha de personagem é texto lido: ≥ 3 s, sem fala ao mesmo tempo.
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela.
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas (narração e diálogos falados).

## 10. Pergunta final e encerramento

Pergunta: **"E você, confiaria em quem guarda segredos?"** (43 caracteres; liga-se a Thessa e à fala de Nara). Vinheta: `plan.mjs --total 105` → `t0 = 102`. A pergunta é a última fala, com ≥ 3,5 s de leitura antes da vinheta; com 3 linhas ela desce até y_fb ≈ 173 (memória da série): no quadro final, entre y 99 e 173 só céu (a escuridão sobe do horizonte abaixo de y ~185 e cresce para os lados, não para o centro); muralha e personagens abaixo de y 180.

## 11. Continuidade criada neste capítulo

Registrar em `../eldoria-temporada/CONTINUIDADE.md`: dias depois do Cap. 3; Pedrarrubra por fora (torre de portão, estandartes vinho, face de arenito, adarve, braseiros) e por cima; a fortaleza apaga as brasas ao entardecer; Thessa apresentada (ficha, falas, aparência com túnica vinho); ela reconhece Ignira e se cala ("Conheço histórias"); a brasa de Ignira reage a ela; magia branco-prata do escudo repele (não fere); flecha de seiva de Nara faz brotar cipó (não fere); Iros prevê onde a luz vermelha toca; símbolo dos guardiões do Santuário (anel de sol com chama) na fundação de Pedrarrubra, semelhante ao sol do escudo (centro vazio); Thessa o esconde; Thessa entra no grupo (HP/MP); a escuridão ao sul que apaga as estrelas. Ignira não fala.

## 12. Referências novas da série

Sem alterar os nove `serie/*.js` existentes, acrescentar `serie/muralha.js`: Thessa de lado/de frente/de costas com túnica vinho, escudo nas costas ou empunhado (sem duplicar o escudo das costas), lança curta, retrato com moldura própria e expressões (firme, desconfiada, surpresa contida, triste), poses novas (barrar com a lança, erguer o escudo, apontar com a lança, ajoelhar, prender o escudo), o escudo-torre em close (sol gravado), o **símbolo dos guardiões**, a luz branco-prata do escudo, a flecha de seiva e o cipó verde, Rasgado escalando, guarda da muralha (figura própria), figuras pequenas dos quatro, janela de grupo com HP/MP e ficha de personagem; e `serie/sheet4.js` com a folha `?sheet=6`. Copiar para `eldoria-temporada/serie/` só na entrega, com hashes em `REFERENCIA-VISUAL.md`.

## 13. Depois do DEMO.md — "não é o demo de novo"

`DEMO.md` lido só depois das seções 0–12. Coincidências avaliadas antes de desenhar:

- O "único movimento memorável" do demo é uma **inclinação de três telas para cima** pela porta até a rosácea, e de volta. A cena 2 também inclina (gramática do STYLE §6), mas **para baixo**, uma vez só, ~1,7 tela, do céu ao portão onde os três aparecem pequenos; não volta e não é o plano-assinatura. A assinatura deste capítulo é o **risco dourado vertical** da descida de Kael (cena 8), um movimento do personagem dentro de um quadro fixo.
- A perda do demo é **segurar o quadro enquanto a paleta colapsa**, com uma batida de silêncio. A cena 6 segura o quadro enquanto a **luz** muda, mas por faixas espaciais (a sombra das ameias), sem trocar a profundidade de cor; a cena 3 escurece por anéis de luz que se apagam, não por tabela.
- A batalha do demo é lateral (inimigo à esquerda, grupo à direita). A cena 8 é um **corte vertical**: grupo no alto, de frente, inimigos subindo de baixo. Também difere das batalhas laterais dos Caps. 2 e 3.
- O clímax do demo é o herói **de costas no limiar**. Nenhum plano de costas neste capítulo: o grupo chega **de frente** (cena 1) e o quadro final mostra os quatro **de perfil** diante da muralha, pequenos, com a escuridão do lado oposto.
- Mosaico, redemoinho, mensagens no alto, menus e caixa como legenda são gramática do gênero (STYLE §4–§6); composições e comandos são próprios. A fanfarra de item na entrada de Thessa é uma técnica listada no STYLE §7 ("item-get fanfare as punctuation"), sem melodia de jogo existente.

| Aspecto | Demo | Capítulo 2 | Capítulo 3 | Este capítulo | ≠ demo? | ≠ Cap. 3? |
|---|---|---|---|---|---|---|
| Estrutura | Memória em três eras de cor, ponto de salvamento | Jornada com formação de grupo (janela de GRUPO que se enche) | Um dia marcado por um relógio de jogo (manhã → poente → noite) | Defesa de posição numa fortaleza vertical: chegada, recrutamento por ficha, previsão do ataque, batalha em corte, segredo | Sim | Sim |
| Abertura | Rolagem longa por colunata, herói pequeno | Teaser de olhos no escuro → ponte ao amanhecer | Close do astrolábio → mosaico → saída do bosque | Grupo vindo **em direção à câmera** por um desfiladeiro tremido de calor | Sim | Sim |
| Plano-assinatura | Inclinação pela porta / cor saindo do herói | Runa de cima: o ouro corre e cinco chamas morrem | No pôr do sol, a estrela acende e o feixe desce do telescópio à runa | Kael desce a face da muralha pelo cipó: risco dourado vertical de cima a baixo, escudo de prata no alto | Sim | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação → limiar | Teaser → mapa vertical → rolagem → fixo → inclinação ↑ → … → cima | Close + mosaico → lateral → geral em lapso → grua → corte vertical → cima → ocular → geral → batalha → cima → médio → geral | Profundidade frontal → inclinação ↓ → rolagem lateral → contra-plongée com UI → insertos/mosaico/retratos → plongée → geral de baixo + swirl → batalha em corte vertical → inserto de cima/match cut → médio → descida → geral noturno | Sim | Sim |
| Forma da trilha | Camadas saem no colapso, silêncio, banda volta, resolve no fim | Uma voz → três fora de fase → silêncio → três no compasso → dominante | Relógio que acelera, para no pôr do sol, sino da estrela, dominante | Passacaglia: baixo de pedra que se repete, fiadas empilhadas por cena, desmontadas pela luz (silêncio), reerguidas em marcha, quatro vozes no fim, dominante | Parcial (silêncio antes do pico é regra do DIRECTOR §6) | Sim (motivo da série por regra da bíblia; forma nova) |
| Final | Cartão CONTINUE | Seis chamas na runa; os três vistos de cima; pergunta | A cúpula fecha; geral noturno com os três descendo; ponto vermelho | Os quatro de perfil diante da muralha; a escuridão que apaga as estrelas ao sul; pergunta | Sim | Parcial (geral noturno com ponto vermelho no horizonte continua o gancho do Cap. 3; composição, escala e a escuridão são novas) |

Contra o demo: 5 diferem, 1 parcial. Contra o Capítulo 3: 5 diferem, 1 parcial. Contra o Capítulo 2: os seis diferem (a batalha em corte vertical substitui a lateral; a janela de grupo reaparece só como sistema da série, agora com MP).

Técnicas aprendidas no DEMO.md e usadas como técnica (não composição): passos de mosaico (10 → 1 em ~0,75 s), redemoinho em `s^1.6`, cursor que balança 1 px a 4 fps e para na hesitação, faixas de luz em xadrez 50 % com borda 25 %, tremor 3–2–1 px em 8 quadros, fanfarra de item como pontuação. O motor da série já as implementa.

## 14. Riscos

- Cena 1 com figuras pequenas ao longe: contorno e contraste contra arenito (laranja sobre laranja): céu claro atrás, figuras com contorno de tinta, sombra no chão.
- Cena 6 e 7 em vermelho: luma média ≥ ~20 e silhuetas dos Rasgados com aro violeta contra a pedra vermelha (vermelho sobre vermelho é falha do DIRECTOR §10): a face da muralha fica na sombra azulada fora das faixas.
- Batalha de 16 s com quatro turnos: mensagens curtas (≤ 4 + narração), menus como gesto; personagens de frente no adarve com ≥ 26 px de altura.
- Diálogos falados densos nas cenas 4–5: cada caixa ≥ fala + 0,6 s; se a soma não couber, encurtar o texto, nunca acelerar a voz.
- "Pedrarrubra", "Céu-Alto", "Ignira", "Thessa", "Santuário" no ASR: termos críticos; diagnosticar antes de declarar expectativa alternativa. Vozes multilíngues lendo português: conferir cada tomada.
- Fim da mix: pad grave e nada melódico na faixa da voz depois da pergunta.

## 15. Ajustes feitos durante a produção

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| Fala thessa1 | "Apaguem as brasas!" | "Guardas, apaguem as brasas!" | O ASR ouvia "Apaguei" em 7 de 7 variações de pronúncia (a ordem virava passado); com o vocativo é ouvida certo e soa mais como comando |
| Pronúncia thessa5 | fala "Conheço histórias." | PRONÚNCIA "Conheço... histórias." (texto igual) | O ASR ouvia "Conheça"; a pausa curta resolve e combina com Thessa virando o rosto |
| Fala l02 | "…Pedrarrubra, guardiã das fronteiras…" | "…Pedrarrubra, que guarda as fronteiras…" | "guardiã das" era ouvido como "guardiando"/"guardião" em todas as variações |
| Tempos da cena 5 | thessa4 40,0 · kael2 43,0 · thessa5 45,9 | 39,65 · 42,5 · 45,95 | As tomadas reais de Kael (3,1 s) e da pausa nova de Thessa não cabiam; troca de expressão de Kael acompanha (42,35) |
| Iros aponta (cena 1) | fala e gesto em 7,0 | 6,7 (gesto 6,7–8,6) | A caixa de diálogo precisa ficar ≥ 0,3 s depois da fala, antes do corte em 9 s |
| Cena 6 | marcadores 52,3/52,85/53,4; silêncio 54,7–55,3; fenda 55,3 | 52,2/52,6/53,0 (logo após "Três pontos"); silêncio 55,0–55,5; fenda 55,5 | A fala nova de Iros dura 3,0 s e terminava dentro do silêncio |
| Narração l08 | 95,4 | 95,25 | Folga com a pergunta final |
| Golpe de Kael (cena 8) | menu 73,35 · carga 74,0 · golpe 74,62 · pouso 75,35; sol some 77,0; DESFEITOS! 75,5 | menu 73,6 · carga 74,95 · golpe 75,52 · pouso 76,25; sol some 77,5; DESFEITOS! 76,35 | Na mix o golpe cobria o nome "Kael" (o ASR ouviu "Kyle"); agora Kael age depois da ordem e o risco dourado acompanha "Só a luz dourada de Ignira" |
| Sino de alarme (cena 3) | bate até 25,3 s | para em 22,6 s, antes da ordem de Thessa | Na mix o sino encobria "apaguem"; a ordem dela corta o alarme |
| Final da trilha | motivo lento até 99,8 s; pad 0,3 | motivo termina em 98,2 s, antes da pergunta; pad 0,15 | Música só 12,7 dB abaixo da voz na pergunta; teto por fala (música −17 dB, efeitos −12 dB, ambiência −18 dB) |
| Fim da cena 10 | THESSA ENTROU NO GRUPO! 93,0–95,55; corte p/ horizonte 95,3; l08 95,25; pergunta 98,4 | mensagem 93,0–96,5; corte 96,5 (no meio de l08); l08 94,9 (começa sob a mensagem, que fica no alto); pergunta 97,96; escuridão sobe de 96,9; motivo final 94,0–97,8 | Readcheck: a mensagem ficava 2,0 s (precisa 2,83 s) e a pergunta 3,56 s (precisa 3,9 s); a vinheta é fixa em 102 s |

## 16. Pontos para a aprovação do storyboard

1. **Vozes dos personagens** (§0): falados com vozes próprias (amostras em `storyboard/vozes/`) ou só texto de jogo como nos Caps. 2–3.
2. Túnica **vinho** de Thessa (§0.3) em vez do vermelho-vivo do rig antigo.
3. Magia branco-prata do escudo **repele** (não fere); flecha de seiva de Nara faz brotar **cipó** (não fere) (§0.4–5).
4. O **símbolo dos guardiões**: anel de sol com chama no centro; o sol do escudo de Thessa é o mesmo anel com o centro vazio (§0.8).
5. A **escuridão** ao sul que apaga as estrelas, com o ponto vermelho do Cap. 3 na base (§0.9).
6. Falas provisórias em `ROTEIRO-EDITAVEL.md` (podem ser mudadas antes da voz).

**Aprovação do usuário (2026-11-10):** storyboard aprovado ("Aprovar e produzir"), depois de pedir a troca da fala de Iros na Cena 6 ("Ali, ali e ali! As fendas vão abrir ali!" → "Três pontos! É ali que as fendas vão abrir!", porque a repetição soava feia nas amostras). Valem as propostas dos pontos 1–6: personagens falados com vozes próprias (Kael = Brian Multilingual C, Iros = Giuseppe Multilingual C, Nara = Thalita Multilingual A, Thessa = Francisca A), túnica vinho, prata que repele, cipó de seiva, símbolo dos guardiões com o escudo de centro vazio e a escuridão ao sul.
