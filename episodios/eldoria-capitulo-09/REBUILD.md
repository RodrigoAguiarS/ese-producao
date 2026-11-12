# REBUILD — Capítulo 9

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 status eldoria-capitulo-09
.\ese.ps1 run eldoria-capitulo-09 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256) e para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`). Cada uma exige inspeção real antes de `approve`.

**Atenção (desde o Cap. 7):** o Controle de Aplicativo do Windows bloqueia o `ffmpeg.exe` do pacote WinGet BtbN 8.1, que o validador oficial da vinheta prefere. Para a etapa `validate`, `LOCALAPPDATA` aponta, só naquele processo, para uma pasta vazia (o validador cai no `ffmpeg` do PATH, Gyan 9.0.1) e `PLAYWRIGHT_BROWSERS_PATH` aponta para a pasta real `ms-playwright`:

```powershell
$real = $env:LOCALAPPDATA
$env:PLAYWRIGHT_BROWSERS_PATH = "$real\ms-playwright"
$env:LOCALAPPDATA = "<pasta vazia>"
.\ese.ps1 run eldoria-capitulo-09 validate
$env:LOCALAPPDATA = $real
```

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json`: 32 falas (8 do narrador, 24 de personagens), com `voice`/`rate`/`pitch` por fala |
| timeline | `tools/make_timeline.py` + `tools/plano.py` | âncoras (`ANCHOR`); cortes 0·9·18·27·36·45·54·61·82·89·102·115 (meio compasso a 120 bpm); vinheta em 112 s; nenhuma fala invade os silêncios reais (`SILENCES`) |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js` |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura (lá dórico, "o pulso da janela"), foley, mix com teto por fala; o estado da janela (vermelho/azul) vem dos eventos `flip`; silêncios dos eventos `silence` |
| subtitles / readcheck | compartilhados | `.srt` das 32 falas; `window.TEXTS` na página |
| proof | `tools/proof.py` + `tools/goldcheck.mjs` | provas, 22 tiras, cor protegida medida no framebuffer, folhas de modelo 1–14 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg` (53,4 s, o salão vermelho e as fendas), `validation/extra-checks.json` |

**Fora do runner (registro):**
- `tools/storyboard.py` + `tools/timeline_provisoria.py`: storyboard aprovado pelo usuário em 2026-11-11 (`storyboard/`).
- `tools/roteiro.py`: gera `ROTEIRO-EDITAVEL.md` (`--provisorio` usa a timeline do storyboard).
- `tools/folgas.py`: duração real de cada tomada contra as âncoras (ajuste do plano).
- `tools/analise_audio.py`: espectrograma, silêncios, níveis por fala e ASR de cada fala recortada da mix. É apoio à revisão sonora, não audição.
- `tools/contato.py`: folha de inspeção de quadros durante a construção.

**Folhas de modelo** (`index.html?sheet=N`): 1–13 como nos capítulos anteriores; **14: o Santuário (Cap. 9)**. **Storyboard:** `index.html?sb=1`.

## Editar falas

1. Editar as linhas `NOVO:`/`PRONÚNCIA:` de `ROTEIRO-EDITAVEL.md` e levar o texto para `lines.json` (`text`; `say` quando a pronúncia difere).
2. Rodar `.\ese.ps1 run eldoria-capitulo-09 timeline` (ou `python tools/folgas.py` antes, para ver as folgas). A timeline falha se uma fala nova não couber, se ficar a menos de 0,3 s da seguinte ou se invadir um silêncio real.
3. Seguir até `validate`, refazendo as revisões que o runner pedir. Os gestos com tempos fixos ficam em `src/film.js`:
   - cenas 1–5: `GRIP1`, `LEAD2`, `TILT3`, `TITLE3`, `PAN4`, `POINT4`, `TOUCH4`, `PAN5`, `WALK5`, `CLIMB5`, `PULSE5`;
   - cenas 6–8: `REDS` (o pulso da janela), `FENDA6`, `RISE7`, `IN7`, `SHIELD7`, `DRAW7`, `AIM7`, `CAST7`, `PARTY7`, `SWIRL7`, `REPEL8` … `FAN8`, `MSG8`;
   - cenas 9–11: `WALK9`, `TILT10`, `MENU11`, `CUR11`, `ARAUTO11`, `TILT11`.

## Dependências externas (não copiadas)

- **Biblioteca Lemo-Opuscar** em `lemo_root` (`config/ambiente.local.json`), somente leitura: `core/render/*.mjs`; `core/branding/ese-outro/`; `assets/branding/logo-ese.png`; `styles/pixel-rpg/poster.jpg`.
- **Python do Lemo** (`.venv`): numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper (modelo `small`, cache em `G:\ese-producao\cache\asr`).
- **Node** e Chromium/Playwright, conforme a configuração; **FFmpeg** (Gyan 9.0.1; ver a atenção acima).
- **edge-tts** (rede) para gerar tomadas novas. As tomadas aprovadas estão em `audio/voice/`.
- **Comparação:** `eldoria-capitulo-08/contact-sheet.jpg` e `eldoria-capitulo-07/contact-sheet.jpg`.

## Série

`../eldoria-temporada/` guarda `BIBLIA.md`, `REFERENCIA-VISUAL.md` (hashes de `serie/`, inclusive `santuario.js` e `sheet9.js`, acrescentados neste capítulo) e `CONTINUIDADE.md`. O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash. `validate_extra.py` confere os módulos dos Capítulos 1–8.

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
