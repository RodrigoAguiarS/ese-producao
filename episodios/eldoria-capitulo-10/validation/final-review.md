# Revisão final — Capítulo 10: A Última Chama

Revisão do agente (Claude) em 2026-11-11, sobre `eldoria-capitulo-10.mp4` (120,0 s, 1080×1920, 30 fps, H.264 + AAC 48 kHz).

## O que foi inspecionado de fato
- **Quadros do MP4 final** (extraídos com ffmpeg do arquivo entregue, `stills/final/mp4-quadros.jpg`): 3 s (título e Kael dividido pelas duas luzes), 33 s (Ignira na costura da janela, "Aurin estava sozinha"), 60,5 s (o Arauto na janela, ARAUTO RUBRO), 70 s (cipós, FENDAS COBERTAS!), 87,3 s (a brasa deslizando), 92,5 s (a coluna dourada e Aurin), 99,4 s (o gesto e o reflexo), 105,5 s (REFLEXO DE AURIN, o vidro rachando), 107,4 s (o anel aceso no piso), 115,5 s (o amanhecer e a pergunta), 118,8 s (a vinheta). Todos coerentes com o tratamento e o storyboard aprovado.
- Provas e tiras (`validation/visual-review.md`), relatórios oficiais (`validation/technical-checks.json`: 28/28) e checagens próprias (`VALIDATION.md`: 24/24).
- **Som: medição e ASR, sem audição** (não tenho saída de som): −16,0 LUFS, true peak −2,7 dBTP; ASR do arquivo final: voz 0,996, mix × voz 0,989, a pergunta inteira; legendas a ≤ 0,02 s da voz; vinheta abaixo da fala.

## Continuidade e cânone conferidos
- Começa exatamente no fim do Cap. 9 (mesmo lugar, mesma hora, Thessa 27/44, a janela dividida, o menu que volta).
- As três decisões do usuário estão na tela: o anel de centro vazio, o Arauto como reflexo de Aurin, Aurin descansando e Ignira apagada.
- Nenhum poder, arma, criatura ou personagem novo; cada luz faz o que já fazia (prata repele, seiva cobre, estrelas prendem, ouro desfaz e separa).
- Ignira fala duas vezes, curto, sem mentir nem revelar o que não sabia; nenhum personagem diz o nome do Arauto (só narrador e interface).
- O ouro protegido some do quadro depois que a brasa sai de Ignira, exceto no anel e na luz dela; o amanhecer tem 0 pixels de ouro (medido por índice).
- `CONTINUIDADE.md` (estado final da temporada), `BIBLIA.md` e `REFERENCIA-VISUAL.md` (hashes de `desfecho.js`, `sheet10.js` e da folha 15) atualizados; os 21 módulos anteriores da série continuam idênticos.

## Ajustes feitos depois do tratamento (registrados aqui para não invalidar a direção aprovada)
| O quê | Antes (TREATMENT) | Depois | Por quê |
|---|---|---|---|
| Silêncio antes de Ignira e a fala ignira1 | 31,5–32,2 s; ignira1 32,4 s | 31,85–32,4 s; ignira1 32,55 s | A tomada real de kael4 terminava em 31,73 s |
| Âncoras das cenas 3–4 | corte em 28 s; thessa1 20,8, nara1 24,5, kael4 28,3 | corte em 29 s; thessa1 21,0, nara1 24,7, kael4 29,3 | Durações reais das tomadas |
| Fala de texto aurin2 | 103,9 s | 104,4–107,85 s | Não cruzar a caixa de iros5 |
| A brasa desliza | 86,6–87,6 s | 86,95–87,8 s | Depois de "Obrigado, Ignira." terminar |
| Mensagem REPELIDOS! | 66,3–68,4 s | 65,9–68,85 s | `readcheck` pedia 2,17 s |
| Janela de inimigo (cenas 7 e 11) | deslizava de baixo | entra e sai pela esquerda | Cruzava as caixas de diálogo |
| Plano final (cena 12) | figuras pequenas sobre a escadaria | os quatro de corpo inteiro de costas, borda de rocha com neve, o sol atrás dos picos | Evitar repetir composições dos Caps. 8 e 9 |
| Boca do braseiro (cena 9) | y 214 | y 152 | Ficava atrás da caixa |
| Mix | música −21, efeitos −16 dB | música −19,5, efeitos −15 dB | Avisos do `audio-check` (abaixo da referência); LRA 8,0 → 7,3; emulação do master 0,987 |

## Limitações e pendências do usuário
- **Escuta humana não realizada.** Pedimos que o usuário ouça, de preferência no celular: a resolução do motivo em Si (≈ 107,1 s), a expiração de Aurin (91,3 s), o bip de erro do menu (7,0 s), o "decida" de Thalita (ASR ouviu "descida") e o equilíbrio do vento sob a pergunta.
- O gesto atrasado do reflexo é pequeno no plano geral da cena 10; a leitura principal está na cena 11.
- Thumbnail não gerado (pedido do usuário): `thumbnail.png` será inserido manualmente.
- O loudnorm do master trabalhou em modo dinâmico (LRA da mix 7,3); os checks oficiais de loudness, pico e vinheta passaram.
