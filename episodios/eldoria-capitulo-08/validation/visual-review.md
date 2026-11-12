# Revisão visual — Capítulo 8 (A Mentira de Thessa)

Inspeção real das provas geradas por `tools/proof.py` a partir do código e da timeline atuais (`validation/proof-index.json`).

## O que foi olhado
- `contact-sheet.jpg` (2 quadros por cena, 22 quadros), `style-proof.jpg` (3 quadros-estilo), `comparacao.jpg` (folha atual × poster do demo × Caps. 7 e 6).
- Tiras críticas a 0,15–0,5 s: `match-cut-escudo`, `mentira-degrau` e `chama-baixa-rasgo` olhadas quadro a quadro; as demais em visão geral.
- Folha de modelo `?sheet=13` (os registros) e as folhas 1–12 renderizadas em `stills/ref/` (identidade da série inalterada: os 17 módulos anteriores têm os hashes de `REFERENCIA-VISUAL.md`).
- `validation/gold-check.json`: o ouro (38–41) aparece só em Ignira e na luz dela; no geral noturno final (109,5 s) todos os pixels de ouro estão na brasa de Kael (`final_only_ember: true`).

## Achados e correções (uma rodada)
- **Cenas da cripta escuras demais** (4, 5, 7, 8 e 10): a escuridão base caiu de 2 para 1 degrau. Os personagens e a parede ficam legíveis, e a mentira continua visível. Na cena 10, quando Kael recolhe Ignira, o quadro volta a escurecer 2 degraus.
- **A mentira (cena 4):** em "Não." (31,9 s) a luz de Ignira encolhe e tudo fora dela perde um degrau. A parede some e a cena fica assim até o corte. Conferido na tira `mentira-degrau`; a caixa de diálogo fica na tabela normal.
- **A janela de mensagem** THESSA GUIA O GRUPO reprovava o readcheck por 0,01 s; entrada antecipada para 96,85 s (readcheck aprovado).
- **Match cut (cena 3):** o último sinal da folha e o sol do escudo estão na mesma posição de tela (90, 120) e com o mesmo raio e geometria (`sunRing`). O papel vira aço sem salto (tira `match-cut-escudo`).
- **O rasgo (cena 6):** os quatro pedaços chegam em 52,3 / 53,7 / 55,1 / 56,5 s; o centro nunca chega; a Chama baixa e a fumaça sobe só no braseiro, sem ninguém junto dele (coerente com o Cap. 1). Os encapuzados não têm rosto (abertura do capuz escura). A pista (a luz de Ignira pulsa em "Queriam salvar alguém.") é discreta: a borda alta do chão clareia e volta (tira `pista-luz-ignira`).
- **Janela de GRUPO:** THESSA apaga em 3 degraus (66,0 / 67,3 / 69,6 s), volta ao prata em 78,9 s e à cor em 92,2–93,0 s; sobe ao topo em 96,3–97,1 s com o cursor.

## Variedade e continuidade (QUALITY §3)
- Silhuetas dominantes variam: estátua (1, 7, 10), parede de nichos (2, 4, 5), folhas e mapa em sépia (2, 3, 6, 9), escudo em close (3), noite e montanhas (11).
- Direções de câmera: inclinação ↓ (1), rolagem → (2), inclinação ↓ na folha (3), travado (4, 5), de cima (6), panorâmica ← (7), fixo (8), inclinação ↑ (9), fixo (10), inclinação ↑ (11). Nenhuma direção se repete em mais de duas cenas seguidas.
- Fundos da cripta repetidos têm função ou escala diferentes: a parede do nicho é o lugar da verdade (4 e 5); a estátua aparece na ruptura (7) e na decisão (10), com outro enquadramento (câmera mais alta e deslocada).
- Sem quadros vazios nas transições inspecionadas. O corte 10→11 passa de interior para noite com o J-cut do vento.

## Leitura
- readcheck oficial aprovado (título, CAPÍTULO 8, janela de grupo, mensagem, pergunta).
- Caixas de diálogo a 42 px de capital; retratos 32×32 com as expressões novas (Kael com raiva, Thessa com vergonha) legíveis na folha a 270 px.
- Os glifos dos registros são textura do mundo e não precisam ser lidos; o que importa é dito na caixa.

## Teste "não é o demo de novo"
Ver TREATMENT §13 e `comparacao.jpg`: contra o demo, 4 aspectos diferem e 2 são parciais (caminho de câmera e final); contra os Caps. 7 e 6, os 6 diferem. Nas folhas, a composição não repete o demo: nada de colunata, porta com rosácea ou limiar com a luz entrando.

## Limitações
- O mapa da cena 9 continua denso (muitas montanhas hachuradas), mas a trilha, as marcas e o cursor ficam legíveis.
- A manopla de Thessa no close do escudo é simplificada (placas em bloco).
- Não houve visualização em tempo real com som nesta etapa; isso fica para a revisão final do MP4.
