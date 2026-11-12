# Revisão visual — Capítulo 6 (A Coroa de Vidro)

Data: 2026-11-10. Revisor: agente (Claude), olhando as imagens reais geradas pelo código atual (`tools/proof.py`, timeline real).

## O que foi inspecionado

- **`contact-sheet.jpg`** (22 quadros, 2 por cena). As 11 cenas têm enquadramentos distintos: estrada lateral, crista em contra-plongée, vale de costas, close do retrato de 84 px, vila em altura, telhado em plongée, ponte de perfil, ponte em perspectiva com o céu, vista de chefe, plano geral extremo, médio noturno → geral noturno. Nenhuma silhueta dominante se repete em mais de três cenas. As cenas 8, 9 e 10 compartilham o Arauto (é o assunto), em três escalas e ângulos diferentes.
- **`style-proof.jpg`** (61,2 golpe dourado · 73,4 assinatura · 83,6 coluna na coroa).
- **`comparacao.jpg`** (atual × poster do demo × Caps. 5 e 4). Composições próprias. Contra o demo: colunata/porta/limiar ≠ estrada, ponte, céu com o Arauto. Contra o Cap. 5: planície vista de cima, Avesso, fenda ≠ esta vila e este céu. Contra o Cap. 4: muralha vertical ≠ ponte horizontal. O teste dos seis aspectos está no TREATMENT §13.
- **Tiras** (`strips/`, 19 trechos, a 0,12–0,5 s):
  - `revelacao-tabela`: degraus 0 → 4 visíveis entre 69,8 e 71,6 s, sem salto de posição. A coroa acende por índice. No degrau 0 só há nuvem.
  - `rasgados-olham`: param e erguem os olhos.
  - `coluna-coroa`: a coluna sobe de 82,0 a 83,1 s ao lado da máscara e chega à coroa. Os espinhos acendem em ouro e voltam ao vidro em ~1,2 s. O "NÃO SE DESFEZ!" entra em 84,2 s.
  - `hora-vermelha`: 4 degraus de tabela, segurando o quadro.
  - `arauto-some`: a tabela regride; a coroa some por último.
  - `final-vinheta`: a pergunta fica de 102,4 s ao fade; a vinheta oficial está íntegra (logo, INSCREVA-SE, último quadro estável).
  - Também vistas, sem quadros vazios nem saltos: `forja-vapor`, `cipo-golpe`, `prata-ponte`, `redemoinho` e `silencio-ignira`. Nessa última, "…" aparece aos poucos e fica ≥ 1,57 s.
- **Folhas de modelo** 1–10 em `stills/ref/` (as 9 e 10 são novas: Arauto e Vau-do-Ferro). Os quatro protagonistas usam os módulos da série sem alteração (hashes conferidos na cópia).
- **`validation/gold-check.json`** (índices do framebuffer). O ouro aparece só em Ignira:
  - brasa da bainha, gume desperto, golpe, coluna e anel de luz;
  - no geral final (105 s), **todos** os pixels de ouro estão na brasa (`final_only_ember: true`).

  A coroa usa branco, pálido e rosa; recebe ouro apenas como luz durante 82,9–84,4 s.

## Identidade e continuidade

- **Vau-do-Ferro:** telhados de ardósia azul, chaminés de tijolo, forja de Odrin em tijolo vermelho com placa, bigorna e fornalha, ponte de pedra de três arcos e colinas. O desenho é novo, com a identidade do Cap. 1.
- **Personagens:** Odrin com a tipoia (Cap. 2) e Lia com o vestido mostarda.
- **Kael:** óculos na testa, luva, Ignira nas costas.
- **Nara:** capuz com pena, arco.
- **Iros:** óculos, astrolábio, manto com estrelas.
- **Thessa:** trança, escudo com sol de centro vazio, lança.

## Correções feitas antes desta revisão (TREATMENT §15)

- Céu e rio sem "listras".
- Calçada da cena 5 e telhado da cena 6 refeitos.
- Reflexo da máscara do Arauto redesenhado: a versão anterior lia como boca e o brilho como olho, o que contrariava "sem olhos nem boca".
- Recomposição da cena 8, com heróis e Rasgados legíveis.

## Limitações e observações

- Na cena 8, os Rasgados escuros sobre as colinas escuras perdem detalhe no tamanho de celular. O movimento de parar e olhar continua legível nas tiras.
- Os brilhos de vidro do geral final são pequenos (1–3 px). São detalhe, não informação.
- A leitura reduzida a 270 px foi feita na folha de contato (cada quadro tem 270 px de largura). As caixas de diálogo e as janelas continuam legíveis. O readcheck oficial passou (`validation/readcheck.json`).
