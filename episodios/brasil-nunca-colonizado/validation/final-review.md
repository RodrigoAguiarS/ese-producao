# Revisão final — brasil-nunca-colonizado

Inspeção do agente sobre o MP4 final, 11 quadros extraídos do arquivo (não da página), relatórios técnicos e `VALIDATION.md`.

## Resultado técnico

- Verificadores oficiais: aprovados, incluindo decodificação integral, layout, 10 cenas, vinheta incorporada aos 105 s (`validation/technical-checks.json`).
- Loudness integrado −16,0 LUFS, true peak −1,1 dBTP medidos no arquivo final.
- ASR da mix pós-AAC próximo da voz isolada; legendas sincronizadas (`validation/full-transcriptions.json`).
- Checks do episódio em `VALIDATION.md`, com determinismo por repetição de quadro.

## Decisões a conhecer

- **Parada seca:** por decisão do usuário, 2 quadros de preto em 78 s (0,067 s). O verificador oficial passa porque esse trecho fica abaixo do limiar de 0,1 s dele, não porque não exista preto. Medido em `VALIDATION.md`.
- **Imagem híbrida:** exceção aprovada pelo usuário ao "somente filmagem" do estilo. Fotos reais estáticas com movimento de câmera; hipóteses desenhadas e etiquetadas.
- **Flicker:** 8 quadros em vez dos 2 do estilo, por precaução fotossensível. Sem medição formal.
- **Áudio do estilo:** narração mantida; partitura sintética no lugar das amostras CC0.

## Limitações que permanecem

1. **Nenhuma audição.** O áudio foi avaliado só por medição, envelope e ASR. Ouvir em celular antes de publicar.
2. **Revisão visual por quadros e tiras**, não por reprodução contínua em tempo real.
3. **Fontes não lidas no original:** artigo completo de Heckenberger 2008 (só resumo e reportagem), Koch 2019 (só resumo), PDF do IBGE (números via reportagem), obra de d'Abbeville (só secundária). Detalhes em `FACTS.md`. Recomenda-se conferir a tabela do IBGE antes de publicar.
4. **Tempos do `TREATMENT.md`** são o plano original; a timeline final veio da fala real (`REBUILD.md`).
5. O MP4 tem cerca de 470 MB, por causa do grão pesado em CRF 14; maior que os episódios anteriores (cerca de 60–100 MB).
6. Conteúdo sensível: tema de colonização e urna funerária marajoara. Sem pessoas indígenas em imagem; a revisão de um especialista ou de pessoas indígenas não ocorreu.
