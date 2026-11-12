# Revisão visual — Capítulo 1 (provas atuais)

Inspecionei, nesta sessão, as imagens geradas por `tools/proof.py` a partir do código e da timeline atuais: `contact-sheet.jpg` (2 quadros por cena), `style-proof.jpg` (3,0 s · 57,2 s · 83,6 s), `comparacao.jpg`, as tiras `strips/*.jpg` (vi em detalhe `frente-dourada`, `proteger-golpes`, `silencio-agarre`, `chama-apaga-fumaca`; as demais por miniatura) e a folha de modelo da série (`stills/ref/sheet1_0.jpg`, `sheet2_0.jpg`). Antes disso, duas rodadas de quadros de teste (`stills/t1`, `stills/t2`) levaram às correções listadas no fim.

## Contra o STYLE pixel-rpg

- Framebuffer indexado 180×320 ×6, vizinho mais próximo; texto no framebuffer; gradientes em Bayer, sem alfa. Confirmado nos quadros ampliados.
- Paleta por tabela: o eclipse troca a tabela inteira em 4 degraus (25 / 26,5 / 28 / 29,5 s); o ouro da Chama (índices 38–41) não muda em nenhuma tabela. Visto em 28,9 s (lua vermelha) e no match cut `strips/match-cut-ouro.jpg` (Chama em x 90 aos 3,0 s; brasa de Ignira em x 90 aos 77,4 s).
- Caixa de diálogo como legenda: borda em camadas, fundo pontilhado, digitação, ▼; retrato 32×32 na fala de Kael; caixa em ouro com ícone de brasa para Ignira. A janela do sistema fica azul enquanto o mundo sangra (máscara de UI na tabela normal) — decisão de direção: o "sistema do jogo" não muda de cor.
- Encounter swirl (40,6–41,7 s), mosaico na porta (72,15–72,65 s) e no fim (93,0–93,6 s), tremor 3–2–1 px nos golpes (`proteger-golpes`), menu com mão-cursor que para na hesitação (56,6–57,8 s).
- Personagens acima da caixa de diálogo em todas as cenas da folha de contato; nada essencial na coluna de ícones.

## Movimento e continuidade

- `chama-apaga-fumaca`: a chama falha três vezes e apaga em 5,95 s; fumaça sobe presa à boca do braseiro e se dissipa; degraus de paleta depois; título dissolve por Bayer. Sem quadro vazio.
- `frente-dourada` (81,2–85 s): o anel de ouro avança continuamente a partir das ruínas; dentro dele a paleta normal volta; a câmera desce em pixels inteiros até a ponte. Rasgados se desfazem quando a frente passa. É o plano-assinatura.
- `silencio-agarre`: a mão entra e fecha no cabo em 80,6 s; flash de um degrau de branco por 2 quadros. A mão se move pouco nos 0,6 s de silêncio — aceitável, o foco é a pausa.
- Variedade: fixo (1), rolagem → (2), inclinação ↑ (3), mapa de cima (4), batalha fixa (5–6, mesmo eixo por convenção do gênero, 6 mais perto e com retrato de dor), rolagem ← subindo (7), fachada + inclinação ↓ (8), close + mapa + quadros no quadro (9), busto e quadro final (10). Nenhuma silhueta dominante repetida em mais de três cenas.

## Leitura

- Fonte própria, capital 7 px de framebuffer = 42 px na tela. Na redução a 270 px de largura (folha de contato) a narração ainda se lê com esforço; no tamanho de celular é legível. `readcheck` aprovado depois de alongar três mensagens de sistema.
- A pergunta da vinheta ocupa o alto escuro; o busto de Kael fica abaixo dela (95,2 s), sem disputa.

## Comparação (DIRECTOR §11 e QUALITY §7)

- **Demo pixel-rpg (poster):** herói de costas diante de uma porta inundada de luz. A cena 8 deste capítulo também tem Kael de costas diante de uma porta (convenção "limiar" do STYLE §6), mas a porta é de pedra fechada que se abre para o escuro, sob vermelho; não há luz saindo. A coincidência de marca de silhueta (cachecol vermelho do demo) foi eliminada antes de desenhar. Teste dos seis aspectos no `TREATMENT.md` §13: cinco diferem, a trilha é parcial.
- **rhaenys-meleys-vs-aemond-vhagar** (cel-anime-80s, dragões no céu ao entardecer) e **brasil-nunca-colonizado** (city-symphony, fotos de satélite e redes de luz): estilos, composições e câmera totalmente diferentes; nenhum enquadramento em comum.

## Correções feitas nesta revisão

1. Pergunta da vinheta cobria o close do rosto → quadro final com o busto abaixo da pergunta.
2. Mapa da cena 9 passava do fim (faixa preta) → descida da câmera limitada a 160 px.
3. Status da cena 7 escondia a lua → status à direita.
4. Kael pequeno no golpe da cena 6 → janela com retrato de dor durante os golpes.
5. Rasgados viravam manchas pontilhadas → silhueta sólida com corcunda, braços longos e olhos.
6. Retratos com faixa de cabelo vazando → máscaras de cabelo limitadas.

## Limitações que permanecem

- Personagens de 28 px na batalha são pequenos na tela vertical; a atuação facial fica nos retratos (convenção do estilo).
- Lia é legível como menina de vestido amarelo, mas sem pernas visíveis no sprite agachado.
- Rótulos da `comparacao.jpg` ficam na base de cada célula grande e parecem pertencer à linha de baixo; o conteúdo comparado está correto.

## Renovação 2026-11-10 — profecia, 102 s e acento do título (provas novas, vistas nesta sessão)

- `stills/proof/f_8.880.jpg` (resolução cheia): título agora com **"CAPÍTULO 1"** e **"A NOITE EM QUE O CÉU SANGROU"** acentuados; fundo de tinta cobre os acentos; nada cortado. "ÚLTIMA" inalterado.
- `contact-sheet.jpg` (20 quadros reais): cena 3 com "Então a lua cheia escureceu… e c…" digitando e a lua vermelha; cena 4 "E, nesta noite, o vermelho escorreu do céu"; cena 10 a 91,6 s com a caixa dourada de Ignira digitando "…e um fe" (fonte com reticências correta) e o retrato decidido; 96,66 s pergunta com o busto abaixo dela. Demais cenas iguais às provas anteriores.
- `strips/mosaico-final.jpg` (95,05–95,75 s): caixa "Kael. Eu sou Ignira." completa, mosaico de 95,15 a 95,75 s, a pergunta surge durante o mosaico e fica nítida com o busto a 95,75 s — a pergunta não é coberta pelo retrato.
- `strips/final-vinheta.jpg` (98,4–101,7 s): pergunta estável até ~99,3 s, transição oficial, logotipo e INSCREVA-SE estáveis no fim.
- `readcheck` oficial: primeira tentativa reprovou a pergunta (3,20 s visíveis contra 3,30 s); com a pergunta em 95,5 s passou (log `readcheck-c0eec76df0.log`).
- Limitação: a fala "Kael. Eu sou Ignira." (93,25–95,1 s) não tem quadro na amostra fixa das provas; será conferida nos quadros extraídos do MP4 final.

### Renovação 2 (04:07) — tempos ajustados pela sincronia das legendas

Provas regeneradas e vistas nesta sessão: `contact-sheet.jpg` igual à anterior nas cenas 1–9 (título acentuado, profecia, cena 4); cena 10 a 91,6 s com "…e um fe" digitando. `strips/mosaico-final.jpg`: "Kael. Eu sou Ignira." completa em 95,05–95,15 s (agora começa em 92,75 s), mosaico 95,15–95,75 s, pergunta nítida com o busto a 95,75 s. Readcheck oficial passou de novo (`readcheck-fa49a4b413.log`). A fala s01 continua sem quadro na amostra fixa; conferir no MP4.

## Renovação 3 (2026-11-10, 09:52) — falas l07, l11, l12 e s00 reescritas pelo usuário (v2)

Visual e código das cenas não mudaram (hashes de `src/` iguais em `proof-index.json`); só mudou o texto das caixas, vindo de `lines.json` → `timeline.json`. Provas regeneradas e vistas nesta sessão:

- `contact-sheet.jpg` (20 quadros): cenas 1–3 e 5–7 idênticas às provas anteriores; 39,4 s caixa com "Fendas se abriram, e delas / surgiram os Espectros da Noite." completa em 2 linhas, ▼ visível; 71,6 s "Entre as ruínas do temp" digitando; 81,6 s "Sua luz explo" digitando sobre a frente dourada; 87,4 s três vinhetas com "E, longe dali…" inalterado; 91,6 s caixa dourada de Ignira com "…e um no" digitando e retrato decidido; 96,66 s pergunta e busto inalterados.
- `stills/proof/f_83.600.jpg` (resolução cheia): "Sua luz explodiu e eliminou os / espectros." completa em 2 linhas; a frente dourada e os Rasgados se desfazendo ficam acima da caixa — a fala descreve o que a imagem mostra.
- `stills/proof/f_71.600.jpg`: a caixa da l11 é calculada para **4 linhas** (98 caracteres; a original tinha 3). O topo sobe ~1 linha (≈ 23 px de framebuffer ×6). Comparei com o quadro antigo `stills/final/mp4/t_75.jpg`: a espada e a brasa ficam acima da caixa nas duas versões; com 4 linhas, a base do pedestal fica um pouco mais coberta entre 75 e 77 s. Kael entra por baixo da caixa como na versão anterior.
- `readcheck` oficial passou (`readcheck.json`, 13 textos de tela; nenhum texto de tela mudou).
- Decisão do usuário registrada: a narração diz "Espectros da Noite" e a janela do sistema da cena 5 continua "Rasgados surgiram!" — divergência de nome aceita conscientemente; código visual não alterado.
- A fala "começou a brilhar intensamente" (cena 8) adianta o brilho: na imagem a espada só ganha a brasa (75,8 s); o clarão é na cena 9. Apontado ao usuário antes; mantido.
- Limitação: nenhum quadro da amostra fixa mostra a l11 completa (≈ 73,5–77,0 s); conferir nos quadros extraídos do MP4 v2.
