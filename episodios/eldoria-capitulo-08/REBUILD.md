# REBUILD — Capítulo 8

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 status eldoria-capitulo-08
.\ese.ps1 run eldoria-capitulo-08 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256) e para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`). Cada uma exige inspeção real antes de `approve`.

**Atenção (desde 2026-11-10, Cap. 7):** o Controle de Aplicativo do Windows bloqueia o `ffmpeg.exe` do pacote WinGet BtbN 8.1, que o validador oficial da vinheta prefere. Para a etapa `validate`, `LOCALAPPDATA` aponta, só naquele processo, para uma pasta vazia (o validador cai no `ffmpeg` do PATH, Gyan 9.0.1) e `PLAYWRIGHT_BROWSERS_PATH` aponta para a pasta real `ms-playwright`:

```powershell
$real = $env:LOCALAPPDATA
$env:PLAYWRIGHT_BROWSERS_PATH = "$real\ms-playwright"
$env:LOCALAPPDATA = "<pasta vazia>"
.\ese.ps1 run eldoria-capitulo-08 validate
$env:LOCALAPPDATA = $real
```

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json`: 32 falas (7 do narrador, 25 de personagens), com `voice`/`rate`/`pitch` por fala |
| timeline | `tools/make_timeline.py` + `tools/plano.py` | âncoras (`ANCHOR`); cortes 0·9·19·29·39·48·62·72·81·91·100·115 (meio compasso a 120 bpm); vinheta em 112 s; confere que nenhuma fala invade os silêncios reais (`LIE_SILENCE`, `HOLE_SILENCE`) |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js` |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura (sol dórico, "a nota falsa e o uníssono"), foley, mix com teto por fala, silêncios reais lidos dos eventos `silence` |
| subtitles / readcheck | compartilhados | `.srt` das 32 falas; `window.TEXTS` na página |
| proof | `tools/proof.py` + `tools/goldcheck.mjs` | provas, 20 tiras, cor protegida medida no framebuffer, folhas de modelo 1–13 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg` (57,2 s, os pedaços e o rasgo), `validation/extra-checks.json` |

**Fora do runner (registro):**
- `tools/storyboard.py` + `tools/timeline_provisoria.py`: storyboard aprovado pelo usuário em 2026-11-11 (`storyboard/`).
- `tools/roteiro.py`: gera `ROTEIRO-EDITAVEL.md` (`--provisorio` usa a timeline do storyboard).
- `tools/analise_audio.py`: espectrograma, silêncios, níveis por fala e ASR de cada fala recortada da mix. É apoio à revisão sonora, não audição.
- `tools/contato.py`: folha de inspeção de quadros durante a construção.

**Folhas de modelo** (`index.html?sheet=N`): 1–12 como nos capítulos anteriores; **13: os registros (Cap. 8)**. **Storyboard:** `index.html?sb=1`.

## Editar falas

1. Editar as linhas `NOVO:`/`PRONÚNCIA:` de `ROTEIRO-EDITAVEL.md` e levar o texto para `lines.json` (`text`; `say` quando a pronúncia difere).
2. Rodar `.\ese.ps1 run eldoria-capitulo-08 timeline`. A timeline falha se uma fala nova não couber, se ficar a menos de 0,3 s da seguinte ou se invadir um silêncio real.
3. Seguir até `validate`, refazendo as revisões que o runner pedir. Os gestos com tempos fixos ficam em `src/film.js`:
   - cenas 1–3: `TITLE1`, `TILT1`, `GRIP1`, `PAN2`, `GLYPH2`, `DROP2`, `TAKE2`, `PAGE2`, `TILT3`, `MATCH3`, `COVER3`;
   - cenas 4–6: `WALK4`, `TURN4`, `LIE4`, `RAISE4`, `LANCE5`, `KNEEL5`, `PAN6`, `ARR6`, `FLAME6`, `SMOKE6`;
   - cenas 7–11: `PAN7`, `KW7`, `GREY`, `REORDER`, `NW8`, `OPEN8`, `LOOK8`, `TILT9`, `TRACE9`, `STRAP10`, `KIN10`, `GRIP10`, `DRAW10`, `MSG10`, `CUT11`, `TILT11`.

## Dependências externas (não copiadas)

- **Biblioteca Lemo-Opuscar** em `lemo_root` (`config/ambiente.local.json`), somente leitura: `core/render/*.mjs`; `core/branding/ese-outro/`; `assets/branding/logo-ese.png`; `styles/pixel-rpg/poster.jpg`.
- **Python do Lemo** (`.venv`): numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper (modelo `small`, cache em `G:\ese-producao\cache\asr`).
- **Node** e Chromium/Playwright, conforme a configuração; **FFmpeg** (Gyan 9.0.1; ver a atenção acima).
- **edge-tts** (rede) para gerar tomadas novas. As tomadas aprovadas estão em `audio/voice/`.
- **Comparação:** `eldoria-capitulo-07/contact-sheet.jpg` e `eldoria-capitulo-06/contact-sheet.jpg`.

## Série

`../eldoria-temporada/` guarda `BIBLIA.md`, `REFERENCIA-VISUAL.md` (hashes de `serie/`, inclusive `registros.js` e `sheet8.js`, acrescentados neste capítulo) e `CONTINUIDADE.md`. O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash. `validate_extra.py` confere os módulos dos Capítulos 1–7.

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
