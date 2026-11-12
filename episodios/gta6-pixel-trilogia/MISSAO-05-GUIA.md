# MISSÃO 05 — O Código do Destino: guia para quem não viu o histórico

Este arquivo permite produzir a missão final sem a conversa anterior. Siga `G:\ese-producao\PRODUCAO.md`; a biblioteca `lemo_root` é só leitura; estilo **pixel-rpg** (leia `STYLE.md` inteiro); formato 1080×1920, 30 fps, 64 s, oito cenas, vinheta oficial 61–64 s; pasta sugerida `G:\ese-producao\episodios\gta6-pixel-missao-05`. Comece copiando `../gta6-pixel-missao-04` (src, tools, sources, episode.json, index.html) e ajuste episode.json (previous_episodes = missão 04 e missão 03), tratamento, lines.json.

## O que é verdade (fonte de verdade: `CONTINUIDADE.md`, seções das Missões 01–04, e os MP4 publicados)

- Beto (Humberto Aragão), coral, ¢ 0120, HUD da Parte 1 + objetivo; Brisa, Gaivota (ficou no Trem07), táxi, Corvos. A foto e a maleta da Missão 01 guardadas.
- O **Projeto Oráculo** acompanha Beto desde o início: ligação (M01), caminhão Sinaleiro e terminal (M02), Trem07 e PREVISÃO 003 (M03), traição de Zeca (M04). Os **Corvos** são seus agentes. **Zeca** (taxista) é agente, vivo, e avisou "o sistema já viu o final".
- **Centro de controle: subsolo da Torre Meridiana, no Centro** (arranha-céu mais alto; brilho ciano na base). Beto tem um **terminal roubado** com essa localização.
- Previsões pendentes: **Trem07 explode 00:00** (não mostrado), **Beto eliminado 00:04** (não consumado).

## Cronologia que a Missão 05 precisa respeitar

- M04 termina **23:56**. A Parte 2 mostra Beto no Fliperama às **23:58** e no Morro da Antena às **00:31**. A janela livre é **00:00–00:30** (entre o Fliperama e o Morro): a Missão 05 cabe aí (a previsão das 00:04 e o trem das 00:00 também). Começar no Centro Velho, perto do Fliperama, é coerente. Não mudar horários de episódios publicados.
- A Parte 3 acontece depois (amanhecer 05:52; **o ciano some do mundo**; arquivo 02; Marina). Não criar uma Parte 4 nem trazer o ciano de volta ao ambiente depois de 05:52; Marina Vaz e o Arquivo 00 não foram ligados ao Oráculo (decidir só com cuidado).

## Em aberto (decisões editoriais da Missão 05)

Quem criou o Oráculo; o que é o "código do destino"; o que acontece com a previsão das 00:04 e com o Trem07; relação com Marina/cartucho; voz do telefone e observador; destino de Zeca. O gancho de M04 é a pergunta "E se até a sua traição já estivesse prevista?". Sugestão de arco (não obrigatória): entrar na Torre Meridiana pelo subsolo, enfrentar o sistema que já "viu" a traição, achar o código que muda a previsão e **provar que o final não está escrito** (Beto sobrevive às 00:04), sem contradizer a Parte 3.

## Recursos prontos

`garage.js` (subsolo), `finale.js` (Torre e terminal), `chase.js` (perseguição de cima), `orla.js`, `farol3.js`, `extra.js` (Zeca, agentes com `gun`, dispositivo, câmera), `ui.js` (HUD, janelas de voz, `reportFull`), `tools/` (pipeline). Ver `../gta6-pixel-missao-04/RECURSOS.md`. Criar só o que for inédito (interior da Torre, sala de controle, rack central, elevador).

## Resultado produzido

Missão 05 produzida em `../gta6-pixel-missao-05/` (10 cenas, 82 s). Respostas às perguntas abertas e limites de coerência em `CONTINUIDADE.md` ("Missão 05 — O Código do Destino") e `RESUMO-TEMPORADA-01.md`. Cena 10 em madrugada, não amanhecer.
