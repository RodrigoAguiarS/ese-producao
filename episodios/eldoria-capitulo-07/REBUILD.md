# REBUILD — Capítulo 7

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 status eldoria-capitulo-07
.\ese.ps1 run eldoria-capitulo-07 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256) e para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`). Cada uma exige inspeção real antes de `approve`.

**Atenção (2026-11-10):** o Controle de Aplicativo do Windows passou a bloquear o `ffmpeg.exe` do pacote WinGet BtbN 8.1, que o validador oficial da vinheta (`core/branding/ese-outro/tools/_env.py`) prefere. O `ffprobe.exe` do mesmo pacote continua rodando. A etapa `validate` foi executada com `LOCALAPPDATA` apontando, só para aquele processo, para uma pasta vazia. Assim o validador cai no seu próprio fallback (`ffmpeg` do PATH = Gyan 9.0.1, o mesmo de `config/ambiente.local.json`). Para não perder o Chromium, `PLAYWRIGHT_BROWSERS_PATH` aponta para a pasta real `ms-playwright`.

Nem o Lemo nem a política de segurança foram alterados. Para repetir:

```powershell
$real = $env:LOCALAPPDATA
$env:PLAYWRIGHT_BROWSERS_PATH = "$real\ms-playwright"
$env:LOCALAPPDATA = "<pasta vazia>"
.\ese.ps1 run eldoria-capitulo-07 validate
$env:LOCALAPPDATA = $real
```

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json`: 29 falas (10 do narrador, 19 de personagens), com `voice`/`rate`/`pitch` por fala |
| timeline | `tools/make_timeline.py` + `tools/plano.py` | âncoras (`ANCHOR`); cortes 0·9·17·27·36·45·54·62·74·87·98·115 (meio compasso a 120 bpm); vinheta em 112 s; confere que as falas de texto de Aurin não cruzam legendas |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js`, `falas-texto.json` (as 2 falas só de texto de Aurin) |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura (fá dórico, "a canção que vira uma nota"), foley, mix com teto por fala, silêncios reais lidos dos eventos `silence` |
| subtitles / readcheck | compartilhados | `.srt` das 29 falas com voz (as caixas de Aurin não entram); `window.TEXTS` na página |
| proof | `tools/proof.py` + `tools/goldcheck.mjs` | provas, 20 tiras, cor protegida medida no framebuffer, folhas de modelo 1–12 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg` (79,0 s, a cor presa à luz de Aurin), `validation/extra-checks.json` |

**Fora do runner (registro):**
- `tools/storyboard.py` + `tools/timeline_provisoria.py`: storyboard aprovado pelo usuário em 2026-11-10 (`storyboard/`).
- `tools/roteiro.py`: gera `ROTEIRO-EDITAVEL.md` (`--provisorio` usa a timeline do storyboard).
- `tools/analise_audio.py`: espectrograma, silêncios, níveis por fala e ASR de cada fala recortada da mix. É apoio à revisão sonora, não audição.
- `tools/contato.py`: folha de contato de quadros de desenvolvimento.

**Folhas de modelo** (`index.html?sheet=N`):

| `sheet=` | Conteúdo |
|---|---|
| 1, 2 | Série (Cap. 1) |
| 3, 4 | Grupo (Cap. 2) |
| 5 | Céu (Cap. 3) |
| 6 | Thessa (Cap. 4) |
| 7, 8 | Avesso e figuras (Cap. 5) |
| 9, 10 | O Arauto Rubro, Vau-do-Ferro (Cap. 6) |
| 11 | Aurin, a espada antes da brasa, a estátua (Cap. 7) |
| 12 | Memória, friso, porta dos guardiões, lanterna, fronteira e primeira Chama (Cap. 7) |

**Storyboard:** `index.html?sb=1`.

## Editar falas

1. Editar as linhas `NOVO:`/`PRONÚNCIA:` de `ROTEIRO-EDITAVEL.md`:
   - levar o texto das falas com voz para `lines.json` (`text`; `say` quando a pronúncia difere);
   - levar o texto das falas de Aurin para `falas-texto.json` (`text`; ajustar `t1`/`cps` se o readcheck pedir).
2. Rodar `.\ese.ps1 run eldoria-capitulo-07 timeline`. A timeline falha se uma fala nova não couber, se ficar a menos de 0,3 s da seguinte ou se cruzar uma caixa de Aurin.
3. Seguir até `validate`, refazendo as revisões que o runner pedir. Os gestos com tempos fixos ficam em `src/film.js`:
   - cenas 1–4: `TITLE1`, `DIM2`, `PAN3`/`PT3`, `DRAFT4`/`PUSH4`/`MSG4`;
   - cenas 5–7: `DESC5`/`WALK5`/`TOUCH5`, `RISE6`/`FLARE6`/`NAME6`, `RAISE7`/`WAVE7`/`MZ7`;
   - cenas 8–11: `TILT8`/`GAP8`, `RAISE9`/`GOLD9`/`COLV9`/`LINE9`/`PUSH9`/`SHRINK9`/`DROP9`/`EMB9`, `INS10`/`SIL10`, `TURN11`/`CUT11`.

## Dependências externas (não copiadas)

- **Biblioteca Lemo-Opuscar** em `lemo_root` (`config/ambiente.local.json`), somente leitura:
  - `core/render/*.mjs`;
  - `core/branding/ese-outro/` (componente, fontes, áudio, validadores, `tools/plan.mjs`);
  - `assets/branding/logo-ese.png`;
  - `styles/pixel-rpg/poster.jpg`.
- **Python do Lemo** (`.venv`): numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper (modelo `small`, cache em `G:\ese-producao\cache\asr`).
- **Node** e Chromium/Playwright, conforme a configuração; **FFmpeg** (Gyan 9.0.1; ver a atenção acima).
- **edge-tts** (rede) para gerar tomadas novas. As tomadas aprovadas estão em `audio/voice/`.
- **Comparação:** `eldoria-capitulo-06/contact-sheet.jpg` e `eldoria-capitulo-05/contact-sheet.jpg`.

## Série

`../eldoria-temporada/` guarda:
- `BIBLIA.md`;
- `REFERENCIA-VISUAL.md`, com os hashes de `serie/`, inclusive `aurin.js` e `sheet7.js`, acrescentados neste capítulo;
- `CONTINUIDADE.md`.

O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash. `validate_extra.py` confere os módulos dos Capítulos 1–6.

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
