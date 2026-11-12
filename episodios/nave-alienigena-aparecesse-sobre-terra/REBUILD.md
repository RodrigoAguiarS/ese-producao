# Reconstrução

```powershell
.\ese.ps1 status nave-alienigena-aparecesse-sobre-terra
.\ese.ps1 run nave-alienigena-aparecesse-sobre-terra validate
```

Etapas e insumos estão em `episode.json`, revisão 2 do template, mais a etapa própria `plates` (placas procedurais e `assets/map.json`). Revisões `kind=review` precisam ser refeitas se os insumos mudarem.

**Dependências externas (não copiadas):** Lemo-Opuscar em `lemo_root` (somente leitura), para `core/render`, `core/tts/tts_zh.py`, vinheta `core/branding/ese-outro` e `output/terra-com-aneis/src/coastlines.geojson`; Python do `.venv` do Lemo (numpy, scipy, soundfile, PIL, edge_tts, faster_whisper); Node; FFmpeg; `edge-tts` requer rede na geração de voz.

**Copiadas no episódio:** fontes Barlow Condensed SemiBold e IBM Plex Mono Regular em `assets/fonts/` (OFL), série NOAA em `sources/co2_annmean_mlo.csv`.

**Observações:** render não incremental; 1080×1920, 30 fps; o `master` exige vídeo H.264 compatível. A voz foi escolhida por `lines.json`; mudar texto regenera voz e invalida a timeline. Portabilidade do render entre máquinas/GPUs não foi testada.
