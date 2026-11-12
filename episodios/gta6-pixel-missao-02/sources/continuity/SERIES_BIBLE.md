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
