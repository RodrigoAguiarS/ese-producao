# Revisão visual — Capítulo 9: O Santuário Frio

Inspeção real feita pelo agente (Claude) em 2026-11-11, sobre as provas da timeline atual (`validation/proof-index.json`). Não é aprovação do usuário; o storyboard foi aprovado por ele antes da produção ("Aprovar e produzir"), com a aparição muda do Arauto acrescentada a pedido dele.

## O que foi olhado

| Evidência | Visto? | Observação |
|---|---|---|
| `contact-sheet.jpg` (2 quadros por cena, 22) | Sim, inteira | 11 cenas legíveis; pedra branca e neve deixam o capítulo claro (os Caps. 7–8 eram escuros); personagens acima da caixa de diálogo em todas as cenas de chão. |
| `comparacao.jpg` (atual × poster do demo × Caps. 8 e 7) | Sim | Nenhuma moldura, silhueta dominante ou composição repetida. O demo tem um herói de costas diante de uma porta de luz; aqui não há esse plano. Os Caps. 7–8 são cripta escura; aqui, neve, fachada branca, salão claro e o salão vermelho. |
| `strips/reflexo-leque.jpg` (78,6–80,55 s, 0,15 s) | Sim | Kael ergue Ignira, o raio toca o escudo de Thessa, o leque dourado varre da direita para a esquerda, os Rasgados se desfazem em sequência, "DESFEITOS!" entra, a janela volta às estrelas em 80,2 s. Sem quadro vazio. A caixa "Agora!" digita devagar (cps mínimo 12) — aceitável. |
| `strips/janela-pulsa.jpg` (46,9–50,35 s, 0,15 s) | Sim | As trocas de céu e de tabela acontecem por degraus (sem alfa); o ritmo acelera como planejado (1,2 s → 0,8 s → 0,6 s); a caixa de diálogo fica na tabela normal. |
| `strips/arauto-janela.jpg` (105,2–107,4 s, 0,2 s) | Sim | A coroa e a máscara surgem por degraus na metade vermelha, atrás dos raios; o cursor vai e vem e para no vão entre REACENDER e LIBERTAR; a coroa some antes da inclinação. Em 107,2 s o menu desliza para baixo por 0,2 s cruzando Kael durante a descida — curto, mantido. |
| `strips/final-vinheta.jpg` (107,6–114,35 s) | Sim | Depois da descida, Kael, Ignira e o braseiro ficam acima da pergunta; entre y 99 e 173 só piso dividido; a vinheta entra sobre o quadro estável. |
| Demais tiras (`strips/*.jpg`, 22 no total) | Não abertas uma a uma | Os mesmos trechos foram inspecionados antes, em quadros isolados de cada cena (`stills/inspecao.jpg`, sete folhas durante a construção): nevasca, subida, fachada e título, colunata, salão de lado, contra-plongée, preparação, redemoinho, cada ação da batalha, salão de cima, close do braseiro, escolha. Fica registrado que as tiras restantes não foram revistas quadro a quadro depois da última mudança (horários do menu e da janela de GRUPO). |
| `validation/gold-check.json` | Sim | Ouro (38–41) só em Ignira, na brasa, no raio, no reflexo e nas faíscas do desfazer; no quadro da pergunta (109,5 s), todo o ouro está na lâmina e na brasa junto da mão de Kael (`final_only_ember: true`). Braseiro, janela, sinais e geada não usam esses índices. |
| `validation/readcheck.json` | Sim | Passou depois de alongar a janela de GRUPO (desde 56,4 s) e o menu final (104,2–107,15 s). |

## Técnicas do estilo visíveis (TREATMENT §4)

- Segurar o quadro enquanto a paleta muda (cena 6, plano-assinatura; cena 11 com duas tabelas por pixel).
- Batalha de lado com janela de GRUPO, mensagens e tremor 3–2–1 px.
- Redemoinho de encontro (a janela de GRUPO sai antes, para não duplicar sob a máscara).
- Mão-cursor que para na hesitação (cena 11).
- Inclinação em pixels inteiros (cena 3 ↑, cena 11 ↓), visão de cima (cenas 2 e 9), rolagem com parallax (cenas 1 ↗ e 4 ←).

## Problemas achados e corrigidos antes desta revisão

- Sinais dos guardiões nas colunas liam como tochas (chama mostarda) → sinal gravado em cinza (`floorSign` pequeno).
- Piso do salão de lado terminava em preto à direita (laço só até 180 px) → largura do buffer.
- Frestas da colunata pareciam tubos de néon → finas e pálidas.
- O cursor parado no meio caía sobre a palavra REACENDER → vão calculado entre as palavras.
- Na inclinação final, Kael atravessava a pergunta → menu e Arauto antecipados, descida em 107,0–107,9 s.
- Janela de GRUPO duplicada no redemoinho → sai antes do giro.

## Limitações

- As tiras não abertas estão listadas acima. A leitura a 270 px foi feita nas folhas de contato e de inspeção (270 px de largura por quadro), não em celular.
- O teste "não é o demo de novo" está em TREATMENT §13 (4 aspectos diferentes, 2 parciais).
