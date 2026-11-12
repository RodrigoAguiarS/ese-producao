# Revisão sonora — Capítulo 5: O Primeiro Passo no Avesso

Data: 2026-11-10. Revisor: agente (Claude). **Não houve audição humana nem do agente**: o agente não reproduz som. Esta revisão se apoia em:

- medições oficiais (`validation/audio-checks.json`);
- espectrograma dos cinco arquivos (`validation/espectrograma-stems.png`), **inspecionado visualmente**;
- níveis por fala e silêncios medidos sobre os WAVs (`validation/analise-audio.json`, `tools/analise_audio.py`);
- ASR de cada fala recortada da mix (`validation/mix-cue-asr.json`) e das tomadas isoladas (`validation/takes-asr.json`).

ASR e medição **não equivalem a audição**. Continuam pendentes para o usuário: a escuta em celular, o julgamento do sotaque das vozes multilíngues de Kael (Brian) e Iros (Giuseppe) lendo pt-BR, e se o efeito "abafado" do Avesso (passa-baixa na música, nos efeitos, na ambiência e leve na voz) soa como pretendido.

## Medições (mix antes do master)

| Item | Valor | Leitura |
|---|---|---|
| Voz, RMS nas janelas de fala | −19,0 dBFS | referência da calibração |
| Música − voz, por fala | −17,2 a −28,6 dB | média calibrada em −20 dB; teto de −17 dB por fala |
| Efeitos − voz, por fala | −12,4 a quase nenhum (falas sem efeito) | aviso oficial: média −18,77 dB (referência −18…−12). Lido no contexto: há falas sem nenhum efeito (cenas 3, 6, 11) e as falas das cenas 7–9 ficam em −12,4 a −17; impactos não cobrem sílabas (ASR da mix confere) |
| Ambiência − voz, por fala | −19,1 a −41,5 dB | média calibrada em −23 dB; no Avesso só o drone grave |
| Pico da mix | 0,807 | sem clipping |
| Loudness / LRA (análise loudnorm) | −17,25 LUFS / LRA 12,5 | o master compartilhado (LRA = 7) opera em **modo dinâmico**, como nos Caps. 1–4. Mitigação: assinatura da vinheta a −11,5 dB e só pad grave no fim. Conferir no `validate` e no ASR final |
| Silêncio 42,2–42,9 s (troca de paleta) | pico 0 em todos os stems | zero digital |
| Silêncio 92,0–92,8 s (a fenda estala) | pico 0 em todos os stems | zero digital; o primeiro som depois é o grilo (92,8 s) |
| Faixa 300–600 Hz, música + efeitos, depois da pergunta até a vinheta | −69 dBFS | nada melódico na faixa da voz (o motivo termina antes da pergunta) |

## ASR da mix, fala por fala (fala recortada da mix final de áudio)

Todas as 27 falas voltam corretas ou com variação que não muda o sentido: "Fiquei na minha luz" para "Fiquem na minha luz" (a tomada isolada já era ouvida assim, similaridade 0,94), "Pisa em onde" para "Pisem onde", "Não Havento" para "Não há vento", "a um mundo" para "Há um mundo" e "que é Eldoria" para "que Eldoria". Texto mantido; registrado como limite do reconhecedor, não alterado para satisfazê-lo.

## O que o espectrograma mostra (inspeção visual)

- **Narração:** 27 blocos de fala, um por cue, sem atravessar os dois silêncios (duas colunas pretas em ~42,5 s e ~92,4 s, nos cinco painéis).
- **Música:** cenas 1–5 com linhas horizontais (baixo e motivo) cada vez mais densas; cena 5 com a subida em escada até a coluna preta; de 44 a 92 s o conteúdo agudo cai (passa-baixa do Avesso), com grade densa na batalha e na corrida; depois do silêncio, poucas linhas (baixo e caixa de música) e, no fim, só energia grave (pad).
- **Efeitos:** transientes nos lugares dos eventos; no Avesso, menos brilho; os pulsos graves da faixa escura aparecem em intervalos regulares no fim; os sons oficiais da vinheta depois de 107 s.
- **Ambiência:** vento e brasas (cenas 1–3); zumbido da fenda; só drone grave no Avesso; grilos e vento noturno depois de 92,8 s (barras regulares agudas).

## Decisões de mixagem ligadas aos avisos

- O aviso de efeitos baixos vem da média; nas falas com ação (cenas 7–9) o teto por fala de −12 dB mantém o efeito presente sem cobrir a voz.
- Fim planejado contra o problema de LRA/ASR (memória da série): pad grave nos últimos ~10 s, nada melódico na faixa da voz depois da pergunta, assinatura oficial a −11,5 dB.

## Limitações

- Sem audição humana; sem teste em celular.
- Vozes abafadas no Avesso: conferidas só por ASR da mix (todas ouvidas).
