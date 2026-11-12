# Revisão visual (prova) — registro de inspeção real

Imagens abertas e examinadas nesta sessão (não é aprovação automática): `style-proof.jpg`, `contact-sheet.jpg` (16 quadros, 270 px de largura cada), `comparacao.jpg`, e tiras de 0,10–0,20 s geradas em `strips/` (`off`, `fail`, `rack`, `dip`, `on`) mais stills de transição (iris, cortina, abertura, apagão). Os quadros foram renderizados pelo próprio código da página (`still.mjs`, 1080 × 1920), nenhum é maquete.

## O que foi visto

1. **Abertura (t = 0–2 s).** Tela preta com um único furo de luz âmbar que se alarga; a Terra e as camadas só aparecem com a lâmpada (luz de frente, ambiente e emissivos agora sobem juntos). Corrigido: no primeiro teste a Terra já aparecia no quadro 0.
2. **Plano-assinatura (S1, t ≈ 6,7 s).** O escudo verde-água (cascas de campo recortadas) acende sobre uma Terra de papel enquanto as partículas âmbar o contornam. Acento único respeitado: verde-água = campo/aurora, âmbar = Sol. Em S1 as linhas só aparecem depois de as partículas já se curvarem (campo invisível primeiro), conforme o tratamento.
3. **Apagão (tira `off`, 7,85–8,65).** As cascas apagam de dentro para fora em ~0,2 s e as partículas passam a seguir reto até a atmosfera; corte seco para a S2 com a mesma câmera (a dissolução curta produzia um contorno duplo da Terra e foi trocada por corte). A S2 começa depois de ~0,8 s de silêncio de música/ambiência (medido em `stem-levels.json`).
4. **Satélites (tira `fail`, 20,4–21,6 s).** Um satélite pisca, solta faíscas e apaga; os outros ficam acesos. Foi ampliado depois da primeira inspeção, porque os satélites de fundo eram quase invisíveis (azul-marinho sobre azul-marinho).
5. **Bússola/GPS (tira `rack`).** O foco passa da bússola (agulha com ponta verde-água que perde o brilho e vagueia) para o fundo com o caminhante e o telefone, com o feixe pontilhado de satélite; a etiqueta "GPS" ficou no plano do fundo para continuar nítida (antes, no primeiro plano, saía borrada). O caminhante é silhueta de baixo contraste: aceito, mas fraco.
6. **Atmosfera (S5).** A faixa de brilho verde-água foi trocada por luz aditiva suave (antes tinha bordas retas); camadas de nuvem subidas para a legenda não cair sobre papel claro. Nuvens ainda planas e repetitivas: limitação assumida.
7. **Aurora (S6).** Vista de cima, anel de raios recortados que alarga e se desloca, o resto do globo escuro: não global. A câmera sem *roll* (o rolamento inclinava a tira de texto).
8. **Sala de controle (S7).** Duas janelas, relógio de 24 marcas, ícones (satélite, avião, rede) e silhuetas de costas. As telas ficaram pastel por falta de fundo preto no mapa emissivo; corrigido. "Dia ativo" sobe as barras na fala "dependeriam" e acende os ícones âmbar nas palavras satélites/aviação/energia.
9. **Retorno (S8, tira `on`).** Cascas reacendem de dentro para fora na palavra "campo"; câmera recua e revela a moldura da caixa; a pergunta final e a vinheta oficial entram por cima.
10. **Dip S6→S7 (tira `dip`).** Escurece e reacende com ~0,1 s de preto total; o texto da S6 não invade a S7.

## Comparação (comparacao.jpg)

- **Demo oficial do estilo** (trem noturno sobre viaduto, paisagem de montanhas): estrutura, abertura, plano-assinatura e final diferentes; só a gramática do estilo (pilha de papel, luz por trás, serifa quente) é a mesma, por regra.
- **`satelites-param-de-funcionar`** (cel anime): outra linguagem (pintura de cels, personagens, cores de céu de dia); sem coincidência de silhueta dominante.
- **`terra-com-aneis`** (serigrafia): chapado, tipografia gráfica; nenhum enquadramento repetido.

## Variedade entre cenas (critérios de QUALITY-GUIDELINES)

- Silhueta dominante repetida em exatamente três cenas (S1, S2, S8: a Terra de papel com cascas); é o *bookend* deliberado do tratamento (limite aceito: não mais que três).
- Câmeras: dolly in (S1), corte e dolly out (S2), travelling lateral com paralaxe (S3), rack focus (S4), tilt down (S5), vista de cima com dolly (S6), quadro quase fixo (S7), dolly out longo (S8). Nunca duas consecutivas iguais.
- Fundo repetido sem mudança de função: S3 e S4 usam céu estrelado com Sol à esquerda, mas mudam escala, ângulo e função (órbita × solo).

## Problemas encontrados e tratados nesta rodada

| Achado | Ação |
|---|---|
| Terra visível no quadro 0 | luz de frente/ambiente/emissivos presos à rampa da lâmpada |
| Contorno duplo da Terra na dissolução S1→S2 | corte seco |
| Satélites quase invisíveis | tom claro, painel maior, falha mais visível |
| Etiqueta GPS borrada no rack focus | movida para o plano do fundo |
| Telas da S7 chapadas em pastel | mapa emissivo com fundo preto + grade |
| Legenda sobre nuvens claras na S5 | camadas subidas; faixa da legenda mais opaca (0,6) |
| Tiras de texto curtas demais no readcheck | tempos e textos ajustados (readcheck aprovado, 10 textos) |

## Limitações aceitas (declaradas)

- O terço inferior de todas as cenas é faixa escura por desenho (legenda no limite de y = 1440 px, zona do Shorts); em miniatura parece vazio.
- Nuvens da S5 repetitivas; caminhante da S4 de baixo contraste; furos de estrela da folha de fundo discretos.
- **Som não foi ouvido por pessoa**: só medido (loudness, níveis dos stems, janelas de silêncio, ASR).

## Rodada 2 (depois de recalcular a timeline com legendas por cena)

Reinspecionados `contact-sheet.jpg` e os quadros de legenda após a mudança: cada cena tem uma legenda de duas (às vezes três) linhas, IM Fell English 36 px, com `text-wrap: balance`, assentada na crista escura; não cobre nenhum elemento aceso. Em S5 a legenda fica logo acima da camada de nuvens mais baixa: legível, contraste menor que nas outras cenas (aceito). A pergunta final é mostrada só pela vinheta (sem legenda duplicada), a partir do instante em que é falada. Nenhuma nova coincidência de composição com o demo ou com os episódios anteriores.

## Rodada 3 (blackdetect)

A validação oficial acusou dois trechos de preto (0–0,13 s no início e ~0,13 s no *dip* S6→S7). Os quadros 0,0 s e 41,1 s foram reabertos: a abertura passou a mostrar o céu índigo escuro com estrelas e o furo de luz âmbar (piso de brilho 0,6 do céu e 0,8 do fade); o *dip* escurece até 35 % em vez de preto total (o silêncio de áudio continua). Reinspecionados depois da mudança; o efeito de "luz apaga e acende" permanece legível.

## Rodada 4 (frase "Não é uma inversão de polos")

A ASR final ouviu "Não é em versão de polos" na tomada s02_1 (ligação "é inversão"). A tomada passou a usar `say` com vírgula ("Não é, inversão de polos"): a ASR da tomada volta a ouvir "Não é inversão de polos" (similaridade 1,0). Os tempos foram refeitos (LEAD 0,12 s, respiro interno 0,16 s) e `contact-sheet.jpg` foi reinspecionada: nenhuma cena mudou de composição, só de instantes (± 0,2 s).
