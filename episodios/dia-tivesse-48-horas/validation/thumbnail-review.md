# Inspeção da thumbnail v2 — 2026-11-12

Inspecionei `contact-sheet.jpg`, quadros reais da página (render 65.2 e 67.94), a thumbnail anterior (`thumbnail-anterior-20261111.jpg`), a nova `thumbnail.jpg` e as prévias a 270 px (completa, 2:3, 3:4, 1:1).

- **Por que refazer:** a thumbnail anterior (cena 2, praça do relógio) está no formato correto, mas com o logo no canto inferior direito (x = 864, y = 1704, fora da área segura dos Shorts); a regra de 2026-11-11 pede o logo à direita do assunto, em x = 788, y = 1229.
- **Momento:** cena 7, a noite longa: cidade acesa, lente tilt-shift e a faixa de luz do horizonte (render 65.2). É a metade do tema que a thumbnail anterior não mostrava (a noite de 24 h). Quadro real da página, recortado sem o relógio e a legenda do filme, com bordas suavizadas; nada foi inventado.
- **Estilo:** Tilt-Shift Miniature: noite azul-marinho (gradiente amostrado do próprio quadro), "E SE" no amarelo #ffd23a do filme, resto em branco, Barlow Condensed SemiBold.
- **Texto:** "E SE" + "O DIA TIVESSE 48 HORAS?" (`title` de `episode.json`, sem reescrever). Legível a 270 px; topo em y≈262.
- **Logo:** 162 × 162 em x = 788, y = 1229 (área visível 797–939 × 1239–1381), à direita da cidade, sem cobri-la, inteiro nos recortes 2:3, 3:4 e 1:1. 14/14 checks em `validation/thumbnail-v2-checks.json`.
- **Limites:** o relógio de 48 h (identidade do tema) aparece só nos fragmentos do gramado à esquerda; o assunto ocupa só a metade esquerda do campo inferior. Prévias são provas conservadoras.
- **Efeito no pipeline (declarado):** `thumbnail.jpg` é insumo de `validate` e `deliver`; com a troca, essas etapas passam a ficar sem resultado válido para os insumos atuais, e `tools/validate_extra.py` (que confere o logo no canto antigo) reprovaria uma nova validação. Não reexecutei `validate`, não aprovei revisões e não editei `final-review.md`; renovar a validação exige decidir se o `validate_extra.py` deve adotar a regra nova.
