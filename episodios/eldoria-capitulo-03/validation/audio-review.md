# Revisão sonora — Capítulo 3: O Céu-Alto

Data: 2026-11-10. Revisor: agente (Claude). **Não houve audição humana nem do agente**: o agente não reproduz som. Esta revisão se apoia em medições (`validation/audio-checks.json`), no espectrograma dos quatro stems (`validation/espectrograma-stems.png`), em níveis por cena medidos sobre os WAVs e no ASR das tomadas (`validation/takes-asr.json`). ASR e medição **não equivalem a audição**; a escuta em celular continua pendente para o usuário.

**Renovada** depois do ajuste das janelas de mensagem na batalha e na ocular (o som de janela mudou de 43,2 → 42,7 s e de 49,4 → 49,3 s; nada mais nos eventos): a mix foi refeita e as medições abaixo se repetiram (voz −19,3 dBFS; música −20,0 dB; efeitos −17,0 dB; ambiência −23,0 dB; pico 0,890; −18,8 LUFS, LRA 16,7).

## Medições (mix antes do master)

| Item | Valor | Leitura |
|---|---|---|
| Voz, RMS nas janelas de fala | −19,3 dBFS | referência da calibração |
| Música − voz (mesmas janelas) | −20,0 dB | dentro da referência (−17 a −23) |
| Efeitos − voz | −17 dB (calibrado) | dentro da referência (12–18 dB abaixo) |
| Ambiência − voz | −23 dB (calibrado) | dentro da referência (20–24 dB abaixo) |
| Pico da mix | 0,890 | sem clipping |
| Loudness / LRA (análise loudnorm) | −18,8 LUFS / LRA 16,7 | o master compartilhado (LRA = 7) vai operar em **modo dinâmico**, como nos Capítulos 1 e 2 (LRA 15,1 e 14,6, aprovados nos checks oficiais). Risco conhecido (memória do canal): trechos quietos sobem; a assinatura da vinheta foi mantida em −11,5 dB e o fim tem só pad grave — conferir no `validate` e no ASR final. |
| Silêncio 48,8–49,3 s (ocular) | mix −240 dBFS, pico 0 | zero digital em todos os stems |
| Silêncio 71,2–71,8 s (pôr do sol) | mix −240 dBFS, pico 0 | zero digital; o primeiro som depois dele é o sino da primeira estrela (efeitos −31 dBFS RMS em 71,8–72,6 s) |
| Música depois da pergunta (101,5–102 s) | −28,7 dBFS | só o pad grave (passa-baixa 260 Hz); nada melódico na faixa da voz depois de 96,6 s |

## Níveis por cena (RMS, dBFS)

| Cena | Voz | Música | Efeitos | Ambiência | Mix |
|---|---|---|---|---|---|
| 1 | −23,3 | −41,3 | −44,2 | −37,2 | −23,0 |
| 2 | −23,7 | −33,2 | −49,3 | −37,0 | −23,0 |
| 3 | −23,1 | −35,4 | −47,8 | −34,1 | −22,5 |
| 4 | −26,5 | −34,5 | −39,5 | −45,3 | −25,7 |
| 5 | −22,5 | −41,6 | −43,7 | −53,9 | −22,4 |
| 6 | −25,2 | −45,5 | −41,9 | −49,6 | −25,0 |
| 7 | −21,5 | −41,0 | −31,7 | −44,4 | −21,0 |
| 8 | −22,1 | −32,2 | −32,0 | — | −21,3 |
| 9 | −24,0 | −38,8 | −41,0 | −46,1 | −23,7 |
| 10 | −24,3 | −35,3 | −39,8 | −45,3 | −23,9 |

A batalha (cena 8) não tem ambiência, como planejado na tabela de som (TREATMENT §8). A cena 7 tem efeitos altos (fendas, Rasgados surgindo) contra uma fala só; a fala l07 ainda fica ~10 dB acima dos efeitos no RMS da cena.

## Tabela de desenho de som × mix (TREATMENT §8)

Conferido no código (`tools/make_audio.py`) e no espectrograma: cada linha da tabela tem som correspondente — travas e tique do astrolábio, caixa de música (cena 1); vento no capim e relógio por compasso (2); vento alto e sino de vento (3); porta, passos de madeira, escada, globo, esfera armilar e blips de Iros/Nara (4); pergaminho, lupa, vela (5); engrenagem do telescópio, respiração de Iros (som orgânico, sem bitcrush), grilos distantes (6); bit-drop por degrau de paleta, estalos e abertura de fendas, Rasgados surgindo, redemoinho (7); cursor, seleção, golpes, dissolução, astrolábio, garra, salto e queda de Nara, bit-up na volta da noite, sino da estrela, manivela, feixe, círculo de runa, flechas, dano, fendas fechando (8); régua, pena, cruzamento das linhas, pulso grave do ponto (9); fivela do astrolábio, abas de cobre, passos, grilos, pulso do ponto vermelho (10). J-cuts: estalo de fenda (55,3 s) antes do corte da cena 6; vento alto (17,0 s) antes do corte da cena 2.

## Forma da trilha × tratamento

Relógio em semínima (0–2,6 s e 46–48,8 s), um por compasso (cena 2), a cada 2 s (cena 5), semicolcheias no poente e na batalha; para no pôr do sol (silêncio real) e volta com a estrela. Motivo em lá dórico (Lá–Dó–Ré–Mi · Sol–Mi), terminando na dominante (Mi) em 93,7–96,1 s, sem resolver. Resumo em `audio/score-events.json`.

## ASR das tomadas

As 12 tomadas passaram no `voice-check` (texto reconhecido igual ao roteiro, termos críticos — Kael, Nara, Velin, Iros, Observatório, eclipse, fendas, Ignira, espectros, estrela, rastro — reconhecidos).

## Limitações e pendências

- **Audição real não realizada** (nenhum dispositivo de escuta disponível ao agente). Pendente: escuta em celular pelo usuário, com atenção à cena 7 (efeitos fortes sob a fala), ao silêncio do pôr do sol e ao fim (pad + vinheta).
- O equilíbrio subjetivo entre o tique do relógio e a voz não pode ser julgado por RMS.
- O master dinâmico pode alterar o balanço das calmarias; conferir no ASR final (falas inventadas em trechos quietos) e nos checks oficiais.
