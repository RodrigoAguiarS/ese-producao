# Revisão final — Capítulo 7: O Nome de Aurin

Inspeção real do agente sobre o arquivo entregue `eldoria-capitulo-07.mp4`:
- 115,000 s, 1080×1920, 30 fps, H.264 + AAC 48 kHz;
- 11 capítulos;
- −16,0 LUFS, TP −1,3 dBTP.

O storyboard foi aprovado pelo usuário em 2026-11-10 ("Aprovar e produzir").

## O que foi conferido

- **Checks oficiais:** `validation/integration-checks.json` (34/34) e `check_layout.mjs`, ambos aprovados, cobrindo:
  - duração, cenas e capítulos;
  - vinheta nos últimos 3 s, com eventos e nível abaixo da fala;
  - blackdetect;
  - loudness e true peak;
  - SRT sincronizado (desvio máximo de 0,03 s em 29/29 falas);
  - ASR da mix ≈ voz isolada (0,958);
  - voz isolada ≈ roteiro (0,956);
  - pergunta final visível antes da vinheta.
- **Checks próprios:** `validation/extra-checks.json` e `VALIDATION.md` (25/25), cobrindo:
  - técnicas do estilo no código;
  - ouro só na brasa no geral final (medido no framebuffer);
  - hashes da série intactos (Caps. 1–6);
  - roteiro editável com todas as falas, inclusive as de texto de Aurin;
  - silêncios reais (mix < −50 dBFS);
  - determinismo;
  - luma mínima de 18,1;
  - poster extraído do MP4.
- **Quadros extraídos do MP4 final** (`stills/final/mp4/ct-final.jpg`, 16 instantes de 3,5 s a 113,6 s): são iguais às provas.
  - Título legível; caixas legíveis.
  - A memória em meia resolução e paleta desbotada; a cor presa à luz no sacrifício; a linha da fronteira; a primeira Chama com a espada cravada.
  - O match cut da brasa (86,5 → 87,3 s), a caixa dourada de Ignira, a pergunta e a vinheta.
- **Transcrição final da mix** (`validation/full-transcriptions.json`): todas as falas presentes, na ordem. Divergências do reconhecedor, diagnosticadas e mantidas:
  - "Olan" (Olhem), por causa do "lh" da voz Thalita;
  - "brilando sua sina" (brilhando sozinha), pelo "lh"/"nh" da voz multilíngue de Kael;
  - "a aldoria" (Eldoria).

  As tomadas isoladas acertam ou passam ≥ 0,92, e a legenda mostra o texto certo.

## Cânone e pedido do usuário

- **A revelação acontece só neste capítulo:**
  - Aurin era uma guerreira humana;
  - o Avesso descia sobre Eldoria;
  - ela se tornou a Chama, a fronteira entre os dois mundos;
  - a espada ficou e hoje é Ignira;
  - Ignira confirma ("Aconteceu. Aurin se tornou a Chama.") e diz "Ela ainda espera.".
- **Sem divindade e sem explosão.** Nenhuma regra mágica nova; a memória guardada na luz de Ignira é registrada como cânone (extensão de "guarda a última brasa").
- **Não revelados:**
  - a mentira de Thessa (ela diz "Alguns. Agora não.", que é verdade, e vira o rosto no fim);
  - o Santuário Frio (o Santuário de Aurin não é visitado);
  - a decisão de Kael ("Então a Chama… é ela.", sem escolha);
  - as intenções do Arauto (citado só como consequência).
- **Personagens:** marcas preservadas; vozes da série.
- **Aurin:** aparência aprovada no storyboard; sem voz (falas de texto).
- **Thumbnail não gerado.** `poster.jpg` é o quadro de 79,0 s.
- **Lemo:** não foi modificado.

## Desvios e limitações (declarados)

- **Diferenças em relação ao storyboard aprovado,** feitas depois da leitura do `DEMO.md` (TREATMENT §13), sem mudar planos, falas nem desenho:
  - a cor da memória ficou presa à luz de Aurin, em vez de crescer até cobrir o quadro;
  - a trilha termina numa nota sustentada, em vez de trazer a banda de volta.
- **Teste "não é o demo de novo":** 4 aspectos diferem e 2 são parciais (abertura e assinatura). Contra os Caps. 5 e 6, os 6 diferem.
- **Validação com ffmpeg alternativo:** o ffmpeg BtbN preferido pelo validador oficial foi bloqueado pelo Controle de Aplicativo do Windows. A validação usou o fallback do próprio validador (ffmpeg 9.0.1 do PATH, o mesmo configurado no projeto). Ver `REBUILD.md`.
- **O gesto final de Thessa** é pequeno no plano geral: lê como "vira o rosto"; o detalhe da mão sobre o sol é sutil.
- **Cenas escuras de propósito:** as da cripta têm luma mínima de 18,1, acima do limite de 16.
- **Não houve audição humana nem do agente.** O som foi avaliado por medição, espectrograma e ASR (`audio-review.md`).

## Pendências do usuário

- Escutar em celular:
  - o sotaque e o "lh" das vozes multilíngues;
  - os silêncios reais (74–75 s e 90,8–92,2 s);
  - o Dó sustentado sob as narrações das cenas 9–10;
  - a respiração de Aurin.
- Inserir o `thumbnail.png` manualmente.
- Opcional: decidir se Aurin ganha voz em capítulos futuros.
