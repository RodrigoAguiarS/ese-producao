# TREATMENT — E se GTA 6 tivesse sido lançado em 1995? Parte 3: A Última Missão

Escrito **antes** de qualquer alteração de código desta parte (a pasta `parte-3/` só tinha uma cópia da infraestrutura da Parte 2). `STYLE.md` do pixel-rpg, `QUALITY-GUIDELINES`, `PROMPT-MESTRE` e `DIRECTOR.md` foram relidos nesta sessão; `DEMO.md` **não** foi consultado. Contexto da minissérie lido: `../SERIES_BIBLE.md`, `../CONTINUIDADE.md`, `../PLANO-PARTE-3.md`, `../PERSONAGENS.md`, `../CIDADE.md`, `../ESTILO-VISUAL.md`, `../RECURSOS-REUTILIZAVEIS.md`, `../parte-2/VALIDATION.md` e `../parte-2/TREATMENT.md`.

## 1. Estilo e histórico

- **Estilo:** `pixel-rpg` (16-bit Pixel RPG), imposto pelo usuário para as três partes. Pasta oficial: `G:\lemo-opuscar\lemo-opuscar\styles\pixel-rpg\`.
- **Dois episódios anteriores (ordem editorial por manifesto):** `parte-2` (pixel-rpg, mesma minissérie) e, antes dela, `parte-1` (pixel-rpg). A repetição é **intencional e registrada** em `exceptions`: é uma trilogia em um estilo só. O que muda é a gramática: a Parte 1 descobre (quarto, mapa, direção), a Parte 2 investiga (bairros, perseguição), a Parte 3 **decide** (barco, ilha, sala de arquivos, farol, colapso e inundação de paleta, créditos sobre o mapa).
- **Divergências STYLE × canal (herdadas e confirmadas pelo usuário na Parte 1):** 30 fps (STYLE 24), framebuffer retrato 180×320 ×6, −16 LUFS (STYLE −14), caixa de diálogo nas zonas seguras do Shorts; estilo repetido (trilogia) e premissa fictícia.

## 2. Três estruturas candidatas

1. **Travessia e confissão (jornada linear).** Píer → barco → ilha → sala do arquivo → farol → escolha → amanhecer. *Prós:* segue o gancho da Parte 2 sem desvio; cada cena é um lugar novo. *Contras:* se a "explicação" for só fala, a Parte 3 vira palestra; falta o momento só desta mídia.
2. **Contagem regressiva até 05:52.** O relógio do jogo vira o eixo: o filme mostra as horas que sobram e a cidade "esperando" cada vez mais perto do nascer do sol. *Prós:* tensão contínua herdada do rádio ("05:52 o sol nasce"). *Contras:* o relógio para na ilha (o ciano marca o impossível); a contagem esconderia a escolha, que é o coração da série.
3. **Menu de arquivos (a escolha como estrutura).** Todo o filme é lido como uma janela de arquivos: cada cena preenche uma linha (quem guardou, o que guarda, o que acontece se for sobrescrito), até restar dois botões. *Prós:* UI como narração no limite, "save files as memory" e "palette collapse/flood" são movimentos nativos do estilo. *Contras:* abstrato demais nas primeiras cenas, sem personagens.

**Escolha: 1 com o eixo da 3.** A jornada dá o corpo (barco, ilha, sala, farol) e o menu de arquivos aparece três vezes como ponto de apoio: a chave como item (cena 1), a explicação como texto diegético de arquivo (cena 4) e a janela de duas linhas ARQUIVO 01 × NOVO ARQUIVO (cenas 5–6) até o **ARQUIVO 02 — SALVO: HOJE** (cena 8). O relógio parado da ilha (ciano) é a ponte com a estrutura 2, usada só na cena 3.

**Logline:** No fim da noite, Beto atravessa o mar até a ilha onde o jogo guarda seu primeiro arquivo, descobre que o ARQUIVO 01 é o jogo que a cidade escreveu antes de conhecê-lo e que salvar por cima prenderia todos no amanhã, e escolhe começar um arquivo novo.

**Arco:** (retomada) cais às 04:12, Seu Tonico entrega a chave da Ilha Silêncio → (travessia) o mar escuro, a ilha em ciano cresce → (virada) na ilha o relógio para; a porta do Arquivo 00 → (revelação) Marina, por retrato e voz: o ARQUIVO 01 é Beto salvo antes de chegar; salvar por cima faz o amanhã nunca chegar → (tensão) no Farol, a janela de arquivos: SOBRESCREVER × NOVO ARQUIVO, o cursor hesita → (clímax) a escolha: a paleta colapsa degrau a degrau até o branco e inunda de volta em cores de manhã; o ciano **desaparece** → (resolução) créditos sobre o mapa, Dona Cida, Seu Tonico e figurantes voltando para casa → (fecho) o quarto real, amanhecer pela janela, relógio de parede branco, Beto assopra o cartucho e o guarda; a dominante enfim resolve em lá menor.

## 3. Referências de direção (gramática, não ativos)

1. **Finais de jogos de 16 bits em que a escolha é uma janela (save / new game):** o jogo deixa a escolha acontecer num menu simples, sem cena de ação. *Levar:* silêncio antes do botão, cursor que hesita, créditos sobre o mapa com os personagens voltando para casa. *Não levar:* nomes, menus, melodias, mapas ou diálogos de nenhum jogo existente.
2. **Cinema de transição lenta (a mudança é de luz, não de lugar):** a cidade fica a mesma e a cor muda; o espectador sente a perda e o retorno. *Levar:* a mesma tomada atravessada por uma sequência de estados de cor, e o retorno por varredura. *Não levar:* planos, personagens ou composições de filmes específicos.

## 4. Plano das oito cenas

Matriz de enquadramentos (nenhuma direção de câmera por mais de duas cenas seguidas; nunca três quadros fixos seguidos). Durações finais vêm da voz real (`timeline.json`).

| # | Título | Câmera | Ação e batidas | Som |
|---|---|---|---|---|
| 1 | A chave | **Quadro fixo**, cais ao fim da noite, janela de item num terço | Seu Tonico (olhos ciano) entrega a Beto a **chave da Ilha Silêncio**; janela **ITEM OBTIDO**; o barco "Maria Luz" amarrado atrás; HUD com SEGREDOS 5/5 e ATENÇÃO ●●● | Ondas, corda do barco, fanfarra de item, tema A em menor, baixa |
| 2 | Travessia | **Rolagem lateral com parallax** sobre o mar (o barco vai para a direita), horizonte pré-alvorada | Beto e Tonico no barco; a **Ilha Silêncio** (ciano, dither) cresce no horizonte; ATENÇÃO começa a cair | Motor de barco em chip, ondas, baixo + eco, J-cut do vento da ilha |
| 3 | Ilha Silêncio | **Vista de costas no limiar** com **hold e troca de paleta em degraus** (noite → glitch) | Beto diante da porta do Arquivo 00; o **relógio da HUD para em 04:44 (ciano)**; ondas congeladas num quadro; vento some | Quase silêncio, glitch ciano, um tique de relógio que não avança |
| 4 | Sala do Arquivo 00 | **Quadro fixo com a UI num terço**: sala de fitas e monitores; caixa de fala com **retrato de Marina** | Narração + **voz de rádio de Marina**; monitor mostra, em texto diegético, **ARQUIVO 01 = BETO, SALVO ANTES DE CHEGAR**; **zoom por mosaico** de uma fita/arquivo na tela | Hiss de fita, tema A suave, voz de rádio filtrada, clique de tecla |
| 5 | O Farol | **Inclinação vertical em inteiros** de baixo para cima na torre, depois **quadro fixo** no ponto de salvar | Tilt pela torre de 7 faixas; chega ao ponto de salvar (cartucho dourado); **janela de arquivos** com duas linhas (SOBRESCREVER ARQUIVO 01 / NOVO ARQUIVO) e cursor que **hesita** (para 1 px) | Sobe o baixo, arpejo do ponto de salvar, blips do cursor, E7sus de novo |
| 6 | A escolha | **Hold com colapso e inundação de paleta** (noite → 16 → 8 → 4 → branco → manhã) | Beto escolhe NOVO ARQUIVO; **silêncio verdadeiro de 0,8 s**; a paleta colapsa um degrau por tempo e **inunda de volta** por uma varredura Bayer a partir da lanterna; o ciano some | A música perde uma camada por degrau; bit-drop a cada passo; **silêncio**; banda inteira volta na inundação (modula para o relativo maior e volta) |
| 7 | Créditos | **Mapa de cima com pan vertical em inteiros**, de manhã; créditos rolando | Dona Cida, Seu Tonico e figurantes caminham para casa; créditos curtos em fonte pixel; HUD sem ciano, ATENÇÃO ○○○ | Tema A completo, sem eco, gaivotas e mar de manhã |
| 8 | Quarto | **Inclinação para cima** (do cartucho à janela) com o amanhecer real; depois quadro fixo | Beto assopra o cartucho e o guarda; **ARQUIVO 02 — BETO — SALVO: HOJE** num chip; relógio de parede branco 05:52; pergunta; vinheta | Fim da música: **E7sus → Am** (resolução), passarinho real de manhã, assinatura da vinheta |

## 5. Técnicas características do STYLE (seis, associadas às cenas)

1. **Colapso e inundação de paleta** (STYLE §8, movimento nativo): cena 6, no pico emocional. Colapso por LUTs (`noite` → `colapso1/2/3` → branco por dissolução Bayer) e inundação por varredura Bayer radial a partir da lanterna do Farol.
2. **Salvar arquivos como memória** (§8): janela ARQUIVO 01 × NOVO ARQUIVO (cenas 5–6) e ARQUIVO 02 — SALVO: HOJE (cena 8).
3. **Hold com troca de paleta em degraus** (§6): cena 3 (a ilha entra em `glitch` e o relógio para) e cena 6.
4. **Vista de costas no limiar** (§6): cena 3, Beto diante da porta do Arquivo 00.
5. **Mapa de cima com pan em inteiros** (§6) e **créditos sobre o mapa** (§11): cena 7.
6. **Cores protegidas** (§3): coral = Beto (do primeiro ao último quadro), ciano = o impossível (a chave, a ilha, o relógio parado, a voz de Marina, o ARQUIVO 01); na inundação **o ciano desaparece da tela**, e essa ausência é o fecho. Opcional: **zoom por mosaico** numa miniatura (cena 4).

## 6. Cue map e planejamento temporal

- Música: **100 BPM**, 4/4, grade de 16-avos. Tema A (lá dórico, `score.json`), mas a Parte 3 **resolve** a dominante: arranjo cai em camadas até o silêncio (cena 6) e a banda volta em Lá menor nas cenas 7–8, terminando em **Am** (a Parte 1 e a Parte 2 terminavam em E7sus).
- Fala começa 0,35 s após o início da cena; legenda dura fala + 0,6 s (mín. 1,8 s). Cena 8: gancho final → pergunta → convite oficial até 60,85 s; vinheta 61–64 s integrada à cena 8.
- Pergunta final: **"E você, salvaria por cima ou começaria de novo?"** (destaque da última palavra).
- Relógio de jogo (nunca volta): 04:12 · 04:30 · **04:44 (parado, ciano)** · 04:44 · 05:40 · **05:52** · 05:52 · (sol nasce). Ligação com o rádio: a manchete "05:52 O SOL NASCE" da Parte 2 se cumpre na cena 6.

## 7. Tabela de design de som

| Seção | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Ondas baixas, corda rangendo, grilos | Passos nas tábuas, fanfarra de item, clique da chave | Tema A em menor, só baixo e marimba, eco curto |
| 2 | Mar aberto, vento, motor em chip | Respingos, motor, blips do barco | Tema A com pulso 12,5 %; J-cut do vento da ilha |
| 3 | **Quase silêncio**: vento morre aos poucos | Glitch ciano, tique do relógio que não avança | Só o baixo, depois nada |
| 4 | Hiss de fita, zumbido de monitor | Teclas, clique de arquivo, voz de rádio de Marina | Tema A suave (pulso 25 %) |
| 5 | Vento no farol, ondas fortes | Passos na escada de pedra, blips do cursor, arpejo do ponto de salvar | E7sus de novo, tensa, entrando |
| 6 | **Silêncio verdadeiro 0,8 s** (zero em todos os stems) | Bit-drop a cada degrau, thunk de seleção, respiração | Perde uma camada por degrau; banda cheia na inundação |
| 7 | Gaivotas, mar de manhã, vozes distantes | Passos, portas | Tema A completo, sem eco, resolução parcial |
| 8 | Passarinho, ponteiro do relógio, mar | Assopro no cartucho (**som orgânico**), clique do cartucho | **Am** final + assinatura da vinheta |

**Um som orgânico:** o assopro de Beto no cartucho (cena 8; o assopro da Parte 1 abriu o jogo, o da Parte 3 o fecha). **Silêncios reais:** cena 6 (0,8 s, antes do colapso) e quase-silêncio na cena 3.

## 8. Legenda e títulos

- **Legenda = caixa de diálogo** (3 camadas, azul com dither, fonte pixel própria, ▼) na zona segura do Shorts, sempre. Falas de personagens (Marina, Tonico) na **caixa com retrato 32×32** abaixo da HUD, nunca na base.
- **Texto diegético** (itens, arquivos, créditos, relógios) na mesma fonte, declarado em `TEXTS`. Voz de Marina na rádio: texto em **ciano**; depois da inundação não há mais ciano.
- **Zonas seguras:** x 58–960 px, y 250–1440 px.

## 9. O que esta Parte 3 fecha

Gancho da Parte 1 (o arquivo "salvo amanhã"), gancho da Parte 2 (a voz de Marina e a ilha), E7sus resolvida, ciano e coral pagos. **Não há Parte 4**: o final é agridoce, a cidade deixa de esperar e Beto passa a ter o seu arquivo.
