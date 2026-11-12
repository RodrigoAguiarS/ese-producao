# TREATMENT — E se chovesse sem parar durante um ano?

## 1. Brief, premissa e histórico

Short vertical 1080×1920, 30 fps, 64 s, oito cenas, narração pt-BR, legendas sincronizadas, vinheta oficial nos últimos 3 s. Estilo imposto pelo usuário: `iso-infographic`. Sem storyboard solicitado; sem parada intermediária.

**Premissa fictícia e fixa:** chuva contínua de **3 mm/h em todos os pontos da Terra, durante 365 dias**. São 72 mm/dia e 26,3 m no ano, praticamente o recorde mundial de 12 meses (26,47 m, Cherrapunji, WMO), só que em todo lugar. É fisicamente impossível: a atmosfera guarda cerca de 2,5 cm de água (secaria em ~8,3 h) e a energia solar não sustentaria tamanha evaporação. O filme diz isso na primeira cena.

**Regra científica central (pedido do usuário):** 26 m de chuva acumulada **não são 26 m de enchente**. A água escoa para o mar; se ela evapora do oceano e volta a ele, o oceano não ganha água líquida nova. O planeta não fica submerso. Quem sofre são várzeas, planícies e encostas; terras altas continuam emersas. A fala diz “o planeta não afunda”, e a imagem mostra terreno alto seco na mesma tomada da planície alagada. O gráfico leva a etiqueta “ACUMULADO ≠ ENCHENTE”.

**Histórico editorial** (ordem explícita dos manifestos, sem mtime): vem após `terra-temperatura-aumentasse-20-graus` (iso-infographic), que sucede `ia-controlasse-todas-cidades` (iso-infographic). A terceira repetição do estilo é exigência expressa do usuário e está registrada em `exceptions`. Observação das folhas de contato desses dois: placas urbanas quadradas e centradas, prédios altos cinza, câmera quase parada, câmera sempre no mesmo ângulo de ocupação. **O que este filme não repete:** placa quadrada central, atlas de quatro placas, termômetro vertical, globo de abertura, cenas com zoom sobre maquete estática.

## 2. Três estruturas candidatas

### A — O diário do pluviômetro
Um calendário vira páginas e cada dia acrescenta um bloco. É clara, mas vira lista cronológica e separa a causa (chuva) do efeito (terreno).

### B — A gota rastreada
Uma gota com anel “você está aqui” desce do morro à torneira. Boa continuidade, porém uma gota não mostra escala global nem deslocamento de pessoas.

### C — O vale vertical (escolhida)
Uma única bacia hidrográfica construída sobre a diagonal isométrica (x + y), que na tela vira **eixo vertical**: cabeceira no alto do quadro, mar embaixo. O formato 9:16 passa a ser a própria encosta. A água desce a tela; no fim, as pessoas sobem contra ela. Cada cena é um trecho do vale e um momento do ano.

**Justificativa:** torna o argumento científico visível (a água vai para baixo e para o mar; o alto continua seco), usa o vertical como linguagem e dá transformação progressiva real do mesmo terreno, como o usuário pediu.

**Logline:** uma chuva modesta que nunca para não afoga o planeta: ela desce, desmonta encostas, enche planícies e empurra as pessoas para cima.

**Arco:** premissa impossível e modesta (1–2) → o chão cede (3) → virada “o planeta não afunda, mas” (4) → sistemas caem em cadeia (5–6) → contramão humana (7) → balanço e pergunta (8).

## 3. Referências de direção

- **Modelo físico da bacia do Mississippi (US Army Corps, Clinton, MS).** Aprender: uma maquete inteira de bacia lê causa e efeito num único olhar, água descendo por gravidade. Não tirar: geografia, forma ou dados.
- **Ponyo (2008), trechos da cidade alagada.** Aprender: enchente pode ser calma; objetos cotidianos e a altura da água contam mais que catástrofe. Não tirar: personagens, desenho, planos, música.

## 4. Direção visual e sonora

**Paleta semântica (6 matizes em chão de papel cinza-azulado pálido `#E8EDF0`):** água azul-petróleo (só água limpa); lama/esgoto âmbar-terroso (só água suja e deslizamento); vegetação verde; construção cinza-quente; energia amarela (só eletricidade); alerta coral (só risco e pessoas em deslocamento). Tinta azul-noite. O chão frio e a tinta afastam o filme do creme dos dois episódios anteriores.

**Movimento real (não zoom sobre imagem):** nível d'água como sólido que sobe; carros que andam, param e flutuam; rio com ondulação que desce; bueiros que transbordam; frente de saturação descendo no corte do solo; placa de encosta que desliza levando casas; lavoura que muda de cor fileira a fileira; janelas que apagam em onda; contaminante que percorre o cano; pessoas em passo de 12 fps subindo a rota. Chuva sempre presente, em ângulo isométrico, com anéis de impacto.

**Transição própria do meio:** “maré” — uma frente d'água em zigue-zague isométrico sobe a tela e revela o próximo trecho do vale. Mesmo gesto em todas as trocas, sem fade nem quadro vazio.

Técnicas características usadas:
1. **Strata cross-section:** frente de saturação no corte da encosta (cena 3) e subsolo da cidade (cena 6).
2. **Cutaway:** linha de corte → a pele da rua sai → canos expostos (cena 6).
3. **Frame within the frame:** insets de bueiro (cena 2) e raiz sem oxigênio (cena 5).
4. **Focus + context:** só a planície alagada mantém cor enquanto o alto é neutro, depois o inverso (cena 4).
5. **Isotype number:** 46 ícones de pessoas, cada um 1 milhão de deslocamentos reais (cena 7); 8 andares = 26 m (cena 8).
6. **Tracked subject / route line:** contaminante com anel (cena 6) e rota que nasce antes das pessoas (cena 7).
7. **Scale reveal:** do pingo único à bacia e às placas de bioma (cena 1); bacia inteira com legenda (cena 8).

## 5. Plano das oito cenas

Janelas definitivas calculadas da fala real em `make_timeline.py`; valores abaixo são o plano.

| Cena | Janela | Enquadramento e câmera | Ação e causalidade | Som |
|---|---:|---|---|---|
| 1 — Começa a chover | 0–7,4 | Close de um ladrilho → **log pull-out** até a bacia, depois às placas de bioma (deserto, gelo, mar, floresta, cidade) | Primeiro pingo em silêncio; pingos aceleram; placa “3 mm/h · CENÁRIO IMPOSSÍVEL”; “O AR GUARDA 2,5 cm” | Silêncio, um pingo, kalimba por gota, cama de chuva cresce |
| 2 — Dias | 7,4–14,6 | Médio, **travelling lateral** seguindo carro pela margem | Bueiro transborda (inset); rua baixa enche; rio passa da margem; carro para. Etiqueta DIA 5 · 0,36 m | Chuva na rua, água em bueiro, motor |
| 3 — Semanas | 14,6–21,8 | **Tilt descendente** pelo corte da encosta | Frente azul desce no solo; linha de ruptura; placa desliza com casas e árvores; lama corre | Grave de terra, estalos de madeira |
| 4 — Enchente | 21,8–29,6 | Grande, **pull-out** da várzea à planície inteira | Foco na cidade baixa: água sobe, ponte cede, estrada corta; setas ao mar; bairro alto segue seco | Madeira/metal, corrente larga |
| 5 — Lavouras | 29,6–36,8 | Plano zenital-isométrico **travado com acumulação**; inset de raiz | Fileiras viram marrom em onda; bolhas de O₂ somem; caminhão atola; prateleira esvazia ícone a ícone | Marimba rarefaz, lama, caixas |
| 6 — Apagão e água | 36,8–44,2 | **Mergulho em cutaway** rua → subsolo | Subestação alaga, faísca, janelas apagam em onda (silêncio real); esgoto âmbar entra no cano azul, anel segue; cruz de saúde com fila | Quase silêncio; relé; gotejar em cano |
| 7 — Contramão | 44,2–51,4 | **Follow subindo a rota** + pull-out às várias bacias | Rota nasce e sobe a tela; multidão em passo; 46 ícones (1 = 1 mi, IDMC 2024); acampamentos no alto | Passos, murmúrio, ostinato convergente |
| 8 — Um ano | 51,4–64 | **Scale reveal** da bacia completa; torre de 8 andares | Torre sobe bloco a bloco até 26 m ao lado do recorde; etiqueta ACUMULADO ≠ ENCHENTE; placa vazia com “?” no alto; pergunta; vinheta 61–64 | Uma nota por andar, silêncio antes da pergunta, assinatura oficial |

Matriz de câmera: seis movimentos distintos; nenhum repetido em cenas consecutivas.

**Assinatura:** cena 7, a contramão — água descendo e gente subindo no mesmo quadro vertical.

**Abertura / fim:** um pingo num único ladrilho seco → uma placa vazia com interrogação no ponto mais alto do vale (estação sem resposta).

## 6. Mapa musical e som

96 BPM (batida 0,625 s; compasso 2,5 s). Paleta do estilo: kalimba, marimba, woodblock, shaker, baixo seco, glockenspiel. Tudo sintetizado localmente.

| Trecho | Estado da música | Ambiência | Foley |
|---|---|---|---|
| 1 | Kalimba: uma nota por pingo; semínimas → colcheias → semicolcheias | Chuva leve surge | Pingo em pedra |
| 2 | Marimba em padrão de 2 compassos, shaker | Chuva urbana | Bueiro, motor, água |
| 3 | Baixo desce, woodblock esparso | Chuva em terra | Rasgo de terra, madeira |
| 4 | Ostinato grave cheio | Corrente larga | Metal da ponte, água |
| 5 | Marimba perde notas, compasso a compasso | Chuva em campo | Lama, caixas |
| 6 | **Corte a quase-silêncio** no apagão; volta só glockenspiel | Chuva fina isolada | Relé, faísca, gota em cano |
| 7 | Woodblock e baixo em marcha, sobe | Multidão sob chuva | Passos |
| 8 | Glockenspiel, uma nota por andar; **quase-silêncio** antes da pergunta | Chuva recua | Pedra/bloco por andar; vinheta oficial |

J-cuts: a água da cena seguinte entra 0,4 s antes da maré nas trocas 3→4 e 6→7. Mix: voz dominante; bandas 2,5–7 kHz da chuva abaixo da voz em fala. Loudness −16 LUFS (padrão do canal; STYLE sugere −14, divergência registrada em `exceptions`).

## 7. Legendas e tipografia

Subtítulo como “etiqueta de mapa” do STYLE: cartão pálido, borda de tinta, cubo-chip, sans. Pins com ponto, fio e régua. Títulos em caixa alta com tracking. Halo da cor do chão. Nada abaixo de 20 px; áreas seguras do Shorts respeitadas (250 px topo, coluna direita livre).

## 8. Pergunta final

**“E se o céu nunca mais abrisse... para onde você iria?”** dita após o balanço, na tela antes da vinheta (61 s).

## 9. Ciência e originalidade

A fala usa “podem”, “parece”, “começam”. Não afirma extinção, nível global do mar subindo, nem colapso uniforme. Teste “não é o demo de novo” é feito nas provas contra poster do demo e os dois anteriores.

## 10. Consumo por etapa

- Direção/pesquisa: brief, PRODUCAO.md, canal.json, AGENTS.md (Lemo), PROMPT-MESTRE, QUALITY-GUIDELINES, DIRECTOR.md, STYLE.md completo, fontes do FACTS e registros dos dois episódios anteriores.
- Técnica (somente após este tratamento): DEMO.md e engine isométrico.
- Execução: manifesto, código autoral, fontes locais, componente oficial da vinheta, ferramentas compartilhadas.
- QA: provas, tiras críticas, comparação, relatórios oficiais, FFmpeg/ffprobe, ASR.
