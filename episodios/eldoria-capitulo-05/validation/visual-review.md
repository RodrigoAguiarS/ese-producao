# Revisão visual — Capítulo 5: O Primeiro Passo no Avesso

Data: 2026-11-10. Revisor: agente (Claude). Inspeção real de imagens geradas pelo código atual (provas em `stills/proof`, tiras em `strips/`, folhas em `stills/ref/`, `contact-sheet.jpg`, `style-proof.jpg`, `comparacao.jpg`, `validation/gold-check.json`). Nenhum movimento foi visto em tempo real: só quadros e tiras de 0,12–0,5 s.

## O que foi inspecionado

- **Folha de contato (22 quadros, 2 por cena):** as 11 cenas se distinguem por silhueta e câmera (mapa de cima; ruínas laterais; varredura de camada; de costas no limiar; fresta com corpos encolhendo; vidro em plano grande; inclinação; rolagem; batalha lateral; profundidade; corrida; geral noturno). Mais de três cenas com a mesma silhueta dominante: não (cenas 6, 7, 8, 9, 10 compartilham o Avesso, mas com enquadramento, escala e função diferentes). Mais de duas cenas seguidas com a mesma direção de câmera: não (ver TREATMENT §5).
- **Quadros-estilo:** a luz de Ignira entrando na fenda (33,0 s), o primeiro passo (44,6 s, assinatura) e a cúpula dourada (74,8 s).
- **Tiras críticas (19):** varredura de camada (a mesma ruína, do lado de dentro, com a linha de dither), travessia (cada herói encolhe para dentro da fresta, o corpo dentro dela fica invertido), mosaico e bota no vidro (anel de ondulação visível mas discreto), inclinação até a Muralha torcida e o céu, redemoinho (frames brancos deliberados; sem frames vazios acidentais), batalha (espectros, parede de prata, seiva, "SEM ESTRELAS!", cúpula), fenda se fechando, fuga, mergulho e estalo (flash branco em 92,04 s), onda de dither que traz a cor de volta, parede fina (janela SEPARAÇÃO e ondulação do ar), gancho e pergunta.
- **Comparação** com o poster do demo e com os Caps. 4 e 3: composição, câmera e paleta próprias (vermelho/azul-preto do Avesso contra os arenitos dos Caps. 3–4). Teste "não é o demo de novo": ver TREATMENT §13 (5 de 6 diferem do demo; 4 de 6 do Cap. 4).
- **Cor protegida (`validation/gold-check.json`):** o ouro aparece só em Ignira, na brasa no ombro de Kael e na luz dela (cone da cena 4, cúpula da cena 8). No geral noturno final (105,0 s) todos os pixels de ouro estão na brasa de Kael (`final_only_ember`: verdadeiro). Medido nos índices do framebuffer, não nas cores do JPEG. Nenhuma tabela de paleta (FLIP, INV, noite) altera os quatro índices.
- **Leitura:** `readcheck` aprovado (janelas e título); quadros reduzidos a 270 px de largura na folha de contato: legendas e mensagens legíveis; retratos distinguíveis. Zonas seguras: caixa de diálogo acima de y 1440 px; pergunta e vinheta oficiais com espaço livre.

## Problemas encontrados e corrigidos nesta rodada

- Acentos quebrados nas janelas (mojibake) por regravação do arquivo com codificação errada: restaurado e conferido nos quadros.
- Inversão de paleta lavada e acinzentada: substituída pelo negativo na rampa de sangue (TREATMENT §15).
- Cone dourado quase invisível: densidade aumentada. Listras de luz no chão exageradas: reduzidas. Corpos sobrepostos na batalha: formação reespaçada.

## Limitações

- Sem exibição em tempo real: a fluidez do movimento, o ritmo da câmera e a legibilidade em celular real **não** foram avaliados por mim; só por quadros e tiras.
- O anel de ondulação da bota é sutil nas tiras; confirmar no vídeo final.
- A silhueta do gancho é pequena no geral noturno por decisão de direção (espaço para a pergunta). Na primeira versão do MP4 ela parecia um poste (perfil estreito em cima, largo embaixo); redesenhei com cabeça, ombros e manto e conferi o recorte ampliado (quadro 104,2 s): lê como figura em pé, sem rosto nem coroa.
