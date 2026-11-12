# Revisão final

**Arquivo inspecionado:** `nave-alienigena-aparecesse-sobre-terra.mp4` (102 s, 1080×1920, 30 fps, H.264 + AAC). Hash em `validation/technical-checks.json`.

**Inspecionado por agente:** dez quadros extraídos do próprio MP4 (1; 5,5; 20; 44; 60; 86; 89,9; 98; 100,2; 101,9 s), relatórios oficiais e complementares e transcrição da mix final.

## Resultado técnico
- Checks oficiais: 34/34; complementares: 29/29. Loudness −16,0 LUFS, true peak −1,3 dBTP.
- Voz e mix pós-AAC transcritas: similaridade 0,94 e 0,93 com o roteiro. A mix preserva a fala em relação à voz isolada (0,992).
- Divergências do ASR, conferidas no texto: "E se" omitido no início; "parasse" → "pará-se"; "fala em" → "falem" (S04B); "marés" → "mares"; "Webb" → "web"; "lê" → "leu". Termos numéricos (36 mil, 6 bilhões, 10 luas, 12%, 280, 427) foram reconhecidos corretamente.
- Vinheta oficial íntegra, sem convite falado; pergunta final legível antes dela.

## Revalidação com o master compartilhado corrigido
Depois de o `tools/tecnico.py` passar a aceitar de 8 a 12 cenas, o adaptador do episódio foi removido e a cadeia rodou de novo. O MP4, o vídeo silencioso, os stems, a mix, a timeline, as provas e as tiras saíram com SHA-256 idêntico ao da versão inspecionada. Por isso, as observações desta revisão valem para o arquivo atual; não houve nova inspeção de imagem. Checks oficiais 34/34 e complementares 29/29 foram executados de novo.

## Limites que permanecem
- **Sem audição humana nem do agente.** Balanço, timbre da trilha e clareza de "cruza uma linha" sob o impacto dependem de escuta real, de preferência em celular. Detalhes em `validation/audio-review.md`.
- Revisão por quadros e tiras, sem reprodução contínua em tempo real.
- Sem legenda gravada, por invariante do estilo; o `.srt` acompanha o vídeo.
- Pesquisa: limites de alcance declarados em `FACTS.md` (Peters só em introdução e conclusões; IBGE só em trecho de busca; Frank et al. não lido e fora do filme).
