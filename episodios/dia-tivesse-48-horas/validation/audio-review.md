# Revisão sonora — dia-tivesse-48-horas

## Rodada 2 (2026-11-11, pedido do usuário: "vários ruídos no início")

- Causa identificada por medição: o chiado granular (ruído filtrado 2,5–9 kHz) nas ambiências das cenas 1, 2 e 4, o vento de banda larga dos 2,6 s em tempo real (−18,3 dB sob a primeira fala) e o whoosh de ruído no salto para ×600; também removidos a cigarra de ruído (cena 3) e o spray de tinta (cena 4).
- Energia acima de 2,5 kHz na ambiência, antes → depois: 2,6–8 s −39,8 → −54,4 dB; 8–16 s −37,6 → −58,8 dB; 29,5–41 s −39,0 → −64,5 dB (efeitos da cena 4: −36,6 → −51,2 dB). Ambiência sob a primeira fala: −18,3 → −28,6 dB.
- Após a mudança: −16,45 LUFS antes do master, TP −1,42 dBTP, LRA 3,1; ambiência −24 dB em média sob a voz (por fala: −19,7 a −35,4); efeitos −15,8 dB (máx. −11,4 dB num transiente da cena 3); música −20 dB; nenhum aviso do audio-check. Espectrograma novo inspecionado: as faixas verticais de ruído das cenas 1, 2 e 4 sumiram.
- Continua sem audição humana: a mudança foi guiada pela descrição do usuário e por medição.

## Rodada 1

**Alcance:** revisão feita pelo agente com medições e inspeção visual do espectrograma dos stems. **Não houve audição humana nem escuta em fone/celular** (o agente não tem saída de áudio). Nada abaixo é aprovação subjetiva do som; recomenda-se escuta no celular pelo usuário.

## Evidências

- `validation/audio-checks.json` (ferramenta compartilhada): 10 cenas contíguas, 111 s, cinco WAVs com a duração da timeline, amostras finitas, sem clipping (pico da mix 0,859), voz presente nas falas. **Sem avisos.** Loudness da mix antes do master: −16,36 LUFS integrado, true peak −1,32 dBTP, LRA 3,3 LU (o master compartilhado normaliza para −16 LUFS; LRA baixo evita o modo dinâmico problemático descrito na memória do canal).
- `validation/sound-metrics.json`: em janelas de fala, música −20,0 dB, efeitos −15,6 dB, ambiência −22,0 dB em relação à voz (referências do canal: −20, −12 a −18, −20 a −24).
- `validation/audio-inspecao.json` (por fala, mesmas janelas t0/speech_end): música entre −17,1 e −25,6 dB; efeitos entre −11,6 e −26,7 dB; ambiência entre −18,7 e −38 dB. Três falas com efeitos ~0,5 dB acima de −12 (S03B rack + caminhão, S06B/S07A sinos/rastros): transientes curtos, aceitos como impactos permitidos.
- `validation/espectrograma-stems.png`: inspecionado. Voz em todas as cenas; música crescendo nas cenas 1–5, rarefeita em 7–8, ausente na 9 (tempo real) e de volta na 10; efeitos com eventos visíveis (relés, tinta, rajadas, sinos, passagens de carro, tique-taque do relógio de pulso); ambiência com brisa grave e pássaros (cenas 1–2), vento seco, ondas, grilos, pássaros na aurora.

## Relação com as decisões de mixagem

- Ducking com ataque 150 ms, liberação 450 ms e retenção 0,5 s; níveis escalados nas janelas de fala.
- **Silêncio real** 79,4–80,3 s (pico 0,0): o tape-stop da música (varispeed 1 → 0,2) leva ao silêncio, e o tempo real chega com o tique do relógio de pulso e o tom de sala (DIRECTOR §6, STYLE §7).
- **Quase-silêncio** 107,8–108,3 s (pico 0,07): só o pad grave antes da assinatura.
- Depois da pergunta, só pad grave (passa-baixa 240 Hz), sem melodia na faixa da voz: energia de 300–3000 Hz na música pós-pergunta = −12,7 dB do total do stem na rodada 1 e −8,5 dB na rodada 2 (cauda dos últimos acordes; o pad continua passa-baixa).
- J-cut: ondas da orla entram 0,4 s antes do rack da cena 3; L-cut: o tique do relógio de pulso continua 0,6 s sobre a aurora.
- Vinheta: `music_envelope` e `add_outro_sounds(level_db=-11.5)` oficiais.
- Tabela de som do tratamento: todas as linhas estão na mix (conferidas no código e no espectrograma). Desvios: chiado granular e cigarra removidos a pedido do usuário (Rodada 2, acima).

## Limitações

- Timbres sintetizados (síntese modal própria); sem amostras reais porque as bibliotecas de instrumentos não estão instaladas e o Lemo é somente leitura.
- ASR final da voz e da mix pós-AAC será conferido na etapa `final-asr`; ASR não é audição.
- Pendente para o usuário: ouvir no celular, em especial o tape-stop (79 s), o tique do relógio sob a fala da cena 9 e o equilíbrio do pad sob a pergunta.
