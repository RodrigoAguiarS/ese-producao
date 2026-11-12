# Revisão final — entrega

## O que foi inspecionado

- `validation/final-sheet.jpg`: 19 quadros extraídos do MP4 final (0 a 63,95 s), inclusive a vinheta.
- `validation/integration-checks.json`: 34/34 checks oficiais.
- `validation/extra-checks.json`: 35/35 checks complementares.
- `validation/full-transcriptions.json`: ASR da voz isolada e da mix pós-AAC.

Não houve reprodução contínua do vídeo nem audição: o agente inspeciona quadros e medições, não assiste nem ouve.

## Resultado

| Item | Evidência |
|---|---|
| Formato | 1080×1920, 30 fps, 64 s (ffprobe) |
| Oito cenas e vinheta | Oito cenas contíguas; vinheta de 61 a 64 s, logotipo e INSCREVA-SE no último quadro |
| Pergunta | "E se o céu nunca mais abrisse... para onde você iria?" legível antes da vinheta (quadros de 58 s e 61 s) |
| Loudness | −16,0 LUFS, true peak −2,9 dBTP |
| Quadros pretos | Nenhum (blackdetect) |
| ASR | Voz 0,980; mix 0,977; última fala termina em 59,16 s (roteiro 59,18 s) |
| Movimento | Em cada cena, 35–86 % dos pixels mudam entre os dois quadros de amostra; maior diferença nas cenas de câmera ampla |
| Determinismo | Mesmo instante renderizado duas vezes: erro máximo 0 |
| Ciência | Avisos na tela e na fala: cenário impossível, planeta não afunda, terras altas secas, acumulado ≠ enchente, sem escala, cólera "pode" |

## Divergências de ASR examinadas

- "Mas cidades" ouvido como "Mais cidades" (S4) e "colheita e" como "colheites" (S5) na voz e na mix.
- "cedem" ouvido como "serem" só na mix. Na voz isolada a palavra veio correta. O efeito da água na transição 3→4 da cena seguinte pode encostar nessa sílaba; vale conferir de ouvido.

Nenhuma afirmação científica depende dessas sílabas.

## Limitações que permanecem

- Sem escuta humana da voz, da trilha sintetizada e do equilíbrio de som; recomenda-se ouvir em celular antes de publicar.
- A queda da ponte ocupa área pequena do quadro; o anel de destaque ajuda, mas não é plano forte.
- A praça da abertura continua visível como área clara na cidade nos planos amplos.
- O MP4 tem 131 MB: render em CRF 14 com chuva e água em todos os quadros. Atende aos checks; é maior que episódios anteriores.
- `FACTS.md` registra quais fontes foram lidas e quais só em resumo porque recusaram o acesso; a ligação solo saturado → deslizamento não teve fonte primária lida integralmente.
- A fonte Jost citada no STYLE.md não existe na biblioteca local; foi usada Bahnschrift.
