# Referência visual reutilizável — A Última Chama de Eldoria

Criada no Capítulo 1 (`episodios/eldoria-capitulo-01`, 2026-11-10). É **infraestrutura e identidade da série** (personagens, paleta, fonte, interface), não composição: cada capítulo cria suas próprias cenas, câmera, animação e partitura (regra do canal).

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `serie/px.js` | Framebuffer indexado 180×320 ×6; paleta de 42 índices; tabelas (normal, eclipse, 4 degraus, escurecer/clarear); LIGHT/DARK/WARM; Bayer 4×4/8×8; mosaico; redemoinho |
| `serie/font.js` | Fonte de pixels autoral (capital 7, altura-x 5, acentos do português, "corte de cinzel"), texto ampliado com contorno |
| `serie/ui.js` | Moldura em camadas, caixa de diálogo digitada com ▼, janela de mensagem, menu com mão-cursor (para na hesitação), barra e janela de HP; peles azul/ouro/pedra |
| `serie/chars.js` | Rig lateral (cápsulas, 3 tons, contorno), vistas de frente/costas, cabeças à mão dos 6 personagens, poses, retratos procedurais com expressões, Rasgado, Ignira |
| `serie/sheet.js` | Folha de modelo (`index.html?sheet=1` e `?sheet=2`) |
| `ref/folha-herois.jpg` | Kael, Nara, Iros, Thessa, Odrin, Lia (lado, passo, frente, costas, lado espelhado); Rasgados; Ignira |
| `ref/folha-retratos-poses-paleta.jpg` | Retratos 32×32 (Kael em 5 expressões; os demais neutros), 12 poses de Kael, paleta com o ouro protegido marcado, retrato 64 px |
| `serie/grupo.js` (Cap. 2) | Acréscimos sem alterar `chars.js`: `hero()`/`heroFront()` com adereços (bainha de couro de Kael com Ignira nas costas e a brasa no ombro; arco longo de faia e aljava de Nara; luz rúnica azul na mão de Iros), `POSE2` (mira, disparo, mira agachada, conjuração, estudo ajoelhado, guarda/erguer/golpe com Ignira, tique da luva, entrega, aceno), `rigSide()`/`emberAt()` (posições de mão e da brasa para match cut), `runeCircle()`, `arrow()` comum e rúnica, `wolfSide()`/`wolfFront()` (lobo sombrio), `pawPrint()` |
| `serie/sheet2.js` (Cap. 2) | Folhas `?sheet=3` (adereços e poses do grupo) e `?sheet=4` (Nara e Iros em 5 expressões, lobo sombrio em 4 poses e de frente, círculo rúnico, pegada) |
| `ref/folha-grupo-cap2.jpg`, `ref/folha-expressoes-lobo-cap2.jpg` | Renderização das folhas 3 e 4 (Cap. 2) |
| `serie/ceu.js` (Cap. 3) | Acréscimos sem alterar `chars.js`/`grupo.js`: `iros()`/`irosFront()`/`irosPortrait()` com as **estrelas prateadas bordadas no manto** (sobreposição determinística presa ao corpo; a bíblia já as descrevia), `starGlow()` (luz azul na mão), `EXPR3` (Nara irônica, Iros agitado), `POSE3` (subir escada, apontar, manivela, prender o astrolábio, salto de proteção de Nara, escudo, queda), `astrolabe()` (close), `telescope()` (latão, qualquer ângulo), `skyClock()` (RELÓGIO DO CÉU), `tiny()` (figuras de ~11 px para planos gerais, com a brasa de Ignira em ouro), `fenda()` (rasgo vertical) |
| `serie/sheet3.js` (Cap. 3) | Folha `?sheet=5`: Iros com estrelas em 12 poses, 5 retratos de Iros, Nara irônica, salto e escudo de Nara, astrolábio, telescópio, relógio do céu em 4 horas, figuras pequenas, Rasgados nos três tamanhos, fenda |
| `ref/folha-ceu-cap3.jpg` | Renderização da folha 5 (Cap. 3) |
| `serie/muralha.js` (Cap. 4) | Acréscimos sem alterar `chars.js`/`grupo.js`/`ceu.js`: `thessa()`/`thessaFront()`/`thessaPortrait()` com **túnica vinho** (remapeamento `WINE`: o rig antigo usava o vermelho vivo, que é a cor do Avesso), `POSE4` (barrar, firmar, erguer o escudo, apontar a lança, ajoelhar e tocar, virar), `EXPR4` (firme, contida, desvia, ordem, decidida, alerta), `lance()`, `shieldSprite()`, `sunRing()` (anel de sol: **pedra** com chama em relevo = sinal dos guardiões; **escudo** com centro vazio), `silverGlow()`/`silverCurtain()` (prata que repele), `vine()`/`sapArrow()` (cipó de seiva), `guard()` (guardas de Pedrarrubra: coifa de aço, tabardo vinho), `tiny4()` (figuras pequenas, Thessa e guardas), `rasgadoClimb()`, `partyWin4()` (janela de grupo de 4 linhas com HP/MP), `statCard()` (ficha de personagem em pedra), `emberClose()` (costas de Kael com a brasa na guarda) |
| `serie/sheet4.js` (Cap. 4) | Folha `?sheet=6`: Thessa em 12 poses (escudo nas costas e na mão, lança), 5 retratos e a silhueta "fora de quadro", escudo e símbolo dos guardiões, guardas, Rasgado escalando, prata, cipó, janela de grupo com Thessa, ficha THESSA · ESCUDEIRA, figuras pequenas |
| `ref/folha-muralha-cap4.jpg` | Renderização da folha 6 (Cap. 4) |
| `serie/avesso.js` (Cap. 5) | Acréscimos sem alterar os módulos anteriores: `INV`/`FLIP` (inversão de luminância por índice e **negativo na rampa de sangue** em 4 degraus; o ouro 38–41 é isento), `avSky()` (céu de sangue escuro, nuvens que correm para trás), `shards()`, `glassFloor()` (vidro negro em perspectiva, placas firmes e fracas), `reflectDraw()`/`mirrorBand()` (reflexos por degraus de índice, com atraso), `deadTree()`, `twistedWall()` (a Muralha de Pedrarrubra torcida, com gotas de vidro), `rasgadoRise()` (Rasgado que se levanta do vidro), `ripple()`, `portal()`/`inPortal()` (janela da **fenda estável** sobre outro buffer), `drawSplit()`/`invertPlane()`, `dome()` (cúpula dourada de Ignira), `silhouette()` (silhueta imóvel), `tinyFront()` (os quatro de frente/costas, ~12 px, com agachar e apontar), `bootClose()`, `readWin()` (leitura do astrolábio), `sepWin()` (SEPARAÇÃO) |
| `serie/sheet5.js` (Cap. 5) | Folhas `?sheet=7` (o Avesso, reflexos, Rasgados que se levantam, inversão, cúpula, silhueta, fenda estável) e `?sheet=8` (figuras pequenas, bota, janelas de interface) |
| `ref/folha-avesso-cap5.jpg`, `ref/folha-figuras-cap5.jpg` | Renderização das folhas 7 e 8 (Cap. 5; a 8 é só referência, com sobreposições de montagem) |
| `serie/coroa.js` (Cap. 6) | Acréscimos sem alterar os módulos anteriores: `arauto()` (o Arauto Rubro: manto que é **região de nuvem** escurecida por tabela, máscara lisa de vidro negro que reflete o céu e os telhados, coroa de nove espinhos de vidro; degraus de revelação 0–4, modo `crownOnly` para sumir), `revealLut()`/`applyReveal()` (tabelas por região: manto, dobra e aro), `rasgadoLook()` (Rasgado que para e ergue os olhos), `odrin2()`/`odrinFront()`/`ODRIN` (Odrin com a tipoia do Cap. 2: de pé, jogando o balde, guiando), `lia2()`, `villager()` (moradores de Vau-do-Ferro, ~13 px), `steam()`/`bucket()`, `bossWin()` (janela de inimigo com HP "?????"), `emberPortrait()` (retrato de brasa de Ignira), `silentBox()` (a caixa de Ignira que só mostra "…"), `goldColumn()` (coluna de luz de Ignira), `glint()` (brilho de vidro caindo) |
| `serie/sheet6.js` (Cap. 6) | Folhas `?sheet=9` (o Arauto: revelação em 4 degraus, figura inteira, close da máscara e da coroa, ouro no vidro) e `?sheet=10` (Odrin, Lia, moradores, Rasgado que olha, vapor, janelas novas, coluna dourada) |
| `ref/folha-arauto-cap6.jpg`, `ref/folha-vila-cap6.jpg` | Renderização das folhas 9 e 10 (Cap. 6) |
| `serie/aurin.js` (Cap. 7) | Acréscimos sem alterar os módulos anteriores: `AURIN` (especificação; registra `SPEC.aurin` em tempo de execução para `portrait()`), cabeças à mão (lado, frente, costas, frente lisa da estátua), `aurinSide()`/`aurinFront()` (mesmo rig da série, com capa longa e rabo alto que balançam com o vento), `AURIN_POSE` (pose, vigília, olhar, erguer, cravar), `VIGIL` e `RAISE_BACK` (vigília de frente; erguer de costas com um braço), `aurinPortrait()` (retrato 32×32 com cabelo, rabo e gola da capa; aceita `map: MEM`), `aurinTiny()` (~13 px), `oldSword()` (a espada antes da brasa, com o engaste vazio e `ember` 0..1), `statue()` e `pedestal()` (a estátua gasta a 2× e o nome em relevo), `MEM`/`LUT_MEM` (tabela desbotada da memória), `half()` (90×160 → 180×320), `skyInverted()` (o Avesso de cabeça para baixo), `frontier()` (a linha de luz), `firstFlame()`, `lantern()` (luz de Ignira como lanterna), `glyphs()`/`guardianDoor()` (a porta dos guardiões), `frieze()` (os quatro painéis da história da Chama) |
| `serie/sheet7.js` (Cap. 7) | Folhas `?sheet=11` (Aurin: lado em 5 poses, frente, costas, erguer, retratos na paleta cheia e na da memória, figuras pequenas, a espada antes e depois da brasa, a estátua) e `?sheet=12` (paleta cheia × memória, o friso, a porta dos guardiões, a lanterna de Ignira, a memória em meia resolução com a fronteira, a primeira Chama) |
| `ref/folha-aurin-cap7.jpg`, `ref/folha-memoria-cap7.jpg` | Renderização das folhas 11 e 12 (Cap. 7) |
| `serie/registros.js` (Cap. 8) | Acréscimos sem alterar os módulos anteriores: `INK`/`LUT_INK`/`inkify()` (tabela de tinta sépia por luminância, gama 0,8; o vermelho do pigmento 22–25 e o ouro ficam), `sunInk()` (o sinal dos guardiões em tinta com a **mesma geometria** de `sunRing()`: com chama = guardiões; sem chama = **família de Thessa**), `parchment()`, `inkGlyphs()`/`inkLines()` (os 8 glifos 3×3 da porta, em 1 px), `scroll()`, `scrollCase()` (estojo de pedra com o sinal), `tornRect()`/`tornFringe()` (borda rasgada), `hooded()` (encapuzado em tinta, **sem rosto**: abertura do capuz escura), `markerStone()` (pedra-marco da trilha; `sign: false` para a escala mínima), `partyWin8()` (janela de GRUPO com ordem animada e linha que apaga em 4 degraus), `EXPR8` (Kael: raiva, magoado; Thessa: vergonha, resoluta) |
| `serie/sheet8.js` (Cap. 8) | Folha `?sheet=13`: tinta × cheia, sinal com chama × centro vazio × escudo, pergaminho, rolos, estojo, rasgo, encapuzados, pedras-marco, janela de grupo nos 4 degraus, expressões novas |
| `ref/folha-registros-cap8.jpg` | Renderização da folha 13 (Cap. 8) |
| `serie/santuario.js` (Cap. 9) | Acréscimos sem alterar os módulos anteriores: `brazier()`/`brazierProfile()` (o braseiro de pedra branca em cálice, com geada e cinza fria; a pedra nunca usa o ouro), `steps3()` (os três degraus), `roundWindow()` (a janela redonda de **oito raios** com o conteúdo de um céu, escorço `sx`, e `skyB`/`split` para a janela dividida com costura pulsante), `duskSky()`/`bloodSky()` (os dois céus: crepúsculo de Eldoria com estrelas; o Avesso sem estrelas, nuvens para trás), `frostTop()` e `icicles()` (geada e pingentes por índice), `snow()` (neve determinística), `redShaft()` (facho vermelho em xadrez 50 % com borda 25 %), `goldBeam()`/`goldFan()`/`goldSparks()` (o raio de Ignira, o leque refletido e as faíscas do desfazer: índices do ouro, é a luz dela), `floorSign()` (o sinal dos guardiões gravado no piso ou pequeno nas colunas, em cinza), `choiceMenu()` (menu de duas opções com a mão-cursor que pode parar no vão entre elas), `EXPR9` (dúvida, dor, espanto) |
| `serie/sheet9.js` (Cap. 9) | Folha `?sheet=14`: braseiro frio e sob a luz de Ignira, a janela nos três estados, geada, pingentes, neve, facho, raio e reflexo, sinal no piso, menu da escolha, Rasgados nas duas tabelas, retratos (Ignira, Kael em dúvida, Thessa com dor, Nara em espanto) |
| `ref/folha-santuario-cap9.jpg` | Renderização da folha 14 (Cap. 9) |


Hashes exatos (sha256sum, Cap. 1):

```
809d8a93bf9803b009d53ab4914cb57fe8a9d72b2a2ffe0fd3c571b77deb1ece  serie/px.js
dca3efcdc098c8f24c87712925a150f988391a13be7f79a0c646592571a26da5  serie/font.js
51e636207d8f2e61bde0acd7d3ef36911e8c329bccda066ce5860a5f28fb396d  serie/ui.js
b17051a4453ff04655f76e2c12538575a60c8b84ac5ff4f8108ba18d384d4bc4  serie/chars.js
6e44fe443d158f18b535b3a42b4b2afa9c5f17c400c1ec02ebd10a315617ce4c  serie/sheet.js
2842334f53306083731be5b73ebad0f540b79bbef1aa48384ab34cca39711845  ref/folha-herois.jpg
100e068dddc3b51f8ba2ebb003647dab8bec280e19c994c12a74b42ff11af5af  ref/folha-retratos-poses-paleta.jpg
```

Acrescentados no Capítulo 2 (`eldoria-capitulo-02`, 2026-11-10; os cinco arquivos acima continuam idênticos):

```
27c68859b1243bdc0a74dbde496c5c3cd1cc097bd21365050b7480bcb2b67707  serie/grupo.js
eb94847853239653b4ab362c2a72595018c37e1ab3b1c5d9e2daf9bc0896edd7  serie/sheet2.js
e088d113dd86ea36035312e34ce4bd5418989b73fafd0fd7fff40ef13b49cb08  ref/folha-grupo-cap2.jpg
b1110100f99d510663f6a6acbb985ceecc5ba5f0bd0e4296f991e6c72672e9a8  ref/folha-expressoes-lobo-cap2.jpg
```

Acrescentados no Capítulo 3 (`eldoria-capitulo-03`, 2026-11-10; os sete arquivos acima continuam idênticos):

```
90b49c370cf768c03e0317e2d1d0219776837dee1a512bbf8216235bb33e9532  serie/ceu.js
f1c07d0e1ef71b45f432d0c3d061066de2366c237bf1332a3f2e3dff0f1a10ae  serie/sheet3.js
c4603185ed65e702a292d30813adb37114fc3954bb0e5a851bbb51b65a3ce673  ref/folha-ceu-cap3.jpg
```

Acrescentados no Capítulo 4 (`eldoria-capitulo-04`, 2026-11-10; os nove arquivos acima continuam idênticos):

```
f12aeec53d38d41c3f235577bfee5dd9028fccf8c52d9e232b45adcf283ee64e  serie/muralha.js
6284d99e7442f93373664bdfa9838942cefe87515dfde335b86239ff14cd418e  serie/sheet4.js
016daf170a17d03db7a19a55197805bdaa3460fdb979cd8b2595adab640de8a4  ref/folha-muralha-cap4.jpg
```

`src/main.js` do capítulo encaminha `?sheet=1|2` para `sheet.js`, `?sheet=3|4` para `sheet2.js`, `?sheet=5` para `sheet3.js` e `?sheet=6` para `sheet4.js`. (A folha 6 tem dois rótulos cortados na borda direita; é só referência.)

## Como usar num capítulo novo

1. Copiar `serie/` para `episodios/eldoria-capitulo-NN/src/serie/` (o servidor de render só enxerga a pasta do episódio) e conferir os hashes acima.
2. Declarar `src/serie/*.js` nos `inputs` do manifesto.
3. Mudança de identidade (nova roupa, ferimento visível, arma nova) só com acontecimento registrado em `CONTINUIDADE.md`; atualizar esta tabela com os novos hashes e dizer em qual capítulo mudou.
4. Renderizar `?sheet=1` e `?sheet=2` do capítulo novo e comparar com `ref/` antes das cenas.

## Regras fixas de aparência

- **Cor protegida única: ouro da Chama, índices 38–41** (`#b5651d #f2a81e #ffe066 #fffbe0`). Só na Chama, em Ignira e na luz dela. Nenhum outro objeto usa esses índices (o sol do entardecer usa areia/branco comuns).
- Vermelho do eclipse = tabela `LUT.eclipse` (rampa vermelha por luminância, 28 % do matiz original), nunca pintado à mão.
- Interface (janelas, caixa, menu) fica na tabela normal mesmo quando o mundo muda de paleta (máscara de UI).
- Kael: três mechas castanho-escuras para cima e para trás; **óculos de forja de bronze na testa**; **luva de forja grande na mão esquerda**; túnica azul-petróleo, avental marrom, calça cinza-escura, botas marrons. 28 px de altura no rig (`h = 1`).
- Nara: capuz verde-musgo com pena branca, colete de couro claro (h 1). Iros: alto (h 1,1), cabelo ruivo em coque, óculos redondos prateados, manto azul-noite, astrolábio de bronze nas costas. Thessa (h 1,04): pele escura, trança longa, armadura prateada sobre vinho, escudo-torre com sol gravado nas costas. Odrin (h 1,06, ombros largos): careca, barba branca, avental escuro. Lia (h 0,66): tranças castanhas, vestido mostarda.
- Rasgados: sombra sólida (tinta/noite/ameixa com borda violeta), corcunda, braços longos com garras, olhos vermelho-claro, fiapos subindo, borda que treme a 10 fps.
- Ignira: lâmina prateada; guarda de bronze; cabo de couro; pomo de bronze; brasa de ouro no centro da guarda. Desperta: gume em ouro.
- Movimento a 30 fps: sprites a 8–10 fps (andar/mancar), 15 fps (chama, faíscas), câmera em pixels inteiros.
- Kael (desde o Cap. 2): **bainha de couro improvisada nas costas** com Ignira embainhada; cabo e guarda de bronze acima do ombro, brasa de ouro na guarda. Em batalha empunha Ignira desperta (gume em ouro).
- Nara: **arco longo de faia** (empunhadura escura, corda clara) e **aljava de couro com penas brancas** nas costas (previstos na bíblia; desenhados a partir do Cap. 2).
- Iros: magia **azul das estrelas** na mão (anéis Bayer por índice, pontos girando a 15 fps); círculo rúnico azul em elipse no chão.
- **Lobo sombrio** (espectro grande de quatro patas, Cap. 2): silhueta sólida em tinta/noite/ameixa, aro violeta do lado da luz, borda que treme a 10 fps, pelagem de fumaça subindo pelo dorso, olhos vermelho-claro (brancos no centro em close), dentes brancos ao rosnar; ~50 px de altura em batalha (k 0,7). De frente: orelhas triangulares, olhos amendoados, juba em tufos que se perde no escuro.
- Iros (desde o Cap. 3): **estrelas prateadas no manto** (pontos `silver`/`white` sobre os tons `dnavy`/`navy` do manto, padrão fixo preso ao corpo). Usar `iros()`/`irosFront()`/`irosPortrait()` de `ceu.js` em vez de `hero(…, 'iros')` direto.
- **Observatório de Céu-Alto** (Cap. 3, desenhado em `episodios/eldoria-capitulo-03/src/world.js`, composição do capítulo, não infraestrutura): torre cilíndrica de pedra clara (`stoneL/stone/stoneD`, fiadas e juntas), janelas em arco, porta, terraço em anel com parapeito, **cúpula de cobre** (`dbrown/brown/bronze/orange/sand`, meridianos) com fresta vertical, **telescópio de latão** (`dbrown/bronze/mustard`). Por dentro: três andares (arquivo com estantes; esfera armilar, globo e carta estelar; telescópio sob a cúpula) e escada em lances. Latão e cobre **nunca** usam os índices do ouro.
- **Rasgado grande** (40 px, Cap. 3): o mesmo `rasgado()` com `size = 40`.
- **Noite por tabela** (Cap. 3): tinta toward azul-noite em até 4 degraus, com o ouro protegido isento — a brasa de Ignira vira o único ponto quente do quadro.
- **Thessa** (desde o Cap. 4; usar `thessa()`/`thessaFront()`/`thessaPortrait()` de `muralha.js`, não `hero(…, 'thessa')` direto):
  - **Corpo e roupa:** pele escura, trança longa, armadura de placas prateadas sobre **túnica vinho** (ameixa/vinho, nunca o vermelho vivo do Avesso).
  - **Escudo-torre** de aço com o **sol mostarda gravado, centro vazio**, nas costas ou na mão.
  - **Lança curta** de haste escura com ponta de aço.
  - **Retrato:** pele `brown`, gola vinho, moldura de **pedra** (`SKIN.stone`). Fora de quadro, aparece em silhueta.
  - Para desenhá-la sem o escudo das costas, `muralha.js` passa `new String('thessa')` (o `chars.js` só desenha o escudo com `=== 'thessa'`).
- **Magia de Thessa:** branco-prata (`silver`/`white`), em brilho Bayer no escudo e cortina de luz vertical que **empurra**. Nunca usa os índices do ouro.
- **Cipó de seiva de Nara:** caule verde com folhas, que cresce da flecha cravada; serve de corda. Só no Cap. 4 o ouro de Ignira correu por ele (o risco dourado de Kael).
- **Sinal dos guardiões do Santuário:** anel de sol de 8 raios com **chama no centro** em relevo de pedra (tinta, umbra e areia, nunca ouro). O sol do escudo de Thessa é o **mesmo anel com o centro vazio**. Manter os dois desenhos idênticos fora do centro (`sunRing()`).
- **Guardas de Pedrarrubra:** coifa de aço, tabardo vinho e lança.
- **Muralha de Pedrarrubra** (composição do Cap. 4 em `episodios/eldoria-capitulo-04/src/world.js`, não infraestrutura): arenito em fiadas (rampa `SAND`), ameias, estandartes vinho, braseiros no adarve, torre do portão com grade.


Acrescentados no Capítulo 5 (`eldoria-capitulo-05`, 2026-11-10; os onze arquivos de `serie/` acima continuam idênticos):

```
cd3134e3f6d2f657d547c7c6702967c5a76e9a18732ae33840342a9f7ce0d65c  serie/avesso.js
49dda010694ea92f759049b8cdec06cbd230fe79862d98624624d2c6907ac012  serie/sheet5.js
ddf819de8390ddcfa14add6d2eaa6d9ae27843a2abbbf1921aff1fd9959e9145  ref/folha-avesso-cap5.jpg
581401bc7dc903345b3e4df61e201f5c35246e5f619b2c9730550e88e1e0751f  ref/folha-figuras-cap5.jpg
```

`src/main.js` do capítulo encaminha também `?sheet=7|8` para `sheet5.js`.

- **O Avesso** (desde o Cap. 5; funções em `avesso.js`, composição em `episodios/eldoria-capitulo-05/src/world.js`):
  - **Céu:** de sangue escuro (rampa tinta → noite → ameixa → vinho → vermelho → vermelho vivo no horizonte), **sem estrelas**, com nuvens que correm para trás e estilhaços de vidro que sobem.
  - **Chão:** vidro negro em placas (Voronoi em perspectiva): juntas discretas nas placas firmes, trincas em estrela nas fracas. **Reflexos** por degraus de índice, com atraso de ~0,35 s; sombras de borda instável.
  - **Árvores:** mortas, sem folhas, de tronco noite com aro ameixa; às vezes um fio de vidro pendurado.
  - **Construções conhecidas:** reflexos torcidos. A Muralha de Pedrarrubra aparece esticada, com gotas de vidro escorrendo das ameias, e uma cópia fraca de cabeça para baixo no céu.
  - **Geografia:** a mesma de Eldoria (as ruínas do Cap. 5 existem nos dois modos, com a mesma geometria).
  - **Som:** abafado (passa-baixa); sem vento. **Cor:** nada vermelho vivo fora do horizonte e do céu; o único ouro é o de Ignira.
- **Fenda estável** (Cap. 5): não treme, tem uma paisagem dentro (janela para outro buffer), borda branca/rosa pulsando a 10 fps; abre sob luz vermelha e fecha quando ela acaba.
- **Travessia:** o corpo dentro da fresta passa pela tabela `INV` (inversão de luminância; o ouro é isento); a troca de paleta global é o **negativo na rampa de sangue** em 4 degraus (`FLIP[n]`).
- **Cúpula dourada de Ignira:** anel no chão, calota em xadrez fino e luz interna, todos nos índices do ouro (é a luz da Chama).
- **Silhueta do gancho:** figura alta, de contorno parado (as bordas dos Rasgados tremem, a dela não), sem coroa, rosto ou olhos.
- **Janelas do Cap. 5:** LEITURA (dois conjuntos de anéis, azul = Eldoria, vermelho = Avesso, que coincidem) e SEPARAÇÃO (cinco blocos, sem números).

Acrescentados no Capítulo 6 (`eldoria-capitulo-06`, 2026-11-10; os treze arquivos de `serie/` acima continuam idênticos):

```
e94c64f64cb0723d75639fd640e6ffa96a20e3e10e851b51f831490aa30da628  serie/coroa.js
83628e2c68b398570ef7021c277f69bfce829a3e120b5dbd6ab41671baccc321  serie/sheet6.js
01f2c07a20f58d75b0f257ca9c80990b3d642a2944fba84e26168d47aebc1212  ref/folha-arauto-cap6.jpg
abefa23d11bf46ab038066f7d9bd8f6eced3d46ed22de01690221a763245b0df  ref/folha-vila-cap6.jpg
```

`src/main.js` do capítulo encaminha também `?sheet=9|10` para `sheet6.js`.

- **O Arauto Rubro** (desde o Cap. 6; `arauto()` em `coroa.js`):
  - **Manto:** **não tem pixels próprios**. É a própria nuvem do céu, escurecida por uma tabela de região (máscara por pixel aplicada na apresentação), com contorno **parado**, dobras curvas e um aro rosa/vermelho (a luz do céu por trás). Some nas nuvens embaixo (dissolução Bayer). Por isso aparece e desaparece "por paleta".
  - **Rosto:** máscara oval lisa de **vidro negro**, **sem olhos e sem boca**. Reflete, de forma convexa e inclinada, o céu vermelho e uma fileira de telhados. Tem um brilho especular pálido ao longo da borda esquerda. Nunca desenhar pontos claros que leiam como olhos nem faixas que leiam como boca.
  - **Coroa:** nove espinhos de vidro em leque, o central mais alto, de interior translúcido (luz por índice sobre o que está atrás), aresta esquerda branca, direita rosa e brilhos que sobem. **Nunca usa o ouro**: ganha ouro só como luz de Ignira, por instantes.
  - **Escala:** busto colossal atrás das colinas (Cap. 6, cenas 8–10).
  - **Comportamento:** não fala, não ataca, não gesticula.
  - **Relação com o Cap. 5:** a silhueta imóvel daquele capítulo é coerente com ele (contorno parado).
- **Vau-do-Ferro redesenhada no Cap. 6** (composição em `episodios/eldoria-capitulo-06/src/world.js`, não infraestrutura), com a identidade do Cap. 1:
  - casas de tijolo areia com telhados de ardósia azul em fiadas e chaminés de tijolo vermelho;
  - forja de Odrin em tijolo vermelho, aberta para a rua, com placa, prateleira de martelos, bigorna e fornalha;
  - rua de pedras redondas;
  - ponte de pedra de três arcos (de perfil, em perspectiva e ao longe);
  - colinas a leste e rio.
- **Odrin** com tipoia branca no braço esquerdo (desde o Cap. 2); **Lia** com o vestido mostarda.

Acrescentados no Capítulo 7 (`eldoria-capitulo-07`, 2026-11-10; os quinze arquivos de `serie/` acima continuam idênticos):

```
6b8752a8e51ba133bd3d7a2f64bc9299a52cdc0e4be2d0b288c491a86f158b04  serie/aurin.js
7d24ce5ae9b570ad9c35e11536c8318ad3c9f2a80844cf311e8f18da42990f3c  serie/sheet7.js
94c94f67d32d1014104591fa61b7b061dad9933d15f99b19e2225e05547f31ea  ref/folha-aurin-cap7.jpg
42b9c8b24fbde6eb1ffd3e6c42128048db2e24af0eb4b9a3b27393005fbc9f07  ref/folha-memoria-cap7.jpg
```

`src/main.js` do capítulo encaminha também `?sheet=11|12` para `sheet7.js`.

- **Aurin** (desde o Cap. 7; aprovada pelo usuário no storyboard; usar as funções de `aurin.js`):
  - **Corpo e roupa:** mulher adulta, humana, pele morena-oliva (`skinD/skinS/skin`); cabelo castanho-bronze (`dbrown/bronze`) preso num **rabo alto** com prendedor de aço; **capa longa cor de pedra clara** (`stoneD/stone/stoneL`) até os tornozelos, com a barra ondulando; peitoral de couro (`umber/dbrown/brown`) sobre **túnica areia** (`brown/tan/sand`); calça escura; botas escuras; **bracelete de aço** no braço da espada. Altura no rig: h 1,02.
  - **Marcas de silhueta:** o rabo alto e a capa longa.
  - **A espada:** a mesma de Ignira (lâmina prata, guarda de bronze, cabo de couro, pomo de bronze). Antes do sacrifício, o **engaste no centro da guarda é vazio** (tinta). Depois, a brasa de ouro fica ali.
  - **Na memória**, ela aparece pela tabela `LUT_MEM` (azul-acinzentados). As cores verdadeiras só aparecem dentro da luz dela (cena 9).
  - **Retrato:** moldura de pedra (`SKIN.stone`), na paleta da memória (`map: MEM`).
  - Nunca usar os índices do ouro na roupa, no cabelo ou na estátua. Sem auréola, sem flutuar, sem raios do céu.
- **A memória de mil anos** (Cap. 7):
  - desenhada **nativamente em 90×160** e dobrada por índice (`half`): o que é de mil anos atrás tem pixels de 2×, e a estátua também;
  - a tabela `MEM` leva cada índice, por luminância com gama 0,8, à rampa `ink/night/dnavy/slate/steel/silver/pale/white`. O vermelho do Avesso (22–27) e o ouro (38–41) ficam;
  - o Avesso antes da Chama é visto **de cabeça para baixo, descendo do céu**: base reta de vidro negro no alto, montanhas espelhadas penduradas com pontas `rose`, árvores mortas penduradas e estilhaços caindo.
- **A estátua de Aurin:** a vigília de frente (mãos no pomo, espada de pedra de ponta para baixo) remapeada para a rampa de pedra por luminância, com rosto liso, erosão, rachaduras e musgo na base, ampliada 2×. O pedestal tem **AURIN** em relevo.
- **A porta dos guardiões:** pedra em painéis com verga, o **sinal dos guardiões** (`sunRing` de pedra com a chama em relevo) e uma fileira de 12 glifos próprios (3×3 blocos de 2 px).
- **O friso do templo:** quatro painéis em relevo de pedra (pessoas e montanhas; céu vermelho com pigmento e montanhas invertidas; **painel arrancado**; braseiro com a Chama em relevo de pedra sob o sinal dos guardiões). Sem ouro.
- **A luz de Ignira como lanterna:** escuridão por degraus `DARK` conforme a distância (ouro isento) e anéis `LIGHT`. O ouro fica só na lâmina.
- **O templo da colina e a cripta** (composição do Cap. 7 em `episodios/eldoria-capitulo-07/src/world.js`, não infraestrutura):
  - identidade do Cap. 1: blocos de pedra, teto partido com fachos de luz, colunas quebradas, piso de lajes em xadrez com musgo e altar;
  - a cripta: abóbada de anéis de pedra escura, parede com nichos vazios, piso em perspectiva e o feixe de luz da escada.

Acrescentados no Capítulo 8 (`eldoria-capitulo-08`, 2026-11-11; os dezessete arquivos de `serie/` acima continuam idênticos):

```
8d97f4f53d26cbd79b9d9d49646255037fe3002657ae331746505e1a4e321ca1  serie/registros.js
2ca2e5724fdf4218f3ba4926f9f376410905817a431e82c53451be731369fa2b  serie/sheet8.js
d95b71b95a7cb4e0fc2a47d611790956af8b0669d496648d5246e89fef811243  ref/folha-registros-cap8.jpg
```

`src/main.js` do capítulo encaminha também `?sheet=13` para `sheet8.js`.

- **Os registros dos guardiões** (desde o Cap. 8; funções em `registros.js`, composição em `episodios/eldoria-capitulo-08/src/world.js`):
  - pergaminho `sand/tan` com borda `brown/dbrown`, fibras e manchas por ruído suave (nunca blocos quadrados);
  - tinta `umber/dbrown`; o vermelho é pigmento (`dred/red`), sem brilho; nada em ouro, nem a Chama desenhada no papel;
  - **sinal dos guardiões** em tinta: o mesmo anel de 8 raios do `sunRing()`; **o sinal com o centro vazio é o da família de Thessa** (idêntico ao sol do escudo dela, que fica em mostarda);
  - desenhos de cenas no papel são feitos na paleta normal e passados por `INK` (pedaço a pedaço).
- **Figuras encapuzadas** (fragmentos daquela noite): silhuetas em tinta, capuz pontudo com abertura escura, **sem rosto, sem nome, sem número definido**.
- **Pedra-marco** da trilha do norte: laje em pé de pedra (`stone*`), gasta, com o sinal dos guardiões em relevo (nunca ouro).
- **Janela de GRUPO** do Cap. 8: quatro linhas com HP (sem MP); uma linha apaga por degraus (`white → pale → silver → steel`, barras escurecidas por `DARK`) e pode mudar de posição; desde o fim do Cap. 8 a ordem é **THESSA · KAEL · NARA · IROS** (Thessa guia).
- **A cripta** (composição do Cap. 8): mesma identidade do Cap. 7 (abóbada escura, parede com nichos, piso em perspectiva, feixe da escada, estátua de Aurin); um nicho agora está **aberto** (o fundo desceu) com o estojo de rolos; Ignira cravada no chão é a luz da cripta.
- **A colina à noite e as montanhas do norte** (composição do Cap. 8): três camadas de picos com neve pálida (`white/pale` sobre `slate/steel`), vale escuro com a trilha de marcos subindo.


Acrescentados no Capítulo 9 (`eldoria-capitulo-09`, 2026-11-11; os dezenove arquivos de `serie/` acima continuam idênticos):

```
b31dacfd6070f0e41e3da3075acadc1ecd15d9f0b2873f379ac894c9227efeef  serie/santuario.js
a65c8c305ae5360c829fd4b289f8ea781b4c7c698b558bbda233a426a81abfcf  serie/sheet9.js
86f77a982d21ac2e26e3fac2daf79f1cebb529209bb1f39c00a36c24c888cb80  ref/folha-santuario-cap9.jpg
```

`src/main.js` do capítulo encaminha também `?sheet=14` para `sheet9.js`.

- **O Santuário de Aurin no presente** (Cap. 9; funções em `santuario.js`, composição em `episodios/eldoria-capitulo-09/src/world.js`):
  - **fachada** escavada na rocha branca do pico (`white/stoneL/stone`): frontão, entablamento, quatro colunas, porta em arco escura, a **janela redonda de oito raios** acima da porta, escadaria longa até um patamar de neve; neve nas cornijas e pingentes;
  - **colunata** interna: parede de blocos escura, frestas altas de luz fria (xadrez por índice), colunas de pedra clara com geada e o **sinal dos guardiões gravado em cinza** (nunca em cor quente: lido como tocha);
  - **salão do braseiro** (identidade do Cap. 1): janela de oito raios, colunas, três degraus de pedra clara, **braseiro de pedra branca em cálice com geada e cinza fria**, piso de lajes; visto de cima, o braseiro fica no centro de um **grande sinal dos guardiões gravado no piso**, com oito colunas em volta;
  - o braseiro **continua apagado**; nenhuma fumaça; o ouro só aparece na luz de Ignira.
- **A janela entre os mundos** (Cap. 9): mostra o crepúsculo de Eldoria (estrelas) ou o céu do Avesso (sangue, sem estrelas). No Avesso, o salão inteiro passa a `ECLIPSE_STEPS[1..3]` por degraus de 0,05 s (nunca alfa) e um facho vermelho desce até o piso, onde as fendas abrem. **Dividida** (fim do Cap. 9): metade de cada céu, com uma costura `rose/pale` a 10 fps, e o salão apresentado com duas tabelas por pixel (`LUT.full` à esquerda, `ECLIPSE_STEPS[3]` à direita); a interface fica sempre na tabela normal.
- **O Arauto na janela** (Cap. 9, decisão do usuário): o mesmo `arauto()` do Cap. 6 (manto por região de nuvem, máscara de vidro negro, coroa de nove espinhos), pequeno (s ≈ 15), recortado na metade vermelha da janela, **atrás dos raios**; revelação por degraus e saída pela coroa (`crownOnly`).
- **Batalha do Cap. 9** (lado): parede de pedra clara, colunas com o sinal, a janela no alto à esquerda, piso de lajes; inimigos à esquerda, grupo à direita (THESSA · KAEL · NARA · IROS), janela de GRUPO à direita (y 46) e mensagens logo abaixo (y 98). **Cipós de seiva cobrindo as fendas** (arcos de `vine()` com folhagem); **raio de Ignira no escudo** e **leque dourado** refletido para a esquerda.
- **Menu da escolha** (Cap. 9): REACENDER · LIBERTAR lado a lado, centrado; a mão-cursor balança, vai de um item ao outro e **para no vão entre as palavras** (sem balançar).
- **Ignira na caixa de diálogo** quando fala (Cap. 9): retrato de brasa (`emberPortrait`) em moldura `SKIN.gold`.


Acrescentados no Capítulo 10 (`eldoria-capitulo-10`, 2026-11-11, final da primeira temporada; os vinte e um arquivos de `serie/` acima continuam idênticos):

```
8b974db0d8296b5b7665cd9861f3627093f94acc588c090b1a6ba53b7e9e7c4e  serie/desfecho.js
84e1f8f1909a449e1ec848f6c18007705500054394cbabb657aa6518c0242c9c  serie/sheet10.js
7651971c93ca4c054b95b62f072375a9c337fb635a6341d700ed8991c47d1fe0  ref/folha-desfecho-cap10.jpg
```

`src/main.js` do capítulo encaminha também `?sheet=15` para `sheet10.js`.

| Arquivo | Conteúdo |
|---|---|
| `serie/desfecho.js` (Cap. 10) | `clearEmber()` (apaga a brasa de uma figura já desenhada: o engaste vira tinta), `kaelHold()` (Kael de lado com Ignira com ou sem a brasa: sem ela, `oldSword` com engaste vazio), `bladeBig()` (Ignira grande em qualquer ângulo; `ember`, `slide` = a brasa deslizando pela lâmina, `sun` = a luz do amanhecer na lâmina), `goldRing()` (o sinal dos guardiões aceso em ouro, de cima ou em perspectiva: o anel se fecha nos dois sentidos a partir de `entry` e os raios crescem; `thin` = a linha fina que fica), `goldTrickle()`, `goldFlood()` (a inundação dourada por dither que sobe e se recolhe), `materialize()` (a figura aparece da luz dourada por Bayer), `risingSparks()`, `arautoHand()` (o braço de manto e a mão de vidro negro do Arauto, espelhando um gesto), `arautoCrack()` (rachaduras da máscara e estilhaços), `itemWin()` (janela de ITENS), `thumbWin()` (miniatura que abre por mosaico), `bigPortraitWin()` (retrato de 64 px numa janela), `dawnSky()` (o céu do amanhecer com o sol, sem os índices do ouro), `EXPR10` (alívio, paz, recusa, culpa) |
| `serie/sheet10.js` (Cap. 10) | Folha `?sheet=15`: Aurin presente na paleta cheia (de frente, de lado com a mão erguida, de costas com a mão erguida, retrato), o Arauto com a mão espelhada e rachando, Ignira com e sem a brasa (pequena e grande, deslizando, ao sol), Kael com Ignira apagada e acesa, o anel em quatro estados, ITENS, retrato grande, amanhecer, expressões novas |
| `ref/folha-desfecho-cap10.jpg` | Renderização da folha 15 (Cap. 10) |

- **Ignira depois do Cap. 10:** engaste **vazio, em tinta** (como `oldSword` antes do sacrifício de Aurin), lâmina prata, **sem gume dourado e sem a brasa**; na bainha, a brasa do ombro vira tinta (`clearEmber`). Nenhum ouro em Ignira daqui em diante.
- **A nova fronteira:** o grande sinal dos guardiões no piso do salão do braseiro (anel + oito raios em volta do braseiro) aceso como uma **linha fina de ouro** (`goldRing(..., { thin: true })`); o braseiro continua sem chama; a geada recuou do salão. O desenho aceso é o mesmo sol de **centro vazio** do escudo de Thessa.
- **A janela do Santuário:** mostra só o céu de Eldoria (a costura e a metade do Avesso acabaram).
- **Aurin presente** (Cap. 10): o mesmo `aurinSide`/`aurinFront` do Cap. 7, na **paleta cheia**, **sem espada** (a espada dela é Ignira); retrato na paleta cheia em moldura de pedra; aparece por `materialize` a partir da coluna dourada e se desfaz em `risingSparks`. Sem auréola, sem flutuar.
- **O Arauto Rubro** (fim): era o reflexo de Aurin; repetiu o gesto dela com 0,35 s de atraso (`arautoHand`), rachou e se partiu (`arautoCrack`), a coroa por último. Não existe mais.
- **Janela de inimigo:** `bossWin` com o nome **REFLEXO DE AURIN** (Cap. 10).
- **O patamar ao amanhecer** (composição do Cap. 10): céu do amanhecer, picos com neve, borda de rocha branca com neve; os quatro de costas de corpo inteiro (`heroFront`/`irosFront`/`thessaFront` de costas).
