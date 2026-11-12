# Revisão final — Missão 01: O Último Carregamento

Arquivo inspecionado: `gta6-pixel-missao-01.mp4` (SHA-256 em `VALIDATION.md`), 68,000 s, 1080×1920, 30 fps, H.264/AAC. Checks oficiais 34/34 e complementares 38/38 (relatórios em `validation/`).

## O que foi inspecionado de fato

- **Imagem:** `validation/final-sheet.jpg` (37 quadros extraídos do MP4 final, de 0 a 67,95 s): HUD e objetivo trocando por cena, janela de missão, voz do telefone, ultrapassagem, pórtico PORTO, pátio, maleta, emboscada, perseguição de cima, beco/rua/fábrica com minimapa, estacionamento, zoom por mosaico (48 s), fotografia, mensagem em ciano, pergunta oficial, vinheta e último quadro estável (logotipo e botão INSCREVA-SE). Sem barras pretas, sem texto cortado, nenhum quadro preto acidental (medido).
- **Fala e mix:** `validation/full-transcriptions.json`: voz isolada com similaridade 0,996 e mix pós-AAC 0,995. Divergências: o convite "E SE...?" é transcrito como "IC"/"ICI" (a pronúncia "E Se" do canal) e a pergunta final aparece sem o ponto de interrogação; nenhuma frase foi alterada para agradar o reconhecedor.
- **Ciano:** medido nos quadros do MP4: 0 pixel em cenas 1–7 (5, 12, 22, 30, 38, 44 s) e 2.952 / 38.772 / 45.108 px no zoom, na fotografia e na mensagem. Coral presente nos quadros com Beto.

## Limitações e avisos

- **Sem escuta humana.** Mix, vozes do telefone e o bit-crush do motor foram avaliados só por medição e ASR; escutar no celular antes de publicar é recomendado.
- Duração de 68 s (pedido 60–98 s; padrão do canal 60–70 s): escolhida para caber toda a ação sem acelerar a narração; a vinheta ocupa 65–68 s.
- Fraquezas visuais descritas em `validation/visual-review.md` (personagens pequenos, pátio de contêineres pouco povoado, base do quadro vazia pelas zonas seguras). A `comparacao.jpg` e várias tiras de 0,2 s não foram abertas uma a uma.
- 30 fps exigidos pelo usuário (STYLE sugere 24); −16 LUFS e demais exceções em `episode.json`.

Nenhum requisito obrigatório ficou sem evidência; as pendências acima são declaradas.
