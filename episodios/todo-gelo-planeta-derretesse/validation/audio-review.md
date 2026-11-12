# Revisão sonora — todo-gelo-planeta-derretesse

## Alcance
**Nenhuma audição humana ocorreu.** O agente não ouve áudio. Não há dispositivo de escuta a declarar. Esta revisão se baseia só em medições e transcrição automática, e elas não equivalem a audição.

## Medições (`validation/audio-checks.json`)
- Duração dos cinco WAVs: 90,000 s, igual à timeline. Regra atual: 90–120 s. Oito cenas contíguas.
- Amostras finitas e sem clipping. Pico da mix antes do master: 0,812.
- Níveis em janelas coincidentes de fala, relativos à voz: música −20,3 dB; efeitos −17,0 dB; ambiência −22,2 dB. Dentro das referências, sem avisos.
- Mix antes do master: −16,57 LUFS, true peak −1,85 dBTP, LRA 4,20.
- Ajuste após o ASR da primeira mix: ela ouviu "corpos" onde a voz diz "portos" e perdeu "baixas" na cena 3. O mar contínuo, o sino e o guindaste foram reduzidos e os efeitos passaram de −15 para −17 dB.

## Transcrição por tomada (`validation/takes-asr.json`)
16 de 16 aprovadas (mínimo 0,92). Divergências em que o ASR ouviu outra coisa e que precisam de escuta: S1B "potético" (hipotético), S2A omissão de "é", S2B "geleira" (geleiras), S8A "vitorais" (litorais). Não foi feita alteração de texto para satisfazer o ASR.

## Decisões de mixagem
Música e ambiência têm ducking sob a fala; a música fica em silêncio antes de "A Flórida" e antes da pergunta. A partitura e o foley são sintetizados localmente em `tools/make_audio.py`.

## Pendência
Ouvir o resultado, de preferência em celular, antes de considerar o som aprovado. Pontos a conferir: as quatro palavras acima, o equilíbrio dos efeitos e a naturalidade da síntese musical, que nunca foi escutada.
