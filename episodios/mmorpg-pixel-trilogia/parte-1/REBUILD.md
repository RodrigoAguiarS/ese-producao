# Reconstrução — pixel-rpg-shorts

O usuário resolveu o conflito a favor do estilo obrigatório e rejeitou a arte v1. Vigente: v2, fantasia medieval detalhada. Decisão em sources/decisao-shorts-v3.md. Não pedir novamente essa confirmação.

## Ambiente

Workspace G:\ese-producao; config/ambiente.local.json. Lemo G:\lemo-opuscar\lemo-opuscar somente leitura. Python 3.11.9, Node 24.13.0, FFmpeg 9.0.1; numpy, scipy, soundfile, Pillow, edge-tts e faster-whisper já instalados. Nenhuma instalação ou API paga. Execução com -B/PYTHONDONTWRITEBYTECODE.

## Fluxo único

Na pasta G:\ese-producao, executar .\ese.ps1 status mmorpg-pixel-trilogia/parte-1. Para retomar: .\ese.ps1 run mmorpg-pixel-trilogia/parte-1 proof; depois audio-check e validate. O runner retoma por hashes e para nas revisões internas pendentes. Registrar somente inspeções reais antes de prosseguir. Não criar outro pipeline nem scripts vazios.

Etapas art-v2 e page-check complementam o template. Voz, ASR, SRT, readcheck e master continuam compartilhados; make_timeline, make_audio, proof e validate_extra são autorais.

## Perfil autorizado

1080×1920, 24fps, imagem indexada 180×320 ×6, master -14LUFS. preflight_style chama o diagnóstico compartilhado intacto, preserva preflight-official.json e confere a decisão por hash. validate_style executa verificadores oficiais intactos, preserva logs/JSONs e classifica apenas diferenças de perfil autorizadas. Outros erros bloqueiam. validate_extra mede o MP4 real no perfil do estilo. Não declarar aprovação vertical inexistente.

Vinheta importada de core/branding/ese-outro/ese-outro.js; o componente usa seu formato vertical nativo. Assinatura e eventos originais preservados. Nenhum redesenho da marca.

## Recursos

Gerador tools/build_art_v2.py, bitmaps/atlas em assets/v2; index.html + src/film.js + src/portrait.js usam FB e fonte variáveis genéricos da biblioteca. Personagens, cenários, composições, animações e partitura são próprios. Arte v1 fora da página.

Voz Edge TTS gratuita pelo tools/voz.py compartilhado; ASR small compartilhado. Diagnóstico numérico/lexical/nome do canal em validation/voice-diagnosis.md. Não alegar audição inexistente. Tempos finais vêm das tomadas reais e SRT/caixas usam a mesma timeline. O roteiro ampliou a duração dentro de 60–70s para preservar leitura sem acelerar voz.

## Continuidade

Estado real em VALIDATION, production-state, validation/final-review e CONTINUIDADE-FINAL. Para P2, ler ../SERIES_BIBLE, PERSONAGENS, MUNDO, ESTILO-VISUAL, RECURSOS-REUTILIZAVEIS, CONTINUIDADE, o checkpoint final e ../PLANO-PARTE-2. Usar aparência v2 e composições novas. P2/P3 só planejadas; não iniciar sem solicitação.

ese.ps1 list procura somente um nível em episodios. Usar o caminho explícito mmorpg-pixel-trilogia/parte-1; não criar duplicata por essa limitação.

## Correção de formato v3

Pedido posterior exige Shorts 9:16. O viewport foi recomposto em 180x320 pixels, escalado 6x para 1080x1920. Camadas do mundo, atores, duelos, menu, inventário e legendas têm posições verticais próprias; sem esticar ou inserir o vídeo anterior dentro de faixas. A arte v2 foi preservada. Saída canônica parte-1.mp4; exportação para visualização parte-1-shorts.mp4, gerada por series-package após validate. O código histórico horizontal está em archive/horizontal-v2. FPS24 e -14LUFS permanecem conforme decisão anterior sobre o estilo. Revalidar geometria, pixels, leitura e MP4 ao mudar o layout.
