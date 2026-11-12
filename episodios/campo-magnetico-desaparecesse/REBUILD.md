# REBUILD — reconstrução do episódio

Tudo que é necessário para refazer o vídeo está nesta pasta (fontes autorais em `src/` e `tools/`, `lines.json`, `outro.json`, `TREATMENT.md`, `FACTS.md`) mais as dependências externas abaixo. O MP4, o áudio e os relatórios são saídas e podem ser apagados e regenerados.

## Dependências externas (não estão no backup)

| Item | Onde | Observação |
|---|---|---|
| Biblioteca Lemo-Opuscar (somente leitura) | `lemo_root` em `G:\ese-producao\config\ambiente.local.json` (`G:\lemo-opuscar\lemo-opuscar`) | render (`core/render/*.mjs`), vinheta (`core/branding/ese-outro`), `three` 0.170.0 em `node_modules`, fontes `core/fonts/f6.woff2` e `f7.woff2`, `core/audio/sfx.py`, logotipo `assets/branding/logo-ese.png` |
| Python do Lemo (`.venv`) | `python` no mesmo JSON | numpy, scipy, soundfile, Pillow, edge-tts 7.3.1, faster-whisper 1.2.1 |
| Node | `node` no JSON (24.13.0) | scripts de render |
| ffmpeg / ffprobe | `ffmpeg` no JSON (9.0.1 essentials) | |
| Navegador headless | Playwright Chromium (do Lemo) | WebGL com GPU (RTX 3060 na produção original); sem promessa de pixel idêntico em outra GPU ou driver |
| Rede | edge-tts (Microsoft) na 1ª geração das tomadas; o modelo Whisper `small` é baixado na 1ª execução se não existir | tomadas aprovadas ficam em `audio/voice/` e em `cache/voice` |

## Comandos (PowerShell, em `G:\ese-producao`)

```powershell
.\ese.ps1 doctor
.\ese.ps1 status campo-magnetico-desaparecesse
.\ese.ps1 run campo-magnetico-desaparecesse proof          # voz, ASR por tomada, timeline, events, áudio, legendas, readcheck, prova
.\ese.ps1 approve campo-magnetico-desaparecesse direction --note "..."        # só depois de ler TREATMENT.md e FACTS.md
.\ese.ps1 approve campo-magnetico-desaparecesse visual-review --note "..."    # só depois de inspecionar as provas de verdade
.\ese.ps1 run campo-magnetico-desaparecesse validate       # render, master, ASR final e checagens oficiais e complementares
.\ese.ps1 approve campo-magnetico-desaparecesse deliver --note "..."          # só depois de revisar o MP4 final
.\ese.ps1 backup campo-magnetico-desaparecesse
```

## Mapa das fontes

- `src/` — `main.js` (página: timeline, transições, legendas, vinheta), `kit.js` (palco, folhas, partículas, tiras de papel, Terra, satélite), `s12.js`, `s34.js`, `s56.js`, `s78.js` (as oito cenas), `hits.js` (eventos de som a partir da timeline), `scenes.js`; `lib.js`, `paper.js`, `stage.js`, `post.js` vêm do demo do estilo (modificados; ver CREDITS).
- `tools/` — `make_timeline.py` (tomadas → timeline, 8 cenas, legendas por cena, vinheta em 61–64 s), `make_audio.py` (partitura, foley, ambiência, mix), `proof.py` (prova visual), `validate_extra.py` (checks complementares e VALIDATION.md), `stills.sh` e `strip.sh` (apoio à inspeção; usam caminhos desta máquina).
- `episode.json` — manifesto: estilo, episódios anteriores, parâmetros (voz pt-BR-AntonioNeural, rate +5 %, pitch −2 Hz, 1080 × 1920, 30 fps) e todos os insumos de cada etapa.

## Parâmetros que mudam o resultado

Rate da voz (+5 %), texto das falas (`lines.json`), `BETWEEN`, `IN_GAP` e `LEAD` em `make_timeline.py`, semente dos ruídos (`rng` em `make_audio.py`), `SSAA` (padrão 2, `?ssaa=`) em `main.js`. O render é função pura do tempo (determinístico por quadro; conferido em `validate_extra.py`).

## Thumbnail

`.\ese.ps1 run campo-magnetico-desaparecesse thumbnail` renderiza o quadro de 6,7 s pela página do episódio (`tools/thumbnail.mjs` + `core/render/page.mjs`), recompõe o enquadramento e o título, aplica o logo oficial sem distorção e gera `thumbnail.jpg`. O script Python (`tools/thumbnail.py`, Pillow) também cria `validation/thumbnail-report.json` e recortes centrais 2:3, 3:4 e 1:1 em `validation/thumbnail-previews/`. Usa o manifesto, `src/`, timeline/outro, Three.js, fontes IM Fell English e o logo oficial no Lemo (somente leitura), além de Node/Playwright e Python/Pillow. Não altera nem renderiza o MP4, áudio ou legendas. Se já houver uma thumbnail, a anterior é preservada como `thumbnail.previous*.jpg` antes de gerar a nova.
