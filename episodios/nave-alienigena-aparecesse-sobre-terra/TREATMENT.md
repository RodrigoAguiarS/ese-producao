# TREATMENT — E se uma nave alienígena aparecesse sobre a Terra?

## 1. Brief, histórico e conflitos

Vertical 1080×1920, 30 fps, **102 s**, **10 cenas** (dentro de 90–120 s e 8–12 cenas), narração pt-BR, vinheta oficial nos últimos 3 s (t0 = 99 s, `plan.mjs --total 102`; assinatura em 99,35 s; voz termina até 99,25 s). Estilo imposto: `news-package` (`styles/news-package`), lido inteiro. Sem storyboard solicitado. `~/lemo-my-styles` não existe nesta máquina.

**Histórico editorial** (manifestos, sem mtime): depois de `todo-gelo-planeta-derretesse` e `chovesse-sem-parar-durante-um-ano`, ambos `iso-infographic` — ilustração isométrica clara, com placas e cartão de legenda. O `news-package` é família visual oposta: tinta escura, pacote gráfico plano, duotone.

### Conflitos entre brief, canal e STYLE.md, e como foram resolvidos

| Conflito | Decisão |
|---|---|
| STYLE é 16:9; canal é 1080×1920 | Re-layout vertical, mantendo as peças do sistema e suas proporções. Exceção registrada. |
| Brief pede **estúdios e especialistas**; STYLE proíbe estúdio virtual e âncora gerada | Estúdio e especialista como **gráfico plano**: *two-box* de correspondente (§12 do STYLE) com a bancada (`desk front`, §3) e silhuetas desenhadas em código. Sem rosto, sem âncora gerada, sem fly-through. |
| Brief pede **centros de comando e nave sobre regiões**; STYLE diz que placa ilustrativa não substitui o evento | O evento é ficção declarada. Toda imagem da nave é desenhada em código, em placas com etiqueta `SIMULAÇÃO` durante todo o tempo em tela. Rótulos de cidade não têm marcos reais. |
| Sensação de evento real × risco de parecer notícia verdadeira | O canal fictício se chama **E SE?** no próprio selo e há etiqueta `CENÁRIO HIPOTÉTICO` em todos os planos. Sem emissoras, logos, governantes ou imagens reais. |
| STYLE exige painel limpo, sem legenda gravada; guia do canal fala em legendas integradas | Prevalece o STYLE: tarja carrega a manchete, `.srt` separado. **Avisar o usuário na entrega.** |
| STYLE −14 LUFS; canal −16 LUFS | −16 LUFS, padrão operacional do canal e do master compartilhado. |
| FPS: STYLE não fixa; validador exige 30 | 30 fps. |
| Grade 120 BPM com cortes em batida | 120 BPM mantido; batida 0.5 s = 15 quadros exatos a 30 fps. |
| Rótulos bilíngues chinês + inglês | Português + inglês menor, mesma estrutura. |
| Pesos Barlow 800 e Plex Mono 500 ausentes localmente | Barlow Condensed SemiBold com traço (*faux 800*) e IBM Plex Mono Regular, já presentes no Lemo; sem download. |
| Cor | Variação permitida (§12): acento **teal `#27D3C3`** no lugar do limão. Ouro, papel, tinta e laranja de alarme preservados. |

## 2. Três estruturas candidatas

**A — Boletim de resumo:** escalada → rundown → itens iguais → rundown marcado. Limpo, mas itens paralelos achatam a escalada e tratam a revelação como mais uma notícia.

**B — Contagem até a abertura:** relógio regressivo até a nave "fazer algo". Dá suspense, mas promete um ataque que o filme nega e deixa o silêncio sem função.

**C — Edição especial que não termina (escolhida):** um único assunto, com o tempo avançando no *eyebrow*: `T+00:04`, `DIA 1`, `DIA 9`, `DIA 11`. A rundown lista as **três hipóteses** e volta no fim, marcada: CONTATO ✓, INVASÃO ✗, OBSERVAÇÃO ✓. O ciclo aberto na cena 3 só fecha depois do aviso.

**Por quê:** a rundown vira pergunta dramática, a data no eyebrow vira escalada e a marcação final tem uma virada real. Abertura: *cold open* no maior plano, depois sting (§12).

**Logline:** uma nave do tamanho do Brasil para sobre o Atlântico, cala por onze dias e, quando fala, mostra à humanidade um gráfico que ela mesma já tinha desenhado.

**Arco:** espanto (1–3) → crise (4–6) → descoberta (7–9) → pergunta (10).

## 3. Referências de direção

- **Coberturas ao vivo de eclipse total e lançamentos em lente longa** (gramática genérica). Aprender: objeto astronômico em tele comprime o horizonte, e o céu pode ser o assunto sem nenhum efeito. Não tirar: imagens ou planos específicos.
- **Boletins de crise financeira em telejornal** (gramática genérica). Aprender: o número no painel e o silêncio antes do pior dado. Não tirar: marcas, trilhas, cenários.

Nada de naves de filmes conhecidos. Desenho próprio: **uma lança longa, afilada e escura, sem cúpula nem disco, com costelas transversais e uma única costura de luz pálida no ventre.**

## 4. Plano das cenas

Tempos-alvo; a timeline final vem da fala real, com cortes na grade de 0,5 s.

| # | Tempo | Função | Enquadramento e câmera | Peça do pacote | Som |
|---|---|---|---|---|---|
| 1 | 0–11 | Revelação | **1a** tele do céu sobre skyline: recuo revela que a nave ultrapassa o quadro. **1b** sting. **1c** spec card | Tag AO VIVO (alarme), sting vira selo, spec card (Brasil × objeto, uma escala) | Vento de madrugada, silêncio, tutti do sting |
| 2 | 11–20 | Viralização | **2a** grade de 4 feeds com push em direções distintas. **2b** painel split-flap. **2c** multidão em contraluz; régua de Luas | Feeds, split-flap, tarja entra | Tema cheio, clicks de flap, glockenspiel por feed |
| 3 | 20–29 | Hipóteses | **3a** two-box: bancada plana + silhueta do especialista. **3b** rundown, três fileiras viram na batida | Tarja PERFIL, rundown | Sala de estúdio, glockenspiel |
| 4 | 29–41 | Alerta | **4a** sala de comando plana em plongée, stamp. **4b** mapa em plano longo, push e pan: cartas saem de Nova York. **4c** documento em tela cheia, caixas SINAL ✓ / NAVE ✗ | Stamp, mapa com documentos, caixas no ritmo da voz | Timpani no corte, sonar na cidade, papel, cliques |
| 5 | 41–51 | Silêncio | **5a** plano único de 10 s: nave vista de órbita sobre o limbo da Terra, deriva lenta. Leituras e contador de dias | Split-flap de dias, cards de leitura | Música sai. Só drone e um tique. **Silêncio real** |
| 6 | 51–61 | Crise | **6a** painel e barras caindo (`SIMULAÇÃO`). **6b** prateleiras e templos, picto-silhuetas em split. **6c** cartão de pesquisa | Split-flap −7 %, stamp PREGÃO SUSPENSO, cartão | Batida de coração, cordas em tremolo |
| 7 | 61–72 | Sinal | **7a** antena sob a nave, contra-plongée, tilt. **7b** pulsos e numerais grandes na tinta | Tag SINAL (alarme), osciloscópio, numerais | Corte seco de música, sonar a cada pulso |
| 8 | 72–81 | Decodificação | **8a** grade de bits se organiza, zoom out. **8b** split-flap 00→12 %. **8c** células acendem e sugerem eixos | Grade, split-flap | Teletipo, pad subindo |
| 9 | 81–93 | Aviso | **9a** gráfico de ameaça: linha real 1959–2025, leitura; virada para FICÇÃO; **uma batida de silêncio**; cruza a linha; tremor e anel; **stamp AVISO**. Plano-assinatura | Threshold chart, stamp único da história | Silêncio → impacto mais pesado do filme → drone |
| 10 | 90–102 | Conclusão | **10a** rundown volta, marcada. **10b** tarja sai; nave distante; pergunta. Vinheta a partir de 99 | Rundown marcada, vinheta oficial | Subida maior, assinatura oficial |

**Técnicas características (≥3):** sting que vira selo (1); tarja com aba = categoria (2→9); rundown aberta e marcada (3, 10); spec card (1); split-flap (2, 5, 6, 8); mapa com "cidade envia cartas" (4); documento com caixas marcadas na voz (4); quebra de limiar (9).

**Movimentos de câmera (≥4):** recuo (1a), pushes opostos (2a), push e pan (4b), deriva lenta (5a), tilt ascendente (7a), zoom out (8a), tremor no impacto (9a).

**Variedade:** tele céu → spec card → grade 4 feeds → painel → multidão → two-box → lista → sala → mapa → citação → órbita → painel → split → antena → numerais → grade → gráfico → lista → céu.

## 5. Direção visual da nave

Placas procedurais em Python (numpy/PIL), em camadas (céu, nave, primeiro plano), para parallax real; **mesma grade duotone** `#0E1013→#ECE7D8` do STYLE, gradiente, vinheta 50–55 %, grão 7 % em seis ladrilhos. Gráficos e pacote nunca têm grão. Colossal por três recursos: **sai do quadro** (lente longa, `TELE 600 MM` no rótulo, coerente com 6,9° contra ~2,3° de campo); **atravessa a névoa** com perda atmosférica; e **não se move**, enquanto nuvens e pessoas se movem. Placas: skyline, mar, dunas, cordilheira, rua com multidão, órbita, antena.

Mapas: só costas (Natural Earth 1:110m, já usado no Lemo), recorte do Atlântico, **sem fronteiras e sem China em quadro** (DIRECTOR §13).

## 6. Cue map e som

120 BPM, tom menor (Ré menor), batida 0 no fim do sting. Abertura sem música; tema nas cenas 2–4; cena 5 sem música; cena 6 pulso e cordas; cena 7 corte e pulsos; cena 8 pad; cena 9 silêncio + impacto + drone; cena 10 elevação em maior e assinatura. Dois silêncios reais (5 e antes do impacto em 9). Duas transições sonoras: vento de 1a invade o sting (L-cut) e o sonar da cena 7 entra antes do corte (J-cut).

| Cena | Ambiência | Foley | Música |
|---|---|---|---|
| 1 | Vento | Whoosh, impacto do sting | Só sting |
| 2 | Murmúrio | Flap, glockenspiel | Tema cheio |
| 3 | Sala | Glockenspiel | Tema reduzido |
| 4 | Sala de comando | Timpani, sonar, papel | Tema tenso |
| 5 | Ar muito baixo | Tique | Drone |
| 6 | Pregão | Flap, stamp | Tremolo e pulso |
| 7 | Estática | Sonar | Quase nada |
| 8 | Dados | Teletipo | Pad |
| 9 | — | Impacto, stamp | Silêncio → drone |
| 10 | Ar | Ticks | Elevação |

## 7. Pergunta final e encerramento

**Pergunta:** "Se o aviso viesse do céu, você escutaria?" Em tela nos segundos anteriores a t0 = 99 s. Convite falado termina até 99,25 s.

## 8. Tipografia

Sem legenda gravada. Tarja PT 56 px + EN 30 px; mono mínimo de 22 px; nada funcional abaixo de 20 px. Margens 64 px; abaixo de y=900, nada além de x=960.

## 9. Ajustes após a fala real

O roteiro inicial somava ~128 s de fala; foi cortado a 83,6 s de fala para caber em 102 s sem acelerar a voz. Saíram o convite falado, o cartão de citação e a referência falada a Arecibo (mantida como chip em tela). Cenas e progressão de dez passos preservadas.
