# REBUILD — Capítulo 10

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 status eldoria-capitulo-10
.\ese.ps1 run eldoria-capitulo-10 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256) e para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`). Cada uma exige inspeção real antes de `approve`.

**Atenção (desde o Cap. 7):** o Controle de Aplicativo do Windows bloqueia o `ffmpeg.exe` do pacote WinGet BtbN 8.1, que o validador oficial da vinheta prefere. Para a etapa `validate`, `LOCALAPPDATA` aponta, só naquele processo, para uma pasta vazia (o validador cai no `ffmpeg` do PATH, Gyan 9.0.1) e `PLAYWRIGHT_BROWSERS_PATH` aponta para a pasta real `ms-playwright`:

```powershell
$real = $env:LOCALAPPDATA
$env:PLAYWRIGHT_BROWSERS_PATH = "$real\ms-playwright"
$env:LOCALAPPDATA = "<pasta vazia>"
.\ese.ps1 run eldoria-capitulo-10 validate
$env:LOCALAPPDATA = $real
```

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json`: 28 falas (6 do narrador, 22 de personagens), com `voice`/`rate`/`pitch` por fala; `falas-texto.json`: 2 falas só de texto de Aurin |
| timeline | `tools/make_timeline.py` + `tools/plano.py` | âncoras (`ANCHOR`); cortes 0·8·17·29·35·46·55·63·79·88·100·108·120 (meio compasso a 120 bpm); vinheta em 117 s; silêncios reais 31,85–32,4 e 90,6–91,3 s |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js`, `falas-texto.json` |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura (si dórico, "a roda", resolução em Si), foley, mix com teto por fala; estado da janela pelos eventos `flip` |
| subtitles / readcheck | compartilhados | `.srt` das 28 falas faladas (as de Aurin ficam fora, como no Cap. 7); `window.TEXTS` na página |
| proof | `tools/proof.py` + `tools/goldcheck.mjs` | provas, 20 tiras, ouro medido no framebuffer (o amanhecer sem ouro), folhas de modelo 1–15 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg` (99,4 s, o gesto de Aurin e o reflexo), `validation/extra-checks.json` |

**Fora do runner (registro):**
- `tools/storyboard.py` + `tools/timeline_provisoria.py`: storyboard aprovado pelo usuário em 2026-11-11 (`storyboard/`).
- `tools/roteiro.py`: gera `ROTEIRO-EDITAVEL.md` (`--provisorio` usa a timeline do storyboard).
- `tools/folgas.py`: duração real de cada tomada contra as âncoras.
- `tools/analise_audio.py`: espectrograma, silêncios, níveis por fala e ASR de cada fala recortada da mix (apoio, não audição).
- `tools/emula_master.py`: emulação exata do master (mesmo comando ffmpeg) + ASR do arquivo inteiro, partindo da `mix.wav` exata; antes do render usa um vídeo preto provisório. **Repetir depois de qualquer mudança na mix.**
- `tools/contato.py`: folha de inspeção de quadros (`--sb` usa a timeline do storyboard).

**Folhas de modelo** (`index.html?sheet=N`): 1–14 como nos capítulos anteriores; **15: o desfecho (Cap. 10)**. **Storyboard:** `index.html?sb=1`.

## Editar falas

1. Editar as linhas `NOVO:`/`PRONÚNCIA:` de `ROTEIRO-EDITAVEL.md` e levar o texto para `lines.json` (`text`; `say` quando a pronúncia difere) ou `falas-texto.json` (Aurin).
2. Rodar `.\ese.ps1 run eldoria-capitulo-10 timeline` (ou `tools/folgas.py` antes). A timeline falha se uma fala não couber, se ficar a menos de 0,3 s da seguinte, se invadir um silêncio real ou se cruzar uma fala de texto.
3. Seguir até `validate`, refazendo as revisões que o runner pedir. Os gestos com tempos fixos ficam em `src/film.js` (constantes `TITLE1`, `MENU1`, `CUR1`, `CANCEL1`, `TILT4`, `ITEMS5`, `WALK6`, `TRACE6`, `FLIP7`, `REV7`, `BOSS7`, `FEN8`, `REPEL8`…`MSG8`, `DESC9`, `SLIDE9`, `POUR10`…`RAISE10`, `NAME11`…`TILT11`, `INSERT12`); muitos são relativos às falas (`at('id', d)`).

## Dependências externas (não copiadas)

- **Biblioteca Lemo-Opuscar** em `lemo_root` (`config/ambiente.local.json`), somente leitura: `core/render/*.mjs`; `core/branding/ese-outro/`; `assets/branding/logo-ese.png`; `styles/pixel-rpg/poster.jpg`.
- **Python do Lemo** (`.venv`): numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper (modelo `small`, cache em `G:\ese-producao\cache\asr`).
- **Node** e Chromium/Playwright; **FFmpeg** (Gyan 9.0.1; ver a atenção acima).
- **edge-tts** (rede) para tomadas novas. As tomadas aprovadas estão em `audio/voice/`.
- **Comparação:** `eldoria-capitulo-09/contact-sheet.jpg` e `eldoria-capitulo-08/contact-sheet.jpg`.

## Série

`../eldoria-temporada/` guarda `BIBLIA.md`, `REFERENCIA-VISUAL.md` (hashes de `serie/`, inclusive `desfecho.js` e `sheet10.js`, acrescentados neste capítulo) e `CONTINUIDADE.md` (estado final da temporada). `src/serie/` é uma cópia conferida por hash; `validate_extra.py` confere os módulos dos Capítulos 1–9.

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
