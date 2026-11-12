# Revisão sonora — Capítulo 7: O Nome de Aurin

**Alcance:** medições, ASR e inspeção do espectrograma feitas pelo agente. **Não houve audição.** O agente não ouve áudio, e nenhuma escuta humana foi feita nesta sessão. Nada abaixo é julgamento subjetivo de timbre, sotaque ou emoção.

Evidências:
- `validation/audio-checks.json` (verificação compartilhada);
- `validation/analise-audio.json` e `validation/mix-cue-asr.json` (`tools/analise_audio.py`: níveis por fala, silêncios, faixa 300–600 Hz depois da pergunta, ASR de cada fala recortada da mix);
- `validation/espectrograma-stems.png` (os cinco arquivos);
- `validation/takes-asr.json` (ASR por tomada).

## Medições

- **Stems:** cinco WAVs de 115,000 s, 48 kHz, finitos, sem clipping (pico da mix 0,838).
- **Mix antes do master:** −17,19 LUFS, TP −1,54 dBTP, LRA 7,8. Com LRA acima de 7, o loudnorm do master age em modo dinâmico, como nos Caps. 5 (LRA 12,5) e 6 (8,3), que passaram nos checks oficiais. Para isso o fim já foi planejado:
  - pad grave com passa-baixa de 260 Hz e o Dó grave sustentado sob a pergunta;
  - assinatura da vinheta a −11,5 dB.
- **Silêncios reais** (zero digital em todos os stems, medido): 74,0–75,0 s, antes de Aurin erguer a espada, e 90,8–92,2 s, antes da resposta de Ignira.
- **Faixa 300–600 Hz** depois da pergunta (música + efeitos): −54,0 dBFS RMS. Não há nada melódico na faixa da voz depois da pergunta.
- **Níveis relativos nas janelas de fala** (RMS por fala, janela t0–speech_end):
  - música entre −28,9 e −18,9 dB;
  - efeitos entre −28,8 e −14,7 dB;
  - ambiência entre −30 e −18 dB. Algumas falas não têm ambiência (l10, sob a vinheta, por design).
- **Aviso da verificação:** efeitos a −18,5 dB em relação à voz (referência −18 a −12). É consequência dos tetos por fala (`cap`), que abaixam impactos sobre falas, e das falas em cenas silenciosas (cripta). Mantido; o mesmo aviso apareceu nos Caps. 5 e 6.

## Desenho de som × tabela do TREATMENT §8 (presença verificada nos eventos e no espectrograma)

| Cena | Elementos |
|---|---|
| 1 | Vento frio, galo, panos; fragmentos do motivo |
| 2 | Couro, lâmina tirada da bainha, zumbido da brasa e queda em degraus |
| 3 | Passos com eco, dedo na pedra, pedrisco; arpejo e 3 notas |
| 4 | Assobio da fresta, joelho, poeira, laje arrastando, jingle de descoberta |
| 5 | Caverna, passos com eco, zumbido da lâmina, gotas, mão na pedra, glifo; trompa |
| 6 | Cripta, brilho súbito, batidas da brasa, varredura no nome |
| 7 | Carga, ouro subindo, blips do mosaico |
| 8 | Rumor, vento abafado, capa, vidro estalando; o motivo inteiro, mono e sem eco (faixa separada da música com eco) |
| 9 | Silêncio, respiração (o único som orgânico), coluna, a espada caindo, a linha, o Avesso se afastando, a Chama nascendo, o estalo da brasa; o motivo até o Dó e o Dó sustentado (as linhas horizontais longas no espectrograma de 78,5 a 87 s) |
| 10 | Joelho, silêncio, batidas da brasa, o Dó grave |
| 11 | Escudo de Thessa, pad |

- **Transições de som:** o assobio da fresta entra antes do corte 3 → 4 (J-cut). O estalo da brasa a 85,3 s atravessa o match cut.

## ASR

- **Tomadas:** todas passaram (≥ 0,92).
- **Divergências diagnosticadas e mantidas:**
  - nara1: "Olam" em "Olhem" (0,94). O "lh" da voz Thalita; a fala foi reescrita duas vezes antes (TREATMENT §15).
  - kael4: "brilando sozina" (0,96). O "lh"/"nh" da voz multilíngue de Kael.
- **Mix, por fala recortada:** todas as falas reconhecidas, com duas ressalvas:
  - nara1 e kael4 iguais às tomadas;
  - kael6 "e Gnira. Aquilo…" (a tomada isolada acerta "Ignira."). É a armadilha conhecida da série com "Ignira" ("guineira"/"Guinir"). O texto foi mantido e a legenda desambigua.

## Pendências humanas

- Escutar em celular:
  - o sotaque das vozes multilíngues;
  - o "lh" de "Olhem" e "brilhando";
  - os dois silêncios reais;
  - o Dó sustentado sob as narrações das cenas 9–10 (medido a cerca de −20 dB da voz);
  - o equilíbrio da respiração de Aurin.
