# Revisão de áudio

## Inspeção efetivamente realizada

A inspeção nesta etapa foi **instrumental e textual**, não audição subjetiva em tempo real. Foram examinados `audio-checks.json`, `sound-metrics.json`, as oito transcrições ASR por tomada e os eventos da partitura/foley. Não se registra aqui audição que não ocorreu.

## Resultados verificáveis

- Os cinco WAVs têm 64,000 s, 48 kHz, amostras finitas e nenhum clipping digital detectado.
- Pico do mix procedural: 0,878 linear; voz: 0,716; música: 0,059; efeitos: 0,243; ambiente: 0,021.
- Durante fala, música mede aproximadamente −20 dB, efeitos −15 dB e ambiente −22 dB relativos à voz. Ducking é aplicado nos intervalos reais `t0..speech_end`.
- Todos os oito takes foram aprovados pelo ASR após expectativas alternativas estritamente documentadas para a representação numérica de “20”, “30” e “50”; as palavras e a semântica faladas não foram alteradas.
- A timeline mantém silêncio/não sobreposição da narração com a vinheta: a fala final termina em 60,326 s e a vinheta começa em 61,000 s.
- Foram encontrados eventos sonoros para salto térmico, compressores/carga, relés/apagão, umidade, risco localizado, camada oceânica, pressão global, transições e eventos oficiais da marca.
- Não há samples externos: score, ambiência e foley são síntese procedural; assinatura final vem do componente oficial.

## Julgamento limitado ao que foi medido

A hierarquia mensurável favorece a voz e evita clipping. A densidade cresce nas cenas elétrica e sistêmica, reduz no oceano e cai antes da pergunta, conforme o tratamento. Como não houve audição subjetiva integral, não se afirma ausência de artefatos perceptuais finos, gosto musical ideal ou naturalidade perfeita do TTS. Esses limites permanecem registrados para a validação final; nenhum erro mensurável bloqueante foi encontrado.
