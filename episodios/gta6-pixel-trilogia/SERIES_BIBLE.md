# SERIES BIBLE — "E se GTA 6 tivesse sido lançado em 1995?"

Minissérie de 3 episódios do canal E SE...?, estilo oficial **pixel-rpg** (16-bit Pixel RPG) em todas as partes. Criada em 2026-11-08. Esta pasta (`episodios/gta6-pixel-trilogia/`) guarda a documentação comum; cada parte é um episódio completo em `parte-N/` com `episode.json` próprio, produzido pelo fluxo de `PRODUCAO.md`.

| Parte | Título | Pasta | Estado |
|---|---|---|---|
| 1 | O Cartucho Impossível | `parte-1/` | **Produzida** (ver `parte-1/VALIDATION.md`) |
| 2 | A Cidade dos Segredos | `parte-2/` | **Produzida** (ver `parte-2/VALIDATION.md`) |
| 3 | A Última Missão | `parte-3/` | **Produzida** (ver `parte-3/VALIDATION.md`); fim da trilogia |

### Episódios avulsos do universo

| Episódio | Pasta | Estado |
|---|---|---|
| Missão 01 — O Último Carregamento (E se GTA 6 tivesse uma missão secreta em 16 bits?) | `../gta6-pixel-missao-01/` | **Produzido** (ver `../gta6-pixel-missao-01/VALIDATION.md`); acontece na noite da Parte 1 |
| Missão 02 — A Ligação do Amanhã | `../gta6-pixel-missao-02/` | MP4 de 64 s gerado; resultados e limites de revisão em `../gta6-pixel-missao-02/VALIDATION.md`; continuação imediata da Missão 01 |
| Missão 03 — O Trem Fantasma | `../gta6-pixel-missao-03/` | MP4 de64s gerado; resultados/limites em `../gta6-pixel-missao-03/VALIDATION.md`; infiltração no Trem07 e gancho para Missão04 |

## Conceito

Em 1995, um garoto encontra um cartucho sem rótulo de um jogo de mundo aberto impossivelmente avançado para um console de 16 bits. Dentro dele há **Porto Coral**, uma cidade tropical fictícia que continua viva: tem dia e noite, trânsito, rádio, gente com rotina e um relógio que acompanha o do quarto do jogador. Aos poucos o jogador percebe que a cidade o conhece.

A trilogia é uma **homenagem ao hype** de um jogo de mundo aberto muito esperado, não uma réplica dele. O título cita o jogo real como pergunta cultural; tudo o que aparece na tela (cidade, personagens, veículos, interface, trilha, tipografia, missões) é **original**.

## Regras de propriedade intelectual (valem para as três partes)

- Nenhum mapa, personagem, logotipo, tipografia, HUD, box art, trilha, diálogo ou missão de GTA 6 (ou de qualquer GTA, ou de qualquer jogo existente) aparece ou é imitado.
- O nome do jogo real só aparece no título e na primeira fala da Parte 1, como referência cultural nominativa. Nenhum logotipo, estilo de letra ou arte associado a ele.
- Console do garoto: aparelho genérico cinza desenhado em código, sem marca. Nenhum nome de console, fabricante ou jogo real na tela.
- Interface (janelas azuis, cursor de mão, ♥, relógio, janelas de missão e de arquivos) segue a gramática do STYLE pixel-rpg, desenhada do zero.
- Não usar estrelas de "procurado", silhuetas ou mecânicas icônicas de GTA; o medidor de risco da Parte 2 é um conceito próprio (ATENÇÃO, pontos coral).

## Sinopse das três partes

**Parte 1 — O Cartucho Impossível.** Beto acha o cartucho com a etiqueta "NÃO JOGUE À NOITE", assopra, liga o console às 21:47 e entra em Porto Coral. Explora a orla, dirige, aceita uma missão da Dona Cida (entregar um pacote no Farol) e nota detalhes estranhos: o relógio do jogo marca a mesma hora do quarto; o pescador Seu Tonico parece olhar para fora da tela. No Farol da Ponta, o ponto de salvar mostra um arquivo que já existe: **ARQUIVO 01 — BETO — 100% — salvo amanhã**. Gancho: Porto Coral guarda um segredo maior.

**Parte 2 — A Cidade dos Segredos.** Beto investiga bairro por bairro, cumprindo missões que na verdade são pistas. A cidade passa a reagir a ele (medidor ATENÇÃO). Ele descobre quem fez o jogo (Marina Vaz, do Estúdio Maré Alta), que a Rádio Coral transmite notícias que ainda não aconteceram e que a cidade cresce a cada jogador. Termina com a voz de Marina na rádio pedindo que ele termine o jogo antes do amanhecer. Detalhes: `PLANO-PARTE-2.md`.

**Parte 3 — A Última Missão.** No Farol e na Ilha Silêncio, Beto encontra o que o ARQUIVO 01 realmente é e faz a escolha final: sobrescrever o futuro ou escrever um arquivo novo. Resolução agridoce com o nascer do sol e créditos sobre o mapa. Detalhes: `PLANO-PARTE-3.md`.

## Tom narrativo

- Curiosidade e hipótese, no espírito do canal: "e se...", "parece", "poderia". Nunca afirmar como fato real algo que é ficção; a palavra **inventada/fictícia** aparece cedo na Parte 1 para marcar a premissa.
- Nostalgia afetuosa dos anos 90 brasileiros (assoprar o cartucho, locadora, fliperama) sem deboche.
- Suspense por acúmulo de detalhes pequenos e estranhos, nunca por susto. O impossível é sempre sinalizado em **ciano**.
- Narrador: voz masculina pt-BR (pt-BR-AntonioNeural, rate +0%, pitch −2Hz), igual em todas as partes.

## Formato fixo de cada parte

8 cenas narrativas, ~64 s (60–70 s) incluindo a vinheta oficial nos últimos 3 s da cena 8; 1080×1920, 30 fps; pergunta final antes da vinheta; convite oficial "Inscreva-se no E SE...? e descubra mais cenários incríveis!" como última fala; −16 LUFS, pico ≤ −1 dBTP; legenda = caixa de diálogo do jogo (também exportada em `.srt`).

## Regras de continuidade

Ver `CONTINUIDADE.md` (o que nunca muda), `PERSONAGENS.md`, `CIDADE.md`, `ESTILO-VISUAL.md` e `RECURSOS-REUTILIZAVEIS.md`. Regra-mãe: **ao produzir a Parte N, ler primeiro `parte-(N-1)/VALIDATION.md`, `TREATMENT.md` e esta pasta; nada do que já foi mostrado pode ser contradito.** Cada parte ainda precisa do próprio tratamento (três estruturas, escolha) e de composições, câmeras e animações próprias: o que se reaproveita é infraestrutura, sprites, paleta, motivo musical e regras, não planos nem cenas inteiras.

## Missão 02 — A Ligação do Amanhã (avulso anterior à resolução)

Após a fotografia da Missão 01, Beto recebe outra ligação no Cine Aurora às **23:03**. A mesma voz anônima avisa: **caminhão vermelho, ponte, três minutos**. No Brisa ele rompe um bloqueio dos Corvos, despista carros na marginal industrial e intercepta o caminhão **Sinaleiro** na **Ponte do Estaleiro**, às **23:06**, antes do trecho avariado. Ao abrir a carga encontra racks, cabos e um terminal cujo nome acende em ciano: **PROJETO ORÁCULO**. O monitor apresenta uma **PREVISÃO** de explosão de um trem de carga. Não é um acidente já ocorrido.

Gancho para **Missão 03**: Beto tentará impedir o evento previsto; identidade da voz, autoria, propósito e mecanismo do Projeto Oráculo permanecem desconhecidos. Não atribuir o projeto a Marina nem definir sua relação com o Arquivo 00 sem futura decisão editorial. Esta linha de missões é anterior à resolução da Parte 3; não cria uma Parte 4 nem traz de volta o ciano depois de 05:52. Foto/maleta preservadas, recompensa anterior ainda aguardando e ¢0120 mantidos. Nenhum novo personagem identificado nesta missão. Recursos e fontes em `../gta6-pixel-missao-02/RECURSOS.md`.

## Missão 03 — O Trem Fantasma

Após a passagem canônica pelo Farol, **23:37–23:39**, Beto decodifica o dispositivo da Missão02: **TREM07 — DESTRUIÇÃO PREVISTA00:00**, faltam23minutos no início. Ele usa a **Gaivota** existente para alcançar o trem no corredor industrial, salta para o vagão e deixa a moto no acesso. Dentro encontra caixas, racks, terminais e **milhares de perfis** do **PROJETO ORÁCULO**. O registro **HUMBERTO ARAGÃO** lista MALETA01, PONTE02 e FAROL: seus movimentos estão sendo monitorados.

**PREVISÃO003 — ALVO SERÁ ELIMINADO / MISSÃO04 / AMANHÃ00:04** anuncia sua morte prevista na próxima missão. Uma câmera acompanha Beto e envia imagens a uma **figura observadora sem identidade**, em sala desconhecida. Não confundir essa figura com Marina ou com a voz do telefone. Trem ainda não explodiu e Beto não morreu; o prazo00:00 não é alcançado neste episódio.

Próximo episódio: **Missão04 — Traição na Cidade**. Preservar HUD/¢0120 e todas as decisões anteriores. A Missão03 não mostra saída do trem; a continuidade futura precisa conciliar saída/retorno ao eixo do Farol **antes de23:40**, mapa de abertura da Parte2, Fliperama23:58 e ameaça00:04, sem alterar os vídeos existentes. Não é continuação após o final resolvido da trilogia. Inventário/fontes em `../gta6-pixel-missao-03/RECURSOS.md` e `sources/`; revisões reais e limites em VALIDATION.md.


## Missão 04 — Traição na Cidade

Continua a Missão 03 às **23:40** (Farol) e termina às **23:56**, antes do Fliperama da Parte 2 (23:58). Beto relê a **PREVISÃO 003** e procura **Zeca**, o taxista que sempre o leva pela cidade. No estacionamento subterrâneo do Centro Velho os portões se fecham e os **Corvos** armados o cercam: Zeca é agente do **Projeto Oráculo** ("Você nunca esteve no controle"; o Oráculo manipulou cada missão). Beto escapa a pé e de carro, rouba um dispositivo e, numa perseguição de cima, derruba dois perseguidores. O terminal mostra o **centro de controle sob a Torre Meridiana**; a mensagem de Zeca ("Você não pode vencer. O sistema já viu o final.") fecha com a pergunta "E se até a sua traição já estivesse prevista?". Gancho: **Missão 05 — O Código do Destino**. Guia independente: `MISSAO-05-GUIA.md`.

## Missão 05 — O Código do Destino (final da temporada 1)

Beto desce ao Centro Oráculo sob a Torre Meridiana, descobre que o amigo que o traiu (Zeca) era o supervisor que o observava desde a Missão 03, que o Oráculo nunca viu o futuro (induzia escolhas com dados, câmeras e agentes), que a fotografia da Missão 01 era uma simulação e, diante do botão, desmente a "previsão final". Tom: tensão em revelações curtas, sem explicar demais. Regras: sem novos vilões ou mistérios; Parte 2 (rádio, cidade) e Parte 3 (Marina, Arquivo 00) seguem válidas; o final é "o futuro nunca esteve escrito". Detalhes em `CONTINUIDADE.md` e `RESUMO-TEMPORADA-01.md`.
