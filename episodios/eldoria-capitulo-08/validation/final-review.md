# Revisão final — Capítulo 8 (A Mentira de Thessa)

## Arquivo entregue
- `eldoria-capitulo-08.mp4`: 1080×1920, 30 fps, H.264, 115,0 s, 11 cenas (cortes 0·9·19·29·39·48·62·72·81·91·100), vinheta oficial em 112 s.
- `eldoria-capitulo-08.srt` (32 legendas, tempos = roteiro ±1 ms), `poster.jpg` (57,2 s: os pedaços e o rasgo), stems em `audio/`, `ROTEIRO-EDITAVEL.md` (tempos reais), `TREATMENT.md`, `FACTS.md`, `VALIDATION.md`, `CREDITS`, `REBUILD.md`, `storyboard/`.
- Thumbnail **não** gerado (pedido do usuário).

## Checks
- **Oficiais** (`validation/technical-checks.json`, `validation/integration-checks.json`): 34/34. Inclui:
  - −16,0 LUFS; true peak −1,3 dBTP;
  - decodificação integral e blackdetect sem falhas;
  - legendas sincronizadas (desvio máximo 0,010 s);
  - narração termina 2,2 s antes da assinatura;
  - logotipo e INSCREVA-SE no último quadro;
  - zonas do Shorts limpas;
  - ASR da mix termina na pergunta (110,06 s).
- **Complementares** (`validation/extra-checks.json`, 24/24):
  - técnicas do estilo no código;
  - ouro só na brasa no geral final, medido no framebuffer;
  - os 17 módulos da série idênticos aos dos Caps. 1–7;
  - determinismo;
  - luma mínima 18,8 em 3.450 quadros;
  - silêncios reais;
  - roteiro editável completo.
- **ASR final:** voz isolada 0,997; mix pós-AAC 0,98, com todas as falas corretas. Divergências de grafia: "Cael" e "Auryn" (nomes) e "pressa" por "presa" (homófono próximo; a legenda desambigua).

## Inspeção do MP4 final
- Quadros extraídos do próprio MP4 em 33,0 / 57,2 / 98,4 / 109,0 / 114,5 s (`stills/final/rev/`):
  - a mentira no quadro escurecido com a caixa "Não.";
  - a folha com o rasgo e "Queriam salvar alguém.";
  - THESSA no topo da janela de grupo com a mensagem;
  - a pergunta sobre o vale escuro, com as montanhas no alto e os quatro na crista;
  - o último quadro da vinheta.
- As provas (`contact-sheet.jpg`, `style-proof.jpg`, 20 tiras e `comparacao.jpg`) foram inspecionadas na revisão visual; o render final usa o mesmo código e a mesma timeline (hash das fontes igual ao `proof-index.json`).
- **Não houve visualização em tempo real com som pelo agente** (sem saída de áudio).

## Ajustes desta rodada (registrados no TREATMENT §15 e no audio-review)
- Áudio:
  - falas iros2, iros4 e nara2 reescritas por ASR ou duração;
  - âncoras e o corte 4→5 (39 s) ajustados às tomadas reais.
- Imagem:
  - escuridão das cenas da cripta aliviada em um degrau;
  - mensagem THESSA GUIA O GRUPO antecipada (readcheck).
- Fim da mix:
  - o check oficial reprovou três vezes porque o ASR do arquivo masterizado inventava uma fala ("Legendas pela comunidade Amara.org") sobre os sinos da assinatura;
  - a causa foi achada pela emulação exata do master: música e ambiência por baixo da vinheta;
  - correção: música e ambiência cortam logo depois da pergunta; sob a vinheta fica só a assinatura oficial;
  - o pico do papel rasgando foi limitado.

## Cânone e continuidade
- `../eldoria-temporada/CONTINUIDADE.md` ganhou a seção do Cap. 8:
  - a mentira única de Thessa já aconteceu;
  - o sol de centro vazio é o sinal da família dela;
  - o apagamento foi planejado;
  - Thessa guia o grupo;
  - a trilha dos guardiões leva ao norte.
- `BIBLIA.md` registra o **cânone de bastidor decidido pelo usuário**: a pessoa que os guardiões queriam salvar é **Aurin**. Não é revelado em cena; revelar no Cap. 9.
- `REFERENCIA-VISUAL.md` registra `serie/registros.js`, `serie/sheet8.js` e `ref/folha-registros-cap8.jpg`, com hashes.
- Não antecipado: a batalha do Cap. 9, o interior do Santuário no presente e o destino de Aurin. Ignira não fala.

## Pendências do usuário (limitações declaradas)
- **Escutar em celular:**
  - o corte da música logo depois da pergunta (pode soar seco);
  - a trompa com a nota falsa;
  - o bitonal da cena 7;
  - o papel rasgando;
  - o sotaque de Iros em "Lua vermelha" (o ASR ouve "glua").
- Inserir o thumbnail manualmente.
