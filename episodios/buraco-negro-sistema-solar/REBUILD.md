# Reconstrução — buraco-negro-sistema-solar

Tudo é reconstruído pelo fluxo compartilhado do projeto produtor (G:\ese-producao). Não há `build.sh` paralelo.

```powershell
cd G:\ese-producao
.\ese.ps1 run buraco-negro-sistema-solar deliver --dry-run   # consulta, sem escrever estado
.\ese.ps1 run buraco-negro-sistema-solar proof               # fontes → provas
.\ese.ps1 run buraco-negro-sistema-solar final-asr           # render → master → ASR final
.\ese.ps1 run buraco-negro-sistema-solar validate            # validadores oficiais e tools/validate_extra.py
```

As revisões (`direction`, `visual-review`, `audio-review`, `deliver`) exigem inspeção real e `ese.ps1 approve`; elas não são geradas automaticamente.

## Dependências externas (não copiadas para o episódio)

- Biblioteca Lemo-Opuscar (somente leitura), em `config/ambiente.local.json` (`lemo_root`): `core/render/*.mjs`, `core/lib.js`, `core/branding/ese-outro` (componente, fontes e áudio), `assets/branding/logo-ese.png`, `core/tts/tts_zh.py` (edge-tts).
- Runtime: Python 3.11 com numpy, scipy, soundfile, Pillow, edge-tts, faster-whisper (modelo `small`, baixado na primeira execução se ausente); Node 24 com playwright-core 1.63 e o Chrome resolvido por `core/render/browser.mjs`; ffmpeg/ffprobe 9.
- Rede: apenas na geração das tomadas de voz (edge-tts) e, uma vez, no download do modelo Whisper.
- Fontes OFL copiadas de arquivos existentes na biblioteca para `fonts/` por `tools/prepare_assets.py` (nenhum download).

## Arquivos do episódio

`episode.json` (manifesto com todas as entradas por etapa, exceções e parâmetros), `lines.json` (falas), `TREATMENT.md`, `FACTS.md`, `CREDITS`, `index.html` e `src/` (`main.js` cenas e eventos de som, `engine.js` papel e tinta, `sim.js` integração N-corpos, `lens.js` lente pontual, `earth_curve.json` e `resid_a.json` gerados por `tools/make_curve.mjs`), `tools/` (`make_timeline.py`, `make_audio.py`, `proof.py`, `check_page.mjs`, `check_sizes.mjs`, `validate_extra.py`, `prepare_assets.py`, `make_curve.mjs`, `common.py`), `validation/` (relatórios e revisões).

## Determinismo e limites

A página é função pura do tempo; as integrações usam passo fixo e semente fixa (`seed: 11`). `src/earth_curve.json` e `src/resid_a.json` são derivados de `src/sim.js` por `tools/make_curve.mjs` (executar com `LEMO_OPUSCAR_HOME` definido) e devem ser regenerados se `sim.js` mudar. Portabilidade do render entre GPUs/fontes/versões não é prometida sem nova validação. Backup: `.\ese.ps1 backup buraco-negro-sistema-solar`.

## Thumbnail (adicionada depois da entrega; não altera vídeo, áudio, legendas nem mix)

Etapas `thumbnail` e `thumbnail-check` do `episode.json` (fora da cadeia até `deliver`):

```powershell
.\ese.ps1 run buraco-negro-sistema-solar thumbnail-check
```

Gera `stills/thumb-base_33.5.jpg`, `thumbnail.jpg` (1080 × 1920, JPEG qualidade 95), `validation/thumbnail-layout.json`, `validation/thumbnail-checks.json` e as prévias `validation/thumb-270.jpg` e `thumb-crop-{2x3,3x4,1x1}.jpg`.

Insumos: `thumbnail.html`, `thumbnail.js`, `tools/thumbnail.mjs`, `tools/thumbnail_check.py`, `episode.json` (título e params), `index.html`, `src/`, `timeline.json`, `fonts/`, `outro.json`, `{lib}/assets/branding/logo-ese.png`, `{lib}/core/render/{still,page,serve,browser}.mjs` e `buraco-negro-sistema-solar.mp4` (só largura e altura). A thumbnail não substitui `poster.jpg`.
