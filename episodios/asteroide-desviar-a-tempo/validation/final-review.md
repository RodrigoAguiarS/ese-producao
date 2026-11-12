# Revisão final — asteroide-desviar-a-tempo

MP4: `asteroide-desviar-a-tempo.mp4` (118,6 s, 1080 × 1920, 30 fps, H.264 + AAC 48 kHz; SHA-256 em `validation/extra-checks.json`).

## O que foi inspecionado de fato

- **Imagem do arquivo final:** 12 quadros extraídos do próprio MP4 com FFmpeg (`stills/final/mp4/`, folha `sheet.jpg`) — abertura, pergunta do aluno, rota de colisão após a apagada, conta, DART, MEDIDO, régua sobre a Terra, ao cubo, composição, conclusão, pergunta da vinheta sobre a sala e logotipo/INSCREVA-SE. Conferem com as provas aprovadas; legendas legíveis e acima da zona inferior; giz sem brilho; nada cortado.
- **Pôster** (`poster.jpg`, 80,5 s do MP4: régua laranja sobre a Terra) e **thumbnail** (`thumbnail.jpg`) abertos e olhados em 1080 × 1920 e reduzidos a 270 px.
- **Checks oficiais:** `validation/technical-checks.json` — 34/34 (formato, duração, 11 cenas e capítulos, vinheta nos últimos 3 s, eventos sonoros da vinheta, decodificação integral, blackdetect, −16,0 LUFS, true peak −1,5 dBTP, sincronia das legendas, layout das zonas seguras, ASR).
- **Checks do episódio:** `validation/extra-checks.json` — 25/25, incluindo coerência número a número entre narração, `validation/fisica.json` e lousa; silêncios reais; energia aguda fora da fala −46,7 dBFS; determinismo; provas atuais; thumbnail 14/14 (`validation/thumbnail-checks.json`).
- **ASR final** (`validation/full-transcriptions.json`): voz 0,959, mix pós-AAC 0,955. Divergências conferidas: "Dimorphos" → "de morfos" (nome próprio; nas tomadas isoladas, com vocabulário, foi reconhecido), "cascalho" → "cascário" (reconhecido na tomada isolada), "pesa ao cubo" → "pesa o cubo" (elisão), "o empurrão" → "um empurrão". A frase "os pedaços continuam vindo", ouvida como "continuam ouvindo" na rodada anterior, foi reescrita ("os pedaços ainda podem atingir a Terra") e agora transcreve corretamente. Nenhum número divergente.
- **Ciência:** roteiro final conferido contra `FACTS.md`: DART e seus números como fatos medidos (rótulo MEDIDO), a conta de 10 anos como estimativa ilustrativa (voz: "estimativa simples", "a hipótese"; lousa: ESTIMATIVA em caixa tracejada), destruição × desvio com ressalva ("podem"), opções de curto prazo como "só existem em simulação", composição sólida como "ainda não foi medida". 2024 YR4 aparece só como caso real de alarme que foi descartado.

## Diferenças em relação ao tratamento (decididas na produção)

- Duração 118,6 s (alvo do tratamento ~108 s): a fala medida e as pausas de direção ocuparam mais; dentro de 90–120 s, sem acelerar a voz.
- Pergunta final escrita pelo componente oficial da vinheta, não a giz (evita texto duplicado).
- A pulsação da trilha nasce do impacto da DART, não do batente do painel (diferencia a forma da trilha do demo).
- Sinal escolar e marimba como pontuação; pad grave baixo no fim (memória do canal sobre loudnorm/ASR).
- Thumbnail renderizada por página própria (`thumbnail.html` + `thumb/thumb.js`) com o motor de giz do episódio, fora dos insumos do vídeo.

## Limitações e pendências

- **Sem audição humana.** O agente não ouve áudio; nenhum fone ou celular foi usado. Recomenda-se escutar no celular, com atenção ao giz (som de atrito, filtrado) e à pronúncia de "Dimorphos" pela voz sintética.
- Daly et al. 2023 (massa e velocidade da DART) lido só por trecho citado em busca; Makadia et al. 2026 só pelo release (não usado na narração). Registrado em `FACTS.md`.
- A regra 3·Δv·t é aproximação (a própria fonte diz que pode falhar); o vídeo a apresenta como estimativa.
- O render não é garantidamente portátil entre máquinas/GPUs sem nova validação (REBUILD.md).
