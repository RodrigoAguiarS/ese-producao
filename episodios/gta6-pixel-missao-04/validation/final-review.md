# Revisão final — Missão 04: Traição na Cidade

Arquivo inspecionado: `gta6-pixel-missao-04.mp4` (SHA-256 em `VALIDATION.md`). `ffprobe`: h264, 1080×1920, SAR 1:1 / DAR 9:16, 30/1 fps, 64,000 s, com faixa AAC. Checks oficiais 34/34 e complementares 38/38 (relatórios em `validation/`). Antes de produzir, o MP4 da Missão 03 foi medido com `ffprobe` (h264, 1080×1920, 9:16, 30/1, 64,000 s) e a arquitetura da Missão 03 e a pasta da Missão 01 foram lidas para reaproveitar infraestrutura.

## O que foi inspecionado de fato

- **Imagem:** `validation/final-sheet.jpg` (36 quadros extraídos do MP4 final, de 0 a 63,95 s): alerta no Farol, ligação, garagem e portões, emboscada e Zeca de olhos ciano, fuga, perseguição de cima, zoom do terminal, mirante com a Torre Meridiana, mensagem de Zeca, pergunta oficial, vinheta e último quadro estável. Sem barras pretas, sem texto cortado, sem quadro preto acidental (check medido).
- **Fala e mix:** `validation/full-transcriptions.json`: voz isolada com similaridade 0,990 e mix pós-AAC 0,994. Divergências: o ASR escreve "relay" em vez de "relê" e "IC"/"isse" para o "E Se" falado do convite; a pergunta final aparece sem "?" no mix. Nenhuma frase foi alterada para agradar o reconhecedor.
- **Continuidade:** HUD da Parte 1 com ¢ 0120, relógio 23:40 → 23:56 (termina antes do Fliperama da Parte 2 às 23:58), Brisa, táxi, Zeca (já cadastrado), Corvos, Farol e orla reaproveitados; os MP4 das partes 1–3 e das Missões 01–03 têm o SHA-256 conferido contra o VALIDATION.md de cada um.
- **Ciano:** medido nos quadros do MP4: presente no alerta (7.056 px), no terminal (27.648) e na mensagem (29.916); 0 pixel na garagem e na perseguição de cima.

## Limitações e avisos

- **Sem escuta humana.** Mix, as vozes de Zeca (mesmo motor do narrador, com tom e velocidade alterados) e o bit-crush foram avaliados só por medição e ASR; escutar no celular antes de publicar é recomendado.
- A queda da música na traição mede ≈ 5 dB (de −40,3 a −45,7 dBFS), menos do que planejado.
- Fraquezas visuais em `validation/visual-review.md` (personagens pequenos, base do quadro vazia, garagem uniforme, portão que parece passar atrás do carro). Várias tiras de 0,2 s e `style-proof.jpg`/`comparacao.jpg` não foram abertas uma a uma.
- A trama "Zeca é traidor" é uma escolha desta missão (ele só aparecia como cameo); o histórico anterior não foi inventado além do que o cadastro já dizia.

Nenhum requisito obrigatório ficou sem evidência; as pendências acima são declaradas.

## Correção posterior

A pedido do usuário, as pistolas dos agentes passaram a ser seguradas pelas mãos (braço, mão e arma na mesma pose; ver `validation/visual-review.md`). O MP4 foi renderizado de novo, as revisões visual e sonora foram repetidas e a validação completa rodou novamente (checks oficiais e complementares passaram); o SHA-256 atual está em `VALIDATION.md`.
