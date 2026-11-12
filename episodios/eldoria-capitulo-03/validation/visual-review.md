# Revisão visual — Capítulo 3: O Céu-Alto

Data: 2026-11-10. Revisor: agente (Claude), olhando as imagens reais renderizadas pelo código atual (`stills/proof`, `contact-sheet.jpg`, `style-proof.jpg`, `comparacao.jpg`, 19 tiras em `strips/`, folhas de modelo em `stills/ref`). Também foi inspecionada uma passada de 1 quadro por segundo (0,5–104,5 s) antes das provas oficiais.

## O que foi visto e corrigido nesta rodada

| Problema visto | Correção |
|---|---|
| Astrolábio do close lia como moeda (placa clara, anéis finos) | placa escura gravada com estrelas, anéis de 2 px, agulha azul com brilho |
| Noite da batalha cinzenta e sem contraste | tabela noturna mais escura e azul (4 degraus) |
| Ícones do mapa ilegíveis; zoom ruidoso | ícones maiores (vila, torre de cobre, braseiro), picos, rosa dos ventos; zoom com anéis vermelhos pulsando |
| Lamparina sobre Kael no interior da cúpula; telescópio sobre Nara | lamparina à direita; telescópio apontado para a fresta |
| Ponto vermelho final invisível; torre encostando na pergunta | ponto de 2 px com halo e fio; inclinação final maior (a cúpula fica abaixo de y ≈ 176, a pergunta termina em ≈ 173) |
| Cobre e janelas brilhantes demais de noite (cena 10) | tabelas noturnas também na cena 10; o ouro protegido não muda, então a brasa de Kael vira o único ponto quente |
| Brasa de Kael coberta pelas figuras de Nara e Iros no geral noturno | Kael desenhado por último |
| Mensagens de batalha curtas demais para leitura (readcheck) | tempos ampliados; "LUZ DOURADA!" retirada (não cabia antes do corte; o golpe dourado é legível pela imagem) |

## Verificação por cena (folha de contato, 2 quadros por cena)

1. Close do astrolábio → borda do Bosque de Velin; os três saem do bosque, relógio no canto. Kael com a bainha, Nara com arco e capuz, Iros com astrolábio e estrelas no manto. ok
2. Crista em lapso: o sol cruza o céu, a paleta passa por três degraus (manhã, dia, dourado) — confirmado na tira `lapso-colinas`. As figuras pequenas têm contorno e se leem acima da caixa. ok
3. Grua: a crista de capim desce mais rápido que a torre sobe (`grua-torre`); torre redonda de pedra, cúpula de cobre com fresta, telescópio de latão; título ≥ 4 s, sem disputar a caixa. ok
4. Corte vertical com três andares; Iros corre e sobe a escada (`iros-escada`), o globo balança; caixas de Iros e Nara com retrato, uma leitura por vez. ok
5. Mesa de cima, pan ao longo do pergaminho, lupa, janela "REGISTRO DO CÉU". ok
6. Ocular: a marca vermelha aparece longe das quatro marcas previstas (`ocular-fora-de-hora`), "FORA DE HORA!", retrato de Iros em espanto. ok
7. Poente: a tabela vermelha entra por degraus com o quadro parado (`poente-vermelho`); três fendas, Rasgados nos três tamanhos (o grande de 40 px), redemoinho (`redemoinho`). ok
8. Batalha: grupo à esquerda, inimigos à direita contra o sol; golpe 1 desfaz o pequeno; "SOL: 2 TURNOS"; Nara salta e tira Iros do golpe (`nara-protege`); pôr do sol → noite em degraus, estrela acende (`por-do-sol-noite`); manivela gira o telescópio, feixe da estrela, círculo rúnico prende o grande (`feixe-runa`); flechas azuis −12/−15 (`flechas-azuis`); clarão e golpe dourado, dissolução em ouro, fenda fecha (`golpe-dourado`). ok
9. Mapa: régua e mão de Iros traçam duas linhas (Céu-Alto e Vau-do-Ferro) que se cruzam ao sul (`linhas-mapa`), mosaico para o ponto (`mosaico-ponto`), "Foi provocado. Daqui." ok
10. Interior noturno da cúpula, "Eu vou com vocês."; abas de cobre fechando (`cupula-fecha`); geral noturno, inclinação até a pergunta (`inclinacao-final`); vinheta oficial (`final-vinheta`). ok

## Estilo, cor protegida e originalidade

- Técnicas do STYLE identificáveis: paleta por tabela (lapso, poente, noite), UI como narração (relógio do céu, contagem de turnos, janela de registro), zoom por mosaico (ocular, mapa), encounter swirl, batalha lateral com turnos, caixa digitada com retratos, luz por índice (brilho do cobre, lupa, estrela).
- **Cor protegida medida nos índices do framebuffer** (`validation/gold-check.json`, via `tools/goldcheck.mjs`): nos quadros da folha, o ouro (38–41) só aparece em Ignira — a brasa nas costas de Kael e o gume/golpe na batalha; no geral noturno final (95 s) o único pixel de ouro é a brasa de Kael (posição devolvida pela página). Nenhum cenário usa os índices do ouro (o cobre e o latão usam laranja/bronze/mostarda).
- Comparação (`comparacao.jpg`) com o poster do demo e as folhas dos Capítulos 2 e 1: nenhuma composição repetida. A batalha inverte os lados do demo e do Cap. 2; não há plano de costas no limiar; o quadro final é um geral noturno visto de longe (Cap. 1: busto; Cap. 2: vista de cima da runa). O teste dos seis aspectos está no TREATMENT §13 (5 de 6 diferem do demo e do Cap. 2).
- Identidade dos personagens conferida contra `ref/` e as folhas `stills/ref/sheet1–4`: rigs, cores e adereços de Kael, Nara e Iros idênticos; acréscimo do Cap. 3 (estrelas prateadas no manto de Iros, poses novas) em `stills/ref/sheet5_0.jpg`.

## Leitura e zonas seguras

- `validation/readcheck.json`: todas as leituras aprovadas depois do ajuste (mensagens de batalha, janela de registro, título, falas de texto, pergunta).
- Caixa de diálogo acima de y 1440 px; relógio do céu fora da coluna de ícones (x ≤ 172, y ≤ 60 no canto superior direito; na batalha em x 8–48). Inspeção reduzida a 270 px de largura feita na folha de contato: caixas e mensagens legíveis.

## Limitações

- Não houve visualização em celular real; a revisão usa quadros e tiras renderizados.
- A mão de Iros nos insertos (cenas 5 e 9) é estilizada (manga azul-noite e dedo); lê-se como mão no tamanho real, mas é simples.
