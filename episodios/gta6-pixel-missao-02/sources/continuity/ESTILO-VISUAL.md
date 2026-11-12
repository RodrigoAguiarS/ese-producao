# ESTILO VISUAL — pixel-rpg aplicado à trilogia

Estilo oficial: `pixel-rpg` (`G:\lemo-opuscar\lemo-opuscar\styles\pixel-rpg\STYLE.md`, lido inteiro; reler a cada parte). Este arquivo registra **as decisões da série**, não substitui o STYLE.

## Framebuffer e escala

- **Nativo 180×320 (retrato)**, ampliado **×6** com vizinho mais próximo para 1080×1920. (O STYLE usa 320×180 ×6 em paisagem; o canal é vertical, então o nativo foi girado.) Tudo, texto incluso, vive no framebuffer: nenhuma fonte do navegador no quadro de jogo.
- Framebuffer **indexado** (`Uint8Array` de índices) apresentado por **LUT** (índice → RGB). Câmera sempre em **pixels inteiros**; cada camada de parallax arredonda a própria posição.
- **30 fps** de saída (exceção registrada no `episode.json`): câmera e parallax em inteiros a cada quadro; sprites em passos de **10 fps** (andar, 3 quadros por passo) e **7,5–15 fps** (cursor, ▼, piscadas, cristais/cartucho de salvar a 7,5 fps); nunca alfa.

## Paleta mestre (ENDESGA-32, paleta livre)

| Idx | Hex | Nome | Idx | Hex | Nome |
|---|---|---|---|---|---|
| 0 | be4a2f | ferrugem | 16 | 124e89 | azul |
| 1 | d77643 | laranja | 17 | 0099db | céu |
| 2 | ead4aa | areia | 18 | **2ce8f5** | **ciano (PROTEGIDA — o impossível)** |
| 3 | e4a672 | bege | 19 | ffffff | branco |
| 4 | b86f50 | barro | 20 | c0cbdc | prata |
| 5 | 733e39 | marrom | 21 | 8b9bb4 | cinza-azul |
| 6 | 3e2731 | marrom-escuro | 22 | 5a6988 | ardósia |
| 7 | a22633 | carmim | 23 | 3a4466 | ardósia-escura |
| 8 | e43b44 | vermelho | 24 | 262b44 | noite |
| 9 | f77622 | âmbar | 25 | 181425 | tinta (contorno) |
| 10 | feae34 | ouro | 26 | ff0044 | vermelho-vivo |
| 11 | fee761 | amarelo | 27 | 68386c | ameixa |
| 12 | 63c74d | verde | 28 | b55088 | magenta |
| 13 | 3e8948 | verde-médio | 29 | **f6757a** | **coral (PROTEGIDA — fio de Beto)** |
| 14 | 265c42 | verde-escuro | 30 | e8b796 | pele-clara |
| 15 | 193c3e | petróleo | 31 | c28569 | pele-média |

- **Duas cores protegidas (com duplicatas de sombra/brilho 32–35: coral-sombra, coral-luz, ciano-sombra, ciano-luz), nunca tocadas por tabelas de dia/noite, fade ou colapso:** **coral 29** (casaco de Beto, adesivo do cartucho, brilho do arquivo salvo) e **ciano 18** (tudo o que é impossível: relógio fora de lugar, glitch, olhar do Seu Tonico, "salvo amanhã"). Regra da série: *se algo é ciano, é uma pista*. Nada mais é ciano (nem água; o mar usa 17/16).
- Outras cores nunca viram "ciano" por tabela: LUTs de noite mapeiam por luminância ao tom azulado mais próximo **excluindo** 18 e 29.
- Gradientes = **dither Bayer 4×4** (nunca blend); cones de luz = tabuleiro 50 % com borda de 25 %.

## Tabelas (LUT) da série

`identity` (dia), `tarde` (quente), `poente` (laranja/rosa, mantém quentes), `noite` (azulado), `colapso-N` (reduções progressivas, mapeadas por luminância com gama; mantêm tons quentes), `glitch` (inverte 2 degraus). Definidas em `parte-1/src/shared/px.js` (`makeLUTs`).

## Interface (HUD) — linguagem original

- **Janela padrão:** borda em 3 camadas (tinta 25 / branco 19 / prata 20), preenchimento azul-escuro (23) com dither de 24, cantos arredondados de 2 px. Variante **quente** para o mundo real (quarto): preenchimento marrom-escuro (6).
- **HUD de jogo** (janela fina no topo, y 44–66 do framebuffer, ou seja y ≥ 264 px no vídeo): `♥♥♥` (vermelho 8) à esquerda, `¢ 0120` (moedas, ouro 10) no centro, **relógio `HH:MM`** (branco; **ciano** quando o horário é "impossível") à direita.
- **Janela de missão:** lista com cursor de mão (bob de 1 px a ~4 passos/s; **para** quando o personagem hesita), item marcado com ▶.
- **Janela de arquivos (save):** 3 linhas; cada arquivo: `ARQUIVO 01` + nome + `%` + data. "NOVO ARQUIVO" recusa sobrescrever (buzz de erro).
- **Caixa de diálogo = legenda** (sempre na base do quadro de jogo): x 10–160, y 176–236 do framebuffer (x 60–960, y 1056–1416 px). Borda de 3 camadas, fundo azul (16-bit) com dither, **fonte pixel própria em MAIÚSCULAS** (cap 7 px, sombra 1 px), até 5 linhas de ~24 caracteres, ▼ piscando ao terminar. Digita junto com a voz (palavra a palavra, pelos tempos reais da tomada). Cada caixa dura ≥ max(1,8 s, fala + 0,6 s); a seguinte corta a anterior.
- **Zonas seguras do Shorts:** margem lateral ≥ 58 px (≥ 10 do nativo); nada importante acima de y = 250 px (≥ 42 nativo) nem abaixo de y = 1440 px (≥ 240 nativo); abaixo de y = 900 px (150 nativo) nada além de x = 960 px (160 nativo). O cenário pode sangrar por toda a tela; só **texto e elementos de leitura** respeitam as zonas. A linha do chão fica **acima** do topo da caixa (y < 174).

## Texto diegético

Placas, letreiros, mensagens de sistema, cartucho, relógio de parede e títulos são desenhados **na mesma fonte pixel**, no framebuffer, e declarados em `window.TEXTS`. Título do jogo (PORTO CORAL): fonte pixel 3× (altura ~21 px nativos), contorno de tinta em 8 vizinhos, gradiente linha a linha (amarelo → ouro → âmbar), entrada/saída por dissolução Bayer. Nada de texto do navegador no quadro, exceto o componente oficial da vinheta.

## Enquadramentos e câmera

Vocabulário (STYLE §6): rolagem lateral com parallax, quadro fixo com UI num terço, visão de mapa de cima, inclinação vertical em inteiros, hold com troca de paleta, vista de costas no limiar, zoom por mosaico numa miniatura. Em cada parte, planejar a matriz de oito enquadramentos (não repetir silhueta dominante em mais de 3 cenas nem a mesma direção de câmera em mais de 2 cenas seguidas).

## Transições (nunca fades alfa)

Mosaico (bloco 1→2→4→8→16 px) com troca de paleta no pico; mosaico + dissolução Bayer para branco (swirl de encontro); tremor de tela (3-2-1 px em 8 quadros); fade por **degraus de paleta** (4 níveis); zoom por mosaico numa miniatura (TV, arquivo, foto).

## Regras de animação

- Hop para a frente ao agir; respiração = ombros +1 px; piscada a 15 fps; caminhada 4 quadros a 10 fps; casaco com cauda de 3 segmentos que segue o movimento com atraso de 2 quadros.
- Cursor de mão e ▼ em 1 px, nunca suaves. Ponto de salvar: 8 quadros por 90°, brilho com Bayer.
- Determinismo total: nada de `Math.random()`/`Date.now()`; ruído e figurantes saem de `mulberry(seed)`; qualquer quadro pode ser renderizado isolado.
