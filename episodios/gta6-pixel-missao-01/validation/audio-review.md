# Revisão sonora — Missão 01: O Último Carregamento

**Alcance real da inspeção:** o agente **não ouviu** o áudio (sem escuta humana nem dispositivo de reprodução). A revisão é sobre medições, stems separados, `validation/audio-checks.json`, `validation/sound-metrics.json`, a partitura exportada (`audio/score-events.json`) e a transcrição automática por tomada. Medição e ASR não equivalem a audição; a escuta em celular continua **pendente e recomendada**.

## Medições inspecionadas

- Mix antes do master: −15,5 LUFS integrados, true peak −2,5 dBTP; o master compartilhado leva a −16 LUFS e ≤ −1 dBTP. Sem clipping nos stems; sem avisos do `audio-check`.
- Níveis relativos à voz nas janelas de fala (RMS global): música −20,5 dB, efeitos −15,5 dB, ambiência −22,5 dB (dentro das referências do canal). Por fala, voz entre −15,7 e −19,4 dBFS, música entre −35 e −44 dBFS.
- Vozes do telefone (cenas 1 e 8): outra voz TTS (pt-BR-ThalitaMultilingualNeural), banda 350–3400 Hz, taxa reduzida, chiado e eco curto; ficam ≈ 1–2 dB abaixo do narrador (−18,5 e −19,4 contra −15,7 a −18 dBFS), sem encobri-lo. Checadas só por ASR.
- **Arranjo por cena (medido):** música em −44 dB na cena 1 (só baixo), −41 a −43 na tensão do porto (cena 3, só baixo em semínimas), −35 a −37 dB na perseguição (cena 5, bumbo em quatro, caixa, chimbal em semicolcheias), −38 dB na entrega (cena 7), com o Am (A C E A) sustentado no meio dela.
- **Silêncio real:** 47,0–47,6 s (0,6 s), pico exatamente 0 em voz, música, foley, ambiência e mix, imediatamente antes de a fotografia subir; o primeiro som depois é o glitch ciano seguido do acorde suspenso E7sus (que não resolve até a vinheta).
- Foley com evento correspondente: toque de telefone, passos, motor com subida de marcha, buzinas, derrapagens (`swerve`/`screech`), lona, porta-malas, fanfarra de item, batidas (`crash`), vapor, freada, porta do carro, fanfarra de missão cumprida, estalo da maleta, respiração de Beto (único som orgânico, cena 7), glitch e cluster dissonante na mensagem.
- Ambiência: ondas e grilos (cenas 1–2), pátio e vento (3–4), trânsito (5), eco do beco e vapor (6), poste que zumbe e vento (7), zumbido da fotografia (8).

## Transcrição

Todas as tomadas passaram na checagem ASR (≥ 0,92, termos críticos presentes) depois de reformular frases em que o reconhecedor trocava "Becos" por "Decos" e "Mas" por "Mais"; "Troga a maleta" (telefone) e "perseguidores" ficaram sensíveis ao ASR, e por isso a cena 6 foi encurtada para "Beto escapa". O ASR final do MP4 será executado depois do master.

## Limitações

Sem escuta humana: equilíbrio subjetivo, timbre das vozes do telefone, aspereza do bit-crush no motor e inteligibilidade em alto-falante de celular não foram avaliados.
