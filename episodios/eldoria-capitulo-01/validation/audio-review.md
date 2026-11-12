# Revisão sonora — Capítulo 1 (antes do render)

**Não houve audição.** Esta sessão não tem saída de áudio audível para o agente; nenhum trecho foi ouvido por pessoa ou por mim. O que segue é inspeção de medições, espectrogramas e ASR. A escuta em celular continua pendente e está listada nas limitações da entrega.

## Evidências inspecionadas

- `validation/audio-checks.json` (ferramenta compartilhada): 100,000 s, 10 cenas contíguas, cinco stems finitos e sem clipping, voz e mix presentes nas falas; **0 avisos**. Loudness da mix antes do master: −16,96 LUFS integrado, TP −1,00 dBTP, **LRA 14,6** → o master compartilhado (loudnorm LRA 7) entrará em modo dinâmico; ver risco abaixo.
- Medição própria nas janelas de fala (t0–speech_end, as mesmas da ferramenta): música −20,0 dB, efeitos −17,0 dB, ambiência −23,0 dB em relação à voz (voz a −19 dBFS RMS nas falas). Por cena, depois da correção: ambiência da cena 4 −37,6 dBFS (vento), cena 10 −43,2 dBFS (antes −34,3: o zumbido de brasa ficava só ~12 dB abaixo da voz e foi reduzido).
- `validation/espectrograma-stems.png` (gerado e visto nesta sessão; linhas azuis = cortes, brancas = 56,6 / 80,0 / 97,0 s): martelo nos tempos da cena 2, grilos saindo um a um na cena 3, ostinato e sino na 4, batalha na 5, **música zerada de 56,6 a 59,6 s** com a respiração e os golpes nos efeitos, **todos os stems zerados de 80,0 a 80,6 s**, banda completa depois, e depois da pergunta só o pad grave (abaixo de ~260 Hz) e a assinatura oficial.
- Silêncios medidos: 80,0–80,6 s mix e todos os stems < −200 dBFS (zero digital); música 56,6–59,6 s zero digital.
- ASR por tomada (`validation/takes-asr.json`): 15 tomadas, similaridade ≥ 0,97 todas; "Ignira" reconhecido; a fala científica foi reescrita porque o ASR ouvira "sol vermelho" em vez de "só o vermelho" (ambiguidade real de pronúncia).

## Tabela de som do tratamento × mix

| Cena | Previsto | Na mix |
|---|---|---|
| 1 | vento, estalos, sopro que apaga, queda de bit; motivo solo | sim (motivo para na Chama apagada; 2 quedas de bit) |
| 2 | rio, martelo no tempo, fole; tema da vila | sim |
| 3 | grilos que param, zumbido; camadas saindo | sim (melodia sai em 25, harmonia 26,5, baixo 28) |
| 4 | vento quente, rasgos, pânico, sino (J-cut desde 31,4 s); ostinato | sim (vento acrescentado nesta revisão) |
| 5 | blips, golpe, erro, recomposição; batalha | sim |
| 6 | cursor, respiração (som orgânico, sem bitcrush), golpes, tique de HP; música cortada | sim |
| 7 | passos mancos com eco, coração, vento; baixo | sim |
| 8 | rangido da porta, gotas, brasa, jingle; motivo parcial | sim |
| 9 | silêncio, coração, brilho, dissolução; banda completa em mi dórico | sim |
| 10 | zumbido de brasa; motivo na dominante, pad | sim; voz de Ignira com eco (taps 180/310/460 ms) |

Duas transições por som: sino da cena 4 entra em 31,4 s (J-cut sobre o fim da cena 3); o coração da cena 7 segue até o corte para a 8.

## Decisões de mixagem ligadas aos avisos

- Ducking da música ~8 dB sob a voz (ataque 150 ms, liberação 400 ms), ambiência ~4 dB; envelope oficial da vinheta na música e na ambiência; assinatura oficial a −11,5 dB da voz (precedente do canal para não passar a fala depois do master).
- **Risco conhecido (LRA 14,6):** o master em modo dinâmico pode levantar os trechos quietos (cena 1 depois do apagar, cena 8). Mantive a dinâmica de propósito (silêncios dramáticos) e o fim sem nada melódico na faixa da voz depois da pergunta, como manda a memória do canal. O ASR final e os checks oficiais de loudness/assinatura vão confirmar; se reprovarem, a correção será na mix do episódio.

## Limitações

- Sem audição: timbre, equilíbrio subjetivo dos blips, cansaço do chiptune e clareza em alto-falante de celular não foram avaliados.

## Renovação 2026-11-10 — profecia, nova fala de Ignira, 102 s

**Continua sem audição** (nenhuma pessoa nem eu ouvimos a mix). Inspeção por medições:

- `audio-checks.json` novo: 102,000 s, 10 cenas, cinco stems finitos sem clipping, **0 avisos**; música −20,0 dB, efeitos −17,0 dB, ambiência −23,0 dB relativos à voz; mix antes do master −17,46 LUFS, TP −1,00, LRA 15,1 (master dinâmico prevê −16,05 LUFS, TP −1,30).
- RMS medido nos trechos alterados (dBFS, narração / música / mix): l04 −18,9 / −38,6 / −18,8; profecia l05 −20,3 / −38,2 / −20,0 (efeitos −34,3: quedas de bit da paleta); l06 −19,7 / −44,2; Ignira s00 −16,2 / −39,8 e s01 −16,6 / −37,1 (eco presente: cauda de voz −33,1 dBFS em 92,05–92,9 s, sem invadir s01); pergunta −20,0 / −40,0; depois da pergunta (97,6–99 s) só pad grave −33,9 e voz −79,5.
- Silêncios do tratamento mantidos: 80,0–80,6 s zero digital em todos os stems; música zero em 56,6–59,6 s.
- ASR por tomada (`takes-asr.json`): voice-check aprovado com as quatro tomadas novas (l04, l05, l06, s00).
- Ignira fica ~3,5 dB acima do narrador nas falas, como na versão anterior (voz mais grave com eco); ouvir no celular antes de publicar continua recomendado.

### Renovação 2 (04:07) — l05 em 24,5 s, s01 em 92,75 s, eco de Ignira cortado 0,25 s antes da fala seguinte

Sem audição. `audio-checks.json` novo: 0 avisos, mix antes do master −17,42 LUFS, LRA 15,2. Na voz (janelas de 10 ms), o nível nos 0,3 s antes de cada fala fica entre −72 e −48 dBFS em todas as 16 falas (antes a l05 tinha a l04 dentro dessa janela e a pergunta tinha o eco de Ignira); início audível no instante da legenda (±0,02 s). Silêncios: 80,0–80,6 s zero digital; música zero em 56,6–59,6 s; depois da pergunta só pad grave (−34 dBFS) e voz −79,5 dBFS.

## Renovação 3 (2026-11-10, 09:52) — falas l07, l11, l12 e s00 reescritas pelo usuário (v2)

**Continua sem audição** (nenhuma pessoa nem eu ouvimos a mix). Inspeção por medições feitas nesta sessão sobre `audio/narracao.wav`, `musica.wav`, `efeitos.wav` e `mix.wav` novos:

- `audio-checks.json` novo: 102,000 s, 10 cenas contíguas, cinco stems finitos sem clipping, **0 avisos**; mix antes do master −17,00 LUFS, TP −2,32 dBTP, LRA 15,1 (master dinâmico prevê −16,11 LUFS, TP −1,30). Música −20 dB, efeitos −17 dB, ambiência −23 dB relativos à voz.
- ASR por tomada: as 4 tomadas novas com similaridade 1,00 e termos críticos aprovados (l07 "Espectros", s00 "herói"); as 12 tomadas restantes vieram do cache, iguais às aprovadas.
- Tempos: l07 termina 39,95 s (corte 42); l11 76,42 s (corte 80); l12 83,68 s, 1,3 s antes da l13; s00 92,06 s. Nenhuma fala atravessa a seguinte.
- RMS nas janelas de fala (dBFS, voz / música / mix): l07 −19,2 / −44,8 / −19,1; l11 −19,5 / −47,8 / −19,5; l12 −18,1 / −38,0 / −18,0; s00 −15,8 / −39,3 / −15,8 (Ignira ~3,5 dB acima do narrador, como antes).
- Nível da voz nos 0,3 s antes de cada fala: −72 a −54 dBFS nas 16 falas; cauda de eco da s00 cai a −71 dBFS em 92,5–92,75 s, sem invadir a s01; entre l12 e l13 a voz fica em −66,5 dBFS.
- Silêncios do tratamento mantidos: 80,0–80,6 s zero digital na mix; música zero em 56,6–59,6 s; depois da pergunta voz −79 dBFS e só o pad na mix (−32,6 dBFS).
- Limitação: timbre e naturalidade das tomadas novas não foram ouvidos; recomendação de escuta no celular antes de publicar permanece.
