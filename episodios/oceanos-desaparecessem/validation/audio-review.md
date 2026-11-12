# Revisão sonora — E se todos os oceanos da Terra sumissem?

**O que foi e o que não foi feito.** Inspeção por **medidas e leitura dos arquivos**: `validation/audio-checks.json`, `validation/sound-metrics.json`, a análise espectral da mix (bandas de Welch) e um espectrograma (`validation/spectrogram-mix.png`). **Não houve audição humana nem em dispositivo físico**; este agente não escuta áudio. Nada abaixo deve ser lido como aprovação subjetiva de timbre, equilíbrio percebido ou conforto de escuta. A transcrição automática (ASR) valida a fala, não o som.

## Medidas (antes do master)

| Item | Medida | Referência do canal |
|---|---|---|
| Voz, RMS nas janelas de fala | −17,4 dBFS, pico de amostra 0,65 | sem clipping |
| Música relativa à voz na fala (RMS nas mesmas janelas t0/speech_end) | −20,5 dB | ≈ −20 dB |
| Efeitos relativos à voz | −15,5 dB | −12 a −18 dB |
| Ambiência relativa à voz | −21,0 dB | −20 a −24 dB |
| Pico da mix | 0,757 linear (−2,4 dBFS); música 0,133; efeitos 0,448; ambiência 0,069 | ≤ 0,86 |
| Loudness da mix antes do master | −14,8 LUFS integrado, true peak −2,4 dBTP | master compartilhado leva a −16 LUFS (−16,1 medido na análise de uma passagem) |
| Balanço espectral da mix (Welch) | 20–60 Hz −23,6 dB; 60–250 Hz −6,9 dB; 250 Hz–2 kHz −1,3 dB; 2–8 kHz −13,5 dB; > 8 kHz −19,8 dB (relativos à potência total) | sub-grave enxuto |
| Quase-silêncio 1 (21,95–22,90 s) | voz, música e efeitos exatamente zero; só ruído de sala, mix −37,2 dBFS (≈ 20 dB abaixo da fala) | ≥ 2 quase-silêncios |
| Quase-silêncio 2 (44,12–45,96 s) | idem, mix −37,8 dBFS | |
| Ducking | música −3 dB sobre a fala, ataque 0,16 s, liberação 0,4 s; música e ambiência com ducking −6 dB e fade pelo componente oficial sob a vinheta | 120–200 ms / 350–500 ms |

Os níveis relativos foram **calibrados por script** para ficar nas referências (música −20,5, efeitos −15,5), de modo que não indicam uma decisão ouvida; refletem a regra do canal.

## Relação entre as medidas e as decisões de mixagem

- Os efeitos pontuais (separação das camadas, pouso) passam brevemente de −15,5 dB, como o guia permite para impactos; a fala não é encoberta nas janelas de fala pelo RMS medido, mas **não foi verificada a inteligibilidade por escuta**.
- O baque do pouso (46,06 s) é o primeiro som depois do 2º quase-silêncio e seu pico entra entre os maiores do foley antes da vinheta (checado em `validate_extra`). O whoosh da subida entra no fim do 1º quase-silêncio e atravessa o corte para a cena 4 (J-cut). Não há L-cut: os dois quase-silêncios são recortados com fade curto (60 ms), sem cauda sobre o silêncio; o tratamento previa um L-cut após a cena 3, e essa parte não foi cumprida.
- Tabela de design de som do tratamento: cada linha foi sintetizada e está nos stems: tique de rótulo (12), chiado de caneta (2: anel e cota), whoosh de separação, mergulho, subida e saída da água, onda de notas descendentes ao apagar as luzes (8), sinos de vidro que rareiam com as nuvens, kick/baixo redondos na cena do calor, cliques de rota que param, baque do pouso com três cliques mecânicos, marimba e pad de vidro no final, vinheta oficial.

## Pontos que dependem de escuta e continuam pendentes

1. Se a marimba, o vibrafone e o vidro sintetizados soam como instrumentos agradáveis (a síntese é aditiva simples).
2. Se o chiado de caneta e os cliques de plástico estão discretos o bastante em celular.
3. Se o baque do pouso é audível em alto-falante pequeno (energia de graves contida de propósito).
4. Se a vinheta e o convite ficam bem equilibrados com a trilha.

Recomenda-se escutar em celular antes de publicar. Nenhuma audição foi registrada aqui.
