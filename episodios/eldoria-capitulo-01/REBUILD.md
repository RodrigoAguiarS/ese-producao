# REBUILD — Capítulo 1

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 status eldoria-capitulo-01
.\ese.ps1 run eldoria-capitulo-01 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256) e para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`), que exigem inspeção real antes de `approve`.

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json` (15 falas; `s01` = Ignira, FranciscaNeural) |
| timeline | `tools/make_timeline.py` | âncoras das falas, cortes 0·12·20·32·42·52·62·70·80·90·100, vinheta em 97 s |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js` |
| audio | `tools/make_audio.py` | partitura, foley e mix (stems em `audio/`, partitura resumida em `audio/score-events.json`) |
| subtitles / readcheck | compartilhados | `.srt` a partir das falas; `window.TEXTS` na página |
| proof | `tools/proof.py` | provas, tiras, match cut, folha de modelo (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg`, `validation/extra-checks.json` |

Folha de modelo da série: abrir `index.html?sheet=1` e `?sheet=2` (ou `node core/render/still.mjs <episódio> 0 --q sheet=1 --size 1080x1920`).

## Dependências externas (não copiadas)

- Biblioteca Lemo-Opuscar em `lemo_root` (`config/ambiente.local.json`), somente leitura: `core/render/*.mjs`, `core/branding/ese-outro/` (componente, fontes, áudio, validadores), `assets/branding/logo-ese.png`, `styles/pixel-rpg/poster.jpg` (comparação).
- Python do Lemo (`.venv`): numpy, scipy, soundfile, Pillow, faster-whisper (modelo `small`, cache ASR em `G:\ese-producao\cache\asr`).
- Node 24 e Chromium/Playwright conforme a configuração; FFmpeg 9 (essentials).
- edge-tts (rede) para gerar tomadas novas; as tomadas aprovadas estão em `audio/voice/` e no cache `cache/voice`.
- Episódios anteriores usados na comparação: `rhaenys-meleys-vs-aemond-vhagar/contact-sheet.jpg`, `brasil-nunca-colonizado/contact-sheet.jpg`.

## Série

`../eldoria-temporada/`: `BIBLIA.md`, `REFERENCIA-VISUAL.md` (com hashes de `serie/` e das folhas de modelo), `CONTINUIDADE.md`. O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash.

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.

## Versão 2 (2026-11-10)

Falas l07, l11, l12 e s00 reescritas (`ROTEIRO-EDITAVEL.md`). Resultado em `video-v2.mp4` / `video-v2.srt`. Os arquivos de trabalho (`lines.json`, `timeline.json`, `audio/`) estão na v2; o vídeo e o `.srt` originais foram restaurados com o nome `eldoria-capitulo-01.*`, e a versão 1 completa está em `v1-original/` e no ZIP de `backups/`. Para reconstruir a v2: `run … validate` e copiar o MP4/SRT para `video-v2.*`.
