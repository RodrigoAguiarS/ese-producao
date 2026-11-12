# TREATMENT — E se GTA 6 tivesse sido lançado em 1995? Parte 1: O Cartucho Impossível

Escrito **antes** de abrir `DEMO.md` e o código do demo do pixel-rpg. Contexto da minissérie: `../SERIES_BIBLE.md`.

## 1. Estilo e histórico

- **Estilo:** `pixel-rpg` (16-bit Pixel RPG), pedido expressamente pelo usuário. Pasta oficial: `G:\lemo-opuscar\lemo-opuscar\styles\pixel-rpg\`. `STYLE.md` lido inteiro.
- **Candidatos considerados** (só para registro; escolha já imposta): `pixel-rpg` (adequação máxima: mundo de jogo, cartucho, save, mapa), `hd-2d` (pixel com luz, mais pesado e menos "16-bit puro"), `microgame` (ritmo, mas sem cidade explorável). Mantido `pixel-rpg`: o catálogo o indica para "história alternativa, mistérios" e a gramática de save/mapa/diálogo é o tema.
- **Dois episódios anteriores (ordem editorial por manifesto):** `buraco-negro-sistema-solar` (blueprint) e, antes dele, `oceanos-desaparecessem` (teardown). Nenhum é pixel ou jogo; família visual (prancha técnica azul; peças desmontadas) é distante. Sem exceção de repetição.
- **Divergências STYLE × canal (registradas em `episode.json` → `exceptions`):** 30 fps (STYLE 24) por vinheta/validador oficiais; framebuffer retrato 180×320 ×6; −16 LUFS (STYLE −14); caixa de diálogo dentro das zonas seguras do Shorts.

## 2. Três estruturas candidatas

1. **Descoberta linear com fio duplo (quarto ↔ cidade).** Quarto, boot que falha, cidade, passeio, estranhezas, arquivo salvo, volta ao quarto. *Prós:* gancho emocional claro, o quarto faz bookend. *Contras:* arrisca virar sequência de "telas de jogo" sem verbo.
2. **Excursão pelo overworld.** O filme é um mapa vertical; cada bairro uma "cidade" entrada por transição de porta. *Prós:* ideal para os 8 enquadramentos e para a trilogia (bairros). *Contras:* o mistério dilui-se em turismo; a Parte 2 perderia a novidade do mapa.
3. **Recordar um save.** Abre na tela de arquivos (ARQUIVO 01 já salvo) e volta no tempo até como tudo começou. *Prós:* revela o gancho no início. *Contras:* queima a surpresa do arquivo e enfraquece a Parte 2.

**Escolha: 1**, enriquecida com um passeio de mapa (cena 3) tirado da estrutura 2. O arquivo salvo é a **virada** (cena 7), o quarto fecha o círculo (cena 8).

**Logline:** Em 1995, um garoto liga um cartucho sem nome e encontra uma cidade grande demais para o console, que parece saber a hora do quarto dele e já guarda um arquivo salvo com o nome dele, datado de amanhã.

**Arco:** (preparação) quarto, aviso "não jogue à noite" → (virada 1) a tela acende e a cidade impossível surge → (progressão) passeio, tamanho do cartucho, missão → (virada 2) relógio igual + pescador olha para fora → (clímax) arquivo salvo amanhã → (gancho) a trilogia: segredo maior, "na parte dois, ele começa a procurar".

## 3. Referências de direção (aprendemos gramática, não ativos)

1. **Tradição do "cartucho assombrado" / creepypasta de jogos:** o medo vem de **um detalhe errado dentro de algo familiar**, nunca de susto. *Levar:* acumular pequenas anomalias e marcá-las com uma cor única (ciano). *Não levar:* personagens, nomes, imagens ou finais de qualquer lenda existente.
2. **Aberturas de RPGs de 16 bits (quarto → tela → mundo → mapa):** a câmera sai do mundo real para o jogo por uma *transição de interface* e o mapa diz onde as coisas estão. *Levar:* mosaico + mapa de cima como "apresentação do mundo". *Não levar:* nenhum mapa, nome, cena ou melodia de jogo existente.

## 4. Plano das oito cenas

Matriz de enquadramentos (sem silhueta dominante repetida em mais de 3 cenas; nunca 3 cenas seguidas com a mesma direção de câmera). Durações finais saem da voz real e da grade de 100 BPM (ver `timeline.json`); abaixo, a intenção.

| # | Título | Enquadramento / câmera | Ação e batidas | Som |
|---|---|---|---|---|
| 1 | O cartucho | Quadro fixo, plano geral do quarto (noite, LUT noite + brilho quente do abajur), Beto sentado de lado no chão diante da TV de tubo; **insert** do cartucho em janela fixa (etiqueta "NÃO JOGUE À NOITE", adesivo coral) | Relógio de parede 21:47; ele gira o cartucho; pôster na parede; abajur pisca | Zumbido de tubo, tique-taque, cachorro longe; **sem música** (silêncio nº 1 até a tela acender) |
| 2 | Assoprar | Quadro fixo → close na TV; **zoom por mosaico numa miniatura** da TV para a tela cheia | Beto assopra (partículas), encaixa o cartucho, liga o botão; estática; **boot falha** (linhas, buzz); segunda tentativa; **tela de título PORTO CORAL** + PRESS START | Clack do cartucho, thunk do botão, ruído, buzz de erro, **jingle do título** (motivo A) |
| 3 | Porto Coral | **Visão de mapa de cima, pan vertical** do Farol até a Praia do Sol (pan descendente), letreiros dos bairros; encerra com mosaico cruzado para a cena de rua | Carros e pessoas minúsculos em rotas fixas; mar com dither; coqueiros; placas "FAROL", "CENTRO", "PORTO", "PRAIA DO SOL" | Tema A entra (base + marimba de pulso 25 %), ondas, gaivota |
| 4 | Sem limite | **Rolagem lateral com parallax** (conversível "Brisa" na Avenida da Orla), velocidade crescente; **janela de ROM** com barra 6 MB cheia e a barra "PORTO CORAL" que estoura em ciano | HUD aparece (♥ ¢ relógio); janela de música "RÁDIO CORAL FM"; trânsito, palmeiras, sol baixo; **LUT tarde → poente** | Motor-chip de 3 notas, buzina, rádio (mesmo tema), ondas |
| 5 | Missões | **Quadro fixo com UI num terço**: quiosque da Dona Cida, janela de missão com cursor de mão | Beto desce do carro; Dona Cida acena; janela "MISSÃO NOVA: ENTREGAR O PACOTE NO FAROL", cursor para em "ACEITAR" (hesita 1 passo) e aceita; fanfarra curta; ele pega o pacote e sai | Blips de cursor, select, fanfarra de item, passos |
| 6 | Hora igual | **Quadro fixo no píer** + **janela-miniatura** (picture-in-picture) do quarto; depois **vista de costas no limiar** | Noite; relógio da HUD **21:47 em ciano**; miniatura com o relógio de parede igual; Seu Tonico pescando **vira o rosto para fora da tela**; Beto reage "!"; a música perde uma camada e desafina | Música perde camada, **batimento (único som orgânico)**, dessintonia |
| 7 | O farol | **Inclinação vertical em inteiros** pelo farol (assombro), depois quadro fixo no ponto de salvar e janela de arquivos | Beto sobe ao pé do farol, a porta de ferro range, o **ponto de salvar (cartucho dourado giratório)** gira; janela **ARQUIVO 01 BETO 100 % SALVO: AMANHÃ** (ciano) e **ARQUIVO 02 NOVO**; cursor sobe ao 01, buzz de recusa | **Silêncio nº 2 (zero verdadeiro, com cauda de eco)** antes do primeiro blip; ponto de salvar (arpejo triangular) |
| 8 | A pergunta | **Vista de costas no limiar** no quarto (mesmo quadro da cena 1, inverso); **colapso de paleta** por degraus; **hold** | A tela da TV mostra o arquivo ciano; Beto de costas, imóvel, o casaco coral; texto de sistema "CONTINUA…"; pergunta final; vinheta | Música **suspensa na dominante**, eco longo; assinatura sonora da vinheta |

Três câmeras diferentes em sequência (fixo/mapa/rolagem/fixo/fixo/inclinação/fixo): cenas 5, 6 e 8 são quadros fixos, mas cenas 6 e 8 usam **vista de costas/PiP** e a 5 **UI num terço**; nunca 3 quadros fixos seguidos (cenas 4, 7 variam).

## 5. Técnicas características do STYLE (três ou mais, associadas às cenas)

1. **Zoom por mosaico numa miniatura** (STYLE §6): cena 2 (TV → tela) e fim da cena 3 (mapa → rua).
2. **Mapa de cima com pan e parallax em inteiros** (§6 "top-down overworld pan"): cena 3.
3. **Tabelas de paleta (LUT) como tempo e clima** (§2/§3): dia → tarde → poente → noite nas cenas 3–7; colapso em degraus na cena 8. Nada de alfa.
4. **Save files como memória / "novo arquivo recusa sobrescrever"** (§8): cena 7.
5. **Cores protegidas** (§3): coral (casaco, adesivo, brilho do arquivo) e ciano (todas as pistas) atravessam todas as LUTs.
6. **UI como narração** (§8): janela de ROM, missão, arquivos.

## 6. Cue map e planejamento temporal

- Música: **100 BPM**, compasso 4/4, grade de 16-avos (0,15 s). Cenas na grade; tempos finais em `timeline.json`.
- Fala de cada cena começa ~0,4 s após o início da cena; legenda (caixa) dura fala + 0,65 s (mín. 1,8 s). Cena 8: fala de gancho, depois **pergunta** (antes da vinheta), depois **convite oficial** terminando até 61,25 s; vinheta de 61 a 64 s (3 s), integrada à cena 8.
- Vinheta planejada com `plan.mjs --total 64`: t0 = 61 s, assinatura em 61,35 s.
- Pergunta final: **"E você, entraria em Porto Coral?"** (31 caracteres), destaque da última palavra.
- Cortes e ações cravados na grade: boot ok (cena 2), entrada do tema (cena 3), estouro da barra de ROM (cena 4), "ACEITAR" (cena 5), olhar do pescador (cena 6), recusa do arquivo (cena 7), colapso (cena 8).

## 7. Tabela de design de som

| Seção | Ambiência | Foley principal | Estado da música |
|---|---|---|---|
| 1 | Zumbido de tubo, relógio, ruído de rua distante | Cartucho girando, estalo do abajur | Nenhuma (silêncio) |
| 2 | Estática de TV | Assopro, clack, thunk, buzz de boot, blips de menu | Jingle do título (pulso 25 % + eco) |
| 3 | Ondas, gaivota | Pedacinhos de carros/pessoas ao fundo | Tema A completo (marimba pulso, baixo triangular, LFSR) |
| 4 | Ondas, trânsito | Motor-chip, buzina, blip de HUD, estouro da barra | Tema A, 2ª volta; estoura em ciano |
| 5 | Praia ao poente | Blips de cursor, select, fanfarra de item | Tema A em menor intensidade |
| 6 | Noite, grilos, água | Batimento (orgânico), linha de pesca | Perde uma camada por frase, desafina (sub-tom) |
| 7 | Vento no farol | Passos no metal, porta, ponto de salvar (arpejo), buzz de erro | **Silêncio verdadeiro** antes da janela; depois um acorde suspenso |
| 8 | Zumbido de tubo | Estalo de colapso (bit-drop por degrau) | **Dominante E7sus suspensa** com eco; assinatura da vinheta |

Dois silêncios reais (cena 1 até a tela acender; cena 7 antes do arquivo); transições de som: J-cut do jingle (entra antes do corte para a cena 3) e L-cut do zumbido de tubo na cena 6 (o quarto "vaza" na rua).

## 8. Legenda e títulos

- **Legenda = caixa de diálogo** do jogo (borda de 3 camadas, fundo azul com dither, fonte pixel própria em maiúsculas, cap 7 px com sombra, ▼ piscando), digitada palavra a palavra com a voz. Exportada em `.srt`.
- **Título do jogo:** "PORTO CORAL" na fonte pixel a 3×, contorno de tinta, gradiente por linhas, dissolução Bayer.
- **Texto diegético** (relógio, placas, janelas) na mesma fonte, declarado em `TEXTS`.
- **Zonas seguras:** x 58–960 px, y 250–1440 px; elementos de leitura dentro delas.

## 9. O que esta Parte 1 prepara

Gancho: o arquivo "salvo amanhã" e "na parte dois, ele começa a procurar". Música termina suspensa (a Parte 3 resolve). A cena 8 mostra o quarto de costas para a repetição na Parte 3. Detalhes em `../CONTINUIDADE.md`, `../PLANO-PARTE-2.md`, `../PLANO-PARTE-3.md`.
