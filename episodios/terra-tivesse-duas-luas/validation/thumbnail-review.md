# Inspeção da thumbnail v2 — 2026-11-12

Inspecionei `contact-sheet.jpg`, quadros reais da página (render 15.2, 50.5 e 53), a thumbnail anterior (`thumbnail-anterior-20261111.jpg`), a nova `thumbnail.jpg` e as prévias a 270 px (completa, 2:3, 3:4, 1:1).

- **Por que refazer:** a anterior (cena 1, LUA II travada) tem o logo no canto inferior direito (x = 864, y = 1704, fora da área segura dos Shorts); a regra de 2026-11-11 pede x = 788, y = 1229, e ali ficaria a LUA II da composição antiga.
- **Momento:** cena 2, a maré: a Terra com os bojos de maré exagerados e a LUA II puxando, com a seta tracejada da força (render 15.2). Mostra o efeito físico da segunda lua, o ponto central do filme. Quadro real da página, recortado sem painéis, legenda e rótulos, com bordas suavizadas; o recorte corta a ponta do bojo à direita. Nada foi inventado; o filme mantém o rótulo "bojos exagerados" e "tamanhos fora de escala", que a thumbnail não reproduz.
- **Estilo:** Sci-fi Hologram HUD: violeta sobre preto, "E SE" brilhante, branco-lavanda, Rajdhani SemiBold.
- **Texto:** "E SE" + "A TERRA TIVESSE 2 LUAS?" (`title` de `episode.json`, sem reescrever). Legível a 270 px; topo em y≈262.
- **Logo:** 162 × 162 em x = 788, y = 1229 (área visível 797–939 × 1239–1381), à direita do assunto, sem cobri-lo, inteiro nos recortes 2:3, 3:4 e 1:1. 14/14 checks em `validation/thumbnail-v2-checks.json`.
- **Limites:** a composição é mais abstrata que a anterior (duas luas e Terra à vista); o assunto ocupa só a metade esquerda do campo inferior. Prévias são provas conservadoras.
- **Efeito no pipeline (declarado):** `thumbnail.jpg` é insumo de `validate` e `deliver`; com a troca, essas etapas passam a ficar sem resultado válido para os insumos atuais, e `tools/validate_extra.py` (que confere o logo no canto antigo) reprovaria uma nova validação. Não reexecutei `validate`, não aprovei revisões e não editei `final-review.md`.
