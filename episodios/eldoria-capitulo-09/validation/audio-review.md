# Revisão sonora — Capítulo 9: O Santuário Frio

Revisão do agente (Claude) em 2026-11-11. **Não houve audição humana nem do agente**: não tenho saída de som. O que segue são medições (`validation/audio-checks.json`, `validation/analise-audio.json`), o espectrograma dos cinco arquivos (`validation/espectrograma-stems.png`, olhado), o ASR de cada fala recortada da mix (`validation/mix-cue-asr.json`) e a **emulação exata do master** com o ASR do arquivo inteiro (`tools/emula_master.py`). ASR não equivale a audição.

## Medições (mix atual)

| Item | Valor | Leitura |
|---|---|---|
| Loudness da mix antes do master | −16,8 LUFS integrados, TP −4,1 dBTP, LRA 4,2 | O master leva a −16 LUFS; a primeira versão chegou a −0,6 dBTP no arquivo final (o validador oficial pede ≤ −1): agora a voz passa por um limitador de picos (no máximo 13 dB acima do RMS de fala). |
| Silêncios reais | 36,0–36,7 s e 82,0–82,7 s | Pico 0,0 em voz, música, efeitos, ambiência e mix. |
| Faixa 300–600 Hz depois da pergunta | −124 dB | Música e ambiência cortam 0,1 s depois da pergunta; sob a vinheta, só a assinatura oficial. |
| Música/efeitos/ambiência em relação à voz (RMS nas janelas de fala) | medianas −23,2 / −17,4 / −24,1 dB; máximos −18,6 / −12,9 / −18,8 dB | Dentro das referências do canal (−20 / −12 a −18 / −20 a −24); o audio-check não emite avisos. |
| Nível de cada fala na voz | todas na mediana (±4 dB no máximo) | As tomadas de Nara (Thalita) saíam ~3 dB abaixo e as de Thessa ~2 dB acima; agora há nivelamento por fala. |

## O problema do ASR final e como foi resolvido

1. O primeiro master reprovou no `final-asr` (voz × mix abaixo de 0,95): o ASR do arquivo inteiro **pulou falas curtas** (kael3, nara3, kael4, thessa6, nara4, kael6) e inventou uma frase sobre a assinatura da vinheta ("Desculpe" / "Legendas pela comunidade Amara.org"). Cada fala recortada da mesma mix era transcrita corretamente: é um efeito da decodificação longa do Whisper, não de inteligibilidade de uma fala.
2. Diagnóstico pela **emulação exata do master** (memória do Cap. 8): a mesma linha de comando do `tecnico.py master` (loudnorm em duas passagens, vídeo copiado, capítulos, AAC, `-t`) e o mesmo ASR, partindo da `mix.wav` exata. A emulação reproduziu a falha (0,919).
3. Variantes de ±0,3 a ±1 dB em música ou efeitos davam resultados opostos sem ordem (caótico). Mudanças feitas, todas registradas em `tools/make_audio.py`:
   - nivelamento por fala da voz (melhora real de consistência: Nara subiu ~3 dB, Thessa desceu ~2 dB);
   - música a −21 dB da voz (antes −20) e efeitos calibrados a −16 dB com ajuste final de +2,3 dB;
   - limitador de picos na voz (true peak, ver acima), o que mudou de novo o resultado do ASR e exigiu nova varredura (+0,7, +1,1, +1,5, +1,9, +2,3 dB nos efeitos: só +1,9 sobre a versão anterior passou);
   - a variante final, verificada na `mix.wav` exata antes do master: voz 0,990 · mix 0,993 · voz × mix 0,997. Todas as 32 falas aparecem; o fim do arquivo masterizado é transcrito "…salvaria o mundo ou o mundo? Qual quem o salvou?" (repetição sobre a assinatura; a voz isolada transcreve a pergunta certa e a semelhança total continua acima dos limites).
4. Fica registrado que o resultado é sensível a frações de dB: qualquer mudança futura na mix exige repetir a emulação antes do master.

## Relação entre avisos e decisões de mix

- Tetos por fala (música −18,5 → −20,5; efeitos −15 → −17; ambiência −18 → −21) aplicados onde passavam do limite (lista no log `audio-*.log`). A batalha (cena 8) é a principal fonte.
- ASR por fala na mix: "é o Gil" em "eu guio" (thessa4) e "então, Gui" em "Então guie" (kael3; a tomada isolada também ouve "Gui"); "congelado em silêncio" sem o "e" (l03). Textos mantidos: a legenda desfaz a ambiguidade e as tomadas isoladas passaram no voice-check.
- A ambiência da batalha ficava vazia na fase azul → leito do salão nas cenas 6–8, desligado quando a janela fica vermelha.

## Desenho de som conferido no espectrograma

Vento da nevasca (cenas 1–2) e o J-cut do zumbido frio; arpejo abafado (cena 4); os dois silêncios reais como colunas pretas em todos os stems; alternância Chama/Avesso na cena 6; bumbo acelerando (cena 7); batalha densa com a subida de tom no reflexo; coração de Kael (cenas 9–11, efeitos); pad grave e corte depois da pergunta; assinatura da vinheta isolada no fim.

## O que falta (pendência humana)

- **Escuta real**, de preferência no celular: o coração de Kael, a alternância seca da cena 6, o abafado do Avesso, o motivo do Arauto no fim, o sotaque das vozes multilíngues (Brian "guie", Thalita), o nivelamento por fala e o corte depois da pergunta.
