# Revisão final — E se um buraco negro atravessasse o Sistema Solar?

Inspeção feita pelo agente sobre o arquivo entregue `buraco-negro-sistema-solar.mp4` (SHA-256 em `VALIDATION.md`), `buraco-negro-sistema-solar.srt`, `poster.jpg`, `validation/final-sheet.jpg` (37 quadros extraídos do MP4: 0 a 60 s a cada 2 s, mais 61, 61,6, 62, 62,8 e 63,95 s) e os relatórios `technical-checks.json`, `extra-checks.json`, `integration-checks.json`, `full-transcriptions.json`, `audio-checks.json`.

## Resultado dos checks

- Validadores oficiais da vinheta (integração e layout): 34/34. Complementares do episódio (`tools/validate_extra.py`): 42/42, cada um com evidência medida em `VALIDATION.md`.
- Arquivo: 1080 × 1920, H.264, 30 fps, AAC 48 kHz, 64,000 s, oito capítulos/cenas contíguas, decodificação integral sem erro, blackdetect sem quadros pretos.
- Loudness integrado medido no MP4: −15,9 LUFS (faixa −16,6 a −15,4); true peak −3,1 dBTP; pico de amostra −3,12 dBFS.
- Vinheta oficial em 61–64 s, dentro da oitava cena, com os quatro eventos sonoros; narração termina em 60,62 s (antes da assinatura em 61,35 s); legenda do convite sai em 61,27 s.

## O que foi visto no arquivo final

- Abertura: folha azul com a linha de centro (0,0–1,3 s), cabeçalho letrado, círculo fantasma; carimbo vermelho “MITO” cai sobre as setas de “aspirador cósmico” em ~6,0 s e é a única cor fora do azul fora da vinheta; o vermelho não reaparece nas cenas 2–7 (medido: fração de pixels vermelhos < 5×10⁻⁴).
- Cenas 2–7: equivalência de gravidade, balões 1–4 (massa, velocidade, trajetória, distância), planta com intruso e gráfico de desvio, cometas desviados e gráfico e × q, carta celeste com a lente e o sistema interno em desordem, maré e escala (Sol, horizonte, oito planetas), carta com anel de Einstein aceso (cena 7).
- Cena 8: prancha inteira sobre a mesa com a pergunta da vinheta; as luzes se apagam gradualmente; a vinheta ocupa os últimos 3 s e o último quadro (63,95 s) é estável, com botão INSCREVA-SE e sino.
- Poster (`poster.jpg`, plano-assinatura da cena 7) conferido: título, precedente real, aviso “NENHUM conhecido está perto”, carta com lente e anel.
- SRT: 12 cues sem sobreposição, todos ≥ 1,8 s (11 notas de legenda mais a pergunta, que também está no SRT; na imagem a pergunta é exibida pela vinheta oficial e não por nota).

## Limitações e pendências (explícitas)

- **Audição humana não realizada** (nem em celular): timbres, equilíbrio percebido, naturalidade da síntese barroca e do foley não foram avaliados por escuta. É a principal pendência recomendada; as medições estão em `audio-review.md`.
- **ASR final** (`full-transcriptions.json`): a transcrição da voz isolada e da mix pós-AAC não reproduz “E SE...?” (ouve “IC”) e omitiu um “a” em “gravidade é a de” — divergências do reconhecedor, já documentadas pelo componente oficial; as tomadas passaram individualmente (similaridade 1,0). Não se alterou o texto para satisfazer o ASR.
- Nas cenas 2–7 há ~0,4–0,8 s no início de cada cena em que a folha está quase vazia enquanto o novo número de figura é riscado e escrito e o contorno do visor é traçado: é a ordem de desenho do estilo (draw-on), não quadro vazio acidental; ainda assim, o corte para uma folha quase vazia é perceptível nos quadros 8,0 s e 18,0 s do final-sheet.
- No plano geral da cena 8 (a partir de 53,59 s) os textos da prancha ficam ilegíveis por desenho (zoom 0,33), e ficam fora das conferências de tamanho (≥ 20 px) e margem; a legibilidade ali recai na pergunta da vinheta e na legenda do convite.
- Cena 5: o sistema interno tem visor pequeno e a leitura do desfecho é pelas trilhas; ficou assim por limites de enquadramento junto às notas.
- Ciência: as figuras das cenas 3, 4 e 5 vêm de integrações newtonianas planas, um caso por cenário (seed 11), rotuladas “esquema ilustrativo”; outras fases dariam outros desfechos. A ruptura por maré na cena 6 é desenho ilustrativo. A fonte de cada número está em `FACTS.md`. Nada afirma Sol destruído, planetas sugados de uma vez ou Terra necessariamente ejetada.
- Divergências registradas no manifesto para decisão do usuário: 30 fps no lugar de 24 fps do STYLE (exigência da vinheta e do validador oficiais; STYLE e validador não foram alterados); −16 LUFS no lugar de −14; legendas na zona segura do canal.
- Tamanho do arquivo: ~177 MB (ruído do papel procedural eleva o bitrate do encoder do render compartilhado; não alterado).
- Biblioteca Lemo-Opuscar: somente leitura; nenhum arquivo dela foi alterado; os dois episódios anteriores e os demais episódios do projeto não foram tocados.

## Decisão

Entrega tecnicamente conforme (34/34 e 42/42), com a audição humana e as limitações acima pendentes e explícitas.
