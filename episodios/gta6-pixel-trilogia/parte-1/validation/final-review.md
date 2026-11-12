# Revisão final — Parte 1 (MP4 entregue)

Inspeção real, feita pelo agente sobre o arquivo final `parte-1.mp4` (SHA-256 em `VALIDATION.md`): folha com 36 quadros extraídos do próprio MP4 (`validation/final-sheet.jpg`, de 0 a 63,95 s), `poster.jpg`, medições do ffmpeg e relatórios de validação.

## O que foi observado

- Duração 64,000 s; 1080×1920; H.264 a 30 fps; AAC 48 kHz; 1920 quadros decodificados sem erro. Loudness integrado medido no arquivo: **−15,9 LUFS**, true peak **−3,9 dBFS** (alvo do canal −16 LUFS / ≤ −1 dBTP).
- Sequência observada nos quadros do MP4: quarto de Beto com TV em estática e relógio 21:47 → cartucho com a etiqueta "NÃO JOGUE À NOITE" → falha de boot e ampliação do título por mosaico → título PORTO CORAL → mapa de cima (FAROL, PRAIA DO SOL) → direção pela orla com HUD, rádio e a janela de ROM que estoura em ciano → quiosque e janela de missão → píer à noite com o relógio 21:47 em ciano e o relógio do quarto na miniatura → farol, silêncio, janela de arquivos com "SALVO: AMANHÃ" → quarto de costas com colapso de paleta e a mensagem "PARTE 2 / A CIDADE DOS SEGREDOS" → pergunta final → vinheta oficial com o último quadro estável (logotipo + INSCREVA-SE + sino).
- Transcrição final por ASR da voz isolada e do mix pós-AAC: similaridade 0,98 com o roteiro; o reconhecedor trocou "sopra o" por "sopro" (homófono para ele).
- Checks oficiais da vinheta (integração e layout): 34/34. Complementares do episódio: todos aprovados (`validation/extra-checks.json`), incluindo escala ×6 uniforme, paleta indexada, determinismo, silêncio real, cores protegidas medidas em quadros do MP4 e documentação da trilogia.
- `readcheck` aprovado; legendas `.srt` em 9 cues, nenhuma < 1,8 s.
- Ciência/ficção: o único fato (cartuchos de até ~6 MB) está em `FACTS.md` com fonte lida; a premissa fictícia é marcada na fala ("inventada") e Porto Coral não usa nenhum ativo de GTA.

## Limitações e pendências (não aprovadas por checks)

- **Nenhuma audição humana foi feita** (nem em celular): equilíbrio subjetivo, timbres do chiptune, pronúncia exata de "sopra" e conforto do eco **não foram avaliados**. Recomenda-se escutar em celular antes de publicar.
- 30 fps em vez dos 24 fps do STYLE (exceção por vinheta/validador oficiais); decisão do usuário registrada como pendente em `VALIDATION.md` e `episode.json`.
- O vídeo não foi assistido em tempo real com som pelo agente; a inspeção foi por quadros, tiras de 0,2 s e medições.
- Fumaça e lava não se aplicam. Fatos além do tamanho do cartucho não são afirmados.
