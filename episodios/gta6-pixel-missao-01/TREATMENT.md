# TREATMENT — E se GTA 6 tivesse uma missão secreta em 16 bits? Missão 01: O Último Carregamento

Escrito **antes** de qualquer alteração de código desta missão (a pasta só tinha a infraestrutura copiada da Parte 3). Lidos nesta sessão: `PRODUCAO.md`, `STYLE.md` do pixel-rpg (inteiro), `QUALITY-GUIDELINES`, `PROMPT-MESTRE`, `DIRECTOR.md`, e os documentos da minissérie `SERIES_BIBLE.md`, `CONTINUIDADE.md`, `PERSONAGENS.md`, `CIDADE.md`, `ESTILO-VISUAL.md`, `RECURSOS-REUTILIZAVEIS.md` (em `../gta6-pixel-trilogia/`). `DEMO.md` **não** foi consultado. Fan-fiction original, sem associação com a Rockstar Games; nenhuma missão, mapa, personagem, veículo, interface ou trilha de GTA é usada.

## 1. Estilo e histórico

- **Estilo:** `pixel-rpg` (16-bit Pixel RPG), exigido pelo usuário. Pasta oficial: `G:\lemo-opuscar\lemo-opuscar\styles\pixel-rpg\`.
- **Dois episódios anteriores (ordem editorial por manifesto):** `gta6-pixel-trilogia/parte-3` e `parte-2`, ambos pixel-rpg. A repetição é pedido do usuário (universo da minissérie). O que muda é a gramática: **gameplay de missão** em vez de narrativa de menu: ligação, direção lateral, pátio do porto, emboscada, perseguição **vista de cima**, becos em rolagem lateral, estacionamento e fotografia.
- **Divergências STYLE × canal:** 30 fps exigidos pelo usuário (STYLE sugere 24; vinheta e validador também fixam 30), framebuffer retrato 180×320 ×6, −16 LUFS (STYLE −14), caixa de diálogo nas zonas seguras do Shorts. Duração: 64–66 s, dentro da faixa de 60–98 s do pedido e de 60–70 s do canal.
- **Lugar na linha do tempo (canon):** é uma missão secreta da **noite da Parte 1** (ARQUIVO 01), entre o píer (21:47) e o Farol (23:10): relógio de jogo 22:12 → 23:03. Por isso a HUD é a da Parte 1 (♥ ¢ relógio) com uma linha de objetivo; **sem** SEGREDOS/ATENÇÃO (da Parte 2). O ciano continua sendo o impossível: só a fotografia e a mensagem final o usam.

## 2. Três estruturas candidatas

1. **Missão em capítulos de gameplay.** Cada cena é um modo de jogo diferente (telefone, direção, exploração, fuga a pé, perseguição, becos, cutscene), com o objetivo da HUD mudando a cada cena. *Prós:* parece gameplay real; ritmo claro; cada mudança de câmera é legível. *Contras:* corre o risco de ser um catálogo de mecânicas, sem tensão contínua.
2. **Contagem do carregamento.** Uma barra "CARGA" sobe/desce e todo o filme é medido por ela. *Prós:* UI como narração. *Contras:* a barra não tem sentido físico (a maleta não tem carga mensurável) e esconde a ação.
3. **Fotografia primeiro (estrutura em flashback).** Abrir na foto e voltar no tempo. *Prós:* gancho forte. *Contras:* queima a revelação da cena 8.

**Escolha: 1 com a tensão da 2 na HUD.** A missão avança por modos de jogo, e o único elemento "impossível" (o ciano) só aparece no fim: a foto e a mensagem. O objetivo da HUD (OBJETIVO: IR AO PORTO → ACHAR O CARRO → FUJA! → DESPISTE → ENTREGAR → ???) é a espinha. Câmeras variam: lateral (cenas 1–4), **de cima** (cena 5), lateral de novo com travelling (cena 6), quadro fixo + zoom por mosaico (cenas 7–8).

**Logline:** Numa noite em Porto Coral, uma voz misteriosa paga Beto para buscar uma maleta num carro escondido no porto; ele escapa dos criminosos numa perseguição pela cidade e, no estacionamento abandonado, abre a maleta e encontra uma fotografia dele mesmo num dia que ainda não aconteceu.

**Arco:** (ligação) orelhão toca, recompensa → (travessia) conversível pela Avenida da Orla, trânsito, rumo ao porto → (descoberta) pátio de contêineres, carro coberto, maleta → (emboscada) capangas e carros pretos; fuga → (perseguição) ruas vistas de cima, curvas, obstáculos, um perseguidor bate → (fuga) becos, rua estreita, área industrial; o segundo perseguidor erra a curva → (entrega) estacionamento abandonado, MISSÃO CUMPRIDA, maleta → (revelação) fotografia (Beto de costas no Farol ao amanhecer), mensagem em ciano, pergunta, vinheta.

## 3. Referências de direção (gramática, não ativos)

1. **Missões secundárias de mundo aberto de 16 bits (telefone, marcador, perseguição):** o jogo troca de câmera por modo e a interface avisa o objetivo. *Levar:* objetivo na HUD que muda, janela de aceitar/recusar com cursor, "missão cumprida" com recompensa. *Não levar:* nomes, mapas, diálogos ou melodias de nenhum jogo existente.
2. **Thrillers de perseguição urbana (clareza geográfica):** a perseguição é legível porque o espaço é consistente (esquinas, obstáculos, quem está atrás). *Levar:* curvas em ângulos retos, obstáculo que elimina um perseguidor, minimapa que mostra por onde o herói foi. *Não levar:* planos ou veículos de filmes específicos.

## 4. Plano das oito cenas

Matriz de enquadramentos (nenhuma direção de câmera por mais de duas cenas seguidas; nunca três quadros fixos seguidos).

| # | Título | Câmera | Ação e batidas | Som |
|---|---|---|---|---|
| 1 | A ligação | **Quadro fixo com a UI no terço de cima** (rua da orla à noite) | Beto anda, o orelhão toca, "!" , ele atende; janela de voz (retrato "?"); **janela de missão** MISSÃO SECRETA / O ÚLTIMO CARREGAMENTO / RECOMPENSA ¢ 0500, cursor escolhe ACEITAR | Toque de telefone em chip, voz de telefone, blips, fanfarra curta |
| 2 | Caminho para o porto | **Rolagem lateral com parallax** (para a direita), 5 camadas | Beto entra no conversível "Brisa" e acelera; trânsito (táxi, van, pastel) em duas faixas; troca de faixa para ultrapassar a van; barra de progresso até a placa PORTO | Motor em chip com marcha, buzinas, ondas |
| 3 | O veículo escondido | **Travelling lateral para a esquerda** pelo pátio de contêineres | Beto desce do carro e anda; para diante do carro coberto por lona; puxa a lona; abre o porta-malas; sai a **maleta preta**; janela ITEM OBTIDO | Passos, lona, tampa, fanfarra |
| 4 | A emboscada | **Quadro fixo, depois pan para a direita** em inteiros | Capangas vêm correndo da esquerda, "!" e balão PEGA!; faróis de um carro preto; Beto corre com a maleta, pula no conversível e arranca | Freada, motor, passos corridos, alerta |
| 5 | A perseguição | **Mapa de cima (top-down) com câmera seguindo o carro** | Brisa em grade de ruas, curvas de 90°, desvio de caixas e de um táxi que cruza; um Corvo bate e roda; o outro continua | Motor, freada em cada curva, batida, alarme de perseguição |
| 6 | A fuga | **Rolagem lateral com parallax** (beco → rua estreita → área industrial) + **minimapa** | O conversível entra no beco, passa entre latas, sob roupas no varal; o Corvo erra a curva e bate numa pilha de caixas; chaminés, canos, vapor; minimapa mostra a rota por Porto Coral | Motor mais grave, eco do beco, vapor, batida |
| 7 | A entrega | **Quadro fixo** em estacionamento abandonado, depois **zoom por mosaico** na maleta | Brisa para; Beto desce; MISSÃO CUMPRIDA, recompensa ¢ 0500; a maleta abre sobre o capô; a fotografia sobe | Freio, fanfarra, estalo da trava, silêncio antes da foto |
| 8 | A revelação | **Fotografia em tela cheia** (ciano) com glitch; vinheta | A foto mostra Beto de costas no Farol ao amanhecer; mensagem em ciano "NÓS SABEMOS O QUE VOCÊ VAI FAZER."; pergunta; vinheta | Glitch ciano, voz de telefone, assinatura da vinheta |

## 5. Técnicas características do STYLE (seis, associadas às cenas)

1. **Rolagem lateral com parallax** (§6): cenas 2, 3, 4 e 6, cada camada arredondando o próprio deslocamento.
2. **Mapa de cima com a câmera seguindo** (§6, "top-down overworld pan"): cena 5.
3. **Quadro fixo com a UI num terço** (§6): cena 1 (missão e voz de telefone) e cena 7.
4. **Zoom por mosaico numa miniatura** (§6): cena 7 → 8, da maleta para a fotografia.
5. **UI como narração** (§8): objetivo da HUD que muda, janela de missão com cursor, ITEM OBTIDO, MISSÃO CUMPRIDA, minimapa.
6. **Cores protegidas** (§3): coral = Beto (sempre); ciano = o impossível, só na fotografia, na moldura e na mensagem. Transições por mosaico (nunca fade alfa) e tremor de tela na batida.

## 6. Cue map e planejamento temporal

- Música: **120 bpm**, 4/4, grade de 16-avos (0,125 s); **Tema da Missão** original (lá menor, baixo em colcheias, melodia em pulso 25 %), arranjo por cena. Cenas fecham na grade; tempos finais em `timeline.json`.
- Fala começa 0,35 s após o início da cena; legenda dura fala + 0,6 s (mín. 1,8 s). Cena 8: gancho → voz de telefone → pergunta → convite oficial até 60,85 s; vinheta 61–64 s integrada à cena 8.
- Pergunta final: **"E se alguém soubesse todas as suas próximas decisões?"** (destaque da última palavra).
- Relógio de jogo: 22:12 · 22:20 · 22:31 · 22:38 · 22:44 · 22:52 · 22:58 · 23:03 (Farol da Parte 1 às 23:10).

## 7. Tabela de design de som

| Seção | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Ondas, grilos, trânsito distante | Passos, **toque do telefone**, blips de cursor, fanfarra curta | Só baixo e pulso suave, entra no toque |
| 2 | Vento, mar, trânsito | Motor em chip com subida de marcha, buzinas | Tema completo, caixa e hat |
| 3 | Pátio vazio, guindaste ao longe, pingos | Passos, lona, tampa do porta-malas, fanfarra | Quase só o baixo; tensão |
| 4 | Pátio | Passos correndo, **freada**, porta do carro, alerta | Tema acelerado, caixa dobrada |
| 5 | Cidade, sirene curta | Motor, freada em cada curva, **batida**, buzina | Tema completo com bumbo em quatro |
| 6 | Eco do beco, vapor, máquinas | Motor mais grave, batida do Corvo | Baixo e melodia em oitava grave, depois reabre |
| 7 | **Quase silêncio**, vento | Freio, fanfarra de missão cumprida, estalo da maleta | Resolve em lá menor e some |
| 8 | **Silêncio real** antes da foto, depois zumbido | Glitch ciano, voz de telefone filtrada | Acorde suspenso (E7sus), assinatura da vinheta |

**Um som orgânico:** a respiração de Beto ao fim da fuga (cena 7). **Silêncio real:** 0,6 s na cena 7, imediatamente antes da fotografia subir.

## 8. Legenda e títulos

- **Legenda = caixa de diálogo** (3 camadas, azul com dither, fonte pixel própria, ▼) na zona segura do Shorts. A voz do telefone usa a mesma caixa (texto em branco, pois é só uma voz) e o retrato "?" aparece numa janela de voz no alto. A mensagem final é texto diegético em **ciano**.
- **Zonas seguras:** x 58–960 px, y 250–1440 px.

## 9. O que esta missão adiciona

Novos personagens (voz do telefone, capangas "Corvos"), veículos (sedã "Corsário", sedã "Corvo"), locais (orelhão da Praia do Sol, Cais Sete, Beco do Tambor, Distrito das Fábricas, Estacionamento do Cine Aurora) e objetos (maleta preta, fotografia). Registro em `../gta6-pixel-trilogia/` (seções novas, sem sobrescrever).
