# Revisão final — Missão 05: O Código do Destino

Arquivo inspecionado: `gta6-pixel-missao-05.mp4` (SHA-256 em `VALIDATION.md`). `ffprobe`: h264, 1080×1920, SAR 1:1 / DAR 9:16, 30/1 fps, 81,9997 s (82,000 s no áudio), faixa AAC e **10 capítulos**. Checks complementares 46/46; checks oficiais 31/34, com as três reprovações **previstas e declaradas** do episódio especial (duração 60–70 s, "exatamente oito cenas", "oito capítulos"), todas substituídas por checks equivalentes (75–85 s, 10 cenas contíguas, 10 capítulos) que passaram. Antes de produzir, o MP4 da Missão 04 foi medido com `ffprobe` (h264, 1080×1920, 9:16, 30/1, 64,000 s).

## O que foi inspecionado de fato

- **Imagem:** `validation/final-sheet.jpg` (41 quadros extraídos do MP4 final, 0–81,95 s): torre, elevador e corredor, monitores, revelação de Zeca com o cartão, diagrama, fotografia/simulação, alarme, núcleo, clarão e silêncio, previsão inválida, praça apagando, cidade final, pergunta e vinheta. Sem barras pretas, sem texto cortado nos quadros vistos, sem quadro preto acidental (medido: fração máxima de pixels escuros antes da vinheta 0,07 %). Também vi `poster.jpg` indiretamente pelos quadros (não abri o arquivo separado).
- **Fala e mix:** `validation/full-transcriptions.json`: voz isolada com similaridade 0,994 e mix pós-AAC 0,992. O ASR escreve "isse"/"IC" para o "E Se" falado do convite, e o "?" da pergunta final é perdido; nenhuma frase foi alterada para agradar o reconhecedor (a única reformulação, "o traiu" → "traiu Beto", foi anterior e documentada).
- **Continuidade:** HUD da Parte 1 com ¢ 0120, relógio 00:01 → 00:27, Beto, Zeca (boné, bigode), Corvos com arma na mão, maleta, fotografia 05:52, Torre Meridiana; os MP4 das partes 1–3 e das Missões 01–04 têm o SHA-256 conferido contra o VALIDATION.md de cada um (check passou).
- **Respostas da trama na tela:** observador = Zeca, "SUPERVISOR DO EXPERIMENTO."; método ("SITUAÇÃO PLANEJADA"); "ALVO 003 / PESSOA COMUM / TESTE DE CONTROLE"; "GERADA PELO SISTEMA / SIMULAÇÃO"; "PREVISÃO INVÁLIDA."; "MISSÃO CONCLUÍDA."
- **Ciano e coral (pixels no MP4):** ciano 7.308 (torre), 540 (corredor), 6.792 (olhos de Zeca, tolerância maior), 9.144 (diagrama), 7.776 (núcleo), 15.516 (desligamento) e 0 na cidade final; coral entre 468 e 6.120 px nos quadros com Beto.

## Limitações e avisos

- **Sem escuta humana.** Mix, sirene, desligamento e bit-crush foram avaliados só por medição e ASR; escutar no celular antes de publicar é recomendado. A música cai ≈ 6 dB da cena 7 para a 8 e ≈ 15 dB antes da revelação (medido); não ouvi o efeito.
- O check de movimento contínuo passou com **margem mínima** (menor média 0,051 contra limite 0,05), no fim da cena 10, graças às luzes de aviões e às nuvens; a cena final é visualmente quieta.
- Fraquezas visuais em `validation/visual-review.md` (base do quadro vazia, braço do botão em traços simples, rotação da silhueta discreta, mosaicos 1, 2, 4–9 não abertos).
- **Desvios do pedido:** cena 10 em madrugada, não amanhecer (cronologia já produzida); câmera da cena 1 desce (não sobe); panorama da cena 10 em quadro fixo; 82 s (dentro de 80 ±5).
- A revelação "Zeca era o supervisor" e as respostas sobre o Oráculo são escolhas desta missão dentro do que o cadastro permitia; o destino de Zeca e o criador do Oráculo ficam em aberto de propósito.

Nenhum requisito obrigatório ficou sem evidência; as pendências acima são declaradas.
