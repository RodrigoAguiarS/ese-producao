# Contrato visual v1 — pixel-rpg

**Formato vigente v3:** usuário pediu Shorts vertical após a versão horizontal. Aplicar 1080×1920, framebuffer 180×320 ×6, com recomposição em src/portrait.js. Manter arte v2, paleta, sprites, fonte, 24fps e −14LUFS. Esta decisão posterior substitui referências horizontais históricas abaixo. Legendas e ações ficam nas zonas seguras; vinheta no formato vertical original. Decisão recuperável em parte-1/sources/decisao-shorts-v3.md.

Fonte normativa: `G:\lemo-opuscar\lemo-opuscar\styles\pixel-rpg\STYLE.md`, lida integralmente nesta sessão. Não copiada nem alterada. Este documento aplica o estilo ao mundo original; não substitui o original.

## Invariantes

- Imagem narrativa nativa **320×180** indexada; apresentação original ×6 nearest-neighbour = **1920×1080**. Saída **24 fps**; andar a 8 fps, fogo e blinks até 12 fps; câmera e parallax inteiros em cada quadro de saída.
- 32 cores autorais em `parte-1/src/palette.json`; índice 0 transparente nos sprites, opaco nos cenários; duas duplicatas protegidas para capa e cabelo de Nilo. Remapeamento por luminância, não posição do índice. As duplicatas não contam como novas cores visíveis.
- Sem alpha fades, bloom, DOF, granulação, scanlines ou interpolação de pixels. Luz e glows por remapeamento de índices e Bayer 4×4. Cores preservam famílias quentes nas reduções.
- Sprites 20–34 px; Nilo 24×32. Retratos 32×32. Respiração = ombro 1 px. No clímax, manter a silhueta de Nilo legível contra a fenda, mesmo pequeno diante da porta.
- Janelas nativas com contorno tinta/branco/prata e interior azul dither; retrato à esquerda; fonte pixel autoral variável, cap ~7 px, sombra 1 px. Nenhuma fonte de jogo comercial.
- Legenda é a caixa de diálogo no quarto inferior; chão e ação acima dela. Texto digitado ~38–40 caracteres/s, depois hold. Cada cue ≥ max(1,8 s, fala+0,6 s), com revisão de leitura adicional. Exportar SRT da mesma lista da imagem.

## Paleta e recursos

Rampas: tinta/ameixa para sombras; verdes para bosque/capa; cobre/âmbar para cabelo e item; azul ardósia para armadura; azul profundo para UI; vermelhos para a ameaça. Não trocar roupa por cor de classe genérica. Atlas, mapas e efeitos em PNG modo P, acompanhados de metadados. Sem imagens, shaders, tipografias ou bibliotecas visuais externas.

## Aplicação à P1

Seleção de classe com cursor que hesita antes de confirmar. Andar em quatro quadros. Encontro com mosaico e mudança de paleta no pico; combate lateral com avanço/recuo, HP e XP numéricos coerentes. Inventário abre em ~0,3 s e a braçadeira se encaixa no slot. Tremor 3–2–1 px em oito frames. Porta abre por passos inteiros, com luz em dither. Montanha usa tilt vertical inteiro e parallax de rocha/céu.

## Decisão de compatibilidade v2

O padrão do canal pede vertical 1080×1920, 30 fps e ~−16 LUFS; STYLE fixa horizontal 320×180 ×6, 24 fps e −14 LUFS. **O usuário decidiu explicitamente priorizar o estilo**, resolvendo esse conflito. Aplicar o perfil nativo autorizado; preservar verificações oficiais originais incompatíveis e medições substitutas do perfil. Não reabrir confirmação nem alterar a biblioteca.

A versão atual é horizontal; nenhuma adaptação vertical foi pedida. A vinheta é reutilização oficial deliberada, uma camada de marca separada; nunca redesenhá-la em pixels. O próprio componente centraliza sua composição em 16:9; conferir quadro e geometria reais. Suas regras de Shorts não se tornam aprovadas no horizontal.

Arte vigente: parte-1/assets/v2, gerador tools/build_art_v2.py. Enxaimel, telhas, pedra, canal, mercado, copas orgânicas, raízes e ruínas em camadas; rigs autorais, retratos distintos, porta móvel. Fonte pixel original variável de font.js e renderer FB genérico de px.js importados da biblioteca; nenhuma cena, personagem, composição, animação ou partitura do demo foi copiada.
