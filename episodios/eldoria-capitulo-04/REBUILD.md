# REBUILD — Capítulo 4

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`, roda-se uma etapa por vez:

```powershell
.\ese.ps1 status eldoria-capitulo-04
.\ese.ps1 run eldoria-capitulo-04 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256). Ele para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`), que exigem inspeção real antes de `approve`.

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json`: 23 falas, 9 do narrador e 14 de personagens, com `voice`/`rate`/`pitch`/`say` por fala |
| timeline | `tools/make_timeline.py` + `tools/plano.py` | âncoras das falas (`ANCHOR`); cortes 0·9·19·27·39·48·56·64·80·89·105 (meio compasso a 120 bpm); vinheta em 102 s |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js`, `falas-texto.json` (vazio: personagens são falados) |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura, foley, mix com teto por fala e silêncios reais em 26,0 e 55,0 s (stems em `audio/`, resumo em `audio/score-events.json`) |
| subtitles / readcheck | compartilhados | `.srt` de todas as falas; `window.TEXTS` na página |
| proof | `tools/proof.py` + `tools/goldcheck.mjs` | provas, 18 tiras, cor protegida medida no framebuffer (`validation/gold-check.json`), folhas de modelo 1–6 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg`, `validation/extra-checks.json` |

Fora do runner (registro):
- `tools/storyboard.py`: storyboard aprovado pelo usuário, com `tools/timeline_provisoria.py` e amostras em `storyboard/vozes/`;
- `tools/roteiro.py`: gera `ROTEIRO-EDITAVEL.md` a partir da timeline (`--provisorio` usa a do storyboard).

Folhas de modelo:
- `index.html?sheet=1|2`: série, Cap. 1;
- `?sheet=3|4`: grupo, Cap. 2;
- `?sheet=5`: Iros e o céu, Cap. 3;
- `?sheet=6`: Thessa e a muralha, Cap. 4.

Storyboard: `index.html?sb=1`.

## Editar falas

1. Editar as linhas `NOVO:`/`PRONÚNCIA:` de `ROTEIRO-EDITAVEL.md` e levar o texto para `lines.json` (`text`; `say` quando a pronúncia difere).
2. `.\ese.ps1 run eldoria-capitulo-04 voice`, depois `voice-check` e `timeline`. A timeline falha se uma fala nova não couber; o limite de cada fala aparece no roteiro.
3. Seguir até `validate`, refazendo as revisões que o runner pedir. Expressões e gestos ligados a tempos fixos estão em `src/film.js`: `POINT1`, `kExpr` da cena 5, `MARK6`/`SIL6`, `KA`/`SUN8`, `PARTY10`/`CUT10`.

## Dependências externas (não copiadas)

- Biblioteca Lemo-Opuscar em `lemo_root` (`config/ambiente.local.json`), somente leitura:
  - `core/render/*.mjs`;
  - `core/branding/ese-outro/` (componente, fontes, áudio, validadores, `tools/plan.mjs`);
  - `assets/branding/logo-ese.png`;
  - `styles/pixel-rpg/poster.jpg` (comparação).
- Python do Lemo (`.venv`): numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper (modelo `small`, cache ASR em `G:\ese-producao\cache\asr`).
- Node e Chromium/Playwright conforme a configuração; FFmpeg.
- edge-tts (rede) para gerar tomadas novas. As tomadas aprovadas estão em `audio/voice/` e no cache `cache/voice`.
- Comparação: `eldoria-capitulo-03/contact-sheet.jpg` e `eldoria-capitulo-02/contact-sheet.jpg`.

## Série

`../eldoria-temporada/` guarda:
- `BIBLIA.md`;
- `REFERENCIA-VISUAL.md`, com os hashes de `serie/`, inclusive `muralha.js` e `sheet4.js`, acrescentados neste capítulo;
- `CONTINUIDADE.md`.

O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash; `validate_extra.py` confere os nove módulos dos Capítulos 1–3.

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
