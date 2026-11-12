# Revisão visual — Capítulo 7: O Nome de Aurin

Inspeção real, feita pelo agente nas imagens geradas pelo código atual (timeline das tomadas reais):
- `contact-sheet.jpg` (2 quadros por cena);
- `style-proof.jpg`;
- `comparacao.jpg` (demo + Caps. 6 e 5);
- 20 tiras em `strips/`, das quais abri `match-cut-brasa`, `thessa-gesto`, `coluna-fronteira` e `final-vinheta` em tamanho de tira;
- folhas de modelo 11 e 12 (`stills/ref`);
- quadros de desenvolvimento do storyboard aprovado e das correções (`stills/dev`).

Não é aprovação do usuário. O storyboard foi aprovado por ele em 2026-11-10 ("Aprovar e produzir").

## Estilo (STYLE pixel-rpg)

- **Framebuffer indexado e tabelas.** Tudo está em 180×320 ×6, inclusive texto e interface.
  - A memória está desenhada em 90×160 e dobrada: os pixels de 2× são visíveis e consistentes nas cenas 7–9 e na estátua.
  - A tabela desbotada mapeia por luminância (sem lama). O vermelho do Avesso e o ouro sobrevivem, como planejado.
- **Técnicas identificáveis:**
  - **mudança de era:** cenas 7–9;
  - **zoom por mosaico para a memória:** tira `ondas-mosaico`, troca de paleta no pico;
  - **cor presa à luz:** tiras `luz-sobe-cor` e `coluna-fronteira`. A cor verdadeira aparece só em volta do corpo, da coluna, da linha e da Chama, e some;
  - **match cut por posição da brasa:** tira `match-cut-brasa`. A brasa do engaste em 86,4–86,85 s e a de Ignira em 87,0 s estão na mesma posição de tela, x ≈ 102 e y ≈ 156–158 do framebuffer;
  - **mapa visto de cima:** cena 4;
  - **rolagem lateral com parallax:** cena 3;
  - **luz por índice:** lanterna de Ignira nas cenas 5–7 e 10–11;
  - **caixa de diálogo como legenda:** retratos, moldura de pedra de Thessa e de Aurin, moldura dourada de Ignira.
- **Sem alfa:** transições por mosaico, degraus de índice e cortes. Câmera em pixels inteiros.

## Leitura e segurança móvel

- `readcheck` passou: título, PASSAGEM ANTIGA!, AURIN, as duas falas de texto de Aurin (depois do ajuste de velocidade) e a pergunta (4,76 s).
- **Quadros reduzidos (folha de contato a 270 px):**
  - as caixas são legíveis;
  - o nome AURIN no pedestal é legível no inserto e, em tamanho pequeno, nas cenas 7, 10 e 11;
  - os personagens ficam acima da caixa de diálogo em todas as cenas;
  - na pergunta final, a faixa entre y 99 e 173 fica só com o escuro da abóbada e o feixe da escada.
- **Limitação:** as cenas da cripta (6, 7, 10, 11) são escuras de propósito (a única luz é Ignira). Os personagens leem pelo contorno e pela lanterna, mas os rostos de sprite são mínimos. A atuação fica nos retratos das caixas.

## Continuidade e cânone

- **Personagens:** desenhados com as funções da série (`hero`, `iros`, `thessa`, `tinyFront`); os quinze módulos de `serie/` estão intactos (hash).
  - Kael: três mechas, óculos de bronze, luva grande, bainha nas costas.
  - Nara: capuz verde com pena, arco.
  - Iros: manto com estrelas, astrolábio.
  - Thessa: pele escura, trança, escudo com sol de centro vazio, túnica vinho.
- **Aurin** segue a folha aprovada: rabo alto, capa longa de pedra clara, couro, a espada com o engaste vazio, que recebe a brasa só depois do sacrifício.
- **Sem divindade e sem explosão:** a luz nasce da espada e do corpo, sobe devagar, e não há raios do céu nem clarão branco.
- **Ouro:** `validation/gold-check.json` mostra ouro só nos quadros com Ignira, a luz dela ou a luz de Aurin, a linha e a Chama. No geral final, todo o ouro está na brasa de Ignira. A estátua, a porta e o friso não usam 38–41 (código).

## Variedade e originalidade

- **Enquadramentos:**
  - panorâmica geral;
  - médio e inserto;
  - rolagem;
  - mapa de cima;
  - corte lateral descendo;
  - inclinação curta;
  - quadro fixo com mosaico;
  - inclinação para baixo na memória;
  - de costas fixo;
  - inserto e médio;
  - geral e geral do alto.
- **Fundos repetidos:** as quatro cenas da cripta repetem a sala, com funções diferentes. A cena 10 foi baixada (o piso domina) para não repetir o enquadramento da 11.
- **Comparação (`comparacao.jpg`):**
  - os Caps. 5 e 6 são claros, de céu aberto e com batalhas; este capítulo é escuro, subterrâneo e sem batalha;
  - o poster do demo mostra um herói de costas diante de uma porta inundada de luz. Este capítulo também tem um plano de costas com luz (cena 9), registrado como **parcial** no teste dos seis aspectos (TREATMENT §13). A diferença: a cor fica presa à pessoa e a forma final é a linha que separa dois mundos.
  - Resultado: 4 de 6 aspectos diferem do demo e 6 de 6 diferem dos Caps. 5–6.

## Problemas encontrados e corrigidos nesta rodada

- **Cena 1:** a vila e os degraus ficavam atrás da caixa de diálogo; o cenário subiu 30 px e a panorâmica acaba antes do fim do título.
- **Cena 3:** uma coluna de primeiro plano cobria Kael e o painel arrancado.
- **Cena 9:**
  - Aurin de costas lia como um "sino" cinza; agora ergue a espada com um braço, o outro aberto, contra uma rocha escura;
  - o mundo invertido tinha a base reta embaixo; agora os picos pendem com pontas rosa, espelhando as neves de Eldoria;
  - a região de cor ficava numa faixa vertical depois do fim da linha (ordem das fases).
- **Cena 10:** reenquadrada.

## Pendências e limitações declaradas

- **O gesto final de Thessa** (vira o rosto e cobre o centro do escudo, 104,3 s) é pequeno no plano geral: a figura tem cerca de 28 px e a mão, 2 px. Ele lê como "Thessa se vira para longe do grupo". O detalhe da mão é sutil e só aparece em tela cheia.
- O geral final do alto é pequeno e escuro por desenho (a pergunta ocupa o centro).
- Não houve visualização humana. A visualização em velocidade real com som fica para o arquivo final (`final-review.md`).
