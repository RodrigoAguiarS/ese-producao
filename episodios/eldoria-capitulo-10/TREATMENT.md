# TREATMENT — A Última Chama de Eldoria · Capítulo 10: A Última Chama

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão:
- do produtor: `AGENTS.md`, `CLAUDE.md`, `PRODUCAO.md`, `config/canal.json` e `config/ambiente.local.json`;
- do Lemo: `AGENTS.md`, `DIRECTOR.md`, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md` e `styles/pixel-rpg/STYLE.md` **inteiro**;
- da série: `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md` (Caps. 1–9, com a correção da v2 do Cap. 1) e `REFERENCIA-VISUAL.md`;
- do Cap. 9: `TREATMENT.md`, `episode.json`, `lines.json`, `src/film.js`, `src/world.js` e `tools/*.py` (infraestrutura da série); do Cap. 7, o formato das falas só de texto de Aurin (`falas-texto.json`); dos módulos `serie/*.js`, as assinaturas e os trechos usados (rig, retratos, Aurin, Arauto, Santuário, prata, cipó, runa, fendas, janelas, registros).

Os vinte e um módulos de `serie/` copiados para `src/serie/` conferem com os hashes de `REFERENCIA-VISUAL.md`.

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 10 de 10 (**final da temporada**), slug `eldoria-capitulo-10`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo dos Caps. 1–9. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série). |
| Duração / cenas | **120 s** com a vinheta, **12 cenas** (uma por item da progressão do brief). Vinheta oficial nos últimos 3 s da cena 12 (`t0 = 117`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): validador oficial da vinheta e `config/canal.json`, como nos Caps. 1–9. Sprites a 8–12 fps, brilhos a 15 fps; câmera em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | As da série (CONTINUIDADE): narrador `pt-BR-AntonioNeural` −2 Hz; Kael `en-US-BrianMultilingualNeural` +4 Hz; Iros `it-IT-GiuseppeMultilingualNeural` +12 %; Nara `pt-BR-ThalitaMultilingualNeural`; Thessa `pt-BR-FranciscaNeural` −6 % −4 Hz; Ignira `pt-BR-FranciscaNeural` −15 % −8 Hz. **Aurin sem voz** (cânone do Cap. 7): falas só de texto, com blips, em `falas-texto.json`. |
| Diálogos | Curtos e emocionais: **22 falas de personagens** (Kael 8, Iros 5, Thessa 4, Nara 3, Ignira 2), **2 falas de texto de Aurin** e 6 do narrador (inclusive a pergunta). |
| Falas editáveis | `ROTEIRO-EDITAVEL.md` com **todas** as falas por cena (ORIGINAL, NOVO, PRONÚNCIA), inclusive as de texto de Aurin. A animação lê a timeline e não depende do texto. |
| Storyboard | **Solicitado** ("não pular o storyboard"): planos-chave renderizados com o código real e a folha de modelo do desfecho; **parar e aguardar aprovação** antes da voz e da produção. |
| Thumbnail | **Não gerar** (`thumbnail.png` será inserido pelo usuário). `poster.jpg` continua entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Pesquisa científica | Exceção do usuário para toda a série (Cap. 1): nenhuma afirmação científica; a Chama, o Avesso e o anel são ficção do mundo de Eldoria (`FACTS.md`). |

### Decisões de cânone tomadas pelo usuário nesta sessão (2026-11-11)

Perguntadas antes do tratamento, porque resolvem a temporada:
1. **A solução: o anel de centro vazio.** A nova fronteira é o anel do sinal dos guardiões gravado no piso do Santuário, aceso pela última brasa de Ignira. Ninguém fica no centro.
2. **A origem do Arauto Rubro: o reflexo de Aurin no Avesso.** Ele repete o gesto dela com atraso; quando ela é libertada, ele se parte como vidro.
3. **Os destinos:** Aurin descansa (aparece como pessoa, só texto, agradece e se desfaz no amanhecer); a brasa sai de Ignira, o engaste volta a ficar **vazio** e Ignira se cala para sempre; ela continua com Kael como uma espada comum.

### Conflitos e lacunas entre o brief e o cânone (o cânone registrado prevalece)

1. **Continuação direta (item 1).** O Cap. 9 termina ao anoitecer, no salão do braseiro: Kael no alto dos degraus segurando Ignira acesa sobre o braseiro apagado; a janela redonda **dividida ao meio** (estrelas | sangue) e o salão em duas tabelas; o menu REACENDER · LIBERTAR fechou com o cursor parado no meio; o Arauto apareceu mudo na metade vermelha e sumiu. O Cap. 10 começa no instante seguinte: o mesmo menu volta a abrir, o cursor tenta os dois lados e **Kael cancela a escolha** ("Nenhum dos dois."). Ordem do grupo, HP e equipamento do fim do Cap. 9: Thessa HP 27/44 (sem ferimento visível), os outros ilesos.
2. **O dilema e a recusa (itens 2–3).** Kael diz o custo de cada lado e recusa a premissa: "Salvar um mundo não pode ser condenar alguém." Iros diz a consequência que todos conhecem desde os Caps. 5–9 (sem a Chama, as fendas abrem em todo lugar). Thessa enfrenta o erro da família sem se esconder ("Minha família errou. Esse erro não decide por nós."). Nara, prática, lembra quem lutou e pede que ele não decida por medo.
3. **A pergunta a Ignira (item 4).** Kael: "Ignira, existe outro caminho?" Depois de um silêncio real, Ignira diz só o que viu e é verdade: **"Aurin estava sozinha."** (ela é a espada de Aurin e mostrou a memória do sacrifício no Cap. 7). Não propõe solução, não revela nada que não saiba, não mente.
4. **A investigação (item 5) usa só o que a temporada mostrou**, apresentada como a janela de ITENS do jogo (STYLE §8 "game UI as narration"):
   - **o registro rasgado dos guardiões** (Cap. 8): um dos pedaços mostrava *mãos em círculo sobre o sinal dos guardiões*; o pedaço do centro nunca chegou;
   - **o escudo de Thessa** (Caps. 4 e 8): o sol da família dela é o sinal dos guardiões **com o centro vazio**;
   - **a última brasa** de Ignira (Caps. 1, 2 e 7): a luz da Chama correu pelos sulcos de pedra da runa das Seis Chamas (Cap. 2).
5. **A descoberta (item 6).** No piso do salão, o braseiro está no centro de um grande sinal dos guardiões gravado (Cap. 9): um anel de oito raios. Iros junta as peças: "Um anel sem ninguém no centro! A fronteira pode ser um círculo." É a leitura que Thessa faltava: o sol de centro vazio era o plano da família dela — **a fronteira sem uma pessoa no meio**. Kael completa: "Eles não tinham a luz da Chama. Nós temos Ignira." (inferência dos personagens: no apagamento, a brasa estava no templo da colina, dentro de Ignira, Cap. 1). Isso explica sem inventar por que o apagamento planejado (Cap. 8) enfraqueceu a separação em vez de substituí-la. **Nenhum poder novo:** a Chama separa as camadas (§2.1); o ouro corre por sulcos de pedra (Cap. 2); o sinal já está gravado em volta do braseiro (Cap. 9).
6. **A instabilidade (item 7).** Quando Kael aproxima Ignira do braseiro, a parede cede por completo: a janela inteira passa ao céu do Avesso, o salão vai à tabela de eclipse por degraus (Cap. 9) e o **Arauto Rubro** surge grande na janela. Thessa, que no Cap. 7 disse "Então ele vai voltar.", agora diz: "Ele voltou." A interface mostra a janela de inimigo **ARAUTO RUBRO · HP ?????** (Cap. 6). Nenhum personagem diz o nome (bíblia §5).
7. **Os quatro juntos (item 8), cada um pela regra dele:** fendas abrem em volta do anel sob a luz vermelha (§2.2); **Thessa** — a prata repele os Rasgados que sobem ("REPELIDOS!", Cap. 4); **Nara** — os cipós de seiva cobrem as fendas e a sombra das folhas as fecha ("FENDAS COBERTAS!", Cap. 9); **Iros** — conta os pulsos da janela, sabe quando ela vai mostrar estrelas de novo e, nesse instante, o astrolábio junta a luz delas e a runa prende o Rasgado grande que sobe os degraus ("SOMBRA PRESA!", Caps. 3, 9); **Kael** — sobe com Ignira acesa ("CAMINHO ABERTO!"). Ninguém se fere; Thessa continua em 27/44.
8. **A última brasa (item 9).** Ignira consente: "Estou pronta, Kael." Kael: "Obrigado, Ignira." A ponta toca a cinza fria; **a brasa desliza do engaste pela lâmina até o braseiro** (match cut da cor protegida). Daí o ouro desce os três degraus, corre pelos oito raios gravados e fecha o anel. A Chama **não volta ao centro**: o braseiro continua sem chama, o ouro fica no anel (ver §0.10).
9. **Aurin (item 10), como pessoa:** depois de um silêncio real, uma coluna de luz dourada sobe do braseiro e se condensa em **Aurin de pé no degrau de cima**, ao lado do braseiro, nas cores verdadeiras (não a tabela da memória do Cap. 7), sem a espada (a espada dela é Ignira, nas mãos de Kael), sem auréola, sem flutuar. O único som orgânico do capítulo é a **expiração dela** (no Cap. 7 ela respirou antes de se tornar a fronteira). Falas só de texto: "Mil anos sozinha." Kael: "Desta vez, ninguém fica sozinho." — Kael entende que não precisa repetir a escolha de mil anos (ela foi a fronteira sozinha; agora a fronteira é um círculo e quem a protege são muitos).
10. **A origem do Arauto (decisão do usuário).** A janela continua dividida enquanto Aurin está de pé no centro: ela é o último laço da fronteira antiga, e do outro lado está o **reflexo dela**. Aurin ergue a mão; na metade do Avesso, o Arauto **ergue a mão espelhada um instante depois** — o primeiro gesto dele na série, com o atraso dos reflexos do Avesso (Cap. 5). Iros, que estudou esses reflexos, entende: "Ele repete o gesto dela! É o reflexo de Aurin!" A janela de inimigo troca o nome: **ARAUTO RUBRO → REFLEXO DE AURIN**. Isso explica, sem regra nova, tudo o que já foi mostrado: a máscara lisa que só reflete, o contorno parado, o fato de nunca falar nem agir, o ouro que não o desfaz (é a mesma luz, do outro lado), a aparição na janela dividida enquanto ela esperava a escolha (Cap. 9). O que fica sem explicação (quem provocou o eclipse, as fendas em fila do Cap. 6) não é atribuído a ele nesta cena.
11. **A resolução (item 11).** Aurin agradece ("Obrigada, Kael.") e sai do centro: se desfaz em faíscas de ouro que sobem. Sem ela no centro, o reflexo não tem o que refletir: **a máscara racha e o Arauto se parte como vidro**, a coroa por último (brilhos caindo, Cap. 6). A metade do Avesso da janela vira o céu estrelado de Eldoria; a costura some. **A luz dourada inunda o Santuário pela última vez** (dither por índice, só o ouro protegido) e se recolhe para dentro do anel gravado, que fica aceso como uma linha fina de ouro: a nova fronteira, **um círculo com o centro vazio**. A geada recua do piso do salão. O perigo imediato termina.
12. **Ignira depois do desfecho (decisão do usuário).** A brasa saiu do engaste: o engaste volta a ficar **vazio, em tinta**, como antes do sacrifício de Aurin (Cap. 7, `oldSword`); o gume não é mais dourado; Ignira não fala mais. Continua com Kael, como a espada de Aurin. O ouro protegido deixa de existir em Ignira; na temporada, ele permanece só no anel do Santuário.
13. **O amanhecer (item 12).** Fora, no patamar nevado da escadaria, os quatro de costas olham o sol nascer sobre as montanhas do norte (luz branca: as fendas se fecham de dia, §2.2). Pela primeira vez no fim de um capítulo, **não há ouro no quadro**: a única luz quente é a do sol (areia, rosa e branco, nunca os índices protegidos). Kael não aperta a luva (o tique da hesitação): a mão fica aberta. Narrador: "Ao amanhecer, o futuro já não dependia de uma só pessoa."
14. **O que a temporada resolve e o que deixa:** resolvidos — o dilema de Kael, o destino de Aurin, a ameaça da sobreposição, a origem do Arauto, o sentido do sol de centro vazio e do "Ela ainda espera", a consequência para Ignira e para a família de Thessa. Ficam como mistério de mundo, **sem gancho nem continuação obrigatória**: quem escreveu a profecia, as outras cinco Chamas, quem arrancou o painel 3 do friso, o ponto ao sul de onde o eclipse foi provocado. Nenhuma cena aponta para eles.
15. **Cor protegida.** O ouro (38–41) só aparece na brasa, em Ignira acesa e na luz dela (raio, coluna, faíscas, inundação, anel aceso). O braseiro, a janela, a pedra, os sinais, a geada e o sol do amanhecer **nunca** usam esses índices. Depois da cena 9, Ignira não tem mais ouro.

## 1. Três estruturas candidatas

**A. A batalha final.** O capítulo como o chefe do último nível: o Arauto ataca, o grupo luta em turnos, a Chama é o golpe final. Fala a língua do gênero, mas contradiz o cânone (o Arauto não ataca e o ouro não o desfaz) e transforma a escolha moral da temporada em combate.

**B. O espelho dos mil anos.** O capítulo inteiro rima com a memória do Cap. 7: cada gesto de Aurin há mil anos ganha o seu oposto no presente (ela sozinha × os quatro; ela entra na luz × ela sai da luz). Elegante, mas obriga a reencenar a memória e gasta tempo em flashback no capítulo que precisa resolver o presente.

**C. O círculo.** A forma do capítulo é a do anel de centro vazio: tudo converge para o centro (o braseiro) e depois se abre para fora. O menu de duas opções é recusado (cena 1); as vozes do grupo cercam Kael (3); os conhecimentos da temporada são reunidos em volta da brasa (5); o anel é descoberto e traçado (6); os quatro tomam os pontos do anel (8); a brasa vai ao centro e o ouro corre do centro para a borda (9–10); quem estava no centro sai (11); os quatro saem do Santuário para o mundo aberto (12). A música é um **cânone (uma roda)**: o motivo da Chama tocado em quatro vozes que entram uma depois da outra, nunca uma sozinha.

O espelho (B) entra como **um** gesto (a mão de Aurin e o reflexo atrasado do Arauto, cenas 10–11) e como as rimas com o Cap. 7 (a respiração, o engaste vazio). A batalha (A) entra como a estabilização da cena 8, com mensagens de batalha mas sem chefe a vencer.

**Escolha: C.** O tema da temporada ("o futuro não depende de uma só pessoa") é literalmente a imagem: um círculo sem ninguém no meio. Abertura, final e trilha saem disso:
- **Abertura:** o menu REACENDER · LIBERTAR que voltou a abrir, e Kael — visto de frente pela primeira vez, iluminado metade pela luz das estrelas e metade pela do Avesso — cancela a escolha.
- **Final:** os quatro de costas no patamar nevado, ao amanhecer, sem ouro no quadro.
- **Trilha:** a roda do motivo em si dórico; o motivo do Arauto é o motivo da Chama **imitado por um sino de vidro com atraso** (o reflexo); a temporada inteira deixou o motivo na dominante, e aqui ele **resolve na tônica (Si)** quando Aurin descansa.

## 2. Logline e arco

**Logline:** diante do braseiro frio, Kael se recusa a escolher entre manter Aurin presa e deixar os mundos se tocarem. Juntando o que a jornada ensinou — o círculo dos guardiões, o sol de centro vazio, a última brasa —, os quatro transformam a fronteira num anel sem ninguém no meio. Aurin é libertada, o Arauto se revela o reflexo dela e se parte, e Ignira entrega a sua luz.

- **Situação:** a escolha impossível; a recusa.
- **Virada 1:** "Aurin estava sozinha." — a pista que só Ignira podia dar.
- **Centro:** os conhecimentos reunidos; o anel; a fronteira cede; os quatro seguram a passagem.
- **Virada 2:** a brasa vai ao braseiro; Aurin aparece; o Arauto repete o gesto dela.
- **Final:** o reflexo se parte, a luz dourada ilumina o Santuário pela última vez e fica no anel; o amanhecer.

## 3. Referências de direção (próprias do tema)

1. **O final de *O Retorno do Rei* (Peter Jackson, 2003), da destruição do anel ao amanhecer.** *Aprender:* o clímax de uma temporada longa resolvido por uma renúncia, não por uma vitória; a ajuda de um companheiro no último passo; o tempo dado ao silêncio depois do perigo; o amanhecer como alívio sem fala. *Não tomar:* nenhum personagem, objeto, lugar, figurino, frase, música ou tomada do filme.
2. **O final de *Final Fantasy X* (Square, 2001) como gramática de jogo para uma despedida.** *Aprender:* a despedida de alguém que só existia por um sacrifício, contada com poucos gestos e falas curtas; a luz que se desfaz em partículas; a música do jogo voltando ao tema principal resolvido. *Não tomar:* nenhum personagem, interface, melodia, efeito sonoro, desenho ou tomada do jogo.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Segurar o quadro enquanto a paleta muda** (§6) | 1, 7, 10, 11 | 1: Kael de frente, metade na tabela normal e metade na de eclipse (escolha por pixel). 7: a janela vira toda Avesso e o salão desce à tabela de eclipse por degraus. 11: a metade vermelha da janela troca para o céu de Eldoria e a luz dourada inunda por dither, recolhendo para o anel. |
| **Interface do jogo como narração** (§8 "game UI as narration") | 1, 5, 7, 11 | 1: o menu volta, o cursor tenta os dois itens e Kael **cancela** (bip de erro do menu, STYLE §7). 5: a janela de ITENS com os conhecimentos da temporada. 7 → 11: a janela de inimigo **ARAUTO RUBRO** troca o nome para **REFLEXO DE AURIN**. |
| **Match cut da cor protegida** (§8) — **plano-assinatura em duas partes** | 9 → 10 → 11 | A brasa desliza do engaste pela lâmina até o braseiro (9); o ouro sai do centro e fecha o anel (10); Aurin sai do centro e o Arauto, o reflexo dela, se parte; o ouro se recolhe no anel (11). |
| **Inclinação em pixels inteiros sobre algo alto** (§6) | 4 (↑), 7 (↑) | 4: das mãos de Kael até a brasa, Ignira erguida diante da janela dividida. 7: da ponta de Ignira junto ao braseiro até a janela tomada pelo Avesso e pelo Arauto. |
| **Zoom por mosaico numa miniatura** (§6 "zoom by mosaic into a thumbnail") | 5 | Cada item escolhido abre a sua imagem por mosaico (o pedaço do registro com as mãos em círculo; o sol de centro vazio; a brasa). |
| **Visão de cima (overworld)** (§6) | 6 | O anel gravado visto de cima; Iros traça o círculo com a luz azul na mão (como traçava runas no Cap. 2); os quatro tomam os pontos do anel. |
| **Mensagens de batalha e tremor de tela** (§5, §6) | 8 | Sem chefe: mensagens na janela fina (REPELIDOS! · FENDAS COBERTAS! · SOMBRA PRESA! · CAMINHO ABERTO!), tremor 3–2–1 px nos impactos. |
| **De costas num limiar** (§6 "back view at a threshold") | 12 | Os quatro de costas na beira do patamar, diante das montanhas ao amanhecer. |
| **Retrato grande atuando** (§1, §2) | 2 | Retrato de Kael em 64 px numa janela do jogo, metade em cada tabela; a expressão passa de dúvida a decisão. |
| **Som orgânico único** (§7) | 10 | A expiração de Aurin ao sair da Chama (rima com a respiração dela no Cap. 7). |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (compasso de 2 s); cortes em meio compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~192 e 236; abaixo dela o mundo continua, sem informação essencial. Nada importante à direita acima de y 150 fora das janelas (coluna de ícones do Shorts).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–8 | **A escolha suspensa** | Contraplano do fim do Cap. 9: Kael **de frente** no alto dos degraus, Ignira acesa de ponta para baixo sobre a boca do braseiro (em primeiro plano, embaixo). A luz da janela dividida (atrás da câmera) o divide: metade azul, metade vermelha. Título no terço de cima; depois, no mesmo lugar, o menu REACENDER · LIBERTAR abre; o cursor vai a um, ao outro, volta ao meio; Kael ergue a espada e o menu **cancela** com o bip de erro. | Fixo, frontal, UI no terço de cima | Continuação direta; a recusa como gesto de jogo | As duas versões do motivo (Chama à direita, Avesso à esquerda) retomadas do Mi do Cap. 9; blip de cursor; bip de erro e corte |
| 2 | 8–17 | **O dilema** | Retrato de Kael em 64 px numa janela do jogo, sobre o salão; a janela do retrato também é dividida pelas duas luzes. Dúvida → decisão. | Retrato grande fixo; o fundo desliza → (parallax) | O rosto do dilema | Pulso de Kael sozinho, fragmentos do motivo; zumbido da janela |
| 3 | 17–28 | **As consequências** | De lado, ao pé dos degraus: Iros, Thessa e Nara diante de Kael (no degrau). Cada um fala e se move (Iros abre as mãos; Thessa toca o sol do escudo e ergue o rosto; Nara dá um passo à frente). | Pan → acompanhando quem fala, até Kael | O grupo cerca Kael com razões | Cada voz da série entra com quem fala (arpejo de Iros, trompa de Thessa, staccato de Nara) |
| 4 | 28–35 | **A pergunta a Ignira** | Close: Ignira erguida, ponta para cima, diante da janela dividida; a lâmina exatamente na costura. As mãos de Kael (luva e mão nua) no cabo. Pergunta; **silêncio real**; a brasa pulsa: "Aurin estava sozinha." | Inclinação ↑ das mãos à brasa; fixo | A pista que só a espada de Aurin podia dar | Silêncio real; depois uma nota (Si) por fala de Ignira |
| 5 | 35–46 | **O que a jornada ensinou** | Janela de ITENS do jogo sobre o salão escurecido: REGISTRO RASGADO · ESCUDO DE THESSA · ÚLTIMA BRASA. O cursor desce; cada item abre por mosaico a sua miniatura: o pedaço do registro com mãos em círculo sobre o sinal (tinta); o sol de centro vazio do escudo; a brasa. | Zoom por mosaico em miniaturas; UI no terço de baixo | A investigação feita com o que já foi mostrado | Ostinato de inventário em triângulo; um bip por item; uma nota do motivo por miniatura |
| 6 | 46–55 | **O anel** | Visto de cima: o grande sinal gravado no piso, o braseiro frio no centro. A luz azul na mão de Iros traça o anel em volta (desenho, não prisão). Os quatro tomam lugares: Thessa, Nara e Iros na borda; Kael vai ao centro. | De cima, fixo, com o anel enchendo o quadro | A descoberta compatível com as regras | **A roda:** o motivo em cânone, uma voz por personagem, entrando a cada compasso |
| 7 | 55–63 | **A fronteira cede** | De lado: Kael baixa Ignira até a boca do braseiro; a janela inteira passa ao Avesso e o salão desce à tabela de eclipse; a câmera **sobe** pela parede até a janela, onde o **Arauto** surge grande, por degraus. Janela de inimigo ARAUTO RUBRO · HP ?????. Thessa: "Ele voltou." | Lado → inclinação ↑ | A ameaça no momento decisivo | Corte seco para o abafado do Avesso; o motivo invertido; o motivo do Arauto em sino de vidro |
| 8 | 63–79 | **Os quatro juntos** | Plano geral elevado: o anel em perspectiva, o braseiro nos degraus, a janela vermelha no alto. Fendas abrem em volta do anel; Rasgados sobem. Thessa: prata repele (REPELIDOS!). Nara: cipós cobrem as fendas (FENDAS COBERTAS!). Iros conta os pulsos: a janela pisca para as estrelas e a runa prende o grande que sobe os degraus (SOMBRA PRESA!). Kael sobe os três degraus com Ignira acesa (CAMINHO ABERTO!). | Geral elevado, fixo; tremor 3–2–1 px nos impactos | Cada um segura uma parte da passagem | A roda vira batalha: as quatro vozes em semicolcheias; cada ação acrescenta a sua; subida em sequência ascendente |
| 9 | 79–88 | **A última brasa** | Close em diagonal: a lâmina de Ignira desce até a cinza fria. Ignira consente; Kael agradece; **a brasa desliza do engaste pela lâmina** até a cinza; o engaste fica vazio, em tinta. | Close com pan → seguindo a brasa | O preço de Kael | Só o pulso de Kael e uma nota de Ignira; a brasa desce em glissando de sino; baque surdo na cinza |
| 10 | 88–100 | **Aurin** | Geral elevado, calmo: o ouro desce os degraus, corre pelos oito raios e fecha o anel; as fendas fecham; a janela volta a ficar **dividida**. **Silêncio real.** A coluna dourada sobe do braseiro e vira Aurin, de pé no degrau, nas cores verdadeiras. "Mil anos sozinha." / "Desta vez, ninguém fica sozinho." Aurin ergue a mão; na janela, o Arauto ergue a mão espelhada com atraso. | Geral elevado fixo | Quem se sacrificou, como pessoa | Arpejo de oito notas em volta do anel; silêncio real; **a expiração de Aurin**; a canção dela (pulso 50 % mono, Cap. 7); o sino de vidro a imita com atraso |
| 11 | 100–108 | **O reflexo se parte** (assinatura) | Contra-plongée na janela: Aurin de costas em primeiro plano, mão erguida; na metade do Avesso, o Arauto com a mão espelhada. "Ele repete o gesto dela! É o reflexo de Aurin!" — a janela de inimigo troca o nome para REFLEXO DE AURIN. "Obrigada, Kael." Aurin se desfaz em faíscas que sobem; a máscara racha, o Arauto se parte como vidro, a coroa por último; a metade vermelha vira estrelas; a luz dourada inunda tudo e se recolhe; a câmera **desce** até o anel aceso no piso, sem geada. | Contra-plongée fixo → inclinação ↓ | A libertação e a revelação | Vidro estalando e caindo; o motivo inteiro a quatro vozes **resolve em Si** (tônica) quando Aurin se desfaz |
| 12 | 108–120 | **O amanhecer** | Close: Ignira deitada nas mãos de Kael, o engaste vazio, a luz do sol correndo pela lâmina prateada; a luva fica **aberta**. Corte para fora: os quatro de costas no patamar nevado, as montanhas do norte e o sol nascendo. Pergunta. Vinheta. | Close fixo → geral de costas no limiar | O encerramento da temporada | J-cut do vento da manhã; o motivo uma última vez, sozinho, terminando em Si; pad grave sob a pergunta; depois só a assinatura |

**Plano-assinatura:** cenas 10–11 — Aurin de pé ao lado do braseiro, a mão erguida, e o Arauto repetindo o gesto com atraso na metade vermelha da janela; depois o vidro se parte e a janela vira um céu só.

**Movimentos de câmera:** 1: fixo frontal; 2: retrato fixo com o fundo deslizando →; 3: pan →; 4: inclinação ↑; 5: zoom por mosaico; 6: de cima, fixo; 7: lado → inclinação ↑; 8: geral elevado fixo com tremor; 9: close com pan →; 10: geral elevado fixo; 11: contra-plongée → inclinação ↓; 12: close → geral de costas. Nenhuma direção se repete em duas cenas seguidas sem motivo: 2 e 3 vão para a direita, mas 2 é só o fundo atrás de um retrato fixo; 7 e 8 terminam no mesmo salão, mas 8 é outro eixo; 8 e 10 são o mesmo eixo de propósito (o antes e o depois do anel).

## 6. Falas e beat sheet (rascunho; ajustar às tomadas reais)

Âncoras de início em `tools/plano.py` (fonte única); texto em `lines.json`; falas de Aurin em `falas-texto.json`. N = narrador.

| Cena | Âncora | Quem | Fala |
|---|---|---|---|
| 1 | 0,3 | N | "No Santuário de Aurin, a escolha ainda esperava por Kael." · título 0,4–4,5 · menu 4,5–7,4 |
| 1 | 6,0 | Kael | "Nenhum dos dois." |
| 2 | 8,3 | Kael | "Se eu reacender, Aurin fica presa para sempre." |
| 2 | 12,4 | Kael | "Salvar um mundo não pode ser condenar alguém." |
| 3 | 17,3 | Iros | "Sem a Chama, as fendas vão se abrir em todo lugar." |
| 3 | 20,8 | Thessa | "Minha família errou. Esse erro não decide por nós." |
| 3 | 24,5 | Nara | "Tanta gente lutou por isso. Não decida por medo." |
| 4 | 28,3 | Kael | "Ignira, existe outro caminho?" |
| 4 | 30,6 | — | **silêncio real** (30,6–31,3) |
| 4 | 31,5 | Ignira | "Aurin estava sozinha." |
| 5 | 35,3 | N | "Os quatro reuniram tudo o que tinham aprendido na jornada." |
| 5 | 39,4 | Iros | "Nos registros, os guardiões fizeram um círculo sobre o sinal." |
| 5 | 43,3 | Thessa | "E o meu sol tem o centro vazio." |
| 6 | 46,3 | Iros | "Um anel sem ninguém no centro! A fronteira pode ser um círculo." |
| 6 | 50,6 | Kael | "Eles não tinham a luz da Chama. Nós temos Ignira." |
| 7 | 55,3 | N | "No momento decisivo, a fronteira entre os mundos começou a ceder." |
| 7 | 60,3 | Thessa | "Ele voltou." · ARAUTO RUBRO · HP ????? |
| 8 | 63,3 | Nara | "Fendas em volta do anel!" |
| 8 | 65,6 | Thessa | "Ninguém atravessa este círculo!" · REPELIDOS! |
| 8 | 68,6 | Nara | "Seiva sobre as fendas!" · FENDAS COBERTAS! |
| 8 | 71,2 | Iros | "No próximo pulso, haverá estrelas. Agora!" · SOMBRA PRESA! |
| 8 | 75,0 | Kael | "Segurem firme! Eu levo a luz!" · CAMINHO ABERTO! |
| 9 | 79,3 | N | "Com Ignira, Kael levou a última brasa até o braseiro." |
| 9 | 83,4 | Ignira | "Estou pronta, Kael." |
| 9 | 85,6 | Kael | "Obrigado, Ignira." · a brasa desliza (86,6–87,6) |
| 10 | 90,6 | — | **silêncio real** (90,6–91,3); a expiração de Aurin em 91,3 |
| 10 | 92,8 | Aurin (texto) | "Mil anos sozinha." |
| 10 | 96,9 | Kael | "Desta vez, ninguém fica sozinho." |
| 11 | 100,3 | Iros | "Ele repete o gesto dela! É o reflexo de Aurin!" · REFLEXO DE AURIN |
| 11 | 103,9 | Aurin (texto) | "Obrigada, Kael." |
| 12 | 108,3 | N | "Ao amanhecer, o futuro já não dependia de uma só pessoa." |
| 12 | 112,6 | N | **Pergunta:** "E você, deixaria alguém salvar o mundo sozinho?" |

Cuidados de ASR já conhecidos (memórias dos Caps. 4–9):
- nada de "Parem", "Esperem", "Olhem", "Vejam" nem "lh" crítico em Nara (Thalita) e Kael (Brian); Iros (Giuseppe) sem "Esperem"/"Vejam";
- **"brasa" fora das falas de Kael e dos personagens** (risco "Brás"); só o narrador (pt-BR nativo) diz "brasa";
- "Eldoria" fora das falas (na mix vira "a aldoria");
- "Ignira" em Kael ("Ignira, existe…", "Nós temos Ignira.", "Obrigado, Ignira.") e "Aurin" em Kael e Iros: conferir na tomada;
- blips de texto baixos; nada melódico na faixa da voz sob a vinheta; música e ambiência cortam logo depois da pergunta (Cap. 8); emular o master com a `mix.wav` exata antes do pipeline (Cap. 9).

## 7. Mapa de cues e partitura

120 bpm, **si dórico** (a série sobe um tom por capítulo: … sol, lá → **si**).
- **Motivo da Chama:** Si–Ré–Mi–Fá♯ · Lá–Fá♯; dominante = **Fá♯**; **tônica = Si** (só neste capítulo o motivo termina nela).
- **Motivo do Avesso:** inversão (Si–Sol♯–Fá♯–Mi · Dó♯–Mi), pulso abafado, mono (gramática do Cap. 5).
- **Motivo do Arauto** (Si–Fá–Mi, sino de vidro, Cap. 6) — e, na cena 10, o sino de vidro **imitando o motivo de Aurin com atraso de 0,35 s** (a revelação também na música).
- **Vozes da série:** Kael (pulso 25/50 %), Iros (arpejo de triângulo), Nara (staccato de pulso 12,5 %), Thessa (trompa de pulso 50 % grave em oitavas); Aurin (pulso 50 % mono, sem eco, "a canção dela", Cap. 7).
- **Eco 16-bit** no presente: taps ~190/330 ms, realimentação 0,35, passa-baixa no laço.
- **Forma: a roda.**
  1. **Cena 1:** as duas versões (Chama à direita, Avesso à esquerda) retomadas do **Mi** em que o Cap. 9 parou, agora transpostas; o cursor dá um blip por passo; o cancelamento é um bip de erro e um corte seco.
  2. **Cena 2:** o pulso de Kael sozinho, o motivo partido em duas notas, sempre parando em Fá♯.
  3. **Cena 3:** cada voz entra com quem fala (Iros, Thessa, Nara), uma por vez, sem se encontrar.
  4. **Cena 4:** tudo cai; **silêncio real**; uma nota (Si) por fala de Ignira, em pulso 12,5 % pianíssimo.
  5. **Cena 5:** ostinato de inventário em triângulo; uma nota do motivo por miniatura.
  6. **Cena 6:** **a roda** — o motivo em cânone a quatro vozes, entradas a cada compasso (Kael, Nara, Iros, Thessa).
  7. **Cena 7:** corte seco para o abafado do Avesso; o motivo invertido; o motivo do Arauto no sino de vidro quando ele aparece; ruído grave subindo com a inclinação.
  8. **Cena 8:** a roda vira batalha em semicolcheias; cada ação acrescenta a voz de quem age; a subida de Kael em sequência ascendente; no pulso de estrelas, um compasso sem o abafado.
  9. **Cena 9:** só o pulso de Kael e uma nota de Ignira; a brasa desliza em glissando de sino descendente; baque surdo na cinza.
  10. **Cena 10:** arpejo de oito notas em volta do anel; **silêncio real**; **a expiração de Aurin**; a canção dela (o motivo em pulso 50 % mono); o sino de vidro a imita com 0,35 s de atraso.
  11. **Cena 11:** vidro estalando e caindo; o motivo inteiro a quatro vozes e a canção de Aurin juntos, **resolvendo em Si** no instante em que ela se desfaz; cauda curta.
  12. **Cena 12:** vento da manhã (J-cut); o motivo uma última vez, sozinho no pulso de Kael, terminando de novo em Si; pad grave (passa-baixa 260 Hz) sob a pergunta; música e ambiência cortam 0,1 s depois da pergunta; sob a vinheta, só a assinatura oficial.

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–4 | 1 | As duas versões (Chama × Avesso) do Mi; cursor; erro e corte |
| 5–8 | 2 | Pulso de Kael sozinho; fragmentos parando em Fá♯ |
| 9–14 | 3 | Vozes entrando uma por fala |
| 15–17 | 4 | Silêncio real; nota de Ignira |
| 18–23 | 5 | Ostinato de inventário; notas por miniatura |
| 24–27 | 6 | A roda a quatro vozes |
| 28–31 | 7 | Abafado do Avesso; motivo invertido; sino do Arauto |
| 32–39 | 8 | Batalha a quatro vozes; subida |
| 40–44 | 9 | Pulso de Kael; glissando da brasa |
| 45–50 | 10 | Arpejo do anel; silêncio; expiração; canção de Aurin e o reflexo |
| 51–54 | 11 | Vidro; motivo inteiro → **Si** |
| 55–60 | 12 | Vento; motivo solo → Si; pad grave; só a assinatura |

**Silêncios reais (zero digital em todos os stems):** (a) 30,6–31,3 s, antes da resposta de Ignira; (b) 90,6–91,3 s, antes de Aurin aparecer (o primeiro som depois dele é a expiração dela).

**Som como transição:**
- J-cut do zumbido do Avesso no fim da cena 6, antes do corte para a cena 7;
- L-cut do vidro caindo da cena 11 sobre o começo da cena 12;
- J-cut do vento da manhã no fim da cena 12-a (close), antes do corte para fora.

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Ar parado do salão + zumbido da janela | Menu, cursor, bip de erro, lâmina erguida | Duas versões do motivo |
| 2 | Zumbido da janela | Couro da luva | Pulso de Kael |
| 3 | Ar parado com eco | Passos com eco, escudo tocado, manto | Vozes entrando |
| 4 | Ar parado | Couro, brasa pulsando | Silêncio → nota de Ignira |
| 5 | Ar parado, mais baixo | Bips de menu, mosaico (bit-drop), papel | Ostinato de inventário |
| 6 | Ar parado | Passos, luz rúnica (arpejo de triângulo) | A roda |
| 7 | Abafado do Avesso (corte seco) | Bit-drop por degrau, lâmina, vidro | Motivo invertido; sino do Arauto |
| 8 | Abafado | Fendas rasgando, Rasgados subindo, prata, cipós, runa, passos nos degraus, mensagens | Batalha |
| 9 | Ar parado | Lâmina na cinza, glissando da brasa, baque | Pulso + nota |
| 10 | Ar parado → silêncio | Ouro correndo nos sulcos (arpejo), fendas fechando, a expiração de Aurin | Canção de Aurin + reflexo |
| 11 | Ar parado | Vidro rachando, estilhaços caindo, faíscas | Motivo inteiro → Si |
| 12 | Vento da manhã | Couro, neve sob os pés | Motivo solo → Si; pad grave |

Mix (canal/QUALITY):
- música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB abaixo, ambiência 20–24 dB abaixo;
- ducking com ataque ~150 ms e liberação ~400 ms;
- vinheta com `music_envelope` e `add_outro_sounds` oficiais (assinatura a −11,5 dB);
- fim planejado contra o problema de LRA/ASR (memórias `master-lra-asr`, Caps. 8 e 9): pad grave antes da pergunta e corte de música e ambiência 0,1 s depois dela; emulação exata do master antes do pipeline;
- blips de texto baixos; falas niveladas pela mediana e picos da voz limitados (memória do Cap. 9).

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4), na fonte própria da série. Digita na velocidade de cada fala e mostra ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s) e ≥ fala + 0,3 s.
- **Retratos e molduras:** narração sem retrato; Kael, Nara e Iros em moldura azul; Thessa em moldura de pedra; Ignira com o retrato de brasa em moldura de ouro; **Aurin** em moldura de pedra com o retrato **na paleta cheia** (no Cap. 7, na da memória), sem voz, com blips. As falas de Aurin não entram no `.srt` (precedente do Cap. 7).
- **Cena 2:** com o retrato grande na tela, a caixa de Kael não repete o retrato pequeno.
- **Janelas:** menu REACENDER · LIBERTAR (≥ 2,5 s); janela de ITENS (≥ 6 s); janela de inimigo ARAUTO RUBRO / REFLEXO DE AURIN (≥ 2,8 s cada nome); mensagens na janela fina, ≥ 2,8 s cada: REPELIDOS! · FENDAS COBERTAS! · SOMBRA PRESA! · CAMINHO ABERTO!
- Título "A ÚLTIMA CHAMA · CAPÍTULO 10" em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela (cena 1, 0,4–4,5 s, no terço de cima, antes de o menu abrir no mesmo lugar).
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, deixaria alguém salvar o mundo sozinho?"** (47 caracteres; responde ao "Mil anos sozinha." e ao tema da temporada sem dar a resposta). Vinheta: `plan.mjs --total 120` → `t0 = 117`. A pergunta é a última fala, com ≥ 4,2 s antes da vinheta (âncora 112,6 s). Com 3 linhas ela desce até y_fb ≈ 173: no plano final, o céu do amanhecer ocupa y < 176 e os quatro ficam embaixo (pés em y ≈ 196); entre y 99 e 173, só céu e picos distantes.

## 11. Continuidade criada neste capítulo (registrar em `CONTINUIDADE.md`)

- **Quando:** a mesma noite do fim do Cap. 9, no salão do braseiro; termina ao amanhecer do dia seguinte, no patamar da escadaria do Santuário.
- **A escolha:** Kael cancela o menu REACENDER · LIBERTAR ("Nenhum dos dois.") e recusa que salvar um mundo exija condenar alguém.
- **A nova fronteira:** o **anel** do grande sinal dos guardiões gravado no piso, aceso pela última brasa de Ignira; o centro (o braseiro) fica **sem chama**. É o plano que o sol de centro vazio da família de Thessa representava; os guardiões tentaram fechar o círculo sem a luz da Chama (os fragmentos do Cap. 8) e falharam.
- **Aurin:** apareceu como pessoa, nas cores verdadeiras, sem voz ("Mil anos sozinha." / "Obrigada, Kael."), e descansou: se desfez em faíscas de ouro que subiram. Não é mais a fronteira.
- **O Arauto Rubro era o reflexo de Aurin no Avesso** (decisão do usuário): repetiu o gesto dela com atraso; partiu-se como vidro quando ela foi libertada; a coroa sumiu por último. Não existe mais.
- **Ignira:** deu a última brasa; o engaste ficou vazio (em tinta); o gume é prata; **não fala mais**. Continua com Kael.
- **O Santuário:** a janela redonda mostra só o céu de Eldoria; a geada recuou do salão; o anel gravado brilha como uma linha fina de ouro; o braseiro continua sem chama.
- **Estado final:** Kael 40/40, Nara 32/32, Iros 28/28, Thessa 27/44 (sem ferimento visível); os quatro no patamar do Santuário, ao amanhecer. Odrin e Lia não aparecem (vivos em Vau-do-Ferro, Caps. 6–7).
- **Música:** o Motivo da Chama resolveu na tônica (Si) pela primeira e única vez.
- **Mistérios de mundo que ficam, sem gancho:** quem escreveu a profecia, as outras cinco Chamas, o painel 3 do friso, o ponto ao sul de onde o eclipse foi provocado.

## 12. Referências novas da série

Sem alterar os vinte e um módulos existentes de `serie/`, acrescentar:
- **`serie/desfecho.js`:**
  - `swordPlain()` / `bladeBig()`: Ignira sem a brasa (engaste vazio em tinta, gume prata) na escala de sprite e grande, em qualquer ângulo; `bladeBig` também com a brasa deslizando pela lâmina (`emberAt` 0..1);
  - `kaelHold()`: Kael de lado ou de frente segurando Ignira com ou sem a brasa (o `swordSmall` da série sempre pinta a brasa);
  - `NOEMBER`: tabela que apaga a brasa das figuras pequenas e da bainha (o engaste vira tinta);
  - `goldRing()`: o anel do sinal dos guardiões **aceso em ouro** (de cima ou em perspectiva), com o ouro correndo do centro pelos oito raios (`k` 0..1) e a linha fina que fica;
  - `goldFlood()`: a inundação dourada por dither (só os índices protegidos) que sobe e se recolhe;
  - `arautoHand()`: o braço e a mão de vidro do Arauto (região de manto + mão de vidro negro), espelhando um gesto com atraso; `arautoCrack()`: as rachaduras da máscara e os estilhaços que caem;
  - `itemWin()`: a janela de ITENS com cursor; `thumbWin()`: a miniatura que abre por mosaico;
  - `bigPortraitWin()`: o retrato de 64 px numa janela do jogo;
  - `dawnSky()`: o céu do amanhecer (sem os índices do ouro);
  - `EXPR10`: expressões novas (Kael aliviado; Aurin em paz).
- **`serie/sheet10.js`:** folha `?sheet=15` (Aurin na paleta cheia de frente, de lado e de costas com a mão erguida; o Arauto com a mão espelhada, rachando e se partindo; Ignira com e sem a brasa, pequena e grande; o anel aceso em três degraus; a inundação; a janela de ITENS; o retrato grande; o céu do amanhecer; o retrato de Aurin na paleta cheia).

Copiar para `eldoria-temporada/serie/` só na entrega, com os hashes em `REFERENCIA-VISUAL.md`. O salão (de frente, de lado, de cima, geral elevado, contra-plongée), o close de Ignira, a janela de ITENS sobre o salão, a cena da brasa e o amanhecer são **composição** do capítulo, em `src/world.js`.

## 13. Depois do DEMO.md — "não é o demo de novo"

`DEMO.md` só foi lido depois das seções 0–12 fechadas e do storyboard aprovado pelo usuário ("Aprovar e produzir", 2026-11-11). O que a leitura mostrou e o que mudou:
- **Inclinação até uma janela redonda** é o movimento memorável do demo (porta de três telas até a rosácea, sobe e desce). A cena 7 sobe até a janela de oito raios do Santuário (cânone da série desde o Cap. 1). Diferenças mantidas: começa em Kael baixando Ignira junto ao braseiro, a janela muda de céu durante a subida, o Arauto se revela por degraus de tabela e a câmera **não volta a descer** (o corte vai para outro eixo). Classificado como **parcial** no caminho de câmera.
- **Miniatura que abre por mosaico** é a transição das memórias no demo. Aqui é a abertura de cada item da janela de ITENS (cena 5), não uma entrada em memória; os itens são objetos de capítulos anteriores.
- **Cor inundando no clímax** é o recurso do demo (a paleta inteira volta por onda de dither). Aqui a inundação é **só o ouro protegido** (a luz da Chama), dura menos de um segundo e **se recolhe** para o anel; a paleta do quadro não muda de profundidade. O plano-assinatura é outro: o gesto atrasado do reflexo e o vidro que se parte.
- **Frase deixada na dominante e resolvida no fim** é técnica do STYLE §7, usada no demo dentro de um filme; aqui ela atravessa dez capítulos (o motivo ficou na dominante nos Caps. 1–9) e resolve quando Aurin descansa. A forma da trilha é a roda (cânone a quatro vozes) e o reflexo em sino de vidro.
- **De costas no limiar** é o clímax do demo (luz inundando a partir do herói). Aqui é o último plano, ao amanhecer, sem ouro no quadro e sem cartão de jogo.
- **Som orgânico único:** o demo usa a respiração do herói; o Cap. 7 a de Aurin; o Cap. 9 o coração de Kael. Aqui é a **expiração** de Aurin ao ser libertada (a rima com o Cap. 7 é intencional).

| Aspecto | Demo | Capítulo 8 | Capítulo 9 | Este capítulo | ≠ demo? | ≠ Caps. 8/9? |
|---|---|---|---|---|---|---|
| Estrutura | Herói sozinho lembra o companheiro em três eras de cor e abre a porta | A folha rasgada e o grupo partido | O pulso da janela | **O círculo**: tudo converge para o braseiro e se abre para fora; a fronteira vira um anel de centro vazio | Sim | Sim |
| Abertura | Rolagem longa por colunata, herói pequeno | Inclinação ↓ pela estátua até Kael sentado | Subida diagonal na nevasca | **Contraplano frontal fixo**: Kael dividido pelas duas luzes, o menu volta e ele o cancela | Sim | Sim |
| Plano-assinatura | Inclinação pela porta; cor inundando | Os pedaços da folha e o rasgo | O salão travado trocando de mundo | **O reflexo**: Aurin ergue a mão, o Arauto repete com atraso; o vidro se parte | Sim | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação ↑ → limiar | Inclinação ↓ → rolagem → … → de costas + inclinação ↑ | Diagonal ↗ → de cima → inclinação ↑ → rolagem ← → … | Fixo frontal → retrato → pan → → inclinação ↑ → mosaico → de cima → inclinação ↑ → geral → close pan → → geral → contra-plongée ↓ → close → de costas | Parcial (inclinação até janela redonda; de costas no limiar) | Sim |
| Forma da trilha | Camadas caem, silêncio, banda volta com a cor, final resolve | A nota falsa e o uníssono | Chama × Avesso alternando | **A roda** (cânone a quatro vozes); o sino de vidro imita a canção de Aurin com atraso; **resolução na tônica** depois de dez capítulos | Parcial (frase resolvida no fim) | Sim |
| Final | Cartão CONTINUE | Os quatro de costas na crista à noite | Menu com o cursor parado no meio | Os quatro de costas no patamar ao **amanhecer**, sem ouro no quadro | Sim | Parcial com o Cap. 8 (os quatro de costas; aqui de dia, no fim da jornada, sem a brasa) |

**Resultado:** contra o demo, 4 aspectos diferem e 2 são parciais. Contra o Cap. 9, os 6 diferem; contra o Cap. 8, 5 diferem e 1 é parcial (o enquadramento final de costas, deliberado como fecho da viagem que começou na crista do Cap. 8). A comparação visual está em `comparacao.jpg`.

**Técnicas aprendidas no DEMO.md e usadas como técnica, não como composição:** miniatura por mosaico (blocos 10 → 1), tremor 3–2–1 px, deslize de janelas em 0,3 s, cursor que para, fachos em xadrez, luz por degraus de índice, silêncio com caudas de eco cortadas. O motor da série já as implementa.

## 14. Riscos

- **A solução parecer mágica nova:** cada peça é dita por quem a conhece e mostrada com o objeto já visto (o fragmento do Cap. 8, o escudo, o piso do Cap. 9, a brasa); nenhuma luz faz o que não fazia.
- **A revelação do Arauto passar despercebida:** gesto grande e lento, atraso visível (0,35 s), fala de Iros e a troca do nome na janela de inimigo, nessa ordem.
- **Aurin parecer divindade:** de pé no degrau, sem flutuar, sem auréola, sem espada; a coluna dourada dura pouco e some antes de ela falar; ela se desfaz em faíscas comuns (as mesmas do desfazer), não sobe ao céu.
- **Cenas 8 e 10 com o mesmo eixo:** o antes (vermelho, fendas, Rasgados) e o depois (anel em ouro, calma); cores e lotação diferentes.
- **Ouro fora de lugar:** depois de 87,6 s, nenhum ouro em Ignira; o sol do amanhecer em areia/rosa/branco. Medir com `goldcheck` por índice.
- **Leitura das janelas:** uma leitura principal por vez; a janela de ITENS tem três itens curtos; a janela de inimigo aparece quando ninguém fala.
- **Duas tabelas (cenas 1, 2, 4):** a interface fica na tabela normal (máscara de UI).
- **Fim da mix:** pad grave antes da pergunta e corte logo depois; nada melódico sob a vinheta.

## 15. Ajustes feitos durante a produção

| O quê | Antes | Depois | Por quê |
|---|---|---|---|

## 16. Pontos para a aprovação do storyboard

1. **A solução do anel de centro vazio** (§0.5, decisão do usuário) e como cada conhecimento da temporada chega à tela (§0.4).
2. **A recusa de Kael** como cancelamento do menu (§0.1) e a evolução dele (pergunta antes de agir; agradece a Ignira sabendo o preço; não aperta a luva no fim).
3. **"Aurin estava sozinha."** como a única pista de Ignira (§0.3).
4. **A revelação do Arauto como reflexo de Aurin** (§0.10, decisão do usuário): o gesto atrasado, a fala de Iros e a troca do nome na janela de inimigo.
5. **Aurin como pessoa** (§0.9): cores verdadeiras, sem voz, sem espada; "Mil anos sozinha." / "Obrigada, Kael."
6. **Ignira apagada** (§0.12, decisão do usuário): engaste vazio, sem voz, continua com Kael.
7. **O amanhecer sem ouro no quadro** (§0.13) e a pergunta "E você, deixaria alguém salvar o mundo sozinho?"
8. Falas provisórias em `ROTEIRO-EDITAVEL.md` (podem ser mudadas antes da voz).
