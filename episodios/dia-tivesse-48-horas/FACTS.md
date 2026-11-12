# FACTS — E se o dia tivesse 48 horas?

Classificação de cada afirmação: **[D]** fato documentado · **[C]** cálculo derivado (física simples, `tools/fisica.py` → `validation/fisica.json`) · **[M]** resultado de modelo/teoria com alcance limitado · **[E]** extrapolação/ilustração do episódio · **[P]** premissa fictícia.

Pesquisa feita em 2026-11-11 (buscas web + leitura das páginas indicadas). Alcance de leitura registrado em cada item.

## Premissa

- **[P]** "Imagine uma Terra que sempre girou assim: duas vezes mais devagar." Dia solar médio de 48 h; mesma órbita, mesma Lua, mesma inclinação do eixo, mesma atmosfera. Não é uma frenagem súbita: o planeta está em equilíbrio com essa rotação (por isso a forma e os oceanos já estão ajustados). Dito na voz (S01B) e reforçado pelo relógio de 48 h da tela.
- **[C]** "Duas vezes mais devagar": dia de 48 h = metade da velocidade angular de hoje (aproximação; a diferença entre dia solar e sideral é < 0,3 % e não muda nenhuma conclusão).

## Sol e temperatura

- **[C]** "No equador, o Sol levaria cerca de 24 horas para cruzar o céu, e depois viriam outras 24 de noite." No equador o dia claro dura ~metade do dia solar em qualquer época (hoje ~12 h). Com dia solar de 48 h, ~24 h. Fora do equador a proporção varia com a estação, por isso a fala especifica "no equador". Refração e crepúsculo acrescentam alguns minutos; "cerca de".
- **[M/E]** "Com mais tempo para esquentar e esfriar, as tardes seriam mais quentes, e as madrugadas, mais frias." Argumento físico: a amplitude diária de temperatura depende do tempo de aquecimento/resfriamento e da inércia térmica da superfície. Uso de "seriam" com quantificação ausente (nenhum número citado). Não encontrei estudo que quantifique a amplitude térmica de uma Terra com dia de 48 h especificamente; o efeito é físico e qualitativo. Fonte de apoio sobre a dependência da amplitude diária com a inércia térmica: Kleidon, A. & Renner, M. (2017), "An explanation for the different climate sensitivities of land and ocean surfaces based on the diurnal cycle", *Earth System Dynamics* 8, 849–864, https://esd.copernicus.org/articles/8/849/2017/ — **somente resumo/trechos via busca**: o oceano armazena o calor diurno abaixo da superfície; a terra quase não armazena, e baixa inércia térmica aumenta a amplitude diária (DTR).
- **[M/E]** "No interior dos continentes, mais; perto do mar, menos." Mesma fonte (contraste terra × oceano da amplitude diária) — fato documentado para o dia atual, extrapolado qualitativamente para 48 h.
- **[E]** "Na noite longa... a geada seria mais comum" (S07A). Consequência qualitativa do item anterior (mais horas de perda radiativa sem Sol); vale para regiões onde a temperatura já fica perto de 0 °C. Formulado com "seria mais comum", sem números nem lugares.

## Forma do planeta

- **[D]** Raio equatorial 6378,137 km, polar 6356,752 km (elipsoide WGS84): diferença 21,385 km. Valores de referência do WGS84 (NIMA TR8350.2); conferidos como constantes de definição conhecidas.
- **[C/M]** "Aqui, seriam uns cinco." Para um corpo em equilíbrio hidrostático, o achatamento é, em primeira ordem, proporcional ao parâmetro de rotação m = ω²a³/GM (teoria de Clairaut; achatamento ≈ ω²). Rotação na metade → achatamento ~1/4 → 21,4/4 ≈ 5,3 km (`fisica.json`). Limites: a Terra real é ligeiramente mais achatada do que o equilíbrio hidrostático; a estimativa é de ordem de grandeza ("uns cinco"). A elipse pintada na cena 4 é um esquema com exagero declarado na placa.
- **[C]** Aceleração centrífuga no equador: 0,034 → 0,0085 m/s² (peso no equador ~0,26 % maior). **Não usado** na narração (efeito imperceptível).

## Ventos e tempo

- **[D/C]** "A força de Coriolis, que curva os ventos, cairia pela metade." O parâmetro de Coriolis é f = 2Ω sen φ, proporcional à velocidade angular Ω; Ω/2 → f/2.
- **[M]** "Modelos indicam que a circulação tropical se estenderia mais, e os redemoinhos do tempo ficariam maiores." Fonte principal: Gnanaraj, Bao, Schmidt (2025), "The impact of the rotation rate on an aquaplanet's radiant energy budget: insights from experiments varying the Coriolis parameter", *Weather and Climate Dynamics* 6, 489–503, doi:10.5194/wcd-6-489-2025, https://wcd.copernicus.org/articles/6/489/2025/ — **leitura: resumo, introdução, métodos e §3.1.1 (célula de Hadley) na íntegra; o restante não verificado**. Trechos: a célula de Hadley "expands and moves the mid-latitude jets poleward" em 1/2 e 1/4 da rotação terrestre (hoje vai a ~30°); a introdução cita estudos anteriores em que a escala dos redemoinhos é inversamente proporcional à taxa de rotação (escala de deformação de Rossby ∝ 1/f). **Limites:** modelo de aquaplaneta com SST prescrita; o experimento muda só o parâmetro de Coriolis, mantendo a duração do dia (isola exatamente o efeito dito na fala — "a força de Coriolis... cairia pela metade" → consequência dinâmica); não dá números para 1/2 e não calcula a temperatura de superfície. Por isso a fala usa "modelos indicam" e nenhum número.
- **[E]** Sombras de nuvem maiores varrendo a cidade (cena 5): ilustração da escala maior dos sistemas, não simulação.

## Marés, mês e ano

- **[C]** "A maré alta viria a cada 26 horas, não a cada 12 e meia." Em costas de maré semidiurna (dominante na maior parte do mundo hoje), há duas preamares por dia lunar. Dia lunar = 1/(1/P − 1/mês sinódico): hoje 24,84 h → preamar a cada 12,42 h ("12 e meia"); com P = 48 h, dia lunar 51,5 h → preamar a cada ~25,7 h ("26 horas"). Limites: a amplitude e até o tipo de maré dependem da ressonância das bacias oceânicas, que mudaria com outra frequência de forçamento; a fala trata só do intervalo, não da altura. A régua do píer mostra os dois intervalos.
- **[C]** "O mês lunar teria menos de 15 dias": 29,53 dias atuais × 24 h / 48 h = 14,8 dias de 48 h.
- **[C]** "E o ano, uns 182": 365,24 × 24/48 = 182,6 dias de 48 h. O ano (órbita) não muda, só a contagem de dias.

## Relógios biológicos

- **[D]** "Plantas e animais têm relógios internos afinados com o dia." Ritmos circadianos são amplamente documentados; a frase é geral.
- **[D]** "Em experimentos, plantas com relógio combinado com a luz crescem mais e sobrevivem melhor." Dodd, A. N. et al. (2005), "Plant circadian clocks increase photosynthesis, growth, survival, and competitive advantage", *Science* 309, 630–633, doi:10.1126/science.1115581 — **leitura: resumo completo** (https://www.research.ed.ac.uk/en/publications/plant-circadian-clocks-increase-photosynthesis-growth-survival-an/). Plantas de *Arabidopsis* com período do relógio igual ao do ciclo luz-escuro "contain more chlorophyll, fix more carbon, grow faster, and survive better". **Limite:** os ciclos testados eram próximos de 24 h (mutantes de período curto e longo); não se testou 48 h. A narração não afirma que plantas de hoje cresceriam pior num dia de 48 h; ilustra o princípio do ajuste.
- **[D]** "O nosso relógio marca cerca de 24 horas e 11 minutos." Czeisler, C. A. et al. (1999), "Stability, precision, and near-24-hour period of the human circadian pacemaker", *Science* 284, 2177–2181, doi:10.1126/science.284.5423.2177 — **leitura: resumo (PubMed 10381883)**: período intrínseco médio de 24,18 h (= 24 h 10,8 min) em jovens e idosos.
- **[D, fonte secundária]** "Isolados em cavernas, alguns voluntários chegaram a ciclos de quase 48 horas, mas só por períodos." Em estudos de isolamento temporal (cavernas e bunkers), parte dos voluntários apresentou ciclos sono-vigília "bicircadianos" de ~48–50 h (Jouvet et al., 1974, citado em revisões; Michel Siffre, caverna no Texas, 1972, relatou ciclos de 48 h "não regularmente", com ciclos de 18 a 52 h). **Leitura: somente resumos de busca e reportagens; original de Jouvet não lido.** Por isso a fala diz "alguns", "quase" e "só por períodos", e não atribui nome nem número exato. A ressalva (relógio intrínseco ≈ 24,2 h em condições controladas, Czeisler) é dita na fala anterior.
- **[E]** A figura acordada na janela (cena 9) é ilustração, não um voluntário real.

## O dia real está ficando mais longo

- **[D]** "No tempo dos dinossauros, o dia tinha 23 horas e meia." de Winter, N. J. et al. (2020), "Subdaily-scale chemical variability in a *Torreites sanchezi* rudist shell...", *Paleoceanography and Paleoclimatology*, doi:10.1029/2019PA003723 — **leitura: comunicados da AGU e da VUB e resumo via busca**: 372 lâminas diárias por ano há ~70 milhões de anos (fim do Cretáceo) → dia de ~23 h 30. A fala diz "no fim da era dos dinossauros" para respeitar a data.
- **[D]** "Hoje ele cresce quase dois milésimos de segundo por século" (texto de apoio na tela da cena 10). Stephenson, Morrison, Hohenkerk (2016), "Measurement of the Earth's rotation: 720 BC to AD 2015", *Proc. R. Soc. A* 472, 20160404, doi:10.1098/rspa.2016.0404 — **leitura: resumo e introdução na íntegra** (https://pmc.ncbi.nlm.nih.gov/articles/PMC5247521/): o dia solar médio aumenta em média "+1.8 ms per century" (a fricção das marés, sozinha, daria +2,3 ms/século).
- **[C/E]** "No ritmo atual, chegar a 48 horas levaria uns 5 bilhões de anos." 24 h = 86 400 s ÷ 0,0018 s/século = 4,8 × 10⁷ séculos = 4,8 bilhões de anos (`fisica.json`). **Limite:** o ritmo não é constante (variou muito ao longo da história da Terra e tende a diminuir à medida que a Lua se afasta); a conta é só uma escala, por isso "no ritmo atual" e "uns". Não se afirma que a Terra chegará a 48 h.

## Representações na tela

- Esquemas (elipses exageradas, régua de maré, relógio de 48 h, placas) são ilustrações, rotulados quando há exagero. A cidade é inventada, sem marcos, marcas ou mapas reais. Nenhuma animação é apresentada como simulação física validada: Sol e sombras seguem geometria simples de um lugar no equador (Sol nascendo a leste, culminando perto do zênite), nuvens e marés são ilustrativas.
