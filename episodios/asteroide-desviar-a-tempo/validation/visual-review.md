# Revisão visual — asteroide-desviar-a-tempo (antes do render)

Inspeção real das imagens geradas pelo código atual (abertas e olhadas pelo agente): `style-proof.jpg`, `contact-sheet.jpg` (2 quadros por cena, 11 cenas), `comparacao.jpg` e as 12 tiras de 0,2 s em `strips/`, além de quadros de desenvolvimento em `stills/dev/`. `validation/readcheck.json`: todos os textos da lousa e a pergunta passam.

## Estilo (STYLE chalkboard) — técnicas identificáveis

1. **Escrever, apagar numa passada, reescrever no mesmo lugar**: tira `apagada-e-reescrita` — DESTRUIR e as rachaduras/fragmentos somem numa passada (24,60–25,55 s), a rocha e a Terra são contornadas e ficam; DESVIAR nasce no mesmo lugar e na mesma câmera (style-proof 1 → 2).
2. **Componente rastreada em laranja**: o empurrão Δv é a única coisa laranja — seta de empurrão (cena 4), Δv da conta (5), seta da DART (6), Δv × 2 a 5 (7), régua de 2.500 km (8), Δv ÷ 1000 (9), Δv maior (10).
3. **Painel deslizante**: tira `painel-desliza` — o painel da frente com as cenas 1–5 corre para a direita e revela a lousa de trás.
4. **Giz como régua**: tira `regua-laranja` e `marcas-da-meta` — o traço laranja de ~2.500 km sobre o diâmetro de 12.742 km e quatro marcas mostrando que cabem cerca de cinco.
5. **Segunda mão**: "E SE NÃO?" em giz amarelo pálido, traço mais trêmulo.
Invariantes conferidas: ardósia limpa sem fantasmas, traço com pressão e largura variáveis, sem brilho na ponta (só grãos), nada aparece por fade (só escrita, apagada ou painel), câmera sempre frontal, sala vista inteira no fim (moldura, bandeja com gizes, relógio, rodapé verde, piso).

## Correções feitas nesta rodada (encontradas nas provas)

- Fonte ~25 % mais larga que a estimativa: "YR4" encostava na Terra e "de chance" colava em "DESCARTADO" → célula A reorganizada.
- Raios da explosão liam como patas de inseto, e duas crateras liam como olhos → rachaduras em zigue-zague dentro da rocha e uma única cratera oval.
- Rachaduras sobreviviam à apagada → a passada agora atravessa o centro da rocha.
- Conteúdo da célula I à direita de x 3200 ficava atrás do painel deslizado → tudo abaixo de x 3160.
- Pergunta da vinheta caía sobre o giz → puxada final começa com a pergunta, é mais rápida e deixa a lousa no terço de cima.
- Legenda partia "2.500" no ponto → divisão só em ponto seguido de espaço.
- 1,2 s de lousa quase vazia após o painel → Didymos desenhado logo depois de "2022".

## Continuidade, variedade e leitura

- Matriz: close (abertura, DART), médio frontal, pan lateral (A→B, D→E, G→H→I), corte para a linha de baixo, quadro travado enquanto o painel corre, chicote com desfoque (tira `chicote-para-terra`), puxada para a sala. Nenhuma direção de câmera repetida em mais de duas cenas seguidas; silhuetas dominantes mudam a cada cena (números, rocha, conta, par binário, órbitas, Terra, dois tamanhos, cascalho, telescópio, sala).
- Transições sem quadros vazios: corte para a conta e para a cena 9 caem em lousa já escrita; o painel revela "2022" em 0,5 s.
- Legenda Inter 42 px, placa escura entre y ≈ 1290 e 1420 (acima da zona inferior do Shorts); palavras-chave de giz com 60–90 px de altura de maiúscula na tela; rótulos menores ≥ 27 px; nada legível atrás da placa.
- Vinheta: tira `puxada-pergunta-vinheta` — pergunta legível abaixo da lousa, escurecimento e logotipo oficiais, botão INSCREVA-SE, último quadro estável.

## Originalidade (DIRECTOR §11, "Não é o demo de novo")

Comparação lado a lado em `comparacao.jpg` (pôster do demo; episódios anteriores `dia-tivesse-48-horas` e `terra-tivesse-duas-luas`). Demo: DEMO.md lido depois do tratamento.

| Aspecto | Demo (Chinese characters) | Este episódio | Diferente? |
|---|---|---|---|
| Estrutura | alegação sobre dois caracteres → história da escrita → veredito | alarme real → equívoco → conta → prova medida → hipótese → tamanho/composição → resposta | sim |
| Abertura | título escrito no alto + faixa molhada secando | close num número real de risco ("2024 YR4", "3,1 %") | sim |
| Plano-assinatura | flecha-régua + linha que costura duas lousas | régua laranja de 2.500 km sobre o diâmetro da Terra | parcial (mesmo movimento nativo, outro objeto e outra função) |
| Caminho de câmera | paisagem, pans horizontais por uma linha do tempo, cartão final | vertical, grade 3 × 2 percorrida em colunas e linhas, chicote, puxada até o piso da sala | sim |
| Forma da trilha | guqin; pulsação a partir do painel | violão/marimba/pizzicato; pizzicato marcando a conta; pulsação nasce do impacto da DART; silêncio do veredito | sim |
| Final | painel volta e cartão com título | sala inteira, pergunta e vinheta oficial | sim |

Resultado: 5 de 6 diferentes (1 parcial). Frente aos anteriores (miniatura 3D fotográfica com desfoque; HUD wireframe luminoso), material, paleta, movimento e som são outros; a semelhança "fundo escuro + traço claro" com o HUD é superficial e está registrada no tratamento.

## Segunda rodada (fala S03A reescrita)

A fala da cena 3 ficou 0,63 s mais longa e todos os tempos seguintes andaram; `proof` foi regenerado e reinspecionado: folha de contato, `apagada-e-reescrita` (rota de colisão tracejada na pausa, DESVIAR no mesmo lugar) e `puxada-pergunta-vinheta` (lousa no terço de cima, pergunta abaixo, vinheta limpa). Readcheck passa. Nada mudou no desenho.

## Pendências visuais

Nenhuma bloqueante. Observação: nos planos da linha de baixo a parte inferior do quadro mostra parede/rodapé abaixo da bandeja (escolha de sala, não erro). Render final ainda não visto; revisão do MP4 fica para `final-review.md`.
