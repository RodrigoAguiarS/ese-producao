# PERSONAGENS

Todos originais. Sprites de corpo inteiro ~28 px de altura no framebuffer 180×320 (ver `ESTILO-VISUAL.md`); retratos 32×32 (Partes 2 e 3, quando houver diálogo com rosto). Cada sprite tem contorno global de 1 px na cor de tinta (índice 25) e luz vinda do alto-esquerdo.

## Beto (protagonista)

- **Quem:** Humberto "Beto" Aragão, 15 anos, brasileiro, 1995. Curioso, teimoso, fala pouco. É ao mesmo tempo o garoto no quarto e o avatar dentro do jogo: **o avatar já veste as roupas dele**, primeiro sinal do impossível.
- **Visual:** cabelo preto em **3 espetos grandes** (ink 25); pele clara/média (30 / sombra 31); camiseta branca (19) com faixa azul-céu (17); bermuda azul (16); tênis branco/areia (19/2); **casaco coral (29) com cauda** que balança 1 px por passo — é a *marca de silhueta* e a cor protegida.
- **Papel:** jogador/herói. Parte 1: descobre. Parte 2: investiga. Parte 3: decide.
- **Regras:** nunca fala em texto na Parte 1 (só ações e emotes: `!`, `?`, `...`). Quando falar (Partes 2–3), caixa com retrato 32×32 de Beto. Casaco coral sempre presente, em qualquer paleta de época/noite.

## Dona Cida

- **Quem:** dona do quiosque "Água de Coco da Cida" na Praia do Sol. Calorosa, sabe da vida de todos. Entrega a primeira missão ("Entregar o pacote no Farol").
- **Visual:** coque grisalho (21) com lenço amarelo (11), avental amarelo (10/11) sobre vestido verde (13), pele marrom (4/5), sandália. Silhueta: coque + avental largo.
- **Papel:** Parte 1: missão. Parte 2: sabe quem construiu a cidade ("ela veio com a tinta, filho"). Parte 3: despede-se de Beto.

## Seu Tonico

- **Quem:** pescador no píer. Fala em frases curtas. É o NPC que **olha para fora da tela** (quebra a quarta parede) — o segundo sinal do impossível.
- **Visual:** chapéu de palha (2/3), barba cinza (21/20), camisa azul desbotada (22/17), calça enrolada, vara de pescar com linha clara. Silhueta: chapéu largo + vara diagonal.
- **Papel:** Parte 1: olhar. Parte 2: repete falas que Beto ainda não ouviu. Parte 3: guarda a chave da Ilha Silêncio.

## Marina Vaz (a criadora) — mostrada só de relance na Parte 1 (nenhuma aparição)

- **Quem:** programadora e artista solo do Estúdio Maré Alta, fez Porto Coral em 1994–95. Na Parte 1 existe apenas como o nome oculto no cartucho (dado para Parte 2). Voz: aparece como **voz de rádio** no fim da Parte 2.
- **Visual (fixo):** cabelo preto curto (bob, 25), óculos redondos (20), jaqueta azul-petróleo (15/17), crachá amarelo. Retrato 32×32 será feito na Parte 2.
- **Papel:** Parte 2: pistas e voz. Parte 3: revela o que é o ARQUIVO 01.

## Zeca (taxista) e figurantes

- **Zeca:** motorista do táxi amarelo (11) da Praia do Sol; boné vermelho (8). Cameo na Parte 1 (carro no trânsito). Papel menor em Parte 2 (leva Beto de bairro em bairro).
- **Figurantes:** 20 px de altura, mesma rig, paletas trocadas (camisa/cabelo), sem nome. Andam em rotas fixas e **sempre repetem a mesma rotina** (pista de que a cidade é um sistema).

## Voz do Rádio (DJ Maré)

- Voz do locutor da **Rádio Coral FM** (só áudio, texto na tela em janela de música). Na Parte 2 passa a ler notícias de datas que ainda não existem.

## Veículos (originais)

| Veículo | Cor principal | Onde |
|---|---|---|
| Conversível "Brisa" do jogador | azul-céu 17 + branco | dirigido por Beto (Parte 1, cena 4) |
| Táxi "Besouro" | amarelo 11 | tráfego |
| Van "Pastel" | areia 2 + verde 13 | tráfego |
| Moto "Gaivota" | vermelho 8 | tráfego (Parte 2) |
| Barco de pesca "Maria Luz" | branco + azul 16 | porto (Partes 2–3) |

Nenhum veículo usa coral (29) nem ciano (18): essas cores são reservadas.

## Atualização da Parte 2

- **Retratos 32×32 feitos** (`parte-2/src/shared/extra.js`): Beto, Marina Vaz, Dona Cida e Seu Tonico, com piscada e boca falando (Tonico com olhos ciano quando "repete o que ainda não ouviu"). Beto fala em texto pela primeira vez ("A casa dela?").
- **Marina Vaz** apareceu em retrato (foto na casa) e em **voz de rádio** (TTS `pt-BR-FranciscaNeural`, filtrada). Visual fixo: cabelo preto curto, óculos redondos, jaqueta azul-petróleo, crachá amarelo.
- **Figurantes** com paletas trocadas (`fig1..fig4`), nenhum com coral ou ciano; seguem Beto na cena 4. **Moto "Gaivota"** (vermelha 8) criada; o barco "Maria Luz" continua só cadastrado (Parte 3).

## Atualização da Parte 3

- **Seu Tonico** entrega a chave da Ilha Silêncio e leva Beto no barco **Maria Luz** (sprite lateral em `parte-3/src/scenes/dock.js`); olhos ciano no cais.
- **Marina Vaz** explica o ARQUIVO 01 por retrato (janela de voz) e voz de rádio; não aparece em corpo inteiro. **Dona Cida** e os figurantes voltam para casa nos créditos (figuras de cima). **Beto** escolhe ARQUIVO NOVO e fecha a série assoprando o cartucho; o casaco coral é visível até o último quadro.

## Atualização da Missão 01

- **Voz do telefone (desconhecida):** só voz (TTS `pt-BR-ThalitaMultilingualNeural`, filtro de telefone) e retrato 32×32 de silhueta com "?" (`extra.js`, `portrait('voz')`). Não é Marina (Marina só se revela na Parte 2).
- **Os Corvos (capangas):** `corvo1..3` (`PEOPLE` em `extra.js`): terno escuro, boné, gravata vermelha (índice 8/26, nunca coral). Dirigem o sedã **Corvo**.
- **Veículos novos:** sedã **Corsário** (verde-garrafa, carro escondido, coberto por lona), sedã **Corvo** (preto com faixa vermelha). Versões vistas de cima (`carTop`) de Brisa, Corvo, táxi, van, pastel e Corsário. Beto, Dona Cida e Seu Tonico não mudam.
- **Objetos:** maleta preta (`maleta()`), fotografia com moldura ciano.

## Atualização da Missão 02 — A Ligação do Amanhã

- **Beto:** mesma rig e roupas, casaco coral e Brisa; recebe ligação, dirige, desvia, freia, desembarca, abre carga e toca terminal. Foto/maleta anteriores guardadas; ¢0120 preservados.
- **Voz desconhecida:** mesma personagem vocal da Missão 01, sem nome ou rosto novo, silhueta ?. Sabe antecipadamente do caminhão e do prazo; não é identificada como Marina. Não atribuir identidade, origem temporal ou intenções sem nova revelação.
- **Corvos:** mesmos sprites/veículos usados no bloqueio e perseguição; nenhuma nova liderança ou morte é estabelecida. **Nenhum novo personagem nomeado** aparece na Missão 02. Motorista do caminhão não é identificado.
- **Veículo novo: caminhão Sinaleiro**, vermelho (8/7/26, nunca coral), três eixos, cabine à direita na vista lateral, carga tecnológica e porta móvel. Sprites novos `truck(f,open)` (86×49) e `truckTop(f)` (25×49) em `../gta6-pixel-missao-02/src/mission.js`.
- **Trem de carga da previsão:** locomotiva vermelha e vagões ferrugem originais, sem operador identificado. Só aparece num monitor de previsão; sua destruição real não é estabelecida. Desenho/animação em `trainForecast` no mesmo módulo.
- **Dispositivo Oráculo:** terminal de mão/console ligado por cabos a racks, luz e nome em ciano. Autoria e relação com Marina/Arquivo 00 não foram reveladas.
