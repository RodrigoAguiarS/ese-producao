# Revisão sonora — asteroide-desviar-a-tempo (antes do render)

**Alcance real desta revisão:** medições, espectrograma e ASR por tomada. **Não houve audição** (o agente não ouve áudio; nenhum dispositivo, fone ou celular foi usado). Nada aqui é aprovação subjetiva do som; a escuta humana em celular continua pendente e está registrada na entrega.

## Evidências inspecionadas

| Arquivo | O que foi conferido |
|---|---|
| `validation/audio-checks.json` | 11 cenas contíguas, 118,6 s, cinco WAVs com a duração da timeline, amostras finitas, sem clipping (picos: voz 0,56 após limitador, mix ≤ 0,84), voz presente; loudnorm de análise: −16,53 LUFS, TP −2,00 dBTP, LRA 2,7; **sem avisos** |
| `validation/sound-metrics.json` | RMS relativo nas janelas de fala: música −19,0 dB, efeitos −15,5 dB, ambiência −24,0 dB; energia > 2,5 kHz fora da fala −46,7 dBFS; eventos de giz em `events.json` |
| `validation/audio-inspecao.json` | RMS por cena e por fala (tabela abaixo); música depois da pergunta na faixa 300–3000 Hz: −61,3 dB do total |
| `validation/espectrograma-stems.png` | Imagem aberta e inspecionada: giz em rajadas ligadas à escrita, cortado acima de ~5 kHz; feltro e painel na faixa grave; música ausente em s01–s02, na apagada e no veredito; pad grave no fim; assinatura oficial nos últimos segundos |
| `validation/takes-asr.json` | 17 tomadas ≥ 0,97 de similaridade (S03A reescrita após a ASR final da rodada anterior ouvir "continuam vindo" como "continuam ouvindo"; nova tomada 1,0); termos críticos (NASA, detritos, cascalho, telescópio) reconhecidos |

Nível relativo por fala (dB em relação à voz): música entre −16,5 (S05A, pizzicato da conta) e −36,2; efeitos entre −15,0 e −22,1, com **S06A −9,4** por causa do baque grave do impacto da DART (58 Hz, breve, na palavra "acertou"; impacto pode exceder a referência por instantes, QUALITY §4); ambiência −27 a −28 (S02A −21,1 pelo sinal escolar distante, que toca antes da pergunta do aluno, fora da fala principal).

## Avisos relacionados a decisões de mixagem

- **Preferência do usuário (sem chiado):** nenhum leito de ruído agudo, nenhum whoosh de ruído; o chicote é um baque grave; a apagada é feltro em banda 120–900 Hz; o tom de sala é ruído grave (passa-baixa 380 Hz) a −24 dB. Medida objetiva: energia > 2,5 kHz fora da fala −46,7 dBFS, contra −42,0 dBFS no episódio anterior (dia-tivesse-48-horas, depois da correção pedida pelo usuário). Medida não substitui escuta: o giz é, por natureza, um som de atrito; ficou filtrado (passa-baixa 4,8 kHz; laranja 2,6 kHz) e preso aos traços.
- **Música 18–20 dB (exceção registrada):** média −19 dB; nas falas da conta (S05A) e da composição (S10A) fica em −16,5/−17,5 dB, dentro do intervalo do STYLE (15–18 dB).
- **Voz:** limitador suave com antecipação (teto 0,56, liberação 90 ms) reduz só a crista das consoantes mais fortes, para o master linear não estourar o true peak; tratamento moderado, sem compressão de nível.
- **Fim (memória do canal LRA × ASR):** pad grave sustentado (passa-baixa 260 Hz) a −17,8 dB sob a pergunta; nada melódico na faixa da voz depois da pergunta (−61,3 dB); `add_outro_sounds(level_db=-11.5)`. LRA 2,7 < 7: o master em duas passagens deve permanecer linear (TP previsto −1,5 dBTP < −1,3).
- **Silêncios reais:** apagada (só o feltro) e veredito entre "2.500 quilômetros" e "Para errar a Terra" (só voz e tom de sala). **Transições sonoras:** sinal escolar antes da pergunta do aluno; marimba entra 0,3 s antes do corte para a cena 9 (J-cut); a pulsação nasce do impacto e atravessa o corte para a cena 7 (L-cut).

## Limitações

Sem audição humana; sem conferência em celular. Inteligibilidade só por ASR das tomadas (a ASR final da mix pós-AAC roda depois do master). Os grãos de giz vêm de duas gravações CC0; a variedade foi conferida pela contagem de grãos (122), não pelo ouvido.
