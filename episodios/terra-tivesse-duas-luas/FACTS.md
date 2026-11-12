# FACTS — E se a Terra tivesse 2 luas?

Classificação: **F** = fato documentado; **C** = cálculo próprio a partir de fatos (script `tools/fisica.py`, saída `validation/fisica.json`); **E** = estimativa de ordem de grandeza com premissas declaradas; **P** = premissa fictícia do episódio; **I** = ilustração (não é cálculo físico).

## Fontes consultadas

| # | Fonte | Alcance da leitura |
|---|---|---|
| S1 | NASA NSSDC, *Moon Fact Sheet* (atualizado 11/01/2024). https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html | Integral |
| S2 | NOAA Ocean Service, *Tides and Water Levels — What causes tides?* https://oceanservice.noaa.gov/education/tutorial_tides/tides02_cause.html | Integral |
| S3 | NOAA, *Types and causes of tidal cycles / variations* https://oceanservice.noaa.gov/education/tutorial_tides/tides06_variations.html | Integral |
| S4 | NOAA, *The lunar day* https://oceanservice.noaa.gov/education/tutorial_tides/tides05_lunarday.html | Integral |
| S5 | NASA Science, *Tides* (atualizado 12/02/2026). https://science.nasa.gov/moon/tides/ | Integral |
| S6 | Gladman, B. (1993), *Dynamics of systems of two close planets*, Icarus 106, 247–263; forma moderna do critério em revisões (ex.: Davies et al., arXiv:1803.06704; Chambers et al. 1996). | Somente resumo / citações secundárias via busca; artigo original não aberto |
| S7 | Domingos, Winter & Yokoyama (2006), *Stable satellites around extrasolar giant planets*, MNRAS 373, 1227–1234. https://academic.oup.com/mnras/article/373/3/1227/1006115 | Resumo integral + corpo até as equações de ajuste |
| S8 | *Hill sphere*, Wikipedia (secundária), valor ~1,5 milhão de km para a Terra. https://en.wikipedia.org/wiki/Hill_sphere | Trecho; conferido pelo cálculo C |
| S9 | Prugh, L. R. & Golden, C. D. (2014), *Does moonlight increase predation risk? Meta-analysis reveals divergent responses of nocturnal mammals to lunar cycles*, J. Anim. Ecol. 83, 504–514, doi:10.1111/1365-2656.12148; registro Dryad doi:10.5061/dryad.tm723; nota da Univ. do Alasca Fairbanks. | Resumo e notas institucionais; texto integral não aberto |
| S10 | Kyba, Mohar & Posch (2017), *How bright is moonlight?*, Astron. & Geophys. 58(1), 1.31–1.32 (via tabela de *Lux*, Wikipedia: lua cheia em noite clara 0,05–0,3 lx). | Trecho secundário; PDF não aberto |
| S11 | *Tidal acceleration*, Wikipedia (secundária): componente de maré do alongamento do dia ~+2,4 ms/dia/século; média histórica observada ~+1,7 ms/dia/século. | Trecho; Stephenson et al. 2016 não acessível (HTTP 403) |

## Afirmações usadas

| # | Afirmação (voz ou tela) | Tipo | Base | Limites |
|---|---|---|---|---|
| 1 | Lua: massa 7,346 × 10²² kg; raio médio 1 737,4 km; semieixo 384 400 km; período sideral 27,32 d; sinódico 29,53 d; razão de massa 0,0123. | F | S1 | — |
| 2 | Premissa: segunda lua com a mesma massa e raio, órbita circular a 180 000 km, inclinação ~5°. | P | — | Escolhida para ser inicialmente estável (linha 3). Outras distâncias mudam todos os números; o filme diz "depende das órbitas". |
| 3 | Separação de 204 400 km = 3,59 raios de Hill mútuos; limiar ~2√3 ≈ 3,46 para órbitas circulares coplanares → "inicialmente estável, por pouca margem". | C | S6 | Critério para dois corpos ao redor de um central, sem o Sol; não garante estabilidade de longo prazo (S6). |
| 4 | Uma segunda lua *externa* a ≥ 795 000 km ficaria além de ~0,49 R_Hill ≈ 730 000 km (limite de satélites progrados estáveis, órbitas circulares); raio de Hill da Terra ≈ 1,5 milhão de km. | C/F | S7, S8 | Justifica a escolha interna; não aparece na voz. |
| 5 | "A força de maré cresce muito com a proximidade" (cubo da distância); "a nova puxaria quase dez vezes mais": (384 400/180 000)³ = 9,74. | F + C | S2, S5 | Razão da **força geradora de maré**; a altura real da maré depende de bacias e costas. Tela: "FORÇA DE MARÉ ×9,7". |
| 6 | Sol produz cerca de metade ("um pouco menos que metade") da força de maré da Lua; alinhamentos somam (sizígia), ângulos retos cancelam em parte (quadratura). | F | S3, S5 | Generalizado para três corpos: soma vetorial dos potenciais de maré. |
| 7 | Dia lunar de 24 h 50 min (Lua). Para a Lua II (período sideral 8,75 d): dia de maré 27,0 h → duas marés altas a cada ~13,5 h. | F + C | S4, C | Mantida a rotação atual da Terra. "Marés maiores": consequência qualitativa de 5. |
| 8 | Diâmetro aparente da Lua II 1,11° (Lua 0,52°, Sol 0,53°) → "duas vezes maior"; eclipses solares da Lua II sempre totais (nunca anulares). | C | S1 | Visto do centro da Terra; do solo, um pouco maior. Frequência de eclipses depende da inclinação (não afirmada). |
| 9 | Fases da Lua II a cada ~9,0 d (sinódico 8,97 d). | C | S1 | — |
| 10 | Cone de umbra da Lua II ≈ 374 000 km > 204 400 km até a Lua → em alinhamento, a sombra da Lua II alcança a Lua (raio da umbra ~790 km ali). | C | S1 | Exige alinhamento Sol–Lua II–Lua; raro, depende das inclinações. Voz: "poderia". |
| 11 | Lua II cheia refletiria ~4,6× a luz da Lua cheia (área aparente ×4,56, mesmo albedo e distância do Sol). Lua cheia hoje: ~0,05–0,3 lx. | C + F | S1, S10 | Supõe mesma refletividade. "Quase cinco vezes". |
| 12 | Luar altera a atividade de mamíferos noturnos: na meta-análise de 59 espécies, luar reduziu a atividade no geral; respostas divergem (primatas mais ativos; muitos roedores e morcegos menos ativos). | F | S9 | Autores chamam o estudo de preliminar. Voz: "caçam ou se escondem conforme o luar"; "poderiam mudar". Animais na tela são silhuetas genéricas (coruja e roedor), sem espécie. |
| 13 | As luas se atraem; perturbações mútuas a cada conjunção. Razão de períodos 27,32/8,75 = 3,12 → "pouco mais de três voltas". | F (Newton) + C | C | Desvio desenhado **exagerado** e rotulado na tela. |
| 14 | Maior amplitude de maré → faixa entremarés mais larga em manguezais e estuários. | E | S2, S3 | Qualitativo; não estimamos metros. Voz: "se alargaria". |
| 15 | Atrito de maré freia a rotação; torque de maré escala como m²/a⁶ → Lua II ~95× o torque da Lua; hoje o alongamento por maré é ~2,4 ms/dia por século. | F + E | S11, C | Supõe a mesma dissipação; a resposta oceânica muda com a frequência. Tela: "TORQUE DE MARÉ ~95× · ESTIMATIVA". Voz só qualitativa. |
| 16 | Marés afastam a lua (a Lua hoje: 3,8 cm/ano). Escalando da/dt ∝ a^-11/2: Lua II ~2,5 m/ano; chegaria a 184 800 km (ressonância 3:1) em ~2 milhões de anos. | F + E | S1, C | Ordem de grandeza, mesma dissipação de hoje (que é alta para o histórico). Voz: "em milhões de anos". |
| 17 | Migração convergente para uma ressonância de movimento médio pode capturar os corpos na ressonância ou excitar excentricidades, levando a encontros próximos; o desfecho depende das condições. | F (dinâmica orbital geral) | S6 (limites), literatura de ressonâncias | Não simulado; cena 9 é **ILUSTRAÇÃO** de três desfechos possíveis (estável em ressonância, colisão entre as luas, ejeção). Voz: "poderiam", "depende das órbitas". |
| 18 | Uma segunda lua não provocaria por si colisões, terremotos ou catástrofes imediatas. | Diretriz do brief | — | O filme não afirma terremotos nem catástrofe imediata. |
| 19 | Centro de massa: a Lua II desloca o baricentro ~2 200 km do centro da Terra (Lua: ~4 670 km). | C | S1 | Só na tela da cena 2. |

## Mapa

Costa Natural Earth 1:110m (domínio público), arquivo já presente no Lemo (`output/terra-com-aneis/src/coastlines.geojson`). Só linhas de costa, sem fronteiras; a face visível do globo fica entre ~110° O e 40° L (Américas, Atlântico, África ocidental e Europa); China fora de quadro em todos os quadros (rotação limitada), conferido nas provas.
