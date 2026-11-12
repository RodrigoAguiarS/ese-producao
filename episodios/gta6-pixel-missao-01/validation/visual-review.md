# Revisão visual — Missão 01: O Último Carregamento

Inspeção real feita pelo agente sobre as imagens geradas pelo código atual: `contact-sheet.jpg` (dois quadros por cena), `style-proof.jpg` (três quadros de estilo, com o plano-assinatura da perseguição vista de cima), e as tiras de 0,2 s abertas: `emboscada`, `batida` e `zoom-foto`. A `comparacao.jpg` (episódio atual, poster do demo, parte-3 e parte-2) foi gerada mas **não foi aberta** nesta revisão. Também **não foram abertas** as tiras `mosaico-1..5`, `aceitar-missao`, `ultrapassagem`, `lona-maleta`, `curva`, `beco`, `minimapa`, `entrega`, `mensagem` e `vinheta` (a vinheta é o componente oficial).

## O que foi visto e conferido

- **Cena 1:** Beto em rolagem de calçadão à noite, orelhão que pisca ao tocar, "!" sobre ele; janela de missão (MISSÃO SECRETA / O ÚLTIMO CARREGAMENTO / RECOMPENSA ¢ 0500) com cursor em ACEITAR; depois a janela de voz com retrato "?". HUD da Parte 1 com linha de objetivo.
- **Cena 2:** conversível Brisa em rolagem com trânsito nas duas faixas, barra de progresso até o pórtico PORTO, faróis em dither.
- **Cena 3:** pátio de contêineres escuro (guindastes, pilhas), carro Corsário, maleta saindo do porta-malas e janela ITEM OBTIDO sem cobrir Beto.
- **Cena 4:** capangas de terno escuro correndo, balão PEGA ELE!, Corvo chegando e Beto fugindo com a maleta (tira `emboscada`).
- **Cena 5:** cidade vista de cima, ruas em grade, curvas, caixa na pista e Corvo que bate e roda (tira `batida`).
- **Cena 6:** beco de tijolos e rua estreita com o minimapa; Corvo batendo nas caixas (visto no quadro de 38,5 s da folha de contato).
- **Cena 7:** estacionamento do cine abandonado, Brisa estacionada, Beto com a maleta, "MISSÃO CUMPRIDA", maleta aberta com a miniatura ciano, e o zoom por mosaico que cresce até a fotografia (tira `zoom-foto`, 8 quadros).
- **Cena 8:** fotografia com moldura e legenda em ciano (Beto de costas no Farol), mensagem em ciano em janela; a pergunta oficial sobre a foto, sem cortar o rosto de Beto.
- **Vertical nativo:** o quadro é 180×320 ×6, ocupa toda a tela, sem barras pretas; legendas, HUD e janelas dentro das zonas seguras.
- **Originalidade:** composição, câmera e encenação são novas (nenhuma cena das partes 1–3 foi reutilizada); só sprites de Beto, carros, HUD e fonte vêm da infraestrutura. O ciano só aparece na fotografia, moldura, legenda e mensagem; o coral só em Beto.

## Defeitos e fraquezas aceitos (declarados)

- A ação fica no terço do meio e a parte de baixo do quadro é vazia (faixa sob a caixa de diálogo e a interface do Shorts); personagens são pequenos (~44 px de 320).
- Cena 3 e 4: pátio com poucos contêineres por quadro e pouco contraste; o Corvo da cena 4 chega pequeno na borda esquerda.
- Cena 5: a perseguição de cima tem poucos veículos ao mesmo tempo (conversível, dois Corvos e um táxi); a derrapagem é só fumaça de dither.
- Cena 1: Beto é pequeno e o orelhão é discreto.

Nada bloqueia a produção (nenhum texto cortado, nenhuma cor fora da paleta nos quadros inspecionados). Um round de correção foi feito antes (bug do motor `rect`, que pintava o quadro inteiro de cinza).
