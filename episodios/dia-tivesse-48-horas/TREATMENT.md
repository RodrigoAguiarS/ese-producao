# TREATMENT — E se o dia tivesse 48 horas?

Episódio novo do canal E SE...? · slug `dia-tivesse-48-horas` · vertical 1080×1920 · 30 fps · ~100 s (vinheta oficial nos últimos 3 s, dentro da duração) · 10 cenas · narração pt-BR (edge-tts `pt-BR-AntonioNeural`, rate +0%, pitch −2 Hz, padrão de config/canal.json).

Escrito **antes** de abrir `styles/tilt-shift/DEMO.md` ou o código do demo (só a lista de nomes de arquivos da pasta foi vista ao conferir a viabilidade).

## 0. Histórico editorial e escolha do estilo

- Dois episódios anteriores, pela ordem explícita dos manifestos (sem mtime): **terra-tivesse-duas-luas** (`hologram-hud`, entregue em 2026-11-11, cujo manifesto registra que vem após o Cap. 10) e **eldoria-capitulo-10** (`pixel-rpg`).
- Candidatos considerados (catálogo: tempo, rotação, luz do Sol, vida cotidiana):
  1. **`tilt-shift` (Tilt-Shift Miniature)** — o time-lapse é a linguagem nativa do estilo e o tempo é o assunto. Um relógio de time-lapse com leitura de velocidade é previsto pelo próprio STYLE.md (§4). Estrutura "um dia, do amanhecer à noite" consta no espaço de variação (§11). Nunca usado no canal (conferido nos 30 manifestos de episodios/ e nos TREATMENT de output/).
  2. `isometric-picture-book` — bom para rotina diária com pessoas, mas a luz do Sol e as sombras (o centro do tema) não são materiais do estilo; família visual próxima de `iso-infographic`, o estilo mais repetido do canal (12 episódios).
  3. `paper-lantern` — luz atravessando papel serve à alternância dia/noite, mas já foi usado 3 vezes no produtor e em uma prévia do Sol; pouca capacidade para mostrar marés, campos e cidades em escala.
- **Escolha: `tilt-shift`**, pasta oficial `styles/tilt-shift`. Uma frase: um dia de 48 horas é, literalmente, um time-lapse mais lento de um mundo em miniatura, e o estilo transforma a velocidade do tempo em leitura visual imediata. Difere de `hologram-hud` (wireframe escuro, HUD) e `pixel-rpg` (2D pixelado) em material, cor, câmera e som.
- Viabilidade: three.js já presente no Lemo (`core/three/`), GPU NVIDIA RTX 3060 nesta máquina; episódios three.js anteriores renderizaram no fluxo. Render 3D com DOF é mais caro: limitar contagens de instâncias e testar o tempo por quadro na prova.

## 1. Premissa e honestidade científica

**Premissa fictícia declarada na voz:** "Imagine uma Terra que sempre girou assim". Não é a Terra freando de repente (cenário catastrófico já explorado pelo canal em `terra-parar-girar-cinco-segundos`); é um planeta em equilíbrio com rotação de 48 h, mesma órbita, mesma Lua, mesma inclinação do eixo. Consequências derivadas por física simples são apresentadas como cálculo ("seriam uns cinco"), as de modelos climáticos com "modelos indicam", as biológicas como resultado experimental atual extrapolado com "poderia". Detalhe e fontes em FACTS.md.

## 2. Três estruturas candidatas

**A. "O relógio que não fecha" (contagem dupla).** Dois relógios lado a lado (24 h e 48 h) avançam juntos; a cada volta do relógio de 24 h, o mundo de 48 h está só na metade. Lista de consequências ao longo da contagem. *Prós:* leitura imediata da premissa. *Contras:* tela dividida briga com o desenho do tilt-shift (um lugar, uma lente); vira gráfico, não lugar; final previsível ("o relógio fecha").

**B. "Um só dia, do amanhecer à próxima aurora" (locked vantage).** Uma única cidade-miniatura vista do alto atravessa um dia inteiro de 48 h, em ordem cronológica: amanhecer → tarde longuíssima → anoitecer → noite longuíssima → nova aurora. Cada consequência é encenada no horário em que ela se manifesta (calor à tarde, geada na madrugada, maré, plantas, pessoas acordadas na noite longa). O relógio de time-lapse mostra a hora `HH:MM / 48:00` e a velocidade (`×3600`, `×1`). *Prós:* o tempo é o ator; a estrutura é o próprio tema; o final pode ecoar a abertura (o sol nasce de novo, 48 h depois). *Contras:* risco de monotonia de um lugar só — resolver variando bairros, escala e câmera dentro do mesmo lugar (porto, deserto, campo, praça, encosta).

**C. "Antes e depois na mesma esquina" (comparação).** Cada cena mostra a mesma esquina no dia de hoje e depois no de 48 h (corte em speed-drop). *Prós:* comparações diretas. *Contras:* dobra o número de planos com pouca ação nova; a comparação constante esconde o "como seria viver lá".

**Escolhida: B.** É a única em que a forma (um dia contínuo observado de cima, acelerado) é a afirmação científica; a comparação com o dia de hoje entra só onde importa (relógio de pulso de 24 h11 na cena humana, raio do equador, marés), por rótulos no mundo. Abertura e final saem do tema: começa com um relógio pintado numa praça marcando 00:00 de 48, termina com o segundo nascer do sol sobre a mesma praça.

## 3. Logline e arco

**Logline:** numa cidade-miniatura de uma Terra que gira duas vezes mais devagar, acompanhamos um único dia de 48 horas — do amanhecer ao amanhecer — e descobrimos como o Sol, o vento, o mar, as plantas e o nosso relógio interno mudariam.

- **Setup (0–20 s):** a praça-relógio; a premissa; o Sol que leva 24 h para cruzar o céu.
- **Desenvolvimento (20–70 s):** tarde que esquenta demais; o planeta menos achatado; ventos e nuvens maiores; a maré que sobe uma vez por "dia lunar" de 26 h; anoitecer; geada no interior.
- **Virada (70–85 s):** a noite de 24 h e as pessoas: plantas e corpos têm relógios afinados com o dia; o nosso marca 24 h 11 min. Speed drop: tempo real numa janela acesa no meio da noite longa.
- **Final (85–100 s):** o dia real também está crescendo — dinossauros, 23 h 30; no ritmo atual, 48 h levariam uns 5 bilhões de anos. A segunda aurora volta à praça-relógio; pergunta; vinheta.

## 4. Referências de direção (benchmark próprio)

1. **Fotografia de time-lapse "holy grail" (dia → noite → dia em plano fixo)**, como a praticada em documentários de natureza da BBC (série *Planet Earth*, sequências de cidades e desertos em time-lapse). *Aprender:* a luz como protagonista; a transição dia/noite só funciona com ajuste contínuo da exposição (a imagem não pode escurecer até o preto; noite = baixa saturação, luzes acesas). *Não levar:* nenhum plano, lugar, trilha ou locução.
2. **Minimalismo de pulsação de Steve Reich (*Music for 18 Musicians*, 1976).** *Aprender:* acordes pulsantes que mudam de seção em seção, vozes entrando uma a uma, a pulsação como relógio. *Não levar:* nenhuma melodia, acorde ou sequência; a partitura é original, sintetizada e amostrada localmente.

## 5. Cenário (o lugar)

Uma cidade costeira inventada, sem marcos reais nem marcas: casario baixo caiado (2–4 andares), telhados terracota, persianas azul-cobalto, uma **praça circular com um relógio de 48 horas pintado no piso** (o mostrador e números 0–47; ponteiro único = sombra de um gnômon/obelisco central), um **porto** com píer de pedra, barcos e régua de maré, um **campo de girassóis** e estufas na borda do vale, e, atrás do morro, a **orla de um deserto** (areia, estrada reta, poucos postes). Todos os bairros pertencem ao mesmo modelo, o que garante a continuidade "um lugar, um dia"; a variedade vem de escala, ângulo e hora.

Paleta (STYLE §3): ground claro e quente (cal, areia), acentos de doce (cobalto, terracota, amarelo-girassol), verdes muito saturados, asfalto e pedra escuros para que marcas brancas e barcos saltem; sombras azuis limpas; noite com saturação baixa e janelas âmbar.

## 6. Plano de cenas (10 cenas; tempos aproximados, ajustados à fala real na timeline)

Hora do relógio = hora do dia de 48 h no mundo filmado (00:00 = meia-noite, 12:00 = amanhecer no equinócio do lugar, 24:00 = meio-dia, 36:00 = pôr do sol).

| # | Tempo | Hora (48 h) | Ação e conteúdo | Enquadramento / ângulo | Câmera | Por quê |
|---|---|---|---|---|---|---|
| 1 | 0–9 s | 11:40→12:30 | Gancho. Top-down da praça-relógio de 48 h: a primeira luz alcança o piso; o letreiro pintado "48 HORAS" no centro; pessoas-cápsula cruzam a praça a ×1 e, no corte do beat, aceleram (×600). Premissa. | Plano geral zenital (top-down) | Top-down girando devagar, depois **inclinação** para oblíquo 50° ("um padrão que vira lugar", STYLE §11) | O relógio de 48 h é a premissa em uma imagem; gancho nos 3 s |
| 2 | 9–19 s | 12:30→24:00 | O Sol leva 24 h para cruzar o céu. Plano fixo da cidade inteira; sombras varrem lentamente; a leitura de time-lapse mostra a hora correndo e `×3600`. | Grande plano geral oblíquo 48°, alto | **Plano fixo atravessando horas** (locked frame), só um deslize lateral mínimo | O tempo é o ator; mostra a duração do dia por comparação com o relógio |
| 3 | 19–30 s | 24:00→33:00 | Tarde longa e quente: estrada do deserto atrás do morro; um caminhão-cápsula atravessa; brilho de calor; termômetro de rua sobe; corte para a orla do mar onde a variação é menor (rack). | Plano geral oblíquo do deserto → orla | **Faixa nítida segue** o caminhão; **rack da faixa** do interior para a orla | Contraste continente × mar; band as pointer |
| 4 | 30–41 s | 33:00 | Planeta menos achatado. No gramado do parque, duas elipses pintadas por jardineiros-cápsula (exagero ×300 declarado na placa): hoje 21 km de diferença entre raio equatorial e polar; aqui ~5 km. | Top-down do campo | **Subida vertical** com altura logarítmica após a pintura (revelação de escala) | Títulos vivem no mundo; a subida comunica escala planetária sem sair da maquete |
| 5 | 41–51 s | 33:00→35:00 | Coriolis pela metade: grandes **sombras de nuvem varrem a cidade** — sistemas de tempo maiores; bandeiras e cata-ventos; a sombra cobre a cidade inteira de uma vez. | Grande plano geral, mais alto que a cena 2, outro azimute | **Rotação lenta** top-down → oblíquo | Native move "cloud shadows sweeping" para escala dos sistemas |
| 6 | 51–61 s | 35:00→37:30 | Maré: porto em plano fixo; a água sobe pela régua de maré (marcas "12h25" hoje × "26 h" aqui pintadas na régua); barcos sobem; o sol se põe (36:00); primeira luz de poste. Mês lunar < 15 dias, ano de ~182 dias em placa do porto. | Plano médio-geral oblíquo do píer | **Push lento** sobre o píer | A maré é um sistema que "esquenta"; push = atenção crescente |
| 7 | 61–70 s | 37:30→44:00 (noite) | Noite longa: as luzes da cidade traçam **long-exposure light trails** (carros, barcos); depois, interior do continente: geada branca cobrindo os campos, enquanto a orla continua escura e úmida. | Grande plano geral noturno → plano geral do vale | **Travelling lateral** ao longo da estrada costeira | Long-exposure light; a noite tem material próprio |
| 8 | 70–79 s | 44:00→47:00 | Relógios da vida: estufa e campo de girassóis no escuro, depois a primeira luz azul; as plantas "esperam" o sol; placa da estufa: "relógio combinado com o dia → cresce mais". | Plano geral oblíquo do campo | **Faixa estreitando** sobre uma fileira | Intimidade com o mundo vivo |
| 9 | 79–89 s | 46:00 (madrugada) | Humanos: **mergulho contínuo** do alto até a altura de uma janela acesa; **speed drop ×3600 → ×1**: uma pessoa (figura maior, material com brilho suave) acordada, com relógio de pulso "24:11"; silêncio quase total. Caverna/experimento citado na voz. | Do grande plano geral ao **plano médio na altura do ator** (exceção prevista no STYLE §2) | **Mergulho contínuo com rampa de velocidade** + faixa estreita | O plano-assinatura: a única coisa pequena que importa — nós; o tempo real chega com o silêncio |
| 10 | 89–100 s | 47:00→12:30 do dia seguinte | Volta à praça-relógio: o segundo amanhecer; a sombra do gnômon volta ao mesmo número da abertura; letreiro "23 h 30 (Cretáceo)" no mural; pergunta na tela; **vinheta oficial** nos últimos 3 s. | Plano geral oblíquo da praça → zenital | **Subida vertical** lenta, escala e fechamento | Fecha o arco que abriu em top-down; eco da abertura |

Matriz de enquadramentos: zenital (1, 4, 10), grande geral oblíquo (2, 5, 7), geral (3, 6, 8), médio na altura do ator (9). Movimentos distintos: rotação/inclinação, plano fixo, siga-faixa + rack, subida vertical, push, travelling lateral, estreitamento, mergulho com rampa — oito. Nenhuma sequência de mais de duas cenas com a mesma direção de câmera.

## 7. Técnicas características do estilo (≥ 3, ligadas às cenas)

1. **Faixa de foco tilt-shift (DOF física + banda em espaço de tela)** que segue o sujeito projetado a cada quadro (`band.follow`): cenas 3 (caminhão), 6 (píer), 8 (fileira, faixa estreitando), 9 (faixa estreita no ator).
2. **Gagueira de time-lapse**: o mundo (carros, pessoas, barcos, nuvens, Sol, água) atualiza a 10 Hz (3 quadros a 30 fps) em velocidade alta, câmera suave em todos os quadros; abaixo de ×2 o movimento fica sedoso; **speed drop ×3600 → ×1** na cena 9.
3. **Relógio de time-lapse com leitor de velocidade** (`HH:MM / 48:00 · ×3600 TIME-LAPSE` / `×1 TEMPO REAL`, monoespaçado), presente em todas as cenas acima das legendas — é o velocímetro do tema.
4. **Sol trapaceado por plano + céu por relógio** (luz dura, sombras azuis, hemisfério quente); **noite com baixa saturação**; **sombras de nuvem varrendo** (cena 5); **rastros de luz de longa exposição** (cena 7).
5. **Títulos no mundo**: relógio pintado na praça, elipses e números pintados no gramado, régua de maré no píer, placas de rua/porto/estufa.

## 8. Legendas e títulos

Legendas como sinalização do lugar: placa de rua (fundo azul-cobalto, borda branca, cantos arredondados, como placas de logradouro do lugar), fonte **Overpass** (OFL, revival de Highway Gothic, se disponível localmente no Lemo; caso contrário, registrar exceção), dentro da faixa desfocada inferior, acima da interface do Shorts (y ≤ 1440), margens ≥ 58 px, ≥ 44 px de corpo. Duração ≥ max(1,8 s, fala + 0,6 s). Relógio de time-lapse no topo da área segura (y ≥ 250), monoespaçado.

## 9. Cue map (partitura)

- **Tempo:** 120 BPM, compasso 4/4 (2 s por compasso); pulsação de colcheias (4 Hz) = relógio do mundo; a gagueira de 10 Hz do time-lapse fica independente da pulsação mas as mudanças de velocidade caem em barras.
- **Instrumentação (STYLE §7, sem piano e cordas genéricos):** marimba (pulso), vibrafone (acordes pulsantes), glockenspiel/celesta (eventos), woodblock (cortes e relés), kalimba (cena das plantas), sinos afinados (preamar, por do sol). Amostras do Lemo se disponíveis (sampler), senão síntese modal própria.
- **Forma da trilha (própria do tema, não do demo):** a trilha segue o arco do Sol — **cresce do amanhecer ao meio-dia** (vozes entrando uma a uma, cenas 1–3), **sustenta e se desloca de fase** na tarde (cenas 4–5, duas marimbas em phasing), **desce de registro ao anoitecer** (cena 6, sinos), **rarefeita na noite** (cena 7–8: vibrafone esparso, notas únicas para eventos), **tape-stop para silêncio no speed drop** (cena 9), e **renasce** com o segundo amanhecer (cena 10) até a vinheta.
- **Cortes nas barras:** cada cena começa num início de compasso arredondado na timeline real (ajuste fino na timeline).

## 10. Tabela de som

| Seção | Ambiência | Foley/efeitos | Música |
|---|---|---|---|
| 1 Praça | brisa grave, pássaros de manhã (chiado granular removido em 2026-11-11, pedido do usuário) | passos em pedra em ×1; relé/clack no salto para ×600 | marimba sozinha, pulso |
| 2 Sol | brisa grave e pássaros esparsos (sem chiado) | tique de relé a cada hora do relógio | + vibrafone acordes |
| 3 Deserto/orla | vento seco → ondas na orla (J-cut) | motor do caminhão em time-lapse (tom alto); cigarra removida (ruído) | + woodblock, celesta |
| 4 Gamado | brisa | rolagem grave do carrinho de marcação (spray de ruído removido), whoosh da subida | phasing de marimbas |
| 5 Nuvens | vento crescendo, bandeiras | rajadas, guarda-sol batendo | phasing, registro grave |
| 6 Porto | água no píer, gaivotas | ranger de cordas, sino de boia na preamar | sinos afinados no pôr do sol |
| 7 Noite | grilos, mar distante | carros (whoosh de luz), estalos da geada | vibrafone esparso |
| 8 Plantas | quase silêncio, orvalho | gotejo, folhas | kalimba |
| 9 Janela | **silêncio quase total** (tape-stop) → tempo real: tique do relógio de pulso, respiração da sala | tique-taque, caneca | nada (silêncio real), retorno só no corte |
| 10 Aurora | pássaros da manhã voltando (L-cut da janela) | relés retomam | tema completo, vinheta com ducking oficial |

Silêncios: (1) antes da virada, no fim da cena 8 → 9 (tape-stop); (2) curta respiração após a pergunta, antes da assinatura. J-cut na cena 3 (ondas antes da orla) e L-cut entre 9 e 10 (tique de relógio sobre a aurora).

## 11. Pergunta final e encerramento

- **Pergunta:** "Vinte e quatro horas de sol, vinte e quatro de noite... você se adaptaria?" (texto na tela, destaque na última palavra). A voz termina na pergunta, sem convite falado, seguindo o precedente do canal (episódios chovesse, ia-controlasse, duas-luas).
- **Tempo:** duração total alvo ~100 s (faixa 90–120 s); `t0 = total − 3`; assinatura em `t0 + 0,35 s`; a última fala deve terminar até `t0 + 0,25 s`, conferido por `plan.mjs` na timeline. A legenda final sai até ~0,3 s após `t0`.

## 12. Exceções previstas (registradas em episode.json)

- STYLE §5 e exemplos a 24 fps → **30 fps** (validador oficial da vinheta); gagueira a 10 Hz = 3 quadros, equivalente à de 8 Hz a 24 fps.
- STYLE §7 −14 LUFS → **−16 LUFS** (canal; master compartilhado).
- STYLE §7 "música ducked ~8 dB" → referências do canal (música ~20 dB abaixo da voz durante a fala).
- Legendas: regra do canal (placa dentro da faixa inferior, acima da interface do Shorts).
- Mapas (DIRECTOR §13): nenhum mapa ou globo real; as elipses da cena 4 são esquemas sem continentes.

## 13. Revisão pedida pelo usuário (2026-11-11, após a entrega)

O usuário não gostou dos ruídos do início do vídeo. Diagnóstico: o "chiado granular de mundo acelerado" (ruído 2,5–9 kHz) que a paleta do STYLE §7 sugere para o time-lapse, mais o vento de banda larga do plano em tempo real e o whoosh do salto para ×600. Mudança: chiado granular removido de todas as cenas, cigarra de ruído (cena 3) removida, spray da tinta trocado por rolagem grave, vento das cenas 1, 5 e do início mais grave e baixo, whoosh dos saltos de velocidade trocado por clique de relé. A forma da trilha, a voz e a imagem não mudaram.
