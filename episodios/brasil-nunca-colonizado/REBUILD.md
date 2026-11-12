# REBUILD — brasil-nunca-colonizado

Reconstrução a partir desta pasta, usando o fluxo oficial do projeto. Lemo é dependência somente de leitura.

## Dependências externas

- Biblioteca Lemo em `lemo_root` (`config/ambiente.local.json`): `core/render/*.mjs`, `core/branding/ese-outro/`, `core/tts/tts_zh.py`, `output/terra-com-aneis/src/coastlines.geojson` (dados de costa).
- Python e Node do `config/ambiente.local.json`; FFmpeg 9.0.1; navegador do Playwright.
- Edge TTS (rede) para vozes não cacheadas; faster-whisper `small` para ASR.

## Fontes do episódio (já em `sources/`)

`sources/raw/*.jpg` (oito arquivos, licenças em `sources/SOURCES.jsonl`) e `tools/footage.py` (ferramenta de busca e registro do Lemo, usada só para obtê-los).

## Etapa não coberta pelo runner

O runner não gera as placas. Rodar antes da produção, ou se mudar qualquer fonte:

```powershell
& "G:\lemo-opuscar\lemo-opuscar\.venv\Scripts\python.exe" -X utf8 -B tools\make_plates.py
```

Gera `assets/plates/`, `assets/sites.json`, `assets/map.json` e copia as fontes do Lemo para `assets/fonts/`. As etapas de imagem declaram `assets` e o `proof` declara `tools/make_plates.py` e `sources/raw`.

## Fluxo

```powershell
.\ese.ps1 status brasil-nunca-colonizado
.\ese.ps1 run brasil-nunca-colonizado validate
```

As revisões `direction`, `visual-review` e `audio-review` são registros de inspeção e precisam ser renovadas se seus insumos mudarem.

## Notas de execução

- `TREATMENT.md` descreve o plano aprovado com tempos-alvo. A timeline final veio da fala real: roteiro encurtado para 77 s de fala e cenas em `[0, 8, 17, 26, 35, 46, 60, 68, 78, 92, 105]`, freio 51–60 s, parada seca em 78 s, citação em 78,6–82,9 s. A fonte de verdade é `timeline.json`, gerada por `tools/make_timeline.py`.
- `asr_prompt` foi ajustado depois de diagnóstico: o prompt inicial fazia o ASR ouvir 2026 como 2022 (`validation/audio-review.md`).
- O `.srt` contém as falas; as legendas gravadas seguem o mesmo `timeline.json`.

## Não incluído

Modelos Whisper e navegador. Biblioteca Lemo. Cache de voz em `G:\ese-producao\cache`.
