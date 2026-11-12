# Revisão sonora — Capítulo 10: A Última Chama

Revisão do agente (Claude) em 2026-11-11. **Não houve audição humana nem do agente**: não tenho saída de som. O que segue são medições (`validation/audio-checks.json`, `validation/analise-audio.json`), o espectrograma dos cinco arquivos (`validation/espectrograma-stems.png`, olhado), o ASR de cada fala recortada da mix (`validation/mix-cue-asr.json`) e a **emulação exata do master** com o ASR do arquivo inteiro (`tools/emula_master.py`, partindo da `mix.wav` exata, memória do Cap. 9). ASR não equivale a audição.

## Medições (mix atual)

| Item | Valor | Leitura |
|---|---|---|
| Loudness da mix antes do master | −17,05 LUFS, TP −3,9 dBTP, LRA 7,3 | O master leva a −16 LUFS. Com LRA 7,3 (> 7) o loudnorm usa o modo dinâmico; a emulação do master não mostrou problema de nível nem de ASR, e o validador oficial confere a assinatura depois do master. |
| Silêncios reais | 31,85–32,4 s e 90,6–91,3 s | Pico 0,0 em voz, música, efeitos, ambiência e mix. O primeiro som depois do segundo silêncio é a expiração de Aurin. |
| Faixa 300–600 Hz depois da pergunta | −117 dB | Música e ambiência cortam 0,1 s depois da pergunta; sob a vinheta, só a assinatura oficial. |
| Música/efeitos/ambiência em relação à voz (RMS nas janelas de fala) | medianas −21,9 / −17,0 / −23,1 dB; máximos −19,9 / −15,5 / −18,0 dB | Dentro das referências do canal; o `audio-check` não emite avisos. Tetos por fala abaixaram a música sob as falas curtas da batalha e da pergunta, os efeitos sob kael1 (bip de erro), nara2/nara3 (fendas e cipós) e a ambiência sob a pergunta (vento). |
| Nível de cada fala | todas na mediana (±4 dB no máximo) e picos da voz limitados a 13 dB sobre o RMS de fala | Memória do Cap. 9 (Thalita sai baixa; true peak). |

## ASR

- Tomadas isoladas (`validation/takes-asr.json`): todas ≥ 0,944. nara3 "Seiva sobre as fendas!" → "seiva sobri, as fendas" (0,944) e nara1 "decida" → "descida" (0,987): sotaque da voz multilíngue; texto mantido.
- Cada fala recortada da mix (`validation/mix-cue-asr.json`): as 28 falas reconhecidas; só variações de pontuação, "um centro vazio" e "sobré".
- **Emulação exata do master** (mesmo comando do `tecnico.py master`, com um vídeo preto provisório de 120 s porque o render ainda não existe): esperado × mix 0,987 (versão final, depois de mover a mensagem REPELIDOS! 0,4 s; antes 0,988); nenhuma fala faltando; o fim do arquivo transcreve a pergunta corretamente e nada é inventado sobre a assinatura. O resultado é sensível a frações de dB (Caps. 8–9): qualquer mudança na mix exige repetir a emulação.

## Relação entre os avisos e as decisões de mixagem

- A primeira versão saiu com música a −23,05 dB e efeitos a −18,2 dB da voz (avisos do `audio-check`, logo abaixo das referências) e LRA 8,0. Subi a música 1,5 dB e os efeitos 1 dB na calibração (`make_audio.py`); os avisos sumiram e o LRA caiu para 7,3.
- O vento do amanhecer (cena 12) estava alto sob a pergunta: o teto por fala da ambiência o baixou para −21 dB da voz nessa janela.

## Linhas da tabela de som (TREATMENT §8) conferidas no espectrograma e nos eventos

Ambiência do salão e zumbido da janela (0–55 s), abafado do Avesso só com a janela vermelha (56,35–90 s), salão de novo depois do anel, vento da manhã (107,6 s →); foley: menu, cursor, bip de erro (7,0 s), lâmina, couro, passos com eco, escudo, manto, brasa pulsando, mosaico, papel, luz rúnica, bit-drops da revelação, sino do Arauto, fendas, Rasgados, prata, cipós, runa, desfazer, mensagens, lâmina na cinza, glissando da brasa, baque, ouro nos sulcos, a expiração de Aurin (orgânica, sem bitcrush), coluna, vidro rachando e estilhaços, inundação, faíscas, nome embaralhado; música: as duas versões e o corte seco, pulso de Kael, vozes por fala, nota de Ignira, ostinato de inventário, a roda, o abafado e o sino do Arauto, batalha e subida, arpejo do anel, a canção de Aurin sem eco e o reflexo em sino com 0,35 s de atraso, o sino partido, **a resolução em Si** (≈ 107,1 s), o motivo solo terminando em Si, pad grave sob a pergunta.

## Limitações

- Sem audição: equilíbrio subjetivo, timbre das vozes multilíngues (o "decida" de Thalita) e o efeito emocional da resolução em Si **precisam do ouvido do usuário** (de preferência no celular).
- O modo dinâmico do loudnorm (LRA 7,3) será conferido pelo validador oficial depois do master.
