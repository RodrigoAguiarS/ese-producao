# Revisão visual — Capítulo 4: A Muralha

Data: 2026-11-10. Revisor: agente (Claude), por inspeção das imagens geradas pelo código real (`tools/proof.py`, still.mjs a 1080×1920).

Arquivos olhados:
- `contact-sheet.jpg` (20 quadros, 2 por cena);
- `style-proof.jpg` (3 quadros-estilo);
- `comparacao.jpg`;
- as 18 tiras em `strips/`;
- a folha de modelo do capítulo (`stills/ref/sheet6_0.jpg`);
- `validation/gold-check.json`.

O vídeo final ainda não existe nesta etapa: movimento contínuo e ritmo são julgados pelas tiras de 0,1–0,5 s, não por reprodução.

## Correção feita durante a revisão

| Achado | Onde | Correção |
|---|---|---|
| O mosaico (zoom de pixel) também pixelava a caixa de diálogo: "Essa brasa… Onde achou essa espada?" ficava ilegível por ~0,4 s, e o mesmo acontecia com "Esse é o sinal dos guardiões do Santuário!" no match cut | `strips/brasa-mosaico.jpg` 40,55–40,85 s; `strips/match-cut-escudo.jpg` 85,0–85,2 s | `render()` em `src/film.js`: o pós-processamento (mosaico, redemoinho) agora devolve os pixels das áreas marcadas como interface. Provas refeitas; nas tiras novas as caixas ficam nítidas durante o mosaico |

## O que as provas mostram, cena a cena

1. **A estrada vermelha.** O desfiladeiro de arenito em profundidade frontal, os três vindo em direção à câmera. As figuras crescem em degraus ao passar os marcos (`estrada-aproximacao`).
2. **Pedrarrubra.** A inclinação desce pela torre com estandartes vinho até o portão. O título "A MURALHA · CAPÍTULO 4" aparece sobre a pedra e é legível (readcheck: 3,52 s visível).
3. **O alerta.** Adarve em rolagem lateral; os braseiros perdem o brilho um a um (`braseiros-apagam`). Thessa fora de quadro aparece em silhueta na caixa. O sino da trilha para na ordem dela.
4. **Thessa.**
   - Contra-plongée com a escada: a lança barra os três (`lanca-ficha`).
   - A ficha THESSA · ESCUDEIRA tem moldura de pedra, HP/MP e ícones de escudo e lança.
   - O escudo-torre com o sol mostarda é reconhecível nas costas e na mão.
5. **Ela reconhece Ignira.** Kael é visto de costas, com a brasa de ouro no punho da espada. O mosaico leva aos retratos alternados; o não falante fica escurecido.
6. **A luz vermelha.**
   - Plongée sobre a planície: as sombras longas dos pilares e a luz que passa entre elas fica vermelha.
   - Os três marcadores aparecem logo depois de "Três pontos!" (`marcadores-silencio`).
   - O braço de Iros com o astrolábio aponta.
7. **O ataque.** A face da muralha vista de baixo: as fendas abrem nos três pontos e os Rasgados sobem a face (`fendas-escalada`). O redemoinho de encontro fecha a cena (`redemoinho`).
8. **A batalha da muralha.**
   - Corte vertical da muralha, com janela de grupo e HP/MP.
   - A lança do guarda atravessa ("SEM EFEITO!").
   - Turno de Thessa: o escudo acende em branco-prata e uma parede de luz empurra os Rasgados face abaixo ("REPELIDOS!", `escudo-prata`).
   - Nara: a flecha de seiva e o cipó verde que puxa Iros ("CIPÓ DE SEIVA!", `cipo-nara`).
   - Kael só age depois de "Agora, Kael!": salta para o cipó e **desce com o risco dourado de cima a baixo** enquanto a narração diz "Só a luz dourada de Ignira…" (`golpe-dourado-cipo`). O pouso tem flash e partículas de ouro, seguidos de "DESFEITOS!".
   - O sol some em 77,5 s e o quadro vira noite por degraus (`por-do-sol`).
9. **O símbolo.**
   - Ao pé da muralha, o bloco cai e a areia escorre (`simbolo-cai`), revelando o **anel de sol com chama em relevo**.
   - O mosaico vai do símbolo para o **sol do escudo, mesmo anel com o centro vazio** (`match-cut-escudo`). O match cut lê bem: mesma posição, mesmo raio.
10. **Os quatro.**
    - Adarve noturno com estrelas e lua; Thessa afivela o escudo nas costas.
    - "THESSA ENTROU NO GRUPO!" aparece com a quarta linha THESSA revelada na janela de grupo (`os-quatro`).
    - A narração "No horizonte…" começa com a mensagem ainda no alto; o corte para o geral noturno acontece no meio da frase.
    - Os quatro aparecem pequenos diante da muralha; a escuridão de borda trêmula sobe ao sul com o ponto vermelho pulsando (`descida-escuridao`).
    - A pergunta e a vinheta oficial seguem (`final-vinheta`): a pergunta ocupa o centro, sem nada importante atrás dela.

## Cor protegida (índices do framebuffer, `validation/gold-check.json`)

Ouro (índices 38–41) aparece só em Ignira e na luz dela:
- 1,6 s, 16,4 s e 98,6/100 s: a brasa, 1 px;
- 40,6 s: o close da brasa no punho;
- 45,66 s: o ponto no quadro de Kael;
- 65,6 s: a brasa no sprite de Kael na batalha;
- 75,84 s: o risco dourado no cipó.

No geral noturno final, todos os pixels de ouro estão na brasa (`final_only_ember: true`). O sol do escudo e o símbolo usam mostarda e terra, não o ouro.

## Comparação (`comparacao.jpg`) e teste dos seis aspectos

Comparado com o poster do demo e com as folhas dos Caps. 3 e 2, o resultado confirma o TREATMENT §13:

| Aspecto | O que muda |
|---|---|
| Paleta dominante | arenito, poente vermelho e noite azul (Cap. 3: verde, cobre e azul; Cap. 2: floresta) |
| Eixo de câmera | aproximação frontal, inclinação para baixo e corte vertical de muralha (Cap. 3: grua e lateral) |
| Batalha | vertical, com inimigos escalando (Caps. 2–3: batalha lateral) |
| Interface | ficha de personagem e menu de convidado em pedra |
| Transição-assinatura | risco dourado descendo pelo cipó |

Mantidos por continuidade da série: os sprites dos três heróis, as caixas de diálogo azuis e a vinheta.

## Observações que ficam (não bloqueiam)

- Em 40,70 s, um quadro mostra uma faixa cinza sob a caixa de diálogo, resto do mosaico nas bordas da área preservada; dura ~2 quadros.
- O flash branco do pouso de Kael (76,25–76,32 s) também clareia a caixa de narração por ~2 quadros. A leitura não é afetada (readcheck aprovado).
- Na cena 9, a muralha vista ao pé aparece como um bloco escuro à esquerda contra o céu do anoitecer; lê como "base de torre". Foi assim no storyboard aprovado.
- A folha de modelo `sheet=6` tem dois rótulos cortados na borda ("túnica vinho · so…", "escudo · símbolo" sobre o brilho). É material de referência; não entra no vídeo.
- `readcheck` aprovado em todas as janelas (título, ficha, quatro mensagens de batalha, "THESSA ENTROU NO GRUPO!" e a pergunta da vinheta).
