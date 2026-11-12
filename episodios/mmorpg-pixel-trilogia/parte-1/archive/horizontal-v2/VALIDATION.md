# Validação — Parte 1, arte v2

**MP4 renderizado e verificações técnicas do perfil pixel-rpg-native aprovadas: 33/33.** A escuta humana e a reprodução contínua com som não foram realizadas; portanto a revisão audiovisual subjetiva não está concluída. Isso não impede disponibilizar o arquivo, mas não equivale a aprovação subjetiva integral.

Vídeo: G:\ese-producao\episodios\mmorpg-pixel-trilogia\parte-1\parte-1.mp4
SHA-256: 804ecd36872517209cc8690c4b8bde2e7789b2779fe8c516d7b9610ef24b1371
Duração medida: **67,750s**. H.264, **1920×1080, 24fps**, 1.626 quadros, AAC estéreo 48kHz. Oito cenas/capítulos. Loudness final **−14,0LUFS**, true peak **−1,3dBTP**. Tamanho: 15.134.048 bytes.

## Decisão aplicada

O usuário resolveu expressamente os conflitos em favor do estilo obrigatório e pediu fantasia medieval detalhada, com cenários ricos e personagens expressivos. Decisão em sources/decisao-estilo-v2.md, vinculada por hash ao perfil do manifesto. A arte v1 foi rejeitada e preservada somente como histórico. Fonte atual: assets/v2 e tools/build_art_v2.py.

## Evidências técnicas

| Grupo | Resultado / evidência |
|---|---|
| Formato e duração | Medidos por ffprobe; perfil nativo do estilo, 67,75s e oito capítulos |
| Render | 1.626 frames calculados pelo tempo; 24fps; render local em 37,438s, sem relação com tokens |
| Native pixels | page-check: escala 6×6 inteira, até 32 cores narrativas, determinismo em ordem inversa |
| Voz | 13 tomadas verificadas por ASR; diagnóstico e exceção nominal E SE/IC documentados |
| Sincronia | 13 cues, sem sobreposição, hold ≥1,8s e ≥0,6s após fala; desvio máximo de início audível 0,030s |
| Leitura | readcheck oficial aprovado; legenda é caixa no framebuffer, com retrato e fonte pixel |
| Stems | Narração, música, efeitos, ambiência e mix, 67,75s, PCM24/48kHz estéreo; finitos e sem clipping |
| Balanço na fala | Música −20dB, efeitos −15dB, ambiência −22dB relativos à voz em janelas coincidentes; zero avisos do audio-check |
| Silêncios | Dois intervalos de zero real nos stems, incluindo caudas: 35,50–35,95 e 51,75–52,20 |
| Final | Decodificação integral sem erro e sem quadro preto; −14,0LUFS e −1,3dBTP medidos no MP4 |
| ASR pós-AAC | Voz/roteiro ~0,995; mix/voz ~0,997; fala preservada, sem alegar audição |
| Vinheta | Componente e sons originais, 64,75–67,75 dentro da cena 8; voz termina em 62,8305s, antes da assinatura em 65,10 |
| Encerramento real | Último quadro extraído e inspecionado, marca/botão presentes, geometria sem distorção, estabilidade medida |
| Provas | 16 frames de cenas, três style frames, comparações, tiras de combate/tremor/abertura inteira a 0,2s |
| Recursos | 43 arquivos v2 com hashes, rigs de cinco personagens, 20 retratos, criaturas, Fio e cenários em camadas |

Relatórios: validation/technical-checks.json, extra-checks.json, page-checks.json, audio-checks.json, takes-asr.json, full-transcriptions.json, readcheck.json, proof-index.json e os reviews visual/sonoro/final. Extra-checks contém as 33 verificações com evidência e hash do MP4.

## Verificadores oficiais — resultados preservados, sem aprovação fictícia

O preflight original fixa vertical/30fps/−16LUFS. Seus três conflitos permanecem em preflight-official.json; preflight.json registra o perfil autorizado pelo usuário.

O validador de integração intacto executou **28 checks antes de interromper: 26 positivos e dois incompatíveis**, formato e loudness. Ele falha ao extrair o último quadro com `-sseof -0.04`: um quadro a 24fps dura ~0,041667s, e a janela não contém um PTS. Por isso não produz seu JSON final. O log original e a interrupção permanecem em integration-official.log; integration-checks.json transcreve somente as linhas PASS/FAIL realmente emitidas e marca completed=false, sem converter falha em aprovação. Os checks finais de imagem foram executados separadamente no perfil nativo, com extração em duration−0,05s.

O checker de layout de Shorts também foi executado intacto: seus limites verticais rejeitam três elementos no horizontal. layout-official.json preserva esses resultados. A verificação nativa confirma os elementos dentro de 1920×1080 e o logo quadrado, sem distorção. **Não há alegação de aprovação do perfil oficial vertical.** Nenhum arquivo da biblioteca foi alterado.

## Limitações explícitas

- Não houve audição humana, em celular ou outro dispositivo, nem reprodução contínua com som. Timbres, naturalidade e equilíbrio percebido ainda precisam dessa inspeção.
- A caixa de fonte nativa do estilo é pequena numa redução de 270px; arte/hierarquia reconhecíveis, leitura confortável exige ampliação. A versão é horizontal, conforme prioridade ao estilo.
- A primeira versão de arte está no arquivo histórico; usar v2 nas continuações. O item é mostrado no inventário, sem plano separado da coleta. O grupo não foi formado; a criatura principal não foi revelada.
- Não existem vídeos das Partes 2 e 3. São planos futuros e dependem da solicitação de continuação.

A revisão final é de quadros reais extraídos do MP4 e de relatórios, não substitui uma escuta integral. Estado de continuidade em CONTINUIDADE-FINAL.md; reconstrução em REBUILD.md.