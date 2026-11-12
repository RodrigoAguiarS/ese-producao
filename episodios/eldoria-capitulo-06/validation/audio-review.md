# Revisão sonora — Capítulo 6 (A Coroa de Vidro)

Data: 2026-11-10. Revisor: agente (Claude). **Nenhuma audição humana nem do agente ocorreu**: o agente não tem saída de áudio. Esta revisão se apoia em medições, espectrograma, ASR e na leitura do código da mix. A escuta em celular continua pendente para o usuário.

## Evidências inspecionadas

- `validation/audio-checks.json` (verificação compartilhada) — PASS, com 2 avisos (ver abaixo).
- `validation/analise-audio.json`, `validation/mix-cue-asr.json` e `validation/espectrograma-stems.png`, gerados por `tools/analise_audio.py`. O espectrograma foi visto pelo agente.
- `tools/make_audio.py` (partitura, foley, calibragem, ducking, tetos por fala, vinheta) e `audio/score-events.json`.

## Medições

| Item | Valor | Leitura |
|---|---|---|
| Loudness integrado da mix antes do master | −17,40 LUFS (master compartilhado projeta −16,09) | Dentro do alvo do canal após o master |
| True peak | −1,68 dBTP (projetado −1,30 após o master) | ≤ −1 dBTP |
| LRA | 8,3 LU (os Caps. 4 e 5 tinham 12,2 e 12,5) | O loudnorm entra em modo dinâmico, como nos capítulos anteriores. Planejado conforme a memória `master-lra-asr`. |
| Música × voz, por fala (mediana; faixa) | −21,8 dB (−27,7 a −18,8) | Referência ~−20 dB; teto por fala de −18,5 dB → −20,5 dB |
| Efeitos × voz, por fala | −21,3 dB (−31,8 a −14,1); média do verificador −18,86 dB | **Aviso:** abaixo de [−18, −12] por 0,9 dB (ver decisão) |
| Ambiência × voz, por fala | −27,1 dB (−33,3 a −21,0); média do verificador −24,85 dB | **Aviso:** 0,85 dB abaixo de [−24, −20] (ver decisão) |
| Silêncios reais | 68,80–69,60 s (o céu escurece) e 99,89–102,14 s (a caixa muda de Ignira) | Pico 0,0 em todos os cinco arquivos (zero digital) |
| Faixa 300–600 Hz depois da pergunta | −71 dBFS | Só o pad grave (passa-baixa 260 Hz) sob a pergunta e a vinheta |

## Decisões de mixagem ligadas aos avisos

1. **Efeitos abaixo da referência.** O ASR da mix ouvia "pendas" em "As fendas estão se agitando!". A tomada isolada e a soma voz+música acertavam; a soma voz+efeitos errava. Diagnóstico por stem em `tools/analise_audio.py` e em script de diagnóstico; causa: os **blips de texto** sob a voz encobriam a fricativa do "f".
   - Correção: blips reduzidos (0,15 → 0,07) e chiado da janela de interface reduzido.
   - Teto por fala dos efeitos de −14 → −16 dB.

   A média caiu para −18,86 dB. Mantida assim de propósito: a inteligibilidade vem antes da referência de balanço. Os impactos (golpe dourado, prata, coluna dourada) continuam acima de −15 dB fora das falas.
2. **Ambiência abaixo da referência.** As camadas de vento, rio e sino de alarme ficam 20–24 dB abaixo da voz em quase todas as falas. A média é puxada para baixo pelas falas do céu escurecido (cena 8: só vento baixo) e da noite. Isso é intencional: é o "vento que para" da cena 8, antes do silêncio real. O alarme e o rio foram reduzidos para equilibrar as camadas.
3. **Silêncio de 2,25 s na caixa de Ignira.** É longo e planejado (TREATMENT §7, silêncio b). Logo depois entra o pad grave. A pergunta começa 0,26 s após o fim do silêncio.

## ASR das falas recortadas da mix (Whisper small)

As 28 tomadas isoladas passaram em `voice-check`, depois de reescritas três falas (TREATMENT §15). Na mix, 22 falas saem idênticas. As divergências restantes:

| Fala | Ouvido | Diagnóstico |
|---|---|---|
| nara1 | "pelo menos aqui ainda vento" | O "há" some também na tomada isolada (similaridade 0,96, aprovada); a legenda tem o texto completo |
| thessa1 | "Eu abro **o** caminho" | Inserção do reconhecedor |
| l03 | "o **seu de** Vau-do-Ferro" | Homófono de "céu de" na tomada isolada; o termo crítico Vau-do-Ferro foi reconhecido |
| iros3 | "Elas abrem fila" | O "em" átono some na tomada isolada; a legenda tem o texto completo |
| l04 | "Com **o** Ignira… abriu **o** caminho" | Inserções; o nome "Ignira" foi reconhecido (na versão anterior saía "Guinir") |
| l06 | "surgiu Arauto Rubro" | O "o" some; nome reconhecido |

Nenhuma divergência altera o sentido. As caixas de diálogo legendam tudo.

## Alcance e limitações

- **Não houve escuta.** Timbre, sotaque das vozes multilíngues (Kael/Brian e Iros/Giuseppe lendo pt-BR), o sino de vidro do Arauto e o equilíbrio subjetivo ficam **pendentes para a audição do usuário**, de preferência no celular.
- O ASR final da mix pós-AAC é feito na etapa `final-asr`.
