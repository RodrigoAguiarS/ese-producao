# Reconstrução — O Trem Fantasma

Na raiz G:\ese-producao: `./ese.ps1 run gta6-pixel-missao-03 validate`. Runner revisão2 retoma por SHA-256; logs integrais e métricas em logs/. Revisões kind=review exigem inspeção real, não aprovação em lote. Para verificar adições compartilhadas: `./ese.ps1 run gta6-pixel-missao-03 continuity-check`.

Render compatível com Missão02: framebuffer indexado180×320, escala inteira×6 nearest, saída1080×1920,30fps,64s; core/render/video.mjs com3workers. H.264 copiado no master, AAC48kHz, duas passagens loudnorm para−16LUFS. Vinheta oficial61–64 dentro da cena8, sem vídeo horizontal/barras/alongamento.

Dependências existentes em config/ambiente.local.json: Python3.11.9 com numpy/scipy/soundfile/Pillow/edge-tts/faster-whisper small; Node24.13.0, FFmpeg9.0.1, Playwright/Chrome e biblioteca Lemo. Não instalar nem modificar a biblioteca. `ese.ps1 doctor` é consulta segura. Voz usa rede apenas quando a tomada não existe em cache; WAVs entregues permanecem locais. ASR não equivale a audição.

prepare importa primitivas/ambientes e extrai desenhos de Gaivota/trem/racks da Missão02 sem suas tomadas ou explosão. Novas cenas são main.js/world.js. Scripts author.py e author_validation.py são históricos de autoria: não executar na retomada; preservam baselines/snapshots iniciais. Fontes compartilhadas originais em sources/continuity, episódios anteriores verificados por sources/preservation.json.

Ordem: direção → prepare/preflight → voz/ASR/timeline → eventos/áudio → audio-check e inspeção → legendas/readcheck/proof e inspeção visual → render/master/ASRfinal/validate → atualização de continuidade/inspeção final. Aprovar revisões somente conforme evidências reais. Se não houver audição subjetiva/reprodução integral com som, documentar e manter deliver pendente; não inventar inspeção.

Cronologia específica:23:37–23:39 após Farol e antes de Parte2. O prazo do trem continua00:00. Missão04 terá que conciliar a saída do trem e o Fliperama23:58; não alterar vídeos anteriores. Nenhuma chamada a outro modelo ou estimativa percentual de economia; render local não mede tokens do agente.
