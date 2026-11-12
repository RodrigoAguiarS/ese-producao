# TREATMENT — Missão 05: O Código do Destino (final da temporada 1)

Escrito **antes** de qualquer alteração de código desta missão (a pasta só tinha infraestrutura copiada). Lidos nesta sessão: `PRODUCAO.md`, `config/pipeline-template.json` e `config/canal.json` (cenas e duração), `tools/{tecnico,preflight,audio_check,pipeline}.py` e os validadores oficiais da vinheta (leitura), `STYLE.md` do pixel-rpg (inteiro, nesta conversa), os guias de qualidade e `DIRECTOR.md`, `MISSAO-05-GUIA.md`, e todas as seções de continuidade das Missões 01–04 em `../gta6-pixel-trilogia/`. `ffprobe` da Missão 04: h264, 1080×1920, SAR 1:1 / DAR 9:16, 30/1 fps, 64,000 s (e da 03, igual). Fan-fiction original, sem associação com a Rockstar Games.

## 1. Pipeline: episódio especial de 10 cenas e ~80 s

- **Onde o pipeline fixa isso:** `config/canal.json` (`scenes: 8`, 60–70 s, vinheta de 3 s); `tools/preflight.py` (duração 60–70, `scenes == 8`), `tools/audio_check.py` (duração 60–70, "oito cenas contíguas"), `tools/tecnico.py master` (`channel['scenes']`) e o validador oficial `validate_integration.py` da biblioteca (somente leitura: "exatamente oito cenas", "oito capítulos", "60–70 s"). A vinheta é posicionada por `t0 = duração − 3`, sem depender da quantidade de cenas.
- **O que fiz (só neste episódio):** `episode.json` ganhou `params.scenes = 10`, `preferred_duration = 80`, `duration_range = [75, 85]`, a exceção registrada **"cenas e duração"** e `params.official_exceptions`; `tools/tecnico_s.py`, `tools/preflight_s.py` e `tools/audio_check_s.py` são **cópias locais** que leem esses parâmetros (padrão 8 cenas / 60–70 s quando ausentes); os steps do episódio apontam para elas. Nenhum padrão global, nenhum outro episódio e nada da biblioteca foi alterado (retrocompatível por construção).
- **O validador oficial roda inalterado.** Ele reprova, por desenho, três itens (60–70 s, oito cenas, oito capítulos); `tecnico_s.validate` só aceita essas três reprovações **exatamente listadas** em `official_exceptions` e exige que o `validate_extra` do episódio traga os checks equivalentes (75–85 s, 10 cenas contíguas, 10 capítulos no MP4). O arquivo `validation/integration-checks.json` guarda as reprovações reais.
- **Duração:** 82 s (alvo 80 s ±5, e ffprobe entre 75 e 85 s): a fala não pode ser acelerada, e as cenas de ação precisam de tempo de gameplay. Vinheta em 79–82 s, integrada à cena 10.

## 2. Estilo, histórico e formato

- **Estilo:** `pixel-rpg`. **Dois episódios anteriores (manifesto):** `gta6-pixel-missao-04` e `gta6-pixel-missao-03`, ambos pixel-rpg (repetição pedida pelo usuário). 1080×1920, 9:16, 30 fps (exigido; STYLE sugere 24), framebuffer 180×320 ×6, −16 LUFS, legenda = caixa de diálogo na zona segura.
- **HUD:** da Parte 1 + linha de OBJETIVO, **¢ 0120**, sem SEGREDOS/ATENÇÃO. Coral só em Beto; ciano = o Oráculo (terminais, monitores, brilho).
- **Lugar na linha do tempo:** continua a Missão 04 (23:56). Relógio de jogo **00:01 → 00:27**. A Parte 2 só mostra Beto no Fliperama às 23:58 e no Morro da Antena às 00:31; a janela 00:00–00:30 está livre (indicada em `MISSAO-05-GUIA.md`). A previsão de eliminação (**00:04**) e o prazo do Trem07 (**00:00**) passam **sem acontecer**, como prova de que o Oráculo não via o futuro.
- **Desvio deliberado do roteiro pedido:** a cena 10 pede "cidade ao amanhecer". A cronologia efetivamente produzida (Parte 2: Beto em outros lugares até 03:58; Parte 3: amanhecer 05:52 no Farol) não permite amanhecer às 00:27; a cena 10 mostra a **cidade na madrugada**, com as luzes voltando a acender depois do desligamento. Os acontecimentos produzidos têm prioridade, e o "futuro desconhecido" fica explícito na fala.
- **Coerência com a Parte 2 e a Parte 3:** o que acaba é o experimento do Oráculo sobre Beto. A rádio que lê horas futuras, a cidade que o segue e a voz de Marina (Parte 2) **não são atribuídas ao Oráculo**; a Parte 3 continua válida (a escolha do arquivo novo é livre). Nenhum novo mistério nem vilão.

## 3. Três estruturas candidatas

1. **Descida e revelação (linear).** Torre → infiltração → arquivo → rosto → verdade → foto → fuga → núcleo → botão → cidade. *Prós:* segue o roteiro; cada cena responde a uma pergunta. *Contras:* a segunda metade pode virar só explicação.
2. **Duas portas.** O filme alterna "o que o sistema mostra" e "o que Beto faz". *Prós:* tensão contínua. *Contras:* corta as revelações.
3. **Contagem das previsões vazias.** Previsões que passam sem acontecer (00:00 trem, 00:04 alvo, previsão final) como espinha. *Prós:* o clímax é uma previsão que falha. *Contras:* abstrato no começo.

**Escolha: 1 com a espinha da 3.** A descida organiza as cenas; as previsões que falham (trem 00:00, alvo 00:04, botão) fecham a prova de que o futuro não estava escrito. Câmeras variam: tilt na torre, infiltração lateral, quadro fixo, mudança de ângulo, diagrama animado, corrida em corredor, vista de costas diante do núcleo, flash e apagão, panorama final.

**Logline:** Beto desce ao centro de controle do Oráculo, descobre que o amigo que o traiu era o supervisor que o observava, que o sistema nunca viu o futuro (só o induzia) e que a fotografia era uma ferramenta; diante do botão, ele desmente a última previsão.

## 4. As sete perguntas e onde são respondidas

| Pergunta | Cena | Resposta (na tela e na voz) |
|---|---|---|
| Quem observava Beto na Missão 03? | 4 | A mesma sala, a figura de costas gira: é **Zeca**; ID "SUPERVISOR DO EXPERIMENTO." |
| Por que Zeca o traiu? | 4 | Cartão: FUNÇÃO "GANHAR A CONFIANÇA DO ALVO"; ele só coordenava, não criou o projeto |
| Finalidade do Oráculo? | 5 | Testar se as escolhas de uma pessoa podem ser controladas por situações planejadas |
| Como parecia prever? | 5 | DADOS + CÂMERAS + AGENTES → "PREVISÃO": criava os fatos que previa |
| Por que Beto? | 5 | Alvo 003: pessoa comum, decide sozinha; o teste |
| A fotografia? | 6 | Registro "FOTO 01 - SIMULAÇÃO": imagem gerada para fazê-lo crer no destino |
| Ele escapa? | 7–10 | Atravessa alarmes, aperta o botão, o sistema cai, "PREVISÃO INVÁLIDA." |

## 5. Plano das dez cenas

| # | Título | Câmera | Ação e batidas | Som |
|---|---|---|---|---|
| 1 | A última missão | **Tilt vertical em inteiros** pela Torre Meridiana | Beto com o dispositivo, janela "OBJETIVO FINAL: CENTRO ORÁCULO."; a câmera sobe da praça ao topo com luz ciano | Baixo grave, vento, bipe |
| 2 | A infiltração | **Rolagem lateral** pelo corredor do complexo | Beto passa por câmera que varre, salta lasers, portas automáticas; racks e terminais ciano | Passos metálicos, portas, zumbido |
| 3 | O arquivo das missões | **Quadro fixo**, parede de quatro monitores | Maleta, caminhão, trem e emboscada reaparecem em miniaturas animadas, uma a cada palavra | Bipes, estática, tema suave |
| 4 | O rosto por trás das câmeras | **Mudança de ângulo** (de costas → de frente) | A sala da Missão 03; a figura gira; Zeca com a mesma roupa; ID | Silêncio real, acorde dissonante |
| 5 | A verdade sobre o Oráculo | **Quadro fixo com UI no terço** (diagrama animado) | Dados + câmeras + agentes viram "previsão"; trem 00:00 e alvo 00:04 sem acontecer | Bipes em escala, tema tenso |
| 6 | A fotografia do futuro | **Quadro fixo** com a fotografia sendo "gerada" | Foto 01 com moldura ciano; camadas "CENÁRIO" e "BETO"; carimbo SIMULAÇÃO | Glitch ciano, estática |
| 7 | O último obstáculo | **Pan lateral** em alarme (corredor vermelho) | Alarmes, portas descem, agentes armados correm; Beto passa sob as portas | Sirene, tiros abafados, portas |
| 8 | A previsão final | **Vista de costas** diante do núcleo e do botão | Mensagem "PREVISÃO FINAL: VOCÊ NÃO APERTARÁ O BOTÃO."; cenários simulados; Beto hesita | Música cai, tique-taque |
| 9 | Quebrando o destino | **Quadro fixo** com clarão, apagão por degraus de paleta, varredura Bayer para a praça | Aperta; monitores apagam; "PREVISÃO INVÁLIDA."; Beto sai; a Torre apaga em ondas | Baque, desligamento, silêncio real |
| 10 | Um futuro desconhecido | **Quadro fixo panorâmico** (mirante, sem zoom; nuvens, faróis e facho em movimento) | "MISSÃO CONCLUÍDA."; pergunta; vinheta | Tema resolve em ré maior, ondas |

## 6. Técnicas características do STYLE (seis)

1. **Inclinação vertical em inteiros** (§6): cena 1, tilt da torre.
2. **Rolagem lateral com parallax** (§6): cenas 2 e 7.
3. **Quadro fixo com a UI num terço** (§6): cenas 3, 5, 6.
4. **Vista de costas no limiar** (§6): cena 8.
5. **Colapso de paleta e hold com troca de paleta** (§8/§6): cena 9 (apagão por degraus), cena 4 (mudança de ângulo por varredura Bayer).
6. **UI como narração e cores protegidas** (§3/§8): objetivo da HUD, cartões, mosaicos entre cenas; coral só em Beto, ciano só no Oráculo.

## 7. Cue map e som

Música: Tema da Traição reaproveitado (ré menor, 100 bpm), agora **resolvendo** em ré maior na cena 10. Silêncios reais: cena 4 (0,6 s antes da revelação) e cena 9 (0,6 s depois do botão). Um som orgânico: respiração de Beto antes de apertar o botão. A música cai também na cena 8 (só pedal e tique-taque). Um único locutor (sem outras vozes). Relógio de jogo: 00:01 · 00:03 · 00:06 · 00:09 · 00:12 · 00:15 · 00:18 · 00:21 · 00:24 · 00:27.

## 8. Fecho

Registro da identidade do observador, do papel de Zeca, da fotografia, do método do Oráculo e do encerramento em `../gta6-pixel-trilogia/`; `RESUMO-TEMPORADA-01.md` resume os cinco episódios.

## 9. O que mudou na execução (registro)

A "câmera sobe da praça ao topo" da cena 1 virou **desce da coroa à praça** (a fala diz "sob a Torre"). O diagrama da cena 5 foi quebrado em três estágios na mesma janela para respeitar a zona segura do Shorts. O panorama da cena 10 ficou em quadro fixo. Detalhes e limites na `VALIDATION.md` e na `validation/visual-review.md`.
