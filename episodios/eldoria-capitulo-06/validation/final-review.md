# Revisão final — Capítulo 6 (A Coroa de Vidro)

Data: 2026-11-10. Revisor: agente (Claude).

## Arquivo final inspecionado

- **`eldoria-capitulo-06.mp4`:** 1080×1920, 30 fps, H.264 + AAC 48 kHz, 110,0 s, 11 cenas, vinheta oficial em 107 s.
  - Medido no próprio MP4 com `ebur128`: **−16,0 LUFS**, pico **−1,3 dBFS**, LRA 5,9 LU.
  - Nenhum quadro com luma média < 16 (mínimo 24,7 em 3.300 quadros).
- **Quadros extraídos do MP4** (`stills/final/mp4/mp4.jpg`: 5; 40,5; 61,2; 73,4; 84,6; 100,8; 108,5 s), vistos pelo agente:
  - título, forja de Odrin, golpe na ponte, o Arauto revelado, "NÃO SE DESFEZ!", a caixa muda de Ignira e a vinheta;
  - a codificação não introduziu artefatos visíveis no pixel art escalado ×6.
- **Checks oficiais e complementares:** todos aprovados (`validation/technical-checks.json`, `validation/integration-checks.json`, `validation/extra-checks.json`, `VALIDATION.md`).
- **ASR final** (`validation/full-transcriptions.json`): voz isolada e mix pós-AAC dão o mesmo texto.
  - "Ignira", "Arauto Rubro", "Vau-do-Ferro", "Odrin", "forjas" e "fendas" foram reconhecidos.
  - Diferenças só em átonos ("há", "em"), em "céu de" → "seu de" e em "sangrava" → "sandrava", todas já presentes nas tomadas isoladas.
  - Nenhuma fala inventada nos silêncios nem depois da pergunta.
- **Legenda `eldoria-capitulo-06.srt`:** 28 falas; a caixa muda de Ignira fica de fora, por decisão de direção.

## Conferência com o brief e o cânone

- As 11 cenas seguem os 11 itens da progressão do brief.
- Vau-do-Ferro aparece com a identidade do Cap. 1. Odrin (vivo, com tipoia, Cap. 2) e Lia aparecem em cena, sem voz.
- O Arauto: primeira aparição com coroa de vidro; distinto dos Rasgados (contorno parado, sem os dois olhos vermelho-claro). Não fala, não ataca, não gesticula. Origem e objetivo ficam sem resposta.
- O ouro não o desfaz; Ignira fica em silêncio.
- **Não revelados:** Aurin (Cap. 7) e a família de Thessa (Cap. 8).
- Cor protegida medida por índice; nenhum poder novo; nenhuma composição copiada dos capítulos anteriores. Os módulos da série estão intactos (hash).
- Thumbnail não gerado; a biblioteca Lemo não foi tocada.
- Continuidade e referência atualizadas em `../eldoria-temporada/`:
  - `CONTINUIDADE.md` (seção do Cap. 6);
  - `REFERENCIA-VISUAL.md` (`coroa.js`, `sheet6.js`, folhas 9 e 10, com hashes);
  - `BIBLIA.md` (Arauto, arco, motivo do Arauto).

## Ajustes tardios

Ver TREATMENT §15: três falas reescritas por causa do ASR, âncoras, janelas e caixa muda por readcheck, blips de texto reduzidos e refinos de cenário. Todos foram feitos **antes** das revisões visual e sonora e do render.

## Pendências e limitações (do usuário)

- **Escuta humana não realizada:** o agente não ouve áudio. Fica para o usuário, de preferência no celular:
  - o equilíbrio da mix;
  - o sotaque das vozes multilíngues (Kael e Iros lendo pt-BR);
  - o sino de vidro do Arauto;
  - os dois silêncios reais, incluindo os 2,25 s da caixa de Ignira.
- **Avisos de balanço** documentados em `validation/audio-review.md`: efeitos a −18,9 dB e ambiência a −24,9 dB em relação à voz, ligeiramente abaixo das referências, por decisão de inteligibilidade.
- **`thumbnail.png`:** será adicionado manualmente pelo usuário.
