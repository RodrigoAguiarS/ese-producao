# Revisão sonora — Missão 04: Traição na Cidade

**Alcance real da inspeção:** o agente **não ouviu** o áudio (sem escuta humana nem dispositivo de reprodução). A revisão é sobre medições, stems separados, `validation/audio-checks.json`, `validation/sound-metrics.json`, a partitura exportada (`audio/score-events.json`) e a transcrição automática por tomada. Medição e ASR não equivalem a audição; a escuta em celular continua **pendente e recomendada**.

## Medições inspecionadas

- Mix antes do master: −15,3 LUFS integrados, true peak −3,2 dBTP; o master compartilhado leva a −16 LUFS e ≤ −1 dBTP. Sem avisos do `audio-check`; sem clipping nos stems.
- Níveis relativos à voz nas janelas de fala: música −20,5 dB, efeitos −15,5 dB, ambiência −22,5 dB (dentro das referências do canal). Por fala, voz de −15 a −19 dBFS e música de −33 a −43 dBFS.
- **Vozes de Zeca** (Antonio com tom/velocidade alterados): ligação (cena 2) e mensagem (cena 8) com filtro de telefone (350–3400 Hz, taxa reduzida, chiado, eco curto); a fala da traição (cena 4) sem filtro, mais grave e lenta. Checadas só por ASR; podem soar parecidas com o narrador (mesmo motor de voz).
- **Arranjo por cena (medido):** música mais baixa na garagem (≈ −41 a −42 dBFS, só baixo), ≈ −34 dBFS na fuga e na perseguição (bumbo em quatro, caixa, chimbal em semicolcheias), e **cai ≈ 5 dB** quando Zeca revela a traição (de −40,3 a −45,7 dBFS no mesmo critério), com um acorde dissonante e um pedal grave no instante da revelação. A queda é menor do que o planejado (a cena 4 já era esparsa).
- **Silêncio real:** 48,99–49,59 s (0,6 s), pico exatamente 0 em voz (tomada gateada), música, foley, ambiência e mix, antes de a mensagem de Zeca chegar; o primeiro som depois é a vibração do dispositivo, o glitch ciano e o acorde suspenso (A sus), que não resolve até a vinheta.
- Foley com evento correspondente: bipe do dispositivo, giro da câmera, toque de telefone, motor, buzinas, portões (rangido e clacks), armas engatilhadas, tremor/baque, passos, salto, coleta ciano do dispositivo, tiros abafados, batida do portão, batidas, freadas, bipes do terminal, vibração; respiração de Beto ao escapar (único som orgânico).
- Ambiência: ondas e vento (Farol), trânsito (orla e perseguição), zumbido de lâmpadas com falha e pingos (garagem), zumbido ciano e vento (mirante).

## Transcrição

Todas as tomadas passaram na checagem ASR (≥ 0,92, termos críticos presentes) depois de reformular duas frases em que o reconhecedor trocava "Agentes cercam" por "A gente cerca" e "Sob um arranha-céu" por "Sobe um aranha-céu". O ASR final do MP4 é executado depois do master.

## Limitações

Sem escuta humana: equilíbrio subjetivo, timbre das vozes de Zeca, diferenciação entre Zeca e o narrador, aspereza do bit-crush e inteligibilidade em alto-falante de celular não foram avaliados.
