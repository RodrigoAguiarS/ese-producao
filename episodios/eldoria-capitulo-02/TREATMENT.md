# TREATMENT — A Última Chama de Eldoria · Capítulo 2: A Floresta dos Esquecidos

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão: `AGENTS.md` e `PRODUCAO.md` do produtor, `config/canal.json`, `config/ambiente.local.json`, `AGENTS.md` do Lemo, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md`, `DIRECTOR.md`, `styles/pixel-rpg/STYLE.md` **inteiro**; da série, `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md`, `REFERENCIA-VISUAL.md` e as duas folhas de modelo; do Capítulo 1, `TREATMENT.md`, `lines.json` (versão 2), `ROTEIRO-EDITAVEL.md`, `REBUILD.md`, revisões visual e final, folha de contato e todo o código autoral (`src/`, `tools/`), estudado como infraestrutura da série, não como composição a repetir.

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 2 de 10, slug `eldoria-capitulo-02`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo do Capítulo 1 por continuidade da série. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série, `src/serie/`). |
| Duração / cenas | **105 s** com a vinheta, **10 cenas**. Vinheta oficial nos últimos 3 s da cena 10 (`t0 = 102`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): o validador oficial da vinheta fixa 30 e `config/canal.json` define 30, como no Capítulo 1. Sprites em passos de 8–10 fps, chamas e brilhos a 15 fps; câmera e parallax em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | Narrador `pt-BR-AntonioNeural` (padrão do canal). Ignira com `pt-BR-FranciscaNeural` (−15 %, −8 Hz, eco na mix), como no Capítulo 1, numa única fala. Nara, Iros e Kael falam **só em texto** de jogo (caixa com retrato e blips de altura própria), sem voz. |
| Storyboard | Não solicitado: sem parada para aprovação. Folha de modelo e quadros de estilo como revisão interna. |
| Thumbnail | **Não gerar** (o usuário adiciona `thumbnail.png`). `poster.jpg` continua sendo entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Continuidade | Capítulo 1 **versão 2** é o cânone (as falas editadas pelo usuário: "Espectros da Noite", "espada ancestral", "Sua luz explodiu e eliminou os espectros", profecia "…e um novo herói surgirá"). `CONTINUIDADE.md` e `BIBLIA.md` §8 ainda descrevem a versão 1; corrijo os dois no fim deste capítulo. |
| Pesquisa científica | Exceção do usuário válida para toda a série (registrada no Capítulo 1): nenhuma afirmação científica; tudo é ficção declarada (`FACTS.md`). |

### Decisões de cânone tomadas com o usuário (2026-11-10)

1. **Nomes da bíblia preservados.** O brief chamava os novos heróis de Lyra (maga que investiga runas) e Thorne (arqueiro guardião da floresta). O usuário mandou manter **Nara** e **Iros**, como na bíblia. Resultado: **Iros** assume o papel de quem estuda as runas (aprendiz do Observatório de Céu-Alto, magia azul das estrelas, BÍBLIA §2.7) e **Nara** é a caçadora guardiã da floresta, com arco longo e aljava (BÍBLIA §4). Os relances dos dois no Capítulo 1 continuam válidos. Iros chega um capítulo antes do previsto no arco (era o Cap. 3); a bíblia será atualizada.
2. **As Seis Chamas.** Havia seis Chamas; cinco se apagaram há séculos sem que ninguém soubesse, e a de Aurin era a última acesa — daí o nome da série. A ameaça maior é quem vem apagando as Chamas uma a uma. Não revela o segredo do Capítulo 7 (Aurin era uma pessoa).
3. **Floresta dos Esquecidos** = o coração antigo do Bosque de Velin (onde Nara foi vista no Cap. 1), com pedras rúnicas mais velhas que os reinos.

### Decisões de continuidade minhas (registradas em `CONTINUIDADE.md` ao fim)

- **Odrin está vivo, ferido** (braço numa tipoia de pano). Ele entrega a Kael a **bainha de couro improvisada** prevista na bíblia para o Cap. 2. Fecha o fio aberto do Capítulo 1.
- Manhã seguinte ao eclipse: luz branca, fendas fechando devagar (BÍBLIA §2.2). Kael descansou (HP cheio, sem ferimento visível).
- Regra dos inimigos preservada: ferro e aço atravessam as criaturas; **luz azul das estrelas prende a sombra, não a desfaz**; só o ouro de Ignira desfaz. É isso que torna a união dos três necessária: a runa de Iros prende, as flechas de Nara — tocadas pela luz azul — ferem a forma presa, e Ignira termina.

## 1. Três estruturas candidatas

**A. A jornada em linha, com o grupo como sistema de jogo.** Partida → trilha no mapa → floresta → encontro com Iros → Nara aparece → desconfiança → sinais da criatura → lobo → batalha em grupo → runa → Seis Chamas. A janela de **GRUPO** do jogo vira narração: começa com um nome e dois espaços vazios ("KAEL · --- · ---"), se enche no instante em que os três decidem lutar juntos, e no fim ecoa nas seis chamas da runa (cinco espaços apagados). Força: segue a progressão do brief sem desvio e transforma "unir forças" num gesto de interface.

**B. A batalha já começou.** Abre no meio do combate com o lobo, três barras de HP baixas e o menu travado; mosaico para "naquela manhã" e reconstrói como os três chegaram ali. Gancho forte, mas a volta no tempo gasta 15 s de 105 e entrega o encontro antes da desconfiança, que perde o peso.

**C. O mapa da floresta como tabuleiro.** Uma visão de cima única da floresta; cada cena é um ponto do mapa que acende (vila, trilha, clareira, árvore alta, toca, pedra rúnica). Mostra a geografia da temporada, mas fragmenta o encontro em ilhas e enfraquece a ação e o movimento que o brief prioriza.

**Escolha: A**, com um único empréstimo de B: um **teaser de 2,4 s** na abertura (dois olhos vermelhos se abrindo no escuro da floresta, rosnado), que dá o gancho dos 3 primeiros segundos e volta como rima quando o lobo surge na cena 7. Abertura, final e forma da trilha saem do tema: abre com olhos no escuro (e não com o título), termina com uma pergunta que nenhum dos três sabe responder — quem apagou as outras cinco Chamas — e a trilha vai de **uma voz solitária** a **três vozes que não combinam** e, só na batalha, a três vozes presas no mesmo compasso.

## 2. Logline e arco

**Logline:** três estranhos que não confiam uns nos outros descobrem, diante de um lobo feito de sombra, que nenhum deles vence sozinho — e que a Chama apagada era só a última de seis.

- **Situação:** Kael parte de Vau-do-Ferro com Ignira nas costas; a floresta antiga o recebe.
- **Virada 1:** Iros nas runas, Nara no alto da árvore: desconfiança a três.
- **Ponto de tensão:** os cogumelos se apagam um a um; silêncio; o lobo sombrio.
- **Virada 2:** sozinha, cada arma falha; juntas (runa → flechas → Ignira), vencem.
- **Final:** a runa ancestral reage à espada e mostra seis Chamas, cinco apagadas há muito. Gancho: quem as apagou?

## 3. Referências de direção (próprias do tema)

1. **A Princesa Mononoke (Hayao Miyazaki, 1997), a floresta como presença viva.** *Aprender:* a floresta reage aos personagens antes deles falarem (luzes que acendem e apagam, silêncio que anuncia a criatura); a escala do bicho mostrada pelo que ele afasta. *Não tomar:* personagens, criaturas, desenhos, enquadramentos ou música.
2. **A gramática de formação de grupo dos RPGs de console de meados dos anos 90** (o aliado que chega desconfiado, a primeira batalha em que cada um tem sua vez, a mensagem "entrou no grupo"). *Aprender:* turnos como diálogo; o comando que falha sozinho e funciona em sequência; a janela de grupo como emoção. *Não tomar:* nenhum nome, personagem, interface, fonte, melodia, efeito ou layout de jogo existente.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Cor protegida + match cut** (§3, §8) | 1 → 10 | A brasa de Ignira (ouro, índices 38–41) aparece no ombro de Kael na cena 1 numa posição de tela; na cena 10 a sexta chama da runa acende **na mesma posição de tela**. O ouro só aparece em Ignira, na luz dela e na Chama da runa. |
| **Segurar enquanto a paleta muda / degraus de luz** (§3, §5, §6) | 6, 10 | Cena 6: quadro parado ao rés do chão, os cogumelos se apagam em onda e a tabela inteira desce 4 degraus; nada se move além da escuridão. Cena 10: cinco chamas da runa passam de pálidas a cinza-pedra por tabela, uma a uma; só a sexta segue em ouro. |
| **Encounter swirl** (§5, §8) | 7 → 8 | Torção polar + mosaico + dissolução Bayer para branco entrando na batalha. |
| **Batalha lateral e UI como narração** (§6, §8) | 1, 8, 9 | Janela de GRUPO com espaços vazios que se enchem ("Nara e Iros entram no grupo!"), turnos com menu e cursor, "SEM EFEITO!" da flecha sozinha, "SOMBRA PRESA!", dano que só aparece em sequência. |
| **Inclinação vertical em pixels inteiros** (§6) | 5 | A flecha crava no tronco; a câmera sobe a árvore gigante até Nara no galho. |
| **Visão de cima (overworld)** (§6) | 2, 9–10 | Trilha do vale até a floresta; depois a runa vista de cima com os três ao redor. |
| **Caixa de diálogo como legenda, digitada** (§4) | todas | Narração sem retrato; Nara, Iros e Kael com retrato 32×32 e blips; Ignira em caixa de ouro com ícone de brasa (pele da série). |
| **Luz por índice e fachos em xadrez 50 %** (§2) | 3, 4 | Cogumelos acendem por anéis Bayer (LIGHT por índice); fachos de sol na clareira em xadrez 50 % com borda 25 %. |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (tempo 0,5 s, compasso 2 s); cortes em compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~186 e 236 (≤ 1440 px); abaixo dela o mundo continua sem informação essencial. Nada essencial em x_fb > 160 abaixo de y_fb 150.

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–10 | **A partida** | 0–2,4 s: escuro de floresta, dois olhos vermelhos se abrem, rosnado; mosaico para o amanhecer. Ponte de três arcos sobre o vau, telhados de ardósia ao fundo, fendas fechando no céu claro. Odrin (tipoia) entrega a bainha de couro; Kael prende Ignira nas costas (a brasa de ouro fica no ombro); aceno; Kael sai pela direita. Janela GRUPO: "KAEL · --- · ---" | Teaser fixo → mosaico → plano geral fixo de perfil na ponte; personagens a 1/3 da altura do quadro de jogo no gesto da entrega | Gancho em 2 s; partida com ofício e afeto; fecha o fio de Odrin | Rosnado grave (orgânico) e silêncio; depois rio, pássaros da manhã, voz solitária do motivo em pulso 25 % |
| 2 | 10–20 | **A trilha** | Mapa de cima: o pontinho de Kael sobe a trilha do vale até uma muralha verde-escura de copas; o caminho entra entre duas árvores colossais; mosaico para o portal: dois troncos formam um arco sobre pedras com runas apagadas; título "A FLORESTA DOS ESQUECIDOS · CAPÍTULO 2" dissolve por Bayer | Visão de cima com pan vertical acompanhando Kael → mosaico → portal de frente, fixo | Jornada e escala do lugar; título sobre o limiar | Passos na trilha, vento no capim; o motivo passa ao "flautim" de tabela de onda; vento baixo da floresta entra antes do corte (J-cut) |
| 3 | 20–28 | **A floresta encantada** | Rolagem lateral → com 4 camadas: troncos distantes na névoa, troncos médios com musgo, chão com cogumelos, samambaias à frente. Os cogumelos azuis acendem quando Kael passa (anel Bayer), esporos sobem; uma pedra com runa pulsa azul uma vez, fraca | Rolagem lateral com parallax, Kael no terço esquerdo | A floresta reage ao herói; prenuncia as runas | Ambiência da floresta (vento nas copas, gotas), blips cristalinos de cada cogumelo, harpa em pulso 12,5 % |
| 4 | 28–38 | **Iros** | Clareira com fachos de sol em xadrez; menir de pedra com runas; Iros ajoelhado traça uma runa com luz azul; ouve Kael, levanta, mão erguida acesa em azul. Janela de nome "IROS". Caixa com retrato (desconfiado): "Não toque nas runas!" | Plano médio fixo de perfil → retrato entra em janela (mosaico para o retrato) | Primeiro encontro: curiosidade e defesa | Arpejo de triângulo (a voz de Iros) entra; zumbido de runa; blips de texto agudos |
| 5 | 38–48 | **Nara** | Uma flecha crava no tronco entre os dois (tremor 3–2–1). A câmera sobe o tronco gigante até Nara agachada no galho, arco tenso. Janela "NARA". Caixa com retrato (decidida): "Nem mais um passo." Kael aperta a luva (tique da bíblia) | Inclinação para cima em pixels inteiros (3 telas) → plano médio no galho | Apresenta a guardiã pela ameaça; escala da floresta | Assobio e impacto de flecha; corda rangendo; staccato de pulso 12,5 % (a voz de Nara), fora de fase com o arpejo de Iros — desconfiança na música |
| 6 | 48–56 | **Sinais** | Ao rés do chão: musgo, cogumelos grandes no primeiro plano, marcas de garra na casca. Os cogumelos se apagam em onda da esquerda para a direita; a tabela desce 4 degraus; uma pegada enorme se afunda no musgo. Silêncio total no fim | Plano fixo baixo, quadro parado enquanto a paleta muda | A ameaça mostrada pelo que ela apaga; respiro antes do pico | Camadas da música saem uma a cada degrau; pássaros param; respiração grave da criatura (o som orgânico); **silêncio real** 55,3–55,9 s |
| 7 | 56–64 | **O lobo sombrio** | Os três de costas, pequenos, diante da parede escura; os mesmos olhos do teaser se abrem; o lobo avança e cresce até ocupar metade do quadro (borda que treme, fiapos, olhos vermelho-claro); uiva; tremor; swirl | Costas no limiar (os três) → a criatura cresce em direção à câmera → redemoinho | Escala e revelação; rima com a abertura | Rosnado depois do silêncio (J-cut desde a cena 6), passos pesados, uivo; o ostinato de batalha nasce no swirl |
| 8 | 64–78 | **Batalha** | Mensagem "Nara e Iros entram no grupo!" e a janela GRUPO se completa. Turno de Nara: ARCO → a flecha atravessa: "SEM EFEITO!". Turno de Iros: RUNA → círculo azul no chão prende a sombra: "SOMBRA PRESA!"; as flechas de Nara ganham luz azul e ferem (−14, −16). Turno de Kael: IGNIRA → salto, golpe dourado; o lobo se desfaz em ouro por Bayer | Batalha lateral fixa: lobo à esquerda (≈ 70 px), grupo à direita em diagonal, janelas de mensagem, menu do personagem ativo e estado do grupo | Unir forças como sistema: cada comando falha sozinho e funciona em sequência | Tema de batalha em que as três vozes (Kael pulso 50 %, Nara pulso 12,5 %, Iros triângulo) entram no mesmo compasso; flecha, zumbido de runa, golpe metálico, dissolução em ouro |
| 9 | 78–88 | **A runa ancestral** | O musgo onde o lobo caiu se desfaz e revela um disco de pedra com sulcos; a câmera sobe (visão de cima) até o disco; os três ao redor; Kael aproxima Ignira: a brasa aumenta e o ouro corre pelos sulcos a partir do centro | Plano lateral curto → visão de cima, pan descendo até o disco (crane) | A descoberta nasce da batalha; a espada desperta a pedra | Cauda dourada do golpe atravessa o corte (L-cut); gotas; zumbido grave de pedra; motivo da série em sino de tabela de onda |
| 10 | 88–105 | **As Seis Chamas** | Silêncio; seis glifos de chama em volta do disco acendem um a um; cinco viram cinza-pedra por tabela; o sexto, no ponto do match cut, segue em ouro. Ignira (caixa de ouro, voz): "Seis chamas. A minha era a última." Narração: a pergunta de quem apagou as outras cinco. Quadro final: os três ao redor da runa, vistos de cima, abaixo da pergunta; vinheta | Visão de cima fixa → mosaico para o anel de glifos → visão de cima mais aberta, estável sob a pergunta | Revelação e gancho do Capítulo 3 | **Silêncio real** 88,0–88,5 s; cada glifo um sino; o motivo termina **na dominante sem resolver**; pad grave (passa-baixa ~260 Hz) sob a pergunta e a vinheta, nada melódico na faixa da voz depois dela |

**Plano-assinatura:** cena 10 — a runa vista de cima; o ouro de Ignira corre pelos sulcos e acende seis chamas em anel; cinco morrem para cinza-pedra, uma de cada vez, por troca de tabela, e só a sexta continua em ouro, no mesmo ponto de tela em que a brasa brilhava no ombro de Kael na cena 1.

**Movimentos de câmera:** teaser fixo + mosaico (1), pan vertical no mapa de cima (2), rolagem lateral → (3), plano médio fixo + mosaico para retrato (4), inclinação para cima (5), plano baixo fixo com troca de paleta (6), costas no limiar com a criatura crescendo (7), batalha fixa com tremor (8), sobe para a visão de cima (9), visão de cima fixa e mosaico (10). Nenhuma direção de câmera repetida em duas cenas seguidas; 9–10 compartilham o eixo de cima de propósito (descoberta → revelação no mesmo objeto).

## 6. Narração e beat sheet (rascunho; ajustar à fala real)

| Cena | Âncora | Fala (narrador, salvo indicação) |
|---|---|---|
| 1 | 3,0 | "Na manhã seguinte, Kael deixou Vau-do-Ferro em busca de respostas." |
| 2 | 10,75 | "A trilha o levou à Floresta dos Esquecidos, onde até o vento falava baixo." |
| 3 | 20,5 | "Cogumelos azuis acendiam a cada passo, e pedras antigas guardavam runas." |
| 4 | 28,5 | "Numa clareira, Iros, um aprendiz de Céu-Alto, estudava essas runas." · texto de Iros: "Não toque nas runas!" |
| 5 | 38,75 | "E do alto de uma árvore, Nara, a guardiã da floresta, já mirava os dois." · texto de Nara: "Nem mais um passo." |
| 6 | 48,5 | "Ninguém confiava em ninguém. Até que os cogumelos se apagaram, um a um." |
| 7 | 56,75 | "Das sombras surgiu o lobo sombrio, feito da mesma treva dos espectros." (ver §15) |
| 8 | 66,0 / 69,0 / 74,75 | "Sozinha, nenhuma arma o feria." / "Mas a runa de Iros prendeu a sombra, e as flechas de Nara enfim a feriram." / "Então Kael ergueu Ignira." |
| 9 | 79,0 | "Onde a fera caiu, uma runa ancestral despertou ao sentir a espada." |
| 10 | 89,0 / 93,0 / 97,75 | Ignira: "Seis chamas. A minha era a última." / "Se a Chama de Aurin era a última… quem apagou as outras cinco?" / pergunta: "E você, lutaria ao lado de estranhos?" |

Não há fato do mundo real no roteiro (exceção da série). Não há convite falado na vinheta (precedente do canal e do Capítulo 1); o botão INSCREVA-SE permanece.

## 7. Mapa de cues e partitura

120 bpm, **sol dórico** (o motivo da série transposto: Sol–Si♭–Dó–Ré · Fá–Ré, dominante = Ré), variação regional de "floresta". Eco estilo 16-bit (taps ~250/375 ms, realimentação 0,4, passa-baixa no laço). Ideia de forma: **três vozes** — Kael (pulso 50 %/25 %), Iros (arpejo de triângulo, "estrelas"), Nara (staccato de pulso 12,5 %, "flechas").

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–2 | 1 (teaser) | Nada além do rosnado grave e do vento; quase-silêncio |
| 2–5 | 1 | Motivo em pulso 25 % solo (a voz de Kael), com eco, sobre o rio |
| 6–10 | 2 | Motivo na tabela de onda "flautim" + baixo triângulo; mais aberto no mapa |
| 11–14 | 3 | Floresta: harpa em pulso 12,5 % (arpejos), pedal grave; cada cogumelo um blip cristalino afinado no acorde |
| 15–19 | 4 | O arpejo de triângulo de Iros entra por cima da harpa; zumbido de runa |
| 20–24 | 5 | O staccato de Nara entra **um tempo e meio fora de fase** com o arpejo de Iros (desconfiança audível) |
| 25–28 | 6 | As camadas saem uma por degrau de paleta; fica só um drone; **silêncio real** antes do corte |
| 29–32 | 7 | Rosnado, passos, uivo; ostinato de ruído cresce até o swirl |
| 33–39 | 8 | Batalha: as três vozes **no mesmo compasso**; quebra de 1 tempo no "SEM EFEITO!"; volta mais forte na runa; ataque final com a banda inteira |
| 40–44 | 9 | Cauda do golpe; pedal de pedra; o motivo em sino de tabela de onda, 4 notas |
| 44 | 10 | **Silêncio real** 0,5 s |
| 45–52 | 10 | Seis sinos (um por glifo), o motivo completo em sino com eco, terminando **na dominante (Ré) sem resolver** sob a fala de Ignira; pad grave sustentado (passa-baixa ~260 Hz) sob a pergunta e a vinheta; nada melódico na faixa da voz depois da pergunta |

Silêncios reais: (a) teaser, antes do primeiro rosnado (0–0,4 s quase-silêncio); (b) fim da cena 6, 55,3–55,9 s, zero digital em todos os stems; (c) início da cena 10, 88,0–88,5 s, zero digital. Som como transição: J-cut do vento da floresta no fim da cena 2; J-cut do rosnado da cena 7 logo depois do silêncio da 6 (é o primeiro som depois do silêncio); L-cut da cauda dourada do golpe sobre o corte 8 → 9.

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Vento de floresta (teaser); rio raso e pássaros da manhã | Rosnado, couro da bainha, fivela, passos na pedra | Motivo solo |
| 2 | Vento no capim; vento baixo da floresta (J-cut) | Passos na trilha, Bayer do título (brilho) | Motivo em flautim |
| 3 | Copas, gotas | Passos no musgo, blips dos cogumelos, pulso da runa | Harpa + pedal |
| 4 | Copas, inseto distante | Zumbido de runa, roupa ao levantar, blips de texto de Iros | Arpejo de Iros |
| 5 | Copas | Assobio e impacto de flecha, tremor, corda rangendo, blips de texto de Nara, couro da luva | Staccato de Nara fora de fase |
| 6 | Pássaros que param, vento que cai | Cogumelos apagando (blips descendo), pegada, respiração da criatura | Camadas saindo; silêncio |
| 7 | — | Rosnado, passos pesados, uivo, tremor, swirl | Ostinato crescendo |
| 8 | — | Cursor, seleção, flecha atravessando, erro de menu, círculo de runa, flechas que acertam, salto, golpe, dissolução, fanfarra do grupo | Batalha a três vozes |
| 9 | Gotas, pedra | Musgo se desfazendo, passos, brasa crescendo, ouro correndo nos sulcos | Pedal + sino |
| 10 | Brasa suave | Sinos dos glifos, pedra esfriando (bit-drop por glifo), blips graves da caixa de Ignira | Motivo na dominante, pad |

Mix (canal/QUALITY): música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB, ambiência 20–24 dB; ducking ataque ~150 ms / liberação ~400 ms; vinheta com `music_envelope` e `add_outro_sounds` oficiais (nível −11,5 dB, memória do canal). Fim planejado contra o problema de LRA/ASR: pad grave nos últimos ~6 s e nada melódico na faixa 300–600 Hz depois da pergunta.

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4) com a fonte própria da série (capital 7 px = 42 px na tela), digitando a ~39 car/s para a narração e ~22 car/s para as falas de texto, ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s).
- Narração sem retrato. Nara, Iros e Kael com retrato 32×32; Ignira na pele de ouro com ícone de brasa (identidade do Capítulo 1).
- Falas só de texto (Iros, Nara) ocupam a caixa quando a narração está calada — uma leitura por vez. Entram em `TEXTS` (readcheck), não no `.srt` de narração.
- Mensagens de batalha e sistema numa janela fina no alto (y_fb ≥ 44). Janela GRUPO pequena, nomes em caixa alta.
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela.
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, lutaria ao lado de estranhos?"** (37 caracteres; liga-se ao tema do capítulo). Vinheta: `plan.mjs --total 105` → `t0 = 102`. A pergunta é a última fala, com ≥ 3,5 s de leitura antes da vinheta; o busto/quadro importante fica abaixo da área da pergunta (y_fb ≈ 99–162 livre entre a pergunta e 102 s; memória da série).

## 11. Continuidade criada neste capítulo

Registrar em `../eldoria-temporada/CONTINUIDADE.md`: Odrin vivo e ferido; bainha de couro nas costas de Kael; Iros e Nara no grupo; a floresta e a runa das Seis Chamas; regra da luz azul que prende; o lobo sombrio (espectro grande, primeira criatura de 4 patas); a pergunta aberta sobre as outras cinco Chamas. Corrigir as entradas do Capítulo 1 para a versão 2 (Espectros da Noite; profecia "…e um novo herói surgirá").

## 12. Referências novas da série

Sem alterar `serie/*.js` existentes (hashes do Capítulo 1 preservados), acrescentar à referência da temporada um módulo novo com: arco longo e aljava de Nara, pose de mira e disparo; pose de conjuração de Iros e círculo rúnico azul; bainha de couro de Kael nas costas (lado, frente e costas) e pose de golpe com Ignira; o lobo sombrio em escala de batalha e de close; e uma folha de modelo nova (expressões de Nara e Iros, poses, adereços, lobo). Copiar para `src/serie/` do capítulo e registrar hashes em `REFERENCIA-VISUAL.md`.

## 13. Depois do DEMO.md — "não é o demo de novo" (e não é o Capítulo 1 de novo)

`DEMO.md` lido só depois das seções 0–12. Coincidências avaliadas antes de desenhar:

- O "único movimento memorável" do demo é uma **inclinação de três telas para cima numa porta**. Este capítulo tem uma inclinação para cima na cena 5 (o tronco até Nara). Mantida porque é gramática do STYLE §6 e serve à apresentação da personagem, mas **não** é o plano-assinatura, termina num personagem e não numa rosácea, e dura ~3 s.
- O clímax do demo é **o herói de costas no limiar com luz saindo**. A cena 7 também tem os heróis de costas, mas diante do escuro e de uma criatura, sem luz. O quadro final da cena 10 é visto **de cima**, não de costas, justamente para não repetir o clímax do demo. Uma versão com um monólito de pedra vertical e um anel rúnico visto de frente foi descartada nesta etapa: ficava perto demais da porta com anel rúnico do demo.
- Batalha lateral, janelas e mosaico são gramática do gênero (STYLE §5, §6); composições e comandos são próprios.

| Aspecto | Demo | Capítulo 1 | Este capítulo | Difere do demo? | Difere do Cap. 1? |
|---|---|---|---|---|---|
| Estrutura | Memória em três eras de cor, ponto de salvamento | Uma noite linear: invasão, perda, despertar | Jornada linear com formação de grupo como sistema (janela de GRUPO que se enche) | Sim | Parcial (ambos lineares; arco e sistema diferentes) |
| Abertura | Rolagem longa por colunata, herói pequeno | Plano fixo da Chama apagando, título | Teaser de olhos no escuro → ponte ao amanhecer com a entrega da bainha | Sim | Sim |
| Plano-assinatura | Inclinação pela porta / cor saindo do herói no limiar | Frente dourada cruzando o mapa da vila (escala de mapa, onda radial) | Runa vista de perto, de cima: o ouro corre pelos sulcos e cinco chamas morrem para cinza, uma a uma | Sim | Parcial (vista de cima e ouro em comum; objeto, escala e ação opostos: onda que inunda × chamas que morrem) |
| Caminho de câmera | Rolagem → menus → batalha → inclinação na porta → limiar | Fixo → rolagem → inclinação à lua → mapa → batalha → subida → inclinação para baixo → mapa → busto | Teaser/fixo → mapa vertical → rolagem → fixo + retrato → inclinação ↑ → fixo baixo com paleta → costas + criatura crescendo → batalha → subida para vista de cima → vista de cima | Sim | Sim |
| Forma da trilha | Camadas saem no colapso, silêncio, banda volta, resolve a dominante no fim | Motivo interrompido, camadas saem no eclipse, batalha cortada na hesitação, silêncio, banda, termina na dominante | Uma voz → três vozes fora de fase (desconfiança) → camadas saem na escuridão → silêncio → três vozes no mesmo compasso → sinos, termina na dominante sem resolver | Parcial (camadas que saem por degrau é recurso do STYLE §7) | Parcial (mesmo motivo da série por regra da bíblia; forma das três vozes é nova) |
| Final | Cartão CONTINUE | A espada diz o nome; busto; pergunta | Seis chamas na runa; os três vistos de cima; pergunta | Sim | Sim |

Contra o demo: 5 diferem, 1 parcial. Contra o Capítulo 1: 4 diferem, 2 parciais (a série compartilha motivo e linguagem por decisão da bíblia). Contra `rhaenys-meleys-vs-aemond-vhagar` (cel-anime-80s): estilo, mundo, câmera e trilha totalmente diferentes; comparação visual na `comparacao.jpg`.

Técnicas aprendidas no DEMO.md e usadas como técnica (não composição): passos de mosaico (10 → 1 em ~0,75 s), redemoinho em `s^1.6`, cursor que balança 1 px a 4 fps, fachos em xadrez 50 %. O motor da série (Capítulo 1) já as implementa.

## 14. Riscos

- Três personagens + lobo + janelas num quadro de 180 px de largura: grupo em diagonal, janelas enxutas, lobo com silhueta sólida e olhos claros.
- Cenas escuras (teaser, cena 6, cena 7) contra blackdetect e luma: escuro em azul/verde pontilhado, luma média ≥ ~20; medir nas provas.
- Falas só de texto competem com narração: janelas sem sobreposição; readcheck.
- "Ignira", "Iros", "Nara", "Céu-Alto", "Aurin" no ASR: termos críticos; diagnosticar antes de declarar expectativa alternativa.
- Fim da mix: pad grave e nada melódico na faixa da voz depois da pergunta.

## 15. Ajustes feitos durante a produção (com a fala real e as provas)

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| Fala l07 | "…surgiu um lobo gigantesco…" | "…surgiu o lobo sombrio…" | O ASR ouviu "mogo" em todas as decodificações (feixe 1 e 5, com e sem vocabulário): coarticulação nasal de "um lobo". Reescrita com o termo do brief; tomada nova reconhecida corretamente. |
| Tempos | provisórios | âncoras l01 3,0 · l02 10,75 · l03 20,5 · l04 28,5 · l05 38,75 · l06 48,5 · l07 56,75 · l08 66,0 · l09 69,0 · l10 74,75 · l11 79,0 · Ignira 89,0 · l12 92,75 · pergunta 97,5 (fim da voz 99,93; vinheta 102) | `tools/make_timeline.py` com as tomadas reais; `plan.mjs` sem avisos. |
| Cena 2 | Kael minúsculo atrás da caixa de diálogo | câmera do mapa mantém Kael em y 140; sprite de 5×9 com contorno | Prova de contato: ele sumia. |
| Título | duas linhas | três linhas ("A FLORESTA / DOS / ESQUECIDOS"), "CAPÍTULO 2" abaixo da verga | "DOS ESQUECIDOS" a 2× passava da margem lateral. |
| Cenas 9–10 | Kael ao sul do disco | Kael a sudoeste | Sua cabeça cobria a sexta chama (o ponto do match cut). |
| Quadro final | disco em y 214 | disco em y 228 | A pergunta da vinheta ocupa 3 linhas e desce até y ≈ 173. |
| Lobo de frente | juba elíptica | juba em tufos que se dissolve no escuro para baixo | Lia como um bloco retangular. |
| Batalha | menus de comando como texto de leitura | menus ficam ~1 s e não contam no readcheck; o comando é anunciado pela mensagem ("SEM EFEITO!", "SOMBRA PRESA!", "IGNIRA!") e pela narração | Três turnos em 14 s não comportam 2,5 s de leitura por menu sem atrasar a ação; é gesto de interface. Janela de GRUPO conta como leitura só depois de completa. |
| Ambiência | lacuna de 38 a 78 s | copas 28–50,5 s, vento que cai 50,5–55,3 s, gotas 78–88 s | A tabela de som (§8) pedia essas camadas; o espectrograma mostrou a falta. |
| Loudness | — | mix com LRA 14,6 → loudnorm do master em modo dinâmico, como no Capítulo 1 (LRA 15,1, aprovado nos checks oficiais) | Fim da mix já segue a memória do canal (pad grave, nada melódico na faixa da voz depois da pergunta, assinatura a −11,5 dB). ASR final confere falas inventadas nos trechos quietos. |
