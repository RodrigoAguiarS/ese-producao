# Revisão final — Capítulo 1 (entrega)

## O que inspecionei no arquivo final

- `eldoria-capitulo-01.mp4`: 14 quadros extraídos **do próprio MP4** com FFmpeg (2, 15, 27, 38, 46, 58,9, 68, 75, 81, 83,6, 87, 91,5, 95, 99,6 s → `stills/final/mp4-sheet.jpg`), vistos nesta sessão. Batem com as provas: Chama no santuário, forja ao entardecer, lua vermelha com a fala científica, mapa com fendas, batalha com "SEM EFEITO!", proteger com retrato de dor e HP 27/40, colina com HP 6/40 e "Moradores salvos: 12/12", cripta com a espada, agarre com o clarão dourado, frente dourada no mapa (poster), as três vinhetas, a caixa de ouro de Ignira, busto de Kael abaixo da pergunta, vinheta oficial estável no último quadro.
- Checks oficiais (`validation/integration-checks.json`, `technical-checks.json`): todos aprovados — 1080×1920, 30 fps, H.264, AAC 48 kHz, 100,000 s, 10 cenas e 10 capítulos, vinheta em t0 = 97 s, decodificação integral, **blackdetect sem quadro preto**, **−16,0 LUFS**, **TP −1,3 dBTP**, assinatura da vinheta −19,4 dBFS contra fala p95 −13,7 dBFS, voz termina 2,03 s antes da assinatura, legendas sincronizadas (desvio máx. 0,030 s em 15/15), último quadro estável com logotipo e botão, pergunta visível antes da vinheta.
- Checks do episódio (`VALIDATION.md`, `validation/extra-checks.json`): 19/19, incluindo silêncio digital em 80,0–80,6 s, música zerada na hesitação, determinismo, luma mínima 25,0 em 3000 quadros, provas atuais por hash.
- ASR final (`validation/full-transcriptions.json`): sem falas inventadas nos trechos quietos (o risco de LRA alto não se materializou). Divergências do reconhecedor, conferidas contra o roteiro e as tomadas: "recou" (recuou), "igneira" (Ignira; a tomada isolada foi reconhecida como "Ignira"), na mix "tempo" (templo) e "e cresceu" (escureceu) — na voz isolada essas duas saem certas. A fala científica sai inteira e correta nas duas transcrições.

## Ciência e narrativa

A única afirmação real (cena 3) corresponde a `FACTS.md` F1 (NASA, página lida integralmente) e chega ao espectador na voz e na legenda; a seguinte separa a ficção ("Mas, nesta noite…"). A compressão do eclipse em segundos é ilustração, não afirmação.

## Estilo, originalidade, continuidade

Três+ técnicas características visíveis (troca de paleta por tabela, cor protegida com match cut na mesma posição de tela, encounter swirl, UI como narração com cursor que hesita, frente dourada por Bayer). Teste dos seis aspectos: 5 diferem do demo, trilha parcial (TREATMENT §13). Bíblia, referência visual (folhas de modelo + motor com hashes) e continuidade gravadas em `../eldoria-temporada/`.

## Limitações e pendências (não escondidas)

1. **Nenhuma audição humana.** Mix avaliada só por medições, espectrogramas e ASR. Recomendo ouvir no celular antes de publicar, em especial o equilíbrio dos blips e a voz de Ignira com eco.
2. O destino de Odrin não foi mostrado (registrado como fio aberto em `CONTINUIDADE.md`).
3. Sprites de 28 px ficam pequenos na batalha vertical; a atuação está nos retratos.
4. Na `comparacao.jpg` os rótulos ficam na base de cada célula; conteúdo correto.
5. Vozes por Edge TTS (serviço online, termos da Microsoft) — ver `CREDITS`.

## Pendência aberta em 2026-11-10 (revisão posterior à entrega) — RE-RENDER NECESSÁRIO

Ao reanalisar o MP4 entregue (quadros a cada 2 s e recorte em resolução cheia aos 9 s, `../../logs/analise-eldoria-01/`), o subtítulo do título aparece **sem acentos**: "CAPITULO 1" e "A NOITE EM QUE O CEU SANGROU" (o roteiro e o `say()` dizem CAPÍTULO e CÉU). Causa: em `serie/font.js` o acento das maiúsculas fica 3 px acima da capital (`dy: -3`), e o laço de `src/film.js` (linha 52) que copia essa linha para o framebuffer só copiava a partir de `y`, cortando o acento; o fundo de tinta também começava em `y - 1`. O título grande (`bigText`) não tem o problema ("ÚLTIMA" sai certo). Readcheck não pega isso porque confere o texto declarado, não os glifos.

Correção aplicada só em `src/film.js` (linhas 52 e 54, quebras CRLF preservadas): cópia a partir de `y - 3`, fundo de tinta a partir de `y - 4`, caixa de leitura `capitulo` de 106/26 para 104/28. Conferida em Node com a fonte e o framebuffer reais (os acentos de Í e É agora entram). Nada mais mudou: fonte da série, timeline, voz e mix intactas.

**A entrega acima ficou desatualizada:** o MP4 atual ainda tem o defeito. Re-executar no Windows `.\ese.ps1 run eldoria-capitulo-01 validate`, inspecionar de novo as provas (cena 1, 6,6–11,9 s) e renovar visual-review, audio-review (se o runner pedir) e deliver com inspeção real.

### Atualização (mesma madrugada): falas alteradas a pedido do usuário

Além do acento, o roteiro mudou (profecia no lugar da fala científica, nova fala de Ignira, 102 s; detalhes em `TREATMENT.md` §15). Isso invalida a direção e tudo depois dela. Sequência no Windows: conferir o tratamento e `approve direction`, depois `run … validate` (voz nova só para l04, l05, l06 e s00; as demais tomadas vêm do cache), inspecionando provas, mix e MP4 antes de cada aprovação. Cópia dos arquivos anteriores: `../../logs/analise-eldoria-01/antes-da-profecia/`.

## Entrega renovada — 2026-11-10, 04:11 (pendências acima resolvidas)

O MP4 atual (102,000 s, 1080×1920, 30 fps, H.264 + AAC) substitui o de 100 s. Inspeção nesta sessão:

- Quadros extraídos **do próprio MP4** (8,9 · 22,5 · 26,5 · 33,5 · 91,3 · 93,8 · 96,8 · 101,5 s → `../../logs/analise-eldoria-01/mp4-final.jpg`): título com "CAPÍTULO 1 / A NOITE EM QUE O CÉU SANGROU" acentuados; "Então a lua cheia escureceu… e começou a sangrar."; "Dizia a profecia: quando a lua sangrar, a chama dormirá…"; "E, nesta noite, o vermelho escorreu do…"; caixa de ouro de Ignira com "…e um" (retrato decidido) e "Kael. Eu" (retrato de espanto); pergunta com o busto abaixo; vinheta com logotipo e INSCREVA-SE no fim.
- Checks oficiais 34/34: −16,0 LUFS, TP −1,3 dBTP, sem quadro preto, legendas sincronizadas (desvio máx. 0,030 s em 16/16), voz termina 1,77 s antes da assinatura (99,35 s), vinheta −20,2 dBFS contra fala p95 −13,7, pergunta visível antes da vinheta. Checks do episódio 19/19.
- ASR final (voz e mix): texto completo e na ordem. Divergências conferidas contra o roteiro: "Dizia profecia" e "E um ferreiro acordará" (o "a" se funde na fala corrida, nas duas transcrições); "igneira" (Ignira, como antes); só na mix "sandrar" (sangrar; na voz isolada sai certo), "lamina", "tempo" (templo).
- Ciência: nenhuma afirmação real no roteiro (exceção da série registrada no manifesto e no FACTS).

Limitações que continuam: **sem audição humana** (ouvir no celular antes de publicar, em especial a profecia e as duas falas de Ignira com eco); destino de Odrin em aberto; sprites pequenos na batalha.

## Entrega v2 — 2026-11-10, 10:02 (falas l07, l11, l12 e s00 reescritas pelo usuário)

MP4 renderizado de novo (sha256 `2b6a38d756c3…`, 102,000 s, 1080×1920, 30 fps, H.264 + AAC). Cenas, sprites, animações e cenários **não foram alterados** (hashes de `src/` iguais); mudaram só a narração dessas quatro falas, a mix e as caixas de texto. Inspeção nesta sessão:

- Quadros extraídos **do próprio MP4** em 39,6 · 74,5 · 76,6 · 83,6 · 92,3 · 94,8 s: "Fendas se abriram, e delas / surgiram os Espectros da Noite." completa; l11 completa em **4 linhas** ("Entre as ruínas do templo, Kael / encontrou uma espada ancestral, / que começou a brilhar / intensamente."); aos 74,5 s, durante a descida da câmera, a caixa cobre a base do pedestal e só o topo da espada aparece; aos 76,6 s a espada com a brasa e Kael ficam inteiros acima da caixa; "Sua luz explodiu e eliminou os / espectros." sobre a frente dourada com os Rasgados se desfazendo; caixa de Ignira com "…e um novo herói su" (digitando) e depois "Kael. Eu sou Ignira." completa. Isso fecha a limitação da revisão visual (l11 sem quadro na amostra fixa).
- Checks oficiais 34/34: −16,0 LUFS, TP −1,3 dBTP, sem quadro preto, legendas sincronizadas (desvio máx. 0,020 s em 16/16), voz termina 1,77 s antes da assinatura; voz isolada × roteiro 0,998; mix × voz 0,995. Checks do episódio 19/19.
- ASR final: as quatro falas novas saem certas na voz e na mix ("surgiram os espectros da noite", "Kael encontrou uma espada ancestral, que começou a brilhar intensamente", "Sua luz explodiu e eliminou os espectros", "E um novo herói surgirá"). Divergências nas falas que não mudaram, as mesmas de antes: "igneira", "Dizia profecia" e, só na mix, "sandrar", "lamina", "tempo".
- Decisões do usuário registradas: narração diz "Espectros da Noite" e a janela da cena 5 continua "Rasgados surgiram!"; "brilhar intensamente" adianta o brilho que na imagem é só a brasa (o clarão é na cena 9).
- Arquivos: resultado copiado para `video-v2.mp4` e `video-v2.srt`; `eldoria-capitulo-01.mp4` e `.srt` restaurados a partir de `v1-original/` (cópia da versão anterior, com `lines.json`, `timeline.json`, `outro.json`, `events.json` e `audio/`). Backup oficial anterior à mudança em `backups/`. Com o original restaurado, `status` passa a mostrar `master`/`subtitles` como alterados: esperado; os demais arquivos de trabalho (falas, timeline, áudio) estão na versão v2.

Limitações: **sem audição humana** — ouvir as quatro tomadas novas no celular antes de publicar.
