# Revisão visual — Parte 3: A Última Missão

Inspeção real feita pelo agente sobre as imagens geradas pelo código atual: `contact-sheet.jpg` (dois quadros por cena), `style-proof.jpg` (três quadros de estilo, incluindo o plano-assinatura da inundação), `comparacao.jpg` (episódio atual, poster do demo, parte-2 e parte-1) e as tiras de 0,2 s abertas: `chave`, `ilha-cresce`, `porta-arquivo`, `cursor-hesita`, `colapso`, `inundacao`, `creditos` e `assopro`. Foram geradas mas **não abertas** nesta revisão: `mosaico-1..6`, `relogio-parado`, `cartao-arquivo`, `escolha` e `vinheta` (a vinheta é o componente oficial, validado pelos checks oficiais).

## O que foi visto e conferido

- **Cena 1 (cais):** Beto entra, Seu Tonico (olhos ciano) entrega a chave; a chave sobe sobre Beto e a janela ITEM OBTIDO aparece sem cobrir os personagens. Barco "Maria Luz" legível (nome na faixa branca do casco). Cena escura, com poste de luz; plano sóbrio.
- **Cena 2 (travessia):** barco fixo no quadro, ondas por profundidade passando mais rápido em primeiro plano, ilha em ciano crescendo à direita. A silhueta da ilha lembra uma cúpula; o reflexo é discreto (as faixas horizontais pequenas quase não aparecem na tira).
- **Cena 3 (ilha):** Beto de costas na porta do ARQUIVO 00, relógio ciano na parede e na HUD, flashes de glitch (paleta invertida, vistos no quadro de 12,6 s da folha de contato), porta que sobe com luz ciano escapando pelo chão (tira `porta-arquivo`).
- **Cena 4 (sala):** cartão do arquivo com retrato de Beto e linha ciano; janela de voz de Marina com retrato, barras pulsando e brilho ciano no rádio. Estantes de fitas, mesa com monitores.
- **Cena 5 (farol):** tilt pela torre de sete faixas até o ponto de salvar; janela SALVAR JOGO com duas opções, mão que passa pelas linhas e para (tira `cursor-hesita`: o cursor fica parado em SALVAR POR CIMA).
- **Cena 6 (escolha):** colapso por degraus visível na tira `colapso` (noite → 16 cores → 8 → 4 cores com coral e ciano protegidos → dissolução Bayer → branco) e inundação por varredura Bayer radial a partir do ponto de salvar (tira `inundacao`): o céu de manhã e a torre listrada surgem, a HUD vira 05:52 e ATENÇÃO cai a ○○○.
- **Cena 7 (créditos):** mapa de cima de manhã, sem ilha; pan para cima em inteiros, duas páginas de crédito (PORTO CORAL / DE MARINA VAZ / MARÉ ALTA; ARQUIVO 02 / BETO - 100% / SALVO: HOJE) legíveis e paradas por ≥ 2,4 s.
- **Cena 8 (quarto):** janela com amanhecer, relógio de parede branco (05:52), TV com a rua de dia, feixe de sol em tabuleiro, cartucho no colo → rosto → caixa; sem ciano. O assopro aparece como pontos brancos 2×2.
- **Pergunta final** legível sobre o quarto, antes da vinheta.
- **Originalidade (DIRECTOR §11):** comparando com o poster do demo e com as partes 1 e 2, ao menos cinco de seis aspectos diferem (estrutura: jornada com menu de arquivos; abertura: cais com chave; plano-assinatura: inundação de paleta; câmera: barco, porta, tilt do farol, créditos sobre o mapa; trilha: resolve a dominante; final: quarto com cartucho guardado e créditos). A repetição de pixel-rpg é intencional (trilogia). Nenhuma composição foi copiada: dock, sea, isle, archive, farol3, credits e room3 são novos; o farol e o quarto reaproveitam apenas sprites e infraestrutura.

## Fraquezas que ficaram (aceitas e declaradas)

- Beto é pequeno na cena 8 e a metade de baixo do quarto é só assoalho (a faixa fica sob a caixa de diálogo e a zona de interface do Shorts).
- A ilha é uma cúpula simples; Dona Cida e Seu Tonico nos créditos são figuras de 7 px, pouco legíveis sobre o mapa.
- Cena 3 com a metade inferior vazia (rochedo escuro) e cena 6 com chão escuro na metade de baixo.
- Os mosaicos entre cenas e a vinheta não foram abertos tira a tira.

Resultado: nenhum defeito que bloqueie a produção (nada cortado, nenhum texto sobre personagem, nenhuma cor fora da paleta nos quadros inspecionados). Um round de correções foi feito antes desta revisão (ilha, nome do barco, assoalho, luz do quarto).
