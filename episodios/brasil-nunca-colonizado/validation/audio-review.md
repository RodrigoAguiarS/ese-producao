# Revisão sonora — brasil-nunca-colonizado

## Alcance

**Não houve audição.** Este agente não ouve áudio e nenhuma pessoa escutou esta mix até este registro. O que segue vem de medições (`validation/audio-checks.json`), de envelopes de energia por stem e de ASR por tomada. **Recomenda-se ouvir em celular antes da publicação.**

## Medições

- Mix pré-master: −16,85 LUFS integrados, true peak −1,55 dBTP, LRA 6,3 (`audio-checks.json`). Master compartilhado leva a −16 LUFS.
- Sem clipping em nenhum stem; durações iguais à timeline.
- Música e ambiência na referência em janelas de fala: música ≈ −20 dB, ambiência ≈ −22,5 dB em relação à voz.

## Avisos e decisões

- **Efeitos: −31,6 dB em relação à voz (referência −18 a −12).** Decisão: o estilo não tem efeitos; os únicos são os glockenspiel dos travamentos de números e a assinatura da vinheta, esparsos nas janelas de fala. Elevar para a referência faria o glockenspiel competir com a narração.
- Ducking: −9 dB sob a fala, ataque 150 ms, liberação 450 ms. A música sobe nos intervalos, como pede o estilo.

## Marcos observados no envelope

Freio em 51 s (só o acorde sustentado, sem arpejos), reentrada em 60 s, clímax até 78 s, parada seca em 78 s com reverberação, coda reduzida após a correção (estava forte demais e enfraquecia a parada).

## ASR

24 tomadas iniciais, 23 no roteiro final. Primeira checagem: quatro divergências. S02A, S06C e S09B eram de formato de número; ganharam expectativa com algarismos (`asr` em `lines.json`). S01A recebeu o mesmo campo preventivamente, sem ter falhado. S08A foi transcrita como "2022" com o prompt inicial do episódio, e como "2026" sem prompt e em recorte isolado; o prompt foi ajustado retirando termos que enviesavam. ASR não equivale a audição.

## Limitações

Partitura sintética sem as amostras CC0 previstas no STYLE (bibliotecas não instaladas, nada baixado). Qualidade timbrística não verificada de ouvido.
