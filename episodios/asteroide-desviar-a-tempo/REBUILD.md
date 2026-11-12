# REBUILD — asteroide-desviar-a-tempo

Reconstrução pelo fluxo do produtor (não há pipeline paralelo). Na pasta `G:\ese-producao`, em PowerShell:

```powershell
.\ese.ps1 doctor
.\ese.ps1 status asteroide-desviar-a-tempo
.\ese.ps1 run asteroide-desviar-a-tempo validate
```

`run` reexecuta só o que estiver inválido (cache por SHA-256 local ao episódio). Revisões (`direction`, `audio-review`, `visual-review`, `deliver`) exigem nova inspeção real e `approve` com nota quando seus insumos mudam.

## Dependências externas (não copiadas)

- Biblioteca Lemo-Opuscar em `lemo_root` de `config/ambiente.local.json` (somente leitura): `core/render/*.mjs`, `core/lib.js`, `core/tts/tts_zh.py`, `core/branding/ese-outro/*` (componente, fontes, áudio, validadores), `assets/branding/logo-ese.png`, `styles/chalkboard/STYLE.md` e `poster.jpg`, `styles/whiteboard/demo/fonts/EMSTech.json` (fonte da conversão).
- Python do `.venv` do Lemo (numpy, scipy, soundfile, soxr, Pillow, edge-tts, faster-whisper), Node 24, playwright-core e Chrome headless, FFmpeg 9.
- Rede só para a voz (Edge TTS) se o cache `cache/voice` não tiver as tomadas; o modelo Whisper `small` precisa existir localmente.

## Etapas e arquivos do episódio

| Etapa | O que roda | Arquivos próprios |
|---|---|---|
| voice / voice-check | ferramentas compartilhadas | `lines.json` (`say` para números e "Dárt", "Dimórfos") |
| timeline | `tools/make_timeline.py` | pausas de direção (apagada, painel, chicote, veredito); vinheta em 114,97 s |
| events / readcheck / render | página `index.html` → `src/app.js` + `src/film.js` | motor de giz em `src/`; fonte `assets/fonts/EMSTech.svg` (refazer com `tools/make_font.py`) |
| audio | `tools/make_audio.py` | grãos em `assets/foley/lib` (refazer com `python -I tools/foley_lib.py assets/foley/lib fat=assets/foley/raw/264944_chalk-on-chalkboard.wav tom=assets/foley/raw/Chalkboard-writing.ogg`) |
| proof | `tools/proof.py` | `style-proof.jpg`, `contact-sheet.jpg`, `comparacao.jpg`, `strips/` |
| validate | compartilhada + `tools/validate_extra.py` | chama `tools/thumbnail_check.py`; usa `validation/fisica.json` (`tools/fisica.py`) |

Thumbnail (fora do vídeo; `thumb/` não é insumo do render): `node tools/thumbnail.mjs` → `thumbnail.jpg` e `validation/thumbnail-layout.json`; usa `thumbnail.html`, `thumb/thumb.js`, o motor de `src/`, `assets/fonts/EMSTech.svg` e o logo oficial.

Inspeções auxiliares: `tools/inspect_audio.py` (espectrograma e níveis por fala/cena).

## Armadilhas registradas

- Não editar nada em `src/`, `assets/`, `timeline.json` ou `index.html` durante o render: a etapa é invalidada (aconteceu uma vez com a thumbnail; por isso ela vive em `thumb/`).
- Mudar `exceptions`, `title` ou `style` no manifesto invalida a revisão de direção.
- O painel da frente deslizado cobre x ≥ 3200 da lousa de trás: nada da cena 6–11 pode passar de x ≈ 3160.
- A fonte EMS Tech avança ~0,78 da altura de maiúscula por letra; medir com `say(...).x`, não estimar.
