# Roteiro editável — A Última Chama de Eldoria · Capítulo 7

Episódio: `eldoria-capitulo-07` · duração 115 s · 11 cenas · 29 falas com voz (10 do narrador, 19 de personagens) + 2 falas só de texto (Aurin)

> Tempos medidos nas tomadas reais (`timeline.json`).

## Como editar

- Altere **somente** as linhas que começam com `NOVO:`. A linha `ORIGINAL:` é referência e não deve ser mudada.
- `NOVO:` é o texto exibido na caixa de diálogo. Se a pronúncia precisar ser diferente do texto, preencha `PRONÚNCIA:`; deixe vazio para falar exatamente o texto.
- Não mude IDs, tempos ou a ordem. Os inícios são âncoras fixas (`tools/plano.py`); as cenas visuais não dependem do texto, então trocar uma fala exige só nova voz, timeline, render e revisões.
- **Duração máxima da fala**: cada fala precisa terminar antes da fala seguinte e do corte da cena (−0,2 s). Se ficar longa demais, a etapa `timeline` falha e eu aviso antes de seguir; nada é renderizado sem sua autorização.
- `l10` é a pergunta final: o mesmo texto aparece na vinheta de encerramento.
- **Aurin não tem voz** (existe só na memória): as duas falas dela são caixas de texto com blips, em `falas-texto.json`, e não entram na legenda `.srt`. A `PRONÚNCIA` delas fica vazia; se quiser que Aurin fale, me avise antes da voz para escolhermos uma.
- Ao terminar, salve o arquivo e me avise. Eu mostro as diferenças e só então peço autorização para gerar a voz, as legendas e o vídeo novo.

---

## Cena 01 — A MANHÃ FRIA  (00:00,000 → 00:09,000)

### l01 · Narrador

Legenda 00:00,200 → 00:04,350 · fala atual 3.84 s · máximo ≈ 4.00 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Na manhã seguinte, as forjas de Vau-do-Ferro continuavam frias.
NOVO: Na manhã seguinte, as forjas de Vau-do-Ferro continuavam frias.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Vau-do-Ferro, forjas -->

### iros1 · Iros

Legenda 00:04,400 → 00:07,050 · fala atual 2.32 s · máximo ≈ 2.50 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Ele não atacou. Só observou.
NOVO: Ele não atacou. Só observou.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: observou -->

### thessa1 · Thessa

Legenda 00:07,100 → 00:08,950 · fala atual 1.24 s · máximo ≈ 1.70 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Então ele vai voltar.
NOVO: Então ele vai voltar.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: voltar -->

## Cena 02 — A PERGUNTA SEM RESPOSTA  (00:09,000 → 00:17,000)

### kael1 · Kael

Legenda 00:09,400 → 00:12,320 · fala atual 2.32 s · máximo ≈ 3.60 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Ignira, de onde veio a Chama?
NOVO: Ignira, de onde veio a Chama?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Ignira, Chama -->

### kael2 · Kael

Legenda 00:13,200 → 00:15,890 · fala atual 2.09 s · máximo ≈ 3.60 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Por que você nunca fala do passado?
NOVO: Por que você nunca fala do passado?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: passado -->

## Cena 03 — O FRISO  (00:17,000 → 00:27,000)

### l02 · Narrador

Legenda 00:17,200 → 00:21,400 · fala atual 3.89 s · máximo ≈ 4.05 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Nas paredes do templo, Iros achou registros do Santuário de Aurin.
NOVO: Nas paredes do templo, Iros achou registros do Santuário de Aurin.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Iros, Santuário, Aurin -->

### iros2 · Iros

Legenda 00:21,450 → 00:25,050 · fala atual 3.28 s · máximo ≈ 3.45 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Aqui, o céu vermelho. Ali, a Chama.
NOVO: Aqui, o céu vermelho. Ali, a Chama.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: vermelho, Chama -->

### iros3 · Iros

Legenda 00:25,100 → 00:26,950 · fala atual 1.36 s · máximo ≈ 1.70 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Falta o meio da história.
NOVO: Falta o meio da história.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: história -->

## Cena 04 — A PASSAGEM  (00:27,000 → 00:36,000)

### nara1 · Nara

Legenda 00:27,600 → 00:30,740 · fala atual 2.54 s · máximo ≈ 6.20 s · voz `pt-BR-ThalitaMultilingualNeural`

ORIGINAL: Olhem! Vem um vento frio do altar.
NOVO: Olhem! Vem um vento frio do altar.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: vento, altar -->

### kael3 · Kael

Legenda 00:34,000 → 00:35,950 · fala atual 1.52 s · máximo ≈ 1.80 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Uma escada para baixo.
NOVO: Uma escada para baixo.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: escada -->

## Cena 05 — O SINAL  (00:36,000 → 00:45,000)

### l03 · Narrador

Legenda 00:36,400 → 00:40,150 · fala atual 3.31 s · máximo ≈ 3.60 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Lá embaixo, uma porta trazia o sinal dos guardiões.
NOVO: Lá embaixo, uma porta trazia o sinal dos guardiões.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: sinal, guardiões -->

### nara2 · Nara

Legenda 00:40,200 → 00:42,850 · fala atual 2.06 s · máximo ≈ 2.50 s · voz `pt-BR-ThalitaMultilingualNeural`

ORIGINAL: Você conhece esses símbolos, Thessa?
NOVO: Você conhece esses símbolos, Thessa?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: símbolos, Thessa -->

### thessa2 · Thessa

Legenda 00:42,900 → 00:44,950 · fala atual 1.66 s · máximo ≈ 1.90 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Alguns. Agora não.
NOVO: Alguns. Agora não.
PRONÚNCIA: 

## Cena 06 — O MONUMENTO  (00:45,000 → 00:54,000)

### iros4 · Iros

Legenda 00:45,600 → 00:48,040 · fala atual 1.84 s · máximo ≈ 2.40 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Uma estátua… de uma guerreira.
NOVO: Uma estátua… de uma guerreira.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: estátua, guerreira -->

### kael4 · Kael

Legenda 00:48,200 → 00:50,630 · fala atual 1.83 s · máximo ≈ 2.30 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Ignira está brilhando sozinha.
NOVO: Ignira está brilhando sozinha.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Ignira -->

### l04 · Narrador

Legenda 00:50,700 → 00:53,840 · fala atual 2.54 s · máximo ≈ 3.10 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Na base da estátua, um nome: Aurin.
NOVO: Na base da estátua, um nome: Aurin.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Aurin -->

## Cena 07 — MIL ANOS  (00:54,000 → 01:02,000)

### kael5 · Kael

Legenda 00:54,500 → 00:56,640 · fala atual 1.54 s · máximo ≈ 2.30 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: O que você quer me mostrar?
NOVO: O que você quer me mostrar?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: mostrar -->

### l05 · Narrador

Legenda 00:57,000 → 01:00,330 · fala atual 2.73 s · máximo ≈ 4.80 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: A luz dourada despertou uma memória de mil anos.
NOVO: A luz dourada despertou uma memória de mil anos.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: memória, mil -->

## Cena 08 — AURIN E O AVESSO  (01:02,000 → 01:14,000)

### l06 · Narrador

Legenda 01:02,500 → 01:06,280 · fala atual 3.18 s · máximo ≈ 7.90 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Mil anos atrás, o Avesso descia sobre Eldoria.
NOVO: Mil anos atrás, o Avesso descia sobre Eldoria.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Avesso, Eldoria -->

### aurin1 · Aurin (só texto, na memória)

Caixa 01:06,350 → 01:10,500 · sem voz · blips de texto

ORIGINAL: Os dois mundos vão se tocar.
NOVO: Os dois mundos vão se tocar.
PRONÚNCIA: 

### l07 · Narrador

Legenda 01:10,600 → 01:13,950 · fala atual 2.87 s · máximo ≈ 3.20 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Aurin viu que logo não haveria fronteira entre eles.
NOVO: Aurin viu que logo não haveria fronteira entre eles.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Aurin, fronteira -->

## Cena 09 — O SACRIFÍCIO  (01:14,000 → 01:27,000)

### aurin2 · Aurin (só texto, na memória)

Caixa 01:15,200 → 01:19,800 · sem voz · blips de texto

ORIGINAL: Então eu serei a fronteira.
NOVO: Então eu serei a fronteira.
PRONÚNCIA: 

### l08 · Narrador

Legenda 01:20,000 → 01:23,880 · fala atual 3.28 s · máximo ≈ 4.00 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Aurin se tornou a Chama, e a Chama separou os dois mundos.
NOVO: Aurin se tornou a Chama, e a Chama separou os dois mundos.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Aurin, Chama, mundos -->

### l09 · Narrador

Legenda 01:24,200 → 01:26,840 · fala atual 2.04 s · máximo ≈ 2.60 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Dela, restou apenas a espada.
NOVO: Dela, restou apenas a espada.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: espada -->

## Cena 10 — A CONFIRMAÇÃO  (01:27,000 → 01:38,000)

### kael6 · Kael

Legenda 01:27,600 → 01:31,170 · fala atual 2.97 s · máximo ≈ 4.50 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Ignira… aquilo aconteceu de verdade?
NOVO: Ignira… aquilo aconteceu de verdade?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Ignira, verdade -->

### ignira1 · Ignira

Legenda 01:32,300 → 01:35,450 · fala atual 2.84 s · máximo ≈ 3.00 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Aconteceu. Aurin se tornou a Chama.
NOVO: Aconteceu. Aurin se tornou a Chama.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Aurin, Chama -->

### kael7 · Kael

Legenda 01:35,500 → 01:37,950 · fala atual 1.98 s · máximo ≈ 2.30 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Então a Chama… é ela.
NOVO: Então a Chama… é ela.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Chama -->

## Cena 11 — ELA AINDA ESPERA  (01:38,000 → 01:55,000)

### iros5 · Iros

Legenda 01:38,400 → 01:40,820 · fala atual 1.82 s · máximo ≈ 2.60 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Ninguém nos contou o que a Chama era.
NOVO: Ninguém nos contou o que a Chama era.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Chama -->

### nara3 · Nara

Legenda 01:41,200 → 01:43,950 · fala atual 2.29 s · máximo ≈ 2.60 s · voz `pt-BR-ThalitaMultilingualNeural`

ORIGINAL: Então, reacender a Chama é o certo?
NOVO: Então, reacender a Chama é o certo?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: reacender, Chama -->

### ignira2 · Ignira

Legenda 01:44,000 → 01:45,900 · fala atual 1.07 s · máximo ≈ 3.00 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Ela ainda espera.
NOVO: Ela ainda espera.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: espera -->

### l10 · Narrador · pergunta final

Legenda 01:47,200 → 01:50,790 · fala atual 2.99 s · máximo ≈ 7.60 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: E você, reacenderia uma chama que um dia foi alguém?
NOVO: E você, reacenderia uma chama que um dia foi alguém?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: reacenderia, alguém -->

---

## Textos de interface (somente referência)

Fazem parte das cenas em `src/film.js`. Se quiser trocar algum, me diga antes: muda só a string no código, mas exige nova revisão visual e novo readcheck.

| Cena | Texto |
|---|---|
| 01 | O NOME DE AURIN · CAPÍTULO 7 (título) |
| 04 | PASSAGEM ANTIGA! |
| 06 | AURIN (gravado na base da estátua) |
