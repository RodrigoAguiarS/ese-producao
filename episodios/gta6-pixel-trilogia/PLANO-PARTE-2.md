# PLANO — Parte 2: A Cidade dos Segredos

**ESTADO: produzida** em `parte-2/` (tratamento próprio em `parte-2/TREATMENT.md`; fatos canônicos em `CONTINUIDADE.md`). Este plano ficou como registro da intenção.

Título do vídeo (proposta): **E se GTA 6 tivesse sido lançado em 1995? — Parte 2: A Cidade dos Segredos.** Slug da pasta: `parte-2` (copiar a estrutura de `parte-1`; ver `RECURSOS-REUTILIZAVEIS.md`, "Como iniciar a Parte 2").

## Gancho herdado da Parte 1

Beto viu **ARQUIVO 01 — BETO — 100% — SALVO: AMANHÃ** no Farol, não pôde sobrescrevê-lo e saiu do Farol com a pergunta: *quem criou Porto Coral e o que a cidade sabe dele?* A Parte 2 abre **no mapa vertical**, na mesma noite (relógio ~23:40), com o **ARQUIVO 01 ainda aberto** como memória e o casaco coral no vento.

## Objetivo dramático

Descobrir **quem fez a cidade e por quê**, antes que a cidade o "alcance". Beto passa de curioso a investigador: cada bairro guarda uma pista (SEGREDOS 0/5).

## Conflito

- **Externo:** a cidade reage ao olhar dele. Quanto mais ele investiga, mais o medidor **ATENÇÃO** (3 pontos vermelhos) sobe; NPCs param de repetir a rotina e passam a **seguir** Beto; o trânsito se fecha na rua.
- **Interno:** vontade de continuar contra o aviso "NÃO JOGUE À NOITE"; o relógio real do quarto avança, a hora do arquivo ("amanhã") se aproxima.
- **Relógio:** a noite de 21:47 até o amanhecer. (Mostrar o relógio do quarto como contraponto num insert.)

## Estrutura sugerida (8 cenas; escolher a final no tratamento próprio, com três estruturas)

1. Mapa vertical, 23:40: Beto escolhe o rumo no mapa (janela de missão). Cena de reabertura — reutilizar a *função* do mapa da Parte 1, mas com composição e câmera novas.
2. **Centro Velho / Fliperama Cometa:** uma das máquinas é Porto Coral dentro de Porto Coral (jogo dentro do jogo, mosaico → miniatura). Segredo 1.
3. **Rádio Coral FM / Morro da Antena:** o locutor lê notícias que ainda não aconteceram (datas em ciano). Segredo 2. Narração honesta: é **ficção**, a rádio "parece" prever.
4. **Perseguição lenta no trânsito** (rolagem lateral com parallax): figurantes viram obstáculos; ATENÇÃO sobe.
5. **Porto / Estúdio Maré Alta:** galpão abandonado; placa, fitas e um crachá amarelo com o nome **MARINA VAZ**. Segredos 3 e 4.
6. **Quarto de Beto (insert longo):** chuva real começa junto da chuva do jogo; relógio de parede em ciano.
7. **Jacarandá / casa de Marina:** o "retrato" 32×32 de Marina (primeira vez); fita que diz "a cidade foi feita para esperar alguém".
8. **Gancho:** a Rádio Coral fala **com a voz de Marina**: "Beto, termine o jogo antes do amanhecer." Pergunta final sugerida: "E você, ouviria a voz que vem do jogo?" + vinheta.

## Elementos novos permitidos (e só estes)

HUD: contador **SEGREDOS n/5**; medidor **ATENÇÃO** (3 pontos *vermelho 26*, não coral). Novos cenários: Fliperama, Morro da Antena, galpão do Porto, casa de Marina. Retratos 32×32: Beto, Marina, Dona Cida, Seu Tonico. NPCs com fala em texto (caixa com retrato). Moto "Gaivota".

## Reaproveitar sem reinventar

Engine e paleta (`src/shared/px.js`, `font.js`, `ui.js`), rig de pessoa, mapa vertical, casaco, conversível, quiosque, Farol, motivo musical (`score.json`), eventos de som, `outro.json` (mudar só a pergunta).

## Fim da Parte 2 deve deixar

Marina viva na rádio, o ARQUIVO 01 ainda intacto, a Ilha Silêncio avistada ao largo (ciano) como destino da Parte 3. **Música:** terminar de novo suspensa, mais tensa (mesma dominante).
