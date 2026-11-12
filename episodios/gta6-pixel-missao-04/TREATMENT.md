# TREATMENT — Missão 04: Traição na Cidade

Escrito **antes** de qualquer alteração de código desta missão (a pasta só tinha a infraestrutura copiada das Missões 01 e 03). Lidos nesta sessão: `PRODUCAO.md`, `config/pipeline-template.json` (via episódios anteriores), `STYLE.md` do pixel-rpg (inteiro, nesta conversa), `QUALITY-GUIDELINES`, `PROMPT-MESTRE`, `DIRECTOR.md`, os `RESUMO`/`RECURSOS`/`TREATMENT` das Missões 02 e 03 e todas as seções de continuidade em `../gta6-pixel-trilogia/` (SERIES_BIBLE, CONTINUIDADE, PERSONAGENS, CIDADE, RECURSOS-REUTILIZAVEIS). `ffprobe` da Missão 03: h264, 1080×1920, SAR 1:1 / DAR 9:16, 30/1 fps, 64,000 s, com AAC. Fan-fiction original, sem associação com a Rockstar Games.

## 1. Estilo, histórico e formato

- **Estilo:** `pixel-rpg` (16-bit Pixel RPG), pedido do usuário. Pasta oficial: `G:\lemo-opuscar\lemo-opuscar\styles\pixel-rpg\`.
- **Dois episódios anteriores (ordem editorial por manifesto):** `gta6-pixel-missao-03` e `gta6-pixel-missao-02`, ambos pixel-rpg. A repetição é pedido do usuário. O que muda: **traição e emboscada** em espaço fechado (estacionamento subterrâneo), fuga a pé e de carro, perseguição vista de cima com roadblock, terminal e arranha-céu.
- **Formato:** 1080×1920, 9:16, 30 fps, **64 s**, oito cenas, vinheta oficial em 61–64 s; framebuffer 180×320 ×6, −16 LUFS, legenda = caixa de diálogo na zona segura. Mesmas exceções documentadas em `episode.json`.
- **Aliado traidor = Zeca.** Candidatos já estabelecidos: Dona Cida e Seu Tonico (aliados calorosos que a Parte 3 mostra ajudando Beto; trair seria contradizer a Parte 3) e **Zeca, o taxista do táxi "Besouro"**, cadastrado em `PERSONAGENS.md` como motorista que leva Beto de bairro em bairro e que só aparece como cameo no trânsito (Parte 1). Nenhum episódio publicado mostra Zeca falando ou agindo; escolhê-lo não contradiz nada, e "o taxista que sempre leva Beto" é um contato plausível. Zeca ganha retrato e voz; o histórico é só o que o cadastro já dizia.
- **Lugar na linha do tempo:** continua **imediatamente depois da Missão 03 (23:39)** e termina antes do Fliperama da Parte 2 (**23:58**). Relógio de jogo: **23:40 (Farol) → 23:41 → 23:44 → 23:46 → 23:48 → 23:50 → 23:53 → 23:56**. Preserva o requisito da Missão 03 de **voltar ao eixo do Farol às 23:40** (a abertura da Parte 2 mostra Beto saindo do Farol) e de chegar ao Centro Velho antes do Fliperama. A previsão de eliminação (**00:04**) e o trem (**00:00**) continuam no futuro e **não são resolvidos**.
- **HUD:** a da Parte 1 + linha de OBJETIVO (♥ ¢ relógio), **¢ 0120** sem mudar; sem SEGREDOS/ATENÇÃO. Coral só em Beto. Ciano reservado ao Oráculo (dispositivo, terminal, mensagem final), nunca às cenas "normais".

## 2. Três estruturas candidatas

1. **Armadilha em três atos (A–B–C).** Pedido de ajuda → cilada → fuga em duas escalas (a pé e de carro) → descoberta. *Prós:* segue o roteiro; cada ato muda de câmera. *Contras:* a revelação (cena 4) fica no meio e a segunda metade vira só ação.
2. **Contagem para as portas.** Tudo medido pelo fechamento dos portões; cada cena aproxima o fim. *Prós:* tensão contínua. *Contras:* só vale até a cena 5.
3. **Dois relógios (previsão × traição).** O filme alterna o alerta ("alvo será eliminado") e a traição como cumprimento aparente da previsão, com a descoberta da central. *Prós:* ecoa a pergunta final ("e se até a traição já estivesse prevista?"). *Contras:* abstrato.

**Escolha: 1 com a ironia da 3.** O alerta abre (cena 1) e fecha (cena 8) o filme; a traição parece cumprir a previsão, mas o terminal roubado (cena 7) mostra que a organização também previu a fuga. A tensão de portões é usada nas cenas 3–5 (portões descem enquanto Beto corre).

**Logline:** Com a morte prevista, Beto procura seu aliado mais antigo, Zeca; no estacionamento subterrâneo os portões se fecham e agentes do Oráculo o cercam: Zeca é um deles e as missões foram manipuladas. Beto foge, rouba um terminal e descobre a central escondida sob um arranha-céu, enquanto Zeca avisa que o sistema já viu o final.

**Arco:** (sentença) Farol, o alerta no dispositivo, uma câmera o vigia → (convite) ligação de Zeca, rota segura → (encontro) garagem vazia, Zeca ao lado do táxi, portões descem → (traição) agentes armados saem das sombras; Zeca: "Você nunca esteve no controle." → (fuga) corrida até o Brisa, arranque pela rampa, cancela quebrada → (perseguição) ruas vistas de cima, barricada, três perseguidores → (terminal) dispositivo roubado, central sob a Torre Meridiana → (aviso) o arranha-céu à distância, mensagem de Zeca.

## 3. Referências de direção (gramática, não ativos)

1. **Traições em jogos de ação de 16 bits (cutscene curta dentro do gameplay):** o jogo trava a câmera, os personagens ganham retrato e gesto, a música cai e volta. *Levar:* portões que fecham como relógio, retrato do traidor mudando de sorriso para sério, quadro travado e depois liberação. *Não levar:* nomes, mapas, diálogos ou melodias de nenhum jogo existente.
2. **Thrillers de conspiração (a organização já sabia):** cada elemento ordinário (taxista, garagem) é reinterpretado depois da revelação. *Levar:* reaparecimento dos objetos da cena 1 e 3 na cena 8 (a câmera de segurança, o táxi). *Não levar:* planos ou personagens específicos.

## 4. Plano das oito cenas

Matriz de enquadramentos (nenhuma direção de câmera por mais de duas cenas seguidas; nunca três quadros fixos seguidos).

| # | Título | Câmera | Ação e batidas | Som |
|---|---|---|---|---|
| 1 | A sentença | **Quadro fixo com a UI no terço de cima** (Farol à noite) | Beto relê o dispositivo (janela PREVISÃO 003 — ALVO SERÁ ELIMINADO.); uma câmera de segurança no poste vira para ele ("!"); ele decide; o ponto de salvar brilha ao fundo | Vento, ondas, bipe do dispositivo, tema em menor |
| 2 | A mensagem | **Rolagem lateral com parallax** pela orla (para a direita), Beto dirigindo | Chamada de Zeca (janela com retrato): "rota segura, estacionamento subterrâneo"; **minimapa** marca o destino no Centro Velho | Motor, toque, voz de telefone, blips |
| 3 | O encontro | **Travelling lateral (pan)** dentro do estacionamento subterrâneo | O Brisa entra pela rampa, para; Beto caminha até Zeca ao lado do táxi; luzes piscando; os portões de acesso começam a descer | Passos com eco, zumbido de lâmpadas, rangido dos portões |
| 4 | A traição | **Quadro fixo** no meio da garagem; **tremor de tela** | Agentes (Corvos armados) saem de colunas e carros; Zeca muda de expressão: "Você nunca esteve no controle."; música cai | Passos, estalos, voz grave, acorde dissonante |
| 5 | A fuga | **Pan lateral para a esquerda e depois para a direita** acompanhando a ação | Beto desvia de caixotes, salta um carrinho, entra no Brisa, acelera pela rampa e quebra a cancela | Corrida, freio, motor, cancela estilhaçando |
| 6 | A perseguição | **Mapa de cima (top-down) com a câmera seguindo** | Brisa em grade de ruas com curvas, barricada, van cruzando; três Corvos atrás, um bate na barricada | Motor, freadas, batida, alarme |
| 7 | O terminal roubado | **Rolagem lateral** noturna (Beto dirigindo) com **zoom por mosaico** na tela do dispositivo | O dispositivo roubado abre em ciano: PROJETO ORÁCULO — CENTRO DE CONTROLE e um corte da Torre Meridiana com o subsolo marcado | Bipes, glitch, tema suspenso |
| 8 | O aviso final | **Vista de costas no limiar** (Beto de costas, o arranha-céu à distância) | A Torre Meridiana no horizonte; o dispositivo vibra e mostra a mensagem de Zeca em ciano; pergunta; vinheta | Silêncio real, mensagem, assinatura da vinheta |

## 5. Técnicas características do STYLE (seis, associadas às cenas)

1. **Quadro fixo com a UI num terço** (§6): cena 1 e cena 4 (retratos e janelas).
2. **Rolagem lateral com parallax** (§6): cenas 2, 3, 5 e 7; no subsolo o parallax é de pilares e canos.
3. **Mapa de cima com a câmera seguindo** (§6): cena 6, com roadblock.
4. **Zoom por mosaico numa miniatura** (§6): cena 7, da tela do dispositivo para a tela cheia.
5. **Vista de costas no limiar** (§6): cena 8.
6. **UI como narração e cores protegidas** (§3/§8): objetivo da HUD que muda por cena; coral = Beto, ciano = Oráculo; tremor de tela na traição; mosaicos entre cenas, nunca fade alfa.

## 6. Cue map e planejamento temporal

- Música: **100 BPM** (novo **Tema da Traição**, ré menor, pulso 25 %, baixo triangular, caixa só na perseguição), grade de 16-avos; cenas fecham na grade, tempos em `timeline.json`.
- Fala 0,35 s após o início da cena; legenda = fala + 0,6 s (mín. 1,8 s). Cena 8: aviso → mensagem de Zeca (voz) → pergunta → convite até 60,85 s; vinheta 61–64 s.
- Pergunta final: **"E se até a sua traição já estivesse prevista?"**.
- Relógio de jogo: 23:40 · 23:41 · 23:44 · 23:46 · 23:48 · 23:50 · 23:53 · 23:56.

## 7. Tabela de design de som

| Seção | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Vento, ondas | Bipe do dispositivo, giro da câmera | Baixo e pulso suave |
| 2 | Orla, motor | Toque, voz de telefone, blips | Tema com caixa suave |
| 3 | Eco de garagem, zumbido de lâmpadas | Passos, rangido dos portões | Só o baixo, tensão |
| 4 | Silêncio quase total | Estalos de armas, voz grave de Zeca | Acorde dissonante; música cai |
| 5 | Garagem | Corrida, freio, cancela quebrando | Tema acelerado |
| 6 | Cidade | Motor, freadas, batida | Tema completo, bumbo em quatro |
| 7 | Quase silêncio | Bipes, glitch ciano | Tema em oitava grave |
| 8 | **Silêncio real**, depois zumbido | Vibração do dispositivo, voz filtrada | Acorde suspenso, vinheta |

**Um som orgânico:** a respiração de Beto ao escapar (cena 5→6). **Silêncio real:** 0,6 s na cena 8, antes da mensagem.

## 8. O que esta missão adiciona

Revelação (Zeca é agente do Oráculo; os Corvos e as missões 01–03 foram manipulados para estudar Beto), **Torre Meridiana** (centro de controle no subsolo), estacionamento subterrâneo, agentes armados, dispositivo roubado. Registro em `../gta6-pixel-trilogia/` e `RECURSOS.md`.
