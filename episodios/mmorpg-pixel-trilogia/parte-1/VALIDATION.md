# Validação — v3 Shorts vertical, arte v2

**35/35 verificações técnicas aprovadas. Entrega 1080×1920, 9:16.**

MP4 canônico: parte-1.mp4. Exportação idêntica para visualização: parte-1-shorts.mp4.
SHA-256: 22d01eacdeb3d0a8dd7f11c7c23882b03f771d93a93862477471011e904c8816
Duração real 67,750s; H264, 1080×1920, 24fps, 1.626 quadros, AAC estéreo 48kHz; oito cenas/capítulos; −14,0LUFS e true peak −1,3dBTP. MP4 canônico: 14.394.611 bytes.

## Correção solicitada

O usuário pediu o formato de Shorts igual aos demais vídeos. A v3 substitui o aspecto horizontal anterior e mantém arte v2, personagens, roteiro, áudio, duração, 24fps e −14LUFS. Decisão explícita em sources/decisao-shorts-v3.md. A versão horizontal está preservada em archive/horizontal-v2; não é a entrega vigente.

A composição foi refeita em framebuffer 180×320, escala inteira ×6. Cenas, câmeras, personagens, duelos, menu de classes e inventário foram reposicionados. Cenários/chão continuam pelo quadro; não há MP4 horizontal esticado, vídeo anterior encolhido entre faixas ou fundo desfocado. Legendas com retratos e quebras curtas acima da interface inferior; vinheta oficial em seu layout vertical nativo.

## Evidências reais

- ffprobe: 1080×1920, 24/1fps, duração 67,750s, oito capítulos. Decodificação integral sem erros e blackdetect sem quadros pretos.
- Page-check: determinismo em ordem inversa, paleta ≤32 cores, blocos inteiros 6×6 e textos nas zonas seguras dos Shorts. Framebuffer 180×320 confirmado nas amostras.
- Readcheck oficial aprovado. Duas imagens por cena, três style frames, tiras a 0,2s de combates/tremor/abertura inteira e inspeção de leitura em 270×480.
- Layout oficial da vinheta: **3/3 elementos aprovados** (logo, botão e sino), sem distorção e dentro das zonas seguras. Encerramento em 64,75–67,75; última fala termina em 62,8305, antes da assinatura em 65,10.
- Cinco stems 67,75s, PCM24/48kHz estéreo, finitos/sem clipping; audio-check sem avisos. Voz e mix PCM preservam exatamente os hashes da v2; mudança visual apenas. Música −20dB, efeitos −15dB, ambiência −22dB relativos à voz na fala.
- ASR por tomada e pós-AAC conferidos; 13 cues sem sobreposição e com permanência mínima. Exceção do reconhecedor E SE/IC já diagnosticada. Sem nova audição presumida.
- MP4 final medido em −14,0LUFS, TP −1,3dBTP. Último quadro e folha de quadros extraídos do MP4 abertos e conferidos; encerramento estável.

Relatórios: technical-checks.json e extra-checks.json (35 checks com evidências/hash), page-checks, readcheck, proof-index, audio-checks, full-transcriptions, layout-official e reviews visual/sonoro/final em validation/.

## Verificadores oficiais e limites

O formato vertical agora corresponde ao padrão do canal. FPS24 e −14LUFS continuam preservados pela decisão anterior de prioridade ao estilo, em vez de 30fps/−16LUFS fixados no verificador antigo. Os resultados originais foram preservados. O validador de integração mantém o problema de extrair apenas os últimos 40ms a 24fps, antes de publicar o JSON final; a interrupção e suas linhas PASS/FAIL reais permanecem em integration-official.log/integration-checks.json com completed=false. Os checks finais de imagem foram medidos pelo perfil da v3. Não há alegação de aprovação integral desse verificador antigo, nem modificação no Lemo.

Escuta humana e reprodução contínua com som não foram realizadas; limitação herdada, não mascarada por ASR ou medidas. A inspeção visual foi de quadros e tiras reais, incluindo os extraídos do MP4. A leitura reduzida foi refeita no formato vertical e ficou reconhecível/legível na imagem 270×480 consultada.

Continuidade narrativa preservada em CONTINUIDADE-FINAL.md. Partes 2 e 3 continuam somente em planejamento; não foram renderizadas. Código, fontes, relatórios e documentos de continuidade acompanham o episódio.