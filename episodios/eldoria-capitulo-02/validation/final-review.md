# Revisão final — Capítulo 2 (entrega)

## O que inspecionei no arquivo final

- **Quadros do próprio MP4:** extraí 21 quadros de `eldoria-capitulo-02.mp4` com FFmpeg (1, 6,5, 13, 17,5, 24, 35, 41, 45, 52, 59, 62, 66,7, 69,8, 71,6, 76,1, 79,5, 86, 90,8, 95, 99 e 104,5 s → `stills/final/mp4-sheet.jpg`) e vi todos nesta sessão. Batem com as provas:
  - olhos no escuro; Odrin e Kael na ponte com o retrato e a janela de GRUPO;
  - Kael na trilha do mapa; portal com o título;
  - floresta com cogumelos acesos; Iros e "Não toque nas runas!"; a inclinação da árvore; Nara no galho e "Nem mais um passo.";
  - a escuridão com os cogumelos apagados;
  - o lobo crescendo e rosnando;
  - batalha: "NOVOS ALIADOS!", "SOMBRA PRESA!" com o círculo, −14, "IGNIRA!" com a dissolução;
  - o disco de pedra queimando em ouro;
  - a runa vista de cima com o ouro nos sulcos;
  - seis chamas com a caixa de ouro de Ignira; cinco cinzentas e a sexta em ouro na pergunta da narração;
  - a pergunta da vinheta com o disco e os três abaixo;
  - logotipo e INSCREVA-SE estáveis no fim.
- **Checks oficiais** (`validation/integration-checks.json`, `technical-checks.json`): todos aprovados.
  - Formato e duração: 1080×1920, 30 fps, H.264, AAC 48 kHz, 105,000 s; 10 cenas e 10 capítulos.
  - Vinheta: t0 = 102 s; decodificação integral; **blackdetect sem quadro preto**.
  - Áudio: **−16,0 LUFS**, **TP −1,2 dBTP**. A assinatura da vinheta fica a −16,1 dBFS contra fala p95 de −13,1 dBFS; a voz termina 2,43 s antes da assinatura.
  - Legendas: sincronizadas (desvio máximo 0,010 s em 14/14).
  - Encerramento: pergunta visível antes da vinheta; último quadro estável com logotipo e botão; zonas do Shorts limpas.
- **Checks do episódio** (`VALIDATION.md`, `validation/extra-checks.json`): 25/25. Incluem:
  - silêncio digital em 55,3–55,9 e 88,0–88,5 s;
  - motor e personagens da série idênticos ao Capítulo 1 por hash;
  - match cut calculado (94, 151) em ouro nas cenas 1 e 10;
  - determinismo; luma mínima 25,2 em 3150 quadros; provas atuais por hash;
  - nenhum thumbnail gerado.
- **ASR final** (`validation/full-transcriptions.json`): similaridade 0,993 (voz) e 0,992 (mix × voz).
  - **Nenhuma palavra fora das janelas de fala**: o master dinâmico (LRA 14,6 na mix) não fez o reconhecedor inventar falas nos trechos quietos nem na vinheta.
  - Divergências conferidas contra o roteiro e as tomadas:
    - "aguardiando a floresta" (a guardiã da floresta), na voz e na mix; a palavra crítica "Nara" está correta;
    - "herdeu" (ergueu), só na mix; a voz isolada sai "ergueu e Ignira";
    - "Aurim" (Aurin);
    - "eu levou" na voz isolada e "abaixo" na mix (baixo);
    - "oferia" (o feria).
  - São erros típicos do modelo `small`; o texto da legenda desambigua.
- **Assinatura LemoLab:** `grep` não encontra nada no projeto.

## Narrativa, cânone e continuidade

- **Progressão do brief:** os 10 passos do brief estão nas 10 cenas, na ordem pedida (partida, chegada, exploração, encontro com o estudioso das runas, apresentação da guardiã arqueira, sinais, lobo sombrio, batalha a três, runa ancestral, Seis Chamas e gancho para o Capítulo 3).
- **Nomes:** por decisão do usuário, os personagens do brief (Lyra e Thorne) aparecem com os nomes da bíblia, **Iros** e **Nara**.
- **Seis Chamas:** "a de Aurin era a última de seis", escolha do usuário. A pergunta aberta (quem apagou as outras cinco) é o gancho.
- **Ciência:** nenhuma afirmação científica (exceção da série); `FACTS.md` declara tudo como ficção.
- **Material da temporada atualizado:**
  - `../eldoria-temporada/BIBLIA.md`: Floresta dos Esquecidos, papéis de Nara e Iros, regra da luz azul, arco, profecia na forma da v2, §9 Seis Chamas;
  - `CONTINUIDADE.md`: correção da v2 do Capítulo 1 e entrada completa do Capítulo 2;
  - `REFERENCIA-VISUAL.md`: `grupo.js`, `sheet2.js` e duas folhas novas, com hashes.

## Estilo e originalidade

Técnicas do STYLE visíveis: degraus de tabela com o quadro parado, cor protegida com match cut, chamas que morrem por troca de índices, encounter swirl, mosaico, inclinação em pixels inteiros, batalha com UI como narração, fachos em xadrez e caixa digitada.

Teste dos seis aspectos (TREATMENT §13):
- contra o demo: 5 diferem e 1 é parcial;
- contra o Capítulo 1: 4 diferem e 2 são parciais (motor, personagens e motivo compartilhados por regra da série; nenhuma composição reaproveitada).

## Limitações e pendências (não escondidas)

1. **Nenhuma audição humana.** A mix foi avaliada só por medições, espectrograma e ASR. Recomendo ouvir no celular antes de publicar, em especial:
   - "a guardiã da floresta" (l05), que o ASR ouviu como "aguardiando";
   - o rosnado e o rugido do lobo;
   - os blips de texto de Iros e Nara;
   - a voz de Ignira com eco;
   - o equilíbrio da batalha.
2. Os menus de comando da batalha ficam ~1 s e foram excluídos da contagem de leitura (decisão em TREATMENT §15 e na revisão visual).
3. Personagens de 28 px ficam pequenos na batalha e na vista de cima; as chamas mortas da runa medem 36 px na tela.
4. As vozes são do Edge TTS (serviço online, termos da Microsoft); ver `CREDITS`.
5. `thumbnail.png` não foi gerado, a pedido do usuário. `poster.jpg` (quadro de 93,5 s) é entregue por exigência dos guias.
