# Reconstrução — Missão 02

Na raiz G:\ese-producao, executar `./ese.ps1 run gta6-pixel-missao-02 validate`. O runner revisão 2 retoma por hashes e executa dependências. Revisões kind=review exigem inspeção real e registro; nunca fabricar aprovação em lote. Logs completos no episódio, métricas de execução/cache em logs/history.jsonl. Nenhum render local mede tokens de agente.

Configuração preservada da Missão 01: 180×320 indexado ×6 nearest até 1080×1920; `core/render/video.mjs --fps 30 --workers 3 --size 1080x1920`; vídeo H.264 copiado pelo master compartilhado; AAC 48 kHz, loudnorm em duas passagens para −16 LUFS, duração 64 s. Não usar 16:9, barras ou alongamento.

Dependências já presentes: config/ambiente.local.json aponta Python 3.11.9 do Lemo e Node 24.13.0, FFmpeg 9.0.1. Python: numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper small; browser e playwright-core existentes. `ese.ps1 doctor` consulta sem instalar. Lemo e suas dependências somente leitura; não executar setup/instalar na biblioteca. A reconstrução requer a biblioteca nos caminhos configurados e a Missão 01 como fonte de primitivas de prepare.

prepare extrai somente instrumentos chip e ambientes, preserva sprites/fontes/primitivas; `src/main.js` e `src/mission.js` são autoria nova. Nenhuma cena/timeline de Missão 01 é executada. tools/author_manifest.py é histórico de autoria: não executar numa retomada, pois captura baseline e snapshots iniciais. Os originais são verificados por sources/preservation.json. Documentos compartilhados foram copiados na entrada para sources/continuity, permitindo adições futuras sem invalidar decisões desta missão.

Voz usa serviço online Edge; os WAVs entregues permanecem locais e o cache compartilhado evita nova geração. ASR usa modelo small existente. SRT e diálogo derivam dos mesmos cues; cue.words contém tempos ASR por tomada. A vinheta usa exclusivamente componente oficial e assinatura sintetizada pelo helper oficial.

Para uma produção completa a partir de fontes: direction → prepare/preflight → voice/voice-check/timeline → events/audio/audio-check → revisão sonora → subtitles/readcheck/proof → inspeção visual → render/master/final-asr/validate → inspeção final/deliver. Aprovar com `ese.ps1 approve` somente depois das inspeções e relatórios reais correspondentes.

Limitação atual da revisão sonora: nenhuma audição subjetiva ou visualização audiovisual integral em velocidade normal foi efetuada pelo agente; ver validation/audio-review.md e VALIDATION.md.
