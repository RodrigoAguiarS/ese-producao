# Revisão sonora — Parte 2 (medição e inspeção; SEM audição humana)

**Escuta subjetiva não realizada.** O agente não ouviu o mix em nenhum dispositivo. O que segue é medição (`validation/audio-checks.json`, `validation/sound-metrics.json`), inspeção do espectrograma do mix (`stills/dbg/spec-mix.png`, visto) e medições por fala feitas nos stems.

## Medidas

- Níveis relativos à voz nas janelas de fala (RMS global): música −20,5 dB, efeitos −15,5 dB, ambiência −22,5 dB. Por fala, depois do ajuste (ver abaixo): música de −17,6 a −27 dB (mais alta na perseguição e no E7sus final), efeitos de −12,5 dB (cenas 3 e 4, momentos de ação: manchetes em ciano, alertas, moto) a −21,7 dB, ambiência de −19,3 a −25,7 dB.
- Mix antes do master: pico linear ≈ 0,71; loudnorm medido −14,9 LUFS integrado, true peak −2,5 dBTP; o master compartilhado leva a −16 LUFS (STYLE cita −14; divergência registrada).
- Cinco WAVs de 64,000 s, amostras finitas, sem clipping, voz presente durante a fala; `audio-checks.json` sem avisos.
- **Silêncio real** (33,05–33,90 s, entre a cena 5 e a 6): voz, música, foley e ambiência em zero (fade de 30 ms, sem cauda de eco); o corte por mosaico (33,75 s) cai dentro dele. O primeiro som depois é o zumbido do quarto e a voz da cena 6; a primeira gota (35,55 s) vem depois. No espectrograma a faixa preta aparece em ~33 s.
- **Chuva** (ruído filtrado, começa na primeira gota, cobre a cena 6 e some em L-cut na cena 7).
- **Um som orgânico**: respiração de Beto (38,07 s), ruído filtrado sem bit-crush; os demais sons (gota, passos, alertas) são sintetizados e crushed.
- **Voz de Marina** (`pt-BR-FranciscaNeural`, rate −4 %): tratada como rádio (banda 350–3400 Hz, taxa reduzida, chiado e eco curto); texto em ciano na caixa. É a única voz diferente do narrador, justificada pelo roteiro.
- **Música**: tema A em lá dórico a 100 bpm; cena 1 suave sem percussão; cena 2 com kick; cena 3 sem melodia (a música recua sob o rádio); cena 4 com caixa, chimbal, melodia dobrando a oitava e alertas de ATENÇÃO; cena 5 só baixo longo e acordes esparsos; cena 6 sem música (zumbido grave sob a chuva); cena 7 melodia no pulso 12,5 % e acordes agudos; cena 8 **E7sus suspenso de novo**, mais denso (seis vozes, subida em 49,6 s) com batida grave lenta e eco longo; envelope oficial sob a vinheta.

## Relação com a mixagem (ajustes feitos depois da primeira medição)

Na primeira versão a chuva ficou −14,6 dB acima da voz na cena 6 e a voz de rádio de Marina saiu ~4 dB mais alta que a do narrador; reduzi a chuva e o zumbido do quarto, o ganho da voz filtrada, os glitches ciano, o rádio sintonizado e as vozes do acorde final. Efeitos de ação nas cenas 3–4 continuam perto de −12,5 dB (pontuação sonora deliberada).

## Limitações

- Não houve escuta humana: equilíbrio subjetivo, aspereza dos pulsos agudos, conforto do eco e da voz de rádio em fones/celular **não foram avaliados**. Recomenda-se ouvir em celular antes de publicar.
- A voz de Marina e o texto "prever" foram verificados só por ASR (similaridade ≥ 0,98); "prever" saiu como "previr" (homófono para o reconhecedor).
- Medições e ASR não equivalem a audição subjetiva.
