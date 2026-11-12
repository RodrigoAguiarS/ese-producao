# TREATMENT — A Última Chama de Eldoria · Capítulo 9: O Santuário Frio

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão:
- do produtor: `AGENTS.md`, `CLAUDE.md`, `PRODUCAO.md`, `config/canal.json` e `config/ambiente.local.json`;
- do Lemo: `AGENTS.md`, `DIRECTOR.md`, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md` e `styles/pixel-rpg/STYLE.md` **inteiro**;
- da série: `../eldoria-temporada/BIBLIA.md`, `CONTINUIDADE.md` (Caps. 1–8, com a correção da v2 do Cap. 1) e `REFERENCIA-VISUAL.md`;
- do Cap. 8: `TREATMENT.md`, `episode.json`, `lines.json`, `ROTEIRO-EDITAVEL.md`, `src/film.js` e `tools/*.py`, estudados como infraestrutura da série; do Cap. 1, o interior do Santuário em `src/world.js` (identidade do lugar) e a folha de contato; as folhas de contato dos Caps. 6 e 8; dos módulos `serie/*.js`, as assinaturas e os trechos usados (rig, poses, Rasgados, fendas, prata, cipó, runa, janelas).

Os dezenove módulos de `serie/` copiados para `src/serie/` conferem com os hashes de `REFERENCIA-VISUAL.md`.

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 9 de 10 (penúltimo), slug `eldoria-capitulo-09`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`), o mesmo dos Caps. 1–8. |
| Formato | 1080×1920, framebuffer indexado **180×320** ×6 por vizinho mais próximo (motor da série). |
| Duração / cenas | **115 s** com a vinheta, **11 cenas** (uma por item da progressão do brief). Vinheta oficial nos últimos 3 s da cena 11 (`t0 = 112`). |
| FPS | **30 fps** (exceção ao STYLE §5, 24 fps): validador oficial da vinheta e `config/canal.json`, como nos Caps. 1–8. Sprites a 8–12 fps, brilhos a 15 fps; câmera em pixels inteiros. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (canal; STYLE §7 cita −14). |
| Vozes | As da série (CONTINUIDADE): narrador `pt-BR-AntonioNeural` −2 Hz; Kael `en-US-BrianMultilingualNeural` +4 Hz; Iros `it-IT-GiuseppeMultilingualNeural` +12 %; Nara `pt-BR-ThalitaMultilingualNeural`; Thessa `pt-BR-FranciscaNeural` −6 % −4 Hz; **Ignira** `pt-BR-FranciscaNeural` −15 % −8 Hz (volta a falar neste capítulo). |
| Diálogos | Prioridade pedida: **24 falas de personagens** (Kael 6, Thessa 7, Nara 4, Iros 4, Ignira 3) e 8 do narrador (inclusive a pergunta). |
| Falas editáveis | `ROTEIRO-EDITAVEL.md` com **todas** as falas por cena (ORIGINAL, NOVO, PRONÚNCIA). A animação lê a timeline e não depende do texto. |
| Storyboard | **Solicitado** ("não pular o storyboard"): planos-chave renderizados com o código real e a folha de modelo do Santuário; **parar e aguardar aprovação** antes da voz e da produção. |
| Thumbnail | **Não gerar** (`thumbnail.png` será inserido pelo usuário). `poster.jpg` continua entregue por exigência dos guias. |
| Biblioteca | Lemo somente leitura. |
| Pesquisa científica | Exceção do usuário para toda a série (Cap. 1): nenhuma afirmação científica; magias, fendas e o Santuário são ficção do mundo de Eldoria (`FACTS.md`). |

### Conflitos e lacunas entre o brief e o cânone (o cânone registrado prevalece)

1. **Tempo e lugar.** O Cap. 8 termina **à noite**, no alto da colina ao norte de Vau-do-Ferro, no começo da trilha de pedras-marco, com **Thessa à frente** (ordem da janela: THESSA · KAEL · NARA · IROS). O Cap. 9 começa **na manhã seguinte**, já na trilha nevada das montanhas do norte (tempo comprimido), e chega ao Santuário **ao entardecer**. Thessa guia com o mapa (ela o pegou na cena 10 do Cap. 8).
2. **Consequências do Cap. 8 (item 1 do brief).** Kael aceitou seguir Thessa **sem perdoar por completo**. A tensão aparece em duas falas ("Você ainda nos deve muitas respostas, Thessa." / "Eu sei. Por isso vou na frente.") e na distância física: Kael anda por último, separado. Nara, que segurou o grupo no Cap. 8, corta a briga com praticidade. A reconciliação **não é falada**: acontece na batalha, quando Kael confia a luz ao escudo dela (cena 8). Thessa não mente (a mentira única já aconteceu).
3. **O Santuário de Aurin (bíblia):** nas montanhas do norte, **braseiro de pedra branca** onde ardia a Última Chama, atmosfera fria e silenciosa. Identidade do interior herdada do Cap. 1: salão com **janela redonda de oito raios** ao fundo, colunas de pedra clara, braseiro em cálice sobre **três degraus**, piso em lajes. Acréscimos coerentes com "frio": neve nas cornijas, geada por índice, pingentes de gelo, cinza cinza no braseiro, **nenhuma fumaça**. A fachada é escavada na rocha branca do pico, com a mesma janela redonda (a memória do Cap. 7 mostrou o pico onde Aurin se sacrificou "sem santuário ainda": o Santuário foi construído depois, em volta do lugar).
4. **Os guardiões.** As colunas trazem o **sinal dos guardiões** (anel de sol com a chama, Cap. 4) em relevo. Thessa: "Os meus guardavam este lugar." (verdade: a família dela descende dos guardiões, Cap. 8). Nenhum guardião aparece, nenhum corpo, nenhum registro novo; quem participou do apagamento continua em aberto.
5. **A instabilidade entre os mundos (itens 6–8).** Sem regra nova, só as já registradas: as camadas ocupam os mesmos lugares e a separação está fina (Cap. 5); fendas abrem sob luz vermelha (§2.2). No Santuário, onde a Chama ardia, a parede está mais fina do que em qualquer lugar: **a janela redonda pulsa entre os dois céus** — o crepúsculo estrelado de Eldoria e o céu de sangue do Avesso (Cap. 5). Quando mostra o Avesso, **a luz vermelha entra pela janela**, o salão fica vermelho por tabela (`ECLIPSE_STEPS`) e as fendas abrem no chão onde o facho vermelho toca. Quando volta a Eldoria, há estrelas no vidro. É uma consequência visual do enfraquecimento, não uma explicação nova (a causa do apagamento e quem provocou o eclipse seguem em aberto).
6. **A batalha (o grande confronto do penúltimo capítulo)**, só com ameaças e regras estabelecidas:
   - Rasgados nos **três tamanhos** (14, 24 e 40 px) sobem das fendas; um grande escala uma coluna (Cap. 4: escalam superfícies).
   - **Thessa** — o escudo acende **branco-prata** e **repele** sem desfazer ("REPELIDOS!", Cap. 4).
   - **Nara** — a flecha de seiva faz crescer **cipós que cobrem as fendas**: a folhagem faz sombra, a luz vermelha deixa de tocar o chão e a fenda fecha (aplicação do §2.2 com o verde que "faz crescer e move, mas não fere", Cap. 4). Mensagem "FENDAS COBERTAS!".
   - **Iros** — só age quando a janela mostra **estrelas**: o astrolábio junta a luz delas e o círculo rúnico **prende** o Rasgado grande ("SOMBRA PRESA!", Caps. 2–3; sem estrelas não funciona, Cap. 5).
   - **Kael** — só o ouro de Ignira **desfaz**. Primeiro desfaz o grande preso. Na segunda onda, Thessa ergue o escudo inclinado e Kael mira a luz de Ignira **no aço**: o reflexo dourado varre o salão e desfaz todos ("DESFEITOS!"). O ouro no escudo é a luz que Ignira emite, refletida (cor protegida usada só na luz dela); não é poder novo do escudo.
   - Ferro e aço comuns não ferem (a lança de Thessa não é usada contra as sombras).
   - **HP:** Thessa protege os outros e cai de 44 para 27 (sem ferimento visível); ninguém mais se fere.
7. **O Arauto Rubro: aparição muda na janela (decisão do usuário na revisão do storyboard, 2026-11-11).** Ele não aparece desde o Cap. 6 (no Cap. 7 só foi citado: "Ele não atacou. Só observou." / "Então ele vai voltar."). No fim da cena 11, enquanto o cursor hesita entre REACENDER e LIBERTAR, a silhueta dele — manto de nuvem escurecido por tabela, máscara lisa de vidro negro, coroa de nove espinhos de vidro — surge **na metade vermelha da janela dividida** (do lado do Avesso), por degraus, e some pela coroa. Não fala, não ataca, não gesticula; ninguém o vê comentar nem diz o nome (bíblia §5). Cumpre o "ele vai voltar" sem revelar origem, objetivo ou poder, e deixa à vista o que espera do outro lado da fronteira. No som, o motivo do Arauto (Si–Fá–Mi, sino de vidro) toca uma vez e termina no mesmo Mi em que o motivo da Chama para.
8. **A revelação: queriam salvar Aurin (decisão do usuário em 2026-11-11, registrada no Cap. 8 para ser revelada no Cap. 9).** Não é invenção nova: é o cânone de bastidor que o usuário mandou revelar aqui. Quem revela é **Ignira**, que nunca mente e é a espada de Aurin: "Os guardiões queriam libertar Aurin." Thessa entende só então: "Era ela… que os meus queriam salvar." (no Cap. 8 ela não sabia). Como foi feito, quem participou e se Aurin está de fato livre **não** são ditos.
9. **O sentido do sacrifício e a escolha (itens 10–11).** Ignira: "Se a Chama voltar, ela continua presa." Kael: "E sem a Chama, os dois mundos se tocam." (o que eles já sabem pelos Caps. 5–7: a Chama separa as camadas). Ignira: "Chegou a hora. A escolha é sua." O "Ela ainda espera" do Cap. 7 ganha sentido sem ser explicado: ela espera essa escolha. Nada sobre o que acontece a Aurin em cada caminho.
10. **A escolha não é resolvida.** O capítulo termina com Kael no alto dos degraus, segurando Ignira sobre o braseiro apagado, sob a janela **dividida ao meio** (metade estrelas, metade sangue). O jogo abre o menu **REACENDER · LIBERTAR**; a mão-cursor vai de um lado ao outro, desacelera e **para entre os dois**, sem escolher (STYLE §5: o cursor para quando o personagem hesita). O menu se fecha. A decisão pertence ao Cap. 10.
11. **Ignira fala três vezes**, frases curtas, com a voz da série. A luz dela reage ao Santuário: a brasa pulsa ao entrar no salão e a lâmina acende sozinha junto do braseiro.
12. **Cor protegida.** O ouro (38–41) aparece só em Ignira, na brasa, na luz dela (golpe, reflexo no escudo, faíscas do desfazer). O braseiro, a janela, os sinais dos guardiões e a geada **nunca** usam esses índices. O braseiro continua **apagado** do começo ao fim.

## 1. Três estruturas candidatas

**A. A masmorra.** O Santuário como um calabouço de jogo: mapa de cima com salas, portas que abrem, um chefe no salão final, baú, nível. Fala a língua do gênero, mas reduz o lugar mais sagrado da série a um labirinto genérico e coloca um "chefe" que o cânone não tem (o Arauto não ataca); a escolha final viraria recompensa.

**B. A subida em espelho.** Metade do capítulo sobe a montanha, metade desce ao fundo do salão; cada cena da subida rima com uma da descida (neve × cinza, marcas × sinais). Elegante, mas gasta metade do tempo em viagem e espreme a batalha que o brief pede como centro.

**C. O pulso da janela.** O Santuário tem um relógio: a **janela redonda de oito raios**. Ela aparece congelada na fachada (cena 3), vira o coração da sala (5), começa a **pulsar entre os dois céus** (6), comanda a batalha — vermelho abre fendas, estrelas acendem a runa de Iros (7–8) — e, no fim, para **dividida ao meio**, com Kael de pé exatamente na linha (11). A estrutura do capítulo é a da própria fronteira: Eldoria e o Avesso se alternando cada vez mais rápido até ficarem lado a lado.

A estrutura A entra como **uma** cena (o mapa de cima da subida, cena 2); a B, como a rima entre a trilha de neve do começo e a cinza do braseiro do fim.

**Escolha: C.** É o tema do capítulo em forma de imagem: a escolha de Kael (manter a fronteira ou libertar quem é a fronteira) é a janela dividida. Abertura, final e trilha saem disso:
- **Abertura:** a nevasca na trilha, os quatro subindo em diagonal, Kael por último e afastado; a primeira fala é a ferida do Cap. 8.
- **Final:** Kael de perfil no alto dos degraus, Ignira acesa sobre o braseiro frio, a janela dividida atrás dele e o cursor parado entre REACENDER e LIBERTAR.
- **Trilha: o pulso.** O motivo da Chama (lá dórico) e o mesmo motivo **invertido e abafado** (a gramática do Avesso do Cap. 5) se alternam no ritmo da janela, cortados a cada troca de tabela. Na batalha, as quatro vozes; no reflexo do escudo, o motivo **sobe um tom** (o ouro inundando o salão). No fim, as duas versões soam **ao mesmo tempo**, uma em cada canal, e param juntas na dominante (Mi), sem resolver.

## 2. Logline e arco

**Logline:** guiados por Thessa, os quatro sobem a trilha gelada até o Santuário de Aurin e encontram o braseiro frio. Ali a parede entre os mundos está tão fina que a janela pulsa entre o céu de Eldoria e o do Avesso; as fendas abrem, e só juntos — a prata de Thessa, a seiva de Nara, as estrelas de Iros e o ouro de Kael refletido no escudo dela — eles vencem. Junto do braseiro, Ignira revela que os guardiões queriam libertar Aurin: reacender a Chama a mantém presa. Kael precisa escolher.

- **Situação:** a confiança ainda rachada; a subida.
- **Virada 1:** o Santuário, frio e silencioso; o braseiro apagado.
- **Centro:** a janela pulsa; as fendas; a grande batalha; Kael confia a luz ao escudo de Thessa.
- **Virada 2:** "Os guardiões queriam libertar Aurin."; "Se a Chama voltar, ela continua presa."
- **Final:** "Chegou a hora. A escolha é sua."; o menu REACENDER · LIBERTAR; o cursor para no meio.

## 3. Referências de direção (próprias do tema)

1. **A sequência das Minas de Moria e da ponte em *O Senhor dos Anéis: A Sociedade do Anel* (Peter Jackson, 2001).** *Aprender:* um lugar antigo e grandioso descoberto em silêncio antes da ameaça; a escala revelada por inclinação; a batalha de um grupo pequeno em que cada um tem uma função clara e legível. *Não tomar:* nenhum personagem, criatura, lugar, figurino, frase, música ou tomada do filme.
2. **A cena do altar e da escolha final em *Shadow of the Colossus* (Team Ico, 2005) como gramática de jogo.** *Aprender:* o templo frio e vazio como personagem; a luz que entra por uma abertura alta como relógio do lugar; uma escolha moral apresentada sem música alta, com o jogador parado diante de algo sagrado. *Não tomar:* nenhum personagem, arquitetura específica, interface, melodia, efeito sonoro ou tomada do jogo.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Segurar o quadro enquanto a paleta muda** (§6) — **plano-assinatura** | 6, 8, 11 | Quadro travado do salão: a janela troca de céu e o salão inteiro troca de tabela por degraus (`LUT.full` ↔ `ECLIPSE_STEPS[1..4]`); as fendas abrem onde o facho vermelho (xadrez 50 % com borda 25 %) toca o chão. Na cena 11, **duas tabelas ao mesmo tempo** (escolha por pixel): metade azul, metade vermelha, com Kael na linha. |
| **Batalha de lado com janelas** (§6 "battle side view") | 8 | Inimigos à esquerda, grupo à direita, janela de GRUPO com HP (ordem THESSA · KAEL · NARA · IROS), mensagens na janela fina, HP de Thessa descendo em tique, KO por dissolução com faíscas de ouro. |
| **Redemoinho de encontro** (§5, §8 "encounter swirl") | 7 → 8 | Torção polar + mosaico + dissolução Bayer para branco no corte para a batalha; a caixa de diálogo e as janelas são devolvidas por cima (memória do Cap. 4). |
| **Mão-cursor que para na hesitação** (§5) | 11 | O menu REACENDER · LIBERTAR; o cursor balança 1 px a 4 fps, vai de um item ao outro, desacelera e **para entre os dois**. |
| **Inclinação em pixels inteiros sobre algo alto** (§6) | 3 (↑), 11 (↓) | 3: dos quatro de costas no patamar até a fachada escavada e a janela de oito raios (escala). 11: no fim, desce da janela dividida para Kael e o braseiro, abrindo o céu para a pergunta. |
| **Visão de cima (overworld)** (§6) | 2, 9 | 2: a trilha em zigue-zague na neve, pedras-marco que acendem por índice quando o grupo passa, sombras que se alongam (o tempo). 9: o salão visto do alto, o braseiro no centro de um grande sinal dos guardiões gravado no piso, os quatro convergindo. |
| **Rolagem lateral com parallax** (§6) | 1 (↗), 4 (←) | 1: subida diagonal na nevasca (neve em três camadas). 4: a colunata congelada para a esquerda, com pingentes em primeiro plano. |
| **Luz por índice e cor protegida** (§2, §3) | todas | A lâmina de Ignira como lanterna (`DARK`/`LIGHT` por distância), geada por índice; o ouro só na luz de Ignira e no reflexo dela. |
| **Caixa de diálogo como legenda, digitada** (§4) | todas | Narração sem retrato; personagens com retrato 32×32 e blips próprios; Thessa em moldura de pedra; **Ignira com o retrato de brasa** (`emberPortrait`, Cap. 6) em moldura de ouro. |
| **Som orgânico único** (§7) | 10–11 | O **coração de Kael** junto do braseiro (sem chip), eco do Cap. 1. |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade: **120 bpm** (compasso de 2 s); cortes em meio compasso. Zona de jogo entre y_fb 44 e 184; caixa de diálogo entre y_fb ~186 e 236; abaixo dela o mundo continua, sem informação essencial. Nada importante à direita acima de y 150 fora das janelas (coluna de ícones do Shorts).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–9 | **A trilha gelada** | Nevasca. Os quatro sobem a encosta em diagonal, Thessa à frente com o escudo nas costas e o mapa; Nara e Iros; **Kael por último, afastado**, aperta a luva. Uma pedra-marco passa. | Rolagem diagonal ↗ com parallax (picos, encosta, neve em 3 camadas) | A ferida do Cap. 8 no corpo e na distância | Vento uivando, passos na neve; a trompa de Thessa à frente, o pulso de Kael atrás, fora de fase |
| 2 | 9–18 | **A subida** | Visto de cima: a trilha em zigue-zague; quatro figuras pequenas; cada pedra-marco acende por índice quando passam; as sombras se alongam (o sol baixa). No alto, a borda de um patamar de rocha branca. | Overworld de cima, pan vertical acompanhando | A jornada e o tempo | Vento mais baixo, blip suave por marca, marcha em triângulo |
| 3 | 18–27 | **O Santuário de Aurin** | De costas, pequenos, no patamar nevado; a câmera **sobe** pela escadaria escavada até a fachada de rocha branca: colunas, cornijas com neve, pingentes, **a janela redonda de oito raios**, sem fumaça, sem luz. Título "O SANTUÁRIO FRIO · CAPÍTULO 9" no céu. | De costas no limiar → inclinação ↑ em pixels inteiros → fixo | Revelação cinematográfica (escala) | J-cut: o vento cai para um zumbido frio; o motivo inteiro em banda, largo, pela primeira vez no capítulo |
| 4 | 27–36 | **As estruturas antigas** | Dentro: colunata congelada; **rolagem para a esquerda**; em cada coluna o sinal dos guardiões em relevo, com geada. Kael leva Ignira como lanterna. Iros aponta; Thessa toca um sinal e a geada cai. | Rolagem lateral ← com pingentes em primeiro plano | A exploração; a herança de Thessa | Passos com eco longo, gelo estalando, gotas congeladas (sem gota), arpejo de Iros abafado |
| 5 | 36–45 | **O braseiro apagado** | **Silêncio real** ao entrar. Perfil do salão redondo: os quatro entram pela esquerda; à direita, os três degraus e o **braseiro de pedra branca** coberto de geada, cheio de cinza fria; ao fundo, a janela de oito raios em escorço. Kael sobe um degrau; a brasa de Ignira pulsa. | Perfil com pan lento → | O lugar onde a Chama ardeu por mil anos | Silêncio real; depois só um pedal grave e o zumbido da brasa |
| 6 | 45–54 | **A parede cede** (plano-assinatura) | Contra-plongée travado: a janela grande no alto. O céu dela **pulsa**: estrelas → sangue → estrelas → sangue, cada vez mais rápido; o salão troca de tabela junto. O facho vermelho desce pelo ar e, onde toca o piso, **as fendas abrem**. | Fixo, troca de paleta | A separação instável ameaça o grupo | O motivo da Chama e o motivo invertido (Avesso) alternam no ritmo da janela, cortados a cada troca; sino de vidro grave |
| 7 | 54–61 | **Preparação** | Médio de lado: Rasgados sobem das fendas à esquerda. Thessa passa à frente com o escudo empunhado; Nara arma a flecha de seiva; Iros ergue o astrolábio; **Kael desembainha Ignira** (gume em ouro). A janela de GRUPO desliza. Redemoinho de encontro. | Médio de lado → redemoinho | O grupo se forma sob a liderança de Thessa | Bumbo de ruído acelerando; o "acende" da lâmina; varredura do redemoinho |
| 8 | 61–82 | **A batalha do Santuário** | Batalha de lado (inimigos à esquerda, grupo à direita), janela de GRUPO e mensagens. (a) Vermelho: Thessa — **prata repele** ("REPELIDOS!"). (b) Nara — **cipós cobrem as fendas** ("FENDAS COBERTAS!"). (c) A janela vira estrelas: Iros — **runa prende** o grande ("SOMBRA PRESA!"). (d) Kael — golpe dourado desfaz o grande. (e) Vermelho de novo: mais sombras; o HP de Thessa cai protegendo os outros. (f) Thessa inclina o escudo; Kael mira a luz no aço; **o reflexo dourado varre o salão** ("DESFEITOS!"). | Lado, fixo, com tremor de tela (3–2–1 px) nos impactos | O grande confronto, cada um na sua regra | Quatro vozes a 120 bpm em semicolcheias; a trompa de Thessa; no reflexo, **sobe um tom**; caudas cortadas no fim |
| 9 | 82–89 | **Os quatro no braseiro** | **Silêncio real.** Visto de cima: o salão, o braseiro no centro de um grande sinal dos guardiões gravado no piso; faíscas de ouro ainda caindo; os quatro convergem e sobem os degraus. | De cima, fixo | Alcançam o braseiro juntos | Silêncio; passos com eco; cinza caindo |
| 10 | 89–102 | **O sacrifício** | Close: Ignira empunhada, ponta para baixo sobre a boca do braseiro; a brasa pulsa a cada fala de Ignira; a geada do aro brilha pela luz dela. Retratos: Ignira (brasa), Thessa, Kael. | Close fixo com inclinação lenta ↓ (da lâmina à cinza) | Ignira revela o sentido do sacrifício | O coração de Kael (orgânico); pedal; o motivo em flauta de tabela, nota por fala |
| 11 | 102–115 | **A escolha** | Perfil: Kael no alto dos degraus, Ignira acesa sobre o braseiro frio; atrás, a janela **dividida ao meio** (estrelas \| sangue) e o salão em duas tabelas, com Kael na linha. Menu **REACENDER · LIBERTAR**; o cursor vai e vem, desacelera e **para entre os dois**; na metade vermelha da janela, **o Arauto surge mudo e some**; o menu fecha. A câmera **desce** abrindo o céu para a pergunta. Vinheta. | Perfil fixo, UI no terço do meio → inclinação ↓ | A escolha sem resposta | As duas versões do motivo ao mesmo tempo (uma em cada canal), param em Mi; blip de cursor por passo; pad grave sob a pergunta; depois só a assinatura |

**Plano-assinatura:** cena 6 — o salão travado enquanto a janela pulsa entre o céu de Eldoria e o do Avesso, e o chão se abre onde o vermelho toca.

**Movimentos de câmera:** 1: rolagem diagonal ↗; 2: de cima, pan vertical; 3: inclinação ↑; 4: rolagem ←; 5: perfil com pan →; 6: fixo com troca de paleta; 7: médio + redemoinho; 8: batalha de lado com tremor; 9: de cima, fixo; 10: close com inclinação ↓; 11: perfil fixo → inclinação ↓. Nenhuma direção se repete em duas cenas seguidas (4 ← e 5 → alternam; 10 e 11 descem, mas 11 começa fixo e só desce no último gesto, para a pergunta).

## 6. Falas e beat sheet (rascunho; ajustar às tomadas reais)

Âncoras de início em `tools/plano.py` (fonte única); texto em `lines.json`. N = narrador.

| Cena | Âncora | Quem | Fala |
|---|---|---|---|
| 1 | 0,3 | N | "Na manhã seguinte, a trilha dos guardiões subia pela neve." |
| 1 | 4,6 | Kael | "Você ainda nos deve muitas respostas, Thessa." |
| 2 | 9,2 | Thessa | "Eu sei. Por isso vou na frente." |
| 2 | 11,9 | Nara | "Poupem o fôlego. O ar está ficando fino." |
| 2 | 15,0 | Iros | "Última marca! O Santuário está acima." |
| 3 | 18,4 | N | "Nas montanhas do norte, o Santuário de Aurin surgiu entre a neve." · título 22,4–26,6 |
| 3 | 23,6 | Thessa | "Nenhuma fumaça. Nenhuma luz." |
| 4 | 27,3 | N | "Por dentro, tudo estava congelado e em silêncio." |
| 4 | 30,5 | Iros | "Sinais dos guardiões em todas as colunas!" |
| 4 | 33,3 | Thessa | "Os meus guardavam este lugar." |
| 5 | 36,0 | — | **silêncio real** (36,0–36,7) |
| 5 | 36,9 | N | "No centro, o braseiro de pedra branca estava frio." |
| 5 | 40,4 | Kael | "Foi aqui que a Chama ardeu por mil anos." |
| 6 | 45,4 | Nara | "A janela ficou vermelha!" |
| 6 | 48,0 | Iros | "Aqui, os dois mundos quase se tocam!" |
| 6 | 50,8 | N | "E, sob a luz vermelha, as fendas se abriram." |
| 7 | 54,3 | Thessa | "Escudo à frente! Desta vez, eu guio." |
| 7 | 57,2 | Kael | "Então guie. Eu cuido da luz." |
| 8 | 61,6 | Thessa | "Para trás, sombras!" · REPELIDOS! |
| 8 | 64,0 | Nara | "A seiva faz sombra sobre as fendas!" · FENDAS COBERTAS! |
| 8 | 67,6 | Iros | "Estrelas na janela! Agora!" · SOMBRA PRESA! |
| 8 | 70,0 | Kael | "Vamos, Ignira!" |
| 8 | 72,8 | N | "Mas, a cada pulso vermelho, mais sombras surgiam." |
| 8 | 76,2 | Thessa | "Kael! Mire a luz no meu escudo!" |
| 8 | 78,8 | Kael | "Agora!" · DESFEITOS! |
| 9 | 82,0 | — | **silêncio real** (82,0–82,7) |
| 9 | 82,9 | N | "Com a última sombra desfeita, os quatro chegaram ao braseiro." |
| 9 | 86,9 | Nara | "Kael, sua espada!" |
| 10 | 89,4 | Ignira | "Os guardiões queriam libertar Aurin." |
| 10 | 92,7 | Thessa | "Era ela… que os meus queriam salvar." |
| 10 | 95,7 | Ignira | "Se a Chama voltar, ela continua presa." |
| 10 | 98,8 | Kael | "E sem a Chama, os dois mundos se tocam." |
| 11 | 102,4 | Ignira | "Chegou a hora. A escolha é sua." · menu REACENDER · LIBERTAR (104,8–107,3) |
| 11 | 107,4 | N | **Pergunta:** "E você, salvaria o mundo ou quem o salvou?" |

Cuidados de ASR já conhecidos (memórias dos Caps. 4–8):
- nada de "Parem", "Esperem", "Olhem", "Vejam" nem "lh" crítico em Nara (Thalita) e Kael (Brian); Iros (Giuseppe) sem "Esperem"/"Vejam";
- "Brasa" pode virar "Brás": não usada em fala;
- "Eldoria" na mix: não usada em fala;
- "Ignira" em Kael ("Vamos, Ignira!") e "Aurin" em Ignira: conferir na tomada;
- blips de texto baixos; nada melódico na faixa da voz sob a vinheta; música e ambiência cortam logo depois da pergunta (Cap. 8).

## 7. Mapa de cues e partitura

120 bpm, **lá dórico** (a série sobe um tom por capítulo: … fá, sol → **lá**).
- **Motivo da Chama:** Lá–Dó–Ré–Mi · Sol–Mi; dominante = **Mi**.
- **Motivo do Avesso:** o mesmo em **inversão** (Lá–Fá♯–Mi–Ré · Si–Ré, a gramática do Cap. 5), em pulso abafado (passa-baixa), mono.
- **Vozes da série:** Kael (pulso 25/50 %), Iros (arpejo de triângulo), Nara (staccato de pulso 12,5 %), Thessa (trompa de pulso 50 % grave em oitavas).
- **Eco 16-bit** no presente: taps ~190/330 ms, realimentação 0,35, passa-baixa no laço.
- **Forma: o pulso da janela.**
  1. **Cena 1:** a trompa de Thessa na frente e o pulso de Kael atrás, **fora de fase** (meio tempo de atraso) — a distância entre eles.
  2. **Cena 2:** marcha em triângulo, blip por pedra-marco; as vozes entram em fase.
  3. **Cena 3:** o motivo **inteiro**, largo, a quatro vozes, na revelação; cai para um zumbido frio no fim.
  4. **Cenas 4–5:** arpejo abafado de Iros; **silêncio real** na entrada do salão; só pedal e o zumbido da brasa.
  5. **Cena 6:** Chama × Avesso alternando no ritmo da janela (2 s → 1 s → ½ s), corte seco a cada troca.
  6. **Cena 7:** bumbo de ruído acelerando; varredura do redemoinho.
  7. **Cena 8:** batalha em lá dórico, semicolcheias; nos pulsos vermelhos, o motivo invertido por baixo; no reflexo do escudo, **sobe um tom** (si dórico) com a banda inteira.
  8. **Cena 9:** **silêncio real**; depois passos.
  9. **Cena 10:** o coração de Kael; uma nota do motivo em flauta de tabela por fala de Ignira.
  10. **Cena 11:** as duas versões (Chama à direita, Avesso à esquerda) ao mesmo tempo, param juntas em **Mi**, sem resolver; um blip por passo do cursor; pad grave (passa-baixa 260 Hz) sob a pergunta; música e ambiência cortam 0,1 s depois da pergunta; sob a vinheta, só a assinatura oficial.

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–5 | 1 | Trompa à frente, pulso atrás fora de fase; vento |
| 5–9 | 2 | Marcha de triângulo; vozes em fase |
| 10–14 | 3 | Motivo inteiro, quatro vozes; zumbido frio |
| 14–18 | 4 | Arpejo abafado de Iros |
| 18–23 | 5 | Silêncio real → pedal e zumbido da brasa |
| 23–27 | 6 | Chama × Avesso alternando, cada vez mais rápido |
| 27–31 | 7 | Bumbo acelerando; redemoinho |
| 31–41 | 8 | Batalha a quatro vozes; motivo invertido nos pulsos; +1 tom no reflexo |
| 41–45 | 9 | Silêncio real; passos |
| 45–51 | 10 | Coração; flauta, uma nota por fala |
| 51–58 | 11 | As duas versões juntas, param em Mi; pad grave; só assinatura na vinheta |

**Silêncios reais (zero digital em todos os stems):** (a) 36,0–36,7 s, ao entrar no salão do braseiro; (b) 82,0–82,7 s, depois da última sombra.

**Som como transição:**
- J-cut do zumbido frio do Santuário no fim da cena 2, antes do corte para a fachada;
- L-cut do eco do "DESFEITOS!" atravessando o corte para o silêncio da cena 9 (cortado no início do silêncio);
- o coração de Kael entra no fim da cena 9 e atravessa as cenas 10–11.

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Nevasca (vento em faixa) | Passos na neve, couro da luva, capa | Trompa × pulso fora de fase |
| 2 | Vento alto e distante | Blip por pedra-marco | Marcha de triângulo |
| 3 | Zumbido frio (J-cut) | Neve caindo da cornija | Motivo inteiro |
| 4 | Salão gelado com eco longo | Passos com eco, gelo estalando, geada caindo | Arpejo abafado |
| 5 | Silêncio → ar parado | Passo no degrau, brasa pulsando | Pedal |
| 6 | Ar parado ↔ abafado do Avesso | Troca de tabela (bit-drop), fendas rasgando, sino de vidro | Chama × Avesso |
| 7 | Abafado | Rasgados subindo, lâmina acendendo, flecha armada, astrolábio, redemoinho | Bumbo acelerando |
| 8 | Abafado/ar parado conforme a janela | Prata, cipós crescendo, runa, golpe, HP tique, desfazer, reflexo | Batalha |
| 9 | Silêncio → ar parado | Passos com eco, cinza caindo | — |
| 10 | Ar parado | Coração de Kael (orgânico), brasa pulsando | Flauta, uma nota por fala |
| 11 | Ar parado | Menu, cursor, coração | Duas versões; pad grave |

Mix (canal/QUALITY):
- música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB abaixo, ambiência 20–24 dB abaixo;
- ducking com ataque ~150 ms e liberação ~400 ms;
- vinheta com `music_envelope` e `add_outro_sounds` oficiais (assinatura a −11,5 dB);
- fim planejado contra o problema de LRA/ASR (memórias `master-lra-asr` e Cap. 8): pad grave nos últimos segundos antes da pergunta e corte de música e ambiência 0,1 s depois dela;
- blips de texto baixos.

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4), na fonte própria da série. Digita na velocidade de cada fala e mostra ▼ ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s) e ≥ fala + 0,3 s.
- **Retratos e molduras:** narração sem retrato; Kael, Nara e Iros em moldura azul; Thessa em moldura de pedra; **Ignira com o retrato de brasa em moldura de ouro** (como no Cap. 6, quando ficou muda; agora ela fala).
- **Janela de GRUPO** na batalha (y_fb ≥ 46, à direita): THESSA · KAEL · NARA · IROS com HP. **Mensagens** na janela fina, ≥ 2,8 s cada (memórias dos Caps. 3–6): REPELIDOS! · FENDAS COBERTAS! · SOMBRA PRESA! · DESFEITOS!
- **Menu final** REACENDER · LIBERTAR, centrado no terço do meio, ≥ 2,5 s visível.
- Os sinais dos guardiões são **imagem**, não texto.
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente por linha, dissolução Bayer, ≥ 4 s na tela.
- Margem lateral ≥ 10 px de framebuffer (60 px). O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, salvaria o mundo ou quem o salvou?"** (42 caracteres; liga as duas metades da escolha sem dizer qual é a certa). Vinheta: `plan.mjs --total 115` → `t0 = 112`. A pergunta é a última fala, com ≥ 4,2 s antes da vinheta (âncora 107,4 s). Com 3 linhas ela desce até y_fb ≈ 173: antes dela a câmera **desce** 60 px, de modo que a janela dividida fica acima de y 96 e Kael, Ignira e o braseiro abaixo de y 176; entre y 99 e 173, só parede escura.

## 11. Continuidade criada neste capítulo (registrar em `CONTINUIDADE.md`)

- **Quando:** a manhã seguinte ao Cap. 8, na trilha das montanhas do norte; chegada ao Santuário ao entardecer; a batalha e a escolha ao anoitecer.
- **O Santuário de Aurin no presente:** fachada escavada na rocha branca do pico, escadaria, colunas, a **janela redonda de oito raios**; colunata com o sinal dos guardiões em cada coluna; salão redondo com o braseiro de pedra branca em três degraus e, no piso, um grande sinal dos guardiões gravado. Tudo congelado; braseiro com cinza fria, sem fumaça.
- **A instabilidade:** no Santuário, a janela pulsa entre o céu de Eldoria e o do Avesso; no vermelho, fendas abrem no piso. No fim, ela fica **dividida ao meio**.
- **A batalha:** prata repele, seiva cobre as fendas (a sombra das folhas as fecha), estrelas da janela permitem a runa de Iros, ouro desfaz; o reflexo do ouro no escudo de Thessa varre o salão. Thessa HP 44 → 27 (sem ferimento visível); os outros ilesos.
- **Kael e Thessa:** a tensão do Cap. 8 continua no começo; na batalha Kael confia a luz ao escudo dela ("Então guie. Eu cuido da luz."). Nada de perdão dito.
- **A revelação:** Ignira: "Os guardiões queriam libertar Aurin." Thessa: "Era ela… que os meus queriam salvar." Ignira: "Se a Chama voltar, ela continua presa." Kael: "E sem a Chama, os dois mundos se tocam." Ignira: "Chegou a hora. A escolha é sua."
- **A escolha formulada, não resolvida:** menu REACENDER · LIBERTAR; o cursor para no meio. Kael segura Ignira acesa sobre o braseiro frio.
- **O Arauto Rubro:** aparição muda na metade vermelha (Avesso) da janela dividida, durante a hesitação de Kael; não fala nem age; ninguém comenta.
- **Não aparecem:** Odrin, Lia, guardiões vivos, registros novos.
- **Em aberto:** como os guardiões fizeram o apagamento e quem participou; quem provocou o eclipse; o que acontece a Aurin em cada caminho; o que acontece com a fronteira; a decisão (Cap. 10).

## 12. Referências novas da série

Sem alterar os dezenove módulos existentes de `serie/`, acrescentar:
- **`serie/santuario.js`:**
  - `brazier()`: o braseiro de pedra branca em cálice (a forma do Cap. 1, agora como função), com geada, cinza e `lit` opcional para a luz de Ignira;
  - `steps3()`: os três degraus de pedra clara;
  - `roundWindow()`: a janela redonda de **oito raios** com o conteúdo de um buffer (céu de Eldoria, céu do Avesso, ou os dois divididos), em escorço opcional;
  - `duskSky()` / `bloodSky()`: os dois céus da janela (crepúsculo com estrelas; sangue sem estrelas, Cap. 5);
  - `frost()`: geada por índice nas bordas superiores; `icicles()`: pingentes;
  - `snow()`: neve determinística em camadas (vento lateral);
  - `redShaft()`: facho de luz vermelha em xadrez 50 % com borda 25 %;
  - `goldBeam()` / `goldFan()`: o raio de Ignira e o leque refletido (índices do ouro, é a luz dela);
  - `floorSign()`: o sinal dos guardiões gravado no piso (vista de cima e em perspectiva);
  - `choiceMenu()`: menu de duas opções com cursor que pode parar entre elas;
  - `EXPR9`: expressões novas por objeto (Kael ferido de culpa; Thessa atingida).
- **`serie/sheet9.js`:** folha `?sheet=14` (o braseiro frio e aceso pela luz de Ignira, a janela nos três estados, geada e pingentes, neve, facho, raio e leque, sinal no piso, menu da escolha, retrato de Ignira, Rasgados nos três tamanhos sob as duas tabelas).

Copiar para `eldoria-temporada/serie/` só na entrega, com os hashes em `REFERENCIA-VISUAL.md`. A trilha, a subida vista de cima, a fachada, a colunata, o salão, a batalha e o close do braseiro são **composição** do capítulo, em `src/world.js`.

## 13. Depois do DEMO.md — "não é o demo de novo"

`DEMO.md` só foi lido depois das seções 0–12 fechadas e do storyboard aprovado pelo usuário ("Aprovar e produzir", 2026-11-11). O que a leitura mostrou e o que mudou:
- **Inclinação até uma janela redonda** é o "movimento memorável" do demo (porta de três telas até uma rosácea, sobe e desce). Aqui a cena 3 também sobe até uma janela redonda — a do Santuário, que é cânone da série desde o Cap. 1. Diferenças mantidas e registradas: começa nos quatro de costas, pequenos, no patamar de neve; sobe pela escadaria e pela rocha, **não volta a descer**, e o quadro final é a fachada inteira com o céu e o título, não a janela. A janela só ganha o centro do quadro na cena 6, e lá o recurso é outro (troca de paleta, não movimento). Classificado como **parcial** no caminho de câmera.
- **Rolagem por uma colunata** é a abertura do demo. Aqui ela está no meio (cena 4), para a **esquerda**, congelada, com o sinal dos guardiões nas colunas e os quatro andando; a abertura do capítulo é a subida diagonal na nevasca, com diálogo. Mantido.
- **Segurar o quadro enquanto a paleta muda:** no demo é a perda (um nível por batida até o cinza). Aqui é **alternância** entre duas tabelas (Eldoria × Avesso) cada vez mais rápida, e no fim as duas **ao mesmo tempo** por pixel (janela e salão divididos). Não há colapso nem cinza.
- **Batalha de lado** (inimigo à esquerda, grupo à direita, mensagens no alto) é a gramática comum do gênero e da série (Caps. 1–6). A coreografia é própria: cada personagem age pela regra dele, e o clímax é o reflexo do ouro no escudo.
- **Cor inundando no clímax** é o recurso do demo. Aqui o clímax é o **leque dourado refletido** (luz da Chama, só nos índices protegidos), sem trocar a paleta do quadro; a troca de tom da música no reflexo é técnica do STYLE §7.
- **Cursor que para na hesitação:** técnica do STYLE §5, também usada no demo; aqui ela é o **fim** do capítulo (a escolha sem resposta), não um menu de jogo no meio.
- **Som orgânico único:** o demo usa a respiração do herói; o Cap. 7 a de Aurin; o Cap. 8 o papel rasgando. Aqui é o **coração de Kael** (eco do Cap. 1, não sintetizado em chip).

| Aspecto | Demo | Capítulo 7 | Capítulo 8 | Este capítulo | ≠ demo? | ≠ Caps. 7/8? |
|---|---|---|---|---|---|---|
| Estrutura | Herói sozinho lembra o companheiro em três eras de cor e abre a porta | Descida como viagem no tempo | A folha rasgada e o grupo partido | **O pulso da janela**: a janela alterna entre os dois mundos, comanda a batalha e termina dividida, com Kael na linha | Sim | Sim |
| Abertura | Rolagem longa por colunata, herói pequeno | Panorâmica sobre a vila sem fumaça | Inclinação para baixo pela estátua até Kael sentado | **Subida diagonal na nevasca**, os quatro em fila, Kael afastado | Sim | Sim |
| Plano-assinatura | Inclinação pela porta; cor inundando | A pessoa que vira a fronteira | Os pedaços da folha e o rasgo | **O salão travado trocando de mundo** (tabela) enquanto as fendas abrem onde o vermelho toca | Sim (técnica de troca de paleta é a mesma família; conteúdo e sentido opostos) | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação ↑ → limiar | Panorâmica ← → … → inclinação ↓ na memória | Inclinação ↓ → rolagem → → … → de costas + inclinação ↑ | Diagonal ↗ → de cima → inclinação ↑ → rolagem ← → pan → → contra-plongée fixo → médio + redemoinho → batalha → de cima → close ↓ → perfil + inclinação | Parcial (inclinação até janela redonda, rolagem em colunata e batalha de lado são comuns) | Sim |
| Forma da trilha | Camadas caem, silêncio, banda volta com a cor, final resolve | A canção que vira uma nota | A nota falsa e o uníssono | **Chama × Avesso alternando** com a janela, corte seco a cada troca; +1 tom no reflexo; as duas versões juntas no fim, paradas em Mi; motivo do Arauto terminando no mesmo Mi | Parcial (troca de tom no clímax) | Sim |
| Final | Cartão CONTINUE | Os quatro parados ao redor da estátua | Os quatro de costas na crista | **Menu REACENDER · LIBERTAR com o cursor parado no meio**; o Arauto mudo na metade vermelha da janela | Sim | Sim |

**Resultado:** contra o demo, 4 aspectos diferem e 2 são parciais. Contra os Caps. 7 e 8, os 6 diferem. A comparação visual está em `comparacao.jpg`.

**Técnicas aprendidas no DEMO.md e usadas como técnica, não como composição:** redemoinho de encontro (torção `s^1.6`, mosaico, dissolução para branco), tremor 3–2–1 px, deslize de janelas em 0,3 s, cursor que balança a 4 fps e para, fachos em xadrez 50 % com borda 25 %, luz por degraus de índice, silêncio com caudas de eco cortadas. O motor da série já as implementa.

## 14. Riscos

- **A batalha ilegível em 270 px:** quatro ações em sequência, uma por vez, cada uma com mensagem e com o personagem que age destacado (os outros param); tremor de tela só nos impactos.
- **A janela pulsando como pisca-pisca:** trocas por degraus de tabela (4 níveis), nunca alfa, e ritmo preso ao compasso (2 s → 1 s → ½ s); fora da cena 6, só nos momentos da batalha que a história pede.
- **Revelar demais:** Ignira diz só o que o brief e o cânone permitem; nada sobre o que acontece com Aurin em cada caminho. O Arauto só é visto, mudo, como no Cap. 6.
- **Thessa parecer redimida demais ou vilã:** ela guia e protege; Kael confia a luz a ela, mas não diz que perdoou.
- **Ouro fora de lugar:** o braseiro, a janela, os sinais e a geada nunca usam 38–41; o reflexo no escudo dura só enquanto o raio de Ignira o toca. Medir com `goldcheck` por índice.
- **Escuro demais:** o salão é claro (pedra branca) e a luz do crepúsculo entra pela janela; a escuridão por distância só na colunata.
- **Duas tabelas na cena 11:** a interface fica na tabela normal (máscara de UI).
- **Fim da mix:** pad grave antes da pergunta e corte logo depois; nada melódico sob a vinheta.

## 16. Pontos para a aprovação do storyboard

1. **A revelação por Ignira** (§0.8): "Os guardiões queriam libertar Aurin." (decisão do usuário registrada no Cap. 8); Thessa só entende ali.
2. **A janela que pulsa entre os dois céus** (§0.5) como forma da instabilidade e relógio da batalha.
3. **A batalha com as regras da série** (§0.6): prata repele, seiva cobre as fendas, estrelas da janela para a runa, ouro desfaz e o reflexo no escudo de Thessa varre o salão; Thessa HP 44 → 27.
4. **O Arauto Rubro** aparece mudo na metade vermelha da janela no fim (§0.7, decidido pelo usuário).
5. **A reconciliação em ação, não em palavras** (§0.2).
6. **O fim:** menu REACENDER · LIBERTAR com o cursor parado no meio; a janela dividida; a decisão fica para o Cap. 10.
7. A pergunta: "E você, salvaria o mundo ou quem o salvou?"
8. Falas provisórias em `ROTEIRO-EDITAVEL.md` (podem ser mudadas antes da voz).

## 15. Ajustes feitos durante a produção

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| O Arauto Rubro (§0.7) | ausente do capítulo | aparição muda na metade vermelha da janela dividida (cena 11, durante a hesitação do cursor) | Decisão do usuário na revisão do storyboard (2026-11-11): ele não era mencionado desde o Cap. 7 |
| Falas nara2, nara3, kael4, nara4 | "A janela! O céu ficou vermelho!" / "A seiva faz sombra! Cubram a luz!" / "Ignira, comigo!" / "Kael… a espada acordou." | "A janela ficou vermelha!" / "A seiva faz sombra sobre as fendas!" / "Vamos, Ignira!" / "Kael, sua espada!" | ASR das tomadas: Thalita "céu" → "self", "Cubram a luz" → "Cubra malus", "acordou" → "Accordu", "está acesa" → "está, Thessa", "despertou" → "de Spurtu"; Brian "comigo" → "Kamigo" |
| Cena 11 | menu 104,6–107,25 s; inclinação 107,1–108,5 s | menu 104,45–106,95 s; Arauto 105,3–107,0 s; inclinação 107,0–107,9 s | Kael não pode atravessar a área da pergunta |
