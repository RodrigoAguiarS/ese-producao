# Revisão visual — provas reais (inspeção do agente)

Inspecionados em 2026-11-11, gerados pela etapa `proof` com a timeline atual: `style-proof.jpg`, `contact-sheet.jpg` (2 quadros por cena), `comparacao.jpg`, `storyboard.jpg` e tiras de 0,2 s (ou 0,1 s) em `strips/`. Olhei as imagens; o que segue é o que vi, inclusive limitações.

## Estilo (STYLE.md hologram-hud)
- Wireframe de luz sobre pad do projetor em todas as cenas, fundo quase preto tingido, grade de pontos com parallax, moldura com cantos e réguas, status no topo. Três camadas presentes.
- Cor: matiz violeta (262) para linhas e HUD; **acento lima só nos valores travados** (cartões, chips e a barra da Lua II cheia quando trava em 4,6). Nenhum outro uso do acento encontrado nas provas.
- Texto sempre sobre placa escura; legendas como HUD (placa, colchetes, barras de voz), centro-baixo, acima da interface do Shorts.
- Técnicas identificáveis: scan growth (S1 e transições por plano de scan nas cenas 3–8 e 10), target lock + rolling digits (8 valores), local explode (bojos de maré S2; faixas do manguezal S7), loupe (S3 alinhamento, S7 rotação, íris S4), chip dock (trilho com 8 valores até o power-down), glitch único (71,5 s, 3 quadros, tira `silencio-trava-glitch`), power-down final (tira `power-down-vinheta`).

## Ciência na imagem
- Rótulos de natureza da imagem: CENÁRIO HIPOTÉTICO (permanente), ESQUEMA · TAMANHOS FORA DE ESCALA, DIÂMETROS NO CÉU ×16 · ESQUEMA, BOJOS EXAGERADOS, DESVIO EXAGERADO, EXCENTRICIDADE EXAGERADA, ESTIMATIVA, ILUSTRAÇÃO · NÃO É SIMULAÇÃO NUMÉRICA, ALINHAMENTO RARO.
- Razão das órbitas real (2,14); tamanhos angulares relativos Lua II / Lua / Sol corretos (1,106° / 0,518° / 0,533°); cone de umbra com comprimento calculado (374 000 km para 204 400 km de separação) e mancha de ~0,45 raio lunar.
- Mapa: só linhas de costa Natural Earth recortadas em lon −120..50; nenhuma fronteira; China ausente em todos os quadros (dado recortado, rotação limitada).

## Leitura e movimento
- `readcheck` aprovado (todos os textos com tempo suficiente; pergunta 6,2 s).
- Reduzido a 270 px de largura (folha de contato): legendas e valores legíveis; rótulos mono de 20 px ficam pequenos, mas são secundários.
- Tiras: abertura (trava em 0,5 s, scan sobe sem quadros vazios), explode do oceano (abre em 1 s, fecha rápido), transição S2→S3 (scan-erase → scan-in, sem quadro vazio), totalidade e íris (silêncio 34,0–34,5 s; íris a partir de 34,5 s), sombra (mancha surge 35,0–35,7 s), conjunções, colisão (clarão e anel em 82,2–82,8 s), power-down (painéis apagam do 8 ao 1; vinheta entra em 97 s).

## Limitações observadas
- Na cena 9 os três pads são pequenos (610×250); a ejeção (C) é discreta em tela de celular. A narração carrega a leitura; não refiz.
- A costa da cena 3 lê como diorama esquemático (placa de terreno + lâmina d'água), não como praia realista, coerente com o estilo.
- Cartões persistem ~1 s após a troca de cena (o da S2 no início da S3; o da S6 no início da S7): HUD contínuo, sem colisão com o sujeito.

## Comparações (`comparacao.jpg`)
- Demo (poster): bicicleta ciano/laranja horizontal, spec sheet. Atual: sistema Terra–luas violeta/lima, vertical, 10 cenas com sujeitos diferentes. Teste "não é o demo de novo": 5/6 aspectos diferentes (TREATMENT §11; a trilha compartilha a paleta exigida pelo estilo).
- Anteriores editoriais `eldoria-capitulo-10` e `eldoria-capitulo-09` (pixel-rpg): família visual sem semelhança; composição, câmera e encenação próprias.
- Episódios hologram-hud antigos de `output/` não comparados, por instrução do usuário.

## Segunda rodada (após a primeira validação oficial)
- O `validate` oficial reprovou blackdetect em 26,0 / 38,0 / 77,0 / 86,8 s (transições por scan quase vazias por ~0,2 s) e a sincronia das legendas (entravam 0,1 s antes da voz; limite 0,08 s). Correções na origem: scans começam e apagamentos terminam com parte do sujeito visível; pads da cena 9 não fecham por completo; legendas entram no início audível medido como o validador mede. Medi a fração de pixels acima do limiar do blackdetect nos instantes de transição: mínimo 2,5 % (limite 2 %).
- Ao inspecionar a tira `power-down-vinheta`, vi o trilho de chips sob a pergunta final (91–95 s). O trilho agora apaga entre 88,8 e 90,75 s, antes de a pergunta aparecer (90,8 s); a tira refeita mostra a pergunta sobre o sistema limpo, só com o pad e as órbitas.
- `readcheck` e provas refeitos com esse código.

Conclusão: provas coerentes com o tratamento e o estilo; liberado para render.
