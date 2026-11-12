# Revisão sonora — Missão 05: O Código do Destino

**Alcance real da inspeção:** o agente **não ouviu** o áudio (sem escuta humana nem dispositivo de reprodução). A revisão é sobre medições, stems separados, `validation/audio-checks.json`, `validation/sound-metrics.json`, a partitura exportada (`audio/score-events.json`) e a transcrição automática por tomada. Medição e ASR não equivalem a audição; a escuta em celular continua **pendente e recomendada**.

## Medições inspecionadas

- `audio-check` local: duração 82,0 s (faixa do manifesto 75–85 s), 10 cenas contíguas, sem clipping nos stems, voz presente nas falas, duração igual à timeline.
- Níveis relativos à voz nas janelas de fala: música −20,5 dB, efeitos −15,5 dB, ambiência −22,5 dB. Voz −17,4 dBFS RMS; pico da voz 0,66; pico da mix 0,75 antes do master (master compartilhado leva a −16 LUFS).
- **Arranjo por cena (RMS da música, dBFS):** cena 1 −38,4; cena 2 −35,6; cena 3 −37,8; cena 4 −40,4; cena 5 −39,6; cena 6 −41,4; cena 7 (perseguição, bumbo, caixa, chimbal) −35,1; **cena 8 −41,3** (a música cai ≈ 6 dB na janela 1,5–5 s: −35,7 → −42,1; ficam o pedal, uma nota suspensa e o tique-taque); cena 9 −39,6; cena 10 −33,8 (resolução).
- **Silêncios reais (2):** 22,54–23,14 s (antes de Zeca aparecer) e 58,89–59,51 s (depois do botão); pico exatamente 0 em voz, música, foley, ambiência e mix. Depois do primeiro entra o acorde dissonante da revelação (23,58 s); depois do segundo, a escala descendente com perda de bits (8→3) do desligamento.
- **Música:** Tema da Traição (ré menor, 100 bpm) reaproveitado e rearranjado; o último trecho **resolve em ré maior** (ré – sol – lá – ré) a partir de 66,4 s, com acorde de ré sustentado até a vinheta (que o envelope compartilhado abaixa e cobre com o jingle oficial).
- **Foley com evento correspondente:** zumbido do elevador, "ding", portas e persianas (rangido/clacks), servo da câmera, alerta, laser (zumbido), salto/queda, passos, sirene de alarme, tiros abafados contra a persiana, bipes e estática dos monitores, glitch ciano, estalo do botão, tique-taque, desligamento (varredura descendente), vento. Único som orgânico: respiração de Beto (57,65 s), antes do botão.
- Ambiência: zumbido de laboratório e ar, chiado dos racks, núcleo ligado (até o botão), chiado do núcleo morrendo, vento, grilos e cidade na cena 10.

## Transcrição

Todas as tomadas passaram na checagem ASR (similaridade ≥ 0,96, termos críticos presentes) depois de reformular uma frase em que o reconhecedor trocava "traiu" por "traio" ("O amigo que o traiu" → "O amigo que traiu Beto"). A fala do convite usa grafia fonética "E Se," para "E SE...?" e foi reconhecida como "isse" (aceito pelo critério). ASR final do MP4 roda depois do master.

## Limitações

Sem escuta humana: equilíbrio subjetivo, aspereza do bit-crush, caráter da sirene e do desligamento, diferenciação de camadas na cena 7 e inteligibilidade em alto-falante de celular não foram avaliados. Há um único locutor (sem voz de telefone nesta missão).
