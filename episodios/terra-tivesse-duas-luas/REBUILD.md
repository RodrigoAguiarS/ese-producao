# REBUILD — E se a Terra tivesse 2 luas?

Reconstrução pelo fluxo do produtor (G:\ese-producao), em PowerShell:

```powershell
.\ese.ps1 status terra-tivesse-duas-luas
.\ese.ps1 run terra-tivesse-duas-luas validate     # retoma do cache; refaz só o que mudou
```

As etapas `direction`, `visual-review`, `audio-review` e `deliver` são revisões registradas; qualquer mudança nas fontes exige nova inspeção e novo `approve` (ver PRODUCAO.md).

## Dependências externas (não copiadas)
- Biblioteca Lemo-Opuscar em `lemo_root` (config/ambiente.local.json), somente leitura: `core/render/*.mjs` (events, readcheck, still, video), `core/branding/ese-outro/` (componente, plano, validadores, áudio), `core/tts/tts_zh.py`, `styles/hologram-hud/STYLE.md` e `poster.jpg`, `output/terra-com-aneis/src/coastlines.geojson` (fonte da costa).
- Python do Lemo (.venv: numpy, scipy, soundfile, PIL, edge_tts, faster_whisper), Node 24 + playwright-core + navegador, FFmpeg 9.0.1 (Gyan essentials).
- Rede para o Edge TTS na primeira geração de voz (tomadas ficam em audio/voice e no cache do produtor).

## Arquivos do episódio
- `episode.json` (manifesto, etapas, entradas, exceções), `lines.json` (falas), `TREATMENT.md`, `FACTS.md`.
- `tools/fisica.py` (números do cenário → validation/fisica.json), `tools/make_coast.py` (recorte da costa → assets/coast.json), `tools/make_timeline.py`, `tools/make_audio.py`, `tools/proof.py`, `tools/storyboard.py`, `tools/validate_extra.py`, `tools/common.py`.
- `index.html`, `src/main.js`, `src/film.js`, `src/geo.js`; `src/engine/holo.js` (sha256 f105e99d2f3b3629…) e `src/engine/hud.js` (d8b361e342c0f79e…), idênticos ao demo do estilo.
- `assets/fonts/` (Rajdhani Regular/SemiBold, Share Tech Mono, licenças), `assets/coast.json`.

## Fora da cadeia automática
- `tools/storyboard.py` e `tools/fisica.py` e `tools/make_coast.py` são executados manualmente (python -B tools/<script>.py com o Python do Lemo); o `validate` confere que o storyboard corresponde à timeline atual.

## Thumbnail
`node tools/thumbnail.mjs` (Node do config) renderiza `thumb/index.html` + `thumb/thumb.js` (engine e geometria do episódio, logo do Lemo) em `thumbnail.jpg` e grava `validation/thumbnail-layout.json`; depois rodar `validate`, que confere formato, logo, texto e contraste.

## Saídas
`terra-tivesse-duas-luas.mp4` (sha256 6d0221a1ae6add17…), `.srt`, `poster.jpg`, `thumbnail.jpg`, `audio/` (narração, música, efeitos, ambiência, mix, mix-final-aac), provas (`style-proof.jpg`, `contact-sheet.jpg`, `comparacao.jpg`, `storyboard.jpg`, `strips/`), relatórios em `validation/`.

Render não é garantido idêntico em outra GPU, versão de navegador ou de fontes sem nova validação.

## Thumbnail v2 (2026-11-12; substitui `thumbnail.jpg` da entrega, que ficou em `thumbnail-anterior-20261111.jpg`)

Motivo: a regra de posição do logo mudou em 2026-11-11 (PRODUCAO.md, "Thumbnail": à direita do assunto, x = 788, y = 1229, dentro da área central segura), e a thumbnail original o deixava no canto inferior direito (x = 864, y = 1704). Na nova posição o logo cobriria a LUA II da composição antiga, então o momento foi trocado. O vídeo, o áudio, as legendas e a mix não foram tocados.

Etapas `thumbnail-v2` e `thumbnail-v2-check` do `episode.json` (fora da cadeia até `deliver`; `tools/thumbnail.mjs` e `thumb/` seguem como estavam):

```powershell
.\ese.ps1 run terra-tivesse-duas-luas thumbnail-v2-check
```

Gera `stills/thumb-base_15.2.jpg`, `thumbnail.jpg` (1080 × 1920, JPEG qualidade 95), `validation/thumbnail-v2-layout.json`, `validation/thumbnail-v2-checks.json` e as prévias `validation/thumb-270.jpg` e `thumb-crop-{2x3,3x4,1x1}.jpg`. `validation/thumbnail-anterior-layout.json` e `validation/thumbnail-layout.json` descrevem a thumbnail anterior.

Insumos: `thumbnail_v2.html`, `thumbnail_v2.js`, `tools/thumbnail_v2.mjs`, `tools/thumbnail_v2_check.py`, `episode.json`, `index.html`, `src/`, `timeline.json`, `outro.json`, `assets/fonts`, `{lib}/assets/branding/logo-ese.png`, `{lib}/core/render/{still,page,serve,browser}.mjs` e `terra-tivesse-duas-luas.mp4` (só largura e altura).
