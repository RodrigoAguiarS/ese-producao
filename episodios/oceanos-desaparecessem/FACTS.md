# FACTS — E se todos os oceanos da Terra sumissem?

Leitura em 2026-11-08. "Integral" = página aberta e lida inteira; "resumo" = apenas resultado de busca. O alcance está declarado por linha. Nada abaixo foi preenchido de memória.

## Fatos documentados e usados

| # | Afirmação | Fonte | Trecho / método | Alcance | Uso no filme |
|---|---|---|---|---|---|
| F1 | Profundidade média do oceano 3 682 m | NOAA NOS, https://oceanservice.noaa.gov/facts/oceandepth.html (atualizada 23/09/2026) | "The average ocean depth is 3,682 meters (12,080 feet)." | integral | cota radial "3 682 m média" (S2); o modelo é calibrado para essa média |
| F2 | Challenger Deep ≈ 10 935 m | mesma página | "Challenger Deep is approximately 10,935 meters … deep" (cita DOI 10.1016/j.dsr.2021.103644). Sem incerteza declarada | integral | rótulo da fossa "a mais funda ≈ 10 935 m" (S2) |
| F3 | ~97 % da água da Terra está no oceano; 1 335 000 000 km³ | NOAA NOS, https://oceanservice.noaa.gov/facts/oceanwater.html | "About 97 percent of Earth's water is in the ocean."; volume 1 335 000 000 km³ (NCEI/NGDC) | integral | rótulo 01 (S1) |
| F4 | Dorsal meso-oceânica ≈ 65 000 km; topo a ≈ 2 500 m | NOAA Ocean Exploration, https://oceanexplorer.noaa.gov/facts/mid-ocean-ridge.html (atualizada 21/08/2024) | "stretching nearly 65,000 kilometers"; "average water depth to the top of the ridge of 2,500 meters" | integral | rótulo da dorsal (S2); topo do relevo do modelo |
| F5 | Oceano: 86 % da evaporação global e 78 % da precipitação global | NASA GPM, https://gpm.nasa.gov/education/node/111 | "it is the source of 86% of global evaporation"; "78% of global precipitation occurs over the ocean" | integral; página sem data explícita (texto cita Aquarius 2008) | rótulo S4: 86 % da evaporação |
| F6 | Correntes oceânicas levam calor dos trópicos aos polos; Corrente do Golfo mantém a Europa do Norte mais quente (≈ 10 °C no inverno para Noruega e Ilhas Britânicas) | NOAA, https://www.noaa.gov/education/resource-collections/ocean-coasts/ocean-currents (atualizada 29/10/2026); https://www.noaa.gov/jetstream/ocean/circulations (28/03/2023) | "transfer heat from the tropics to the polar regions, influencing local and global climate"; "about 18°F (10°C) higher in the winter" | integral | rótulo S5 (≈ +10 °C, escrito com "≈") |
| F7 | O oceano produz cerca de metade do oxigênio da Terra | NOAA NOS, https://oceanservice.noaa.gov/facts/ocean-oxygen.html | "roughly half of the oxygen production on Earth comes from the ocean"; "Calculating the exact percentage … is difficult." | integral | **não** usado como número; o filme não afirma sufocamento (o estoque atmosférico não some) |
| F8 | Mais de 80 % do volume do comércio mundial viaja por mar | UNCTAD Review of Maritime Transport 2024, https://unctad.org/publication/review-maritime-transport-2024 | "over 80% of world trade volume is carried by sea" | somente a página de resumo; capítulos em PDF não puderam ser lidos como texto | rótulo S6 "mais de 80 % do comércio mundial por mar (UNCTAD 2024)" |
| F9 | Massa da Terra 5,9722×10²⁴ kg; raio médio 6 371 km; atmosfera 5,1×10¹⁸ kg; hidrosfera 1,4×10²¹ kg; pressão de superfície ≈ 1014 mb | NASA Earth Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html (atualizada 15/11/2024) | valores da tabela | integral | S7/S8 cotas; derivados abaixo |
| F10 | Reservatórios: oceano 96,5–97 %; gelo ≈ 68 % da água doce; água subterrânea ≈ 30 % | NOAA, https://www.noaa.gov/education/resource-collections/freshwater/water-cycle (25/08/2026) | páginas citam 97 % e 96,5 % | integral | premissa: lagos, gelo e água subterrânea ficam |

## Cálculos derivados (declarados como cálculo, nunca como medição)

- **D1. Massa dos oceanos / massa da Terra ≈ 0,023 %** = 1,4×10²¹ kg (hidrosfera, NASA; o oceano é ≈ 97 % dela) ÷ 5,9722×10²⁴ kg. Arredondado para "≈ 0,02 %". Consequência: perda de massa irrelevante para a órbita (a órbita é dominada pela massa do Sol); isto é **inferência física**, não afirmação de fonte única.
- **D2. Atmosfera de vapor se tudo evaporasse ≈ 270 bar** = massa de água × g ÷ área = 1,4×10²¹ kg × 9,81 m/s² ÷ (4π (6,371×10⁶ m)²) ≈ 2,7×10⁷ Pa ≈ 270 bar, contra ≈ 1 bar hoje, ou seja, centenas de vezes. Buscas de apoio indicam 270–273 bar (resumo de busca; o artigo arXiv:2309.05449 e o capítulo da National Academies **não foram lidos integralmente**; o número 273 não pôde ser conferido no texto). No filme só aparece "centenas de vezes", jamais "270 bar".
- **D3. Diâmetro 12 742 km** = 2 × 6 371 km (NASA), cota final.
- **D4. Exagero vertical ×40**: parâmetro do próprio modelo (3 682 m → 0,0231 R renderizado). Cotas dizem "relevo ×40".

## Ilustrações e premissas fictícias (não são fatos)

- O desaparecimento instantâneo da água é a **premissa** do episódio. Nenhuma fonte a considera possível.
- Relevo do fundo (planície, dorsal, fossas), traçado das dorsais/fossas, cores e pontos de plâncton: **modelo esquemático** gerado por código (ver `tools/prepare_assets.py`); a média de profundidade foi calibrada a F1 e o topo da dorsal a F4. Não é batimetria; sem dados GEBCO/ETOPO. Mapas de continentes: Natural Earth 1:110m (domínio público), só costas.
- Cobertura de nuvens: textura procedural; seu rareamento na S4 é **ilustração**, não simulação climática.
- Contraste térmico na S5: gradiente esquemático, sem escala de temperatura.
- Luzes de plâncton (S3): ilustração; não representam distribuição real.
- Rotas e navios (S6): arcos esquemáticos entre pontos arbitrários, sem portos nem nomes.

## O que o filme **não** afirma

- Que toda a vida na Terra acabaria de uma vez (a vida **marinha** perderia o habitat de imediato; a vida em terra perderia chuva, comida e equilíbrio ao longo do tempo).
- Que a atmosfera sumiria ou que a Terra sairia da órbita.
- Valores de temperatura, de redução de chuva ou de perda de alimentos: nenhuma fonte lida os sustenta. Usa "poderia".
- Sufocamento por falta de oxigênio (F7 mostra que a produção oceânica é ≈ metade, mas o estoque atmosférico não desapareceria).
- Parte de alimento dependente do mar em números (FAO não pôde ser lida; a fala diz só "parte da comida").

## Limites e lacunas

- Páginas USGS (reservatórios, evaporação) retornaram 504; usadas NOAA/NASA em vez delas.
- NASA Earth Observatory "Heat Bucket" redirecionou e não foi lida; não há número de capacidade térmica no filme. "Os oceanos guardam calor" é física básica (alta capacidade térmica da água), não citada como número; a parte de **distribuição** de calor tem fonte (F6).
- UNCTAD: o número vem do resumo da edição 2024; a edição 2025 não pôde ser lida como texto.
