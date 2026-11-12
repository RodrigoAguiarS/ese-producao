# Revisão final — Parte 2 (MP4 entregue)

Inspeção real, feita pelo agente sobre o arquivo final `parte-2.mp4` (SHA-256 em `VALIDATION.md`): folha com 36 quadros extraídos do próprio MP4 (`validation/final-sheet.jpg`, de 0 a 63,95 s), `poster.jpg`, medições do ffmpeg e relatórios de validação.

## O que foi observado

- Duração 64,000 s; 1080×1920; H.264 a 30 fps; AAC 48 kHz; 1920 quadros decodificados sem erro. Loudness integrado medido no arquivo: **−15,9 LUFS**, true peak **−3,9 dBFS** (alvo do canal −16 LUFS / ≤ −1 dBTP). Correção: o relatório sonoro cita −14,9 LUFS para a mix pré-master; a medição final da mix ficou em −15,0 LUFS (loudnorm) — a diferença de 0,1 dB não muda nenhuma conclusão.
- Sequência observada nos quadros do MP4: mapa noturno com a rota e a janela "PRÓXIMO DESTINO" + chip ARQUIVO 01 → fliperama e zoom da tela da máquina → torre da antena e janela de rádio com horas em ciano → avenida com figurantes seguindo Beto, caixas de Dona Cida e Seu Tonico → redemoinho → galpão e "ITEM OBTIDO / CRACHÁ AMARELO" → quarto em inclinação com a chuva, relógio e TV em ciano → casa de Marina, fala de Beto, fita "A CIDADE FOI FEITA PARA ESPERAR ALGUÉM" com retrato → cais com ilha em ciano, janelas de arquivo e rádio, palette da pré-alvorada → pergunta final → vinheta oficial até o último quadro estável (logotipo + INSCREVA-SE + sino).
- HUD: SEGREDOS 0→5 e ATENÇÃO 0→3 sem nunca descer; relógio 23:40 → 03:58 só cresce.
- Transcrição final por ASR da voz isolada e do mix pós-AAC conferida pelo `final-asr`; o reconhecedor trocou "parece prever" por "parece previr" e o convite "E Se" por "IC" (o mesmo texto falado `say` da Parte 1); sem audição humana, a pronúncia exata não foi confirmada subjetivamente. A voz de rádio de Marina foi transcrita corretamente ("Beto, termine o jogo antes do amanhecer").
- Checks oficiais da vinheta (integração e layout): 34/34. Complementares: 36/36 (incluindo determinismo em ordem inversa, blocos 6×6, paleta, silêncio real, readcheck e cores protegidas medidas no MP4).

## Limitações

- Não vi o filme em movimento contínuo nem ouvi o som; a revisão é por quadros extraídos, medições e transcrição.
- Fraquezas visuais aceitas (listadas em `validation/visual-review.md`): quarto escuro e com metade inferior vazia, tábuas do cais lendo como tijolos na pré-alvorada, carpete do fliperama sem objetos.
- Tiras `mosaico-1..6`, `relogio-ciano`, `voz-marina` e `vinheta` foram geradas, mas não abertas individualmente.
- 30 fps (STYLE 24): decisão do usuário na Parte 1, mantida. Estilo repetido da parte-1: registrado em `exceptions`.
