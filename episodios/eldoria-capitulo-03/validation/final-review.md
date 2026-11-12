# Revisão final — Capítulo 3: O Céu-Alto

Data: 2026-11-10. Revisor: agente (Claude). Arquivo: `eldoria-capitulo-03.mp4` (sha256 em `validation/extra-checks.json`).

## O que foi inspecionado

- **MP4 final**: 14 quadros extraídos do próprio MP4 com FFmpeg (1,0 · 6,0 · 24,0 · 33,0 · 50,0 · 61,5 · 69,4 · 73,6 · 76,1 · 85,0 · 92,0 · 99,5 · 103,0 · 104,9 s): astrolábio, saída do bosque, título, corte da torre com a fala de Iros, ocular "FORA DE HORA!", poente com o Rasgado grande, "SOL: 2 TURNOS", "SOMBRA PRESA!" com o feixe, clarão do golpe dourado, ponto no mapa com "Foi provocado. Daqui.", fecho da cúpula, pergunta sobre o céu noturno com a torre abaixo, vinheta oficial e último quadro estável com INSCREVA-SE. Batem com as provas e a timeline.
- **Checks oficiais** (`validation/technical-checks.json`): todos aprovados — 1080×1920, 30 fps, H.264, AAC 48 kHz; 105,000 s; 10 cenas e 10 capítulos; vinheta em 102 s, eventos dentro dela; decodificação integral; nenhum quadro preto; **−15,9 LUFS**, true peak −1,0 dBTP, pico −1,03 dBFS; narração até 100,84 s, folga de +1,51 s até a assinatura; vinheta abaixo do nível da fala (−20,5 dBFS × fala p95 −13,4 dBFS); transcrição da mix ≈ voz isolada (0,999); voz ≈ roteiro (0,995); pergunta inteira na mix.
- **Checks próprios** (`VALIDATION.md`, 25/25): stems, silêncios reais (−240 dBFS em 48,8–49,3 s e 71,2–71,8 s), técnicas no código, hashes da série dos Caps. 1 e 2 intactos, cor protegida medida no framebuffer, roteiro editável completo, provas atuais, determinismo, luma mínima 24,7, poster, sem thumbnail.
- **ASR final** (`validation/full-transcriptions.json`): nenhuma fala inventada nos trechos quietos (memória do canal sobre o master dinâmico). Uma divergência: no arquivo inteiro, o Whisper transcreve "Ignira" como "guineira" (l08), **na voz isolada e na mix igualmente** — logo não é mascaramento da mix; na tomada isolada (`voice-check`) o nome foi reconhecido corretamente. A legenda mostra "Ignira". Não alterei o texto para agradar o reconhecedor.
- Sem marca da biblioteca no projeto (`grep` por "LemoLab"/assinatura do demo: nada); últimos segundos assistidos quadro a quadro na tira `final-vinheta`.

## Ajustes feitos durante a produção (depois do tratamento aprovado)

| O quê | Antes | Depois | Por quê |
|---|---|---|---|
| Tempos | provisórios (storyboard) | âncoras l01 3,0 · l02 9,5 · l03 18,25 · l04 27,25 · l05 38,25 · l06 52,0 · l07 56,25 · l08 63,5 · l09 71,75 · l10 78,5 · l11 94,0 · pergunta 97,5 (fim da voz 100,85; vinheta 102) | tomadas reais (`tools/make_timeline.py`); `plan.mjs` sem avisos |
| Mensagens de batalha e de sistema | 2,2–2,5 s | 2,6–2,9 s; "LUZ DOURADA!" retirada | readcheck: tempo de leitura insuficiente; não cabia antes do corte |
| Cena 10 | paleta cheia | tabelas noturnas (o ouro isento) | cobre e janelas claros demais à noite; a brasa de Kael vira o único ouro |
| Geral noturno | Kael desenhado primeiro; inclinação 86 px | Kael por último; inclinação 102 px | a brasa sumia sob as outras figuras; a cúpula encostava na pergunta |
| Teste da cor protegida | comparação de cor no JPEG | índices do framebuffer (`tools/goldcheck.mjs`) | o cobre tingido de noite e a moldura branca davam falso positivo |

## Continuidade e série

- `../eldoria-temporada/CONTINUIDADE.md`: seção do Capítulo 3 acrescentada (acontecimentos, estado, regras, fios abertos, música).
- `../eldoria-temporada/BIBLIA.md`: Observatório por dentro, Iros com astrolábio/telescópio e a decisão de partir, estreia do Rasgado grande, arco do Cap. 3 marcado como feito.
- `../eldoria-temporada/REFERENCIA-VISUAL.md`: `serie/ceu.js`, `serie/sheet3.js` e `ref/folha-ceu-cap3.jpg` com hashes; regras novas (estrelas no manto de Iros, observatório, noite por tabela). Os sete módulos anteriores continuam idênticos.
- Thessa não aparece nem é citada; a origem da Chama não é tocada.

## Limitações que permanecem

- **Nenhuma audição real** (o agente não reproduz som): balanço subjetivo entre o tique do relógio, os efeitos da cena 7 e a voz não foi julgado de ouvido. Recomendo escuta no celular.
- Nenhuma visualização em celular real; inspeção por quadros e tiras.
- Loudness pelo master compartilhado em modo dinâmico (LRA da mix 16,7), como nos Capítulos 1 e 2; checks oficiais aprovados.
- `thumbnail.png` não gerado, por pedido do usuário.
- O TREATMENT §15 traz os ajustes da fase de storyboard; os ajustes desta fase ficam aqui para não invalidar as revisões já registradas.
