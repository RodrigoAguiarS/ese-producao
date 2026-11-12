# Revisão final — entrega

## Rodada 2 (2026-11-11, pedido do usuário: ruídos no início)

- Novo MP4: sha256 3f2694fa39b744b9bfd51143789ced25d674b634001b014bd120781cb1f6c1e5. Imagem idêntica (contact sheet, eventos e timeline byte a byte iguais); só o áudio mudou.
- Removidos: chiado granular (cenas 1, 2, 4), cigarra de ruído (cena 3), spray de tinta (cena 4), whoosh de ruído nos saltos de velocidade; vento do início e da cena 5 mais grave e baixo. Medições antes/depois em `validation/audio-review.md` (agudos da ambiência −15 a −25 dB; ambiência sob a primeira fala de −18,3 para −28,6 dB).
- Mix final pós-AAC: nos intervalos sem fala do início, energia acima de 2,5 kHz entre −45 e −77 dBFS (pássaros e notas da trilha).
- `validate` refeito: 34/34 oficiais (−16 LUFS, true peak ≤ −1 dBTP, blackdetect, mix ≈ voz) e 31/31 do episódio. ASR final da mix continua reproduzindo o roteiro (mesmas divergências do reconhecedor).
- Sem audição humana: a correção seguiu a descrição do usuário e as medições. Pedido ao usuário: ouvir os primeiros 30 s de novo.

## Rodada 1

Arquivo: `dia-tivesse-48-horas.mp4` (sha256 8d0f0ff26fb6a54c36fdaf42a8f1565272ce6bc941e7a6dc60af4f0fe368b355), 1080×1920, 30 fps, H.264 + AAC 48 kHz, 111,0 s, 10 capítulos = 10 cenas, vinheta oficial em 108–111 s dentro da cena 10. Estilo `tilt-shift` (Tilt-Shift Miniature).

## Verificações executadas

- `validate`: **34/34 checks oficiais** (`validation/integration-checks.json`: formato, duração, cenas, capítulos, vinheta, decodificação integral, blackdetect sem quadros pretos, −16,0 LUFS, true peak −1,3 dBTP, narração antes da assinatura com folga de 0,75 s, mix ≈ voz isolada 0,998, voz ≈ roteiro 0,993, SRT = roteiro, sincronia das legendas com desvio máx. 0,000 s em 20/20, último quadro estável com logo e INSCREVA-SE, zonas do Shorts) e **31/31 checks do episódio** (`validation/extra-checks.json`, `VALIDATION.md`), incluindo coerência dos números da narração com `validation/fisica.json`, determinismo, provas atuais e 7 checks da thumbnail.
- Inspecionei 14 quadros extraídos do próprio MP4 (`stills/final/mp4/sheet.jpg`: 0,5 / 2 / 12 / 22,5 / 38,5 / 47 / 58 / 66 / 72,5 / 81,2 / 86,8 / 97 / 104,5 / 110,9 s): praça em tempo real, cidade com o Sol de 24 h, deserto com rack, elipses legíveis, sombra de nuvem, píer com a placa da maré, noite com rastros, girassóis, mergulho, pessoa na janela em tempo real, segunda aurora, pergunta e último quadro da vinheta. Correspondem às provas aprovadas.
- ASR final (`validation/full-transcriptions.json`): a mix pós-AAC reproduz o roteiro inteiro, inclusive "21 quilômetros", "seriam uns 5", "Coriolis", "26 horas", "12 e meia", "15 dias", "182", "24 horas e 11 minutos", "48 horas", "23 horas e meia", "5 bilhões de anos" e a pergunta final. Divergências só do reconhecedor: "ecuador" por "equador"; na voz isolada "seria um 5" (a mix acerta "seriam uns 5"); pontuação de "No interior dos continentes, mais. Perto do mar". Nenhum termo científico encoberto.
- `readcheck` oficial aprovado; legendas como placa de logradouro dentro das zonas seguras.

## Ciência e narrativa

- Premissa fictícia dita na voz ("uma Terra que sempre girou assim"); cálculos simples apresentados como estimativa ("uns cinco", "cerca de"); resultados de modelos com "Modelos indicam"; extrapolação do ritmo atual com "No ritmo atual" e "uns". Fontes, alcance da leitura e limites em `FACTS.md`.
- Exagero das elipses declarado na tela ("ACHATAMENTO EXAGERADO 100×"). Marés, nuvens e Sol são ilustrações, não simulações (registrado em FACTS e na revisão visual).

## Conformidade com o pedido

- Tema, roteiro criado a partir do tema, estilo automático escolhido pelo catálogo e pelo histórico (difere de hologram-hud e pixel-rpg dos dois episódios anteriores; nunca usado no canal), STYLE.md lido inteiro, tratamento com três estruturas escrito antes do demo.
- 111 s (90–120), 10 cenas, 9:16, vinheta nos últimos 3 s sem cena extra, pergunta final antes da vinheta.
- Lemo intocado (somente leitura). Episódios anteriores preservados. Nada baixado além das buscas de pesquisa.

## Thumbnail

- `thumbnail.jpg`, 1080×1920 (mesmo formato do vídeo), JPEG q95, renderizada pela página do episódio (`index.html?thumb=1` → `renderThumb`, `tools/thumbnail.mjs`): recompõe o plano-sistema da cena 2 (cidade inteira, praça do relógio de 48 h, Sol de tarde) com a mesma cidade, lente e céu. Nada que o vídeo não mostre.
- Texto: "E SE" em destaque amarelo + "O DIA TIVESSE / 48 HORAS?", exatamente o título do episode.json, em Barlow Condensed na placa azul de logradouro das legendas, de y 280 a 734.
- Logo oficial (`{lib}/assets/branding/logo-ese.png`, sem alteração): 162 px (15 %), margem 54 px (5 %), canto inferior direito; posição conferida no layout e medida em pixels (anel ciano, ±4 px).
- Inspeção: vi a imagem em tamanho cheio; contraste do título reduzido a 270 px medido (check aprovado); sem artefatos.

## Limitações que permanecem

- **Sem audição humana**: o som foi avaliado por medições, espectrograma e ASR. Ouvir no celular antes de publicar (tape-stop em 79 s, tique do relógio na cena 9, pad sob a pergunta).
- Cena 8 (girassóis) é a menos rica visualmente; o caminhão da cena 3 é pequeno no vertical; a geada da cena 7 é discreta.
- Exceções registradas em `episode.json`: 30 fps (vinheta), −16 LUFS (canal), referências de mix do canal, Barlow Condensed/JetBrains Mono no lugar de Overpass (não estava no disco), vinheta sem convite falado (precedente do canal).
- MP4 com bitrate alto (272 MB) herdado do render da biblioteca; o master copia o vídeo sem recodificar.
