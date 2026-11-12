# Revisão visual — Parte 2 (inspeção real das provas)

Realizada pelo agente sobre as imagens geradas pelo código atual: `contact-sheet.jpg` (16 quadros, 2 por cena), `style-proof.jpg` (mapa com janela de missão, rua com seguidores e Seu Tonico, close da fita com o retrato de Marina), `comparacao.jpg` (esta parte, demo do estilo, parte-1 e buraco-negro-sistema-solar) e as tiras de 0,2 s em `strips/` que **vi**: redemoinho, chuva-começa, zoom-fliperama, ilha-silêncio, zoom-fita e alerta-atenção. Também vi quadros isolados ampliados do fliperama, da avenida e do galpão durante o desenvolvimento. **Não abri** nesta rodada as tiras `mosaico-1..6`, `relogio-ciano`, `voz-marina` e `vinheta` (geradas, mas não inspecionadas uma a uma); as transições por mosaico aparecem nos quadros de 0,2 s das tiras de zoom e a vinheta é o componente oficial já validado na Parte 1.

## Resultado

- **Estilo pixel-rpg**: framebuffer 180×320 ×6, paleta indexada, dither Bayer, mosaico, tabelas de paleta (noite, luar, chuva em dois degraus, pré-alvorada em dois degraus), caixa de diálogo como legenda, cursor de mão, HUD e janelas de 3 camadas. Sem alfa, scanlines ou grão. O check de página (determinismo, blocos 6×6 uniformes, só cores da paleta) passou no `proof`.
- **Técnicas características visíveis**: redemoinho de encontro (cena 4→5), zoom por mosaico em miniatura (tela da máquina; janela → fita), mapa de cima com rota (cena 1), hold com troca de paleta em degraus (chuva na cena 6; pré-alvorada na 8), UI como narração (SEGREDOS, ATENÇÃO, item obtido). Coral (casaco, retrato de Beto) e ciano (horas das manchetes, relógio, olhos de Seu Tonico, moldura da tela recursiva, "ALGUÉM", ilha) preservados; os pontos de ATENÇÃO usam vermelho vivo, não coral.
- **Variedade de câmera**: mapa para baixo, quadro fixo com zoom, inclinação para cima, rolagem lateral para a direita, travelling para a esquerda, inclinação para baixo, quadro fixo com zoom, vista de costas no limiar. Nunca três iguais em sequência.
- **Legibilidade**: readcheck passou (tempo de leitura de todos os textos); texto de leitura dentro das zonas seguras.

## Defeitos observados e tratados

Faixa de índice 0 (ferrugem) acima do cenário no fliperama e no galpão (preenchido); calçada clara demais na avenida (rebaixada); galpão escuro demais com tabela `luar` (trocada por `lit`); quarto escuro demais nos degraus de chuva (tabelas clareadas) e piso vazio (tapete, caixa de cartuchos, luz da TV/abajur); janelas do arquivo e do rádio sobre a pergunta final (recolhidas antes dela).

## Fraquezas que permanecem (aceitas)

- O quarto (cena 6) é a composição mais fraca: escuro, Beto pequeno e metade inferior vazia sob a caixa de diálogo. É escuro de propósito (chuva), mas poderia ter mais detalhes.
- As tábuas do cais na cena 8 leem como tijolos nos degraus rosados da pré-alvorada.
- No fliperama a metade inferior (abaixo da caixa) é carpete xadrez sem objetos.

## Teste "Não é o demo de novo" (DIRECTOR §11)

Estrutura: demo = herói que lembra o companheiro por eras de cor; aqui = excursão por bairros com contador e medidor — **difere**. Abertura: demo = rolagem por colunata; aqui = mapa noturno com rota e janela de destino — **difere**. Plano-assinatura: demo = porta/rosácea; aqui = close da fita com retrato de Marina e "ALGUÉM" em ciano — **difere**. Final: demo = herói abre a porta; aqui = cais, ilha ciano e voz no rádio — **difere**. Câmera: rolagem e inclinação aparecem nos dois — **igual em parte**. Trilha: perda de camadas existe no demo; aqui há tensão crescente e dominante suspensa — **difere**. Contra a parte-1 (mesmo estilo, repetição registrada em `exceptions`): paleta noturna e bairros novos, cenários e câmeras diferentes, mas infraestrutura, fonte, HUD e sprites são os mesmos por continuidade da série.

## Limites

Não vi o filme em movimento contínuo com som; a conferência do MP4 final é feita em quadros extraídos na revisão final.
