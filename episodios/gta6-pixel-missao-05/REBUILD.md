# REBUILD — Missão 05: O Código do Destino (E se GTA 6 acabasse com um código do destino em 16 bits?)

Reconstrução a partir desta pasta, no projeto produtor `G:\ese-producao` (somente leitura em `lemo_root`).

## Dependências externas (não copiadas)

- Biblioteca Lemo-Opuscar em `lemo_root` (`config/ambiente.local.json`): `core/render/*.mjs`, `core/lib.js` (não usado diretamente), `core/branding/ese-outro/*`, `assets/branding/logo-ese.png`, `node_modules/playwright-core`, Python do `.venv` com numpy, scipy, soundfile, PIL, edge-tts, faster-whisper.
- Node 24, ffmpeg 9.0.1 (caminhos em `config/ambiente.local.json`), Chromium do Playwright (headless shell já instalado).
- Rede: somente na etapa `voice` (edge-tts, gratuito; um único locutor (Antonio, sem voz de telefone nesta missão)). O modelo Whisper `small` é usado por `voice-check` e `final-asr`.

## Passos

```powershell
cd G:\ese-producao
.\ese.ps1 status gta6-pixel-missao-05
.\ese.ps1 run gta6-pixel-missao-05 proof            # voz, timeline, eventos, áudio, legendas, readcheck, provas
# inspecionar provas e áudio; ver validation/visual-review.md e validation/audio-review.md
.\ese.ps1 approve gta6-pixel-missao-05 visual-review --note "..."
.\ese.ps1 run gta6-pixel-missao-05 audio-check
.\ese.ps1 approve gta6-pixel-missao-05 audio-review --note "..."
.\ese.ps1 run gta6-pixel-missao-05 validate         # render, master, final-asr, validação (o validador oficial reprova 3 itens esperados do episódio especial)
.\ese.ps1 approve gta6-pixel-missao-05 deliver --note "..."
```

## Onde está o quê

- Roteiro e fala: `lines.json`, `TREATMENT.md`, `FACTS.md`. Tempos reais: `timeline.json`, `outro.json`.
- Imagem: `index.html`, `src/main.js` (diretor), `src/scenes/*.js`, `src/shared/*.js` (motor da série), registrado em `sources/dependencies.json`.
- Áudio: `tools/make_audio.py` + `src/shared/score.json`.
- Adaptadores: `tools/make_timeline.py`, `tools/proof.py`, `tools/validate_extra.py`, `tools/check_page.mjs`, `tools/common.py`.
- Exceções documentadas (30 fps, 180×320 ×6, −16 LUFS, zonas seguras, estilo repetido): `episode.json` → `exceptions`.
- Minissérie: `../gta6-pixel-trilogia/SERIES_BIBLE.md e MISSAO-05-GUIA.md` e demais documentos de continuidade em `episodios/gta6-pixel-trilogia/`.
- Observação: o render não promete bit a bit entre GPUs/fontes/versões de Chromium sem nova validação.

## Episódio especial (10 cenas, 82 s)

O padrão do canal (8 cenas, 60–70 s) é fixo nos scripts compartilhados. Aqui, **só neste episódio**: `tools/tecnico_s.py`, `tools/preflight_s.py` e `tools/audio_check_s.py` (cópias locais) leem `params.scenes = 10`, `duration_range = [75, 85]` e `official_exceptions` (as três reprovações esperadas do validador oficial: duração 60–70 s, oito cenas, oito capítulos) do `episode.json`; `tools/validate_extra.py` traz os checks equivalentes (75–85 s, 10 cenas contíguas, 10 capítulos). Sem os parâmetros, as cópias locais se comportam como o padrão (retrocompatível). `lemo_root` e as ferramentas globais não foram alterados.
