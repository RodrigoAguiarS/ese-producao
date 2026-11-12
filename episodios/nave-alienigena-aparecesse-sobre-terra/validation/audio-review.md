# Revisão sonora — medições e limites

**Não houve audição.** O agente não ouve áudio, e nenhuma pessoa escutou esta mix antes do registro desta revisão. O que segue vem de medições em `validation/audio-checks.json`, `validation/sound-metrics.json` e em análise por fala feita com os stems atuais. Medição não substitui audição: recomenda-se ouvir em celular antes de publicar.

## Medido
- Voz em −19 dBFS RMS nas janelas de fala; nenhum aviso de `audio-check`; sem clipping (pico da mix 0,83).
- Em janelas de fala, relativo à voz: música −18,4 dB (referência −23 a −17), efeitos e ambiência dentro das referências, sem avisos.
- Razão voz/resto por fala, pior caso: S09C 8,3 dB (o impacto do clímax cai sobre "cruza uma linha"), S02A 9,1 dB, S08B 10,2 dB. Demais acima de 10 dB.
- Silêncio antes do limiar: pico da música 0,0 na batida anterior ao impacto; pico 0,34 depois.
- Cena 5 (silêncio): RMS de música 0,0036, contra 0,0145 na cena 2.
- Loudness estimado antes do master: −16,4 LUFS; true peak −1,6 dBTP.

## Decisões motivadas pelas medições
- Pulsos sobre os números primos reduzidos: a razão voz/resto da fala S07B era 3,5 dB e passou a 12,1 dB.
- Impacto do clímax reduzido e com grave filtrado: S09C era 3,9 dB e passou a 8,3 dB. Ainda é o ponto de maior risco de mascaramento.
- Cena 5 teve o drone reduzido para ser silêncio de fato.

## Pendências de ouvido
- Se "cruza uma linha" fica claro sob o impacto.
- Se o timbre sintético da trilha soa como pacote de telejornal ou artificial.
- Balanço geral em alto-falante de celular.
