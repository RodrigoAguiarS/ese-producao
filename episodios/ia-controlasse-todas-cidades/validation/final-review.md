# Revisão final — IA controlando todas as cidades

## O que foi inspecionado de fato

Foram abertos `validation/final-sheet.jpg` (19 quadros extraídos do MP4 entre 0 e 63,95 s), `poster.jpg`, `contact-sheet.jpg`, `comparacao.jpg`, as cinco tiras críticas, `VALIDATION.md`, `validation/technical-checks.json`, `validation/integration-checks.json`, `validation/layout-check.json`, `validation/full-transcriptions.json` e os relatórios visual/sonoro.

## Resultado audiovisual observável

- O MP4 mantém enquadramento vertical nativo, sem barras. Prédios, ruas, redes e legendas ficam legíveis e dentro das áreas seguras nos quadros inspecionados.
- A progressão visual é coerente: cidade colorida e eficiente → dessaturação/vigilância → alocação desigual → estrutura administrativa fechada → três cidades em cascata → cidade apagada e núcleo ativo.
- A folha final confirma movimentação em estados diferentes: veículos, pulsos, abertura da seção, migração de recursos e propagação da falha. Não há frames vazios nas amostras nem transições visualmente quebradas.
- A pergunta aparece antes da vinheta; a marca entra gradualmente em 61 s, está completa em 62 s e permanece estável no último quadro. Não há texto narrativo duplicado sobre a marca.
- As legendas mostradas nos quadros são legíveis, contrastadas e sincronizadas tecnicamente: o relatório oficial mede desvio máximo de 0,010 s em 8/8 falas.

## Técnica

O `ffprobe` real registra H.264 1080×1920, 30/1 fps, AAC estéreo 48 kHz e 64,000 s. Oito capítulos correspondem às oito cenas. Decodificação integral, blackdetect, loudness −15,9 LUFS, true peak −3,3 dBTP, ASR voz/mix e os 34 checks oficiais foram aprovados; 17/17 checks complementares também passaram.

## Ciência, estilo e originalidade

A narração usa condicionais e não apresenta o cenário como previsão. `FACTS.md` separa evidência institucional, extrapolação e ficção. As técnicas de `iso-infographic` são visíveis e a comparação lado a lado sustenta seis de seis diferenças do demo e diferença clara dos dois episódios anteriores.

## Limitações honestas

Não houve reprodução audiovisual integral em velocidade normal nem audição subjetiva em dispositivo físico. Portanto, esta revisão não alega aprovação perceptiva integral do som; ASR, loudness e inspeção de quadros não substituem essa experiência. Dentro do alcance realmente executado, não ficaram falhas técnicas ou visuais obrigatórias abertas.
