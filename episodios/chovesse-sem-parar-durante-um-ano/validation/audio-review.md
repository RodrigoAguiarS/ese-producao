# Revisão de áudio

**Não houve audição.** O agente não ouve áudio. Esta revisão se baseia em medições, ASR por tomada e no exame de um espectrograma dos cinco stems. Nada aqui atesta como o som é percebido.

## Medições (`validation/audio-checks.json`, 0 avisos)

| Item | Resultado | Referência |
|---|---|---|
| Duração dos cinco WAVs | 64,000 s | timeline |
| Clipping | pico da mix 0,817 linear | abaixo do limite digital |
| Música vs. voz (janelas de fala) | −20,0 dB | −23 a −17 |
| Efeitos vs. voz | −15,0 dB | −18 a −12 |
| Ambiência vs. voz | −22,0 dB | −24 a −20 |
| Mix antes do master | −14,86 LUFS, TP −1,73 dBTP | master aplica −16 LUFS |

Os valores −20/−15/−22 são exatos porque `make_audio.py` escala cada stem para esse alvo nas janelas de fala.

## Espectrograma (exame visual da imagem gerada)

- Stem de narração: nove blocos de fala separados, nenhum truncado.
- Stem de música: entradas ritmadas na cena 1, padrão contínuo nas cenas 2–4, rarefação na 5, ausência no início da 6 e notas isoladas depois; marcha na 7; subida de notas na 8.
- Efeitos: impulsos dos pingos na abertura, ruído grave do deslizamento, eventos discretos depois.
- Ambiência contínua, com queda no apagão (cena 6).
- Início digitalmente silencioso até 0,5 s (−120 dBFS medido no primeiro segundo da mix antes do primeiro pingo).

## Decisões de mixagem ligadas às medições

- Banda aguda da chuva mantida baixa sob a voz para não prejudicar o ASR.
- Quase-silêncio de música e ambiência no apagão (a narração continua) e antes da pergunta final.
- Ducking com ataque de 150 ms e liberação de 420 ms.

## ASR por tomada

Nove tomadas aprovadas (similaridade ≥ 0,97). S8A exigiu expectativa alternativa: o reconhecedor grafa "Um ano" como "1 ano" (diagnóstico em `FACTS.md`). S4 foi transcrita com "Mais" no lugar de "Mas", S5 com "colheite sem" e S7 com "rumas terras": diferenças de pós-processamento de ditongos dentro do limite, que precisam de escuta humana para confirmação.

## Limitações pendentes

- Timbre da voz, equilíbrio percebido da trilha e naturalidade da síntese de chuva e foley não foram avaliados por ouvido.
- Recomenda-se ouvir o MP4 em celular antes da publicação.
