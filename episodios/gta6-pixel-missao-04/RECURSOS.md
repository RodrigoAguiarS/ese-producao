# Recursos — Missão 04: Traição na Cidade

## Reaproveitados (sem regeneração)

- `src/shared/{px,font,sprites,extra}.js` das Missões 01–03 (byte a byte); `ui.js` da Missão 03 (com a digitação por palavras do ASR); `src/shared/score.json` é novo (Tema da Traição).
- Personagens e veículos: Beto (rig, casaco coral), **Zeca** (`PEOPLE.zeca`, já cadastrado, só cameo antes), Corvos (`corvo1..3`), conversível **Brisa**, táxi **Besouro**, van, pastel; carros vistos de cima `carTop`.
- Cenários: `scenes/orla.js` (avenida à noite, usada nas cenas 2 e 7), `scenes/farol3.js` (Farol e ponto de salvar, cena 1), `scenes/chase.js` (cidade vista de cima, com novo percurso, `barricade`), `scenes/map.js` (costa para o minimapa).
- Pipeline: `tools/` derivado da Missão 01 (timeline, áudio, provas, validação); voz, ASR, legendas, master e validadores continuam compartilhados.

## Novos

- `scenes/garage.js`: **estacionamento subterrâneo** (teto com vigas, canos, luminárias que falham, parede de concreto, porta da escada, carros dormentes, pilares com faixa de aviso, portão de entrada e de saída que descem, rua à noite depois da saída). Constantes exportadas: `GL, GR, EXIT_X, BRISA_X, TAXI_X, STAIR_X`.
- `scenes/finale.js`: `drawTerminal` (tela do terminal roubado: PROJETO ORÁCULO / CENTRO DE CONTROLE / TORRE MERIDIANA com corte da torre e subsolo em ciano), `drawSkyline` (mirante noturno com a **Torre Meridiana**), `SCR` (retângulo do zoom por mosaico).
- `shared/extra.js`: retrato 32×32 de **Zeca** (olhos ciano = agente do Oráculo), `device()`, `gun()`, `secCam()`. `scenes/chase.js`: `barricade`.
- `main.js`: encenação própria (agentes armados, fuga a pé com obstáculos, passagem sob o portão que desce, perseguição com barricada e van, tremor de tela). Não copiar as tomadas.

## Para a Missão 05

Ver `../gta6-pixel-trilogia/MISSAO-05-GUIA.md`. Reutilizar: `garage.js` (outras partes do subsolo), `finale.js` (Torre Meridiana, terminal), `chase.js`, Zeca e os Corvos como antagonistas, o dispositivo de Beto.
