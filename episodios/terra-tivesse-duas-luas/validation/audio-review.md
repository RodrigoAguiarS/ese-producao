# Revisão sonora — medições e evidências (sem audição humana)

**Não houve audição.** Esta sessão não tem saída de áudio; nada aqui é avaliação de escuta. As conclusões vêm de medições (`validation/audio-checks.json`, `validation/sound-metrics.json`), do espectrograma dos cinco stems (`validation/espectrograma-stems.png`, inspecionado) e do ASR por tomada (`validation/takes-asr.json`). Recomendo ouvir no celular antes de publicar.

## Medições (mix antes do master)
- 100,0 s, 10 cenas contíguas, 5 WAVs com amostras finitas, sem clipping (pico 0,765 antes do ajuste).
- Loudness da mix: −16,47 LUFS integrados, TP −2,31 dBTP, LRA 2,5 (análise loudnorm do audio-check). LRA baixo: o master com LRA=7 não deve subir trechos quietos (lição registrada no canal).
- Níveis relativos à voz nas janelas de fala (RMS nos mesmos intervalos): música −20,0 dB; efeitos −17,7 dB; ambiência −22,0 dB (mix refeita após o ajuste da timeline e dos eventos de power-down). Dentro das referências (efeitos −12 a −18; ambiência −20 a −24). 0 avisos. Uma rodada anterior deu efeitos a −19,9 dB (aviso); subi efeitos e travas e o aviso sumiu.
- Silêncio digital verdadeiro: pico exatamente 0,0 em 34,0–34,5 s (totalidade) e 71,0–71,5 s (antes da ressonância), em todos os stems.

## Relação com a mix (STYLE §7 / DIRECTOR §6)
- Música em grade de 120 BPM: arpejo serra/quadrado com delay pingue-pongue e corte de 1–4 kHz; baixo em colcheias a partir da S2; meio-tempo nas cenas 3 e 5 (visível no espectrograma como notas mais espaçadas); tom sustentado após a totalidade; desaceleração de semicolcheias para colcheias e semínimas antes da ressonância; drop (glide 808 + acorde de 7 serras) em 71,5 s; Fá menor e notas longas na S9; pad grave < 260 Hz nos 9 s finais, sem melodia na faixa da voz depois da pergunta.
- Ducking de música e efeitos com retenção de 0,5 s (sem bombear entre palavras); as travas escapam como transientes curtos.
- Foley ligado à imagem pelos eventos da página: trava (thump + clack + bipe de dois tons), tiques de rolagem por quadro, varredura do scan, servo no explode, chiado nas marés altas, pings nas conjunções, impacto na colisão, power-down grave. Ambiência: zumbido do projetor 40/80/120 Hz + sala; mar filtrado nas cenas 3 e 7; grilos sintéticos baixos na noite.
- Assinatura oficial da vinheta com `add_outro_sounds(..., level_db=-11.5)` e `music_envelope` oficial.

## Voz
- 21 tomadas pt-BR-AntonioNeural, rate +0%, pitch −2 Hz. ASR por tomada ≥ 0,92 após diagnóstico: as quatro divergências iniciais eram só dígitos ("10" por "dez", "13", "3", "3 para 1"); registradas como `asr` em `lines.json`, sem mudar o texto.

## Limitações
- Sem escuta: timbre, cansaço do arpejo e balanço percebido não foram avaliados de ouvido.
- O ASR do arquivo final é conferido na etapa `final-asr`.
