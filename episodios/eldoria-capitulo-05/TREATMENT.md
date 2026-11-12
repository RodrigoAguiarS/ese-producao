# TREATMENT — A Última Chama de Eldoria · Capítulo 5: O Primeiro Passo no Avesso

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão: `AGENTS.md`, `CLAUDE.md` e `PRODUCAO.md` do produtor, `config/canal.json`, `config/ambiente.local.json`, `AGENTS.md` do Lemo, `DIRECTOR.md`, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md`, `styles/pixel-rpg/STYLE.md` **inteiro**; da série, `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md` (Caps. 1–4, inclusive a correção da v2 do Cap. 1) e `REFERENCIA-VISUAL.md`; do Capítulo 4, `TREATMENT.md`, `ROTEIRO-EDITAVEL.md`, `FACTS.md`, `episode.json`, `lines.json` e o código autoral (`src/film.js`, `src/world.js`, `tools/*.py`, `src/serie/*.js`), estudado como infraestrutura da série; do Cap. 1, `lines.json` (voz de Ignira).

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 5 de 10, slug `eldoria-capitulo-05`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo dos Capítulos 1–4. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série em `src/serie/`, cópia conferida por hash: os onze módulos idênticos aos registrados em `REFERENCIA-VISUAL.md`). |
| Duração / cenas | **110 s** com a vinheta, **11 cenas** (uma por item da progressão do brief). Vinheta oficial nos últimos 3 s da cena 11 (`t0 = 107`, `plan.mjs --total 110`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): validador oficial da vinheta e `config/canal.json`, como nos Capítulos 1–4. Sprites a 8–12 fps, brilhos a 15 fps; câmera e parallax em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | Mantidas da série (CONTINUIDADE): narrador `pt-BR-AntonioNeural`; Kael `en-US-BrianMultilingualNeural`; Iros `it-IT-GiuseppeMultilingualNeural` +12 %; Nara `pt-BR-ThalitaMultilingualNeural`; Thessa `pt-BR-FranciscaNeural` −6 % −4 Hz; **Ignira** `pt-BR-FranciscaNeural` −15 % −8 Hz (voz do Cap. 1). Ignira fala neste capítulo (três frases curtas; ver §0.3). |
| Falas editáveis | `ROTEIRO-EDITAVEL.md` reúne **todas** as falas por cena, com ORIGINAL, NOVO e PRONÚNCIA. A animação lê a timeline e não depende do texto: trocar uma fala exige só nova voz, timeline, render e revisões, sem redesenhar cenas. |
| Storyboard | **Solicitado** ("não pular o storyboard"): 9 planos renderizados com o código real, em folha única, mais a folha de modelo do Avesso; **parar e aguardar aprovação** antes da voz e da produção. |
| Thumbnail | **Não gerar** (o usuário insere `thumbnail.png`). `poster.jpg` continua entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Pesquisa científica | Exceção do usuário válida para toda a série (Capítulo 1): nenhuma afirmação científica; fendas, Avesso, Rasgados e magias são ficção do mundo de Eldoria (`FACTS.md`). |

### Conflitos e lacunas entre o brief e o cânone (o cânone registrado prevalece)

1. **Tempo.** O Cap. 4 terminou à noite, diante da Muralha. O brief pede fenda que "permanece aberta enquanto a luz avermelhada do entardecer ilumina as ruínas": o capítulo ocorre no **dia seguinte, da tarde ao anoitecer**. Na cena 1 a planície ao pé de Pedrarrubra é vista de cima, à luz comum da tarde.
2. **A escuridão do sul (Cap. 4).** O brief não a cita. Para não deixar o gancho solto, ela **continua no horizonte** (uma faixa baixa que apaga as estrelas, vista de longe na cena 1 e à noite na cena 11), sem ser explicada nem tocada: **ninguém vai ao ponto sem nome neste capítulo**. A fenda é uma anomalia de uma ruína **próxima da fortaleza**, não o ponto.
3. **Ignira fala.** Nos Caps. 2–4 ela não falou; no Cap. 1 disse duas frases. Aqui diz três, curtas e verdadeiras (bíblia §2.4: fala pouco, nunca mente): "Há um mundo do outro lado." (cena 4), "Este é o Avesso." (cena 6) e "Fiquem na minha luz." (cena 8). Nada sobre o passado dela, sobre Aurin (Cap. 7) ou sobre quem apagou as outras Chamas. Ponto para aprovação.
4. **O nome "Avesso" nas falas.** A bíblia já o usa (§1, §3); a narração do canal diz "espectros" para as criaturas (v2 do Cap. 1) e o **texto do jogo** diz "Rasgados". Mantido: "Avesso" é dito por Ignira e Iros; mensagens de batalha dizem "RASGADOS".
5. **A fenda incomum.** Todas as fendas vistas até aqui (Caps. 1, 3, 4) são rasgos que tremem, de interior plum/violeta. Esta é **estável**: não treme, não solta fiapos e tem **uma paisagem dentro** (um recorte do outro mundo, visto como por uma janela). Por isso é "incomum" e por isso Iros desconfia. Continua obedecendo a regra §2.2: aberta sob a luz vermelha, fecha quando ela acaba (relógio do poente, usado nas cenas 2–5 e 9–10).
6. **Iros e a magia azul no Avesso.** Regra do Cap. 3: a luz azul só prende quando há estrelas. O céu do Avesso não tem estrelas: a runa de Iros **não funciona** ("SEM ESTRELAS!"), o que o obriga a "observar as alterações do ambiente" (astrolábio girando ao contrário, falta de vento, a luz de casa enfraquecendo pela fenda) — exatamente o papel que o brief lhe dá. Sem poder novo.
7. **Nara e os caminhos seguros.** Usa a magia já mostrada (Cap. 4): a flecha de seiva cravada faz brotar um **cipó verde luminoso**. No vidro negro ele marca, ao crescer, **as placas que aguentam o peso** (as outras estão trincadas): é guia, não arma. Terreno, não regra mágica nova.
8. **Thessa e a formação.** Branco-prata **repele sem fazer mal** (Cap. 4): parede de luz que empurra e segura a linha; ela fecha a fila na travessia e na volta. Ela não revela nada sobre a família (Cap. 8); o reflexo dela no vidro é só um reflexo (nenhum anel de sol).
9. **Kael e Ignira "protegem".** Ignira cravada no vidro abre uma **cúpula de luz dourada** que os Rasgados não atravessam e que **desfaz** os que a tocam (regra §2.3; só o ouro desfaz). A Chama não é arma contra os mundos: a cúpula só protege o grupo; não fere o vidro nem o Avesso (o ouro corre pelas trincas sem quebrá-las).
10. **Os Rasgados no Avesso.** Mesma criatura (`rasgado()`, 14/24/40 px); aqui eles **se levantam do vidro**, como reflexos que se soltam. É imagem, não explicação de origem (sem tese nova sobre de onde vêm).
11. **A silhueta do gancho.** Figura alta, distante, de contorno **imóvel** (as bordas dos Rasgados tremem, a dela não), sem coroa, sem rosto, sem olhos: **não identificada** (o Arauto Rubro só se mostra no Cap. 6).
12. **"Sob luz branca, as fendas se fecham gradualmente."** Aqui a fenda fecha quando a luz **vermelha** do poente se apaga, **e** a luz do dia que sobra a esvazia (sem vermelho nada a sustenta). Mostrado como o fim da faixa vermelha que sobe pelas pedras; sem fórmula nem número.
13. **Não revelar:** Aurin (Cap. 7); a mentira da família de Thessa (Cap. 8); o Arauto Rubro (Cap. 6). Iros conclui que **a Chama mantinha as camadas separadas** (bíblia §2.1, regra do brief) e que a separação enfraquece; **não** diz que a Chama é uma pessoa.
14. **Cores protegidas.** O ouro (38–41) fica só em Ignira e na luz dela. Inversão de paleta (travessia), tabela do Avesso e tabelas de noite/eclipse **isentam** os quatro índices. A cúpula dourada usa esses índices porque é a luz da Chama.

### Tempo do mundo

Dia seguinte ao Cap. 4: **tarde → poente vermelho → noite** (o poente é o relógio do capítulo; o Avesso não tem hora). A volta termina no anoitecer azul, com estrelas, enquanto no Avesso nunca houve estrelas.

## 1. Três estruturas candidatas

**A. A travessia como relógio do poente.** Do começo ao fim a luz vermelha sobe uma ruína e vai embora; tudo é contagem regressiva (fenda aberta → fenda fechando). Tensão constante e legível, mas repete a forma de "relógio" do Cap. 3 e deixa o Avesso como "cenário de fuga": a revelação perde peso.

**B. A masmorra com mapa.** O Avesso como andar de masmorra: minimapa, salas, um "chefe" de Rasgados, saída. Fala a língua do gênero, mas puxa o capítulo para a ação, o contrário da exploração e da inquietação que o brief descreve ("atmosfera opressiva e silenciosa"), e empurra a revelação do mundo para um segundo plano.

**C. O espelho (estrutura em quiasmo, com o Avesso no centro).** O capítulo é **simétrico em torno da cena 6** (a revelação): a segunda metade refaz, **ao contrário**, o gesto de cada cena da primeira — marcas no chão (1 ↔ 11), a fenda achada/perdida com a câmera indo para a direita/esquerda (2 ↔ 10), a sobreposição revelada/enfraquecendo (3 ↔ 9), a luz de Ignira para ver/para proteger (4 ↔ 8), o primeiro passo/a caminhada (5 ↔ 7). A música é o mesmo motivo **em inversão melódica** do lado de lá; o som chega abafado; os reflexos no vidro atrasam; a paleta inverte e volta. É a forma que o próprio "avesso" pede e deixa o relógio do poente como camada de tensão (usado nas cenas 2–5 e 9–10), sem dominar.

**Escolha: C**, com o relógio do poente de A só como camada de tensão. Abertura, final e forma da trilha saem do tema: abre com a **planície vista de cima** (visão de mapa, a gramática do overworld, nunca usada nos capítulos anteriores), termina com a **silhueta imóvel** diante da escuridão do sul; a trilha é uma **música em espelho** — o motivo para frente até a travessia, em **inversão** no Avesso, em **retrógrado** na volta, e de novo para frente, parando na dominante.

## 2. Logline e arco

**Logline:** quando uma fenda que não treme permanece aberta ao poente, os quatro atravessam para o Avesso — o mesmo mundo, do lado de dentro — e, ao voltarem por um fio de luz vermelha, descobrem que as duas camadas ocupam os mesmos lugares e que a parede entre elas está ficando fina.

- **Situação:** o dia depois da Muralha; os quatro seguem as cicatrizes das fendas e encontram uma que não fechou.
- **Virada 1:** Iros lê que a fenda não vai longe: vai a outra camada **deste mesmo lugar**; a luz de Ignira mostra o outro lado e eles entram.
- **Centro:** o Avesso, revelado de baixo para cima; reflexos que atrasam, a Muralha torcida, o silêncio.
- **Virada 2:** os espectros se levantam do vidro; sem estrelas e com a luz de casa acabando, a fenda começa a fechar.
- **Final:** fuga pelo vidro, volta no último fio vermelho; Iros entende a sobreposição e o enfraquecimento; uma silhueta imóvel observa o lugar onde a fenda se fechou.

## 3. Referências de direção (próprias do tema)

1. **Orphée (Jean Cocteau, 1950): o espelho como limiar e a Zona como as ruínas da mesma cidade.** *Aprender:* a travessia tratada como rito físico (o corpo atravessa uma superfície e algo no mundo muda de natureza); a "outra camada" que é o **mesmo lugar** em ruína, onde a geografia continua legível; reflexos que não obedecem. *Não tomar:* personagens, mortes, espelhos líquidos, cenas, música, nada do filme.
2. **A gramática dos RPGs de meados dos anos 90 com "mundo duplo"** (um mundo claro e outro sombrio com a **mesma geografia**, mudando por paleta, relevo e música). *Aprender:* a correspondência de mapas como prazer de exploração; trocar de mundo por tabela de cores e por uma transição de tela dedicada. *Não tomar:* nenhum nome, mapa, personagem, interface, fonte, melodia ou efeito de jogo existente.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Troca de paleta por tabela, "collapse / flood"** (§3, §5, §8) | 5, 10 | Cena 5: cada herói que passa o plano da fenda tem o corpo **invertido em luminância por tabela de índices** (metade normal, metade invertida, com o ouro de Ignira intacto); depois a tela troca a paleta em 4 degraus, segura em silêncio e entra no Avesso. Cena 10: o inverso — a cor volta como **onda de dither** da direita para a esquerda ("full colour floods back through a dither wave"). |
| **Mosaico por zoom** (§5, §6, §8) | 3, 5 | Cena 3: mosaico do astrolábio para a janela de leitura. Cena 5: mosaico de saída da travessia até o **inserto** da bota de Kael tocando o vidro. |
| **Redemoinho de encontro** (§5, §8) | 7 → 8 | Torção polar + mosaico + dissolução Bayer para branco na entrada da batalha. |
| **UI do jogo como narração** (§4, §8) | 1, 3, 8, 11 | Cena 1: janela de localização (PLANÍCIE DE PEDRARRUBRA · TARDE). Cena 3: janela de **leitura** do astrolábio (dois conjuntos de anéis, um azul e um vermelho, que coincidem). Cena 8: janela de grupo com HP/MP, menus e mensagens ("RASGADOS SURGIRAM!", "SEM ESTRELAS!"…). Cena 11: janela **SEPARAÇÃO**, uma barra de blocos sem números que pisca quase vazia. |
| **Overworld visto de cima** (§6, camera grammar) | 1 | Panorâmica de mapa com figuras pequenas de frente e cicatrizes no chão, câmera descendo em pixels inteiros. |
| **Visão de costas no limiar** (§6) | 4 | Os quatro de costas diante da fenda; o cone dourado de Ignira entra e acende o outro lado; avanço lento por parallax. |
| **Inclinação em pixels inteiros em algo alto** (§6) | 6 | Do vidro até o céu do Avesso (~1,8 telas), o espanto da escala. |
| **Quadro seguro enquanto a paleta muda** (§6, "hold") | 5, 9 | Cena 5: a câmera segura enquanto a paleta inverte em degraus. Cena 9: a janela da fenda muda de laranja para violeta para azul (o anoitecer lá fora) sem mover o quadro. |
| **Luz por índice** (§2) e **cor protegida** (§3) | 4, 8, 9, 10, 11 | O ouro (38–41) só em Ignira e na luz dela: o cone da cena 4, a cúpula da cena 8, o único ponto quente no Avesso; no fim, a brasa nas costas de Kael contra a silhueta imóvel. Reflexo no vidro por **degraus de índice** (DARK/LIGHT), nunca por alfa. |
| **Caixa de diálogo como legenda, digitada** (§4) | todas | Narração sem retrato; cada personagem com retrato 32×32 e blips próprios; Thessa com moldura de pedra; **Ignira** com retrato de brasa (moldura dourada, `SKIN.gold`) e blip próprio. |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (compasso 2 s, meio compasso 1 s); cortes em meio compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~186 e 236; abaixo dela o mundo continua sem informação essencial. Janelas da batalha entre y_fb 140 e 184. Nada importante à direita acima de y 150 fora das janelas (coluna de ícones do Shorts).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–10 | **As cicatrizes** | A câmera abre **de cima** sobre uma cicatriz de fenda ainda quente (anel queimado, rachaduras com brasa que pisca) e **desce** pela planície ao pé de Pedrarrubra: pegadas de garras, pedras partidas, mais duas cicatrizes. Os quatro entram em quadro, pequenos e de frente, e vão de uma marca à outra (Nara se ajoelha, Iros mede, Thessa aponta a ruína). Janela de localização no alto. No horizonte sul, uma faixa baixa e escura. | Overworld de cima, panorâmica para baixo em pixels inteiros | Gancho: o mapa, o rastro, o grupo investigando; eixo vertical que o Cap. 4 não usou; consequências do ataque à Muralha | Vento baixo, passos no cascalho, brasa estalando; o baixo (dó♯) sozinho; motivo em pulso 25 % a partir do segundo 5 |
| 2 | 10–20 | **A fenda incomum** | Ao nível do chão, a câmera **acompanha os quatro para a direita** por ruínas de pedra vermelha (colunas, um arco quebrado, blocos caídos); a luz do poente vem em **faixas** pelos vãos. Revela-se, entre duas colunas, a **fenda estável** com uma paisagem escura dentro. Título "O PRIMEIRO PASSO NO AVESSO · CAPÍTULO 5" por dissolução Bayer (≥ 4 s). | Travelling lateral em 3 camadas, para ao revelar | A descoberta; a fenda que não treme | Vento alto, areia, passos; luz que "zumbe"; o motivo aberto com eco; um tom grave ao revelar a fenda |
| 3 | 20–29 | **Duas camadas** | Iros ergue o astrolábio diante da fenda. Janela de **leitura**: dois conjuntos de anéis (azul = EM ELDORIA, vermelho = NO AVESSO) giram e **coincidem** ("COINCIDEM"). Uma **linha de dither ondulante varre a ruína** da esquerda para a direita e, depois dela, a **mesma ruína** aparece em cores do Avesso, com a mesma geometria. Nara cruza os braços ("Outra camada?"). | Plano médio fixo; a varredura é o movimento | A sobreposição vista, não só dita (correspondência geográfica) | Travas do astrolábio, zumbido de dois tons que se alinham; o motivo para frente, em dois dobras |
| 4 | 29–37 | **A luz de Ignira** | **De costas**, os quatro diante da fenda; Kael avança e ergue Ignira desperta: um **cone dourado** entra na fenda e acende o outro lado (vidro negro que brilha, árvores mortas que aparecem, o reflexo do cone). O poente fica mais vermelho. Ignira: "Há um mundo do outro lado." Avanço lento por parallax. | Plano médio de costas no limiar, avanço lento | Resolução e o desconhecido (gramática do STYLE); a luz que mostra | Zumbido da Chama, faíscas, o vermelho que sobe; o baixo cresce; **o motivo na dominante, suspenso** |
| 5 | 37–45 | **A travessia** | Perfil diante da fenda: Kael entra primeiro, Nara, Iros e Thessa **fecha a fila** (olha para trás uma vez). O corpo que cruza o plano fica **metade normal, metade invertido**; a fenda lampeja; a tela troca de paleta por degraus, **segura em silêncio absoluto** (~0,7 s) e cai em mosaico para o **inserto** da bota de Kael tocando o vidro: um anel de ondulação se abre sob ela. | Fixo no plano da fenda; hold; mosaico → inserto grande | A passagem tem de ser um acontecimento (não um corte): o corpo atravessa uma superfície e o mundo muda de natureza | Zumbido que sobe; **silêncio real** com o som chegando abafado depois; o primeiro estalo de vidro; o motivo **em inversão** começa |
| 6 | 45–55 | **O Avesso** | Do inserto, a câmera **sobe**: os quatro pequenos, de costas, sobre o vidro com seus **reflexos** (que atrasam); árvores mortas altas; uma **Muralha torcida** pendendo do céu como gelo de vidro; o céu de sangue escuro com nuvens que giram devagar ao contrário e estilhaços que flutuam. Ignira: "Este é o Avesso." | Inclinação para cima em pixels inteiros (~1,8 tela), fixa no topo | A revelação cinematográfica (espanto e escala) | Silêncio com ar abafado; drones graves; o motivo em inversão com a banda abafada |
| 7 | 55–65 | **Exploração** | Rolagem lateral para a direita em 4 camadas: floresta morta, **reflexos de construções conhecidas**, vidro com trincas; reflexos atrasados e **sombras de borda instável**; o astrolábio de Iros gira ao contrário; Nara olha o chão; Thessa para ao ver a Muralha torcida. Redemoinho de encontro no fim. | Travelling lateral com parallax, reflexo no vidro | Exploração e correspondência com o mundo conhecido; inquietação | Passos de vidro abafados, sem vento; o drone; falas abafadas |
| 8 | 65–78 | **Os espectros** | Batalha em vista lateral: grupo à direita; os **Rasgados se levantam do vidro** como reflexos que se soltam (14/24/40 px). Thessa: parede de prata ("REPELIDOS!"). Nara: flecha de seiva, o cipó verde marca as placas firmes ("CAMINHO SEGURO!"). Iros: levanta a mão, a luz azul falha ("SEM ESTRELAS!"). Kael crava Ignira: **cúpula dourada** que desfaz quem a toca ("DESFEITOS!"). | Batalha fixa (lateral), tremores | Os quatro sistemas, adaptados ao Avesso | Rosnados abafados; sino metálico da prata, estalo vegetal da seiva, falha elétrica azul, zumbido dourado e dissolução; a banda (inversão) toda |
| 9 | 78–86 | **A fenda se fecha** | **De costas e em profundidade**: os quatro pequenos em primeiro plano; no horizonte do vidro, a fenda como uma **fresta vertical de cor** (o poente de casa), que **afina e pisca**; a cor muda de laranja para violeta para azul (anoitece lá). Iros lê o astrolábio (a agulha vermelha morre). Todos correm para a fresta. | Fixo em profundidade, hold com a cor mudando | Prazo claro; a única cor quente do Avesso é a saída | Zumbido que afina; drone; o motivo em inversão acelera |
| 10 | 86–97 | **A fuga** | Rolagem lateral **para a esquerda** (o caminho de volta), acelerando: fila de heróis correndo, reflexos que disparam, espectros esticados no vidro atrás, trincas se abrindo; Thessa fecha a fila e ergue a parede de prata; a fresta se aproxima; os quatro cruzam; Thessa por último. A fenda **estala e some** (**silêncio real**); a cor volta como **onda de dither** e a poeira baixa em Eldoria ao anoitecer. | Travelling lateral para a esquerda, acelerando | A fuga como sequência de cinema; espelho de 2 | Passos, rosnados que sobem, vidro rachando; estalo seco; **silêncio real**; grilos e vento voltam (L-cut); o motivo **retrógrado** → para frente |
| 11 | 97–110 | **A parede fina** | Anoitecer azul com as primeiras estrelas. Os quatro, exaustos, nas ruínas. Iros ajoelhado com o astrolábio; janela **SEPARAÇÃO** (barra quase vazia, vermelha, piscando). Iros passa a mão no ar onde era a fenda: o ar ondula em dither e **árvores do Avesso aparecem fracas sobre as colinas**. A câmera recua e desce: ao longe, numa crista, diante da faixa escura do sul, uma **silhueta imóvel** olha para eles. Pergunta; vinheta. | Fixo → recuo/descida lenta → geral noturno | Iros entende a sobreposição e o enfraquecimento (bíblia §2.1); gancho do Cap. 6 sem identificar | Grilos, vento; pulso grave da faixa escura; o motivo para frente **termina na dominante sem resolver**; pad grave sob a pergunta e a vinheta |

**Plano-assinatura:** cena 5 — Kael atravessa o plano da fenda com o corpo **metade em cores de Eldoria, metade em cores invertidas**, Ignira em ouro intacto, e a bota toca o vidro negro abrindo o anel de ondulação.

**Movimentos de câmera:** panorâmica descendente de cima (1), travelling lateral à direita (2), fixo com varredura de camada (3), de costas com avanço lento (4), fixo/hold + mosaico + inserto (5), inclinação ascendente (6), travelling lateral com parallax (7) + redemoinho, batalha fixa lateral (8), fixo em profundidade, hold (9), travelling lateral à esquerda acelerando (10), fixo → recuo descendente (11). Nenhuma direção repetida em duas cenas seguidas.

## 6. Falas e beat sheet (rascunho; ajustar às tomadas reais)

Âncoras de início em `tools/plano.py` (fonte única); texto em `lines.json`. N = narrador.

| Cena | Âncora | Quem | Fala |
|---|---|---|---|
| 1 | 0,6 | N | "No dia seguinte, os quatro seguiram os rastros das fendas." |
| 1 | 5,0 | Nara | "Estas fendas já fecharam." |
| 1 | 7,3 | Thessa | "A ruína fica logo adiante." |
| 2 | 10,5 | N | "Entre as ruínas, uma fenda continuava aberta." · título 14,0–18,4 |
| 3 | 20,4 | Iros | "Esta fenda é diferente." |
| 3 | 22,5 | Iros | "Ela leva a outra camada do mundo, aqui mesmo." |
| 3 | 26,3 | Nara | "Outra camada?" |
| 4 | 29,3 | N | "O poente descia, mas a luz de Ignira mostrou o outro lado." |
| 4 | 33,5 | Ignira | "Há um mundo do outro lado." |
| 5 | 37,2 | Kael | "Vamos descobrir o que está acontecendo." |
| 5 | 40,3 | Thessa | "Eu fico por último." |
| 6 | 46,0 | N | "Do outro lado, o mundo era o mesmo… e completamente outro." |
| 6 | 51,0 | Ignira | "Este é o Avesso." |
| 7 | 55,6 | Iros | "Não há vento. Nem estrelas." |
| 7 | 58,8 | Nara | "Sem folhas. Sem sons." |
| 7 | 61,4 | Thessa | "Aquela é a minha muralha… torcida." |
| 8 | 65,5 | N | "Então, os espectros se levantaram do chão." |
| 8 | 68,7 | Thessa | "Formação! Atrás de mim!" |
| 8 | 71,0 | Nara | "Pisem onde a seiva brilhar!" |
| 8 | 73,4 | Ignira | "Fiquem na minha luz." |
| 9 | 78,2 | Iros | "Lá fora, a luz vermelha está acabando!" |
| 9 | 81,0 | Thessa | "Todos de volta! Agora!" |
| 9 | 83,3 | Kael | "Rápido! Até a fenda!" |
| 10 | 93,3 | N | "E, de repente, estavam de volta a Eldoria." |
| 11 | 97,2 | Iros | "O Avesso ocupa o mesmo lugar que Eldoria." |
| 11 | 100,2 | Iros | "E a parede entre eles está fina." |
| 11 | 102,7 | N | pergunta: "E você, entraria no avesso do seu próprio mundo?" |

Não há fato do mundo real no roteiro (exceção da série). Narração usa "espectros" (v2 do Cap. 1); o texto do jogo diz "Rasgados". Sem convite falado na vinheta (precedente do canal); o botão INSCREVA-SE permanece. Termos críticos para o ASR (tomadas isoladas e fala a fala na mix, todas conferidas): "Ignira", "Avesso", "Eldoria", "fenda", "camada", "seiva", "muralha", "espectros", "parede". Armadilhas já registradas (memória da série): "um" antes de L crítico; "Apaguem/Conheço/guardiã das"; "Ignira" ouvida como "guineira" no arquivo inteiro (registrar se repetir).

## 7. Mapa de cues e partitura

120 bpm, **dó♯ dórico** (o motivo da série transposto: Dó♯–Mi–Fá♯–Sol♯ · Si–Sol♯, dominante = Sol♯), variação regional "espelho". Eco estilo 16-bit (taps ~210/350 ms, realimentação 0,35, passa-baixa no laço). Forma: **música em espelho** — motivo para frente (cenas 1–5, camadas por cena), **em inversão melódica** do lado de lá (cenas 6–9: os mesmos intervalos espelhados em torno da tônica, sem baixo, passa-baixa ~1,6 kHz, cauda invertida), **em retrógrado** na volta (cena 10, notas em ordem inversa que desembocam na tônica), de novo para frente na cena 11 e **terminando na dominante sem resolver**. Vozes da série: Kael (pulso 50 %/25 %), Iros (arpejo de triângulo), Nara (staccato de pulso 12,5 %), Thessa (trompa de pulso 50 % grave), e a de **Ignira** (voz de tom puro de pulso 25 % com a nota longa do motivo, sempre dourada: só soa junto da luz dela).

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–5 | 1 | Vento; o baixo em dó♯ sozinho; no compasso 3 entra o motivo em pulso 25 % (Kael) |
| 6–10 | 2 | Motivo aberto, com eco; um acorde suspenso ao revelar a fenda |
| 11–14 | 3 | Dois conjuntos de camadas que se alinham: arpejo de Iros e staccato de Nara em oitavas que **coincidem** na palavra COINCIDEM |
| 15–18 | 4 | Baixo cresce; nota longa de Ignira; **motivo suspenso na dominante** (Sol♯) enquanto o cone entra |
| 19–22 | 5 | Zumbido ascendente; **silêncio real** (~0,7 s) na troca de paleta; o primeiro estalo de vidro abafado; entra o motivo em inversão |
| 23–27 | 6 | Só inversão e drone, abafados; sem baixo; nuvens ao contrário (arpejo invertido) |
| 28–32 | 7 | Caminhada: pulso lento e vidro; entra a voz de Thessa quando ela vê a Muralha torcida; sobe até o redemoinho |
| 33–39 | 8 | Batalha em inversão a cinco vozes com a de Ignira na cúpula; corte seco quando a cúpula se completa |
| 40–43 | 9 | Inversão acelerando; zumbido que afina com a fenda |
| 44–48 | 10 | Corrida; retrógrado; **silêncio real** no estalo da fenda (~92,0–92,8 s), depois grilos |
| 49–55 | 11 | Motivo para frente, devagar; pad grave; termina **na dominante (Sol♯) sem resolver**; nada melódico na faixa da voz depois da pergunta |

Silêncios reais: (a) cena 5, na troca de paleta (~41,9–42,6 s), zero digital em todos os stems; (b) cena 10, no estalo da fenda (~92,0–92,8 s), zero digital; o primeiro som depois é o grilo. Som como transição: J-cut do zumbido abafado do Avesso no fim da cena 4 (sobre o corte para a travessia); L-cut do zumbido da fenda sobre o corte da cena 9 para a 10; J-cut do primeiro grilo no fim do silêncio (cena 10).

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Vento baixo | Passos no cascalho, brasa estalando, joelho no chão, astrolábio | Baixo + motivo em pulso |
| 2 | Vento alto com areia | Passos, pedra, luz que zumbe, título | Motivo aberto com eco |
| 3 | Vento baixo | Travas do astrolábio, varredura de dither, anéis | Duas camadas que coincidem |
| 4 | Vento que cai | Ignira desperta, faíscas, o cone entrando, couro | Baixo cresce; dominante suspensa |
| 5 | Zumbido ascendente → silêncio → ar abafado | Passos, a fenda lampejando, mosaico, **vidro tocado** | Inversão entra |
| 6 | Ar abafado, sem vento | Vidro estalando de longe, reflexos | Drone + inversão |
| 7 | Silêncio com zumbido | Passos de vidro abafados, trinca, astrolábio ao contrário | Pulso lento |
| 8 | — | Rosnados abafados, sino da prata, flecha e cipó, falha azul, Ignira cravada, cúpula, dissolução | Batalha em inversão |
| 9 | Zumbido que afina | Respiração, cursor, passos de corrida | Inversão acelera |
| 10 | Corrida | Passos, vidro rachando, rosnados, parede de prata, estalo da fenda; silêncio | Retrógrado → silêncio |
| 11 | Grilos, vento noturno | Joelho, mão no ar (ondulação), pulso grave da faixa escura | Para frente; dominante; pad |

Mix (canal/QUALITY): música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB, ambiência 20–24 dB; ducking ataque ~150 ms / liberação ~400 ms; vinheta com `music_envelope` e `add_outro_sounds` oficiais (assinatura a −11,5 dB, memória da série). No Avesso as vozes ganham passa-baixa leve e curta reverberação (abafado, **legível**: as caixas de diálogo legendam tudo). Fim planejado contra o problema de LRA/ASR (memória `master-lra-asr`): pad grave nos últimos ~6 s e nada melódico na faixa 300–600 Hz depois da pergunta.

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4), fonte própria da série (capital 7 px = 42 px na tela), digitando a ~39 car/s (narração) e na velocidade de cada personagem. ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s).
- Narração sem retrato. Kael, Nara, Iros e Thessa com retrato 32×32 (Thessa em moldura de pedra); **Ignira** com retrato de brasa (moldura dourada).
- Mensagens de batalha e sistema na janela fina do alto (y_fb ≥ 44), ~2,6–2,9 s cada (memória da série). Menus de batalha como gesto de interface. A janela de leitura (cena 3), a de localização (cena 1) e a SEPARAÇÃO (cena 11) são texto/gráfico lidos: ≥ 3 s, sem fala ao mesmo tempo que exija a mesma leitura.
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela.
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, entraria no avesso do seu próprio mundo?"** (49 caracteres; liga-se ao título e ao fim). Vinheta: `plan.mjs --total 110` → `t0 = 107`. A pergunta é a última fala, ≥ 4,0 s de leitura antes da vinheta; com 3 linhas ela desce até y_fb ≈ 173 (memória da série): no quadro final, entre y 99 e 173 só céu e colinas; a silhueta fica à direita-baixo, abaixo de y 180 e longe do centro; a faixa escura do sul na base.

## 11. Continuidade criada neste capítulo

Registrar em `../eldoria-temporada/CONTINUIDADE.md`: dia seguinte ao Cap. 4, tarde; planície ao pé de Pedrarrubra com cicatrizes de fenda; ruínas próximas da fortaleza; **fenda estável com paisagem dentro**; fendas se mantêm abertas enquanto houver luz vermelha; os quatro atravessam; **o Avesso** (céu de sangue escuro sem estrelas, chão de vidro negro com reflexos que atrasam, árvores mortas, construções conhecidas como reflexos torcidos — a Muralha pendendo —, sons abafados, sem vento, sombras de borda instável); mesma geografia que Eldoria; a runa de Iros não funciona sem estrelas; seiva de Nara marca placas firmes; prata de Thessa repele e fecha a fila; Ignira cravada abre cúpula dourada que protege e desfaz; Ignira falou três frases; os Rasgados se levantam do vidro; os quatro voltam no último fio vermelho; Iros conclui que as camadas ocupam os mesmos lugares e que a separação (a Chama) enfraquece; a silhueta imóvel e não identificada diante da escuridão do sul. Aurin, família de Thessa e Arauto **não** aparecem.

## 12. Referências novas da série

Sem alterar os onze módulos existentes de `serie/`, acrescentar `serie/avesso.js`: tabelas `LUT.avesso` e `INV` (inversão de luminância por índice, com o ouro isento), vidro negro com reflexo por degraus de índice (e atraso dos sprites), árvore morta, Muralha torcida, céu do Avesso, estilhaços, Rasgado que se levanta do vidro, `portal()` (janela da fenda estável para outro buffer), `invertPlane()`, anel de ondulação, cúpula dourada, a silhueta imóvel, figuras pequenas de frente/costas dos quatro (`tinyFront()`), janela SEPARAÇÃO, janela de leitura do astrolábio, bota em close; e `serie/sheet5.js` com a folha `?sheet=7`. Copiar para `eldoria-temporada/serie/` só na entrega, com hashes em `REFERENCIA-VISUAL.md`.

## 13. Depois do DEMO.md — "não é o demo de novo"

`DEMO.md` lido só depois das seções 0–12 fechadas (e depois do storyboard aprovado). Coincidências avaliadas:

- O demo é uma **memória em três eras de profundidade de cor** (16 → 8 → 4 cores → presente desbotado), com a cor protegida como fio (lenço) e a **perda como colapso de paleta segurando o quadro**. A cena 5 usa tabela de paleta (inversão em degraus, "hold" em silêncio) mas **uma vez**, como cruzamento entre **dois mundos de mesma geografia** (não entre eras), e a volta (cena 10) é uma **onda de dither** em sentido oposto; o ouro é isento por ser a Chama, não um objeto de memória.
- O "único movimento memorável" do demo é a **inclinação de três telas para cima** pela porta até a rosácea e de volta. A cena 6 também inclina para cima (gramática do STYLE §6), mas **uma vez só, do vidro ao céu**, sem volta, e não é o plano-assinatura (que é o primeiro passo na cena 5).
- A batalha do demo é lateral (inimigo à esquerda, grupo à direita) com menus; a cena 8 também é lateral (gramática), mas os inimigos **se levantam do chão refletido**, há cúpula dourada e o "SEM ESTRELAS!" é derrota de um poder, e a cena 9 (de costas, em profundidade) e a 10 (corrida para a esquerda) não existem no demo.
- O clímax do demo é o herói **de costas no limiar** com a cor inundando. A cena 4 também tem os quatro de costas no limiar (gramática), mas o limiar é uma **janela para outro mundo** e a luz que entra é a do próprio herói; o final do capítulo não é um cartão CONTINUE e sim o geral noturno com a silhueta imóvel.

| Aspecto | Demo | Capítulo 3 | Capítulo 4 | Este capítulo | ≠ demo? | ≠ Cap. 4? |
|---|---|---|---|---|---|---|
| Estrutura | Memória em três eras de cor, ponto de salvamento | Um dia marcado por um relógio de jogo | Defesa de posição numa fortaleza vertical | **Quiasmo em torno do Avesso**: marcas no chão → fenda → sobreposição → luz → travessia → Avesso → exploração → batalha → fenda fechando → fuga → parede fina | Sim | Sim |
| Abertura | Rolagem longa por colunata, herói pequeno | Close do astrolábio → mosaico → saída do bosque | Grupo vindo de frente por um desfiladeiro tremido de calor | **Mapa visto de cima** (overworld), cicatriz de fenda em brasa, quatro figuras pequenas | Sim | Sim |
| Plano-assinatura | Inclinação pela porta / cor saindo do herói | Estrela acende e o feixe desce à runa | Kael desce a muralha pelo cipó (risco dourado) | **O primeiro passo**: corpo metade invertido na fresta e a bota tocando o vidro negro | Sim | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação → limiar | Close + mosaico → lateral → geral em lapso → grua → corte vertical → … | Profundidade frontal → inclinação ↓ → rolagem → contra-plongée → insertos → plongée → geral de baixo → corte vertical → … | De cima ↓ → travelling → fixo com varredura → de costas com avanço → fixo + hold + inserto → inclinação ↑ → travelling → batalha lateral → profundidade → travelling ← acelerando → profundidade → fixo → geral | Sim | Parcial (profundidade e inclinação existem nos dois, em ordem e função diferentes) |
| Forma da trilha | Camadas saem no colapso, silêncio, banda volta, resolve | Relógio que acelera, para no pôr do sol, sino da estrela | Passacaglia de pedra: fiadas empilhadas, desmontadas pela luz | **Espelho**: motivo → inversão (abafada, sem baixo) → retrógrado → motivo; dois silêncios reais; dominante | Parcial (silêncio antes do pico é regra do DIRECTOR §6) | Sim |
| Final | Cartão CONTINUE | A cúpula fecha; geral noturno | Os quatro de perfil diante da muralha; a escuridão | A parede fina (SEPARAÇÃO) e o geral noturno com a **silhueta imóvel** diante da faixa escura | Sim | Parcial (geral noturno com horizonte escuro continua o gancho do Cap. 4; escala, composição e a silhueta são novas) |

Contra o demo: 5 diferem, 1 parcial. Contra o Capítulo 4: 4 diferem, 2 parciais. Contra o Capítulo 3: ver `comparacao.jpg` (forma de relógio × espelho, abertura e final diferentes).

Técnicas aprendidas no DEMO.md e usadas como técnica (não composição): passos de mosaico (10 → 1), redemoinho em `s^1.6`, cursor que balança 1 px a 4 fps, tremor 3–2–1 px em 8 quadros, dissolução Bayer, onda de dither que traz a cor de volta, cor protegida isenta das tabelas, fanfarra e blips por falante. O motor da série já as implementa.

## 14. Riscos

- Avesso escuro demais: luma média ≥ ~20 e silhuetas legíveis; vermelho sobre vermelho é falha do DIRECTOR §10: vidro negro com aro de luz fria e céu em rampa de sangue escuro distintos entre si; sprites com contorno de tinta e **luz própria** (aro claro) contra o fundo.
- Inversão de paleta pode quebrar o ouro: medir com `tools/goldcheck.mjs` por índice (memória da série) em todos os quadros da travessia.
- A cena 3 duplica o desenho da ruína (Eldoria × Avesso): garantir a mesma geometria por função única com modo.
- Batalha de 13 s com quatro turnos: mensagens curtas, menus como gesto; heróis ≥ 26 px.
- Diálogo denso (20 falas de personagens): cada caixa ≥ fala + 0,6 s; se não couber, encurtar o texto, nunca acelerar a voz.
- Vozes abafadas no Avesso podem prejudicar o ASR: abafado leve e conferir cada tomada na mix.
- "Ignira", "Avesso", "Eldoria", "espectros" no ASR: diagnosticar antes de declarar expectativa alternativa.
- Fim da mix: pad grave e nada melódico na faixa da voz depois da pergunta.

## 15. Ajustes feitos durante a produção

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| Fala thessa2 | "Eu fecho a fila." | "Eu fico por último." | O ASR ouvia "Eu fecha a fila" (similaridade 0,92, reprovada); a formação continua visível (Thessa entra por último) |
| Fala nara3 | "Nenhuma folha. Nenhum som." | "Sem folhas. Sem sons." | O ASR ouvia "nem em Huntsham" (0,74) |
| Fala thessa5 | "Voltem! Agora!" | "Todos de volta! Agora!" | O ASR ouvia "Volting" (0,78) |
| Fala kael2 | "Para a fenda! Corram!" | "Rápido! Até a fenda!" | A voz multilíngue de Kael dizia "barafenda, karam" (0,73 e 0,83 com "Corram! Até a fenda!") |
| Âncoras | thessa4 68,9 · iros4 78,3 · thessa5 81,4 · kael2 83,4 · l07 102,9 | 68,7 · 78,2 · 81,0 · 83,35 · 102,7 | A caixa precisa ficar ≥ 0,3 s depois da fala antes da seguinte; a pergunta precisava de 4,17 s de leitura antes da vinheta |
| Janelas de interface | localização 1,0–4,0 · mensagens 2,4–2,7 s · SEPARAÇÃO a partir de 100,0 | localização até 4,5 · mensagens 2,7–3,0 s · SEPARAÇÃO a partir de 99,6 | Readcheck: texto precisava de mais tempo visível |
| Corte da cena 11 para o geral noturno | 101,2 | 102,0 | A janela SEPARAÇÃO precisava de ≥ 2,1 s antes do corte; a silhueta aparece por dissolução depois de 102,4 |
| Troca de paleta da cena 5 | degraus 42,2–42,6; silêncio 42,2–42,9 | degraus 41,7–42,1; silêncio 42,2–42,9 | Os degraus (bit-drop) tinham de soar antes do silêncio absoluto |
| Tabela da travessia | inversão de luminância na paleta (pastel acinzentado) | **negativo na rampa de sangue** (luminância invertida escrita no vermelho; o ouro isento) | A inversão pura ficava lavada; o negativo vermelho lê como "o avesso" |
| Cone de Ignira (cena 4) | densidade 0,18–0,68 | 0,30–0,90 | Quase invisível sobre o poente |
| Batalha (cena 8) | Nara 126 · Kael 134 · Iros 146 (corpos sobrepostos) | Nara 122 · Kael 142 · Iros 160; cúpula centrada em 142 | Legibilidade da formação |
| Luz sobre o chão das ruínas | listras de ±0,16 | ±0,07 | Listras demais ("listras de doce") |

## 16. Pontos para a aprovação do storyboard

1. **Estrutura em espelho** em torno do Avesso (cena 6), com a música em inversão do lado de lá (§1, §7).
2. **Ignira fala três frases curtas** (§0.3): "Há um mundo do outro lado." / "Este é o Avesso." / "Fiquem na minha luz."
3. A **fenda incomum**: estável, com uma paisagem dentro (§0.5).
4. A **travessia**: corpo metade normal, metade invertido; silêncio absoluto; mosaico até a bota no vidro (§5, cena 5).
5. No Avesso: **a runa de Iros não funciona sem estrelas**; **a seiva de Nara marca as placas firmes**; a **prata de Thessa repele**; **Ignira cravada abre uma cúpula dourada** que desfaz; os **Rasgados se levantam do vidro** (§0.6–10).
6. A janela **SEPARAÇÃO** (barra sem números) na cena 11 e a conclusão de Iros "a parede entre eles está fina" (§0.13).
7. A **escuridão do sul** continua no horizonte e a **silhueta imóvel, sem coroa nem rosto**, aparece diante dela (§0.2, §0.11).
8. Pergunta final: "E você, entraria no avesso do seu próprio mundo?"; tempo: dia seguinte, da tarde ao anoitecer.
9. Falas provisórias em `ROTEIRO-EDITAVEL.md` (podem ser mudadas antes da voz).
