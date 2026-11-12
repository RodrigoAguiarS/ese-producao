# Revisão final — Capítulo 9: O Santuário Frio

Revisão do agente (Claude) em 2026-11-11, sobre `eldoria-capitulo-09.mp4` (115,0 s, 1080×1920, 30 fps, H.264 + AAC 48 kHz).

## O que foi conferido

| Item | Evidência | Resultado |
|---|---|---|
| Checks oficiais (integração da vinheta, layout, loudness, true peak, blackdetect, decodificação, ASR, SRT) | `validation/integration-checks.json`, `validation/technical-checks.json`, log `validate-*.log` | Todos aprovados: −16,0 LUFS, −3,4 dBTP, sem quadros pretos, 11 capítulos, voz × mix 0,997 no ASR. |
| Checks do episódio | `VALIDATION.md`, `validation/extra-checks.json` | Todos aprovados (formato, duração, cortes no meio compasso, stems, silêncios reais, técnicas no código, cor protegida, hashes da série dos Caps. 1–8, roteiro editável, provas atuais, determinismo, luma, poster). |
| O MP4 final, olhado | `stills/final/mp4-tile.jpg` (um quadro a cada 5 s, extraído do próprio MP4) | Confere com as provas: neve, subida, fachada com título, colunata, salão, janela vermelha, batalha com mensagens, salão de cima, close do braseiro, janela dividida, pergunta, vinheta. Nenhum quadro quebrado. |
| Poster | `poster.jpg` (53,4 s, plano-assinatura) | Extraído do MP4 final. |
| Revisão visual | `validation/visual-review.md` | Feita sobre as provas atuais; tiras não abertas uma a uma estão listadas lá. |
| Revisão sonora | `validation/audio-review.md` | Medições, espectrograma, ASR por fala e emulação exata do master. **Sem audição.** |
| Cânone | `TREATMENT.md` §0, `../eldoria-temporada/CONTINUIDADE.md` (seção Cap. 9) | A revelação (os guardiões queriam libertar Aurin) foi dita por Ignira, conforme a decisão do usuário; a escolha não foi resolvida; o Arauto aparece mudo (decisão do usuário no storyboard); nenhuma revelação nova sobre Thessa ou o Arauto. |
| Série | `BIBLIA.md`, `REFERENCIA-VISUAL.md` (hashes de `santuario.js`, `sheet9.js`, `ref/folha-santuario-cap9.jpg`), `CONTINUIDADE.md` | Atualizados. Os dezenove módulos anteriores continuam idênticos. |
| Entregáveis | MP4, `.srt` (32 legendas), `poster.jpg`, stems em `audio/`, `TREATMENT.md`, `FACTS.md`, `VALIDATION.md`, `CREDITS`, `REBUILD.md`, `ROTEIRO-EDITAVEL.md` (tempos reais), `episode.json`, código e adaptadores | Presentes. Thumbnail **não** gerado (pedido do usuário). |

## Ajustes tardios (depois da primeira revisão)

- **ASR final:** o primeiro master reprovou (o ASR do arquivo inteiro pulava falas curtas). Diagnóstico pela emulação exata do master e correção na mix (nivelamento por fala, música −21 dB, efeitos recalibrados); o resultado é sensível a frações de dB — detalhes em `audio-review.md`.
- **True peak:** −0,6 dBTP no primeiro arquivo final; agora limitador de picos na voz (−3,4 dBTP no arquivo final).
- Essas mudanças tocaram só o áudio: o vídeo silencioso foi reaproveitado (mesmos insumos visuais, revisão visual válida).

## Pendências humanas (não verificáveis por mim)

1. **Escutar no celular**: o coração de Kael, a alternância seca da cena 6, o abafado do Avesso, o motivo do Arauto no fim, os sotaques das vozes multilíngues (Brian em "Então guie", Thalita), o nivelamento por fala e o corte depois da pergunta.
2. **Inserir o thumbnail** (`thumbnail.png`).
3. Conferir se a aparição muda do Arauto ficou como queria (cena 11, 105,2–107,0 s).
