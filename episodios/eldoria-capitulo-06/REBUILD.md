# REBUILD — Capítulo 6

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 status eldoria-capitulo-06
.\ese.ps1 run eldoria-capitulo-06 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256) e para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`). Cada uma exige inspeção real antes de `approve`.

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json`: 28 falas (8 do narrador, 20 de personagens), com `voice`/`rate`/`pitch`/`say` por fala |
| timeline | `tools/make_timeline.py` + `tools/plano.py` | âncoras (`ANCHOR`); cortes 0·9·18·26·34·45·54·66·77·87·97·110 (meio compasso a 120 bpm); vinheta em 107 s; `silent_box` (caixa muda de Ignira) calculada depois da legenda de kael7 |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js`, `falas-texto.json` (vazio) |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura (ré♯ dórico, diálogo Chama × Arauto), foley, mix com teto por fala, silêncios reais lidos dos eventos `silence` |
| subtitles / readcheck | compartilhados | `.srt` das 28 falas (a caixa muda não entra); `window.TEXTS` na página |
| proof | `tools/proof.py` + `tools/goldcheck.mjs` | provas, 19 tiras, cor protegida medida no framebuffer, folhas de modelo 1–10 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg` (73,4 s, o Arauto revelado), `validation/extra-checks.json` |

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
| 9 | O Arauto Rubro (Cap. 6) |
| 10 | Vau-do-Ferro e interface (Cap. 6) |

**Storyboard:** `index.html?sb=1`.

## Editar falas

1. Editar as linhas `NOVO:`/`PRONÚNCIA:` de `ROTEIRO-EDITAVEL.md` e levar o texto para `lines.json` (`text`; `say` quando a pronúncia difere).
2. Rodar `.\ese.ps1 run eldoria-capitulo-06 voice`, depois `voice-check` e `timeline`. A timeline falha se uma fala nova não couber, ficar a menos de 0,3 s da seguinte ou se a caixa muda de Ignira invadir a pergunta.
3. Seguir até `validate`, refazendo as revisões que o runner pedir. Os gestos e janelas com tempos fixos ficam em `src/film.js`:
   - cenas 1–4: `TITLE1`, `FLICK1`, `RED2`, `CLOCK2`, `LINE3`, `MENU4`/`SEL4`/`RUN4`;
   - cenas 5–7: `TILT5`/`POUR5`/`LIA5`, `ROW6T`/`SW6`, `CUR7`/`VINE7`/`JUMP7`/`SLASH7`;
   - cenas 8–11: `DARK8`/`REV8`/`LOOK8`, `BOSS9`/`MENU9`/`COL9`/`HIT9`/`NO9`, `BACK10`/`CROWN10`, `CUT11`.

## Dependências externas (não copiadas)

- **Biblioteca Lemo-Opuscar** em `lemo_root` (`config/ambiente.local.json`), somente leitura:
  - `core/render/*.mjs`;
  - `core/branding/ese-outro/` (componente, fontes, áudio, validadores, `tools/plan.mjs`);
  - `assets/branding/logo-ese.png`;
  - `styles/pixel-rpg/poster.jpg`.
- **Python do Lemo** (`.venv`): numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper (modelo `small`, cache em `G:\ese-producao\cache\asr`). O Python do PATH não tem Pillow.
- **Node** e Chromium/Playwright, conforme a configuração; **FFmpeg**.
- **edge-tts** (rede) para gerar tomadas novas. As tomadas aprovadas estão em `audio/voice/`.
- **Comparação:** `eldoria-capitulo-05/contact-sheet.jpg` e `eldoria-capitulo-04/contact-sheet.jpg`.

## Série

`../eldoria-temporada/` guarda:
- `BIBLIA.md`;
- `REFERENCIA-VISUAL.md`, com os hashes de `serie/`, inclusive `coroa.js` e `sheet6.js`, acrescentados neste capítulo;
- `CONTINUIDADE.md`.

O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash. `validate_extra.py` confere os módulos dos Capítulos 1–5.

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
