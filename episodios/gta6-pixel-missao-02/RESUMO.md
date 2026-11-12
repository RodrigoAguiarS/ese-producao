# Entrega — Missão 02: A Ligação do Amanhã

MP4: `gta6-pixel-missao-02.mp4`. Contrato: 1080×1920, 9:16, 30 fps, 64 s, oito cenas, narração PT-BR, legendas no framebuffer e em SRT, vinheta oficial 61–64 s. Resultados reais e SHA-256 em VALIDATION.md e validation/ffprobe-final.json.

## Arquivos criados

- `src/main.js`, `src/mission.js`: novas tomadas, movimento e recursos Sinaleiro/ponte/Oráculo/trem.
- `src/shared/`, `src/scenes/`: primitivas, sprites, tipografia e ambientes preservados da Missão 01, com proveniência; extensão local de UI para digitação pelos tempos ASR.
- `tools/`: adaptadores de preparação/timeline/score/provas/validação, integrados ao runner existente. Voz, ASR, legendas, master e validadores continuam compartilhados.
- `episode.json`, `index.html`, `lines.json`, `timeline.json`, `outro.json`, `events.json`: fonte e agenda únicas da missão.
- `audio/`: tomadas de voz, narração, música, efeitos, ambiência, mix, AAC decodificado e eventos musicais.
- `TREATMENT.md`, `FACTS.md`, `RECURSOS.md`, `CREDITS`, `REBUILD.md`, `VALIDATION.md`: direção, honestidade da ficção, recursos/licenças e reconstrução.
- `poster.jpg`, `model-sheet.jpg`, `style-proof.jpg`, `contact-sheet.jpg`, `comparacao.jpg`, `strips/`, `validation/`: provas reais e relatórios.
- `sources/continuity/`, `sources/reuse.json`, `sources/preservation.json`, `sources/continuity-update.json`: snapshots iniciais, origem e integridade dos recursos, adições à continuidade.

## Arquivos compartilhados atualizados

Somente seções aditivas em `../gta6-pixel-trilogia/SERIES_BIBLE.md`, `CONTINUIDADE.md`, `PERSONAGENS.md`, `CIDADE.md` e `RECURSOS-REUTILIZAVEIS.md`. Nenhuma decisão anterior removida. Nenhum arquivo de episódio anterior ou da biblioteca Lemo foi editado.

## Continuidade

Continua imediatamente após a foto, no Cine Aurora às 23:03; Beto recebe aviso sobre caminhão vermelho em três minutos, vence bloqueio/perseguição, intercepta o Sinaleiro às 23:06, descobre um experimento chamado PROJETO ORÁCULO e vê uma previsão da explosão de um trem. Voz permanece desconhecida; não é identificada como Marina. Foto/maleta guardadas, moedas ¢0120 e HUD da Parte 1 preservadas, sem contradizer o final da trilogia. Missão 03: tentar mudar a previsão do trem, ainda não confirmada na realidade.

## Alcance da validação

Inspeção de quadros e tiras das animações, comparação de originalidade, medição de stems e ASR por tomada/final, ffprobe e validadores oficiais. Nenhuma audição subjetiva ou reprodução audiovisual integral em velocidade normal é alegada. A revisão perceptiva integral permanece pendente, separada dos resultados técnicos; estado `deliver` não é aprovado automaticamente para ocultar essa pendência.
