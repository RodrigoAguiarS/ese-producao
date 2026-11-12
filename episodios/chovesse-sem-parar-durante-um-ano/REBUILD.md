# Reconstrução

Na raiz `G:/ese-producao`, execute:

```powershell
.\ese.ps1 run chovesse-sem-parar-durante-um-ano validate
```

O runner retoma somente etapas inválidas na ordem oficial. As revisões `direction`, `audio-review`, `visual-review` e `deliver` exigem inspeção real e registro separado; não são aprovações automáticas.

Fluxo: direction → preflight → voice → voice-check → timeline → events → audio → audio-check → audio-review → subtitles → readcheck → proof → visual-review → render → master → final-asr → validate → deliver.

Dependências externas e versões: `config/ambiente.local.json` e `sources/dependencies.json`. Biblioteca em `G:/lemo-opuscar/lemo-opuscar`, somente leitura. O TTS exige rede apenas se a tomada não estiver em cache; ASR pode exigir modelo local/cache. Nenhuma API paga é usada. A tipografia usa a fonte Bahnschrift do Windows; em outro sistema a métrica de texto muda e o `readcheck` precisa ser refeito.

Arquivos autorais: `index.html`, `src/film.js`, `src/main.js`, `tools/make_timeline.py`, `tools/make_audio.py`, `tools/proof.py`, `tools/validate_extra.py`. A vinheta e o motor isométrico são infraestrutura referenciada, não copiada para alteração.

## Thumbnail (adicionada depois da entrega; não altera vídeo, áudio, legendas nem mix)

Etapas `thumbnail` e `thumbnail-check` do `episode.json` (fora da cadeia até `deliver`):

```powershell
.\ese.ps1 run chovesse-sem-parar-durante-um-ano thumbnail-check
```

Gera `stills/thumb-base_14.02.jpg`, `thumbnail.jpg` (1080 × 1920, JPEG qualidade 95), `validation/thumbnail-layout.json`, `validation/thumbnail-checks.json` e as prévias `validation/thumb-270.jpg` e `thumb-crop-{2x3,3x4,1x1}.jpg`.

Insumos: `thumbnail.html`, `thumbnail.js`, `tools/thumbnail.mjs`, `tools/thumbnail_check.py`, `episode.json` (título e params), `index.html`, `src/`, `timeline.json`, `outro.json`, `{lib}/assets/branding/logo-ese.png`, `{lib}/core/render/{still,page,serve,browser}.mjs` e `chovesse-sem-parar-durante-um-ano.mp4` (só largura e altura). A thumbnail não substitui `poster.jpg`.
