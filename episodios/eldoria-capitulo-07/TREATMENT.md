# TREATMENT — A Última Chama de Eldoria · Capítulo 7: O Nome de Aurin

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão:
- do produtor: `AGENTS.md`, `CLAUDE.md`, `PRODUCAO.md`, `config/canal.json` e `config/ambiente.local.json`;
- do Lemo: `AGENTS.md`, `DIRECTOR.md`, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md` e `styles/pixel-rpg/STYLE.md` **inteiro**;
- da série: `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md` (Caps. 1–6, com a correção da v2 do Cap. 1) e `REFERENCIA-VISUAL.md`;
- do Cap. 6: `TREATMENT.md`, `episode.json`, `lines.json`, `src/film.js`, os módulos `serie/*.js` e `tools/*.py` (estudados como infraestrutura da série);
- do Cap. 1: `src/world.js`, trechos da fachada e do interior das ruínas do templo da colina (identidade desenhada: blocos de pedra, teto partido, nichos com estátuas quebradas, altar, porta com painéis e rebites de bronze).

Os quinze módulos de `serie/` copiados para `src/serie/` conferem com os hashes de `REFERENCIA-VISUAL.md`.

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 7 de 10, slug `eldoria-capitulo-07`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo dos Caps. 1–6. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série). A **memória de mil anos** é desenhada **nativamente a meia resolução (90×160) e dobrada**, com paleta reduzida (STYLE §3 e §8: "mais antigo = menos cores, menos resolução"). |
| Duração / cenas | **115 s** com a vinheta, **11 cenas** (uma por item da progressão do brief). Vinheta oficial nos últimos 3 s da cena 11 (`t0 = 112`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): validador oficial da vinheta e `config/canal.json`, como nos Caps. 1–6. Sprites a 8–12 fps, brilhos a 15 fps; câmera em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | As da série (CONTINUIDADE): narrador `pt-BR-AntonioNeural` −2 Hz; Kael `en-US-BrianMultilingualNeural` +4 Hz; Iros `it-IT-GiuseppeMultilingualNeural` +12 %; Nara `pt-BR-ThalitaMultilingualNeural`; Thessa `pt-BR-FranciscaNeural` −6 % −4 Hz; **Ignira** `pt-BR-FranciscaNeural` −15 % −8 Hz (Caps. 1 e 5). **Aurin não tem voz**: existe só na memória, com falas de texto e blips (STYLE §7 "text blips only, for a character who exists only in text"); ver §0.7. |
| Falas editáveis | `ROTEIRO-EDITAVEL.md` com **todas** as falas por cena (ORIGINAL, NOVO, PRONÚNCIA), inclusive as duas falas de texto de Aurin (`falas-texto.json`). A animação lê a timeline e não depende do texto: trocar uma fala exige só voz, timeline, render e revisões. |
| Storyboard | **Solicitado** ("não pular o storyboard"): planos-chave renderizados com o código real e a folha de modelo de Aurin; **parar e aguardar aprovação** antes da voz e da produção. |
| Thumbnail | **Não gerar** (`thumbnail.png` será inserido pelo usuário). `poster.jpg` continua entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Pesquisa científica | Exceção do usuário para toda a série (Cap. 1): nenhuma afirmação científica; Chama, Avesso, Rasgados, magias e a memória de Ignira são ficção do mundo de Eldoria (`FACTS.md`). |

### Conflitos e lacunas entre o brief e o cânone (o cânone registrado prevalece)

1. **Tempo e lugar.** O Cap. 6 termina à noite, na ponte de Vau-do-Ferro; os moradores se abrigaram na **colina das ruínas** ao norte. O Cap. 7 começa **na manhã seguinte**, na colina. A investigação acontece nas **ruínas do templo da colina**, onde Kael encontrou Ignira no Cap. 1: é o lugar "mais antigo que a vila" da bíblia e o único ligado à espada. O **Santuário de Aurin** continua longe, nas montanhas do norte; não é visitado (o Santuário Frio é do Cap. 9).
2. **"Registros antigos ligados ao Santuário de Aurin".** Nas paredes internas do templo, um **friso de painéis de pedra em relevo** conta a história da Chama:
   - painel 1: pessoas e montanhas;
   - painel 2: o céu vermelho com um mundo de cabeça para baixo;
   - painel 3: **arrancado** (só a marca do bloco);
   - painel 4: a Chama num braseiro, com o sinal dos guardiões.

   A lacuna é o **meio da história**: como a Chama foi criada. Ninguém diz quem arrancou o painel nem por quê (não antecipar o Cap. 8).
3. **A passagem esquecida.** Nara, caçadora que "ouve antes de falar", percebe **ar frio saindo da base do altar**: a poeira se mexe e o musgo se curva. Kael e Thessa empurram a laje. É a habilidade dela (rastrear, observar), sem magia nova.
4. **Thessa e os símbolos.** Na porta de baixo está o **sinal dos guardiões** (anel de sol com a chama no centro, Cap. 4) e uma fileira de glifos. Thessa para, toca os glifos e a mão vai ao sol de centro vazio do próprio escudo. Nara pergunta se ela conhece os símbolos. Thessa responde **"Alguns. Agora não."**: é verdade e é uma evasão. **Ela não mente** (a única mentira da temporada é do Cap. 8) e não fala da família.
5. **Iluminação da cripta.** Sob a terra não há estrelas (a runa de Iros não age; Caps. 3 e 5). Tochas e brasas são luz vermelha e abrem fendas (Caps. 4 e 6), por isso o grupo desce **à luz de Ignira**: Kael a leva desembainhada como lanterna. A luz é a dela; o ouro (38–41) fica só na lâmina e no brilho que ela emite, e o resto do cenário clareia por índice (`LIGHT`).
6. **O monumento a Aurin.** No fundo da cripta há uma **estátua de pedra de uma guerreira**, gasta pelo tempo: o rosto é liso, o cabo de uma espada de pedra está entre as mãos, de ponta para baixo. Na base, gravado: **AURIN**. A brasa de Ignira pulsa e a lâmina **acende sozinha** perto dela. O nome "Aurin" já era conhecido como nome do Santuário (Cap. 2: "a Chama de Aurin"). A revelação é outra: **Aurin era uma pessoa**.
7. **A aparência de Aurin.** A bíblia e as referências **não definem** nada físico de Aurin. A proposta abaixo vai para a aprovação do usuário no storyboard (folha de modelo):
   - mulher adulta, humana, de pele morena-oliva;
   - cabelo castanho-bronze num **rabo alto** (marca de silhueta);
   - **capa longa cor de pedra clara**, até os tornozelos (segunda marca de silhueta);
   - peitoral de couro sobre túnica areia, bracelete de aço no braço da espada e botas escuras;
   - carrega **a mesma espada** que hoje é Ignira (lâmina prata, guarda de bronze, cabo de couro, pomo de bronze), mas com o **engaste do centro da guarda vazio**. A brasa só aparece ali depois do sacrifício.

   Ela não tem auréola, não flutua e a luz não vem do céu (§0.8). **Sem voz**: suas duas falas são texto com blips, porque ela existe só como memória. Uma voz própria fica para o usuário decidir.
8. **A visão de mil anos atrás.** É uma memória guardada na luz de Ignira, desenhada como **outra era do jogo**: meia resolução, paleta desbotada de azul-acinzentado (o "conjunto apagado" do STYLE §2). O vermelho do Avesso e o ouro da Chama **sobrevivem** à redução.
   - **Antes da Chama**, o Avesso é visto como na bíblia e no Cap. 5 (céu de sangue, vidro negro, árvores mortas), mas **de cabeça para baixo, descendo do céu** sobre Eldoria: as duas camadas estão a ponto de se sobrepor.
   - **O sacrifício.** Aurin, de costas, ergue a espada. A luz dourada **nasce da espada e do corpo dela** e sobe pela figura em dither. Dentro da luz, a memória **recupera as cores verdadeiras** (luz por índice: a tabela cheia só dentro do raio). O corpo dela vira uma coluna de luz, e a coluna se abre numa **linha horizontal** entre as duas camadas: **ela se torna a fronteira** ("Então eu serei a fronteira."). A linha empurra o mundo invertido para o alto até ele sumir no céu noturno. Depois a linha se recolhe numa **única chama** acesa sobre a rocha.
   - **Sem divindade e sem explosão:** nada de raios do céu, clarão branco ou estouro radial. É uma luz que sobe devagar (cerca de 5 s), segura e se recolhe.
   - **A espada fica**, cravada na rocha, e agora com **a brasa de ouro no engaste**. Esse é o ponto do **match cut** com a brasa de Ignira no presente (§4).
9. **Ignira.** Fala pouco, frases curtas, nunca mente.
   - Na cena 2 **não responde**: a brasa esmorece. Variação do "…" do Cap. 6, que não se repete.
   - Na cena 10, depois de um silêncio real: **"Aconteceu. Aurin se tornou a Chama."**
   - No fim: **"Ela ainda espera."**

   Ignira fala de Aurin na terceira pessoa ("ela"): **Ignira não é Aurin**, é o que restou da espada dela. Ignira não explica o que "espera" significa, se Aurin ainda existe nem o que fazer.
10. **A missão em dúvida, sem decisão.** Iros: "Ninguém nos contou o que a Chama era." Nara: "Então, reacender a Chama é o certo?" Ninguém responde. Kael **não decide** (a decisão é do Cap. 10), e a escolha "reacender ou libertar" não é formulada (Cap. 9).
11. **Gancho para o Cap. 8.** Quando Ignira diz "Ela ainda espera", **Thessa desvia o olhar** e cobre com a mão o centro vazio do escudo. É o último gesto antes da pergunta. Ninguém comenta, e nada da família dela é dito.
12. **O Arauto Rubro.** Fica só como consequência: as forjas frias de manhã (Cap. 6), "Ele não atacou. Só observou." e "Então ele vai voltar." Não aparece. Não se diz se ele tem relação com a Chama ou com Aurin, e as intenções dele continuam em mistério.
13. **Magias.** Nenhuma regra nova. Sem estrelas na cripta, Iros não usa magia: ele **lê** (o friso, a escrita). Nara **observa** (o ar, o musgo). Thessa empurra a laje e guarda a retaguarda com o escudo. O ouro de Ignira **ilumina e mostra a memória**. Isso é extensão do que a bíblia já diz, que Ignira "guarda a última brasa" (§2.4), e não um poder de ataque. Registrar como cânone.
14. **Cor protegida.** O ouro (38–41) aparece só na Chama, em Ignira e na luz dela. Na memória, as tabelas desbotada e noturna **isentam** o ouro. A estátua, a coroa de vidro e o sinal dos guardiões **nunca** usam esses índices.

## 1. Três estruturas candidatas

**A. A masmorra em mapa.** O capítulo inteiro como exploração vista de cima: o templo e a cripta como um mapa de salas, os quatro como sprites pequenos que andam de porta em porta, e cada sala é uma pista. A visão viria como uma "cena de evento". Fala bem a língua do gênero, mas a revelação, que é o maior acontecimento, ficaria pequena: sprites de 12 px vistos de cima não carregam coragem nem tristeza.

**B. Duas eras em trança.** Presente e passado alternados desde o início (o presente investiga, o passado mostra Aurin aos poucos), convergindo no sacrifício. Tem ritmo, mas entrega o segredo cedo demais: o espectador veria Aurin antes de os heróis acharem a estátua, e a descoberta deixaria de ser deles.

**C. A descida como viagem no tempo.** Quanto mais fundo o grupo desce, mais antigo é o que encontra:
- **ato 1 (cenas 1–2), a superfície:** a manhã, as forjas frias e a pergunta sem resposta;
- **ato 2 (cenas 3–6), a pedra:** o friso com a lacuna, a passagem, o sinal dos guardiões e a estátua;
- **ato 3 (cenas 7–9), a memória:** no fundo da descida, a luz de Ignira abre uma **outra era do jogo** (meia resolução, poucas cores) e mostra Aurin;
- **ato 4 (cenas 10–11), a volta:** o presente, a confirmação e a dúvida.

A exploração em mapa de A entra como **uma** cena (a 4, vista de cima). A troca de eras de B entra **uma vez só**, no fundo.

**Escolha: C.** É a forma que o tema pede: o "nome" está no fundo, debaixo de mil anos de pedra, e só a luz da espada chega lá. Abertura, final e forma da trilha saem do tema:
- **Abertura:** a vila vista da colina ao amanhecer, com as chaminés **sem fumaça** pela primeira vez na série. A consequência do Arauto é mostrada pela ausência.
- **Final:** o grupo **parado** ao redor da estátua. A brasa é o único ouro do quadro, e Thessa está de costas. É o contrário da abertura: de fora para dentro, da luz para o fundo.
- **Trilha: a canção que vira uma nota.** No presente, o motivo da série soa fragmentado. Na memória, ele aparece pela primeira vez **inteiro e simples**, em uma voz só, mono e sem eco, como a canção de uma pessoa. No sacrifício, depois de um silêncio e de uma respiração, a melodia **não cresce**: ela se reduz a **uma nota sustentada** (Dó, a dominante), que é a fronteira. Essa nota atravessa o corte para o presente como o zumbido da brasa e fica por baixo de tudo até o fim, sem resolver (ajuste feito depois da leitura do `DEMO.md`, §13).

## 2. Logline e arco

**Logline:** na manhã depois do Arauto, os quatro investigam o templo onde Ignira dormia e descem por uma passagem esquecida até uma estátua com o nome AURIN. A luz da espada mostra uma memória de mil anos: uma guerreira que se transformou na própria Chama para separar Eldoria do Avesso. Diante da verdade, eles passam a duvidar da missão.

- **Situação:** a manhã fria; Kael pergunta a Ignira de onde veio a Chama, e ela se cala.
- **Virada 1:** o friso tem uma lacuna exatamente na origem da Chama; Nara acha a passagem.
- **Centro:** a descida à luz de Ignira; o sinal dos guardiões e a reserva de Thessa; a estátua; o nome.
- **Virada 2:** a memória. Aurin diante do Avesso que desce; "Então eu serei a fronteira."; a luz; a separação; a espada que fica.
- **Final:** "Aconteceu. Aurin se tornou a Chama." A dúvida sobre a missão. "Ela ainda espera." Thessa desvia o olhar. Silêncio.

## 3. Referências de direção (próprias do tema)

1. **A sequência da memória de Ellie em *Up* (Pixar, 2009, "Married Life").** *Aprender:* uma vida inteira contada sem falas, por imagens; a música como a voz da pessoa que não está mais ali; a dor que chega por um detalhe material que sobra (aqui, a espada e a brasa no engaste); a contenção, sem exagerar o choro. *Não tomar:* nenhuma personagem, cena, desenho, melodia ou situação do filme.
2. **A cena da caverna dos ancestrais em *Moana* (Disney, 2016).** *Aprender:* a descoberta de uma verdade sobre a própria origem **num lugar escondido sob a terra**; a passagem do presente para o passado acontecendo dentro do mesmo espaço; o passado como espetáculo de escala, e depois a volta ao silêncio de quem descobriu. *Não tomar:* as embarcações, as personagens, as cores, os tambores, nenhuma tomada, nenhuma música.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Mudança de era** (§8 "Era shift"; §3 "colour depth can stand for time") | 7–9 | A memória é desenhada **nativamente a 90×160** e dobrada, com a **tabela desbotada** (azul-acinzentados por luminância). Só o vermelho do Avesso e o ouro sobrevivem. A volta ao presente (cena 10) reaparece em 180×320 com a paleta cheia. |
| **Zoom por mosaico para entrar numa memória** (§6, §5) | 7 → 8 | A luz de Ignira enche a cripta e a estátua passa por mosaico crescente. No pico, a paleta troca e a estátua vira **Aurin viva, na mesma posição e pose**. |
| **Cor presa à luz** (§2 luz por índice; §3 cor protegida) | 9 (**assinatura**) | A memória **recupera a tabela cheia só onde está a luz de Aurin**: primeiro em volta do corpo, depois numa faixa estreita em volta da coluna, depois em volta da linha da fronteira e, por fim, só em volta da primeira Chama. A cor não inunda o quadro: nasce com a luz e vai embora com ela. É apresentação com duas tabelas e escolha por pixel. |
| **Match cut por cor protegida** (§8) | 9 → 10 | A brasa que aparece no engaste da espada de Aurin, na memória, está **na mesma posição de tela** da brasa de Ignira no presente. As duas posições são calculadas (STYLE §9). |
| **Mapa visto de cima** (§6 "top-down overworld pan") | 4 | O interior do templo de cima, com os quatro como figuras pequenas. Nara para no altar, a poeira corre e a laje desliza: mensagem PASSAGEM ANTIGA! |
| **Rolagem lateral com parallax** (§6) | 3 | O friso de quatro painéis passa da direita para a esquerda, com colunas quebradas em primeiro plano; a câmera para no painel arrancado. |
| **Inclinação em pixels inteiros em algo alto** (§6) | 6, 8 | Cena 6: dos pés à cabeça lisa da estátua. Cena 8: do mundo invertido que desce do céu até Aurin na rocha, uma inclinação para baixo. |
| **Visão de costas no limiar** (§6) | 9 | Aurin de costas diante do Avesso que desce: a resolução dela. |
| **Segurar o quadro enquanto a paleta muda** (§6) | 2, 10 | Cena 2: a brasa esmorece por degraus de índice com o quadro parado (Ignira se cala). Cena 10: o silêncio real antes da resposta, com a brasa pulsando. |
| **Caixa de diálogo como legenda, digitada** (§4) | todas | Narração sem retrato; personagens com retrato 32×32 e blips próprios; Thessa em moldura de pedra; Ignira com retrato de brasa e moldura dourada; **Aurin** com retrato na paleta da memória e moldura de pedra clara, só texto e blips. |
| **Luz por índice e cor protegida** (§2, §3) | 5–7, 9–11 | Na descida, Ignira é a lanterna: o cenário clareia por `LIGHT` num raio pontilhado Bayer, e o ouro fica só na lâmina. No final, a brasa é o único ponto quente. |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (compasso de 2 s, meio compasso de 1 s); cortes em meio compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~186 e 236; abaixo dela o mundo continua, sem informação essencial. Nada importante à direita acima de y 150 fora das janelas (coluna de ícones do Shorts).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–9 | **A manhã fria** | Amanhecer pálido. Do alto da colina das ruínas, a câmera corre **para a esquerda**, das chaminés de Vau-do-Ferro, **sem fumaça**, até o acampamento dos moradores entre as colunas quebradas. Os quatro estão sentados nos degraus do templo. Título "O NOME DE AURIN · CAPÍTULO 7" por dissolução Bayer. | Panorâmica lateral lenta em 3 camadas (céu, vila ao longe, colina e colunas) | A consequência pela ausência: a vila de ferreiros sem fogo | Vento frio, um galo distante, panos; o motivo da Chama **em fragmentos** (2 notas e para) |
| 2 | 9–17 | **A pergunta sem resposta** | Plano médio fixo de perfil: Kael sentado no degrau, Ignira desembainhada em pé diante do rosto, a brasa na altura dos olhos. Kael pergunta. **Inserto**: a guarda e a brasa, que **esmorece** em degraus de índice. Segunda pergunta e de novo nada. | Médio fixo → inserto fixo (hold) | O silêncio de Ignira como imagem | Vento; couro; o zumbido da brasa que baixa; silêncio de música |
| 3 | 17–27 | **O friso** | Interior do templo à luz da manhã (teto partido, fachos brancos). A câmera corre **para a direita** ao longo de um friso de quatro painéis em relevo, com colunas quebradas passando à frente. Iros acompanha com o dedo. A câmera **para no painel arrancado**, onde só sobra o encaixe vazio do bloco. | Rolagem lateral com parallax, com parada | O registro e a lacuna | Passos em pedra com eco; dedo na pedra; o arpejo de Iros (triângulo) |
| 4 | 27–36 | **A passagem** | **Mapa visto de cima** do interior do templo: piso em xadrez de pedra, colunas, nichos e o altar vazio. Os quatro pequenos espalhados. Nara se ajoelha junto ao altar; **a poeira corre** para uma fresta no chão e o musgo se inclina. Kael e Thessa empurram a laje, que desliza e revela uma escada. Mensagem PASSAGEM ANTIGA! | Vista de cima fixa (em pixel art não há aproximação sem ampliar os pixels) | A exploração do gênero; a habilidade de Nara | Vento fino assobiando pela fresta; pedra arrastando; jingle de descoberta (curto, original) |
| 5 | 36–45 | **O sinal** | Corte em perfil da terra: a escada desce em lances. Kael vai à frente **com Ignira acesa como lanterna**; o raio de luz clareia a pedra por índice. A câmera **desce** com eles até uma porta de pedra com o **sinal dos guardiões** e glifos. Thessa toca os glifos; a mão vai ao centro vazio do escudo. Nara pergunta; Thessa responde e passa à frente. | Inclinação descendente em pixels inteiros (corte lateral), parada na porta | A descida como viagem para trás; a reserva de Thessa | Passos descendo com eco crescente; gotas; a trompa de Thessa, baixa |
| 6 | 45–54 | **O monumento** | A cripta: sala redonda baixa, o raio de Ignira mostra uma **estátua de guerreira** (rabo alto, capa longa, mãos no cabo de uma espada de pedra). A câmera **sobe** dos pés à cabeça lisa. A brasa de Ignira pulsa forte e a lâmina **acende sozinha**. Na base, as letras gravadas: AURIN. | Inclinação para cima em pixels inteiros; o nome em quadro fixo | O monumento; o nome | Silêncio de pedra; a brasa pulsando em batidas; o motivo da Chama, 3 notas, mais alto |
| 7 | 54–62 | **Mil anos** | Kael ergue Ignira diante da estátua. A luz dourada se espalha pela cripta, como luz por índice em ondas. O quadro passa por **mosaico crescente**. No pico, a paleta troca e a estátua **vira Aurin viva**, na mesma pose, na meia resolução da memória. | Quadro fixo → mosaico (zoom para a memória) | A porta para o passado | O zumbido do ouro sobe; blips de mosaico; a voz do motivo, sozinha |
| 8 | 62–74 | **Aurin e o Avesso** | **A memória** (90×160, desbotada). A câmera **desce** do alto: o céu é o **Avesso de cabeça para baixo**, com vidro negro, árvores mortas penduradas e montanhas espelhadas, **descendo** sobre Eldoria. Abaixo, as montanhas de Eldoria e, num pico de rocha, **Aurin** com a espada (engaste vazio), capa ao vento. A faixa de céu entre os dois mundos **afina**. Caixa de texto de Aurin. | Inclinação para baixo, lenta; termina em plano geral fixo | Mostrar a ameaça antes da pessoa; a escala | Rumor grave do Avesso que desce; vento abafado; **o motivo da Chama inteiro, simples, em uma voz de pulso 50 % mono** (a canção dela) |
| 9 | 74–87 | **O sacrifício** | **Silêncio real**. **Aurin de costas**, de perto, a capa batendo, diante do mundo invertido a poucos pixels. Texto: "Então eu serei a fronteira." Ela ergue a espada. A luz dourada **nasce da espada e sobe pelo corpo** em dither; só onde está a luz, **as cores voltam**. O corpo vira coluna de luz, e a coluna se abre numa **linha horizontal** entre os mundos. A linha empurra o Avesso para cima até ele sumir; aparecem as estrelas. A linha se recolhe numa **única chama** sobre a rocha. **A espada fica cravada**, e a brasa acende no engaste. | De costas, fixo (hold com a paleta mudando) → geral fixo | **Plano-assinatura**: a pessoa que vira a fronteira | Silêncio → um único som orgânico (respiração) → o motivo uma última vez, que para no Dó → o Dó sustentado → o estalo da brasa |
| 10 | 87–98 | **A confirmação** | Match cut na brasa: de volta à cripta, em 180×320 e cores cheias; a luz se recolhe para a lâmina. Kael, ajoelhado diante da estátua, pergunta. **Silêncio real** com a brasa pulsando. Ignira responde. Kael entende. | Médio fixo de perfil; hold | A confirmação; Kael em conflito | Silêncio real; a brasa; a voz de Ignira sem música por baixo; depois um pad grave |
| 11 | 98–115 | **Ela ainda espera** | Plano geral fixo da cripta: os quatro ao redor da estátua, pequenos. Iros e Nara questionam a missão. Ignira: "Ela ainda espera." Ninguém se mexe; Thessa vira o rosto e cobre o centro vazio do escudo. A brasa é o único ponto quente. Pergunta; vinheta. | Geral fixo; nada se move além da brasa e de Thessa | A dúvida; o gancho; o silêncio | Pad grave; o motivo da Chama termina **na dominante sem resolver**; silêncio antes da pergunta; nada melódico na faixa da voz depois dela |

**Plano-assinatura:** cena 9. Aurin de costas se torna a fronteira. A luz dourada sobe pelo corpo dela e a memória desbotada recupera as cores **só onde a luz está**. O corpo vira uma linha que separa os dois mundos e se recolhe na primeira Chama; a cor vai embora com ela, e a espada fica.

**Movimentos de câmera:**
- 1: panorâmica à esquerda;
- 2: médio fixo e inserto;
- 3: rolagem à direita com parada;
- 4: de cima fixo;
- 5: inclinação para baixo;
- 6: inclinação para cima;
- 7: fixo com mosaico;
- 8: inclinação para baixo na meia resolução;
- 9: de costas fixo e geral fixo;
- 10: médio fixo;
- 11: geral fixo.

Nenhuma direção de movimento se repete em duas cenas seguidas. As duas inclinações para baixo (5 e 8) têm a 6 e a 7 entre elas e acontecem em eras diferentes.

## 6. Falas e beat sheet (rascunho; ajustar às tomadas reais)

Âncoras de início em `tools/plano.py` (fonte única); texto em `lines.json`; falas só de texto em `falas-texto.json`. N = narrador.

| Cena | Âncora | Quem | Fala |
|---|---|---|---|
| 1 | 0,5 | N | "Na manhã seguinte, as forjas de Vau-do-Ferro continuavam frias." · título 1,2–5,6 |
| 1 | 4,9 | Iros | "Ele não atacou. Só observou." |
| 1 | 7,0 | Thessa | "Então ele vai voltar." |
| 2 | 9,4 | Kael | "Ignira, de onde veio a Chama?" |
| 2 | 13,2 | Kael | "Por que você nunca fala do passado?" |
| 3 | 17,4 | N | "Nas paredes do templo, Iros encontrou registros do Santuário de Aurin." |
| 3 | 22,1 | Iros | "Aqui, o céu vermelho. Ali, a Chama acesa." |
| 3 | 24,8 | Iros | "Falta o meio da história." |
| 4 | 27,6 | Nara | "Esperem. Tem ar frio saindo do altar." |
| 4 | 34,0 | Kael | "Uma escada para baixo." |
| 5 | 36,4 | N | "Lá embaixo, uma porta trazia o sinal dos guardiões." |
| 5 | 40,2 | Nara | "Você conhece esses símbolos, Thessa?" |
| 5 | 43,0 | Thessa | "Alguns. Agora não." |
| 6 | 45,6 | Iros | "Uma estátua… de uma guerreira." |
| 6 | 48,2 | Kael | "Ignira está brilhando sozinha." |
| 6 | 50,7 | N | "Na base da estátua, um nome: Aurin." |
| 7 | 54,5 | Kael | "O que você quer me mostrar?" |
| 7 | 57,0 | N | "A luz dourada despertou uma memória de mil anos." |
| 8 | 62,5 | N | "Mil anos atrás, o Avesso descia sobre Eldoria." |
| 8 | 66,0–70,0 | (Aurin, texto) | "Os dois mundos vão se tocar." |
| 8 | 70,3 | N | "Aurin viu que logo não haveria fronteira entre eles." |
| 9 | 75,2–79,4 | (Aurin, texto) | "Então eu serei a fronteira." |
| 9 | 80,0 | N | "Aurin se tornou a Chama, e a Chama separou os dois mundos." |
| 9 | 84,2 | N | "Dela, restou apenas a espada." |
| 10 | 87,6 | Kael | "Ignira… aquilo aconteceu de verdade?" |
| 10 | 92,2 | Ignira | "Aconteceu. Aurin se tornou a Chama." |
| 10 | 95,7 | Kael | "Então a Chama… é ela." |
| 11 | 98,4 | Iros | "Ninguém nos contou o que a Chama era." |
| 11 | 101,0 | Nara | "Então, reacender a Chama é o certo?" |
| 11 | 103,9 | Ignira | "Ela ainda espera." |
| 11 | 107,2 | N | pergunta: "E você, reacenderia uma chama que um dia foi alguém?" |

Não há fato do mundo real no roteiro (exceção da série). "A luz dourada" substitui "a luz de Ignira" na cena 7 por causa da armadilha conhecida de ASR ("de Ignira" → "Guinir"). Sem convite falado na vinheta (precedente do canal); o botão INSCREVA-SE permanece.

**Termos críticos para o ASR:** "Vau-do-Ferro", "Ignira", "Aurin", "Chama", "Santuário", "guardiões", "Avesso", "Eldoria", "fronteira", "espada".

**Armadilhas já registradas:**
- "um" antes de L crítico;
- "Ignira" ouvida como "guineira" e "de Ignira" como "Guinir";
- "Aurin" ouvida como "Aurim" no Cap. 2;
- "Eu fecho" vira "fecha" (por isso Aurin não diz isso; e ela não tem voz);
- blips altos mascaram fricativas.

## 7. Mapa de cues e partitura

120 bpm, **fá dórico** (a série sobe um tom por capítulo desde o Cap. 2: sol, lá, si, dó♯, ré♯ → **fá**).
- **Motivo da Chama:** Fá–Lá♭–Si♭–Dó · Mi♭–Dó; dominante = Dó.
- **Eco 16-bit** no presente: taps ~200/340 ms, realimentação 0,35, passa-baixa no laço.
- **Forma: a canção que vira uma nota.**
  - **No presente:** o motivo da Chama só aparece **em fragmentos** (2 ou 3 notas que param), como algo que ninguém lembra inteiro.
  - **Na memória:** ele soa **pela primeira vez inteiro e lento**, em **uma voz de pulso 50 % mono, sem eco**, com baixo de triângulo de 4 bits. É a fidelidade da era antiga (STYLE §7: "fidelity follows colour depth").
  - **No sacrifício:** silêncio real e uma respiração. Aurin ergue a espada e a melodia dela toca uma última vez, uma oitava acima, **e para na quarta nota (Dó)**, que se sustenta: a nota vira a fronteira. Sem banda e sem crescendo.
  - **No presente:** a mesma nota (Dó, em triângulo grave e pulso suave) continua como o zumbido da brasa por baixo das cenas 10 e 11, parando só nos silêncios reais.
  - **No final:** um último fragmento em caixa de música para na **dominante (Dó)**, sobre a nota que nunca resolveu.

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–5 | 1 | Vento; pedal grave em fá; o motivo em pulso 25 %: **2 notas e para**, duas vezes |
| 5–8 | 2 | Sem melodia; só pedal; o zumbido da brasa baixa por degraus (efeito) |
| 9–13 | 3 | Arpejo de triângulo (Iros) em fá menor dórico; 3 notas do motivo no painel arrancado, e para |
| 14–18 | 4 | Pulso de exploração (baixo em colcheias, chimbal de ruído); jingle curto de descoberta na laje |
| 19–22 | 5 | A trompa de Thessa (pulso 50 % grave) em notas longas; gotas como percussão |
| 23–27 | 6 | Batidas da brasa (heartbeat sintético não, um pulso de triângulo grave) e 3 notas do motivo, mais alto |
| 28–31 | 7 | Pad de ouro subindo; o motivo começa e se dissolve no mosaico |
| 32–37 | 8 | **Memória:** o motivo inteiro, lento (semínima = 1 s), pulso 50 % **mono, sem eco**, triângulo de 4 bits; rumor do Avesso |
| 38–44 | 9 | **Silêncio real** (~74,0–75,0 s); respiração; o motivo uma oitava acima, mono, até o Dó; o Dó se sustenta como a linha da fronteira e fica |
| 44–49 | 10 | O Dó sustentado (zumbido da brasa); **silêncio real** (~90,8–92,2 s) antes da resposta de Ignira; o Dó volta |
| 49–58 | 11 | Fragmento final do motivo em caixa de música terminando **na dominante (Dó)**; silêncio antes da pergunta; pad grave (passa-baixa 260 Hz) sob a pergunta e a vinheta |

**Silêncios reais (zero digital em todos os stems):**
- (a) cena 9, logo antes de Aurin erguer a espada;
- (b) cena 10, entre a pergunta de Kael e a resposta de Ignira.

**Som como transição:**
- J-cut do vento da fresta no fim da cena 3, antes do corte para o mapa;
- L-cut do zumbido do ouro sobre o mosaico da cena 7 para a 8;
- J-cut da brasa (estalo) no fim da cena 9, que continua sobre o match cut para a cripta.

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Vento frio na colina, galo distante | Panos, passo na pedra | Fragmentos do motivo |
| 2 | Vento baixo | Couro (Kael se ajeita), a lâmina tirada da bainha, zumbido da brasa que baixa | Só pedal |
| 3 | Interior com eco | Passos com eco, dedo na pedra, pedrisco caindo | Arpejo de Iros + 3 notas |
| 4 | Assobio de ar na fresta | Joelho de Nara, poeira, laje arrastando, cursor | Pulso de exploração + jingle |
| 5 | Eco crescente, gotas | Passos descendo, a lâmina zumbindo (lanterna), mão na pedra, escudo | Trompa de Thessa |
| 6 | Silêncio de pedra | Brasa pulsando, ouro acendendo na lâmina | 3 notas do motivo |
| 7 | — | Ouro subindo em ondas, blips do mosaico | Pad de ouro; o motivo se dissolve |
| 8 | Rumor grave do Avesso, vento abafado | Capa batendo, vidro estalando no céu | Motivo inteiro mono (a canção) |
| 9 | Rumor → silêncio | Respiração (orgânica), a luz subindo, a linha, o Avesso se afastando, a espada na rocha, o estalo da brasa | O motivo até o Dó → o Dó sustentado |
| 10 | Cripta silenciosa | Joelho na pedra, a brasa pulsando | Silêncio real; pad |
| 11 | Cripta | Couro do escudo (Thessa) | Fragmento final na dominante; pad |

Mix (canal/QUALITY):
- música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB abaixo, ambiência 20–24 dB abaixo;
- ducking com ataque ~150 ms e liberação ~400 ms;
- vinheta com `music_envelope` e `add_outro_sounds` oficiais (assinatura a −11,5 dB, memória da série);
- fim planejado contra o problema de LRA/ASR (memória `master-lra-asr`): pad grave nos últimos ~7 s e nada melódico na faixa 300–600 Hz depois da pergunta;
- os blips de texto ficam baixos (memória do Cap. 6).

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4), na fonte própria da série (capital de 7 px = 42 px na tela). Ela digita a ~39 car/s na narração e na velocidade de cada personagem, e mostra ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s).
- **Retratos e molduras:**
  - a narração não tem retrato;
  - Kael, Nara, Iros e Thessa têm retrato 32×32 (Thessa em moldura de pedra);
  - **Ignira** fala com o retrato de brasa e a moldura dourada (Cap. 6);
  - **Aurin**: retrato 32×32 na paleta da memória e moldura de pedra clara, só texto. Essas caixas são interface lida e ficam fora do `.srt`. Cada uma fica ≥ 4 s, porque é texto sem voz (letras ÷ 15 + 1,5 s depois de digitada).
- Mensagem de sistema na janela fina do alto (y_fb ≥ 44): PASSAGEM ANTIGA!, ≥ 3 s. O nome AURIN gravado na base da estátua é desenho do cenário, legível a 270 px (letras de pedra em relevo, 2× a fonte).
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela.
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, reacenderia uma chama que um dia foi alguém?"** (52 caracteres; liga-se ao segredo e ao conflito dos Caps. 9–10, sem formular a escolha). Vinheta: `plan.mjs --total 115` → `t0 = 112`. A pergunta é a última fala, com ≥ 4,2 s de leitura antes da vinheta (âncora 107,2 s). Com 3 linhas ela desce até y_fb ≈ 173. Por isso, no quadro final, entre y 99 e 173 fica só o escuro alto da cripta e o feixe de luz do teto: os quatro, a estátua e a brasa ficam abaixo de y 176.

## 11. Continuidade criada neste capítulo (registrar em `CONTINUIDADE.md`)

- **Quando:** a manhã seguinte ao Cap. 6, na colina das ruínas e dentro do templo onde Ignira estava (Cap. 1).
- **Vau-do-Ferro:** as forjas continuam frias; os moradores passaram a noite na colina.
- **O friso do templo:** quatro painéis da história da Chama; o terceiro (a origem) foi **arrancado**, sem autor conhecido.
- **A passagem esquecida** sob o altar, achada por Nara pelo ar frio; uma escada leva a uma **cripta**.
- **A porta da cripta** tem o sinal dos guardiões e glifos que **Thessa reconhece em parte** ("Alguns. Agora não."). Ela não mentiu e não falou da família.
- **O monumento:** uma estátua gasta de uma guerreira, com rosto liso, rabo alto, capa longa e espada de pedra de ponta para baixo. Na base está escrito **AURIN**.
- **A revelação:**
  - a luz de Ignira guarda uma memória de mil anos;
  - **Aurin era uma guerreira humana**;
  - o Avesso descia sobre Eldoria e as camadas iam se sobrepor;
  - Aurin **se tornou a Chama**: virou a fronteira que separou os dois mundos;
  - **a espada dela ficou**, e a brasa nasceu no engaste da guarda nesse momento. Hoje essa espada é Ignira.
- **Ignira** confirma: "Aconteceu. Aurin se tornou a Chama." E diz: "Ela ainda espera." (sem explicar).
- **O grupo** passa a duvidar de que reacender a Chama seja o certo. Ninguém decide nada.
- **Thessa** desvia o olhar e cobre o centro vazio do escudo quando Ignira fala.
- **Aurin, aparência** (se aprovada no storyboard): ver §0.7.
- **Não aparecem:** o Arauto Rubro; a família de Thessa e a mentira (Cap. 8); o Santuário Frio (Cap. 9); a decisão de Kael (Cap. 10); quem arrancou o painel; por que a espada estava no templo da colina.

## 12. Referências novas da série

Sem alterar os quinze módulos existentes de `serie/`, acrescentar:
- **`serie/aurin.js`:**
  - `aurinSide()` / `aurinBack()` / `aurinPortrait()`: Aurin no mesmo rig da série, com cabeças desenhadas à mão (rabo alto) e capa longa;
  - `AURIN_POSE`: vigília com as mãos no pomo, erguer a espada, espada cravada;
  - `oldSword()`: a espada antes da brasa, com o engaste vazio;
  - `statue()`: o monumento de pedra gasta, gerado do mesmo rig a 2×;
  - `MEM` / `LUT_MEM`: a tabela desbotada da memória, que isenta o ouro e o vermelho;
  - `half()`: dobra um buffer de 90×160 para 180×320 por índice;
  - `skyInverted()`: o Avesso de cabeça para baixo, descendo;
  - `frontier()`: a linha de luz que vira a Chama;
  - `firstFlame()`: a primeira Chama sobre a rocha;
  - `lantern()`: a luz de Ignira como lanterna;
  - `guardianDoor()`: a porta com o sinal e os glifos;
  - `frieze()`: os painéis em relevo da história da Chama.
- **`serie/sheet7.js`:** folhas `?sheet=11` (Aurin: lado, costas, poses, retrato na paleta cheia e na da memória, a espada antiga, a estátua) e `?sheet=12` (a tabela da memória, o friso, a porta, a lanterna, a primeira Chama).

Copiar para `eldoria-temporada/serie/` só na entrega, com os hashes em `REFERENCIA-VISUAL.md`. O templo, a cripta e as montanhas da memória são **composição** do capítulo, em `src/world.js`.

## 13. Depois do DEMO.md — "não é o demo de novo"

`DEMO.md` só foi lido depois das seções 0–12 fechadas e do storyboard aprovado pelo usuário ("Aprovar e produzir", 2026-11-10). A leitura mostrou que o demo usa a mesma gramática de memória que este capítulo escolheu:
- eras de profundidade de cor na memória, com 4 cores a meia resolução;
- mosaico para memórias suaves;
- o personagem que existe só em texto, com blips;
- a inclinação para cima de um monumento;
- o clímax de costas no limiar, com a cor **inundando** a partir do herói;
- a banda inteira entrando no compasso em que a cor volta.

São técnicas do estilo (STYLE §5–§8). Para que a assinatura e a trilha não repitam o demo, mudei duas coisas sem alterar o que o usuário aprovou:
1. **A cor fica presa à luz de Aurin e vai embora com ela** (cena 9). No demo, a cor inunda o quadro e restaura o mundo. Aqui, a cor só existe onde está a luz da pessoa (corpo, coluna, linha, Chama). Quando ela some, a memória continua desbotada.
2. **A trilha não traz a banda de volta.** A melodia dela termina numa **nota sustentada** (Dó), que vira a fronteira, atravessa para o presente e fica até o fim, sem resolver. No demo, as camadas caem, a banda volta e o final resolve.

Outras diferenças:
- **Mudança de era:** a memória não é uma lembrança pessoal do herói. É a história do mundo guardada numa espada, com o vermelho do Avesso sobrevivendo junto com o ouro.
- **A inclinação para cima** (estátua, cena 6) não é o movimento memorável. O movimento do capítulo é a **descida** (corte lateral da escada e inclinação para baixo na memória).
- **A estátua e a memória** usam **pixels de 2×** (o que tem mil anos é mais grosso), e o match cut é pela posição da brasa, não por uma cor de objeto.

| Aspecto | Demo | Capítulo 5 | Capítulo 6 | Este capítulo | ≠ demo? | ≠ Caps. 5/6? |
|---|---|---|---|---|---|---|
| Estrutura | Herói sozinho no ponto de salvamento lembra o companheiro em três eras de cor e abre a porta | Quiasmo em torno do Avesso | Escala crescente (estrada → vila → céu) | **Descida como viagem no tempo**: superfície → pedra → memória do mundo → volta, terminando em dúvida | Sim | Sim |
| Abertura | Rolagem longa por colunata, herói pequeno andando | Mapa visto de cima | Caminhada lateral ao meio-dia | **Panorâmica** sobre a vila sem fumaça até o grupo **sentado** nos degraus | Parcial (movimento lateral é gramática; sem caminhada, com a ausência de fumaça como assunto) | Sim |
| Plano-assinatura | Inclinação pela porta; cor inundando a partir do herói de costas | O primeiro passo (corpo metade invertido) | O Arauto surge das nuvens por troca de tabela | **A pessoa que vira a fronteira**: corpo → coluna → linha entre um mundo invertido e o real → primeira Chama; a cor existe só onde está a luz dela | Parcial (de costas e com cor, mas sem inundação; a forma é a linha que separa mundos) | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação ↑ pela porta → limiar | De cima ↓ → travelling → … → inclinação ↑ | Travelling → contra-plongée → … → vista de chefe → geral | Panorâmica ← → inserto → rolagem → → mapa de cima → **corte lateral descendo** → inclinação ↑ curta → mosaico → **inclinação ↓ na meia resolução** → de costas fixo → médio → geral do alto | Sim | Sim |
| Forma da trilha | Camadas caem no colapso, silêncio, banda volta com a cor, final resolve | Espelho (inversão, retrógrado) | Diálogo de dois motivos | **A canção que vira uma nota**: fragmentos → motivo inteiro mono na memória → para no Dó → o Dó sustentado até o fim, sem resolver | Sim | Sim |
| Final | Cartão CONTINUE | Silhueta imóvel diante da faixa escura | Caixa muda de Ignira, ponte refletida | **Os quatro parados ao redor da estátua**, Thessa de costas para o grupo, a brasa como único ouro, vistos do alto da escada | Sim | Sim |

**Resultado:** contra o demo, 4 aspectos diferem e 2 são parciais. Contra os Caps. 5 e 6, os 6 diferem. A comparação visual está em `comparacao.jpg`.

**Técnicas aprendidas no DEMO.md e usadas como técnica, não como composição:**
- mapeamento por luminância com gama 0,8 na paleta desbotada;
- passos de mosaico com troca de paleta no pico;
- luz por degraus de índice;
- fachos em xadrez 50 % com borda de 25 %;
- o som orgânico único (a respiração);
- silêncio com caudas de eco cortadas.

O motor da série já as implementa.

## 14. Riscos

- **A memória ilegível a meia resolução:** a figura de Aurin precisa ficar ≥ 48 px de tela nos momentos-chave; ela fica a 2× (rig de 28 px → 56 px).
- **Paleta desbotada "lama":** mapear por luminância com gama, nunca por ordem (STYLE §9); medir o contraste reduzido a 270 px.
- **A luz parecer explosão ou milagre:** a luz sobe devagar, nasce da espada e do corpo, sem raios do céu e sem clarão; não usar tremor de tela no sacrifício.
- **Ouro fora de lugar:** a estátua, a porta e o friso não usam 38–41; na memória o ouro só aparece na luz de Aurin, na linha, na Chama e na brasa. Medir com `goldcheck` por índice.
- **Readcheck das falas de texto de Aurin:** ≥ 4 s cada, sem fala ao mesmo tempo.
- **"Aurin", "Ignira" e "Vau-do-Ferro" no ASR:** diagnosticar antes de declarar expectativa alternativa.
- **Fim da mix:** silêncio antes da pergunta seguido de pad grave; nada melódico depois da pergunta.
- **Repetição do Cap. 6:** a caixa "…" não volta; o retrato grande não volta; a nova abertura é parada (panorâmica), não caminhada.

## 16. Pontos para a aprovação do storyboard

1. **Estrutura da descida como viagem no tempo** (superfície → pedra → memória → volta) (§1).
2. **O lugar:** o templo da colina do Cap. 1, com friso, passagem sob o altar, cripta e estátua. O Santuário de Aurin continua longe (Cap. 9).
3. **A aparência de Aurin** (§0.7, folha 11): rabo alto, capa longa de pedra clara, peitoral de couro, pele morena-oliva, a espada com o engaste vazio.
4. **Aurin sem voz** (texto e blips, porque só existe como memória). Se quiser uma voz para ela, preciso escolher uma.
5. **A memória como outra era do jogo:** meia resolução, paleta desbotada, só o vermelho e o ouro sobrevivem.
6. **O sacrifício** (§0.8): ela se torna a fronteira; a luz sobe do corpo, sem céu e sem explosão; a cor volta só onde está a luz; a linha se recolhe na primeira Chama; a espada fica e a brasa nasce no engaste.
7. **Ignira:** cala na cena 2 (a brasa esmorece), confirma na 10 e diz "Ela ainda espera."; ela fala de Aurin como "ela".
8. **Thessa:** "Alguns. Agora não." (sem mentira) e o gesto final de cobrir o centro do escudo, como gancho para o Cap. 8.
9. **A dúvida sobre a missão sem decisão**; a pergunta final: "E você, reacenderia uma chama que um dia foi alguém?"
10. Falas provisórias em `ROTEIRO-EDITAVEL.md` (podem ser mudadas antes da voz).

## 15. Ajustes feitos durante a produção

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| Fala nara1 | "Esperem. Tem ar frio saindo do altar." | "Olhem! Vem um vento frio do altar." | O ASR ouvia "Espram"/"tenha"; a segunda versão ("Parem. Está saindo ar frio…") virou "Porém… a frio" já na tomada isolada (voz Thalita). A atual passa (0,94; "Olam" pelo "lh") |
| Falas l02 e iros2 | "…Iros encontrou registros…" / "…Ali, a Chama acesa." | "…Iros achou registros…" / "…Ali, a Chama." | Caber antes da fala seguinte |
| Âncoras | l01 0,5 · iros1 4,9 · thessa1 7,0 · l02 17,4 · iros2 22,1 · iros3 24,8 · thessa2 43,0 · l07 70,3 · ignira1 92,4 · kael7 95,7 · nara3 101,0 · ignira2 103,9 | 0,2 · 4,4 · 7,1 · 17,2 · 21,45 · 25,1 · 42,9 · 70,6 · 92,3 · 95,5 · 101,2 · 104,0 | Durações reais das tomadas; caixa ≥ fala + 0,3 s e ≥ 1,8 s |
| Falas de texto de Aurin | aurin1 66,0–70,0 a 24 car/s; aurin2 75,2–79,4 a 20 car/s | aurin1 66,35–70,5 a 30 car/s; aurin2 75,2–79,8 a 26 car/s | Não cruzar a legenda de l06; readcheck (3,03 s de leitura depois de digitada) |
| Cena 9 (assinatura) | cor cheia num círculo que crescia até cobrir o quadro | cor presa à luz: corpo → coluna → linha → Chama, e some | Diferença em relação ao demo (§13) |
| Trilha | banda inteira com eco no sacrifício | o motivo para no Dó e o Dó se sustenta até o fim | Diferença em relação ao demo (§13) |
| Cena 4 | "leve aproximação" | quadro fixo | Em pixel art não há aproximação sem ampliar os pixels |
| Cena 1 | vila e degraus atrás da caixa de diálogo; panorâmica até 8,2 s | cenário subido 30 px; panorâmica até 5,6 s | Vistos no storyboard: a vila sumia atrás da caixa e os quatro só apareciam depois do título |
| Cena 3 | coluna de primeiro plano parava sobre o painel arrancado e sobre Kael | colunas reposicionadas | Visto no storyboard |
| Cena 10 | mesmo enquadramento da cripta da cena 11 | câmera mais baixa (o piso domina) | Evitar fundo repetido sem mudança de escala |
| Mix | chimbal e poeira sob a fala de Nara; ambiência ausente em kael3 e l08 | sem chimbal sob nara1; poeira −8 dB; leito do interior na cena 4; vento abafado até 84,6 s | Mascaramento e buracos de ambiência medidos em `validation/analise-audio.json` |
