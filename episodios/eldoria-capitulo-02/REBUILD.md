# REBUILD — Capítulo 2

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`:

```powershell
.\ese.ps1 status eldoria-capitulo-02
.\ese.ps1 run eldoria-capitulo-02 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256) e para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`), que exigem inspeção real antes de `approve`.

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json` (14 falas; `s01` = Ignira, FranciscaNeural) |
| timeline | `tools/make_timeline.py` | âncoras das falas; cortes 0·10·20·28·38·48·56·64·78·88·105; vinheta em 102 s |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js` |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura, foley e mix (stems em `audio/`, resumo em `audio/score-events.json`) |
| subtitles / readcheck | compartilhados | `.srt` das falas; `window.TEXTS` na página |
| proof | `tools/proof.py` | provas, 13 tiras, match cut calculado (`validation/match-cut.json`), folhas de modelo 1–4 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg`, `validation/extra-checks.json` |

Folhas de modelo: `index.html?sheet=1` e `?sheet=2` (série, Cap. 1), `?sheet=3` e `?sheet=4` (grupo, Cap. 2).
Roteiro editável: `ROTEIRO-EDITAVEL.md` (mesmo formato do Capítulo 1).

## Dependências externas (não copiadas)

- Biblioteca Lemo-Opuscar em `lemo_root` (`config/ambiente.local.json`), somente leitura: `core/render/*.mjs`, `core/branding/ese-outro/` (componente, fontes, áudio, validadores), `assets/branding/logo-ese.png`, `styles/pixel-rpg/poster.jpg` (comparação).
- Python do Lemo (`.venv`): numpy, scipy, soundfile, Pillow, faster-whisper (modelo `small`, cache ASR em `G:\ese-producao\cache\asr`).
- Node 24 e Chromium/Playwright conforme a configuração; FFmpeg 9 (essentials).
- edge-tts (rede) para gerar tomadas novas; as tomadas aprovadas estão em `audio/voice/` e no cache `cache/voice`.
- Comparação: `eldoria-capitulo-01/contact-sheet.jpg`, `rhaenys-meleys-vs-aemond-vhagar/contact-sheet.jpg`.

## Série

`../eldoria-temporada/`: `BIBLIA.md`, `REFERENCIA-VISUAL.md` (hashes de `serie/`, inclusive `grupo.js` e `sheet2.js` acrescentados neste capítulo), `CONTINUIDADE.md`. O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash (`validate_extra.py` confere os cinco módulos do Capítulo 1).

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
