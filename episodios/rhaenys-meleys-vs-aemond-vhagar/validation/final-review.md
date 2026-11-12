# Revisão final — Rhaenys e Meleys vs. Aemond e Vhagar

Revisão do agente em 2026-11-09 sobre o arquivo entregue `rhaenys-meleys-vs-aemond-vhagar.mp4`: 105 s, 1080×1920, 30 fps, H.264 e AAC 48 kHz.

## O que foi inspecionado

- O MP4 masterizado, quadro a quadro em grades (`validation/final/mp4-cada-3,5s.jpg`, a cada 3,5 s; `mp4-final.jpg`, de 100,5 a 105 s a 2 fps):
  - legendas na fita, legíveis e fora da coluna de ícones;
  - título cromado em 6,7–10 s;
  - pergunta com destaque amarelo antes da vinheta;
  - vinheta oficial completa (logotipo, INSCREVA-SE, sino) com último quadro estável.
- Checks oficiais (`validation/integration-checks.json`, 34/34) e do episódio (`validation/extra-checks.json`, todos aprovados), com a evidência medida de cada um.
- Transcrições finais (`validation/full-transcriptions.json`).
- As revisões visual e sonora deste episódio e suas limitações.

## Resultado

- **Formato e duração:** 10 cenas cortadas no compasso; vinheta em 102–105 s, dentro da duração.
- **Áudio:** −16,2 LUFS, true peak −1,1 dBTP; nenhum quadro preto (luma média mínima 24,8).
- **Legendas:** sincronizadas (desvio máximo de 0,005 s).
- **Fala:** termina 3,25 s antes da assinatura. ASR: voz 0,997 e mix × voz 0,963.
- **Pedido do usuário:**
  - combate aéreo em 10 cenas, na progressão pedida;
  - escala de Vhagar ≈ 3,4× a de Meleys, fixa no rig;
  - Meleys mais ágil (0,3 s para mudar de direção, contra 1,5 s de Vhagar);
  - narração mínima (6 falas, 18 s) e só som original;
  - amostra validada pelo usuário antes da produção.

## Limitações e pendências

1. **Escuta:** não houve audição. A mix precisa ser ouvida num celular antes de publicar (timbre dos rugidos sintetizados, calmaria, J-cut).
2. **ASR:** a mix contém uma palavra fantasma ("Rainha Vermelha" sobre o grito da mordida, 82,6 s), que é rugido e não fala. O check passa.
3. **Vinheta:** a assinatura está 3,5 dB abaixo do padrão do componente (parâmetro oficial `level_db=-11.5`). O master normaliza em modo dinâmico porque o LRA da mix (≈ 17) passa do alvo de 7.
4. **Desenho:** dragões mais simples que os cels pintados à mão do demo; crista de Vhagar com aparência de papel nos planos próximos; nuvens grandes perto da câmera às vezes viram disco com borda acesa. Rhaenys não aparece soltando as correias no 3D, só no retrato de 95 s.
5. **Direitos:** uso dos personagens por declaração do usuário; a licença não foi verificada (CREDITS, FACTS).
6. **Fontes:** a pesquisa veio de recaps e resumos; as páginas da AWOIAF recusaram leitura direta (FACTS).

Com a pendência 1 em aberto, a entrega está tecnicamente validada, mas não deve ser considerada aprovada para publicação antes da escuta.
