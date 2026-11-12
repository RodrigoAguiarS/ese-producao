# Revisão sonora — Parte 3: A Última Missão

**Alcance real da inspeção:** o agente **não ouviu** o áudio (não há escuta humana nem dispositivo de reprodução disponíveis). A revisão é feita sobre medições, stems separados, `validation/audio-checks.json`, `validation/sound-metrics.json`, a partitura exportada (`audio/score-events.json`) e a transcrição automática por tomada. Medição e ASR não equivalem a audição; a escuta em celular continua **pendente e recomendada**.

## Medições inspecionadas

- Loudness da mix antes do master: −15,0 LUFS integrados, true peak −2,5 dBTP (master compartilhado leva a −16 LUFS e ≤ −1 dBTP). Sem clipping em nenhum stem; pico da mix 0,74.
- Níveis relativos à voz nas janelas de fala (RMS global): música −20,5 dB, efeitos −15,5 dB, ambiência −22,5 dB, dentro das referências do canal. Por fala, a música fica entre −35 e −43 dBFS e a voz entre −16 e −18 dBFS (cena 3, a mais seca, é a mais baixa em música, −42,7).
- Voz de rádio de Marina (cena 4): outra voz TTS (pt-BR-FranciscaNeural), banda 350–3400 Hz, taxa reduzida, chiado e eco curto; fica ≈ 1,5 dB acima do narrador (−16,0 contra −17,5 dBFS), sem encobri-lo. Checada só por ASR.
- **Silêncio real:** 36,4–37,2 s (0,8 s), pico exatamente 0 em voz, música, foley, ambiência e mix; o primeiro som depois é o bit-drop do primeiro degrau do colapso.
- **Colapso:** quatro bit-drops (37,2 / 37,5 / 37,8 / 38,1 s) e a música perde uma camada por degrau (sobram baixo + 2 pulsos → baixo + 1 pulso → baixo → nada); a inundação (38,4 s) traz a banda inteira em lá menor, sem eco no corpo da banda.
- **Resolução:** a dominante E7sus das cenas 5–6 (baixo + três pulsos + vozes agudas) é interrompida pelo silêncio; o tema A completo volta na inundação e, no fim, E7 (57,6 s) → Am sustentado (60,0 s) até a vinheta, conforme `score-events.json`.
- Um som orgânico: o assopro de Beto no cartucho (51,8 s, ruído filtrado sem crush). Quase-silêncio na cena 3: música desligada quando o relógio para (tique que não avança), vento cortado.
- Cada linha da tabela de som do TREATMENT tem evento ou camada correspondente (ondas/corda, barco, vento/porta, hiss e rádio, ponto de salvar, silêncio/colapso/inundação, gaivotas, passarinho/relógio).

## Transcrição

Todas as tomadas passaram na checagem ASR (≥ 0,92, termos críticos presentes) depois de reformular três frases onde o reconhecedor entendia "a Beto" como "aberto" e "hesita" como "exita" (reformuladas, sem alterar o sentido). "Beto assopra" é transcrito como "a só para" mas passa pelo limiar; a pronúncia exata do TTS não foi ouvida.

## Limitações

Sem escuta humana: equilíbrio subjetivo, timbre da voz de rádio, aspereza do bit-crush no colapso e inteligibilidade em alto-falante de celular não foram avaliados. O ASR final do MP4 será executado depois do master.
