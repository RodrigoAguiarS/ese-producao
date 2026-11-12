# Reconstrução — todo-gelo-planeta-derretesse

Requisitos: `config/ambiente.local.json` válido (Python/Node/FFmpeg/navegador), biblioteca Lemo em `lemo_root`, faster-whisper carregável, edge-tts com rede.

```powershell
.\ese.ps1 status todo-gelo-planeta-derretesse
.\ese.ps1 run todo-gelo-planeta-derretesse validate
```

Ordem do manifesto: direction → preflight → map → voice → voice-check → timeline → events → audio → audio-check → audio-review → subtitles → readcheck → proof → visual-review → render → master → final-asr → validate → deliver.

- Regra do canal: 90–120 s (90 s preferenciais) e 8–12 cenas, adotada em 2026-11-09. Versões anteriores dos arquivos alterados: `backups/regra-90-120-20261109`.
- `tools/oficial_90s.py` envolve preflight, audio-check e validate, e registra o resultado em `validation/excecao-*.json`. Com a regra atual, não há reprovação a aceitar.
- `assets/`: gerado por `tools/prepare_map.py` a partir das costas Natural Earth 1:110m locais e relevo esquemático autoral. Determinístico.
- `src/engine.js` reexporta o motor do Lemo; `index.html` é servido pela ferramenta oficial.
- Fontes: Bahnschrift (sistema) e Barlow Condensed (vinheta).
- `make_timeline.py` admite ausência de `words-pt.json` só em rascunho local; no pipeline roda após `voice-check`, e `validate_extra.py` reprova se `asr_words_present` não for verdadeiro.
- `rascunho/` e `styleframe/` são material de trabalho, fora do pipeline.

## Thumbnail (adicionada depois da entrega; não altera vídeo, áudio, legendas nem mix)

Etapas `thumbnail` e `thumbnail-check` do `episode.json` (fora da cadeia até `deliver`):

```powershell
.\ese.ps1 run todo-gelo-planeta-derretesse thumbnail-check
```

Gera `stills/thumb-base_31.14.jpg`, `thumbnail.jpg` (1080 × 1920, JPEG qualidade 95), `validation/thumbnail-layout.json`, `validation/thumbnail-checks.json` e as prévias `validation/thumb-270.jpg` e `thumb-crop-{2x3,3x4,1x1}.jpg`.

Insumos: `thumbnail.html`, `thumbnail.js`, `tools/thumbnail.mjs`, `tools/thumbnail_check.py`, `episode.json` (título e params), `index.html`, `src/`, `timeline.json`, `assets/`, `outro.json`, `{lib}/assets/branding/logo-ese.png`, `{lib}/core/render/{still,page,serve,browser}.mjs` e `todo-gelo-planeta-derretesse.mp4` (só largura e altura). A thumbnail não substitui `poster.jpg`.
