# Revisão final — Parte 3: A Última Missão

Arquivo inspecionado: `parte-3.mp4` (SHA-256 em `VALIDATION.md`), 64,000 s, 1080×1920, 30 fps, H.264/AAC. Checks oficiais 34/34 e complementares 39/39 (relatórios em `validation/`).

## O que foi inspecionado de fato

- **Imagem:** `validation/final-sheet.jpg` (36 quadros extraídos do MP4 final, de 0 a 63,95 s), incluindo a transição por mosaico em 40 s, o quarto até 60 s, o início da vinheta em 61,6 s e o último quadro estável (logotipo oficial, botão INSCREVA-SE). Pergunta final legível e sem cortar o quarto; legendas dentro da zona segura; nenhum quadro preto acidental (check medido).
- **Fala e mix:** `validation/full-transcriptions.json`: voz isolada e mix pós-AAC com similaridade 0,993 e 0,992 em relação ao roteiro. Divergências do mix: a voz de rádio de Marina ("Se salvar por cima, o amanhã…") foi transcrita com "ou amanhã" no lugar de "o amanhã" (filtro de rádio e chiado), e o ASR escreveu "Ilha" com maiúscula. Nada altera o sentido e nenhuma frase foi alterada para agradar o reconhecedor.
- **Fecho:** coral presente até o último quadro de jogo (Beto), ciano ausente depois da inundação (medido em 44,3, 50,0 e 52,5 s: 0 pixels), dominante resolvida (E7 → Am conforme a partitura exportada), cartucho guardado, pergunta e convite oficiais.

## Limitações e avisos

- **Sem escuta humana.** Nenhuma audição em celular ou fone foi feita; mix, voz de rádio e o bit-crush do colapso foram avaliados só por medição e ASR. A escuta continua recomendada antes de publicar.
- O colapso musical é perceptível sobretudo no último degrau: pela medição, o RMS da música cai só ≈ 0,3 dB nos dois primeiros degraus (o baixo domina) e ≈ 1,2 dB no terceiro, antes do silêncio do quarto degrau.
- Fraquezas visuais descritas em `validation/visual-review.md` (Beto pequeno no quarto, metade inferior vazia em cenas 3, 6 e 8, créditos de Cida e Tonico pouco legíveis).
- Tiras `mosaico-1..6`, `relogio-parado`, `cartao-arquivo`, `escolha` e `vinheta` geradas mas não abertas individualmente.
- 30 fps (exceção confirmada pelo usuário na Parte 1), −16 LUFS e demais exceções em `episode.json`.

Nenhum requisito obrigatório ficou sem evidência; as pendências acima são declaradas, não ocultas.
