# Revisão visual — Missão 04: Traição na Cidade

Inspeção real feita pelo agente sobre as imagens geradas pelo código atual: `contact-sheet.jpg` (dois quadros por cena), as folhas de quadros de desenvolvimento (23 quadros, três folhas) e as tiras de 0,2 s abertas: `traicao` e `saida-portao`. **Não foram abertas** nesta revisão: `style-proof.jpg`, `comparacao.jpg`, `mosaico-1..5`, `alerta`, `ligacao`, `portoes`, `emboscada`, `fuga-pe`, `perseguicao`, `batida-barricada`, `batida-van`, `zoom-terminal`, `aviso-final` e `vinheta` (a vinheta é o componente oficial).

## O que foi visto e conferido

- **Cena 1 (Farol):** Beto de pé com o dispositivo ciano, janela PREVISÃO 003 / ALVO SERÁ ELIMINADO. / MISSÃO 04 · 00:04, ponto de salvar dourado, Brisa estacionado, câmera de segurança no poste (movida abaixo da janela depois da primeira inspeção, onde ficava escondida).
- **Cena 2:** Brisa pela orla à noite com trânsito, janela de Zeca com retrato e minimapa com rota até o ponto P.
- **Cena 3:** estacionamento subterrâneo (pilares azulados com faixa de aviso, luminárias, parede com porta da escada, carros dormentes); Brisa chega, Beto caminha até Zeca ao lado do táxi; portões descem.
- **Cena 4:** cinco agentes armados com pistolas cercam Beto; Zeca com retrato de olhos ciano e a legenda "AGENTE DO ORÁCULO" em vermelho (tira `traicao`, 9 quadros).
- **Cena 5:** corrida pela garagem com barril e carrinho, agentes atrás, Brisa arrancando e passando pelo portão (tira `saida-portao`: o portão bate depois do carro, que passa à frente dele).
- **Cena 6:** cidade vista de cima com três Corvos, barricada, van e dois perseguidores derrubados (quadros de 35,3 e 38,0 s da folha de contato).
- **Cena 7:** o zoom da tela do dispositivo vira o terminal de tela cheia com PROJETO ORÁCULO / CENTRO DE CONTROLE / TORRE MERIDIANA e o corte da torre com o subsolo em ciano.
- **Cena 8:** Beto de costas no mirante, Torre Meridiana ao fundo, a pergunta oficial sobre a cena; a janela da mensagem de Zeca foi vista nos quadros de desenvolvimento (50,5 s). Depois do check de movimento contínuo (a cena parada passava de 1 s sem mudança), acrescentei nuvens à deriva, faróis de carros pela cidade e um facho giratório na coroa da torre, e revi quadros de 50,5, 55,5, 58 e 60 s: o facho é discreto e não cobre a pergunta oficial.
- **Vertical nativo:** 180×320 ×6, sem barras pretas; HUD, legendas e janelas dentro das zonas seguras.
- **Continuidade visual:** Beto, Brisa, Zeca (boné vermelho, camisa amarela), Corvos, táxi, orla e Farol seguem os desenhos das missões anteriores; o ciano aparece só no Oráculo.
- **Originalidade:** composições e encenação novas (garagem, finale, perseguição com percurso e barricada próprios); reaproveitados só sprites, HUD, fonte, orla, Farol e cidade de cima.

## Fraquezas aceitas

- Personagens pequenos (~44 px de 320) e a base do quadro vazia (zona da caixa de diálogo e da interface do Shorts).
- A garagem é azulada e uniforme; os portões da cena 5 parecem passar atrás do carro, não sobre ele.
- Na perseguição de cima há poucos veículos ao mesmo tempo; a derrapagem é só fumaça.
- A Torre Meridiana na cena 8 fica parcialmente atrás da HUD.

## Correção posterior a pedido do usuário (armas nas mãos)

O usuário apontou que as pistolas dos agentes não estavam nas mãos (a arma flutuava ao lado do corpo). Corrigi `withGun` em `src/main.js`: o braço sai do ombro, a mão (pele) segura a pistola e o cano aponta para o alvo (e o clarão do tiro sai do cano); a pistola ganhou cores mais claras para ler contra a garagem; reespacei os agentes da cena 4 para que as armas não fiquem escondidas atrás de outro agente. Revi quadros de 21,45 s e 28,6 s depois da correção: cada agente tem uma pistola na mão estendida, apontada para Beto ou para a fuga.
