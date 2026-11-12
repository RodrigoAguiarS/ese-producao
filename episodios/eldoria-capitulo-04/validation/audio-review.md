# Revisão sonora — Capítulo 4: A Muralha

Data: 2026-11-10. Revisor: agente (Claude). **Não houve audição humana nem do agente**: o agente não reproduz som. Esta revisão se apoia em:

- medições oficiais (`validation/audio-checks.json`);
- espectrograma dos cinco arquivos de áudio (`validation/espectrograma-stems.png`), inspecionado visualmente;
- níveis por fala medidos sobre os WAVs;
- ASR de cada fala recortada da mix (`validation/mix-cue-asr.json`) e das tomadas isoladas (`validation/takes-asr.json`).

**Renovada** depois do novo tempo do fim da cena 10 (l08 94,9 s, pergunta 97,96 s, motivo final 94,0–97,8 s, escuridão de 96,9 s); medições abaixo refeitas sobre a mix nova.

ASR e medição **não equivalem a audição**. Duas coisas continuam pendentes para o usuário: a escuta em celular e o julgamento do sotaque das vozes multilíngues de Kael (Brian) e Iros (Giuseppe) lendo pt-BR.

## Medições (mix antes do master)

| Item | Valor | Leitura |
|---|---|---|
| Voz, RMS nas janelas de fala | −19,0 dBFS | referência da calibração |
| Música − voz, por fala | −17,8 a −27,8 dB | média calibrada em −20 dB; teto de −17 dB por fala (abaixa para −19 dB só na janela da fala) |
| Efeitos − voz, por fala | −12,5 a −35 dB | média calibrada em −17 dB; teto de −12 dB por fala |
| Ambiência − voz, por fala | −21 a −42 dB (sem ambiência na batalha, como na tabela de som) | média calibrada em −23 dB; teto de −18 dB por fala |
| Fala fora de quadro (thessa1) | soma dos fundos a −20 dB da voz | sem rosto na tela para ajudar; antes disso o ASR ouvia "afaguei" na mix (a tomada isolada é ouvida certo) |
| Pico da mix | 0,850 | sem clipping |
| Loudness / LRA (análise loudnorm) | −17,08 LUFS / LRA 12,2 | o master compartilhado (LRA = 7) vai operar em **modo dinâmico**, como nos Capítulos 1–3. Mitigação: assinatura da vinheta a −11,5 dB e só pad grave no fim. Conferir no `validate` e no ASR final |
| Silêncio 26,0–26,5 s (último braseiro) | pico 0 em todos os stems | zero digital |
| Silêncio 55,0–55,5 s (a luz toca o marcador) | pico 0 em todos os stems | zero digital; o primeiro som depois é o estalo da fenda (55,5 s) |
| Faixa 300–600 Hz, música + efeitos, 99–103 s | −65 a −70 dBFS | nada melódico na faixa da voz durante e depois da pergunta. O pico de −36 dBFS em 103,0 s vem do "pop" oficial da vinheta |

## O que o espectrograma mostra (inspeção visual)

- **Narração:** 23 blocos de fala, um por cue, nas posições da timeline; nenhum bloco atravessa os silêncios.
- **Música:**
  - Cena 1: baixo de pedra em notas longas. Cena 2: o motivo aparece em linhas horizontais espaçadas.
  - Cena 3: a marcha aparece como colunas regulares de ruído e é cortada em seco em 26 s.
  - Cenas 4–5: mais esparsas, com a trompa grave.
  - Cena 6: as camadas somem uma a uma e há uma coluna preta em 55 s.
  - Cenas 7–8: grade densa (marcha e batalha), com o corte em 77,5 s.
  - Cena 9: quase vazia, só o baixo grave e as notas agudas da caixa de música.
  - Cena 10: o motivo agudo termina em 97,8 s, antes da pergunta; depois resta só energia abaixo de ~300 Hz.
- **Efeitos:** transientes nos lugares dos eventos. Os pulsos graves da escuridão aparecem em intervalos regulares no fim, e os sons oficiais da vinheta aparecem depois de 102 s.
- **Ambiência:**
  - Vento quente e vento alto nas cenas 1–3; o crepitar do fogo cai um degrau a cada braseiro apagado.
  - Zumbido do poente na cena 6.
  - Vazia durante a batalha.
  - Grilos e vento noturno nas cenas 9–10.

## Inteligibilidade (ASR de cada fala recortada da mix)

As 23 falas foram reconhecidas na mix. As diferenças restantes são grafia ou homofonia, não perda de palavra:

| Fala | Texto | Ouvido na mix | Leitura |
|---|---|---|---|
| l01 | Céu-Alto | "seu auto" | homófono; o nome aparece escrito na caixa de diálogo |
| l02 | Muralha de Pedrarrubra | "Moralha de Pedra-Rubra" | grafia do ASR; nome escrito na legenda |
| l07 | Ignira | "guinira" / "dinheira" (varia entre rodadas) | mesma confusão registrada no Cap. 3; a tomada isolada é ouvida "Ignira"; efeitos −14 dB e música −18,6 dB nessa fala |
| iros3 | Kael | "Cael" | grafia; antes do ajuste o golpe cobria o nome ("Kyle") |

Diagnósticos que mudaram a mix ou a direção (registrados em TREATMENT §15):

- O sino de alarme agora para antes da ordem de Thessa.
- O golpe de Kael passou para depois de "Agora, Kael!".
- O crepitar do fogo cai a cada braseiro apagado.
- O motivo final termina antes da pergunta e o pad baixou para metade.
- O fim da cena 10 foi reorganizado pelo readcheck: a mensagem fica até 96,5 s e a pergunta começa em 97,96 s.

## Conformidade com o tratamento (§7–8)

- **Partitura:** passacaglia sobre Si–Lá–Sol–Fá♯ e motivo em si dórico, com uma camada por cena.
- **Vozes:** a trompa de Thessa é nova; Kael, Nara e Iros mantêm as vozes da série.
- **Batalha:** meio tom acima a partir do golpe (75,52 s); corte seco no pôr do sol (77,5 s) e um compasso só de baixo.
- **Silêncios:** dois silêncios reais.
- **Transições de som:** J-cut do sino no fim da cena 2; L-cut do coração; J-cut do estalo da fenda.
- **Som orgânico:** batida de coração na cena 5 e cipó brotando na cena 8, sem bitcrush.
- **Mix:** ducking com ataque de 150 ms e liberação de 400 ms; envelope e sons oficiais da vinheta.

## Pendências declaradas

- Escuta humana em celular (não substituída por esta revisão).
- Sotaque das vozes multilíngues de Kael e Iros: o ASR acerta, mas naturalidade é julgamento do usuário.
- Comportamento do master dinâmico: verificar em `validate` e `final-asr`.
