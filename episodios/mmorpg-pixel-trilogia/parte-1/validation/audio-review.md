# Revisão sonora — medições reais e limites

Conferi audio-checks.json, sound-metrics.json, takes-asr.json, timeline medida, score-events e eventos da página. Nenhuma audição humana foi realizada; nenhum dispositivo de escuta foi usado. Não afirmar qualidade subjetiva de voz, timbre, eco ou equilíbrio percebido.

## Evidências

Cinco WAVs, 48kHz estéreo PCM24, duração 67,75s; amostras finitas e sem clipping. Voice RMS nas janelas coincidentes t0/speech_end: −17,20dBFS. Música −20,00dB em relação à voz, efeitos −15,00dB, ambiência −22,00dB. Audio-check passou sem avisos. Pico da mix pré-master ~0,876 linear, sem amostras saturadas. Master será medido em −14LUFS conforme STYLE e decisão explícita.

Partitura original por pulso 12,5/25%, triângulo quantizado e LFSR; eco estéreo com taps filtrados. Ducking musical 7,5dB; silêncios de zero real em 35,50–35,95 e 51,75–52,20, incluindo as caudas de música/FX. Eventos de menu, passos, impactos, XP, nível, equipamento, tremor e porta sincronizados com a mesma timeline. Os quatro eventos originais da vinheta são importados, junto dos WAVs da assinatura oficial. Não há música/SFX de jogos comerciais.

ASR por tomada passou nas 13 falas. A frase ambígua de seleção foi regenerada como “Nilo será um guerreiro”; início de progressão ganhou nome explícito. O número 16 é exibido numericamente e falado por extenso. A exceção “E SE”/“IC” é do reconhecedor, diagnosticada em voice-diagnosis, sem alegar confirmação por escuta.

## Decisão limitada

Revisão de medidas e correspondência de eventos concluída para prosseguir ao render. ASR final pós-AAC, loudness/true peak do MP4 e escuta integral são verificações distintas. A escuta permanece uma limitação explícita; este registro não a transforma em aprovação automática.


## Revisão de formato v3

Conferi o novo audio-check: aprovado, sem avisos. A mudança é visual; os hashes da voz e mix PCM são idênticos aos da v2 (voz 45a91b267d5a7042407b5db4d2bdcc95e20290cb739f803593fbfe1086134ae0; mix 6a604b440a2ec317e414f82d39b700241bb42a50ee8a04c5cf29394759886fea). Duração, níveis, eventos e falas foram preservados. Não houve nova geração de voz por rede nem audição humana. Novo master/ASR devem acompanhar o MP4 vertical.
