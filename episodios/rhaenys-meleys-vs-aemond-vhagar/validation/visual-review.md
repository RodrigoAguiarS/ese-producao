# Revisão visual — Rhaenys e Meleys vs. Aemond e Vhagar

Inspeção real, feita pelo agente em 2026-11-09, das imagens geradas pelo código atual (`proof`, índice em `validation/proof-index.json`). Não houve revisão humana além da aprovação da amostra pelo usuário.

## O que foi olhado

- `contact-sheet.jpg`: dois quadros por cena (20 quadros).
- `style-proof.jpg`: grua vertical em 15,0 s, espiral em 64,0 s e harmony da mordida em 83,5 s.
- `comparacao.jpg`: folha atual ao lado do poster do demo e das folhas de `brasil-nunca-colonizado` e `nave-alienigena-aparecesse-sobre-terra`.
- Tiras em `strips/`, todas abertas uma a uma; três delas forçaram correção antes desta revisão:
  - `espiral`, `separacao`, `queda`, `mordida` e `olho-apaga`;
  - `mergulho-fogo`, `colisao-impacto`, `golpe-asa`, `rasgo-asa`, `fumaca-calmaria`, `corte-fita` e `final-vinheta`.
- Uma folha com um quadro por plano (32 planos), usada durante a produção.

## Correções feitas a partir da inspeção

| Problema visto | Correção |
|---|---|
| Amostra 1 em pastel de meio-dia, recusada pelo usuário | Modelos de cor de entardecer, rim duro, segunda sombra, emissivo nas nuvens, flare, smear e vento (ver TREATMENT §12) |
| Nuvens com anéis "espirógrafo" (recorte par-ímpar) | Crescente por composição destino-fora |
| Vhagar escondida pelas nuvens em 11 s | Menos nuvens e subida maior |
| Câmera da garganta (29 s) e do contraluz (31 s) olhando para o céu vazio | Alvo na cabeça; câmera no lado oposto ao sol |
| Espiral descendo abaixo do chão | Curva termina a ~70 m |
| Brasas do chão viravam bokeh gigante vistas do alto | Focos de incêndio menores no plate emissivo |
| Insert das mãos ilegível | Trocado por close do olho de Meleys estreitando (mesma função: a decisão) |
| Separação (68,6 s) e queda (90–95 s) com a câmera dentro de Vhagar ou das torres | Contra-plongée amplo; queda deslocada para fora do castelo |
| Título reprovado no readcheck pelo acendimento piscante | Reportado só depois de firmar; o piscar continua na imagem |
| Gola em "rosca" e ponto de safira no retrato | Gorjal de placa com friso; ponto removido |

## Estilo (STYLE.md) e técnicas características

1. **Cel de duas tintas sobre plate aerografado:** terminador duro, segunda sombra e rim de 3 px no lado da luz em todos os dragões; céus e convés pintados uma vez no load.
2. **Luz transmitida:** sol e borda das nuvens no canal emissivo (halação visível). Fogo, olhos, janelas, trilha de Meleys (48–53 s) e título também brilham.
3. **Gramática de velocidade:**
   - quadros de impacto de 1 a 2 quadros (41,5 s, 45,5 s, 55,0 s, 68,6 s e 82,0 s, este invertido);
   - linhas radiais, smear de fundo e riscos de vento.
4. **Hold the peak:** harmony de 82,1 a 86,5 s, com pan lenta e luz atravessando.
5. **Faixas de luz sobre cel parado:** retratos em 3,2 s, 20 s e 22,5 s.
6. **Composição anterior repintada:** 6–10 s → 97,5–105 s, com a mesma câmera, no modelo de cor de fumaça e com céu vazio.
7. **Fita e CRT:** pass oficial `post.js` em todo o filme e ruído de tracking no corte 8→9 (79,9 s).

## Escala, anatomia e continuidade

- O rig é único em metros: Vhagar ≈ 3,4× o comprimento de Meleys em todos os planos. A escala é honesta nos planos em que ambas dividem profundidade (11 s, 44,9 s e 58,8 s).
- A anatomia é de serpe (asa = membro anterior). A asa rasgada de Meleys persiste de 55 s até o fim.
- O eixo esquerda→direita de Meleys se mantém até a colisão e se inverte em quadro na espiral.
- A altitude desce cena a cena: céu alto → convés → sob o convés → torres → chão.
- Não vi quadro vazio acidental nas tiras de transição. As cenas escuras (70–105 s) ficam acima do limiar de preto, mas isso só será medido no validate.

## Variedade (QUALITY §3)

- Há 32 planos com escalas variadas: geral, médio, close, XCU, insert e contra-plongée.
- Nenhuma silhueta dominante se repete em mais de três cenas.
- A grua vertical, a câmera orbital e a espiral não se repetem em cenas consecutivas.

## "Não é o demo de novo" e originalidade

Diferem do demo *City Lights, 1987* os seis aspectos:
1. **Estrutura:** descida contínua de altitude, contra a corrida de entrega.
2. **Abertura:** Meleys rompendo a parede de nuvens, contra a grua sobre a cidade.
3. **Plano-assinatura:** grua pelo corpo de Vhagar e espiral, contra o salto da moto.
4. **Caminho de câmera.**
5. **Trilha:** menor e sombria, com silêncios reais, contra city pop em mi bemol maior.
6. **Final:** abertura repintada e pergunta, contra o cartão final.

O harmony no ápice é um movimento nativo do estilo, com composição própria. Diante dos dois episódios anteriores (city-symphony e news-package), estilo, composição e técnica são todos diferentes.

## Limitações que permanecem

- Os dragões são mais simples que os cels desenhados à mão do demo (sem faixas pintadas nem detalhe de escama). Nos planos aproximados de Vhagar, as placas da crista parecem velas de papel.
- Nuvens grandes perto da câmera às vezes viram um disco escuro com borda acesa.
- O cavaleiro na dragão é minúsculo nos planos amplos, como manda a escala; Rhaenys e Aemond aparecem nos retratos.
- A queda (90–95 s) fica legível, mas Rhaenys não aparece soltando as correias no 3D; esse gesto está só no retrato de 95 s.
- A subida de Vhagar pelo convés (10–12,5 s) lê como "surgir entre nuvens", sem oclusão real pela camada de nuvem.
