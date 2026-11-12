# Evidências sonoras — revisão técnica limitada

Inspecionados audio-checks.json,sound-metrics.json,takes-asr.json,timeline,eventos,partitura e ledger do foley. Nenhum dispositivo de escuta ou audição humana foi usado. ASR/medições não atestam timbre,conforto ou ausência de artefatos TTS.

Cinco stems64s/48kHz/PCM24, finitos,sem clipping, zero avisos. Voz RMS−16,652dBFS nas janelas t0/speech_end; música−20dB,efeitos−15dB,ambiente−22dB relativos à mesma voz. Mix pré-master−15,16LUFS,TP−2,93dBTP; master final terá alvo−14 e medição independente noAAC. Pico linear da mix0,71224.

Partitura final nova: chamada interrompida, respostas separadas, uníssono dos três eventos e resolução emRé. Pulso,baixo4bit,wavetable,LFSR e eco180/290/370ms. Foley sintetizado em cada evento de estado: espada/retorno,flecha/comporta,guarda,raio,cura,selo,chave/save; água faz dois cortes sonoros. Ledger marca apenas branches realmente sintetizados. Vinheta usa os sons oficiais intactos, com envelope próprio.

Silêncios reais8–8,45s e36,5–36,95s cortam voz,música,efeitos e ambiência, incluindo caudas; checagem final lerá as amostras novamente.15/15 tomadas passaram inicialmente, sem expectativa ASR alternativa ou correção numérica. Ver voice-diagnosis. PósAAC ainda será transcrito e comparado.

Revisão permite gerar e conferir o master tecnicamente. Permanece pendente audição contínua do MP4 por pessoa antes de publicação, como nas partes anteriores; não converter esta revisão em aprovação subjetiva automática.
