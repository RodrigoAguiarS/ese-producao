# TREATMENT — A Última Chama de Eldoria · Capítulo 1: A Noite em que o Céu Sangrou

Escrito **antes** de abrir `DEMO.md` ou o código do demo do `pixel-rpg`. Lidos nesta sessão: `AGENTS.md` (produtor e Lemo), `PRODUCAO.md`, `config/canal.json`, `config/ambiente.local.json`, `output/PROMPT-MESTRE-E-SE.md`, `output/QUALITY-GUIDELINES-E-SE.md`, `DIRECTOR.md`, `styles/pixel-rpg/STYLE.md` **inteiro**, `core/branding/ese-outro/README.md`, os manifestos e tratamentos de `rhaenys-meleys-vs-aemond-vhagar` e `brasil-nunca-colonizado` (dois anteriores na ordem editorial) e, para precedentes de formato, os manifestos de `gta6-pixel-missao-05` e o inventário de `mmorpg-pixel-trilogia` (séries pixel-rpg anteriores). Bíblia da temporada: `../eldoria-temporada/BIBLIA.md` (escrita nesta sessão).

## 0. Brief e decisões

| Item | Decisão |
|---|---|
| Série / capítulo | Original. Capítulo 1 de 10, slug `eldoria-capitulo-01`. |
| Estilo | `pixel-rpg` (escolha do usuário; pasta oficial `styles/pixel-rpg/`). |
| Formato | 1080×1920, 9:16 nativo. Framebuffer indexado **180×320** escalado ×6 por vizinho mais próximo. |
| Duração / cenas | **102 s** (100 s até a revisão de 2026-11-10; ver §15), 10 cenas, vinheta oficial nos últimos 3 s da cena 10 (`t0 = 99`, assinatura em 99,35 s, voz termina até 99,25 s). |
| FPS | **30 fps** (exceção ao STYLE §5, que pede 24): o validador oficial da vinheta fixa 30 e `config/canal.json` define 30 — mesmo precedente dos episódios pixel-rpg e cel-anime-80s do canal. Sprites em passos de **10 fps** (andar) e **15 fps** (chamas, piscadas), câmera e parallax em inteiros a cada quadro. |
| Loudness | **−16 LUFS**, TP ≤ −1 dBTP (contrato do canal e master compartilhado; STYLE §7 cita −14). |
| Voz | Narrador `pt-BR-AntonioNeural` (padrão do canal). A espada Ignira fala com uma segunda voz (`pt-BR-FranciscaNeural`, mais lenta e grave, com eco na mix), só nas duas falas finais. |
| Storyboard | Não solicitado → não paro para aprovação; faço folha de modelo e quadros de estilo como revisão interna. |
| Fonte tipográfica | Fonte de pixels própria, desenhada no código do episódio (STYLE §4 pede original). |
| Continuidade | `../eldoria-temporada/BIBLIA.md`, `REFERENCIA-VISUAL.md` e `CONTINUIDADE.md`. |

## 1. Três estruturas candidatas

**A. A noite em ordem, como o prólogo de um jogo.** A Chama apaga (gancho) → a vila em paz → o eclipse → invasão → batalha perdida → proteger em vez de vencer → fuga → espada → despertar → nome. Linear, com a mecânica do jogo explicando o que muda (ataque sem efeito, comando PROTEGER, HP baixo, item descrito). Força: cada sistema de jogo vira emoção, e um capítulo 1 precisa apresentar mundo, herói e regra.

**B. Batalha em andamento, HP no fim.** Abre com Kael caído na praça, HP 3/40, menu piscando; mosaico para "uma hora antes" e volta ao mesmo menu. Gancho forte, mas a volta no tempo gasta 10–15 s de um filme de 100 e entrega o ponto mais baixo antes de conhecermos a vila.

**C. Mapa do mundo como capítulos.** Visão de cima de Eldoria; cada lugar (santuário, vila, colina) é aberto por uma porta/miniatura. Mostra bem a geografia da temporada, mas fragmenta a noite em visitas e enfraquece a perseguição contínua até as ruínas.

**Escolha: A**, emprestando de C um único mapa de cima (cena 4) para fixar a geografia da vila antes do ataque. Abertura, final e forma da trilha saem do tema: abre com a chama que se apaga (e não com uma tela PRESS START), termina com um nome escrito por um objeto, e a partitura vai de uma melodia solitária a nada (silêncio total) e só então à banda inteira.

## 2. Logline e arco

**Logline:** na noite em que a lua sangra, um jovem ferreiro que não consegue vencer ninguém descobre que ainda pode proteger alguém — e uma espada de mil anos responde ao gesto.

- **Situação:** a Chama distante apaga; Vau-do-Ferro trabalha sem saber.
- **Virada 1:** eclipse vermelho; fendas; Rasgados.
- **Ponto baixo:** o martelo não fere; Kael escolhe PROTEGER, perde quase todo o HP, foge ferido.
- **Virada 2:** a espada morna nas ruínas; ao empunhá-la, o dourado da Chama inunda a tela.
- **Final:** a espada diz o próprio nome. Gancho para os três outros heróis e para o segredo.

## 3. Referências de direção (próprias do tema)

1. **Os Sete Samurais (Kurosawa, 1954), a preparação da defesa da aldeia.** *Aprender:* mostrar a geografia da vila (rio, ponte, praça, colina) **antes** do ataque, para que a fuga tenha direção legível. *Não tomar:* personagens, enquadramentos, cenas específicas.
2. **A gramática de prólogo dos RPGs de console de meados dos anos 90** (a vila natal atacada na primeira noite, o herói comum que pega uma arma por acaso). *Aprender:* sistemas de jogo como narração (comando que falha, HP que cai, descrição de item, fanfarra), câmera simples e legível. *Não tomar:* nenhum nome, personagem, interface, fonte, melodia, efeito ou layout de jogo existente.

## 4. Técnicas características do estilo (≥ 3, com cena)

| Técnica (STYLE) | Onde | Como se identifica |
|---|---|---|
| **Troca de paleta por tabela / segurar enquanto a paleta muda** (§3, §6) | 3 | A vila fica parada; a LUT inteira passa por degraus do azul-noite ao vermelho do eclipse; só as cores protegidas não mudam. |
| **Cor protegida + match cut** (§3, §8) | 1 → 8 → 9 | O ouro da Chama apaga na cena 1 na posição de tela X; a brasa da espada acende na cena 8 **na mesma posição**; na 9 o mesmo índice inunda a tela. É a **única** cor protegida da série (rampa de 4 índices). |
| **Encounter swirl** (§5, §8) | 4 → 5 | Torção polar + mosaico + dissolução Bayer para branco ao entrar na batalha. |
| **Batalha em visão lateral e UI como narração** (§6, §8) | 5, 6 | Menu ATACAR/PROTEGER/ITEM/FUGIR, cursor que **para** quando Kael hesita, dano "0", mensagem "SEM EFEITO!", HP descendo com tique. |
| **Paleta inundando por onda de dither** (§8 palette flood) | 9 | O ouro volta por uma frente Bayer a partir da espada; os Rasgados se desfazem. |
| **Inclinação vertical em pixels inteiros** (§6) | 3, 8 | Sobe da forja até a lua; desce da porta das ruínas até o altar. |
| **Caixa de diálogo como legenda, tipografia digitada** (§4) | todas | Caixa azul 16-bit com retrato 32×32 e ▼ piscando; a espada fala sem retrato, em ouro. |

## 5. Plano das cenas (tempos provisórios; a timeline real vem das tomadas)

Grade musical: **120 bpm** (1 tempo = 0,5 s, compasso 4/4 = 2 s). Cortes caem em compassos sempre que possível. Zona de jogo (personagens e chão) entre y_fb 44 e 180; caixa de diálogo entre y_fb 186 e 236 (y 1116–1416 px, dentro do limite de 1440 px); abaixo dela o mundo continua sem informação essencial (interface do Shorts).

| # | Tempo | Cena | Ação e batidas | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 | 0–12 | **A Chama apaga** | Braseiro de pedra branca no Santuário de Aurin; a Chama (ouro protegido) dança a 15 fps, depois falha três vezes e apaga; a paleta cai 4 degraus até quase preto (nunca preto absoluto); título "A ÚLTIMA CHAMA DE ELDORIA / CAPÍTULO 1" dissolve em Bayer | Plano geral fixo, braseiro no terço superior; inclinação curta para baixo no fim, até o chão frio | Gancho em 3 s: a premissa acontece diante do espectador | Motivo da Chama em triângulo solo, com eco; estalos de fogo; o motivo para na 4.ª nota quando a chama apaga; queda de bit a cada degrau |
| 2 | 12–20 | **Vau-do-Ferro** | Rua da vila ao entardecer, rolagem lateral com 3 camadas; a forja aberta; Kael martela uma lâmina, faíscas a 15 fps; Odrin aviva o fole; Kael ergue a lâmina contra a luz | Rolagem lateral → para no plano médio da forja | Apresenta herói, ofício e silhueta (óculos de bronze na testa, luva grande) | Martelo na bigorna **no tempo** (percussão da trilha), fole, rio; melodia de vila em pulso 25 % |
| 3 | 20–32 | **O céu sangra** | Kael sai à rua e olha para cima; inclinação até a lua cheia; a sombra morde a lua; a paleta inteira passa por degraus do azul ao vermelho; nada resiste à troca, nem a brasa da forja | Costas de Kael no limiar da forja → inclinação vertical inteira até a lua | Mudança sem movimento: o mundo troca de cor | Música cai para um drone; grilos param um a um; zumbido grave sobe |
| 4 | 32–42 | **Fendas** | Mapa de cima da vila (rio, ponte, praça, forja, colina com ruínas): rasgos vermelhos abrem no céu-chão; Rasgados descem; moradores (sprites pequenos) correm para a ponte; termina no encounter swirl | Visão de cima, pan lento até a praça; swirl | Geografia antes do ataque; direção da fuga | Rasgo de tecido em ruído LFSR; passos em pânico; alarme do sino da vila |
| 5 | 42–52 | **Sem efeito** | Batalha lateral: 3 Rasgados à esquerda, Kael à direita; menu; ATACAR; Kael salta à frente, martela; dano "0", "SEM EFEITO!"; o Rasgado se recompõe | Batalha em visão lateral, janelas em cima e embaixo | O sistema dizendo que o mundo mudou de regra | Tema de batalha (pulso 12,5 % + ruído), golpe metálico seco, zumbido de erro do menu |
| 6 | 52–62 | **Proteger** | Lia (menina) presa atrás de Kael; o cursor sobe e desce, **para** (hesitação); Kael escolhe PROTEGER; abraça Lia, leva o golpe; tremor 3–2–1 px; HP 40 → 6 com tique; "MORADORES SALVOS 12/12" | Mesmo eixo de batalha, mais perto (Kael e Lia ocupam 1/3 da altura) | Escolha moral feita pelo menu | A música para no instante da hesitação; respiração de Kael (o som orgânico); golpe; tique do HP |
| 7 | 62–70 | **A colina** | Rolagem lateral na direção oposta à da cena 2, subindo a colina; Kael manca (ciclo de andar quebrado), HP pisca; Rasgados no horizonte atrás | Rolagem lateral com parallax, lua vermelha fixa ao fundo | Viagem e solidão; o caminho até o desconhecido | Passos com eco, vento, batida de coração fraca; trilha só em baixo de triângulo |
| 8 | 70–80 | **A espada morna** | Porta de pedra com painéis e rebites se abre (rangido); inclinação para baixo até o altar; a espada encravada; janela de item: "??? — Uma espada antiga. Ainda está morna."; a brasa acende **na posição da Chama da cena 1** | Costas de Kael no limiar → inclinação até o altar → close do cabo | Limiar e revelação | Rangido de porta, gotas; a 1.ª nota do motivo volta em triângulo; jingle de item curto |
| 9 | 80–90 | **O despertar** | Silêncio total (0,6 s); Kael fecha a mão no cabo; batida de coração; corte para a vista de cima das ruínas sem teto: o ouro avança em anéis de dither a partir da espada, desce a colina e empurra o vermelho até a vila (o mesmo mapa da cena 4); Rasgados se desfazem na frente dourada; três janelas pequenas: Nara no bosque, Iros na torre, Thessa na muralha — os três olham para o mesmo brilho | Close da mão → vista de cima, a frente dourada cruzando o mapa → três quadros dentro do quadro | Pico emocional com o movimento nativo do meio | Silêncio real → coração → banda completa com mudança de tom; arpejo de brilho mágico |
| 10 | 90–100 | **O nome** | A espada na mão de Kael, em contraluz dourada; caixa sem retrato, em ouro: "Kael." … "Eu sou Ignira."; Kael arregala os olhos (retrato); a pergunta aparece; vinheta oficial 97–100 | Busto de Kael com a espada → mosaico → busto mais baixo, abaixo da pergunta da vinheta (o close previsto ficava coberto pela pergunta; trocado na revisão visual); quadro estável sob a vinheta | O capítulo termina na fala da espada; pergunta e vinheta | Motivo da Chama em pulso + eco, deixado na **dominante sem resolver**; pad grave sustentado sob a pergunta e a vinheta |

**Plano-assinatura:** a cena 9 — vista de cima: a espada como um ponto de ouro no alto da colina e a frente dourada avançando pelo mapa da vila em anéis de dither, empurrando o vermelho do eclipse e desfazendo os Rasgados, até chegar à ponte onde estão os moradores.

**Movimentos de câmera:** fixo (1), rolagem lateral → (2), inclinação para cima (3), pan de cima (4), batalha fixa com tremor (5–6), rolagem lateral ← subindo (7), inclinação para baixo (8), quadro estático com onda de cor e três quadros dentro do quadro (9), mosaico para o busto abaixo da pergunta (10). Nunca duas cenas seguidas com a mesma direção de câmera, salvo 5–6 (o mesmo eixo de batalha é a regra do gênero; 6 é mais perto).

## 6. Narração e beat sheet (rascunho; ajustar à fala real)

| Cena | Fala (narrador, salvo indicação) |
|---|---|
| 1 | "Por mil anos, uma chama manteve dois mundos separados." / "Nesta noite, ela se apagou." |
| 2 | "Em Vau-do-Ferro, Kael, o jovem ferreiro, batia a última lâmina do dia." |
| 3 | "Então a lua cheia escureceu… e começou a sangrar." / "Dizia a profecia: quando a lua sangrar, a chama dormirá…" |
| 4 | "E, nesta noite, o vermelho escorreu do céu." / "Fendas se abriram, e delas desceram criaturas sem nome." |
| 5 | "Kael ergueu o martelo da forja. Mas o ferro atravessava as criaturas como fumaça." |
| 6 | Texto de Kael (só caixa, com blips): "Lia! Atrás de mim!" / Narrador: "Ele não podia vencê-las. Mas podia ficar entre elas e os moradores." |
| 7 | "Ferido, ele subiu até as ruínas do templo na colina." |
| 8 | "Lá dentro, entre pedras de mil anos, uma espada esperava. E ainda estava morna." |
| 9 | "Quando Kael a empunhou, o vermelho recuou." / "E, longe dali, três desconhecidos viram a mesma luz." |
| 10 | Ignira: "…e um ferreiro a acordará." / Ignira: "Kael. Eu sou Ignira." / Narrador (pergunta): "E você, empunharia essa espada?" |

Desde a revisão de 2026-11-10 não há fato do mundo real no roteiro (decisão do usuário, só para esta série; ver `FACTS.md` e §15); tudo é ficção declarada. Não há convite falado na vinheta (precedente de `brasil-nunca-colonizado` e `rhaenys-…`); o botão INSCREVA-SE permanece.

## 7. Mapa de cues e partitura

120 bpm, ré dórico (motivo da série Ré–Fá–Sol–Lá · Dó–Lá, `BIBLIA.md` §7). Echo estilo 16-bit (taps ~250/375 ms, feedback 0,4, passa-baixa no laço).

| Compassos | Cena | Estado musical |
|---|---|---|
| 1–5 | 1 | Motivo em triângulo solo + eco; interrompido na 4.ª nota quando a chama apaga (bar 3); só eco caindo até zero |
| 6–9 | 2 | Tema da vila: pulso 25 % + baixo triângulo; o martelo de Kael cai nos tempos 1 e 3 |
| 10–15 | 3 | Camadas saem uma por degrau de paleta (melodia → harmonia → baixo); fica drone de pulso 50 % grave |
| 16–19 | 4 | Ostinato de ruído + sino; acelera no swirl |
| 20–29 | 5–6 | Tema de batalha (pulso 12,5 % + 50 %, bateria LFSR); corte seco no instante da hesitação (cena 6), 1 compasso só com respiração; volta abafado depois do golpe |
| 30–33 | 7 | Baixo triângulo + coração; sem melodia |
| 34–38 | 8 | Motivo da Chama retorna em triângulo, só 2 notas, sem resolver |
| 39 | 9 | **Silêncio real** (0,6 s, inclusive eco) antes do coração |
| 39–44 | 9 | Banda completa, motivo em ré dórico → mi dórico (mudança de tom no flood) |
| 45–50 | 10 | Motivo em pulso com eco, terminando na dominante (Lá); pad grave sustentado (passa-baixa ~260 Hz) sob a pergunta e a vinheta; nada melódico na faixa da voz depois da pergunta |

Silêncios reais: (a) fim da cena 1, depois do apagar (≥ 0,4 s de quase-silêncio só com eco morrendo); (b) cena 6 na hesitação (música zero, só respiração); (c) cena 9 antes do coração (0,6 s de zero digital). Som como transição: J-cut do sino de alarme sobre o fim da cena 3; L-cut do coração da cena 7 sobre o corte para a 8.

## 8. Tabela de desenho de som

| Cena | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Vento de montanha, eco de pedra | Estalos de fogo, sopro que apaga, queda de bit por degrau | Motivo solo |
| 2 | Rio raso, vila | Martelo, faíscas, fole, passos | Tema da vila |
| 3 | Grilos que param, vento | Zumbido grave, porta da forja | Camadas saindo |
| 4 | Vento quente | Rasgos, pânico, sino de alarme | Ostinato |
| 5 | — | Blips de cursor e seleção, golpe, erro de menu, recomposição | Batalha |
| 6 | — | Cursor parando, respiração, golpe, tremor, tique de HP | Batalha cortada |
| 7 | Vento na colina | Passos mancos com eco, coração | Baixo |
| 8 | Gotas, pedra | Rangido da porta, jingle de item, brasa acendendo | Motivo parcial |
| 9 | — | Silêncio, coração, brilho (arpejo de triângulo), dissolução dos Rasgados | Banda completa |
| 10 | Brasa suave | Blips de texto da espada (grave) | Motivo na dominante, pad |

Mix: música ~20 dB abaixo da voz durante a fala, efeitos 12–18 dB, ambiência 20–24 dB; ducking ataque ~150 ms / liberação ~400 ms; vinheta com `music_envelope` e `add_outro_sounds` oficiais.

## 9. Legendas, títulos e leitura

- A caixa de diálogo é a legenda (STYLE §4): borda em camadas (tinta/branco/prata), fundo azul-escuro pontilhado, retrato 32×32 à esquerda quando há falante, fonte de pixels própria de capital ~7 px com sombra de 1 px. Em 1080 px de largura, cada pixel do framebuffer vale 6 px: capital de 7 px = **42 px** na tela, acima do mínimo de 28–36 px. Digita a ~38 caracteres/s, ▼ pisca ao terminar. Cada caixa fica ≥ max(1,8 s, fala + 0,6 s).
- Narração sem retrato (retrato só para Kael na fala dele, e para a espada um ícone de brasa).
- Mensagens de batalha e sistema numa janela fina no topo (y_fb ≥ 44, abaixo da interface superior do Shorts).
- Título em fonte de pixels a 2×, contorno de 8 vizinhos, gradiente linha a linha, dissolução Bayer.
- Margem lateral ≥ 10 px de framebuffer (60 px ≥ 58 px). Nada essencial em x_fb > 160 abaixo de y_fb 150 (coluna de ícones).
- O `.srt` sai do mesmo array de falas.

## 10. Pergunta final e encerramento

Pergunta: **"E você, empunharia essa espada?"** (30 caracteres). Vinheta: `plan.mjs --total 102` → `t0 = 99`, assinatura em 99,35 s, voz até 99,25 s. A pergunta é a última fala; a legenda final sai até ~0,3 s depois de 99 s.

## 11. Continuidade criada neste capítulo

Registrar em `../eldoria-temporada/CONTINUIDADE.md` ao fim: estado de Kael (HP, ferimento, Ignira na mão), Odrin ferido na vila, Lia salva, moradores na ponte, fendas abertas, eclipse em curso, primeira fala de Ignira e o vislumbre dos três heróis (posições e cenários).

## 12. Tempos fechados com as tomadas reais

Cortes (s): 0 · 12 · 20 · 32 · 42 · 52 · 62 · 70 · 80 · 90 · 100 (todos em compasso de 2 s). A fala "Mas, nesta noite…" passou para a abertura da cena 4 (a cena 3 não comportava três falas em 12 s), o que casa com o vermelho escorrendo para as fendas. As duas falas da espada viraram uma única tomada (cada legenda precisa de ≥ 1,8 s e a pergunta precisa de ~3,5 s de leitura antes da vinheta). A fala de Kael na cena 6 ("Lia! Atrás de mim!") é texto do jogo, com blips e sem voz: entra na leitura (`TEXTS`), não no `.srt` de narração.

## 13. Depois do DEMO.md — "não é o demo de novo"

Lido `DEMO.md` só depois deste tratamento. Coincidências encontradas e corrigidas antes de desenhar: (a) o herói do demo tem cachecol vermelho como marca de silhueta e cor protegida — Kael passou a ter óculos de forja de bronze e luva grande, e a cor protegida é o ouro da Chama; (b) o clímax do demo é a cor voltando a partir do herói de costas no limiar — o plano-assinatura daqui passou a ser a frente dourada cruzando o mapa visto de cima.

| Aspecto | Demo | Este capítulo | Difere? |
|---|---|---|---|
| Estrutura | Memória em três eras de profundidade de cor, ponto de salvamento | Uma noite linear, invasão e despertar | Sim |
| Abertura | Rolagem lateral longa por colunata, herói pequeno | Plano fixo da Chama apagando, título | Sim |
| Plano-assinatura | Inclinação por porta de três telas / cor saindo do herói no limiar | Frente dourada pelo mapa de cima | Sim |
| Caminho de câmera | Rolagem → menus → batalha → inclinação na porta → limiar | Fixo → rolagem → inclinação à lua → mapa → batalha → subida → inclinação para baixo → mapa | Sim |
| Forma da trilha | Camadas saem no colapso, silêncio, banda volta na cor, resolve a dominante no fim | Motivo interrompido, camadas saem no eclipse, batalha cortada na hesitação, silêncio, banda no despertar, **termina na dominante sem resolver** | Parcial (mesmos recursos do STYLE no meio) |
| Final | Cartão com CONTINUE | A espada diz o nome; pergunta; vinheta | Sim |

Cinco de seis diferem; a trilha usa recursos listados no STYLE §7 (camadas que saem, banda que volta), por isso conto como parcial.

## 14. Riscos

- Leitura de sprites a 180 px de largura em vertical: personagens importantes com ≥ 1/3 da altura do quadro de jogo nos momentos-chave (retratos e closes por mosaico).
- "Ignira" no ASR: termo crítico; se o Whisper ouvir outra grafia, diagnosticar e só então declarar expectativa alternativa.
- Cenas muito escuras (eclipse) contra `blackdetect`: luma média ≥ ~20 em todos os quadros.
- Fim da mix: pad grave e nada melódico na faixa da voz depois da pergunta (memória do canal sobre LRA e ASR).

## 15. Revisão de 2026-11-10 — profecia no lugar da ciência (pedido do usuário)

Pedido: alterar as falas sobre a lua, retirar a parte científica (só nesta série de Kael) e acrescentar uma profecia. Escolha do usuário entre três versões apresentadas: **profecia em duas partes**.

| Onde | Antes | Depois |
|---|---|---|
| Cena 3, l04 | "Então a lua cheia escureceu e ficou vermelha." | "Então a lua cheia escureceu… e começou a sangrar." |
| Cena 3, l05 | "Num eclipse de verdade, o ar da Terra espalha o azul…" | "Dizia a profecia: quando a lua sangrar, a chama dormirá…" |
| Cena 4, l06 | "Mas, nesta noite, o vermelho escorreu do céu." | "E, nesta noite, …" (o "Mas" contrastava com o fato real, que saiu) |
| Cena 10, s00 (nova, Ignira) | — | "…e um ferreiro a acordará." (90,5 s) |
| Cena 3, l05 | 24,25 s | 24,5 s (a l04 nova termina em 23,9 s; com 0,35 s de intervalo o validador oficial ouvia a fala anterior antes da legenda) |
| Cena 10 | s01 em 90,5 s; pergunta em 93,25 s; vinheta em 97 s | s01 em 92,75 s; pergunta em 95,5 s (95,75 reprovou no readcheck: 3,20 s visíveis contra 3,30 s; s01 em 93,25 deixava o eco de Ignira entrar no início da pergunta e reprovava a sincronia das legendas); vinheta em 99 s |

Consequências: duração 100 → **102 s** (cena 10 com 12 s, corte final no compasso); `make_timeline.py`, `validate_extra.py`, `proof.py`, `film.js` (cena 10: expressão de espanto em 92,9 s, mosaico 95,15–95,75 s, busto abaixo da pergunta a partir de 95,45 s), `make_audio.py` (motivo da cena 10 esticado sob as duas falas de Ignira e terminando na dominante em 93,5 s; pad grave a partir de 95,1 s; eco aplicado às duas falas de Ignira, cortado 0,25 s antes da fala seguinte de qualquer personagem). A profecia passa a ser cânone da série (`../eldoria-temporada/BIBLIA.md` §8). A profecia é ambígua de propósito: "um ferreiro" aponta para Kael sem dizer o nome e não revela o segredo de Aurin (Cap. 7).

Tudo o que depende da voz e da imagem precisa rodar de novo (voice → … → deliver), com revisões visual, sonora e final renovadas por inspeção real.
