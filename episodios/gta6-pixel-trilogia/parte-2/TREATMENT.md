# TREATMENT — E se GTA 6 tivesse sido lançado em 1995? Parte 2: A Cidade dos Segredos

Escrito **antes** de qualquer alteração de código desta parte. `STYLE.md` do pixel-rpg relido inteiro nesta sessão; `DEMO.md` **não** foi consultado (a técnica vem da infraestrutura própria da Parte 1). Contexto da minissérie: `../SERIES_BIBLE.md`, `../CONTINUIDADE.md`, `../PLANO-PARTE-2.md`, `../parte-1/VALIDATION.md` e `../parte-1/TREATMENT.md` lidos.

## 1. Estilo e histórico

- **Estilo:** `pixel-rpg` (16-bit Pixel RPG), imposto pelo usuário para as três partes. Pasta oficial: `G:\lemo-opuscar\lemo-opuscar\styles\pixel-rpg\`.
- **Dois episódios anteriores (ordem editorial por manifesto):** `parte-1` (pixel-rpg, mesma minissérie) e, antes dela, `buraco-negro-sistema-solar` (blueprint). A repetição de estilo com a Parte 1 é **intencional e registrada** em `exceptions`: é a continuidade de uma minissérie; o que muda é a gramática (mapa para cima, fliperama, torre, perseguição, galpão, quarto com chuva, retrato, mar) e o ritmo (investigação, não descoberta).
- **Divergências STYLE × canal (herdadas da Parte 1, confirmadas pelo usuário):** 30 fps (STYLE 24), framebuffer retrato 180×320 ×6, −16 LUFS (STYLE −14), caixa de diálogo nas zonas seguras do Shorts. Mais: estilo repetido (minissérie) e premissa fictícia.

## 2. Três estruturas candidatas

1. **Excursão por bairros (overworld tour).** O mapa vira índice; cada bairro é um capítulo com uma pista, e o contador SEGREDOS sobe a cada visita. *Prós:* herda o mapa da Parte 1 como ferramenta e dá a "cidade dos segredos" literal; ritmo claro (1 → 5). *Contras:* se for só turismo, falta tensão.
2. **Espinha da ATENÇÃO (perseguição).** O filme é uma contagem de 0 a 3 pontos de ATENÇÃO; cada cena aumenta a pressão até a cidade "alcançar" Beto. *Prós:* tensão contínua, o medidor é novo e original. *Contras:* os segredos (quem fez o jogo) ficam como pano de fundo.
3. **Dossiê das fitas de Marina.** Estrutura de flashback: tudo é contado a partir das fitas de Marina Vaz, em ordem inversa. *Prós:* revelação emocional. *Contras:* queima Marina antes da hora (a Parte 2 precisa apresentá-la só no fim) e cria um narrador novo.

**Escolha: 1 com a pressão da 2.** Os bairros dão o roteiro; a ATENÇÃO (0 → 3 pontos) muda a paisagem: a cidade que ignorava Beto passa a segui-lo (cena 4) e a olhar (cenas 5–8). Marina só aparece em retrato na cena 7 e na voz da cena 8.

**Logline:** Na mesma noite, Beto percorre cinco bairros de uma cidade de cartucho atrás de quem a criou e descobre que ela lê o futuro, que o segue pelas ruas e que alguém, dentro do rádio, espera que ele termine o jogo antes do amanhecer.

**Arco:** (retomada) mapa, 23h40, o arquivo 01 ainda na memória → (progressão 1) fliperama: jogo dentro do jogo → (progressão 2) rádio: datas do futuro → (virada) a cidade passa a segui-lo (ATENÇÃO) → (revelação) galpão do Estúdio Maré Alta, crachá de **Marina Vaz** → (contraponto) quarto: a chuva real começa junto da chuva do jogo → (pista final) casa e retrato de Marina, fita "a cidade foi feita para esperar alguém" → (gancho) a voz de Marina no rádio: "Beto, termine o jogo antes do amanhecer"; ao largo, a Ilha Silêncio em ciano.

## 3. Referências de direção (gramática, não ativos)

1. **Aventuras de investigação em jogos de 16 bits (hub e capítulos):** o mapa serve de menu, cada local entrega um item de enredo e uma janela de descrição. *Levar:* "item obtido" com descrição, contador de pistas. *Não levar:* nomes, mapas, diálogos ou melodias de nenhum jogo existente.
2. **Perseguições lentas do cinema de suspense (o mundo inteiro se vira):** a ameaça é a normalidade que passa a olhar. *Levar:* figurantes que repetem a rotina e, de repente, mudam de direção; trânsito que fecha. *Não levar:* cenas, planos ou personagens de filmes específicos.

## 4. Plano das oito cenas

Matriz de enquadramentos (nenhuma direção de câmera repetida por mais de duas cenas seguidas; nunca três quadros fixos seguidos). Durações finais vêm da voz real (`timeline.json`).

| # | Título | Câmera | Ação e batidas | Som |
|---|---|---|---|---|
| 1 | Onze e quarenta | **Mapa de cima, pan vertical para cima**, em inteiros, à noite; a rota tracejada se desenha de baixo para o Centro Velho; **janela de missão** num terço (3 destinos, cursor hesita) e **chip "ARQUIVO 01 SALVO: AMANHÃ"** (ciano) como memória | HUD nova (♥ ¢ relógio 23:40, **SEGREDOS 0/5**, **ATENÇÃO ○○○**); cursor escolhe CENTRO VELHO | Tema A suave, mar, blips de cursor |
| 2 | Fliperama Cometa | **Quadro fixo** do salão; **zoom por mosaico** de uma máquina para a tela cheia: Porto Coral dentro de Porto Coral (recursão em miniatura) | Beto de costas diante de fileira de máquinas; uma tela mostra o mapa dele; "!" ; **SEGREDOS 1/5**, fanfarra de item | Ruído de salão (blips distantes), thunk, fanfarra |
| 3 | Rádio Coral | **Inclinação vertical em inteiros** pela torre da antena no Morro; **janela de rádio** com manchetes cujas horas são **ciano** | O locutor lê "01:20 GAROTO CHEGA AO PORTO"; uma manchete aponta para o futuro imediato dele; **SEGREDOS 2/5**, **ATENÇÃO ●○○** | Rádio filtrado, estática, glitch ciano |
| 4 | A cidade olha | **Rolagem lateral com parallax** pela Avenida da Orla (para a direita), trânsito lento fechando; **Dona Cida** e **Seu Tonico** falam em caixa com retrato; **moto Gaivota** corta | Figurantes passam a andar atrás de Beto; ATENÇÃO sobe para ●●○ e ●●●; **redemoinho de encontro** (distorção polar + mosaico + dissolução Bayer para branco) leva ao porto | Motor-chip, buzinas, passos que o seguem, bit de tensão |
| 5 | Maré Alta | **Travelling lateral para a esquerda** pelo galpão (prateleiras de fitas, placa, fumaça de poeira); **janelas de descrição de item** | Crachá amarelo "MARINA VAZ"; placa "ESTÚDIO MARÉ ALTA"; fita 01; **SEGREDOS 3/5 e 4/5**; Beto fala em caixa com retrato | Passos em eco, rangido, duas fanfarras |
| 6 | Chuva nos dois lados | **Inclinação para baixo** (janela → parede → TV) com **parada e troca de paleta em degraus** quando a chuva começa | Mesmo conjunto de gotas na janela do quarto e na TV (sincronia = pista); relógio de parede em **ciano**, hora igual à da HUD | Primeira gota, chuva, zumbido de tubo; música cai |
| 7 | Jacarandá | **Quadro fixo** na casa de Marina, depois **zoom por mosaico** na fita/foto: **retrato 32×32 de Marina** (primeira vez) | Fita: "A CIDADE FOI FEITA PARA ESPERAR ALGUÉM"; **SEGREDOS 5/5**; o retrato pisca | Rádio ao longe, tema em menor, fita rebobinando |
| 8 | Antes do amanhecer | **Vista de costas no limiar** (Beto no cais, de frente para o mar); **hold** com mudança de paleta para a pré-alvorada | **Ilha Silêncio** sobe do horizonte em ciano (dither); janela de rádio: voz de Marina; chip do ARQUIVO 01 intacto; pergunta; vinheta | **Dominante E7sus de novo, mais tensa**; voz de rádio; assinatura da vinheta |

## 5. Técnicas características do STYLE (cinco, associadas às cenas)

1. **Redemoinho de encontro** (STYLE §5/§8): cena 4 → 5, quando a ATENÇÃO bate em 3.
2. **Zoom por mosaico numa miniatura** (§6): cena 2 (tela da máquina) e cena 7 (fita/foto).
3. **Mapa de cima com pan em inteiros** (§6): cena 1, agora para cima e com rota desenhada.
4. **Hold com troca de paleta em degraus** (§6/§3): cena 6 (a chuva escurece o quarto) e cena 8 (pré-alvorada).
5. **UI como narração** (§8): contador SEGREDOS, medidor ATENÇÃO e janelas de descrição de item.
6. **Cores protegidas** (§3): coral = Beto, ciano = o impossível (horas das manchetes, hora do relógio de parede, olhos de Seu Tonico, voz e ilha). O ATENÇÃO usa **vermelho vivo 26**, nunca coral.

## 6. Cue map e planejamento temporal

- Música: **100 BPM**, 4/4, grade de 16-avos. Cenas na grade; tempos finais em `timeline.json`.
- Fala começa 0,35 s após o início da cena; legenda dura fala + 0,6 s (mín. 1,8 s). Cena 8: voz de Marina (rádio) → gancho → pergunta → convite oficial até 61,25 s; vinheta 61–64 s integrada à cena 8.
- Pergunta final: **"E você, ouviria a voz que vem do jogo?"** (destaque da última palavra).
- Relógio de jogo (nunca volta): 23:40 · 23:58 · 00:31 · 01:02 · 01:20 · 02:47 · 03:21 · 03:58. A manchete da cena 3 anuncia **01:20**, a hora exata em que a cena 5 começa.

## 7. Tabela de design de som

| Seção | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | Ondas distantes, grilos | Blips do cursor, abertura de janela | Tema A em intensidade baixa (J-cut do pulso) |
| 2 | Salão de fliperama: blips ao longe, zumbido de tubo | Thunk da máquina, fanfarra de item | Tema A, baixo triangular |
| 3 | Vento no morro | Estática, glitch ciano ao ler a hora | Tema A sem a melodia (só baixo e marimba) |
| 4 | Trânsito, passos que seguem | Buzina, moto, passos duplicados | Tema A com caixa e hat: mais tenso |
| 5 | Galpão: pingos, eco | Passos, rangido, duas fanfarras | Quase só o baixo, eco longo |
| 6 | **Chuva** (ruído filtrado) | Primeira gota, relógio, zumbido de tubo | A música cai; um **silêncio verdadeiro** de 0,6 s antes da primeira gota |
| 7 | Fita e vento nas folhas | Rebobinar da fita, clique da tecla | Tema em lá menor, melodia no pulso 12,5 % |
| 8 | Mar, rádio | Voz de rádio (filtro de banda), estalo do dial | **E7sus suspensa**, mais densa, eco longo; assinatura da vinheta |

**Um som orgânico:** a respiração de Beto na cena 6 (o único som sem bit-crush). **Um silêncio real** (cena 6, antes da chuva) e uma quase-quietude na cena 8 antes da voz.

## 8. Legenda e títulos

- **Legenda = caixa de diálogo** (3 camadas, azul com dither, fonte pixel própria, ▼). Fala de NPC e de Beto usa a **mesma caixa com retrato 32×32** na faixa superior (abaixo da HUD), nunca na base: a base é só do narrador.
- **Texto diegético** (placas, manchetes, crachá, fita, relógios) na mesma fonte, declarado em `TEXTS`. Voz de Marina na rádio: texto em **ciano** (é o impossível).
- **Zonas seguras:** x 58–960 px, y 250–1440 px.

## 9. O que esta Parte 2 prepara

Marina viva no rádio, ARQUIVO 01 intacto, Ilha Silêncio avistada, música suspensa de novo. Parte 3: chave de Seu Tonico, travessia, sala do Arquivo 00 e a escolha. Fatos canônicos novos em `../CONTINUIDADE.md`.
