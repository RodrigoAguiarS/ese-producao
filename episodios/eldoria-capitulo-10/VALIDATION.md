# VALIDATION — A Última Chama de Eldoria · Capítulo 10

Checagens próprias do episódio: todas aprovadas.

| Check | Resultado | Evidência |
|---|---|---|
| formato 1080×1920, 30 fps, H.264 | ok | 1080x1920 30/1 h264 |
| duração 120 s (±0,1) | ok | 120.000 |
| doze cenas contíguas cortadas no meio compasso (1 s a 120 bpm) | ok | [0.0, 8.0, 17.0, 29.0, 35.0, 46.0, 55.0, 63.0, 79.0, 88.0, 100.0, 108.0] |
| vinheta dentro da duração (t0 = 117 s, sem avisos) | ok | 117.0 |
| stem narracao: 48 kHz, 120 s, finito, sem clipping | ok | pico 0.522 |
| stem musica: 48 kHz, 120 s, finito, sem clipping | ok | pico 0.175 |
| stem efeitos: 48 kHz, 120 s, finito, sem clipping | ok | pico 0.505 |
| stem ambiencia: 48 kHz, 120 s, finito, sem clipping | ok | pico 0.139 |
| stem mix: 48 kHz, 120 s, finito, sem clipping | ok | pico 0.607 |
| legendas sem sobreposição e ≥ 1,8 s | ok | 28 |
| silêncio real 31.9–32.4 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| silêncio real 90.6–91.3 s (mix < −50 dBFS RMS) | ok | -240.0 dBFS |
| técnicas do estilo presentes no código | ok | {'duas tabelas por pixel (a luz da janela dividida) com a interface na tabela normal': True, 'segurar o quadro enquanto a paleta muda: o salão desce à tabela de eclipse por degraus': True, 'interface como narração: o menu REACENDER · LIBERT |
| cenários não usam os índices do ouro (world.js sem C.gold) | ok | world.js |
| motor e personagens da série idênticos aos Capítulos 1–9 (hash) | ok | {'px.js': '809d8a93bf98', 'font.js': 'dca3efcdc098', 'ui.js': '51e636207d8f', 'chars.js': 'b17051a4453f', 'sheet.js': '6e44fe443d15', 'grupo.js': '27c68859b124', 'sheet2.js': 'eb9484785323', 'ceu.js': '90b49c370cf7', 'sheet3.js': 'f1c07d0e1 |
| cor protegida medida no framebuffer: depois que a brasa sai de Ignira, o amanhecer não tem ouro (close 109 s e pergunta 115 s) | ok | {'t': [109.0, 115.0], 'contagem': [0, 0]} |
| todas as falas (narrador, personagens e as de texto de Aurin) no ROTEIRO-EDITAVEL.md com ORIGINAL, NOVO e PRONÚNCIA, tempos reais | ok | 28 falas faladas (22 de personagens) + 2 de texto |
| Ignira fala duas vezes, curto; nenhum personagem diz o nome do Arauto; Kael não diz brasa | ok | ['Aurin estava sozinha.', 'Estou pronta, Kael.'] |
| tiras críticas geradas | ok | ['amanhecer.jpg', 'anel-acende.jpg', 'brasa-desliza.jpg', 'cipos-cobrem.jpg', 'estrelas-runa.jpg', 'final-vinheta.jpg', 'fronteira-arauto.jpg', 'gesto-reflexo.jpg', 'inundacao-recolhe.jpg', 'itens-mosaico.jpg', 'menu-recusado.jpg', 'nome-tr |
| provas atuais (hash das fontes igual ao índice) | ok | proof-index.json × fontes atuais |
| determinismo: o mesmo instante gera o mesmo quadro | ok | 85a049838624 / 85a049838624 |
| nenhum quadro com luma média < 16 (cenas escuras acima do preto) | ok | mínimo 25.4, 3600 quadros |
| poster extraído do MP4 final (plano-assinatura: o gesto de Aurin e o reflexo) | ok | 461923 |
| sem thumbnail gerado (pedido do usuário) | ok | thumbnail.png ausente ou adicionado pelo usuário |

Checks oficiais (integração da vinheta, layout, loudness, blackdetect, ASR) em `validation/technical-checks.json` e `validation/integration-checks.json`.
Inspeções reais e limitações em `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`.
