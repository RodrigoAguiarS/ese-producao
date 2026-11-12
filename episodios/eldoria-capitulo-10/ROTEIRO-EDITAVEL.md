# Roteiro editável — A Última Chama de Eldoria · Capítulo 10

Episódio: `eldoria-capitulo-10` · duração 120 s · 12 cenas · 28 falas com voz (6 do narrador, 22 de personagens) 

> Tempos medidos nas tomadas reais (`timeline.json`).

## Como editar

- Altere **somente** as linhas que começam com `NOVO:`. A linha `ORIGINAL:` é referência e não deve ser mudada.
- `NOVO:` é o texto exibido na caixa de diálogo. Se a pronúncia precisar ser diferente do texto, preencha `PRONÚNCIA:`; deixe vazio para falar exatamente o texto.
- Não mude IDs, tempos ou a ordem. Os inícios são âncoras fixas (`tools/plano.py`); as cenas visuais não dependem do texto, então trocar uma fala exige só nova voz, timeline, render e revisões.
- **Duração máxima da fala**: cada fala precisa terminar antes da fala seguinte e do corte da cena (−0,2 s). Se ficar longa demais, a etapa `timeline` falha e eu aviso antes de seguir; nada é renderizado sem sua autorização.
- `l06` é a pergunta final: o mesmo texto aparece na vinheta de encerramento.
- `aurin1` e `aurin2` são falas **só de texto** (Aurin não tem voz, cânone do Cap. 7): aparecem na caixa com blips e não entram no `.srt`. Mantenha-as curtas (a caixa precisa ficar legível no tempo indicado).
- Ignira fala pouco e nunca mente: mantenha as falas dela curtas e verdadeiras, sem revelar o que ela não poderia saber.
- Personagens não dizem o nome "Arauto" (só o narrador e a interface do jogo, bíblia §5). Evite "brasa" nas falas de Kael (o ASR ouve "Brás").
- Ao terminar, salve o arquivo e me avise. Eu mostro as diferenças e só então peço autorização para gerar a voz, as legendas e o vídeo novo.

---

## Cena 01 — A ESCOLHA SUSPENSA  (00:00,000 → 00:08,000)

### l01 · Narrador

Legenda 00:00,300 → 00:04,190 · fala atual 3.29 s · máximo ≈ 5.50 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: No Santuário de Aurin, a escolha ainda esperava por Kael.
NOVO: No Santuário de Aurin, a escolha ainda esperava por Kael.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Santuário, Aurin, escolha, Kael -->

### kael1 · Kael

Legenda 00:06,000 → 00:07,900 · fala atual 1.10 s · máximo ≈ 1.80 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Nenhum dos dois.
NOVO: Nenhum dos dois.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Nenhum, dois -->

## Cena 02 — O DILEMA  (00:08,000 → 00:17,000)

### kael2 · Kael

Legenda 00:08,300 → 00:12,340 · fala atual 3.44 s · máximo ≈ 3.90 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Se eu reacender, Aurin fica presa para sempre.
NOVO: Se eu reacender, Aurin fica presa para sempre.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: reacender, presa, sempre -->

### kael3 · Kael

Legenda 00:12,400 → 00:15,770 · fala atual 2.77 s · máximo ≈ 4.40 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Salvar um mundo não pode ser condenar alguém.
NOVO: Salvar um mundo não pode ser condenar alguém.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Salvar, mundo, condenar, alguém -->

## Cena 03 — AS CONSEQUÊNCIAS  (00:17,000 → 00:29,000)

### iros1 · Iros

Legenda 00:17,300 → 00:20,810 · fala atual 2.91 s · máximo ≈ 3.50 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Sem a Chama, as fendas vão se abrir em todo lugar.
NOVO: Sem a Chama, as fendas vão se abrir em todo lugar.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Chama, fendas, lugar -->

### thessa1 · Thessa

Legenda 00:21,000 → 00:24,650 · fala atual 3.16 s · máximo ≈ 3.50 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Minha família errou. Esse erro não decide por nós.
NOVO: Minha família errou. Esse erro não decide por nós.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: família, errou, decide -->

### nara1 · Nara

Legenda 00:24,700 → 00:28,480 · fala atual 3.18 s · máximo ≈ 4.10 s · voz `pt-BR-ThalitaMultilingualNeural`

ORIGINAL: Tanta gente lutou por isso. Não decida por medo.
NOVO: Tanta gente lutou por isso. Não decida por medo.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: gente, lutou, medo -->

## Cena 04 — A PERGUNTA A IGNIRA  (00:29,000 → 00:35,000)

### kael4 · Kael

Legenda 00:29,300 → 00:32,330 · fala atual 2.43 s · máximo ≈ 3.05 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Ignira, existe outro caminho?
NOVO: Ignira, existe outro caminho?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Ignira, existe, caminho -->

### ignira1 · Ignira

Legenda 00:32,550 → 00:34,670 · fala atual 1.52 s · máximo ≈ 2.25 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Aurin estava sozinha.
NOVO: Aurin estava sozinha.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Aurin, sozinha -->

## Cena 05 — O QUE A JORNADA ENSINOU  (00:35,000 → 00:46,000)

### l02 · Narrador

Legenda 00:35,300 → 00:38,950 · fala atual 3.05 s · máximo ≈ 3.90 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Os quatro reuniram tudo o que tinham aprendido na jornada.
NOVO: Os quatro reuniram tudo o que tinham aprendido na jornada.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: quatro, reuniram, aprendido, jornada -->

### iros2 · Iros

Legenda 00:39,400 → 00:43,250 · fala atual 3.29 s · máximo ≈ 3.70 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Nos registros, os guardiões fizeram um círculo sobre o sinal.
NOVO: Nos registros, os guardiões fizeram um círculo sobre o sinal.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: registros, guardiões, círculo, sinal -->

### thessa2 · Thessa

Legenda 00:43,300 → 00:45,690 · fala atual 1.79 s · máximo ≈ 2.50 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: E o meu sol tem o centro vazio.
NOVO: E o meu sol tem o centro vazio.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: sol, centro, vazio -->

## Cena 06 — O ANEL  (00:46,000 → 00:55,000)

### iros3 · Iros

Legenda 00:46,300 → 00:50,550 · fala atual 3.79 s · máximo ≈ 4.10 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Um anel sem ninguém no centro! A fronteira pode ser um círculo.
NOVO: Um anel sem ninguém no centro! A fronteira pode ser um círculo.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: anel, ninguém, fronteira, círculo -->

### kael5 · Kael

Legenda 00:50,600 → 00:54,930 · fala atual 3.73 s · máximo ≈ 4.20 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Eles não tinham a luz da Chama. Nós temos Ignira.
NOVO: Eles não tinham a luz da Chama. Nós temos Ignira.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: luz, Chama, Ignira -->

## Cena 07 — A FRONTEIRA CEDE  (00:55,000 → 01:03,000)

### l03 · Narrador

Legenda 00:55,300 → 00:59,330 · fala atual 3.43 s · máximo ≈ 4.80 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: No momento decisivo, a fronteira entre os mundos começou a ceder.
NOVO: No momento decisivo, a fronteira entre os mundos começou a ceder.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: decisivo, fronteira, mundos, ceder -->

### thessa3 · Thessa

Legenda 01:00,300 → 01:02,200 · fala atual 0.71 s · máximo ≈ 2.50 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Ele voltou.
NOVO: Ele voltou.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: voltou -->

## Cena 08 — OS QUATRO JUNTOS  (01:03,000 → 01:19,000)

### nara2 · Nara

Legenda 01:03,300 → 01:05,350 · fala atual 1.45 s · máximo ≈ 2.10 s · voz `pt-BR-ThalitaMultilingualNeural`

ORIGINAL: Fendas em volta do anel!
NOVO: Fendas em volta do anel!
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Fendas, volta, anel -->

### thessa4 · Thessa

Legenda 01:05,600 → 01:08,010 · fala atual 1.81 s · máximo ≈ 2.80 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Ninguém atravessa este círculo!
NOVO: Ninguém atravessa este círculo!
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Ninguém, atravessa, círculo -->

### nara3 · Nara

Legenda 01:08,600 → 01:10,990 · fala atual 1.79 s · máximo ≈ 2.40 s · voz `pt-BR-ThalitaMultilingualNeural`

ORIGINAL: Seiva sobre as fendas!
NOVO: Seiva sobre as fendas!
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Seiva, fendas -->

### iros4 · Iros

Legenda 01:11,200 → 01:14,950 · fala atual 3.37 s · máximo ≈ 3.60 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: No próximo pulso, haverá estrelas. Agora!
NOVO: No próximo pulso, haverá estrelas. Agora!
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: próximo, pulso, estrelas, Agora -->

### kael6 · Kael

Legenda 01:15,000 → 01:18,120 · fala atual 2.52 s · máximo ≈ 3.80 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Segurem firme! Eu levo a luz!
NOVO: Segurem firme! Eu levo a luz!
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Segurem, firme, luz -->

## Cena 09 — A ÚLTIMA BRASA  (01:19,000 → 01:28,000)

### l04 · Narrador

Legenda 01:19,300 → 01:23,060 · fala atual 3.16 s · máximo ≈ 3.90 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Com Ignira, Kael levou a última brasa até o braseiro.
NOVO: Com Ignira, Kael levou a última brasa até o braseiro.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Ignira, última, brasa, braseiro -->

### ignira2 · Ignira

Legenda 01:23,400 → 01:25,400 · fala atual 1.40 s · máximo ≈ 2.00 s · voz `pt-BR-FranciscaNeural`

ORIGINAL: Estou pronta, Kael.
NOVO: Estou pronta, Kael.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: pronta, Kael -->

### kael7 · Kael

Legenda 01:25,600 → 01:27,950 · fala atual 1.80 s · máximo ≈ 2.20 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Obrigado, Ignira.
NOVO: Obrigado, Ignira.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: Obrigado, Ignira -->

## Cena 10 — AURIN  (01:28,000 → 01:40,000)

### aurin1 · Aurin (só texto, sem voz)

Caixa 01:32,800 → 01:36,750 · sem voz · blips de texto

ORIGINAL: Mil anos sozinha.
NOVO: Mil anos sozinha.
PRONÚNCIA: 

### kael8 · Kael

Legenda 01:36,900 → 01:39,950 · fala atual 2.55 s · máximo ≈ 2.90 s · voz `en-US-BrianMultilingualNeural`

ORIGINAL: Desta vez, ninguém fica sozinho.
NOVO: Desta vez, ninguém fica sozinho.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: vez, ninguém, sozinho -->

## Cena 11 — O REFLEXO SE PARTE  (01:40,000 → 01:48,000)

### iros5 · Iros

Legenda 01:40,300 → 01:44,150 · fala atual 3.25 s · máximo ≈ 7.50 s · voz `it-IT-GiuseppeMultilingualNeural`

ORIGINAL: Ele repete o gesto dela! É o reflexo de Aurin!
NOVO: Ele repete o gesto dela! É o reflexo de Aurin!
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: repete, gesto, reflexo, Aurin -->

### aurin2 · Aurin (só texto, sem voz)

Caixa 01:44,400 → 01:47,850 · sem voz · blips de texto

ORIGINAL: Obrigada, Kael.
NOVO: Obrigada, Kael.
PRONÚNCIA: 

## Cena 12 — O AMANHECER  (01:48,000 → 02:00,000)

### l05 · Narrador

Legenda 01:48,300 → 01:52,430 · fala atual 3.53 s · máximo ≈ 4.10 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: Ao amanhecer, o futuro já não dependia de uma só pessoa.
NOVO: Ao amanhecer, o futuro já não dependia de uma só pessoa.
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: amanhecer, futuro, dependia, pessoa -->

### l06 · Narrador · pergunta final

Legenda 01:52,600 → 01:56,100 · fala atual 2.90 s · máximo ≈ 7.20 s · voz `pt-BR-AntonioNeural (narrador do canal)`

ORIGINAL: E você, deixaria alguém salvar o mundo sozinho?
NOVO: E você, deixaria alguém salvar o mundo sozinho?
PRONÚNCIA: 

<!-- termos conferidos pelo ASR: deixaria, salvar, mundo, sozinho -->

---

## Textos de interface (somente referência)

Fazem parte das cenas em `src/film.js`. Se quiser trocar algum, me diga antes: muda só a string no código, mas exige nova revisão visual e novo readcheck.

| Cena | Texto |
|---|---|
| 01 | A ÚLTIMA CHAMA · CAPÍTULO 10 (título) · menu REACENDER · LIBERTAR |
| 05 | ITENS: REGISTRO RASGADO · ESCUDO DE THESSA · ÚLTIMA BRASA |
| 07 | ARAUTO RUBRO · HP ????? |
| 08 | REPELIDOS! · FENDAS COBERTAS! · SOMBRA PRESA! · CAMINHO ABERTO! |
| 11 | ARAUTO RUBRO → REFLEXO DE AURIN |
