# Recursos — Missão 05: O Código do Destino

## Reaproveitados (sem regeneração)

- `src/shared/{px,font,sprites,extra,ui}.js` das missões anteriores (px.js com a correção de `rect`); `score.json` = Tema da Traição (Missão 04).
- Personagens e veículos: Beto, **Zeca** (retrato e rig), Corvos (`corvo1..3`) com arma na mão, caminhão Sinaleiro e trem (Missões 02–03), maleta e fotografia (Missão 01).
- Cenários: `lot.js` (Missão 01: lote, maleta, fotografia, agora com `photoSrc` exportado), `garage.js` e `finale.js` (Missão 04: estacionamento e mirante com a Torre), `world.js`/`assets.js`/`mission.js` (Missões 02–03: sala do observador, racks, trem, ponte).
- Pipeline: voz, ASR, legendas, master e validadores compartilhados; `tools/` derivado da Missão 04.

## Novos

- `src/scenes/centro.js`: Torre Meridiana em mundo alto (`drawTowerView`), corredor do Centro Oráculo (`drawCorridor`, lasers, portas blindadas, persianas, câmera com cone), arquivo de monitores (`drawArchive`), sala do observador de costas e busto de Zeca de frente, orbe do Oráculo, diagrama de fundo, câmara do núcleo com botão, alarme por dither (`tint`).
- `src/main.js`: dez cenas, `sweepMix`, `typed`, braço do botão, agentes com arma.
- Áudio: resolução em ré maior, eventos `hum`, `ding`, `laser`, `siren`, `powerdown`, `press`, `tick`, `wind`.
- Pipeline (apenas este episódio): `tools/tecnico_s.py`, `tools/preflight_s.py`, `tools/audio_check_s.py`.

## Para qualquer episódio futuro

Temporada 1 encerrada (`../gta6-pixel-trilogia/RESUMO-TEMPORADA-01.md`). Reutilizar `centro.js` para interiores tecnológicos e `sweepMix` para mudanças de ângulo.
