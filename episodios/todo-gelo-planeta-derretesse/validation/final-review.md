# Revisão final — todo-gelo-planeta-derretesse

Inspeção do agente sobre o MP4 final, `validation/technical-checks.json`, `validation/full-transcriptions.json` e quadros extraídos do próprio arquivo (`stills/final/final-check.jpg`).

## Resultado técnico
- Verificadores oficiais: 34 de 34. Complementares: 34 de 34.
- 1080×1920, 30 fps, H.264, AAC 48 kHz, 90,0 s, oito cenas, vinheta oficial nos últimos 3 s.
- −16,0 LUFS, −1,6 dBTP. Sem quadro preto. Legendas com desvio máximo de 0,009 s em 16 falas.
- Mix pós-AAC comparada à voz isolada: 0,990. Voz isolada comparada ao roteiro: 0,965.
- Check "chamada final (convite)": este episódio não tem convite falado (termina na pergunta, como os anteriores); o teste passa sem exercer essa condição.

## Observações reais
Quadros do MP4 conferidos: cenas 2, 3, 4, 6, 7 e vinheta final. Rótulos legíveis; logotipo e botão presentes; o "FLUTUA" não fica mais atrás da legenda. Folha de contato e tiras: ver `validation/visual-review.md`.

## Limitações que permanecem
1. **Nenhuma audição humana ocorreu.** Ouvir antes de publicar, de preferência em celular.
2. O ASR da mix final ouviu "corpos" onde a voz diz "portos" (S3A), "ditorais" em "litorais" (S8A), "mandesais" em "manguezais" (S7A), "potético" em "hipotético" (S1B). Pode ser erro do reconhecedor; só a escuta decide. Depois de reduzir efeitos na cena 3, "baixas" voltou a ser reconhecido, mas "portos" não.
3. Fonte Bahnschrift, por falta da Jost na biblioteca.
4. Parte das fontes científicas foi lida só por trecho de busca; o alcance de cada uma está em `FACTS.md`.
5. Mapas e relevo são esquemáticos, indicados na tela.
6. A avaliação visual é do agente; a estética final é do usuário.
