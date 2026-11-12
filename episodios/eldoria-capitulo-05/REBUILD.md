# REBUILD — Capítulo 5

Reconstrução pelo fluxo do produtor (sem pipeline paralelo). Em PowerShell, na pasta `G:\ese-producao`, roda-se uma etapa por vez:

```powershell
.\ese.ps1 status eldoria-capitulo-05
.\ese.ps1 run eldoria-capitulo-05 validate
```

O runner reaproveita etapas com insumos idênticos (SHA-256). Ele para nas revisões pendentes (`direction`, `audio-review`, `visual-review`, `deliver`), que exigem inspeção real antes de `approve`.

## Ordem e arquivos do episódio

| Etapa | O que roda | Arquivos autorais |
|---|---|---|
| voice / voice-check | `tools/voz.py`, `tools/tecnico.py` (compartilhados) | `lines.json`: 27 falas (7 do narrador, 20 de personagens, 3 de Ignira), com `voice`/`rate`/`pitch`/`say` por fala |
| timeline | `tools/make_timeline.py` + `tools/plano.py` | âncoras das falas (`ANCHOR`); cortes 0·10·20·29·37·45·55·65·78·86·97·110 (meio compasso a 120 bpm); vinheta em 107 s |
| events | `core/render/events.mjs` na página | `index.html`, `src/main.js`, `src/film.js`, `src/world.js`, `src/serie/*.js`, `falas-texto.json` (vazio: personagens são falados) |
| audio | `tools/make_audio.py` + `tools/chip.py` | partitura (dó♯ dórico, motivo → inversão → retrógrado), foley, mix com teto por fala, abafamento do Avesso (44–91,9 s) e silêncios reais em 42,2–42,9 e 92,0–92,8 s |
| subtitles / readcheck | compartilhados | `.srt` de todas as falas; `window.TEXTS` na página |
| proof | `tools/proof.py` + `tools/goldcheck.mjs` | provas, 19 tiras, cor protegida medida no framebuffer (`validation/gold-check.json`), folhas de modelo 1–8 (`stills/ref`) |
| render / master / final-asr | `core/render/video.mjs` (30 fps, 3 workers), `tools/tecnico.py` | — |
| validate | oficiais + `tools/validate_extra.py` | `VALIDATION.md`, `poster.jpg`, `validation/extra-checks.json` |

Fora do runner (registro):
- `tools/storyboard.py`: storyboard aprovado pelo usuário, com `tools/timeline_provisoria.py`;
- `tools/roteiro.py`: gera `ROTEIRO-EDITAVEL.md` a partir da timeline (`--provisorio` usa a do storyboard);
- `tools/analise_audio.py`: espectrograma, silêncios, níveis por fala e ASR de cada fala recortada da mix (apoio à revisão sonora; não é audição);
- `tools/contato.py`: folha de contato de quadros de desenvolvimento.

Folhas de modelo: `index.html?sheet=1|2` (série, Cap. 1), `3|4` (grupo, Cap. 2), `5` (Iros e o céu, Cap. 3), `6` (Thessa, Cap. 4), `7` (o Avesso) e `8` (figuras e interface, Cap. 5). Storyboard: `index.html?sb=1`.

## Editar falas

1. Editar as linhas `NOVO:`/`PRONÚNCIA:` de `ROTEIRO-EDITAVEL.md` e levar o texto para `lines.json` (`text`; `say` quando a pronúncia difere).
2. `.\ese.ps1 run eldoria-capitulo-05 voice`, depois `voice-check` e `timeline`. A timeline falha se uma fala nova não couber ou ficar a menos de 0,3 s da seguinte.
3. Seguir até `validate`, refazendo as revisões que o runner pedir. Gestos e janelas ligados a tempos fixos estão em `src/film.js`: `LEAD`, `TITLE2`, `WIPE`/`READ3`, `DRAW4`/`CONE4`, `CROSS`/`FLIP5`/`BOOT5`, `TILT6`, `RISE8`/`TH8`/`NA8`/`KA8`, `DIVE`/`SNAP`/`FLOOD`, `CUT11`.

## Dependências externas (não copiadas)

- Biblioteca Lemo-Opuscar em `lemo_root` (`config/ambiente.local.json`), somente leitura: `core/render/*.mjs`, `core/branding/ese-outro/` (componente, fontes, áudio, validadores, `tools/plan.mjs`), `assets/branding/logo-ese.png`, `styles/pixel-rpg/poster.jpg`.
- Python do Lemo (`.venv`): numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper (modelo `small`, cache ASR em `G:\ese-producao\cache\asr`). O Python do PATH não tem Pillow.
- Node e Chromium/Playwright conforme a configuração; FFmpeg.
- edge-tts (rede) para gerar tomadas novas. As tomadas aprovadas estão em `audio/voice/` e no cache `cache/voice`.
- Comparação: `eldoria-capitulo-04/contact-sheet.jpg` e `eldoria-capitulo-03/contact-sheet.jpg`.

## Série

`../eldoria-temporada/` guarda `BIBLIA.md`, `REFERENCIA-VISUAL.md` (hashes de `serie/`, inclusive `avesso.js` e `sheet5.js`, acrescentados neste capítulo) e `CONTINUIDADE.md`. O render só enxerga a pasta do episódio, por isso `src/serie/` é uma cópia conferida por hash; `validate_extra.py` confere os módulos dos Capítulos 1–4.

Render e áudio não têm portabilidade garantida entre máquinas, GPUs e versões sem nova validação.
