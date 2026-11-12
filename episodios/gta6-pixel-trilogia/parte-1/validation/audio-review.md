# Revisão sonora — Parte 1 (medição e inspeção; SEM audição humana)

**Escuta subjetiva não realizada.** O agente não ouviu o mix em nenhum dispositivo. O que segue é medição (`validation/audio-checks.json`, `validation/sound-metrics.json`), inspeção do espectrograma do mix (`stills/dbg/spec-mix.png`) e conferência dos eventos.

## Medidas

- Níveis relativos à voz nas janelas de fala (RMS): música −20,5 dB, efeitos −15,5 dB, ambiência −22,5 dB (referências do canal: ≈ −20 / −12 a −18 / −20 a −24).
- Mix antes do master: pico linear 0,715; loudnorm medido −14,7 LUFS integrado, true peak −2,7 dBTP; o master compartilhado leva a −16 LUFS (STYLE cita −14; divergência registrada).
- Stems com cinco WAVs de 64,000 s, amostras finitas, sem clipping; voz presente durante a fala.
- Silêncio real na cena 7 (44,15–44,85 s): voz, música, foley e ambiência zerados com fade de 30 ms e sem caudas de eco; o corte de imagem por mosaico cai dentro dele. O primeiro som depois é a voz ("Já existe...") junto da nota grave suspensa do ponto de salvar.
- Quase-silêncio na troca cena 1→2 (só zumbido de tubo, tique-taque e ar do quarto).
- J-cut: o tema entra em 16,0 s, antes do corte para o mapa (pico 16,44 s). L-cut: o zumbido de tubo do quarto vaza no píer (a partir de ~39,3 s) até a cena 7.
- Colapso: a música perde uma voz e fidelidade (bit-crush, taxa e passa-baixa) a cada degrau; termina em E7sus, suspensa; ducking suave sob a fala e envelope oficial sob a vinheta (−6 dB, assinatura ~8 dB abaixo da voz).
- Espectrograma: rajadas de fala com formantes visíveis, linhas harmônicas dos pulsos/triângulos nas partes musicais, faixa preta no silêncio, cauda da assinatura no fim.

## Relação com a mixagem

A música é discreta durante a fala para a legibilidade da voz sintética; o foley de interface (blips) é curto e dos efeitos mais próximos de −15 dB. Os bleeps de digitação da caixa de diálogo ficam bem abaixo (≈ −12 dB relativos aos demais efeitos).

## Limitações

- Não houve escuta humana: equilíbrio subjetivo, timbres do chiptune, aspereza dos pulsos e conforto do eco em fones/celular **não foram avaliados**. Recomenda-se ouvir em celular antes de publicar.
- A transcrição por tomada ouviu "sopra" como "só para"; sem audição, a pronúncia exata de "sopra" não foi confirmada (a legenda e a imagem — o assopro — eliminam a ambiguidade).
- Medições e ASR não equivalem a audição.
