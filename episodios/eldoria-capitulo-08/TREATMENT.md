# TREATMENT — A Última Chama de Eldoria · Capítulo 8: A Mentira de Thessa

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão:
- do produtor: `AGENTS.md`, `CLAUDE.md`, `PRODUCAO.md`, `config/canal.json` e `config/ambiente.local.json`;
- do Lemo: `AGENTS.md`, `DIRECTOR.md`, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md` e `styles/pixel-rpg/STYLE.md` **inteiro**;
- da série: `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md` (Caps. 1–7, com a correção da v2 do Cap. 1) e `REFERENCIA-VISUAL.md`;
- do Cap. 7: `TREATMENT.md`, `episode.json`, `lines.json`, `falas-texto.json`, `ROTEIRO-EDITAVEL.md`, `src/film.js`, trechos de `src/world.js` (a cripta) e `tools/*.py`, estudados como infraestrutura da série; dos módulos `serie/*.js`, as assinaturas e os trechos usados (rig, retratos, Thessa, sinal dos guardiões, interface).

Os dezessete módulos de `serie/` copiados para `src/serie/` conferem com os hashes de `REFERENCIA-VISUAL.md`.

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 8 de 10, slug `eldoria-capitulo-08`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo dos Caps. 1–7. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série). |
| Duração / cenas | **115 s** com a vinheta, **11 cenas** (uma por item da progressão do brief). Vinheta oficial nos últimos 3 s da cena 11 (`t0 = 112`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): validador oficial da vinheta e `config/canal.json`, como nos Caps. 1–7. Sprites a 8–12 fps, brilhos a 15 fps; câmera em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | As da série (CONTINUIDADE): narrador `pt-BR-AntonioNeural` −2 Hz; Kael `en-US-BrianMultilingualNeural` +4 Hz; Iros `it-IT-GiuseppeMultilingualNeural` +12 %; Nara `pt-BR-ThalitaMultilingualNeural`; Thessa `pt-BR-FranciscaNeural` −6 % −4 Hz. **Ignira não fala** neste capítulo (§0.10). |
| Diálogos | Prioridade pedida pelo usuário: **25 falas de personagens** e 7 do narrador (inclusive a pergunta). |
| Falas editáveis | `ROTEIRO-EDITAVEL.md` com **todas** as falas por cena (ORIGINAL, NOVO, PRONÚNCIA). A animação lê a timeline e não depende do texto. |
| Storyboard | **Solicitado** ("não pular o storyboard"): planos-chave renderizados com o código real e a folha de modelo dos registros; **parar e aguardar aprovação** antes da voz e da produção. |
| Thumbnail | **Não gerar** (`thumbnail.png` será inserido pelo usuário). `poster.jpg` continua entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Pesquisa científica | Exceção do usuário para toda a série (Cap. 1): nenhuma afirmação científica; registros, guardiões, ritual e magias são ficção do mundo de Eldoria (`FACTS.md`). |

### Conflitos e lacunas entre o brief e o cânone (o cânone registrado prevalece)

1. **Tempo e lugar.** O Cap. 7 termina de manhã, **na cripta sob o templo da colina**, com os quatro ao redor da estátua de Aurin. O Cap. 8 começa ali, na mesma manhã. A investigação dura o dia (tempo comprimido) e o grupo sai ao anoitecer já escuro, **sem luz vermelha** (fendas só abrem sob ela, BÍBLIA §2.2): a cena 11 é de noite estrelada, no alto da colina, olhando para o norte. O **Santuário de Aurin** não é visitado (Cap. 9): aparece só no mapa e num fragmento do registro.
2. **"Iros encontra registros".** A cripta tem uma parede de **nichos vazios** (Cap. 7). Iros, que lê a escrita antiga, percebe que um dos nichos tem **a mesma fileira de glifos da porta dos guardiões**. A pedra do fundo do nicho é uma gaveta: dentro, um estojo de pedra com **rolos de registros dos guardiões** (pergaminho escuro, tinta marrom, o sinal dos guardiões em cada folha). Não há magia nova: Iros lê, como no friso do Cap. 7.
3. **"O apagamento não aconteceu por acaso".** Uma das últimas folhas mostra, em desenho de tinta, **uma lua vermelha sobre as montanhas, o braseiro do Santuário e a Chama riscada**, com uma linha de glifos. Iros entende: "Foi planejado!". O registro **não diz** quem provocou o eclipse (o ponto ao sul do Cap. 3 continua em aberto), nem quando a folha foi escrita.
4. **Os símbolos dos guardiões.** Ao pé dessa folha há uma fileira de **sinais de guardiões** (o anel de sol de 8 raios, com a chama no centro). O último sinal tem o **centro vazio**: é o mesmo sol do escudo de Thessa (o match cut do Cap. 4, que ninguém comentou, agora é visto por todos). Cânone novo: **o sol de centro vazio é o sinal da família de Thessa entre os guardiões**. O que o centro vazio significa continua em aberto.
5. **A mentira de Thessa (a única da temporada, BÍBLIA §4).** Conferido em `CONTINUIDADE.md`: no Cap. 4 ela disse "Conheço histórias." e no Cap. 7 "Alguns. Agora não." — as duas foram registradas como **evasão, não mentira**. Portanto a mentira ainda não aconteceu e acontece **em cena**, neste capítulo, numa palavra:
   - Kael: "Sua família era dos guardiões?" — Thessa: **"Não."**
   - O quadro escurece um degrau de paleta (a mentira como perda, sem movimento). Narrador: "Thessa mentiu. E todos perceberam." A prova está à vista: o sol do escudo é o sinal da folha.
   - Ela não mente de novo: tudo o que diz depois é verdade, inclusive "Eu não sei".
6. **A revelação (verdade).** "Minha família vem dos guardiões do Santuário." / "Eu escondi. Tive medo de perder a confiança de vocês." Depois, a mais grave: **"Os meus ajudaram a apagar a Chama."** e **"Queriam salvar alguém."**
7. **O que Thessa não sabe** (pedido do brief; nada disso é inventado): quem participou, como o ritual foi feito, **quem queriam salvar** e o que isso causou. "Eu estava na muralha. Não sei quem foi, nem como." (no Cap. 1 ela estava no adarve de Pedrarrubra na noite do eclipse). Como ela soube do motivo também fica em aberto.
8. **A pessoa que tentaram salvar: Aurin (decisão do usuário em 2026-11-11), não revelada neste capítulo.** Os guardiões apagaram a Chama para **libertar Aurin**, presa há mil anos como fronteira entre as camadas. Isso liga o "Ela ainda espera" do Cap. 7 à escolha do Cap. 9 (reacender a Chama ou libertar Aurin). **No Cap. 8 ninguém sabe disso:** Thessa não sabe quem queriam salvar, o capítulo não mostra nem nomeia a pessoa, e no fragmento do registro o lugar dela continua sendo **um rasgo**. A revelação fica para o Cap. 9, no Santuário. **Pista única, sem confirmar nada:** quando Thessa diz "Queriam salvar alguém.", a luz de Ignira (fora de quadro, pela borda do alto) pulsa uma vez por degraus de índice, com um batimento de brasa no som — o eco de "Ela ainda espera". Nenhum personagem comenta.
9. **Os flashbacks fragmentados** são os **desenhos dos registros**, animados em tinta sépia, chegando em pedaços rasgados sobre a pedra escura. Mostram só o que a folha mostra e o que Thessa ouviu:
   - a lua vermelha sobre as montanhas do norte;
   - figuras encapuzadas, sem rosto, subindo uma trilha (quantas, quem: não dito);
   - mãos em círculo sobre o sinal dos guardiões desenhado na pedra;
   - o braseiro de pedra branca e a Chama que baixa, com a fumaça subindo — **sem ninguém junto do braseiro**, coerente com o Cap. 1 ("Ninguém estava presente na cena");
   - o pedaço rasgado (a pessoa a salvar).

   Nada de rosto, nome, data, número de participantes ou mecânica do ritual. Não é memória de Ignira (Cap. 7): é papel, e o papel está incompleto.
10. **Ignira não fala.** Ela só pulsa a brasa quando é desembainhada e é o único ouro do quadro noturno. "Ela ainda espera" não é retomado nem explicado; o destino de Aurin **não é resolvido**.
11. **O Arauto Rubro.** Não aparece. Pela bíblia (§5), **nenhum personagem conhece o nome dele**: Nara fala só do perigo de se dividirem ("Divididos, somos presa fácil.").
12. **Thessa não vira vilã.** Firme, reservada e protetora: mente por medo de perder o grupo, assume a culpa por ter escondido e **decide guiar** os outros. Não pede perdão chorando, não se justifica pela família: "Esconder foi escolha minha. Guiar vocês também será."
13. **O conflito e a união.**
    - Kael, impulsivo e protetor, reage com indignação ("Vocês colocaram Eldoria inteira em perigo!"), e Thessa responde com o que não sabe ("Nem eu sei o que isso causou, Kael!"). Kael: "Mas escondeu de nós."
    - **Nara**, que desconfiou de Thessa desde a muralha ("Ela sabe mais do que diz.", Cap. 4), é quem segura o grupo: "Chega! Divididos, somos presa fácil." / "Desconfiei dela. Mas ela nunca nos deixou cair." É o arco dela: desconfiada, prática, leal depois que confia.
    - Kael não perdoa por completo: aperta a luva (o tique) e diz "Então vá na frente." A decisão de Kael sobre a Chama continua para o Cap. 10.
14. **O caminho.** A última folha do estojo é um **mapa**: as montanhas do norte em tinta, uma trilha marcada por **pequenos sinais de guardiões** e, no alto, o braseiro do Santuário. Iros: "As marcas dos guardiões levam ao Santuário de Aurin." Na cena 11, de noite, uma **pedra-marco** com o mesmo sinal está no começo da trilha real, ao pé da colina.
15. **Cap. 9 não antecipado.** Sem batalha, sem Rasgados, sem fendas, sem o interior do Santuário no presente. As montanhas aparecem de longe, com neve (o "Santuário Frio" é só sugerido pelo vento frio).
16. **Cor protegida.** O ouro (38–41) aparece só em Ignira e na brasa. Os registros, o sinal dos guardiões, a Chama desenhada no papel, as pedras-marco e a janela de grupo **nunca** usam esses índices. O vermelho da lua desenhada é pigmento (como o do friso do Cap. 7), não luz.

## 1. Três estruturas candidatas

**A. O julgamento.** O capítulo como um tribunal de jogo: uma "batalha por turnos" de palavras, Kael e Thessa em lados opostos, menus de ACUSAR / RESPONDER, barras de CONFIANÇA. Fala a língua do gênero e é memorável, mas transforma uma ferida em placar e **antecipa a gramática de batalha** do Cap. 9; e põe Thessa na posição de inimiga, que o brief proíbe.

**B. O livro aberto.** Tudo contado pelas folhas do registro, página por página (cada cena uma folha, os personagens só em retratos nas margens). É limpo e original, mas tira os quatro da cena justamente no capítulo em que eles mais precisam se olhar; a briga ficaria em texto.

**C. A folha rasgada e o grupo partido.** Duas linhas que se espelham:
- **o papel** (cenas 2, 3, 6 e 9): o registro vai sendo lido, um pedaço por vez, até o rasgo no meio da história e, por fim, o mapa;
- **o grupo** (cenas 1, 4, 5, 7, 8, 10 e 11): a confiança se rasga no mesmo lugar e é costurada, não perfeitamente. A **janela de GRUPO** do jogo é o termômetro: o nome de Thessa **apaga por degraus de paleta** durante a briga e volta **no topo da lista** quando ela decide guiar.

A estrutura A entra como **um** quadro (o confronto em perfil travado, cena 4); a B entra nas inserções de folha (cenas 2, 3, 9) e no plano-assinatura (cena 6).

**Escolha: C.** É a forma do tema: a mentira e a verdade de Thessa são *a mesma folha* — o sol do escudo é a assinatura do registro; o que falta na história (quem queriam salvar) é o mesmo que falta entre eles. Abertura, final e forma da trilha saem disso:
- **Abertura:** a luva de forja de Kael apertando, em silêncio, sob a estátua sem rosto. A dúvida do Cap. 7 continua no corpo dele.
- **Final:** os quatro **de costas**, de noite, no começo de uma trilha real, e a câmera sobe até as montanhas do norte com neve. Thessa está **na frente** (pela primeira vez na série, ela guia).
- **Trilha: a nota falsa e o uníssono.** O motivo da Chama é cantado pela voz de Thessa (a trompa do Cap. 4). Na mentira, a quarta nota sai **errada** (fora do modo) e tudo corta para o silêncio. Na confissão, a trompa toca o motivo **certo**, sozinha. Na briga, as vozes de Kael e Thessa tocam o mesmo motivo **em tons diferentes**; Nara segura **uma nota comum** (a dominante), e no fim os quatro tocam **em uníssono** pela primeira vez, ainda parando na dominante.

## 2. Logline e arco

**Logline:** na cripta onde descobriram a verdade sobre Aurin, os quatro acham os registros dos guardiões e a prova de que o apagamento da Chama foi planejado. A assinatura da folha é o sol do escudo de Thessa. Ela mente uma vez, é desmentida pelo próprio escudo e conta a verdade: sua família ajudou a apagar a Chama para salvar alguém que ela não sabe quem é. O grupo quase se parte; Nara o segura, Iros acha o caminho e Thessa decide guiá-los até o Santuário.

- **Situação:** Kael não sabe mais o que estão salvando.
- **Virada 1:** os registros; "Foi planejado!"; o sinal de centro vazio é o do escudo.
- **Centro:** "Não." (a mentira); a linhagem; "Os meus ajudaram a apagar a Chama."; os pedaços daquela noite e o rasgo.
- **Virada 2:** a briga; o nome de Thessa apaga na janela de grupo; Nara entre os dois.
- **Final:** o mapa; "Esconder foi escolha minha. Guiar vocês também será."; Thessa no topo da lista; a trilha ao norte.

## 3. Referências de direção (próprias do tema)

1. **A cena da carta em *Atonement* (Joe Wright, 2007).** *Aprender:* um documento escrito como objeto físico que decide o destino das pessoas; o som do papel e da tinta como ritmo; a câmera que lê junto com o personagem e para numa palavra. *Não tomar:* nenhuma personagem, cena, figurino, máquina de escrever, música ou tomada do filme.
2. **A ruptura do grupo em Amon Hen, em *O Senhor dos Anéis: A Sociedade do Anel* (Peter Jackson, 2001).** *Aprender:* a quebra de confiança dentro de um grupo que viaja junto; a distância física entre os personagens como medida da ruptura (o quadro que se abre entre eles); a confissão de quem falhou, dita em poucas palavras; e a decisão de seguir adiante, menor e mais consciente. *Não tomar:* nenhum personagem, lugar, figurino, frase, música ou tomada do filme.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Interface do jogo como narração** (§8 "a greyed-out name") | 7, 8, 10 (**assinatura do arco**) | A janela de GRUPO com os quatro nomes. Na briga, o nome THESSA e as barras dela **apagam por degraus de paleta** (branco → claro → prata → aço) e a linha fica cinza. Na decisão, a linha dela **sobe para o topo** da lista e aparece "THESSA GUIA O GRUPO". |
| **Segurar o quadro enquanto a paleta muda** (§6 "hold while the palette changes") | 4 | Na palavra "Não.", o quadro travado do confronto escurece **um degrau inteiro** (`DARK`) e assim fica até o fim da cena: a mentira como perda sem movimento. A interface fica na tabela normal. |
| **Mudança de era / profundidade de cor como tempo** (§3, §8) | 2, 3, 6, 9 | Os registros e os fragmentos daquela noite passam por uma **tabela de tinta sépia** (luminância → 6 tons de pergaminho, `INK`). O vermelho do pigmento da lua sobrevive. Fora das folhas, a cripta continua na paleta cheia (apresentação com duas tabelas e escolha por pixel). |
| **Fragmentos rasgados (o plano-assinatura)** (§5 transições do meio; §8 "save files as memory" como gramática de arquivo) | 6 | Os pedaços da folha chegam um por um sobre a pedra escura, com borda rasgada em pixels, cada um animado em poucos quadros (4–8 fps, como desenho de tinta). O último pedaço **não chega**: fica o vazio com a borda rasgada, no lugar de quem queriam salvar, durante um **silêncio real**. |
| **Match cut por posição** (§8 "protected colour match cut"; §9 "both screen positions computed") | 3 | O último sinal da folha (centro vazio) e o sol do escudo de Thessa ocupam **a mesma posição de tela**; o corte troca a tinta pelo aço. |
| **Mão-cursor como narração** (§5 "a hand cursor bobs") | 9 | A mão-cursor do jogo segue a trilha do mapa de marca em marca; cada marca acende por índice (`LIGHT`), sem ouro, até o sinal do Santuário. |
| **Rolagem lateral com parallax** (§6) | 2 | A parede de nichos passa da esquerda para a direita, com colunas e raízes em primeiro plano; Iros lê os glifos andando. |
| **Inclinação em pixels inteiros** (§6) | 1 (↓), 9 (↑), 11 (↑) | 1: do rosto liso da estátua até Kael sentado no pedestal. 9: o mapa, do vale até o Santuário. 11: dos quatro de costas até as montanhas do norte. |
| **Visão de costas no limiar** (§6) | 11 | Os quatro diante da trilha, Thessa à frente. |
| **Caixa de diálogo como legenda, digitada** (§4) | todas | Narração sem retrato; personagens com retrato 32×32 e blips próprios; Thessa em moldura de pedra, com expressões que mudam fala a fala (desvia, contida, firme, decidida). |
| **Luz por índice e cor protegida** (§2, §3) | 1, 4–8, 10, 11 | A cripta à luz de Ignira (desembainhada na cena 1, depois a brasa embainhada); o resto do cenário escurece por degraus conforme a distância. A brasa é o único ouro no geral noturno. |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (compasso de 2 s); cortes em meio compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~186 e 236; abaixo dela o mundo continua, sem informação essencial. Nada importante à direita acima de y 150 fora das janelas (coluna de ícones do Shorts).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–9 | **O que estamos salvando** | Escuro da cripta; a câmera **desce** do rosto liso da estátua de Aurin até Kael sentado no degrau do pedestal, de lado, com Ignira desembainhada atravessada nos joelhos (a lâmina é a luz). A luva aperta o próprio pulso (o tique). Nara, Iros e Thessa ao fundo, no escuro. Título "A MENTIRA DE THESSA · CAPÍTULO 8". | Inclinação para baixo em pixels inteiros; termina em médio fixo | A dúvida do Cap. 7 no corpo de Kael | Silêncio de pedra, gota, couro rangendo; o motivo em **pulso 25 %**, 2 notas e para |
| 2 | 9–19 | **Os registros** | **Rolagem para a direita** pela parede de nichos vazios; Iros anda lendo; para num nicho e **toca uma fileira de glifos** (acendem por índice). A pedra do fundo desliza: um estojo de pedra com rolos. **Inserto de folha** (tela cheia, tabela sépia): lua vermelha, montanhas, o braseiro, a Chama riscada. | Rolagem lateral com parada → inserto fixo | A investigação; o registro como objeto | Passos com eco, dedo na pedra, gaveta de pedra arrastando, papel; arpejo de triângulo (Iros) |
| 3 | 19–29 | **Os sinais** | A câmera **desce pela folha** até a fileira de sinais dos guardiões. O último: **centro vazio**. **Match cut** para o sol do escudo de Thessa, na mesma posição de tela; a mão dela cobre o sol. Plano dos quatro: Nara olha o escudo. | Inclinação para baixo na folha → match cut → médio | A descoberta dos símbolos; o reconhecimento | Papel; o corte troca o raspar do papel pelo tinido do aço; a **trompa de Thessa** entra baixa |
| 4 | 29–38 | **O confronto** | Kael se levanta e vai até Thessa: **perfil travado**, Kael à esquerda, Thessa à direita, a folha na mão dele entre os dois. Kael pergunta. Thessa desvia o rosto: **"Não."** O quadro escurece **um degrau** e fica assim. Narrador. Kael ergue a folha ao lado do escudo: o mesmo sol. "Chega de segredos." | Perfil travado (um quadro só), hold com troca de paleta | A mentira; Kael confronta | A trompa toca o motivo e **erra a quarta nota**; corte seco: **silêncio real** (~32,8–33,9 s); depois só um pedal grave |
| 5 | 38–48 | **A linhagem** | **Frontal** de Thessa, os outros três de costas em primeiro plano. Ela solta a lança, ajoelha e **pousa o escudo no chão com o sol virado para eles**. As expressões mudam: desvia → contida → firme. | Frontal fixo sobre os ombros | A verdade dita de frente | A trompa sozinha toca o motivo **certo**, lento, sem acompanhamento; o escudo na pedra (tinido grave) |
| 6 | 48–62 | **Pedaços daquela noite** | Thessa: "Os meus ajudaram a apagar a Chama." A câmera **desce para o chão de pedra** e os **pedaços rasgados da folha** chegam um por um (tabela sépia, animação de tinta a 4–8 fps): a lua vermelha; figuras encapuzadas subindo a trilha; mãos em círculo sobre o sinal dos guardiões; o braseiro sozinho, a Chama baixando, a fumaça subindo. O último pedaço **não chega**: fica o rasgo, preto, com a borda irregular. "Salvar quem?" — **silêncio real** — "Eu não sei." | Fixo sobre a mesa de pedra; os pedaços deslizam | **Plano-assinatura:** a história com um buraco no lugar de alguém | Papel; música em baixa fidelidade (mono, 4 bits, taxa baixa), com buracos de silêncio no ritmo dos pedaços; **silêncio real** (~59,0–60,2 s) no rasgo |
| 7 | 62–72 | **O conflito** | Geral da cripta: Thessa junto do escudo, à direita; Kael anda para longe dela, até a escada, à esquerda. A câmera **corre para a esquerda** com ele. A **janela de GRUPO** no terço de cima: o nome THESSA **apaga por degraus**. | Panorâmica para a esquerda; janela no terço de cima | A ruptura dita pelo jogo | As vozes de Kael (pulso) e Thessa (trompa) tocam o motivo **em tons diferentes** (meio tom); bumbo de ruído seco |
| 8 | 72–81 | **Nara entre os dois** | Médio fixo de perfil: Kael à esquerda, de costas para Thessa; **Nara entra no meio**, de braços abertos, o arco baixo. Na última fala dela, Kael aperta a luva e olha para trás. A linha cinza de Thessa **para de apagar** (fica no degrau prata). | Médio fixo com entrada pela direita | A união preservada | A voz de Nara (pulso 12,5 %) segura **a dominante (Ré)**, nota comum aos dois tons; o choque se dissolve nela |
| 9 | 81–91 | **O mapa** | Iros desenrola o último rolo no chão. **Inserto de tela cheia** (tabela sépia): o mapa das montanhas do norte. A câmera **sobe** pelo mapa enquanto a **mão-cursor** segue a trilha de marca em marca; cada marca acende por índice, até o braseiro do Santuário no alto. | Inclinação para cima no mapa, com o cursor | A forma de chegar ao Santuário | O arpejo de Iros acelera em marcha; um blip de cursor por marca |
| 10 | 91–100 | **Thessa guia** | Médio fixo: Thessa se levanta, prende o escudo nas costas, pega o mapa e encara Kael. Kael aperta a luva, hesita, e cede. A janela de GRUPO: a linha de Thessa **volta à cor** e **sobe para o topo**; mensagem **THESSA GUIA O GRUPO**. | Fixo com a janela no terço de cima | A responsabilidade assumida | **Os quatro em uníssono** no motivo, pela primeira vez, parando na dominante; J-cut do vento das montanhas no fim |
| 11 | 100–115 | **Rumo ao norte** | Noite estrelada no alto da colina. Os quatro **de costas**, pequenos, Thessa na frente, junto de uma **pedra-marco** com o sinal dos guardiões. A câmera **sobe** pelo céu até as **montanhas do norte**, com neve pálida e a trilha de marcos subindo. A brasa de Ignira é o único ouro. Pergunta; vinheta. | De costas no limiar → inclinação para cima → geral fixo | A partida; o caminho revelado | Vento frio, passos no capim; marcha em uníssono que baixa para o pad grave; nada melódico na faixa da voz depois da pergunta |

**Plano-assinatura:** cena 6. Os pedaços da folha chegam à pedra, cada um com uma parte daquela noite, e o último não chega: fica um buraco rasgado no lugar de quem queriam salvar, e o silêncio.

**Movimentos de câmera:**
- 1: inclinação para baixo;
- 2: rolagem à direita e inserto;
- 3: inclinação para baixo na folha e match cut;
- 4: perfil travado;
- 5: frontal fixo;
- 6: fixo, com os pedaços deslizando;
- 7: panorâmica à esquerda;
- 8: médio fixo;
- 9: inclinação para cima no mapa;
- 10: fixo com interface;
- 11: de costas e inclinação para cima.

Nenhuma direção de movimento se repete em duas cenas seguidas (1 e 3 descem, com a 2 lateral no meio; 9 e 11 sobem, com a 10 fixa no meio).

## 6. Falas e beat sheet (rascunho; ajustar às tomadas reais)

Âncoras de início em `tools/plano.py` (fonte única); texto em `lines.json`. N = narrador.

| Cena | Âncora | Quem | Fala |
|---|---|---|---|
| 1 | 0,3 | N | "Depois de conhecer o segredo de Aurin, Kael não conseguia descansar." · título 1,2–5,6 |
| 1 | 5,0 | Kael | "Se a Chama é ela… o que viemos salvar?" |
| 2 | 9,3 | Iros | "Este nicho tem os glifos da porta!" |
| 2 | 12,1 | N | "Dentro, havia registros antigos dos guardiões." |
| 2 | 15,3 | Iros | "Lua vermelha. Chama apagada. Foi planejado!" |
| 3 | 19,3 | N | "O apagamento da Chama não tinha sido um acaso." |
| 3 | 22,5 | Iros | "Os sinais dos guardiões… e este, de centro vazio." |
| 3 | 26,3 | Nara | "É o sol do seu escudo, Thessa." |
| 4 | 29,3 | Kael | "Sua família era dos guardiões?" |
| 4 | 32,0 | Thessa | "Não." (**a mentira**) |
| 4 | 34,0 | N | "Thessa mentiu. E todos perceberam." |
| 4 | 36,4 | Kael | "Chega de segredos." |
| 5 | 38,6 | Thessa | "Minha família vem dos guardiões do Santuário." |
| 5 | 42,6 | Thessa | "Eu escondi. Tive medo de perder a confiança de vocês." |
| 6 | 48,4 | Thessa | "E tem algo pior. Os meus ajudaram a apagar a Chama." |
| 6 | 52,6 | N | "Thessa só conhecia pedaços daquela noite." |
| 6 | 55,7 | Thessa | "Queriam salvar alguém." |
| 6 | 57,9 | Kael | "Salvar quem?" · silêncio real · o rasgo |
| 6 | 60,4 | Thessa | "Eu não sei." |
| 7 | 62,3 | Thessa | "Eu estava na muralha. Não sei quem foi, nem como." |
| 7 | 65,9 | Kael | "Vocês colocaram Eldoria inteira em perigo!" |
| 7 | 69,2 | Thessa | "Nem eu sei o que isso causou, Kael!" |
| 8 | 72,3 | Kael | "Mas escondeu de nós." |
| 8 | 74,1 | Nara | "Chega! Divididos, somos presa fácil." |
| 8 | 77,3 | Nara | "Desconfiei dela. Mas ela nunca nos deixou cair." |
| 9 | 81,3 | Iros | "Esperem! O último registro é um mapa." |
| 9 | 84,3 | Iros | "As marcas dos guardiões levam ao Santuário de Aurin." |
| 9 | 88,2 | Kael | "Lá, vamos ver o que aconteceu." |
| 10 | 91,4 | Thessa | "Esconder foi escolha minha. Guiar vocês também será." |
| 10 | 95,8 | Kael | "Então vá na frente." · mensagem THESSA GUIA O GRUPO (≥ 2,8 s) |
| 11 | 100,6 | N | "Naquela noite, os quatro partiram rumo às montanhas do norte." |
| 11 | 107,2 | N | **Pergunta:** "E você, perdoaria uma mentira contada por medo?" |

Cuidados de ASR já conhecidos (memórias dos Caps. 4–7):
- nada de "Parem", "Esperem" ou "Olhem" na voz de Nara (Thalita); "Esperem!" fica com Iros (Giuseppe), a testar na tomada;
- sem "lh" crítico em Kael e Nara;
- "Eldoria" pode virar "a aldoria" na mix: diagnosticar por stem antes de declarar alternativa;
- blips de texto baixos.

## 7. Mapa de cues e partitura

120 bpm, **sol dórico** (a série sobe um tom por capítulo: … ré♯, fá → **sol**).
- **Motivo da Chama:** Sol–Si♭–Dó–Ré · Fá–Ré; dominante = Ré.
- **Vozes da série:** Kael (pulso 25/50 %), Iros (arpejo de triângulo), Nara (staccato de pulso 12,5 %), **Thessa (trompa de pulso 50 % grave em oitavas, Cap. 4)**.
- **Eco 16-bit** no presente: taps ~190/330 ms, realimentação 0,35, passa-baixa no laço.
- **Forma: a nota falsa e o uníssono.**
  1. **Cenas 1–3:** fragmentos do motivo no pulso de Kael; o arpejo de Iros na investigação; a trompa entra baixa no match cut do escudo.
  2. **Cena 4, a mentira:** a trompa toca Sol–Si♭–Dó–**Ré♭** (a nota errada, fora do modo) na palavra "Não." e **tudo corta**: silêncio real. Depois, só pedal.
  3. **Cena 5, a verdade:** a trompa toca o motivo **certo**, lento, sozinha.
  4. **Cena 6, os pedaços:** o motivo em **baixa fidelidade** (mono, 4 bits, taxa baixa: a era do papel), com **buracos de silêncio** em que cada pedaço falta; **silêncio real** no rasgo.
  5. **Cena 7, a briga:** Kael em sol dórico e Thessa em **lá♭** dórico, ao mesmo tempo (bitonal), com bumbo seco.
  6. **Cena 8, Nara:** a voz dela segura **Ré** (dominante de sol, nota comum); a trompa desce meio tom e se junta.
  7. **Cena 9:** o arpejo de Iros vira marcha.
  8. **Cena 10:** **os quatro em uníssono** no motivo, pela primeira vez na série, parando em Ré.
  9. **Cena 11:** marcha baixa e vento; o motivo uma última vez **na dominante (Ré) sem resolver**; pad grave (passa-baixa 260 Hz) sob a pergunta e a vinheta.

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–5 | 1 | Pedal grave em sol; 2 notas do motivo e para, duas vezes |
| 5–10 | 2 | Arpejo de triângulo (Iros) em sol dórico; gaveta de pedra como percussão |
| 10–15 | 3 | Arpejo; no match cut, a trompa entra em notas longas |
| 15–19 | 4 | Trompa: motivo com a nota errada → **silêncio real** → pedal |
| 19–24 | 5 | Trompa sozinha, motivo certo, lento |
| 24–31 | 6 | Motivo em baixa fidelidade, com buracos; **silêncio real** no rasgo; pedal |
| 31–36 | 7 | Bitonal: Kael em sol × Thessa em lá♭; bumbo seco |
| 36–41 | 8 | Nara segura Ré; o choque se dissolve |
| 41–46 | 9 | Marcha: arpejo de Iros em colcheias, baixo de triângulo |
| 46–50 | 10 | Uníssono dos quatro, para em Ré |
| 50–58 | 11 | Marcha baixa, vento; motivo final em Ré; pad grave sob a pergunta e a vinheta |

**Silêncios reais (zero digital em todos os stems):** (a) cena 4, logo depois de "Não."; (b) cena 6, no rasgo, entre "Salvar quem?" e "Eu não sei.".

**Som como transição:**
- L-cut do papel rasgando do fim da cena 5 para os pedaços da cena 6;
- J-cut do vento frio das montanhas no fim da cena 10, antes do corte para a noite;
- o tinido do escudo no match cut da cena 3 (o papel vira aço).

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Cripta silenciosa, gota | Couro da luva rangendo, a lâmina na pedra | Fragmentos do motivo |
| 2 | Cripta com eco | Passos, dedo na pedra, glifos (brilho curto), gaveta de pedra, rolos de papel | Arpejo de Iros |
| 3 | Cripta | Papel desenrolando, tinido do aço no corte, couro do escudo | Arpejo; trompa |
| 4 | Cripta | Passos de Kael, papel erguido, a armadura de Thessa ao virar | Trompa com a nota errada; silêncio real; pedal |
| 5 | Cripta | Lança na pedra, joelho, escudo pousado (tinido grave) | Trompa sozinha |
| 6 | Cripta abafada | Papel rasgando (**o som orgânico único**, sem chip), papel deslizando a cada pedaço; batimento de brasa na pista | Motivo em baixa fidelidade com buracos; silêncio real |
| 7 | Cripta | Passos de Kael se afastando, blips da janela, degrau de apagar | Bitonal + bumbo |
| 8 | Cripta | Passos de Nara, arco, couro da luva | Nara segura Ré |
| 9 | Cripta | Rolo desenrolando no chão, blips do cursor por marca | Marcha de Iros |
| 10 | Cripta → vento frio (J-cut) | Fivela do escudo, papel dobrado, janela e mensagem | Uníssono |
| 11 | Vento frio na colina, capim | Passos no capim, capa | Marcha baixa; pad grave |

Mix (canal/QUALITY):
- música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB abaixo, ambiência 20–24 dB abaixo;
- ducking com ataque ~150 ms e liberação ~400 ms;
- vinheta com `music_envelope` e `add_outro_sounds` oficiais (assinatura a −11,5 dB, memória da série);
- fim planejado contra o problema de LRA/ASR (memória `master-lra-asr`): pad grave nos últimos ~7 s e nada melódico na faixa 300–600 Hz depois da pergunta;
- blips de texto baixos (memória do Cap. 6).

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4), na fonte própria da série (capital de 7 px = 42 px na tela). Digita na velocidade de cada fala e mostra ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s) e ≥ fala + 0,3 s.
- **Retratos e molduras:** narração sem retrato; Kael, Nara e Iros em moldura azul; **Thessa em moldura de pedra**, com expressão por fala (desvia na mentira; contida na confissão; firme na briga; decidida na decisão). Kael com uma expressão nova de **raiva** (sobrancelha baixa, dentes), só por objeto de expressão, sem mudar o rig.
- **Janela de GRUPO** (y_fb ≥ 46, terço de cima): quatro linhas com nome e HP; legível a 270 px (fonte da série). Mensagem de sistema **THESSA GUIA O GRUPO** na janela fina, ≥ 3 s.
- Os glifos e a escrita dos registros são **escrita do mundo, não texto para ler** (como os glifos da porta no Cap. 7). Tudo o que o espectador precisa entender é dito na caixa.
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela.
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, perdoaria uma mentira contada por medo?"** (47 caracteres; ligada ao centro do capítulo, sem resolver se o grupo perdoou). Vinheta: `plan.mjs --total 115` → `t0 = 112`. A pergunta é a última fala, com ≥ 4,2 s de leitura antes da vinheta (âncora 107,2 s). Com 3 linhas ela desce até y_fb ≈ 173: no quadro final, entre y 99 e 173 fica só o céu estrelado; as montanhas ficam acima de y 96 e os quatro, a pedra-marco e a brasa abaixo de y 178.

## 11. Continuidade criada neste capítulo (registrar em `CONTINUIDADE.md`)

- **Quando:** a mesma manhã do fim do Cap. 7, na cripta; o grupo sai na noite seguinte (tempo comprimido), sem luz vermelha.
- **Os registros dos guardiões:** num nicho da cripta com a fileira de glifos da porta, um estojo de pedra com rolos. Uma folha mostra a lua vermelha, o braseiro e a Chama riscada: **o apagamento foi planejado**. Quem escreveu, quando e quem provocou o eclipse: em aberto.
- **Os sinais dos guardiões** assinam a folha; o último tem o **centro vazio**, o mesmo sol do escudo de Thessa: **é o sinal da família dela**. O significado do centro vazio: em aberto.
- **A mentira de Thessa** (a única da temporada): "Não." à pergunta de Kael sobre a família. Desmentida pelo próprio escudo; ela não mente de novo.
- **A verdade:** a família de Thessa descende dos guardiões do Santuário; ela escondeu por medo de perder a confiança do grupo; **membros da família dela ajudaram a apagar a Chama, para salvar alguém**.
- **O que ninguém sabe (em cena):** quem participou, como foi o ritual, **quem queriam salvar** (o rasgo da folha), o que isso causou e como Thessa soube do motivo. Ela estava na muralha naquela noite (Cap. 1).
- **Cânone de bastidor (decisão do usuário em 2026-11-11, ainda não revelado):** a pessoa que os guardiões queriam salvar é **Aurin** — apagaram a Chama para libertá-la. Revelar no Cap. 9. Pista do Cap. 8: a luz de Ignira pulsa uma vez em "Queriam salvar alguém.".
- **O grupo:** Kael reage com indignação ("Vocês colocaram Eldoria inteira em perigo!"); Nara segura a união e diz que desconfiou de Thessa, mas que ela nunca os deixou cair; Kael não perdoa por completo ("Então vá na frente.").
- **O mapa:** o último rolo mostra a trilha dos guardiões até o Santuário de Aurin, marcada com pequenos sinais; uma pedra-marco real começa a trilha ao norte da colina. Iros leva o mapa; Thessa guia.
- **A janela de GRUPO:** Thessa passa ao **topo** da lista ("THESSA GUIA O GRUPO").
- **Não aparecem:** Ignira falando, o Arauto, Rasgados, fendas, o interior do Santuário no presente, Odrin e Lia.

## 12. Referências novas da série

Sem alterar os dezessete módulos existentes de `serie/`, acrescentar:
- **`serie/registros.js`:**
  - `INK` / `LUT_INK`: a tabela de tinta sépia por luminância (6 tons de pergaminho; o vermelho do pigmento e o ouro ficam);
  - `sunInk()`: o sinal dos guardiões em tinta, com a **mesma geometria** de `sunRing()` (com chama ou com o centro vazio);
  - `parchment()`: folha de pergaminho com fibras, manchas e borda gasta;
  - `inkGlyphs()`: linhas de escrita dos guardiões em tinta (os mesmos glifos 3×3 da porta);
  - `scroll()` / `scrollCase()`: rolo fechado e o estojo de pedra; `drawer()`: a gaveta do nicho;
  - `tornMask()`: borda rasgada determinística em pixels, para os pedaços da folha e o rasgo;
  - `hooded()`: figura encapuzada sem rosto, em tinta (só silhueta);
  - `markerStone()`: pedra-marco com o sinal dos guardiões;
  - `partyWin8()`: janela de GRUPO com ordem animada e uma linha que apaga por degraus;
  - `EXPR8`: expressões novas por objeto (Kael com raiva; Thessa envergonhada).
- **`serie/sheet8.js`:** folha `?sheet=13` (os registros: folha, sinais com e sem centro, rolos, estojo, pedaços rasgados, mapa, pedra-marco, janela de grupo nos degraus).

Copiar para `eldoria-temporada/serie/` só na entrega, com os hashes em `REFERENCIA-VISUAL.md`. A cripta, as folhas desenhadas, os fragmentos daquela noite, o mapa e a colina à noite são **composição** do capítulo, em `src/world.js`.

## 13. Depois do DEMO.md — "não é o demo de novo"

`DEMO.md` só foi lido depois das seções 0–12 fechadas e do storyboard aprovado pelo usuário ("Aprovar e produzir", 2026-11-11). O que a leitura mostrou e o que mudou:
- **O nome apagado na janela de grupo** é exatamente o recurso que o demo usa para dizer **morte** sem palavras. Aqui o mesmo gesto significa outra coisa: a confiança que se perde **e volta**. O nome não some (fica no degrau de aço, não vira "- - -"), Nara faz a linha voltar um degrau e, no fim, ela **sobe ao topo** da lista. O sentido é o oposto do demo (morte → liderança). Mantido, com essa diferença registrada.
- **Segurar o quadro enquanto a paleta muda:** o demo derruba a paleta **um nível por batida** até o cinza, com a música perdendo camadas. Aqui é **um único degrau**, na palavra "Não.", e a luz de Ignira **encolhe**; o resto da cena não se recupera (a mentira fica no quadro até o corte). Sem colapso em cascata e sem inundação de cor depois.
- **De costas no limiar** é o clímax do demo (cor inundando a partir do herói). Aqui é o **final**, de noite e sem nenhuma troca de paleta: a revelação é de escala (a câmera sobe até as montanhas), não de cor.
- **Som orgânico único:** o demo usa a respiração do herói; o Cap. 7 usou a de Aurin. Para não repetir, o único som orgânico deste capítulo é **o papel rasgando** (não sintetizado em chip, sem esmagamento de bits) no corte para os pedaços da cena 6.
- **Eras de cor:** o demo as usa para a memória do herói. Aqui a tabela de tinta é o **papel** (um documento incompleto), não uma lembrança; e o buraco no meio é a informação que falta, não uma perda pessoal.

| Aspecto | Demo | Capítulo 6 | Capítulo 7 | Este capítulo | ≠ demo? | ≠ Caps. 6/7? |
|---|---|---|---|---|---|---|
| Estrutura | Herói sozinho lembra o companheiro em três eras de cor e abre a porta | Escala crescente (estrada → vila → céu) | Descida como viagem no tempo | **A folha rasgada e o grupo partido**: duas linhas que se espelham (o registro lido aos pedaços × a confiança que se rasga e é costurada) | Sim | Sim |
| Abertura | Rolagem longa por colunata, herói pequeno andando | Caminhada lateral ao meio-dia | Panorâmica sobre a vila sem fumaça | **Inclinação para baixo** da abóbada escura pelo rosto liso da estátua até Kael sentado, apertando a luva | Sim | Sim |
| Plano-assinatura | Inclinação pela porta; cor inundando | O Arauto surge das nuvens por troca de tabela | A pessoa que vira a fronteira | **Os pedaços da folha chegando à pedra, e o do centro que não chega** (o rasgo no lugar de quem queriam salvar), em silêncio real | Sim | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação ↑ → limiar | Travelling → contra-plongée → … → geral | Panorâmica ← → inserto → … → inclinação ↓ na memória → geral do alto | Inclinação ↓ → rolagem → → inclinação ↓ na folha + match cut → perfil travado → frontal → de cima → panorâmica ← → fixo → inclinação ↑ no mapa com cursor → fixo → de costas + inclinação ↑ | Parcial (rolagem lateral e de costas são gramática comum; a ordem e os insertos de documento são próprios) | Sim |
| Forma da trilha | Camadas caem, silêncio, banda volta com a cor, final resolve | Diálogo de dois motivos | A canção que vira uma nota | **A nota falsa e o uníssono**: o motivo errado na mentira → silêncio → a trompa certa sozinha → baixa fidelidade com buracos → bitonal (mesmo motivo, meio tom de distância) → nota comum de Nara → os quatro em uníssono, sem resolver | Sim | Sim |
| Final | Cartão CONTINUE | Caixa muda de Ignira na ponte | Os quatro parados ao redor da estátua | **Os quatro de costas na crista, à noite, Thessa à frente**; a câmera sobe até as montanhas do norte | Parcial (o demo tem um limiar de costas no clímax, não no final) | Sim |

**Resultado:** contra o demo, 4 aspectos diferem e 2 são parciais. Contra os Caps. 6 e 7, os 6 diferem. A comparação visual está em `comparacao.jpg`.

**Técnicas aprendidas no DEMO.md e usadas como técnica, não como composição:** mapeamento por luminância com gama 0,8 (tabela de tinta); luz por degraus de índice; fachos em xadrez 50 % com borda de 25 %; deslize de janelas em 0,3 s; cursor que balança a 4 fps; silêncio com caudas de eco cortadas. O motor da série já as implementa.

## 14. Riscos

- **A mentira não ser percebida:** a palavra "Não." é curta; o quadro escurece um degrau, a trompa erra a nota e corta, e o narrador diz. Três sinais, sem exagero.
- **Thessa parecer vilã:** nenhum contra-plongée sobre ela, nenhuma cor do Avesso nela, retratos com expressões de vergonha e firmeza, não de desprezo; a decisão final é dela.
- **Os fragmentos "inventarem história":** só silhuetas sem rosto, sem números nem nomes; o braseiro sem ninguém; a pessoa a salvar é um rasgo.
- **Ouro fora de lugar:** a Chama desenhada no papel, a lua, os sinais e as pedras-marco nunca usam 38–41. Medir com `goldcheck` por índice.
- **A janela de grupo disputar com a caixa:** ela fica no terço de cima (y 46–92) e a caixa embaixo; nada de ação importante atrás dela.
- **Leitura da folha a 270 px:** os glifos são textura; os sinais ficam grandes (raio ≥ 9 px de framebuffer no inserto).
- **Fim da mix:** silêncio antes da pergunta seguido de pad grave; nada melódico depois da pergunta.
- **ASR:** "Não." curto; "Eldoria" na mix; "Esperem" de Iros. Diagnosticar antes de declarar expectativa alternativa.

## 16. Pontos para a aprovação do storyboard

1. **A mentira em cena** (§0.5): Thessa nunca mentiu antes (Caps. 4 e 7 eram evasão), então a única mentira é o **"Não."** da cena 4, desmentido pelo próprio escudo.
2. **O sol de centro vazio é o sinal da família de Thessa** entre os guardiões (§0.4); o significado do centro vazio fica em aberto.
3. **Os registros num nicho da cripta** e a folha do "Foi planejado!" (§0.2–0.3), sem dizer quem provocou o eclipse.
4. **Os fragmentos daquela noite** (§0.9): só silhuetas sem rosto; o braseiro sozinho (coerente com o Cap. 1); a pessoa a salvar é **um rasgo**: é Aurin (decisão do usuário), mas isso **não é revelado** neste capítulo; só a luz de Ignira pulsa uma vez em "Queriam salvar alguém." (§0.8).
5. **O que Thessa não sabe:** quem, como, quem queriam salvar, o que isso causou (§0.7).
6. **A janela de GRUPO como termômetro** (Thessa apaga por degraus e depois sobe para o topo: "THESSA GUIA O GRUPO").
7. **Nara segura o grupo**, sem dizer o nome do Arauto (que nenhum personagem conhece).
8. **O mapa e a pedra-marco** ao norte; o fim de noite, sem batalha e sem o Santuário (Cap. 9).
9. A pergunta: "E você, perdoaria uma mentira contada por medo?"
10. Falas provisórias em `ROTEIRO-EDITAVEL.md` (podem ser mudadas antes da voz).

## 15. Ajustes feitos durante a produção

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| A pessoa que tentaram salvar (§0.8) | não definida; não sugerir ninguém | **Aurin** (não revelada no Cap. 8); a luz de Ignira pulsa uma vez em "Queriam salvar alguém." | Decisão do usuário em 2026-11-11, durante a revisão do storyboard |
| Falas iros2 e iros4 | "Lua vermelha. Chama apagada. Foi planejado!" / "Esperem! O último registro é um mapa." | "Lua vermelha, Chama apagada… foi planejado!" / "Aqui! O último registro é um mapa." | iros2 não cabia antes do corte (3,95 s); o ASR ouviu "Sperm" em "Esperem" (voz Giuseppe). Tentativas intermediárias reprovadas no ASR: "Planejado!" sem "foi" virou "Planage Auto" e "Vejam!" virou "Videom" |
| Fala nara2 | "Chega! Divididos, somos presa fácil." | "Divididos, somos presa fácil." | Não cabia com a caixa de kael6 ≥ 1,8 s; também evita repetir o "Chega" de Kael na cena 4 |
| Corte 4→5 e âncoras | corte em 38 s; iros1 9,3 · l02 12,1 · iros2 15,3 · thessa1 32,0 · l04 34,0 · kael3 36,4 · thessa2 38,6 · thessa3 42,6 · kael6 72,3 · nara2 74,1 · nara3 77,3; silêncio da mentira 32,75–33,85 | corte em **39 s**; 9,1 · 11,6 · 15,15 · kael2 29,15 · thessa1 31,83 · l04 33,7 · kael3 37,1 · 39,1 · 42,3 · 72,15 · 74,05 · 76,85; silêncios 32,65–33,65 e 58,95–60,05; thessa6 60,1 | Durações reais das tomadas (narrador lento em l04); caixa ≥ fala + 0,3 s |
| Fim da mix | pad grave sob a pergunta **e a vinheta**; vento até 115 s | música e ambiência cortam em 0,1 s logo depois da pergunta (+0,1 a +0,2 s): sob a vinheta fica **só a assinatura oficial**, depois de uma respiração de silêncio; rasgo com pico limitado | O check oficial reprovou: o ASR da mix masterizada inventava uma fala sobre os sinos da assinatura; causa achada pela emulação exata do master (`validation/audio-review.md`); o true peak passou de −1 dBTP por causa do rasgo |
| Mentira (cena 4) | quadro inteiro escurece um degrau | a luz encolhe e tudo fora do círculo de Ignira escurece um degrau | No storyboard o quadro ficava escuro demais para ler os personagens |
| Mapa (cena 9), cena 11, nicho (cena 2) | picos em grade; montanhas baixas; glifos no nível do chão | picos espalhados com hachura só na sombra; montanhas acima de y 98 e vale escuro sob a pergunta; nicho mais alto | Vistos nos quadros de inspeção antes do storyboard |
