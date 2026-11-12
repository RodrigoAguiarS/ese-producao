# Reconstrução

Na raiz `G:/ese-producao`, execute:

```powershell
.\ese.ps1 run ia-controlasse-todas-cidades validate
```

O runner retoma somente etapas inválidas na ordem oficial. Revisões `direction`, `audio-review`, `visual-review` e `deliver` exigem inspeção real e registro separado; não são aprovações automáticas.

Fluxo: direction → preflight → voice → voice-check → timeline → events → audio → audio-check → audio-review → subtitles → readcheck → proof → visual-review → render → master → final-asr → validate → deliver.

Dependências externas e versões: `config/ambiente.local.json` e `sources/dependencies.json`. Biblioteca em `G:/lemo-opuscar/lemo-opuscar`, somente leitura. O TTS exige rede apenas se a tomada não estiver em cache; ASR pode exigir modelo local/cache. Nenhuma API paga é usada.

Arquivos autorais: `index.html`, `src/film.js`, `src/main.js`, `src/engine.js`, `tools/make_timeline.py`, `tools/make_audio.py`, `tools/proof.py`, `tools/validate_extra.py`. A vinheta e o motor isométrico são infraestrutura referenciada, não copiada para alteração.
