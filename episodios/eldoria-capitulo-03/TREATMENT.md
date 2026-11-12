# TREATMENT — A Última Chama de Eldoria · Capítulo 3: O Céu-Alto

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão: `AGENTS.md` e `PRODUCAO.md` do produtor, `config/canal.json`, `config/ambiente.local.json`, `AGENTS.md` do Lemo, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md`, `DIRECTOR.md`, `styles/pixel-rpg/STYLE.md` **inteiro**; da série, `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md`, `REFERENCIA-VISUAL.md` e a folha `ref/folha-grupo-cap2.jpg`; do Capítulo 2, `TREATMENT.md`, `ROTEIRO-EDITAVEL.md`, `REBUILD.md`, `episode.json`, folha de contato e o código autoral (`src/film.js`, `src/serie/*.js`), estudado como infraestrutura da série; do Capítulo 1, a folha de contato e o registro de continuidade.

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 3 de 10, slug `eldoria-capitulo-03`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo dos Capítulos 1 e 2 por continuidade da série. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série, `src/serie/`, cópia conferida por hash). |
| Duração / cenas | **105 s** com a vinheta, **10 cenas** (uma por item da progressão do brief). Vinheta oficial nos últimos 3 s da cena 10 (`t0 = 102`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): validador oficial da vinheta e `config/canal.json`, como nos Capítulos 1 e 2. Sprites em passos de 8–10 fps, brilhos a 15 fps; câmera e parallax em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | Narrador `pt-BR-AntonioNeural` (padrão do canal). Kael, Nara e Iros falam **só em texto de jogo** (caixa com retrato e blips de altura própria), como no Capítulo 2. Ignira não fala neste capítulo (só a brasa reage). |
| Falas editáveis | `ROTEIRO-EDITAVEL.md` reúne narração **e** falas de texto por cena. As falas de texto ficam em `falas-texto.json`, lidas pela página: trocar uma delas não exige mexer na animação (só novo render e nova revisão visual). |
| Storyboard | **Solicitado** ("não pular o storyboard"): 6–9 planos renderizados com o código real, em folha única; **parar e aguardar aprovação** antes da voz e da produção. |
| Thumbnail | **Não gerar** (o usuário insere `thumbnail.png`). `poster.jpg` continua entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Pesquisa científica | Exceção do usuário válida para toda a série (Capítulo 1): nenhuma afirmação científica; o eclipse, seus ciclos e os registros de Iros são ficção do mundo de Eldoria (`FACTS.md`). |

### Conflitos entre o brief e o cânone (o cânone prevalece, como pede o brief)

1. **Iros já está no grupo.** No Capítulo 2 efetivamente produzido, Iros entra no grupo na Floresta dos Esquecidos e luta ao lado de Kael e Nara (CONTINUIDADE, Cap. 2, itens 6 e 10; a bíblia registra a antecipação). O brief diz "lá conhecem Iros" e "Iros decide acompanhar Kael e Nara". Adaptação:
   - Progressão 1 ("Kael e Nara deixam o Bosque de Velin"): os **três** saem do bosque; a narração diz "Kael e Nara deixaram o Bosque de Velin, guiados por Iros".
   - Progressão 4 ("Primeiro encontro com Iros") vira **"Iros em casa"**: é a primeira vez que Kael e Nara entram no mundo dele. O encontro novo é com o lugar e com o Iros astrônomo — curioso, ansioso, falando rápido — que eles ainda não conheciam.
   - Progressão 10 ("Iros se junta à jornada") vira **"Iros deixa a torre"**: ele tinha voltado para casa; decide fechar a cúpula e seguir com eles até a origem do eclipse, de vez.
2. **Habilidades de Iros.** Nada novo: a bíblia (§2.3, desde o Cap. 2) diz que a luz azul das estrelas **prende** a sombra e que flechas tocadas por ela ferem a forma presa; só o ouro desfaz. O brief pede que Iros use "conhecimentos astronômicos e instrumentos". Uso:
   - **Astrolábio**: Iros calcula quantos turnos faltam para o sol se pôr — e, sem luz vermelha, novas fendas não se abrem (bíblia §2.2). É conhecimento, não magia.
   - **Telescópio de latão**: na batalha, Iros aponta o telescópio para a primeira estrela; a lente junta a luz azul dela num feixe que acende a runa no chão. É a mesma magia de luz da bíblia (§2.7, "magia visível só nasce de luz"), concentrada por um instrumento. Antes da primeira estrela, sob o sol vermelho, a runa de Iros não prende nada — é isso que torna a contagem regressiva importante.
3. **Rasgados.** Aparência oficial (`rasgado()` de `chars.js`): sombra sólida, borda que treme, olhos vermelho-claro, fiapos. Estreia o **tamanho grande (40 px)** previsto na bíblia para o Cap. 3. Só o ouro de Ignira desfaz; flechas comuns atravessam.
4. **Thessa** não aparece nem é citada. **A origem da Chama** (Cap. 7) não é tocada: ninguém diz quem ou o que é Aurin.
5. **O ponto de onde o eclipse foi provocado.** A bíblia não define. Proposta: no mapa de Iros, a linha da anomalia termina num **ponto sem nome ao sul**, em terras de pedra avermelhada, longe de todos os lugares conhecidos; nenhum personagem o nomeia. Fica para o usuário confirmar ou escolher outro destino na aprovação do storyboard (ver §16).
6. **Estrelas prateadas no manto de Iros.** A bíblia descreve "manto azul-noite com estrelas bordadas em fio prateado", mas o rig de `chars.js` desenha o manto liso. Este capítulo acrescenta as estrelas num módulo novo (`serie/ceu.js`), sem alterar `chars.js`. Não é troca de roupa: é o detalhe canônico enfim desenhado, registrado em `REFERENCIA-VISUAL.md`.

### Tempo do mundo

O capítulo começa na **manhã seguinte** ao fim do Capítulo 2 (a noite foi passada na floresta) e vai até a **noite** do mesmo dia: o sol atravessa o céu ao longo do episódio. Isso dá a forma do capítulo (§1) e o perigo (o poente vermelho abre fendas, bíblia §2.2).

## 1. Três estruturas candidatas

**A. O relógio do céu.** Um pequeno mostrador de jogo — um semicírculo com o sol e a lua, o "RELÓGIO DO CÉU" de Iros — acompanha o episódio no canto da tela. Manhã ao sair do bosque, tarde nas colinas, o sol descendo enquanto Iros mostra os registros; o mostrador revela o erro (o eclipse marcado fora do lugar previsto), entra na faixa vermelha do poente quando as fendas se abrem, vira contagem regressiva na batalha ("PÔR DO SOL: 2 TURNOS") e termina na noite com a primeira estrela. Força: segue a progressão do brief sem desvio; o tema do capítulo (o céu fora de hora) vira um sistema de jogo e um relógio que pressiona a ação.

**B. O diário de Iros.** Cada cena é uma entrada do caderno de observação de Iros, aberta como um arquivo de jogo ("REGISTRO 1 — manhã, colinas"…), com o desenho da cena dentro da página. Íntimo e próprio do personagem, mas fragmenta a ação em cartões, enfraquece a revelação do observatório e põe a batalha dentro de uma moldura de papel.

**C. A torre como masmorra vertical.** O episódio se passa quase todo dentro do observatório, em corte: arquivo no térreo, instrumentos no meio, cúpula no alto; subir um andar é avançar na verdade, e a batalha acontece no terraço. Bonito no quadro vertical, mas apaga a jornada (progressão 1–3) e prende o capítulo num cenário só.

**Escolha: A**, com um empréstimo de C: o interior do observatório em **corte vertical** (três andares empilhados num quadro só) na cena 4, que aproveita o formato 9:16 e mostra a torre inteira de uma vez. Abertura, final e forma da trilha saem do tema: abre num **close do astrolábio** girando nas costas de Iros (o instrumento que mede o céu, antes de qualquer pessoa), termina com **Iros fechando a cúpula** sob o céu estrelado e um ponto vermelho no horizonte, e a trilha é um **tique-taque** que acelera até o pôr do sol, para — silêncio — e volta como o sino da primeira estrela.

## 2. Logline e arco

**Logline:** no observatório de Iros, os registros do céu provam que o eclipse vermelho veio fora de hora — e, quando o poente reabre as fendas, só a soma do ouro, da caça e das estrelas segura a torre até a noite.

- **Situação:** os três deixam o Bosque de Velin; Iros os leva para casa, o Observatório de Céu-Alto.
- **Virada 1:** os registros de séculos mostram que o eclipse não devia ter acontecido agora.
- **Ponto de tensão:** o sol se põe vermelho e abre fendas ao redor da torre; o relógio vira contagem regressiva.
- **Virada 2:** quando o sol some, a primeira estrela acende a runa pelo telescópio; Nara fere, Ignira desfaz.
- **Final:** de noite, uma anomalia nos registros aponta um ponto de Eldoria de onde o eclipse foi provocado. Iros fecha a cúpula e parte com eles.

## 3. Referências de direção (próprias do tema)

1. **O Castelo no Céu (Hayao Miyazaki, 1986): a torre e as máquinas antigas como lugar de descoberta.** *Aprender:* o maravilhamento diante de instrumentos e mecanismos; a escala revelada subindo uma encosta; o silêncio antes de uma descoberta. *Não tomar:* personagens, máquinas, desenhos, enquadramentos, música.
2. **A gramática de relógio de dia e noite dos RPGs de console de meados dos anos 90** (o mundo que muda de paleta com a hora; eventos que só acontecem à noite; o turno contado). *Aprender:* a hora do dia como regra do jogo; a paleta trocada por tabela para dizer "o tempo passou"; a contagem de turnos como tensão. *Não tomar:* nenhum nome, personagem, interface, fonte, melodia, efeito ou layout de jogo existente.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Paleta = tempo; troca de tabela por degraus** (§2, §3, §5) | 2, 7, 8 | Cena 2: lapso de tempo com câmera parada — manhã → tarde → luz dourada em degraus de tabela (nunca alfa), as sombras dos três giram. Cena 7: **segurar enquanto a paleta muda**: o poente inunda o quadro de vermelho em 4 degraus (tabela vermelha da série); só a UI e o ouro de Ignira ficam fora dela. Cena 8: no pôr do sol, a tabela volta do vermelho para a noite azul em 4 degraus. |
| **UI do jogo como narração** (§8) | 1, 2, 6, 7, 8, 10 | O **RELÓGIO DO CÉU** (semicírculo, sol, lua, faixa vermelha do poente) avança a cada cena; na cena 6, o ponteiro do eclipse cai fora da marca prevista ("FORA DE HORA!"); na 8, vira contagem regressiva por turnos; na 10, mostra a noite. Janela de registro (item de jogo) com a tabela dos eclipses na cena 5. |
| **Zoom por mosaico para dentro de um quadro / arquivo** (§5, §6) | 5 → 6, 9 | Mosaico para dentro da ocular do telescópio (a visão redonda das estrelas) e, na cena 9, para dentro do mapa até o ponto da anomalia. |
| **Encounter swirl** (§5, §8) | 7 → 8 | Torção polar + mosaico + dissolução Bayer para branco entrando na batalha. |
| **Batalha lateral e turnos** (§6) | 8 | Grupo à esquerda junto da torre, Rasgados à direita contra o sol que se põe; menus, cursor, mensagens, dano em números, contagem de turnos. |
| **Cor protegida** (§3) | 1, 8, 10 | O ouro (índices 38–41) só em Ignira e na luz dela: a brasa no ombro de Kael é o único ponto quente no quadro noturno final; o vermelho do Avesso (o ponto no horizonte) fica do lado oposto. |
| **Caixa de diálogo como legenda, digitada** (§4) | todas | Narração sem retrato; Iros com blips agudos e digitação **mais rápida** (fala rápido, bíblia); Nara e Kael com retrato e blips próprios. |
| **Luz por índice e fachos em xadrez 50 %** (§2) | 4, 5 | Fachos de sol pela fresta da cúpula em xadrez 50 % com borda 25 %; brilho do latão por anéis Bayer (LIGHT por índice). |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (tempo 0,5 s, compasso 2 s); cortes em compasso ou meio compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~186 e 236 (≤ 1440 px); abaixo dela o mundo continua sem informação essencial. Relógio do céu no canto superior direito (x_fb 132–172, y_fb 34–56), fora da coluna de ícones do Shorts (não passa de y 150 à direita).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–9 | **Saindo do bosque** | 0–2,5 s: close do astrolábio de latão nas costas de Iros: três anéis giram e travam, a agulha de estrelas acende azul por um instante. Mosaico para fora: borda do Bosque de Velin pela manhã (faias e cogumelos azuis à esquerda, colinas de capim à direita); Iros à frente, Nara, Kael por último saem da sombra das árvores para a luz; Kael olha para trás, aperta a luva. O RELÓGIO DO CÉU desliza para o canto: sol baixo à esquerda (manhã) | Close fixo → mosaico → acompanhamento lateral → (rolagem curta) com 3 camadas de parallax | Gancho: o instrumento que mede o céu, antes de qualquer gente; a saída da floresta | Tique-taque do astrolábio (3 travas), vento nas faias, pássaros; o motivo em caixa de música (tabela de onda) sobre o tique |
| 2 | 9–18 | **As colinas** | Quadro largo e parado de uma crista de colinas sob um céu enorme; os três, pequenos, sobem a trilha em zigue-zague; nuvens correm, o sol atravessa o céu (o relógio gira) e a paleta passa de manhã a tarde e a luz dourada em degraus. No fim, um brilho de cobre pisca no alto da última colina | Plano geral fixo (lapso de tempo), personagens a ~1/10 da altura | A jornada dita pela passagem do tempo, não pelo caminho | Vento no capim, passos; o motivo passa ao pulso 25 % com o arpejo de triângulo de Iros; o tique fica mais lento (um por compasso); J-cut do vento da crista |
| 3 | 18–27 | **Céu-Alto** | Contra-plongée atrás da crista de capim: a câmera sobe por cima do capim e a torre redonda surge de baixo para cima — pedra clara, janelas, varanda, **cúpula de cobre** com a fresta aberta e o **telescópio de latão** apontando para o céu; o sol da tarde corre pelo cobre (brilho que atravessa a cúpula). Título "O CÉU-ALTO · CAPÍTULO 3" por dissolução Bayer, ≥ 4 s | Grua para cima (o primeiro plano desce, a torre sobe), depois fixo sob o título | Revelação de escala | Vento alto, sino de vento do observatório; o motivo completo pela primeira vez, mais aberto (eco) |
| 4 | 27–38 | **Iros em casa** | Torre em corte: térreo com estantes e mapas enrolados, andar do meio com uma esfera armilar e globos, cúpula com o telescópio. Os três entram pela porta; Iros sobe a escada em espiral correndo (passos rápidos), mexe em tudo, quase derruba um globo. Caixa de Iros (agitado, digitação rápida): "Bem-vindos a Céu-Alto!" Nara (retrato irônico): "Ele sempre fala assim?" | Corte vertical fixo (os três andares no quadro, "casa de bonecas"); personagens se movem entre andares | Conhecer o Iros astrônomo no mundo dele; humor e ansiedade | Passos de madeira com eco, rangido da escada, tique da esfera armilar, blips agudos e rápidos de Iros, blips secos de Nara |
| 5 | 38–46 | **Os registros** | Vista de cima de uma mesa de madeira: Iros desenrola um registro longo (pergaminho) com a tabela dos eclipses — colunas de luas cheias, marcas dos eclipses previstos; a câmera corre ao longo do rolo acompanhando o dedo de Iros; uma lupa de latão passa por cima. Janela de item: "REGISTRO DO CÉU — séculos de eclipses" | Inserto de cima com pan lateral ← acompanhando o pergaminho | Prova material: o conhecimento de Iros é anotado, não mágico | Papel desenrolando, pena, tique lento; o arpejo de Iros sozinho |
| 6 | 46–56 | **Fora de hora** | Mosaico para dentro da ocular: visão redonda do céu (preta, estrelas), o caminho da lua como anel pontilhado com as marcas dos eclipses previstos; Iros gira o telescópio (o campo de estrelas roda); a marca do eclipse vermelho real aparece **longe** de qualquer marca prevista. Mensagem: "FORA DE HORA!". Mosaico para fora: retrato de Iros em espanto | Ocular redonda (quadro dentro do quadro), rotação do campo; mosaico de volta | A descoberta do capítulo, mostrada como medida | O tique para; **silêncio real** ~0,5 s quando a marca vermelha aparece; respiração rápida de Iros (o som orgânico); estalo grave de fenda entra antes do corte (J-cut) |
| 7 | 56–63 | **O poente vermelho** | Exterior, a torre na colina vista de longe, o sol encostando no horizonte à direita. Segurar o quadro: a tabela vermelha inunda tudo em 4 degraus; três fendas se abrem no capim ao redor da torre (onde a luz vermelha toca), Rasgados sobem delas, um deles **grande** (40 px). O RELÓGIO DO CÉU entra na faixa vermelha. Redemoinho de encontro | Plano geral fixo segurando a troca de paleta → swirl | A regra do mundo (fendas sob luz vermelha) virando ameaça | Bit-drop por degrau de paleta, estalos de fenda, vento que cai; o tique volta e acelera (colcheias) |
| 8 | 63–78 | **A batalha na torre** | Terraço do observatório: grupo à esquerda (Iros junto do telescópio), Rasgados à direita contra o sol vermelho. Turno de Kael: IGNIRA desfaz um pequeno ("DESFEITO!"), mas outro sai da fenda. Turno de Iros: ASTROLÁBIO → "PÔR DO SOL: 2 TURNOS". O grande ataca Iros; Nara salta e o tira do golpe ("NARA PROTEGE IROS!"). O sol some: a tabela volta à noite azul em degraus; silêncio; "PRIMEIRA ESTRELA!". Iros gira o telescópio para ela: um feixe azul desce, o círculo rúnico prende o grande ("SOMBRA PRESA!"); flechas de Nara tocadas pela luz azul ferem (−12, −15); Kael salta e o golpe dourado o desfaz; as fendas se fecham | Batalha lateral fixa: grupo à esquerda em diagonal, inimigos à direita, janelas de mensagem, menus e o relógio em contagem | Os três sistemas juntos (ouro, caça, estrelas) contra o relógio | Tema de batalha com o tique em semicolcheias; silêncio no pôr do sol; o sino da primeira estrela é o primeiro som depois dele; flecha, zumbido de runa, golpe, dissolução dourada |
| 9 | 78–88 | **A anomalia** | Noite na cúpula. Vista de cima de um mapa de Eldoria aberto na mesa (Vau-do-Ferro, Bosque de Velin, Céu-Alto, montanhas ao norte): Iros traça, com a régua do astrolábio, as linhas do que registrou na noite do eclipse; as linhas se cruzam num ponto; mosaico para dentro do ponto (anéis vermelhos pulsando). Caixa de Iros: "Foi provocado. Daqui." | Vista de cima fixa → linhas traçadas → mosaico para o ponto | A pista do capítulo | Pena riscando, régua de latão, sino baixo; zumbido grave quando as linhas se cruzam; a brasa estala no silêncio de Ignira |
| 10 | 88–105 | **Iros deixa a torre** | Iros guarda o registro, prende o astrolábio nas costas; caixa (decidido): "Eu vou com vocês." A cúpula de cobre fecha (as abas deslizam), o quadro abre para fora: céu estrelado, a torre pequena na colina, os três descendo a trilha; ao sul, no horizonte, um ponto vermelho pisca. O relógio mostra a noite. Narração com suspense; pergunta; vinheta | Plano médio fixo → fecho da cúpula → plano geral noturno estável sob a pergunta | Decisão e gancho do Capítulo 4 | Rangido das abas de cobre, passos na trilha, grilos; o motivo termina **na dominante sem resolver**; pad grave (passa-baixa ~260 Hz) sob a pergunta e a vinheta; nada melódico na faixa da voz depois dela |

**Plano-assinatura:** cena 8 — no instante em que o sol some, a tabela volta do vermelho para a noite em degraus, a primeira estrela acende, Iros gira o telescópio de latão e um feixe azul desce da estrela até o círculo rúnico que prende o Rasgado grande; o golpe dourado de Kael o desfaz.

**Movimentos de câmera:** close fixo + mosaico + acompanhamento lateral (1), geral fixo em lapso de tempo (2), grua para cima por cima do capim (3), corte vertical fixo com personagens subindo (4), inserto de cima com pan lateral ← (5), ocular redonda com rotação do campo (6), geral fixo segurando a paleta + swirl (7), batalha lateral fixa com tremores (8), vista de cima com mosaico para o ponto (9), plano médio → geral noturno fixo (10). Nenhuma direção de câmera repetida em duas cenas seguidas.

## 6. Narração e beat sheet (rascunho; ajustar à fala real)

| Cena | Âncora | Fala (narrador, salvo indicação) |
|---|---|---|
| 1 | 3,0 | "Kael e Nara deixaram o Bosque de Velin, guiados por Iros." |
| 2 | 9,5 | "Por colinas sem fim, Iros os levou de volta para casa." |
| 3 | 18,3 | "No alto da colina, erguia-se o Observatório de Céu-Alto." · título 22,9–26,95 |
| 4 | 27,3 | "Pela primeira vez, viam Iros em casa." · texto Iros: "Bem-vindos a Céu-Alto!" (30,6) · texto Nara: "Ele sempre fala assim?" (34,1) |
| 5 | 38,3 | "Ali, Iros guardava séculos de registros sobre cada eclipse." · janela "REGISTRO DO CÉU" (43,2) |
| 6 | 49,4 / 52,0 | mensagem "FORA DE HORA!" / "O eclipse tinha chegado anos antes da hora." |
| 7 | 56,3 | "Então o sol se pôs vermelho, e a luz abriu novas fendas." |
| 8 | 63,6 / 71,8 | "Só a luz de Ignira desfazia os espectros, e mais deles saíam das fendas." / "Quando o sol sumiu, a primeira estrela acendeu a runa de Iros." |
| 9 | 78,4 | "Nos registros daquela noite, Iros achou um rastro que não vinha do céu." · texto Iros: "Foi provocado. Daqui." (84,2) |
| 10 | 88,4 / 94,0 / 97,6 | texto Iros: "Eu vou com vocês." / "E, ao sul, algo já esperava por eles." / pergunta: "E você, deixaria sua casa para descobrir a verdade?" |

Não há fato do mundo real no roteiro (exceção da série). Narração usa "espectros" (nome narrado desde a v2 do Cap. 1); o texto do jogo diz "Rasgados". Sem convite falado na vinheta (precedente do canal); o botão INSCREVA-SE permanece.

## 7. Mapa de cues e partitura

120 bpm, **lá dórico** (o motivo da série transposto: Lá–Dó–Ré–Mi · Sol–Mi, dominante = Mi), variação regional "céu". Eco estilo 16-bit (taps ~250/375 ms, realimentação 0,4, passa-baixa no laço). Ideia de forma: um **relógio** — tique-taque de ruído curto e um "tac" de madeira — que muda de subdivisão com a hora: semínima por compasso de manhã, semínima, colcheia no poente, semicolcheia na contagem regressiva, **para** no pôr do sol e dá lugar ao sino da estrela. Vozes da série mantidas: Kael (pulso 50 %/25 %), Iros (arpejo de triângulo), Nara (staccato de pulso 12,5 %).

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–2 | 1 (close) | Só o tique do astrolábio e três travas metálicas; quase-silêncio |
| 2–5 | 1 | Motivo em caixa de música (tabela de onda, agudo) sobre o tique; vento e pássaros |
| 5–9 | 2 | Motivo em pulso 25 % + arpejo de Iros; o tique a um por compasso; baixo de triângulo |
| 10–14 | 3 | Motivo completo e aberto, com eco; sino de vento; sob o título, pedal |
| 14–19 | 4 | Dança curta e agitada (Iros) em colcheias de triângulo; staccato de Nara responde uma vez (a ironia) |
| 19–23 | 5 | O arpejo de Iros sozinho, devagar; tique lento |
| 23–27 | 6 | O arpejo sobe; o tique **para**; **silêncio real** 0,5 s na marca vermelha; drone grave volta com o estalo de fenda (J-cut) |
| 28–31 | 7 | Camadas descem uma por degrau de paleta (bit-drop); o tique volta em colcheias; ostinato de ruído cresce até o swirl |
| 32–39 | 8 | Batalha: as três vozes no mesmo compasso, tique em semicolcheias; corte seco e **silêncio real** no pôr do sol (~0,6 s); sino da primeira estrela; a banda volta inteira no golpe dourado |
| 39–44 | 9 | Pedal noturno; sino baixo; o motivo em sino de tabela de onda, 4 notas, só até a dominante |
| 44–52 | 10 | Motivo completo devagar sob "Eu vou com vocês" e o fecho da cúpula, terminando **na dominante (Mi) sem resolver**; pad grave (passa-baixa ~260 Hz) sustentado sob a pergunta e a vinheta; nada melódico na faixa da voz depois da pergunta |

Silêncios reais: (a) cena 6, quando a marca vermelha aparece na ocular (~51,0–51,5 s), zero digital em todos os stems; (b) cena 8, no pôr do sol (~71,2–71,8 s), zero digital; o primeiro som depois dele é o sino da primeira estrela. Som como transição: J-cut do vento da crista no fim da cena 2; L-cut do tique da cena 5 sobre o mosaico para a ocular; J-cut do estalo de fenda no fim da cena 6.

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Vento nas faias, pássaros da manhã | Travas do astrolábio, passos no musgo → capim, couro da luva | Caixa de música sobre o tique |
| 2 | Vento no capim, vento alto (J-cut) | Passos na trilha, brilho do cobre | Pulso 25 % + arpejo, tique lento |
| 3 | Vento alto, sino de vento | Brilho correndo no cobre, Bayer do título | Motivo aberto com eco |
| 4 | Sala de pedra (eco curto) | Porta, passos de madeira, escada rangendo, globo balançando, tique da esfera armilar, blips | Dança agitada de Iros |
| 5 | Sala calma, vela | Pergaminho desenrolando, dedo no papel, lupa | Arpejo solo |
| 6 | Noite pela fresta (grilos distantes) | Engrenagem do telescópio girando, respiração de Iros | Arpejo, tique para, silêncio |
| 7 | Vento que cai | Estalos de fenda, Rasgados surgindo, bit-drop por degrau, swirl | Camadas descendo, tique em colcheias |
| 8 | — | Cursor, seleção, golpe, dissolução, travas do astrolábio, salto e queda de Nara, garra no ar, sino da estrela, engrenagem do telescópio, feixe, círculo de runa, flechas, dano, fendas se fechando | Batalha a três vozes + tique |
| 9 | Noite, grilos | Régua de latão, pena riscando, zumbido grave no cruzamento, estalo da brasa | Pedal + sino |
| 10 | Grilos, vento noturno | Astrolábio preso nas costas, abas de cobre deslizando, passos na trilha, pulso do ponto vermelho (grave) | Motivo na dominante, pad |

Mix (canal/QUALITY): música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB, ambiência 20–24 dB; ducking ataque ~150 ms / liberação ~400 ms; vinheta com `music_envelope` e `add_outro_sounds` oficiais (nível −11,5 dB, memória do canal). Fim planejado contra o problema de LRA/ASR: pad grave nos últimos ~6 s e nada melódico na faixa 300–600 Hz depois da pergunta.

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4) com a fonte própria da série (capital 7 px = 42 px na tela), digitando a ~39 car/s para a narração; falas de texto a ~22 car/s, exceto Iros a ~34 car/s (fala rápido). ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s).
- Narração sem retrato. Iros, Nara e Kael com retrato 32×32; Ignira na pele de ouro com ícone de brasa (identidade da série), com "…".
- Falas só de texto ocupam a caixa quando a narração está calada — uma leitura por vez. Entram em `TEXTS` (readcheck), não no `.srt` de narração.
- Mensagens de batalha e sistema na janela fina do alto (y_fb ≥ 44). RELÓGIO DO CÉU é ícone (sem texto), fora da leitura.
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela.
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, deixaria sua casa para descobrir a verdade?"** (50 caracteres; liga-se à decisão de Iros). Vinheta: `plan.mjs --total 105` → `t0 = 102`. A pergunta é a última fala, com ≥ 3,5 s de leitura antes da vinheta; com 3 linhas a pergunta desce até y_fb ≈ 173 (memória da série): no quadro final, entre y 99 e 173 só há céu estrelado; torre e personagens abaixo de y 180.

## 11. Continuidade criada neste capítulo

Registrar em `../eldoria-temporada/CONTINUIDADE.md`: dia seguinte ao Cap. 2; o interior do Observatório de Céu-Alto (três andares, esfera armilar, telescópio de latão na cúpula); Iros astrônomo em casa e sua decisão de deixar a torre; o RELÓGIO DO CÉU de Iros; o eclipse vermelho veio fora de hora (pelos registros de Iros, o próximo só viria muito depois); o eclipse foi provocado a partir de um ponto de Eldoria (ponto sem nome ao sul, aprovado pelo usuário); Rasgado grande (40 px) estreia; a luz da primeira estrela concentrada pelo telescópio acende a runa (mesma regra de §2.3). Ignira não fala neste capítulo.

## 12. Referências novas da série

Sem alterar os `serie/*.js` existentes (hashes dos Capítulos 1 e 2 preservados), acrescentar `serie/ceu.js`: estrelas prateadas no manto de Iros (sobreposição determinística ao rig), poses novas (correr na escada, apontar o telescópio, traçar com a régua, prender o astrolábio, salto de proteção de Nara), o astrolábio em close, o telescópio de latão (de lado e de cima, com ângulo), o RELÓGIO DO CÉU e uma folha de modelo `?sheet=5`. Copiar para `src/serie/` do capítulo e registrar hashes em `REFERENCIA-VISUAL.md`.

## 13. Depois do DEMO.md — "não é o demo de novo"

`DEMO.md` lido só depois das seções 0–12. Coincidências avaliadas antes de desenhar:

- O "único movimento memorável" do demo é uma **inclinação de três telas pela porta** até a rosácea. A cena 3 revela uma torre alta; para não repetir, ela **não** percorre a torre de baixo para cima: a câmera sobe só por cima da crista de capim (o primeiro plano desce ~70 px), a torre inteira aparece de uma vez e o quadro para. Não é o plano-assinatura.
- A perda do demo é **segurar o quadro enquanto a paleta colapsa**, com um tempo de silêncio. A cena 7 também segura o quadro enquanto a paleta muda (gramática do STYLE §6), mas na direção oposta — a cor **inunda** de vermelho por tabela, sem perda de profundidade de cor — e o silêncio do capítulo fica em outro lugar (a ocular, cena 6; o pôr do sol na batalha, cena 8).
- A batalha do demo põe o inimigo à esquerda e o grupo à direita. A cena 8 inverte: grupo à esquerda junto da torre, inimigos à direita contra o sol — porque o perigo vem da luz vermelha do poente. É também o contrário da batalha do Cap. 2 (lobo à esquerda).
- O clímax do demo é o herói **de costas no limiar** com cor saindo dele. Nenhum plano de costas no limiar neste capítulo; o quadro final é um geral noturno visto de longe.
- Mosaico, redemoinho, mensagens no alto e caixa como legenda são gramática do gênero (STYLE §4–§6); composições e comandos são próprios.

| Aspecto | Demo | Capítulo 1 | Capítulo 2 | Este capítulo | ≠ demo? | ≠ Cap. 2? |
|---|---|---|---|---|---|---|
| Estrutura | Memória em três eras de cor, ponto de salvamento | Uma noite linear: invasão, perda, despertar | Jornada com formação de grupo (janela de GRUPO que se enche) | Um dia inteiro marcado por um relógio de jogo (manhã → poente → noite): descoberta, ataque contra o tempo, pista | Sim | Sim |
| Abertura | Rolagem longa por colunata, herói pequeno | Plano fixo da Chama apagando, título | Teaser de olhos no escuro → ponte ao amanhecer | Close de um instrumento (astrolábio girando e travando) → mosaico → saída do bosque | Sim | Sim |
| Plano-assinatura | Inclinação pela porta / cor saindo do herói | Frente dourada cruzando o mapa da vila | Runa de cima: o ouro corre e cinco chamas morrem | No pôr do sol, a paleta volta do vermelho à noite, a primeira estrela acende e um feixe azul desce do telescópio à runa | Sim | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação → limiar | Fixo → rolagem → inclinação → mapa → batalha → subida → mapa → busto | Teaser → mapa vertical → rolagem → fixo → inclinação ↑ → fixo baixo → costas → batalha → subida → cima | Close + mosaico → acompanhamento lateral → geral fixo em lapso → grua sobre a crista → corte vertical → inserto de cima com pan → ocular giratória → geral segurando a paleta → batalha → cima com mosaico → médio → geral noturno | Sim | Sim |
| Forma da trilha | Camadas saem no colapso, silêncio, banda volta, resolve no fim | Motivo interrompido, camadas saem, silêncio, banda, dominante | Uma voz → três fora de fase → camadas saem → silêncio → três no compasso → dominante | Relógio que acelera com a hora (semínima → colcheia → semicolcheia), para no pôr do sol, sino da estrela; termina na dominante | Parcial (silêncio antes do pico é regra do DIRECTOR §6) | Parcial (motivo da série por regra da bíblia; forma de relógio é nova) |
| Final | Cartão CONTINUE | A espada diz o nome; busto; pergunta | Seis chamas na runa; os três vistos de cima; pergunta | A cúpula fecha; geral noturno da torre com os três descendo e um ponto vermelho no horizonte; pergunta | Sim | Sim |

Contra o demo: 5 diferem, 1 parcial. Contra o Capítulo 2: 5 diferem, 1 parcial. Contra o Capítulo 1: estrutura, abertura, plano-assinatura, câmera e final diferem; trilha parcial (mesmo motivo da série).

Técnicas aprendidas no DEMO.md e usadas como técnica (não composição): passos de mosaico (10 → 1 em ~0,75 s), redemoinho em `s^1.6`, cursor que balança 1 px a 4 fps e para na hesitação, fachos em xadrez 50 % com borda 25 %, troca de paleta por degraus de tabela. O motor da série já as implementa.

## 14. Riscos

- Lapso de tempo da cena 2 com personagens pequenos: garantir contorno e contraste (memória da série: Kael sumia no mapa do Cap. 2).
- Cena 7 inteira em vermelho e cena 8 com noite: luma média ≥ ~20 e silhuetas legíveis dos Rasgados contra o sol (aro violeta).
- Batalha de 15 s com três turnos, contagem e transição de paleta: mensagens curtas, menus como gesto de interface (lição do Cap. 2: readcheck reprova menus rápidos), comando anunciado por mensagem.
- Corte vertical da torre com três andares e caixa de diálogo: andares entre y 44 e 184; caixa abaixo.
- "Céu-Alto", "Iros", "Nara", "Ignira", "Velin" no ASR: termos críticos; diagnosticar antes de declarar expectativa alternativa. Evitar "um" antes de palavra com L crítica (memória).
- Fim da mix: pad grave e nada melódico na faixa da voz depois da pergunta.

## 15. Ajustes feitos durante a produção

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| Duração das cenas 4–7 | 10 · 9 · 9 · 8 s | 11 · 8 · 10 · 7 s | Leitura: duas falas de texto na cena 4 e a mensagem "FORA DE HORA!" antes da narração na cena 6 (o silêncio real não pode cair sobre a voz). |
| Falas l03, l04, l06, l11 | versões longas | encurtadas (§6) | Título com ≥ 4 s; caber a fala de Nara; pergunta final com ≥ 4,4 s antes da vinheta. |
| Ignira "…" (cena 9) | caixa de ouro vazia | retirada | Sem tempo de leitura entre a fala de Iros e o corte; Ignira não aparece com texto neste capítulo. |
| Astrolábio em close | placa clara, anéis finos | placa escura gravada com estrelas, anéis de 2 px | Primeira prova: lia como moeda. |
| Noite da batalha | tabela clara (piso cinza) | tabela mais escura e azul | Primeira prova: noite cinzenta e sem contraste. |
| Mapa | ícones de 2 px | ícones maiores, picos, rosa dos ventos; zoom com anéis pulsando | Primeira prova: vila e torre ilegíveis; zoom ruidoso. |
| Ponto vermelho final | 1 px | 2 px com halo e fio vermelho | Invisível na prova. |

## 16. Pontos para a aprovação do storyboard

**Aprovado pelo usuário em 2026-11-10** ("Aprovar e produzir"), com as adaptações de cânone do §0 e o destino proposto: o ponto da anomalia fica **sem nome, ao sul, em terras de pedra avermelhada**. Storyboard: `storyboard/storyboard-cap3.jpg`; ferramenta: `tools/storyboard.py`.


1. Adaptação do cânone: Iros já no grupo (cenas 1, 4 e 10 conforme §0).
2. Uso do astrolábio (contagem do pôr do sol) e do telescópio (concentra a luz da primeira estrela na runa) — sem poder novo.
3. Destino do ponto da anomalia: ponto sem nome ao sul, em terras de pedra avermelhada (aprovado).
4. Falas e narração provisórias em `ROTEIRO-EDITAVEL.md` (podem ser mudadas antes da voz).
