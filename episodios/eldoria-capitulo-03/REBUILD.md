# REBUILD — Capítulo 3

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 status eldoria-capitulo-03
.\ese.ps1 run eldoria-capitulo-03 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256) e para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`), que exigem inspeção real antes de `approve`.

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json` (12 falas do narrador) |
| timeline | `tools/make_timeline.py` | âncoras das falas; cortes 0·9·18·27·38·46·56·63·78·88·105 (meio compasso a 120 bpm); vinheta em 102 s |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js`, `falas-texto.json` |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura, foley e mix (stems em `audio/`, resumo em `audio/score-events.json`) |
| subtitles / readcheck | compartilhados | `.srt` das falas narradas; `window.TEXTS` na página (inclui as falas de texto) |
| proof | `tools/proof.py` + `tools/goldcheck.mjs` | provas, 19 tiras, cor protegida medida no framebuffer (`validation/gold-check.json`), folhas de modelo 1–5 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg`, `validation/extra-checks.json` |

Fora do runner (registro): `tools/storyboard.py` (storyboard aprovado pelo usuário, timeline provisória `storyboard/`), `tools/roteiro.py` (gera `ROTEIRO-EDITAVEL.md` a partir da timeline).

Folhas de modelo: `index.html?sheet=1|2` (série, Cap. 1), `?sheet=3|4` (grupo, Cap. 2), `?sheet=5` (Iros e o céu, Cap. 3). Storyboard: `index.html?sb=1`.

## Editar falas

1. Editar `ROTEIRO-EDITAVEL.md` (narração em `lines.json`, falas de texto em `falas-texto.json`).
2. `.\ese.ps1 run eldoria-capitulo-03 timeline` — falha se uma fala nova não couber.
3. Seguir até `validate`, refazendo as revisões que o runner pedir.

## Dependências externas (não copiadas)

- Biblioteca Lemo-Opuscar em `lemo_root` (`config/ambiente.local.json`), somente leitura: `core/render/*.mjs`, `core/branding/ese-outro/` (componente, fontes, áudio, validadores), `assets/branding/logo-ese.png`, `styles/pixel-rpg/poster.jpg` (comparação).
- Python do Lemo (`.venv`): numpy, scipy, soundfile, Pillow, faster-whisper (modelo `small`, cache ASR em `G:\ese-producao\cache\asr`).
- Node 24 e Chromium/Playwright conforme a configuração; FFmpeg 9 (essentials).
- edge-tts (rede) para gerar tomadas novas; as tomadas aprovadas estão em `audio/voice/` e no cache `cache/voice`.
- Comparação: `eldoria-capitulo-02/contact-sheet.jpg`, `eldoria-capitulo-01/contact-sheet.jpg`.

## Série

`../eldoria-temporada/`: `BIBLIA.md`, `REFERENCIA-VISUAL.md` (hashes de `serie/`, inclusive `ceu.js` e `sheet3.js` acrescentados neste capítulo), `CONTINUIDADE.md`. O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash (`validate_extra.py` confere os sete módulos dos Capítulos 1 e 2).

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
