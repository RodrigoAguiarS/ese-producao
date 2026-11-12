# TREATMENT — A Última Chama de Eldoria · Capítulo 6: A Coroa de Vidro

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão: `AGENTS.md`, `CLAUDE.md` e `PRODUCAO.md` do produtor, `config/canal.json`, `config/ambiente.local.json`; do Lemo, `AGENTS.md`, `DIRECTOR.md`, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md` e `styles/pixel-rpg/STYLE.md` **inteiro**; da série, `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md` (Caps. 1–5, com a correção da v2 do Cap. 1) e `REFERENCIA-VISUAL.md`; do Cap. 5, `TREATMENT.md`, `ROTEIRO-EDITAVEL.md`, `episode.json`, `lines.json`, `src/film.js` e `tools/*.py` (estudados como infraestrutura da série); do Cap. 1, `src/world.js` (a identidade desenhada de Vau-do-Ferro: mapa, rua da forja, ponte, praça). Os treze módulos de `serie/` conferem com os hashes de `REFERENCIA-VISUAL.md`.

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 6 de 10, slug `eldoria-capitulo-06`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo dos Caps. 1–5. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série copiado para `src/serie/`, conferido por hash). |
| Duração / cenas | **110 s** com a vinheta, **11 cenas** (uma por item da progressão do brief). Vinheta oficial nos últimos 3 s da cena 11 (`t0 = 107`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): validador oficial da vinheta e `config/canal.json`, como nos Caps. 1–5. Sprites a 8–12 fps, brilhos a 15 fps; câmera em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | As da série (CONTINUIDADE): narrador `pt-BR-AntonioNeural` −2 Hz; Kael `en-US-BrianMultilingualNeural` +4 Hz; Iros `it-IT-GiuseppeMultilingualNeural` +12 %; Nara `pt-BR-ThalitaMultilingualNeural`; Thessa `pt-BR-FranciscaNeural` −6 % −4 Hz. **Ignira não fala** neste capítulo (§0.9). Odrin e Lia aparecem **sem voz** (§0.4). |
| Falas editáveis | `ROTEIRO-EDITAVEL.md` com **todas** as falas por cena (ORIGINAL, NOVO, PRONÚNCIA). A animação lê a timeline e não depende do texto: trocar uma fala exige só voz, timeline, render e revisões. |
| Storyboard | **Solicitado** ("não pular o storyboard"): planos-chave renderizados com o código real, mais as folhas de modelo do Arauto e de Vau-do-Ferro; **parar e aguardar aprovação** antes da voz e da produção. |
| Thumbnail | **Não gerar** (`thumbnail.png` será inserido pelo usuário). `poster.jpg` continua entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Pesquisa científica | Exceção do usuário para toda a série (Cap. 1): nenhuma afirmação científica; fendas, Avesso, Rasgados, magias e o Arauto são ficção do mundo de Eldoria (`FACTS.md`). |

### Conflitos e lacunas entre o brief e o cânone (o cânone registrado prevalece)

1. **Tempo e viagem.** O Cap. 5 termina ao anoitecer, numa ruína perto de Pedrarrubra (no sul). O Cap. 6 começa **no dia seguinte**, com o grupo voltando para o norte. As terras de pedra vermelha dão lugar às colinas de capim. O meio-dia acontece na estrada; a chegada a Vau-do-Ferro, **ao entardecer**; e o capítulo termina **à noite**. A viagem é comprimida: um corte de cena equivale a horas de caminhada, sem número de dias.
2. **"Luz vermelha em horários inesperados".** Até aqui o vermelho só veio do eclipse, dos poentes e das brasas (§2.2). Neste capítulo o céu **pisca em vermelho ao meio-dia**, sob o sol branco: uma anomalia vista por todos e registrada pelo RELÓGIO DO CÉU de Iros (interface do Cap. 3). **Ninguém explica a causa.** A regra continua valendo: onde o vermelho toca, as fendas podem abrir.
3. **Indícios sobre Vau-do-Ferro.** Iros já lê **onde** a luz vermelha vai tocar (habilidade do Cap. 4). Do alto de uma crista, a luz branca cobre o campo e só um vale ao longe está tingido de vermelho. Kael o reconhece: é Vau-do-Ferro. Não há mensageiro nem profecia nova.
4. **Odrin e Lia.** CONTINUIDADE: Odrin está **vivo, com o braço esquerdo na tipoia** (Cap. 2); Lia está salva com os moradores (Cap. 1). Os dois aparecem em cena **sem voz**: Odrin apaga a própria forja com um balde (cena 5) e guia a retirada (cena 7); Lia corre para Kael (cena 5) e fica entre os moradores. Vozes novas ficam para o usuário decidir. Os **12 moradores** do Cap. 1 voltam como contador na interface ("MORADORES A SALVO! 12/12").
5. **A defesa de Thessa** usa a regra do Cap. 4, **brasa também é luz vermelha**: numa vila de ferreiros, ela manda jogar água nas forjas. Odrin apaga a dele. A defesa segura **a ponte de pedra de três arcos**, a única passagem do rio, com a parede de prata, que repele sem desfazer (Cap. 4).
6. **Os Rasgados chegam pelo leste**, além da ponte, onde as fendas abrem. No Cap. 1 os moradores fugiram **para** a ponte; agora fogem **dela**, para a colina das ruínas ao norte. A geografia é a do mapa do Cap. 1: rio a leste, ponte a leste da praça, colina ao norte.
7. **"Uma força desconhecida conduz o fenômeno".** Iros vê que as fendas abrem **em fila, uma depois da outra, em intervalos iguais**, uma ordem que nunca apareceu nos Caps. 1, 3 e 4, onde elas surgiam dispersas. Ele só suspeita ("como se alguém as guiasse"). A conclusão vem depois do Arauto ("Alguém os guia"). Ninguém diz quem, nem por quê.
8. **O Arauto Rubro** (bíblia §5): figura do Avesso com **coroa de espinhos de vidro**. Primeira aparição completa; a silhueta imóvel do Cap. 5 era ele visto de longe e sem coroa (o desenho mantém a mesma regra: **contorno parado** enquanto os Rasgados tremem). Desenho próprio:
   - corpo de sombra alto, de ombros estreitos, vestindo um manto que se confunde com as nuvens vermelhas;
   - **rosto: uma máscara lisa de vidro negro, sem olhos e sem boca**, que reflete o céu e a vila lá embaixo. É o contrário dos dois olhos vermelho-claro dos Rasgados;
   - a **coroa**: nove espinhos de vidro de alturas irregulares, transparentes (pálido, branco e rosa sobre o escuro), com brilhos que correm por eles.

   Ele **não fala**, **não ataca** e **não faz gestos**. Só olha. A agitação das fendas acontece **na presença dele** (o brief pede isso), sem que ele aponte, conjure ou toque em nada. Os Rasgados **param e viram a cabeça para o céu** quando ele aparece: é a imagem da "força inteligente". Origem, objetivo e poderes ficam **sem resposta**. O nome "Arauto Rubro" é dito **pelo narrador** (a voz do canal sabe mais do que os personagens) e aparece na janela de inimigo do jogo. Nenhum personagem o nomeia.
9. **Ignira e o Arauto.** Kael ergue Ignira para proteger o grupo; a luz dourada sobe até o céu, toca a coroa, **se espalha nos espinhos** e não muda nada: "NÃO SE DESFEZ!". A Chama não é arma (bíblia §2.1). O ouro desfaz Rasgados (§2.3), mas **não este**. Não se explica por quê. **Ignira fica em silêncio**: quando Kael pergunta o que ele quer, a caixa de diálogo dela abre com o retrato de brasa e só mostra "…", sem voz, num **silêncio real** (bíblia §2.4: às vezes se cala). Nada sobre Aurin (Cap. 7), nada sobre a família de Thessa (Cap. 8).
10. **Iros e a magia azul.** A batalha acontece no entardecer vermelho e o Arauto, no céu escurecido: **não há estrelas**, então a runa de Iros não prende nada (regras dos Caps. 3 e 5). O papel dele é **observar**: o relógio do céu, a leitura da luz que desce, a fila de fendas e a coroa ("é feita de vidro"). Nenhum poder novo.
11. **Nara.** Usa o que já tem: vista do alto (do telhado, como nas árvores do Cap. 2) e o **cipó de seiva** (Cap. 4), que puxa Lia para longe de um Rasgado. A flecha comum não fere (Cap. 2), por isso ela não atira para matar.
12. **Thessa** não revela nada da família; o sol do escudo continua com o centro vazio.
13. **Cor protegida.** O ouro (38–41) fica só em Ignira e na luz dela. A coroa de vidro **nunca** usa esses índices (pálido, branco, rosa e prata). As tabelas de céu vermelho, noite e revelação **isentam** o ouro.
14. **Fecho para o Cap. 7.** O grupo decide descobrir quem está por trás dos ataques. Ignira se cala, o que deixa aberta a pergunta sobre o passado dela, sem dar respostas. O título do Cap. 7, *O Nome de Aurin*, não é citado.

## 1. Três estruturas candidatas

**A. A viagem de volta como rota no mapa.** Cada cena é uma parada numa linha traçada de Pedrarrubra a Vau-do-Ferro (janela de mapa, marcador que avança). É clara e fala a língua do overworld. Mas o Cap. 5 já abriu com o mapa visto de cima, e a estrutura gasta metade do tempo na estrada, antes da ameaça.

**B. O cerco da ponte em turnos.** O capítulo inteiro como uma batalha por turnos na ponte: cada cena é um turno, e o Arauto é o "chefe". Fala a língua do gênero, mas repete a forma de "defesa de posição" do Cap. 4. Além disso, transforma o Arauto num inimigo que se combate, o oposto do que o brief pede (tensão e mistério, sem confronto direto).

**C. A ameaça que não cabe no quadro (escala crescente).** Cada ato **alarga o enquadramento** e a interface do jogo vai ficando insuficiente:
- **ato 1 (cenas 1–4), a estrada:** figuras de tamanho normal, o céu como relógio;
- **ato 2 (cenas 5–7), a vila:** ruas, telhados, a ponte de perfil; a batalha funciona e o sistema do jogo dá conta ("DESFEITOS!", "12/12");
- **ato 3 (cenas 8–11), o céu:** algo maior que a tela.

No ato 3 a escala vira o assunto: a figura colossal surge **das próprias nuvens, por troca de tabela de cores** (ela já estava no céu, e só a paleta a escondia). A janela de inimigo mostra "?????" no lugar do HP. O golpe dourado "NÃO SE DESFEZ!". A caixa de Ignira abre e fica muda. É a forma que o tema pede ("a ameaça agora tem rosto"): o jogo continua funcionando para os Rasgados e **não funciona para o Arauto**.

**Escolha: C.** Abertura, final e forma da trilha saem do tema:
- **Abertura:** caminhada lateral em que a pedra vermelha de Pedrarrubra dá lugar ao capim verde, ao meio-dia (o retorno), com um primeiro pulso vermelho nas sombras.
- **Final:** os quatro **parados** na ponte, à noite, de costas, olhando o horizonte onde a figura sumiu. É o contrário do movimento da abertura.
- **Trilha:** um **diálogo de dois motivos**. O Motivo da Chama da série responde a um **motivo novo do Arauto** (vidro, em trítono descendente), e os dois terminam sem resolver.

## 2. Logline e arco

**Logline:** voltando do Avesso, os quatro veem a luz vermelha surgir fora de hora e descer sobre Vau-do-Ferro. Na vila de Kael, eles defendem a ponte dos Rasgados até que o céu escurece e, entre as nuvens, aparece uma figura com coroa de vidro que o ouro de Ignira não desfaz. Ela some sem dizer nada, e eles entendem que alguém conduz os ataques.

- **Situação:** a volta para o norte, ao meio-dia; o céu pisca vermelho.
- **Virada 1:** o vermelho desce sobre um único vale, o de Vau-do-Ferro; Kael decide ir na mesma hora (o cursor não hesita).
- **Centro:** a vila ao entardecer; as forjas apagadas; fendas abrindo em fila além da ponte; a batalha da ponte; os moradores salvos.
- **Virada 2:** o céu escurece e o Arauto Rubro se revela nas nuvens; os Rasgados param e olham para ele; as fendas se agitam; o ouro não o desfaz.
- **Final:** ele some nas sombras; "Alguém os guia"; Ignira se cala; os quatro olham o horizonte.

## 3. Referências de direção (próprias do tema)

1. **"Night on Bald Mountain" em *Fantasia* (Disney, 1940): o cume da montanha que se revela o corpo de uma criatura.** *Aprender:* o colosso que **já fazia parte da paisagem** e só se mostra quando a luz muda; a revelação lenta, de baixo para cima; a escala dada por figuras minúsculas na base; o tempo de contemplação antes de qualquer ação. *Não tomar:* a criatura, o desenho, os gestos, a música, os demônios, nenhuma cena.
2. **O Didarabotchi de *Princesa Mononoke* (Miyazaki, 1997): o gigante translúcido do crepúsculo.** *Aprender:* a presença que não age e mesmo assim muda tudo ao redor (tudo para e olha); o silêncio como trilha da aparição; o desaparecimento sem explicação. *Não tomar:* nenhum desenho, personagem, cena, cor ou som do filme.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Troca de paleta por tabela, segurando o quadro** (§2, §3, §6 "hold while the palette changes") | 2, 8, 10 | Cena 2: com o quadro parado, o céu do meio-dia passa ao vermelho em 4 degraus e volta (a "hora vermelha"). Cena 8 (**assinatura**): a figura **já estava desenhada nas nuvens**, e a tabela da região do céu muda em 4 degraus até ela aparecer; antes, os índices dela caíam nos mesmos tons das nuvens. Cena 10: o inverso, a figura volta a ser nuvem. |
| **UI do jogo como narração** (§4, §8) | 2, 4, 7, 9, 11 | Cena 2: RELÓGIO DO CÉU de Iros com o sol a pino e a marca vermelha. Cena 4: menu IR AGORA · ESPERAR, em que **a mão-cursor não para** (no Cap. 1 ela hesitou; agora Kael decide sem hesitar). Cena 7: contador MORADORES A SALVO! 12/12. Cena 9: janela de inimigo ARAUTO RUBRO com HP **?????**. Cena 11: a caixa de Ignira (retrato de brasa) que abre e só mostra "…". |
| **Batalha em vista lateral** (§6) | 7 | A ponte de três arcos **de perfil**, sobre o rio; grupo à esquerda, Rasgados vindo da direita; janelas e mensagens. |
| **Quadro fixo com a UI num terço / vista de "chefe"** (§6) | 9 | O Arauto ocupa a metade de cima, o grupo e as janelas a de baixo: a gramática da batalha contra um chefe. |
| **Retrato carregando a atuação** (§2: "faces act in portraits") | 4 | Close de Kael em **retrato 64 px**, que pela primeira vez na série ocupa o plano inteiro: o tique da luva e o olhar que decide. |
| **Visão de costas no limiar** (§6) | 3, 11 | Cena 3: os quatro de costas na crista diante do vale vermelho, com avanço lento. Cena 11: os quatro parados na ponte, à noite, diante do horizonte vazio. |
| **Inclinação em pixels inteiros em algo alto** (§6) | 5 | Das chaminés de tijolo e dos telhados de ardósia até a rua da forja: a câmera desce, e a vila se apresenta de cima para baixo. |
| **Redemoinho de encontro** (§5, §8) | 6 → 7 | Torção polar + mosaico + dissolução Bayer na entrada da batalha. |
| **Tremor de tela 3–2–1** e **mosaico** (§5) | 7, 9, 10 | Impactos na ponte; o golpe dourado; o mosaico de saída quando o Arauto some. |
| **Luz por índice** (§2) e **cor protegida** (§3) | 3, 7, 9, 11 | O ouro (38–41) só em Ignira e na luz dela: o golpe que desfaz, a coluna que sobe até a coroa e não a desfaz; à noite, a brasa como único ponto quente. A coroa brilha em **índices comuns** (branco, pálido, rosa). |
| **Caixa de diálogo como legenda, digitada** (§4) | todas | Narração sem retrato; personagens com retrato 32×32 e blips próprios; Thessa com moldura de pedra; Ignira com retrato de brasa e moldura dourada, **sem texto além de "…"**. |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (compasso de 2 s, meio compasso de 1 s); cortes em meio compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~186 e 236; abaixo dela o mundo continua, sem informação essencial. Nada importante à direita acima de y 150 fora das janelas (coluna de ícones do Shorts).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–9 | **O retorno** | Meio-dia branco. A câmera acompanha os quatro **para a direita**: o chão de arenito vermelho de Pedrarrubra se quebra em degraus e vira capim verde, que se curva com o vento. Thessa na frente, Kael por último. Aos 3,4 s, as sombras dos quatro **piscam vermelho** por três quadros (o gancho). Título "A COROA DE VIDRO · CAPÍTULO 6" por dissolução Bayer. | Travelling lateral em 4 camadas (céu, colinas, chão, capim da frente) | O retorno visto como mudança de terreno; o gancho da luz fora de hora | Vento no capim, passos na pedra que mudam para passos na grama; o motivo da Chama em pulso 25 % |
| 2 | 9–18 | **A hora vermelha** | Os quatro param numa crista, em contra-plongée, sob o sol a pino. Nara sente o vento ("Pelo menos aqui ainda há vento"). **Com o quadro parado**, o céu passa ao vermelho em 4 degraus, segura e volta. Iros ergue o astrolábio: a janela RELÓGIO DO CÉU mostra o sol no alto e uma marca vermelha piscando sobre ele. | Contra-plongée fixo; hold enquanto a paleta muda | A anomalia vista, não explicada; "hold while the palette changes" | O vento para no degrau vermelho; zumbido grave; um sino do relógio; o motivo do Arauto aparece pela primeira vez (três notas de vidro) |
| 3 | 18–26 | **O vale vermelho** | **De costas**, os quatro na beira da crista. Embaixo, o campo em luz branca; ao longe, um único vale tingido de vermelho, com telhados azuis minúsculos, chaminés e a ponte de três arcos. Iros aponta; uma linha pontilhada azul da leitura desce até o vale. Avanço lento. Kael: "É Vau-do-Ferro. Minha casa." | Plano geral de costas em profundidade, avanço lento | Os indícios; a vila reconhecível pela silhueta (identidade do Cap. 1) | Vento alto; o motivo da Chama desce meio tom; o motivo do Arauto em eco distante |
| 4 | 26–34 | **A decisão** | Close: **retrato de Kael em 64 px** à esquerda, sobre o vale desfocado em dither. Ele aperta a luva (tique) e solta. Menu IR AGORA · ESPERAR: a mão-cursor vai **direto** a IR AGORA, sem parar. Nara e Thessa respondem em caixas de diálogo. Corte para os quatro correndo para a esquerda numa silhueta pequena. | Quadro fixo com UI num terço; close de retrato | A escolha como sistema (STYLE §6); a mudança de Kael desde o Cap. 1 | Couro da luva; cursor, seleção; o motivo acelera para semicolcheias; passos de corrida (J-cut para a vila) |
| 5 | 34–45 | **Vau-do-Ferro** | Entardecer com o céu tomado de **reflexos vermelhos**. A câmera **desce** das chaminés de tijolo e dos telhados de ardósia azul até a rua de pedras e a **forja de Odrin**. Os quatro entram correndo. **Odrin** (tipoia no braço esquerdo) joga um balde na fornalha (vapor branco; a brasa laranja morre). **Lia** corre e se agarra ao avental de Kael. Thessa aponta: os moradores vão para a colina; em outras forjas, baldes de água e vapor. | Inclinação descendente em pixels inteiros, para na rua | A identidade da vila (telhados, chaminés, forja) e a regra do Cap. 4 aplicada a uma vila de ferreiros | Sino de alarme ao longe; vapor chiando; passos; o motivo com trompa (Thessa) |
| 6 | 45–54 | **Além da ponte** | Do alto de um telhado de ardósia (primeiro plano), Nara ajoelhada, de costas, vê o rio e a ponte de três arcos ao fundo. Na outra margem, sob o reflexo vermelho, **fendas abrem em fila**, uma por compasso, em intervalos iguais; sombras se movem entre elas. Iros, ao lado, conta com o dedo. Redemoinho de encontro no fim. | Plongée sobre o ombro, panorâmica lenta para a direita, seguindo a fila | O primeiro sinal de inteligência: a ordem | Rosnados distantes; cada fenda é uma nota do motivo do Arauto (as fendas "tocam" a melodia dele) |
| 7 | 54–66 | **A ponte** | Batalha **de perfil** sobre a ponte de três arcos e o rio. Thessa no meio da ponte com a **parede de prata** ("REPELIDOS!"). Rasgados atravessam a água e sobem pelos arcos. Lia, para trás, fica presa perto da cabeceira; o **cipó de Nara** a puxa. Kael pula na frente dela ("Lia! Atrás de mim!"): **golpe dourado** que desfaz três ("DESFEITOS!"). No fundo, Odrin leva os moradores colina acima: "MORADORES A SALVO! 12/12". | Batalha fixa lateral; tremores | A defesa como sistema que funciona; o eco do Cap. 1 (agora Kael tem Ignira) | Rio correndo; rosnados; sino metálico da prata; estalo vegetal da seiva; o golpe dourado; banda a quatro vozes |
| 8 | 66–77 | **O céu escurece** | O céu **escurece em degraus**; o vento para; **silêncio real**. Plano geral baixo, da ponte para o céu sobre as colinas do leste: nuvens vermelhas pesadas. Com o quadro parado, a tabela da região do céu muda em 4 degraus e **a figura aparece nas nuvens**: ombros, manto, a máscara de vidro negro e a **coroa de nove espinhos**, que brilha. Na ponte, minúsculos, os Rasgados **param e viram a cabeça para cima**. Iros: "A coroa… é feita de vidro." | Plano geral fixo de baixo, com hold; depois aproximação lenta da coroa | **Plano-assinatura**: a revelação por paleta; a escala | Silêncio → um pulso grave de vidro → o motivo do Arauto completo, sozinho, em wavetable de sino com eco longo |
| 9 | 77–87 | **Ignira contra a coroa** | Vista de **chefe**: o Arauto na metade de cima (máscara e coroa em primeiro plano); embaixo, o grupo de costas e as janelas. As **fendas se agitam** (tremem mais rápido, alargam). Kael: "Fiquem perto de mim!" Menu IGNIRA → uma **coluna dourada** sobe da espada, abre um anel de luz sobre os quatro e chega à coroa: o ouro **se espalha nos espinhos** e escorre de volta. Janela de inimigo: ARAUTO RUBRO · HP ?????. "NÃO SE DESFEZ!" Kael: "A luz não o desfaz…" | Vista de chefe, fixa; tremor no golpe | O limite do sistema e da arma; a Chama não é arma | O motivo da Chama sobe forte contra o do Arauto; o ouro zumbe; silêncio seco no "NÃO SE DESFEZ!" |
| 10 | 87–97 | **Entre as sombras** | Geral de costas: os quatro pequenos na ponte. A figura **volta a ser nuvem**: a tabela regride em degraus e a coroa é a última a sumir (três brilhos). O céu passa do vermelho à noite; as fendas afinam e fecham. Iros: "Esses ataques não são acaso. Alguém os guia." Thessa: "Então vamos descobrir quem." | Geral fixo de costas; mosaico de saída | A ausência; a conclusão e a decisão de investigar | Os dois motivos se afastam; grilos voltam (L-cut); o rio |
| 11 | 97–110 | **O rosto da ameaça** | Noite com estrelas. Plano médio dos quatro na ponte; Kael olha para a espada nas costas: "Ignira… o que ele quer?" A caixa de Ignira abre com o retrato de brasa: "…", em **silêncio real**. Corte para o geral noturno: a ponte de três arcos refletida no rio, os quatro parados de costas, a vila escura atrás (só a brasa de Ignira é quente) e, no horizonte do leste, três brilhos de vidro que caem e apagam. Pergunta; vinheta. | Plano médio fixo → geral noturno fixo | Ignira se cala; a ameaça tem rosto; a pergunta | Silêncio real na caixa de Ignira; pad grave; o motivo da Chama termina **na dominante sem resolver**; nada melódico na faixa da voz depois da pergunta |

**Plano-assinatura:** cena 8. A coroa de vidro e a máscara negra surgem das nuvens vermelhas **só pela troca de tabela**, com o quadro parado, enquanto os Rasgados minúsculos na ponte param e viram a cabeça para o céu.

**Movimentos de câmera:** travelling à direita (1), contra-plongée fixo com hold (2), de costas com avanço (3), close fixo com UI (4), inclinação descendente (5), plongée sobre o ombro com panorâmica à direita (6) + redemoinho, batalha lateral fixa (7), geral de baixo com hold e aproximação (8), vista de chefe fixa (9), geral de costas fixo com mosaico (10), médio fixo → geral noturno (11). Nenhuma direção de movimento se repete em duas cenas seguidas.

## 6. Falas e beat sheet (rascunho; ajustar às tomadas reais)

Âncoras de início em `tools/plano.py` (fonte única); texto em `lines.json`. N = narrador.

| Cena | Âncora | Quem | Fala |
|---|---|---|---|
| 1 | 0,5 | N | "De volta a Eldoria, os quatro seguiam para o norte." · título 4,4–8,6 |
| 2 | 9,3 | Nara | "Pelo menos aqui ainda há vento." |
| 2 | 12,4 | Iros | "Luz vermelha? Ao meio-dia?" |
| 2 | 15,0 | N | "A luz vermelha surgia fora de hora." |
| 3 | 18,4 | Iros | "O vermelho está descendo sobre aquele vale." |
| 3 | 22,0 | Kael | "É Vau-do-Ferro. Minha casa." |
| 4 | 26,4 | Kael | "Odrin e Lia estão lá. Eu vou agora." |
| 4 | 29,6 | Nara | "Ninguém vai sozinho." |
| 4 | 31,8 | Thessa | "Eu abro caminho." |
| 5 | 34,4 | N | "Ao entardecer, o céu de Vau-do-Ferro já sangrava em reflexos." |
| 5 | 38,7 | Kael | "Mestre Odrin!" |
| 5 | 40,7 | Thessa | "Joguem água nas forjas! Brasa é luz vermelha!" |
| 6 | 45,4 | Nara | "Sombras além da ponte!" |
| 6 | 48,6 | Iros | "Elas abrem em fila… como se alguém as guiasse." |
| 7 | 54,6 | Thessa | "Ninguém passa desta ponte!" |
| 7 | 60,2 | Kael | "Lia! Atrás de mim!" |
| 7 | 62,6 | N | "O ouro de Ignira abriu caminho para os moradores." |
| 8 | 66,6 | N | "Então, o céu escureceu." |
| 8 | 71,2 | N | "Entre as nuvens, surgiu o Arauto Rubro." |
| 8 | 74,5 | Iros | "A coroa… é feita de vidro." |
| 9 | 77,4 | Nara | "As fendas estão se agitando!" |
| 9 | 80,1 | Kael | "Fiquem perto de mim!" |
| 9 | 84,6 | Kael | "A luz não o desfaz…" |
| 10 | 87,4 | N | "Então, o Arauto sumiu entre as sombras." |
| 10 | 90,5 | Iros | "Esses ataques não são acaso. Alguém os guia." |
| 10 | 94,3 | Thessa | "Então vamos descobrir quem." |
| 11 | 97,3 | Kael | "Ignira… o que ele quer?" |
| 11 | 99,6–101,6 | (Ignira) | caixa com "…", sem voz (interface, não legenda falada) |
| 11 | 102,0 | N | pergunta: "E você, encararia uma ameaça que agora tem rosto?" |

Não há fato do mundo real no roteiro (exceção da série). A narração usa "espectros" e o texto do jogo diz "Rasgados" (v2 do Cap. 1); aqui ninguém precisa nomeá-los em voz, e as mensagens dizem "RASGADOS". "Kael: Lia! Atrás de mim!" é a fala do Cap. 1 (que lá era só texto), agora com voz: um eco intencional. Sem convite falado na vinheta (precedente do canal); o botão INSCREVA-SE permanece.

**Termos críticos para o ASR:** "Eldoria", "Vau-do-Ferro", "Odrin", "Lia", "Ignira", "Arauto Rubro", "fendas", "forjas", "ponte", "vidro", "sombras".

**Armadilhas já registradas:**
- "um" antes de L crítico;
- "Apaguem" (evitado: "Joguem água");
- "Corram" e "Voltem" (evitados);
- "Ignira" ouvida como "guineira" no arquivo inteiro.

## 7. Mapa de cues e partitura

120 bpm, **ré♯ dórico** (a série sobe um tom por capítulo desde o Cap. 2: sol, lá, si, dó♯ → ré♯).
- **Motivo da Chama:** Ré♯–Fá♯–Sol♯–Lá♯ · Dó♯–Lá♯; dominante = Lá♯.
- **Motivo novo do Arauto** (original, registrado na bíblia): três notas descendentes, Si–Fá–Mi, um trítono e um semitom, fora do modo. Timbre de **sino de vidro** (wavetable com parcial inarmônico) e eco longo.
- **Eco 16-bit:** taps ~200/340 ms, realimentação 0,35, passa-baixa no laço.
- **Forma: diálogo de dois motivos.** A Chama pergunta e o Arauto responde, cada vez mais perto, até a cena 9, quando os dois soam juntos e nenhum resolve.

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–4 | 1 | Vento; baixo em ré♯; motivo da Chama em pulso 25 % (Kael) com arpejo de triângulo (Iros) |
| 5–9 | 2 | Sustentação; no degrau vermelho o baixo some e entra o **motivo do Arauto** (3 notas) uma vez, longe; sino do relógio |
| 10–13 | 3 | Motivo da Chama meio tom abaixo, mais lento; o do Arauto em eco distante |
| 14–17 | 4 | Motivo da Chama em semicolcheias (decisão); corrida |
| 18–22 | 5 | Banda com trompa de Thessa; sino de alarme no tempo; o vapor corta o agudo |
| 23–27 | 6 | Cada fenda = uma nota do motivo do Arauto, no tempo forte de cada compasso (a fila "toca" a melodia); redemoinho |
| 28–33 | 7 | Batalha a quatro vozes; meio tom acima no golpe dourado |
| 34–38 | 8 | **Silêncio real** (~68,8–69,6 s); pulso grave de vidro; o motivo do Arauto completo, sozinho |
| 39–43 | 9 | Os dois motivos ao mesmo tempo; o da Chama sobe uma oitava na coluna dourada; **corte seco** no "NÃO SE DESFEZ!" |
| 44–48 | 10 | O do Arauto se afasta (eco cada vez mais longo, mais grave); grilos |
| 49–55 | 11 | **Silêncio real** na caixa de Ignira (~99,7–100,6 s); pad grave; o motivo da Chama termina **na dominante (Lá♯) sem resolver**; nada melódico na faixa da voz depois da pergunta |

**Silêncios reais (zero digital em todos os stems):**
- (a) cena 8, logo depois de "o céu escureceu";
- (b) cena 11, enquanto a caixa de Ignira mostra "…".

**Som como transição:**
- J-cut dos passos de corrida no fim da cena 4, sobre o corte para a vila;
- L-cut do sino de alarme sobre o corte da 5 para a 6;
- J-cut dos grilos no fim da cena 10.

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Vento no capim | Passos em pedra → grama, couro, aljava | Motivo da Chama + arpejo |
| 2 | Vento que para no degrau vermelho | Astrolábio, sino do relógio, zumbido do vermelho | Sustentação; motivo do Arauto longe |
| 3 | Vento alto | Passo na crista, braço apontando, leitura | Motivo da Chama mais grave |
| 4 | Vento baixo | Luva (couro), cursor, seleção, corrida | Motivo acelerado |
| 5 | Sino de alarme distante, vento | Passos na pedra, balde, **vapor chiando**, porta, Lia correndo | Banda + trompa |
| 6 | Rio, vento | Telha rangendo, fendas abrindo (uma por compasso), rosnados | Motivo do Arauto pelas fendas |
| 7 | Rio | Rosnados, garras na pedra, prata, flecha e cipó, golpe dourado, dissolução, passos dos moradores | Batalha a quatro vozes |
| 8 | Vento que morre → silêncio | Pulso grave, vidro tilintando na coroa | Motivo do Arauto sozinho |
| 9 | Zumbido das fendas | Cursor, Ignira erguida, coluna dourada, ouro escorrendo no vidro, corte seco | Dois motivos |
| 10 | Vento noturno, rio, grilos | Fendas fechando, último tilintar | Arauto se afasta |
| 11 | Grilos, rio | Couro (Kael vira), caixa abrindo, **silêncio** | Dominante; pad |

Mix (canal/QUALITY):
- música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB abaixo, ambiência 20–24 dB abaixo;
- ducking com ataque ~150 ms e liberação ~400 ms;
- vinheta com `music_envelope` e `add_outro_sounds` oficiais (assinatura a −11,5 dB, memória da série);
- fim planejado contra o problema de LRA/ASR (memória `master-lra-asr`): pad grave nos últimos ~6 s e nada melódico na faixa 300–600 Hz depois da pergunta.

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4), na fonte própria da série (capital de 7 px = 42 px na tela). Ela digita a ~39 car/s na narração e na velocidade de cada personagem, e mostra ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s).
- A narração não tem retrato. Kael, Nara, Iros e Thessa têm retrato 32×32 (Thessa em moldura de pedra). A **caixa de Ignira** (retrato de brasa, moldura dourada) mostra só "…" e é interface lida, não legenda falada (fica fora do `.srt`). O retrato grande de Kael (64 px) na cena 4 é imagem, não legenda.
- Mensagens de batalha e de sistema vão na janela fina do alto (y_fb ≥ 44), com ~2,7–3,0 s cada (memória da série). Menus como gesto de interface. Janelas lidas (RELÓGIO DO CÉU, ARAUTO RUBRO · ?????, MORADORES A SALVO! 12/12) ficam ≥ 3 s, sem fala ao mesmo tempo que exija a mesma leitura.
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela.
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, encararia uma ameaça que agora tem rosto?"** (49 caracteres; liga-se ao título e ao fim). Vinheta: `plan.mjs --total 110` → `t0 = 107`. A pergunta é a última fala, com ≥ 4,2 s de leitura antes da vinheta (memória do Cap. 5). Com 3 linhas ela desce até y_fb ≈ 173. Por isso, no quadro final, entre y 99 e 173 fica só céu: os brilhos de vidro caem no alto, e a ponte, o rio e os quatro ficam abaixo de y 180.

## 11. Continuidade criada neste capítulo (registrar em `CONTINUIDADE.md`)

- **Quando:** dia seguinte ao Cap. 5, do meio-dia à noite; a volta para o norte.
- **A luz vermelha fora de hora:** o céu pisca vermelho ao meio-dia (anomalia, sem causa conhecida).
- **Vau-do-Ferro:** a luz vermelha desce sobre a vila ao entardecer. Odrin está vivo, com tipoia, e apaga a própria forja; as forjas são apagadas (brasa = luz vermelha). Os 12 moradores e Lia vão para a colina das ruínas.
- **As fendas** abrem **em fila** além da ponte. A batalha da ponte de três arcos: prata repele, cipó puxa Lia, ouro desfaz; ninguém se fere.
- **O Arauto Rubro**, primeira aparição completa:
  - aparência: figura colossal nas nuvens vermelhas, manto de sombra de contorno parado, máscara lisa de vidro negro sem olhos nem boca, que reflete o que está embaixo, e coroa de nove espinhos de vidro;
  - comportamento: não fala, não ataca, não gesticula; os Rasgados param e olham para ele; as fendas se agitam na presença dele;
  - o ouro de Ignira **não o desfaz**; ele some entre as sombras.
- **O grupo conclui que alguém guia os ataques** e decide descobrir quem.
- **Ignira** não fala e fica em silêncio quando Kael pergunta o que ele quer.
- **Não aparecem:** Aurin, a família de Thessa, a origem e o objetivo do Arauto.

## 12. Referências novas da série

Sem alterar os treze módulos existentes de `serie/`, acrescentar:
- **`serie/coroa.js`:**
  - `arauto()`: o Arauto colossal, com máscara refletora, coroa de vidro e manto que se mistura às nuvens; tem um modo "nuvem" para a revelação por tabela;
  - `crown()` (close da coroa);
  - `odrin2()`: Odrin com tipoia, de lado e de frente;
  - `lia2()`: Lia com o vestido mostarda, de lado e de frente;
  - `villager()`: moradores de Vau-do-Ferro;
  - `bossWin()`: janela de inimigo com HP "?????";
  - `silentBox()`: a caixa de Ignira com "…";
  - `portrait64()`: o retrato grande de Kael;
  - `bucketSteam()`: vapor sobre a forja;
  - `redHour()`: tabela do céu vermelho ao meio-dia.
- **`serie/sheet6.js`:** folhas `?sheet=9` (o Arauto, a coroa, a máscara, o modo nuvem em 4 degraus) e `?sheet=10` (Odrin com tipoia, Lia, moradores, janelas novas).

Copiar para `eldoria-temporada/serie/` só na entrega, com os hashes em `REFERENCIA-VISUAL.md`. A vila (telhados, chaminés, ponte, praça, forja) é **composição** do capítulo, em `src/world.js`, redesenhada com a identidade do Cap. 1.

## 13. Depois do DEMO.md — "não é o demo de novo"

`DEMO.md` só foi lido depois das seções 0–12 fechadas e do storyboard aprovado pelo usuário ("Aprovar e produzir", 2026-11-10). Coincidências avaliadas:

- **Paleta no pico.** O demo usa o **colapso de paleta segurando o quadro** como pico emocional (perda). Aqui a troca de tabela também segura o quadro, mas com outra função e em **região**: só o manto do Arauto muda de tabela, e a figura **aparece** no céu. Não é um colapso de memória do quadro inteiro. A "hora vermelha" da cena 2 troca a tabela do quadro inteiro, mas como anomalia vista, não como perda.
- **Batalha.** A do demo é lateral (inimigo à esquerda, grupo à direita) com menus. A cena 7 também é lateral (gramática do estilo), mas sobre a **ponte de três arcos de perfil**, com inimigos vindo da direita e subindo pelos pilares, e o contador de moradores. A cena 9 é uma **vista de chefe** (inimigo em cima, grupo de costas embaixo), que não existe no demo.
- **Movimento memorável.** O do demo é a **inclinação de três telas pela porta**. A cena 5 inclina **para baixo** (das chaminés à rua) como apresentação da vila e não é o plano-assinatura, que é a **revelação por tabela** da cena 8 com a câmera parada.
- **Clímax.** O do demo é o herói **de costas no limiar** com a cor inundando. As cenas 3 e 11 têm os quatro de costas (gramática), mas o final é o **silêncio** (a caixa muda de Ignira) e um geral noturno parado, não um cartão CONTINUE.

| Aspecto | Demo | Capítulo 4 | Capítulo 5 | Este capítulo | ≠ demo? | ≠ Cap. 5? |
|---|---|---|---|---|---|---|
| Estrutura | Memória em três eras de cor, ponto de salvamento | Defesa de posição numa fortaleza vertical | Quiasmo em torno do Avesso | **Escala crescente** (estrada → vila → céu), com a interface do jogo falhando diante do Arauto | Sim | Sim |
| Abertura | Rolagem longa por colunata, herói pequeno | Grupo de frente por um desfiladeiro | Mapa visto de cima | **Caminhada lateral ao meio-dia**: o arenito vira capim e as sombras piscam vermelho | Parcial (rolagem lateral é gramática; sem colunata, com o grupo, a mudança de terreno e o pulso vermelho) | Sim |
| Plano-assinatura | Inclinação pela porta / cor saindo do herói | Kael desce a muralha pelo cipó | O primeiro passo (corpo metade invertido) | **O Arauto surge das nuvens só por troca de tabela**; os Rasgados param e olham | Sim | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação ↑ → limiar | Profundidade → inclinação ↓ → rolagem → … | De cima ↓ → travelling → … → inclinação ↑ → … | Travelling → contra-plongée com hold → de costas com avanço → close com UI → inclinação ↓ → plongée sobre o ombro → batalha lateral → perspectiva com hold → vista de chefe → geral extremo → médio → geral noturno | Sim | Sim |
| Forma da trilha | Camadas saem no colapso, silêncio, banda volta, resolve | Passacaglia de pedra | Espelho (inversão, retrógrado) | **Diálogo de dois motivos** (a Chama × o motivo novo do Arauto), dois silêncios reais, dominante sem resolver | Sim | Sim |
| Final | Cartão CONTINUE | Os quatro diante da muralha; a escuridão | Silhueta imóvel diante da faixa escura | **A caixa muda de Ignira** e os quatro parados na ponte refletida, com brilhos de vidro caindo | Sim | Parcial (geral noturno de gancho, mas com outra escala, composição e assunto) |

**Resultado:** contra o demo, 5 aspectos diferem e 1 é parcial. Contra o Cap. 5, 5 diferem e 1 é parcial. Contra o Cap. 4, os 6 diferem; a comparação visual está em `comparacao.jpg`.

**Técnicas aprendidas no DEMO.md e usadas como técnica, não como composição:**
- passos de mosaico;
- redemoinho em `s^1.6`;
- cursor que balança e para;
- tremor 3–2–1 px em 8 quadros;
- dissolução Bayer;
- degraus de paleta (nunca alfa);
- cor protegida isenta das tabelas;
- blips por falante.

O motor da série já as implementa.

## 14. Riscos

- **Arauto ilegível sobre nuvens vermelhas** (vermelho sobre vermelho, DIRECTOR §10): a máscara é vidro negro com aro pálido, e a coroa, o elemento mais claro do céu. Medir o contraste no quadro reduzido a 270 px.
- **Revelação por tabela:** a figura precisa ser **invisível** no degrau 0 (índices dela mapeados nos tons das nuvens) e **clara** no degrau 4. Testar os 4 degraus na folha 9.
- **Ouro na coroa:** a luz dourada toca a coroa, mas os espinhos não podem virar ouro. O ouro escorre como luz e some. Medir com `goldcheck` por índice.
- **Batalha de 12 s com Lia, cipó, prata e ouro:** poucas mensagens, heróis ≥ 26 px, Lia legível (vestido mostarda contra a pedra).
- **Diálogo denso** (27 falas faladas): se uma caixa não couber, encurtar o texto, nunca acelerar a voz.
- **"Arauto Rubro", "Vau-do-Ferro", "Odrin" e "Ignira" no ASR:** diagnosticar antes de declarar expectativa alternativa.
- **Fim da mix:** silêncio real na caixa de Ignira seguido de pad grave; nada melódico depois da pergunta.

## 15. Ajustes feitos durante a produção

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| Fala thessa2 | "Joguem água nas forjas! Brasa é luz vermelha!" | "Água nas forjas! As brasas também são luz vermelha!" | O ASR ouvia "Brás" em "Brasa" (termo crítico) |
| Fala l04 | "O ouro de Ignira abriu caminho para os moradores." | "Com Ignira, Kael abriu caminho para os moradores." | O ASR ouvia "Guinir" em "de Ignira" (armadilha conhecida da série); a vírgula isola o nome |
| Fala kael6 | "A luz não o desfaz…" | "A luz não funciona nele!" | A voz multilíngue de Kael soava "desfaça" (0,90) |
| Âncoras | nara2 29,6 · l08 102,0 | 29,9 · 102,4 | Caixa de kael2 precisava de ≥ 0,3 s depois da fala; a caixa muda de Ignira precisava de mais tempo visível |
| Caixa muda de Ignira | fixa 99,6–101,7 s; um ponto a cada 0,35 s | calculada na timeline (99,79–102,24 s); um ponto a cada 0,2 s | Readcheck: "…" precisava ≥ 1,57 s visível |
| Menu IR AGORA · ESPERAR | 28,3–29,25 s | 28,3–31,15 s | Readcheck (2,43 s de leitura) |
| Mensagem MORADORES A SALVO! 12/12 | 62,9–65,8 s | 62,6–65,95 s | Readcheck |
| Janela ARAUTO RUBRO | 77,6 s | 78,0 s | Não entrar sobre "fendas" |
| Blips de texto e chiado das janelas | 0,15 · 0,25 | 0,07 · 0,12 | Encobriam o "f" de "fendas" no ASR da mix |
| Cenas 5 e 6 | calçada em grade; telhado claro | pedras redondas que escurecem para perto; telhado escuro de primeiro plano | Liam como parede / dominavam o quadro (vistos no storyboard) |
| Céu do entardecer e rio | faixas de seno | nuvens por ruído 2D; rio com reflexos esparsos | "Listras" no céu e na água |

## 16. Pontos para a aprovação do storyboard

1. **Estrutura em escala crescente** (estrada → vila → céu), com a interface do jogo falhando diante do Arauto (§1).
2. **O desenho do Arauto Rubro** (§0.8): manto de sombra de contorno parado, **máscara lisa de vidro negro sem olhos nem boca, que reflete a vila**, e coroa de nove espinhos de vidro. Não fala, não ataca, não gesticula; os Rasgados param e olham para ele.
3. **A revelação por troca de tabela** (cena 8): ele já estava desenhado nas nuvens.
4. **O ouro não o desfaz** ("NÃO SE DESFEZ!", HP "?????") e **Ignira se cala** (caixa com "…", sem voz, silêncio real).
5. **Odrin (com tipoia) e Lia em cena, sem voz**; os 12 moradores do Cap. 1 no contador. Se quiser que Odrin fale, preciso escolher uma voz nova.
6. **Regra do Cap. 4 na vila:** as forjas são apagadas porque brasa é luz vermelha.
7. **A fila de fendas** como primeiro sinal de inteligência, e a conclusão "Alguém os guia".
8. **O eco do Cap. 1:** "Lia! Atrás de mim!", agora com voz e com Ignira.
9. **O nome "Arauto Rubro"** só na voz do narrador e na janela do jogo.
10. Pergunta final: "E você, encararia uma ameaça que agora tem rosto?"; tempo: do meio-dia à noite do dia seguinte ao Cap. 5.
11. Falas provisórias em `ROTEIRO-EDITAVEL.md` (podem ser mudadas antes da voz).
