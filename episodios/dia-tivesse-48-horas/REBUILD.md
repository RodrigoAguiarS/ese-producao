# REBUILD — dia-tivesse-48-horas

Reconstrução pelo fluxo do produtor (não há pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 doctor
.\ese.ps1 status dia-tivesse-48-horas
.\ese.ps1 run dia-tivesse-48-horas validate     # retoma do cache; refaz o que mudou e para em revisões pendentes
```

As revisões (`direction`, `visual-review`, `audio-review`, `deliver`) são inspeções reais: se as provas, a mix ou o MP4 mudarem, inspecione e registre de novo (`.\ese.ps1 approve ...`).

## Dependências externas (não copiadas para o episódio)

| Item | Onde | Uso |
|---|---|---|
| Biblioteca Lemo-Opuscar (somente leitura) | `lemo_root` em `config/ambiente.local.json` | `core/render/*.mjs`, `core/branding/ese-outro/` (vinheta, áudio, plan.mjs, validadores), `styles/tilt-shift/STYLE.md` e `poster.jpg`, `assets/branding/logo-ese.png`, `node_modules/three` (r170), `.venv` (Python, numpy, scipy, soundfile, Pillow, faster-whisper, edge-tts) |
| Node 24.13 | `node` em `config/ambiente.local.json` | render e ferramentas JS |
| FFmpeg 9.0.1 essentials | `ffmpeg` em `config/ambiente.local.json` | mux, master, medições |
| Chromium headless do Playwright | instalado na biblioteca | render WebGL (GPU NVIDIA usada nesta máquina; outra GPU/driver pode alterar quadros: revalidar) |
| Edge TTS (rede) | serviço Microsoft | tomadas de voz (cache em `cache/voice` do produtor; tomadas aprovadas em `audio/voice/`) |
| Modelo Whisper `small` | cache do faster-whisper | ASR por tomada e final |

## Arquivos do episódio

- `episode.json` — manifesto (etapas, entradas, parâmetros, exceções, episódios anteriores).
- `lines.json` — falas (`text` exibido, `say` falado, `asr` esperado).
- `TREATMENT.md`, `FACTS.md`, `tools/fisica.py` → `validation/fisica.json` (contas citadas no roteiro).
- Página: `index.html`, `src/main.js` (relógio do mundo, câmeras, atores, eventos, thumbnail `?thumb`), `src/world.js` (cidade procedural), `src/sky.js` (Sol de 48 h no equador), `src/post.js` (tilt-shift), `src/hud.js` (relógio e legendas); `assets/fonts/` (Barlow Condensed, JetBrains Mono, licenças OFL).
- Adaptadores: `tools/make_timeline.py`, `tools/make_audio.py`, `tools/proof.py`, `tools/validate_extra.py`, `tools/thumbnail.mjs`, `tools/inspect_audio.py`, `tools/common.py`.
- Thumbnail: `node tools/thumbnail.mjs` (a partir da pasta do episódio) → `thumbnail.jpg` e `validation/thumbnail-layout.json`; usa o logo oficial `{lib}/assets/branding/logo-ese.png`.

## Depuração rápida

`node {lib}/core/render/still.mjs <pasta> 12 37.6 88.6 --size 1080x1920 --out <pasta>/stills/test` gera quadros reais; `?ss1` na URL desliga o supersampling 2× para testes.

## Thumbnail v2 (2026-11-12; substitui `thumbnail.jpg` da entrega, que ficou em `thumbnail-anterior-20261111.jpg`)

Motivo: a regra de posição do logo mudou em 2026-11-11 (PRODUCAO.md, "Thumbnail": à direita do assunto, x = 788, y = 1229, dentro da área central segura), e a thumbnail original o deixava no canto inferior direito (x = 864, y = 1704). O vídeo, o áudio, as legendas e a mix não foram tocados.

Etapas `thumbnail-v2` e `thumbnail-v2-check` do `episode.json` (fora da cadeia até `deliver`; as etapas originais `tools/thumbnail.mjs`/`renderThumb` seguem como estavam):

```powershell
.\ese.ps1 run dia-tivesse-48-horas thumbnail-v2-check
```

Gera `stills/thumb-base_65.2.jpg`, `thumbnail.jpg` (1080 × 1920, JPEG qualidade 95), `validation/thumbnail-v2-layout.json`, `validation/thumbnail-v2-checks.json` e as prévias `validation/thumb-270.jpg` e `thumb-crop-{2x3,3x4,1x1}.jpg`. `validation/thumbnail-anterior-layout.json` e `validation/thumbnail-layout.json` descrevem a thumbnail anterior.

Insumos: `thumbnail_v2.html`, `thumbnail_v2.js`, `tools/thumbnail_v2.mjs`, `tools/thumbnail_v2_check.py`, `episode.json`, `index.html`, `src/`, `timeline.json`, `outro.json`, `assets/` (fonte), `{lib}/assets/branding/logo-ese.png`, `{lib}/core/render/{still,page,serve,browser}.mjs` e `dia-tivesse-48-horas.mp4` (só largura e altura).
