# Revisão visual — Parte 1 (inspeção real das provas)

Realizada pelo agente sobre as imagens geradas pelo código atual: `contact-sheet.jpg` (16 quadros, 2 por cena), `style-proof.jpg` (título, direção/ROM, plano-assinatura), `comparacao.jpg` e as tiras de 0,2 s em `strips/` (boot, ampliação do título, 6 transições por mosaico, estouro da barra de ROM, relógio ciano, olhar do pescador, inclinação do farol, recusa do arquivo, colapso de paleta, vinheta). Também vi quadros ampliados do quarto, do quiosque, do píer (recorte do Seu Tonico antes/depois de olhar) e do farol.

## Resultado

- **Estilo pixel-rpg**: framebuffer 180×320 ×6 sem suavização, paleta indexada, dither Bayer, mosaico e trocas de paleta por tabela, caixa de diálogo como legenda, cursor de mão, HUD e janelas de 3 camadas. As provas mostram ausência de alfa e de scanlines/grão.
- **Três técnicas características identificáveis**: zoom por mosaico (TV → título; entre cenas), mapa de cima com pan (cena 3), colapso de paleta em 4 degraus (cena 8) e arquivo que recusa sobrescrever (cena 7); coral (casaco) e ciano (pistas) atravessam todas as tabelas.
- **Variedade de enquadramentos**: quarto fixo; título; mapa de cima; rolagem lateral; quadro fixo com UI num terço; píer + PiP; inclinação vertical e quadro fixo no farol; quarto de costas. Nenhuma cena repete a direção de câmera da anterior três vezes; silhueta dominante (casaco coral + cabelo em espetos) aparece em 5 cenas, justificada pelo protagonista único.
- **Transições**: nenhuma com quadro vazio; todas por mosaico (1→16→1 px) com troca no pico; a falha de boot e a ampliação da TV leem bem em 0,2 s.
- **Legibilidade**: texto de interface e legenda ≥ 2× a altura mínima de 20 px (cap 7 px × 6 = 42 px); caixa dentro de x 60–960, y ≤ 1440; legendas de 4–5 linhas só na cena 4 (limite exato 1440).

## Defeitos observados e corrigidos nesta rodada

Cores sem preenchimento sob o cenário (faixa rust abaixo da estrada/píer/farol); sinal "DA CIDA" ausente do quiosque; janela de arquivos escondendo o ponto de salvar; sprites do píer escuros demais (nova tabela `lit`); haste do Seu Tonico invertendo ao olhar; céu do pôr do sol azul (novo gradiente `poente`); primeira amostra de estilo caindo no pico da transição.

## Teste "Não é o demo de novo" (DIRECTOR §11) — comparação lado a lado em `comparacao.jpg`

Estrutura: demo = herói que lembra o companheiro por eras de cor; aqui = descoberta linear quarto↔cidade — **difere**. Abertura: demo = rolagem lateral por colunata; aqui = quarto, cartucho e boot que falha — **difere**. Plano-assinatura: demo = porta/rosácea inclinada; aqui = janela de arquivos "SALVO: AMANHÃ" em ciano — **difere**. Final: demo = herói abre a porta e cartão de fim; aqui = quarto de costas, colapso, pergunta e vinheta — **difere**. Caminho de câmera: parcialmente semelhante (rolagem lateral, inclinação) — **igual em parte**. Forma da trilha: perda de camadas no colapso existe nos dois, mas aqui a música desafina e termina suspensa na dominante — **difere/parcial**. Quatro de seis diferem. Contra `buraco-negro-sistema-solar` (blueprint) e `oceanos-desaparecessem` (teardown), estilo, paleta, estrutura e composição são distintos.

## Limites

Não vi o vídeo final em movimento contínuo com som (isso ocorre na revisão final, só em quadros extraídos do MP4). Violações do Shorts fora do texto não foram medidas pixel a pixel.
