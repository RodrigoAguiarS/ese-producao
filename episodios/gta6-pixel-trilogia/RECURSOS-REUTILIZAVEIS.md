# RECURSOS REUTILIZÁVEIS (produzidos na Parte 1)

Tudo o que existe está em `parte-1/` e foi desenhado/sintetizado **em código**, sem imagens, amostras ou fontes externas (exceto a vinheta e o logotipo oficiais do canal). O que se reaproveita é **infraestrutura, sprites, paleta, motivos e regras**; composições, câmeras e animações de cada parte são novas (regra de `PRODUCAO.md`).

## Infraestrutura (copiar para `parte-N/src/shared/` e declarar nos `inputs`)

| Arquivo | O que faz |
|---|---|
| `src/shared/px.js` | Framebuffer **180×320** indexado, paleta de 36 cores, **LUTs** (`dia`, `tarde`, `poente`, `noite`, `luar`, `lit`, `noiteQuarto`, `colapso1-3`, `faded`, `glitch`), dither Bayer 4×4, mosaico, dissolução, `expandInto` (zoom por mosaico de miniatura), `applyLUT`, `present` (×6 exato) |
| `src/shared/font.js` | Fonte pixel própria em maiúsculas com acentos PT-BR, `text`, `bigText` (3× com contorno), `wrapPx` |
| `src/shared/ui.js` | `win` (janela de 3 camadas, skins `blue`/`warm`/`night`), `dialog` (**caixa de diálogo = legenda**, digita com a voz), `hud`, `sysWin`, `hand` (cursor), registro `REG`/`report` para `window.TEXTS` |
| `src/shared/sprites.js` | Rig de pessoa (`person`), `car` (conversível "brisa", táxi, van, pastel), `palm` |
| `src/shared/score.json` | **Tema A de Porto Coral** (8 compassos, 100 bpm, lá dórico): melodia, baixo, acordes, jingle do título, arpejo do ponto de salvar, vozes da dominante |

Engine de áudio: `tools/make_audio.py` (instrumentos chip: `pulse`, `tri4`, `lfsr_noise`, `kick/snare/hat`, `echo_snes`, `crush`; foley: `blip`, `sweep`, `breath`, `glitch`, `fanfare`, `bitdrop`, `heart`...). Timeline e pipeline: `tools/make_timeline.py`, `tools/proof.py`, `tools/validate_extra.py`, `tools/check_page.mjs`, `tools/common.py` (adaptados a cada parte, mudando só o que o roteiro exige).

## Sprites (em `sprites.js`)

- **Beto** (`PEOPLE.beto`): poses `walk` (4 quadros), `stand`, `sit`, `back`, `car`; cabeça `side`/`front`/`back`; casaco coral com cauda. **Dona Cida** (`wave`, `stand`), **Seu Tonico** (`fish`, cabeça `front`, `cyanEyes`), **Zeca** (boné vermelho; só cadastrado).
- Veículos: `car('brisa'|'taxi'|'van'|'pastel')`. Vegetação: `palm(altura, inclinação, seed)`.
- A fazer nas próximas partes (não existem ainda): retratos 32×32, Marina Vaz, moto "Gaivota", barco "Maria Luz", figurantes com paletas trocadas.

## Cenários e props (em `src/scenes/`)

- `room.js`: **quarto de Beto** (frente e de costas), TV de tubo com estática/falha, console genérico, cartucho (pequeno e grande), relógio de parede, calendário, LED digital, tapete.
- `title.js`: **tela de título** "PORTO / CORAL" (pôr do sol, sol listrado, skyline, palmeiras) e falha de boot.
- `map.js`: **mapa vertical de Porto Coral** (costa, avenida da Orla, quadras, península do Farol, porto, quiosques da Praia do Sol, tráfego e pessoas em rotas fixas) com pan.
- `world.js`: rua em **rolagem lateral** com parallax (`drawDrive`), **quiosque da Dona Cida** (`drawKiosk`), **píer noturno** (`drawPier`), **Farol** com torre de 7 faixas, porta de ferro e feixe giratório (`drawFarol`), **ponto de salvar** (cartucho dourado giratório, `saveSpot`).
- `main.js` (da Parte 1) mostra como compor janelas de ROM, missão, rádio, arquivos, PiP e colapso por LUT; não copiar a ordem das cenas.

## Interface

HUD (`♥ ¢ relógio`), janela de ROM, janela de missão com cursor, janela de arquivos, janela de sistema, caixa de diálogo (legenda) e `PiP`. Regras em `ESTILO-VISUAL.md`.

## Efeitos sonoros e trilha

- Música: tema A (`score.json`) com eco SNES; jingle do título; arpejo do ponto de salvar; dominante E7sus suspensa (a Parte 3 resolve em lá menor).
- Foley sintetizado: blips de cursor/seleção, abertura de janela, assopro (único som orgânico), clack/thunk do cartucho, estática, falha de boot, buzz, buzina, freada, passos, fanfarra de item, glitch, estouro, bit-drop (4 degraus), batimento, "arquivo recusado" (buzz duplo).
- Reuso: reaproveitar `make_audio.py` mudando `T`/eventos; **não** copiar os tempos da Parte 1.

## Como iniciar a Parte 2 (instrução objetiva)

1. Abra `G:\ese-producao` e peça: *"Produza a PARTE 2 da minissérie gta6-pixel-trilogia"* (a mesma conversa serve; a sessão nova relê `PRODUCAO.md`, `STYLE.md` do pixel-rpg e os documentos desta pasta).
2. Ler, nesta ordem: `SERIES_BIBLE.md`, `CONTINUIDADE.md`, `PLANO-PARTE-2.md`, `parte-1/VALIDATION.md`, `parte-1/TREATMENT.md`.
3. Criar a pasta `episodios/gta6-pixel-trilogia/parte-2/` com a mesma estrutura de `parte-1/` (`src/shared` copiado de `parte-1/src/shared`, `tools/*.py`, `episode.json` com `style: pixel-rpg`, `previous_episodes` = `parte-1` + `buraco-negro-sistema-solar`, as mesmas `exceptions`; **cuidado**: escrever caminhos do Windows com barras normais `/`).
4. Escrever o **TREATMENT.md próprio** (três estruturas, escolha), `FACTS.md`, `lines.json` (8 cenas, ~64 s, pergunta final, convite oficial) e só então a arte; usar `.\ese.ps1 run gta6-pixel-trilogia/parte-2 <etapa>` (`preflight`, `voice-check`, `timeline`, `readcheck`, `proof`, revisões, `render`, `validate`).
5. Manter: protagonista, paleta (coral = Beto, ciano = o impossível), HUD, cidade, narrador (`pt-BR-AntonioNeural`), 8 cenas/64 s/vinheta, tema A. Adicionar só os elementos permitidos em `PLANO-PARTE-2.md`.
6. Terminar a Parte 2 deixando a dominante de novo suspensa e atualizando `CONTINUIDADE.md` com os novos fatos canônicos.

## Novos recursos da Parte 2 (em `parte-2/`)

- `src/shared/px.js` ganhou `swirl` (redemoinho de encontro) e as LUTs `chuva1/2` e `alvorada1/2`; `ui.js` ganhou `hud` de duas linhas (SEGREDOS / ATENÇÃO), `talk` (fala com retrato), `itemWin` (item obtido), `fileChip` e cor opcional na caixa de diálogo; `extra.js` tem retratos 32×32, moto `Gaivota` e figurantes.
- Cenas: `map2.js` (mapa noturno com rota e marcos novos), `arcade.js` (recursão da tela), `hill.js` (torre), `avenue.js` (rolagem com seguidores), `warehouse.js` (travelling), `room2.js` (quarto, chuva sincronizada), `house.js` (fachada e close da fita), `pier.js` (cais e ilha).
- Áudio: `tools/make_audio.py` da Parte 2 (arranjo por cena, voz de rádio, chuva, alertas); `make_timeline.py` calcula o início da cena 8 para o convite terminar em 60,85 s; `proof.py`, `validate_extra.py` e `check_page.mjs` adaptados.
- Lições: o `readcheck` exige que **todo texto** fique inteiro na tela ≥ 1,5 s + 1/15 s por caractere desde o primeiro quadro em que entra em `TEXTS` (relatar o texto completo, não a parte digitada); contadores que mudam de texto precisam ficar tempo suficiente em cada valor; a HUD fica em todas as cenas para não reiniciar a contagem.

## Como iniciar a Parte 3 (instrução objetiva)

1. Peça: *"Produza a PARTE 3 da minissérie gta6-pixel-trilogia"* (mesma conversa ou nova; a sessão relê `PRODUCAO.md`, o STYLE do pixel-rpg e esta pasta).
2. Leia, nesta ordem: `SERIES_BIBLE.md`, `CONTINUIDADE.md` (fatos das Partes 1 e 2), `PLANO-PARTE-3.md`, `parte-2/VALIDATION.md`, `parte-2/TREATMENT.md`.
3. Crie `parte-3/` copiando `parte-2` (`src/shared`, `src/scenes` úteis, `tools/*`, `episode.json` com `previous_episodes` = `parte-2` + `parte-1`; mesmas `exceptions`; caminhos do Windows com `/`).
4. Escreva TREATMENT próprio (três estruturas), FACTS, `lines.json` (8 cenas, ~64 s, pergunta final, convite) e só então a arte. Use fala com folga: 7 cenas de ~6 s + cena 8 com pergunta e convite.
5. Mantenha: coral só em Beto, ciano só no impossível (na resolução o ciano **desaparece**), HUD, narrador, 8 cenas/64 s/vinheta. **Resolva a dominante E7sus em lá menor/maior** na última cena. Decida o destino do ARQUIVO 01 e da voz de Marina (a escolha final é de Beto).

## Novos recursos da Parte 3 (em `parte-3/`)

- `px.js`: `wave` (varredura Bayer para a inundação de paleta) e as LUTs `manhaQuarto` e `manhaSuave`. `ui.js`: `voiceWin` (retrato + voz de rádio), `fileCard`, `saveMenu` (janela SALVAR JOGO), `itemWin` com altura opcional.
- Cenas: `dock.js` (cais, barco `boat()`, chave), `sea.js` (travessia com parallax e ilha ciano), `isle.js` (porta do Arquivo 00, relógio parado), `archive.js`, `farol3.js` (farol em versão noite e manhã + ponto de salvar), `credits.js` (mapa de manhã + créditos), `room3.js` (quarto de manhã com cartucho).
- Áudio: `make_audio.py` com silêncio real a partir de `events.json`, degraus de colapso que tiram uma camada por vez, banda inteira na inundação e resolução E7 → Am; `make_timeline.py` com cena de dois falantes e tempos mínimos de imagem por cena.
- Lições: o `readcheck` exige permanência de todo texto (créditos em páginas, não em rolagem contínua); reformular falas em que o ASR confunde homófonos ("a Beto"/"aberto", "hesita"/"exita").

## Fim da trilogia

A série termina na Parte 3. Qualquer continuação exigiria nova decisão editorial: o arquivo 02 está salvo, a ilha sumiu, o ciano acabou e a dominante foi resolvida.

## Novos recursos da Missão 01 (em `../gta6-pixel-missao-01/src/`)

- `shared/px.js`: **correção** de `FB.rect` (retângulo inteiramente à esquerda com índice final negativo pintava o quadro todo); as partes 1–3 não foram alteradas. `ui.js`: `hudM` (HUD da Parte 1 + linha de objetivo), `missionWin` (aceitar/recusar), `reportFull` (só relata texto inteiro no quadro). `extra.js`: capangas, retrato da voz, `maleta`, `carTop` (carros de cima com 16 ângulos). `sprites.js`: carros `corsario` e `corvo`.
- Cenas: `orla.js` (avenida à noite com parallax, orelhão, pórtico), `port.js` (Cais Sete), `chase.js` (cidade vista de cima, percurso com curvas, fumaça, faíscas, faróis), `alley.js` (beco/rua/fábrica por colunas do mundo e minimapa), `lot.js` (estacionamento, maleta e fotografia). `score.json`: Tema da Missão (lá menor, 120 bpm).
- Lições: o tempo de leitura de cada texto precisa caber na cena (janelas de ≥ 3 s); texto que rola deve ser relatado só quando inteiro no quadro.

## Novos recursos da Missão 02 (em `../gta6-pixel-missao-02/`)

- **Sem regeneração:** `src/shared/{px,font,sprites,extra}.js` preservam byte a byte os arquivos da Missão 01. `ui.js` recebe somente extensão local para digitar palavras pelos timestamps ASR. Beto, Brisa, Corvos, táxi, van, fonte e paleta continuam os mesmos; fontes/hashes em `sources/reuse.json`.
- **Ambientes reaproveitados:** desenho do Cine Aurora (`scenes/lot.js`, só ambiente), Orla (`orla.js`), grade/telhados (`chase.js`, sem trajetória antiga), Distrito das Fábricas (`alley.js`, sem rota/minimapa anterior). Usar como recursos de mundo, nunca copiar as tomadas/traçados de `main.js`.
- **Novos sprites e cenários, `src/mission.js`:** `truck(f,open)` e `truckTop(f)` do Sinaleiro vermelho; `bridgeTop`/`bridgeSide` da Ponte do Estaleiro; `racks` com LEDs e cabos; `trainForecast` com locomotiva/vagões e explosão em monitor. Inventário detalhado em `RECURSOS.md`; novo código não modifica episódios antigos.
- **Animação e áudio:** novas trajetórias/agenda em `src/main.js`, `events.json`, timeline de 64 s e oito cenas. Score original novo em `tools/make_audio.py`; instrumentos chip anteriores extraídos em `src/shared/chip.py`. Não copiar tempos ou composição de perseguição para a Missão 03.
- **Reconstrução:** runner revisão 2 existente, `ese.ps1 run gta6-pixel-missao-02 validate`; prepare importa primitivas por leitura, TTS/ASR/subtitles/master/validadores continuam compartilhados. Mesma configuração comprovada de render: 180×320 ×6, saída 1080×1920, 30 fps, H.264, 3 workers. Não mudar para 16:9.
- **Gancho reutilizável:** terminal PROJETO ORÁCULO e a previsão do trem. Autor/mecanismo/local/hora seguem desconhecidos. Na Missão 03, criar novas ações e encenação para tentar impedir a explosão, antes da resolução cronológica da Parte 3.
- **Integridade e revisão:** `sources/preservation.json` guarda hashes de 212 arquivos de episódios anteriores; VALIDATION.md relata conferência real, provas e limitações sonoras. Não confundir ASR/medição com audição nem marcar deliver automaticamente.

## Novos recursos da Missão 03 — O Trem Fantasma

- Origem em `../gta6-pixel-missao-03/`. `src/shared/{px,font,ui,sprites,extra}.js` e `chip.py` preservam infraestrutura da Missão02; ambientes industriais existentes em `src/scenes/alley.js`. Gaivota/trem/racks não foram regenerados.
- **`src/assets.js`:** `motoBare(f)` é a Gaivota original sem o figurante, pronta para compor condutor; `trainCar(fb,x,y,t,i)` preserva locomotiva/vagões da Missão02 com coordenadas livres e rodas; `racks` preserva módulos/LEDs. Proveniência e hashes em `sources/reuse.json`.
- **`src/world.js`:** composição Beto/Gaivota, escala inteira de trem, trilhos/dormentes, armazéns, interior móvel com janelas animadas, caixas, terminais, câmera com servo e sala/monitor do observador. **`src/main.js`:** novo embarque com arco/alça/porta, circulação/interação, ameaça e vigilância; são tomadas/tempos próprios, não copiar para a Missão04.
- **Áudio/legendas:** score ferroviário original e agenda nova; instrumentos chip preservados; dez falas, palavras por ASR e SRT da mesma timeline. Pipeline técnico compartilhado continua existente,64s/8cenas/1080×1920/30fps/vinheta61–64.
- **Gancho da Missão04 — Traição na Cidade:** PREVISÃO003, eliminação de Beto em AMANHÃ00:04; Trem07 com prazo00:00 ainda não consumado; observador e autoria do Oráculo desconhecidos. Preservar Farol/mapa23:40 e Fliperama23:58 ao planejar saída do trem e continuação. Registros pessoais/monitoramento já foram revelados; não repetir como se fosse descoberta nova.
- **Inspeção/integridade:** baseline em sources/preservation.json verifica279arquivos de fontes/entregas anteriores; resultados reais em VALIDATION.md. Ausência de audição subjetiva deve permanecer explícita, sem fingir aprovação de deliver.

## Novos recursos da Missão 04 (em `../gta6-pixel-missao-04/`)

- `src/scenes/garage.js` (estacionamento subterrâneo com portões), `src/scenes/finale.js` (terminal do Oráculo e Torre Meridiana), `src/shared/extra.js` (+ retrato de Zeca, `device`, `gun`, `secCam`), `src/scenes/chase.js` (+ `barricade`, novo percurso). Inventário em `../gta6-pixel-missao-04/RECURSOS.md`.
- Pipeline `tools/` da Missão 04 (derivado da Missão 01) é o ponto de partida mais simples para a Missão 05; voz, ASR, legendas, master e validadores continuam compartilhados.
- Lição: o `readcheck` exige permanência de todo texto; texto de janelas com digitação deve ser relatado inteiro desde o primeiro quadro; use `reportFull` para texto que entra rolando.

## Novos recursos da Missão 05 (em `../gta6-pixel-missao-05/`)

- `src/scenes/centro.js`: `drawTowerView` (mundo 180×480 com inclinação em inteiros; `lights` e `glow` apagam a Torre), `drawCorridor` + `laserSpan`, `laserCurtain`, `blastDoor`, `shutter`, `wallCam` (corredor lateral), `drawArchive` (quatro monitores com miniplanos reduzidos 2×), `drawObserverBack`/`drawObserverFront` (sala do observador de costas e busto de Zeca), `orb`, `drawOracleBg`, `drawCoreRoom` (núcleo e botão), `tint`/`ALARM` (alarme por dither).
- `src/main.js`: `sweepMix` (varredura Bayer entre dois quadros), `typed` (texto digitado com relato completo ao readcheck), braço articulado do botão, agentes com arma na mão (`withGun`).
- `src/scenes/lot.js`: `photoSrc` exportado e `drawPhoto({nobg})`; `src/scenes/finale.js`: `drawSkyline({lights, glow})`.
- Pipeline por episódio (sem alterar o global): `tools/tecnico_s.py`, `tools/preflight_s.py`, `tools/audio_check_s.py` leem `params.scenes`, `duration_range` e `official_exceptions` do `episode.json`; `tools/make_timeline.py` com `TOTAL` e cena final em cadeia; novos eventos de áudio `hum`, `ding`, `laser`, `siren`, `powerdown`, `press`, `tick`, `wind`.
- Reusado sem cópia de composição: `world.js`, `assets.js`, `mission.js` (Missões 02–03), `lot.js` (Missão 01), `garage.js`, `finale.js` (Missão 04), `shared/*`, `score.json` (Tema da Traição), HUD `hudM`, janelas e retratos.
