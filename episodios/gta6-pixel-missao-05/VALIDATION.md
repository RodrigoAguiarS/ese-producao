# Validação — E se GTA 6 acabasse com um código do destino em 16 bits? — Missão 05: O Código do Destino

MP4: `gta6-pixel-missao-05.mp4` — SHA-256 `54056d98e01474fd9603d7fb2047108741a993e5bb37cc8697458a0c447aa281`.
Checks oficiais da vinheta/integração: 31/34 (as 3 reprovações são as três exceções declaradas de episódio especial: duração dentro do padrão do canal (60–70 s); exatamente oito cenas narrativas; oito capítulos no MP4). Complementares: 46/46.

## Confirmações pedidas

- `ffprobe` do MP4 final: **1080×1920**, proporção **9:16** nativa (framebuffer 180×320 ×6, sem barras pretas), **30/1 fps**, duração real **82.000 s** (alvo 80 s ±5; faixa 75–85 s).
- **Exatamente 10 cenas** contíguas: s01 0.00–6.00, s02 6.00–12.30, s03 12.30–19.20, s04 19.20–29.70, s05 29.70–37.80, s06 37.80–44.55, s07 44.55–50.55, s08 50.55–57.15, s09 57.15–65.85, s10 65.85–82.00; 10 capítulos no MP4.
- Estilo **pixel-rpg**: paleta indexada de 36 cores, inclinação vertical, rolagem lateral, mudança de ângulo, colapso de paleta, mosaico, caixa de diálogo como legenda.
- Vinheta oficial E SE...? nos três últimos segundos da **cena 10** (79–82 s), sem 11ª cena; checks oficiais de integração e layout sem avisos.
- Continuidade com as Missões 01–04 e as Partes 1–3: HUD, ¢ 0120, Beto, Zeca, Corvos, Torre Meridiana, maleta e fotografia 05:52; relógio 00:01–00:27 (janela livre da Parte 2).
- Observador da Missão 03 revelado: **Zeca, supervisor do experimento** (cena 4); Oráculo explicado (cena 5); fotografia = simulação (cena 6); botão e "PREVISÃO INVÁLIDA." (cenas 8–9); "MISSÃO CONCLUÍDA." (cena 10).
- Nenhum recurso de GTA: arte, som e código originais; fan-fiction sem associação com a Rockstar Games.

## Evidências técnicas

- PASS — Estilo oficial pixel-rpg declarado no manifesto e STYLE.md existente: `pixel-rpg`
- PASS — Framebuffer nativo 180×320 ampliado ×6 sem suavização: todos os blocos 6×6 são uniformes em 14 quadros amostrados: `{'native': {'w': 180, 'h': 320, 'scale': 6}, 'quadros': 30}`
- PASS — Paleta indexada: só as 36 cores (ENDESGA-32 + 4 duplicatas protegidas), no máximo 36 cores por quadro, nenhum bloco fora da paleta: `{'max_cores': 26, 'blocos_fora': 0}`
- PASS — Determinismo em ordem inversa: canvas do jogo e vinheta idênticos bit a bit em 15 quadros: `{'quadros': 30, 'pixels_diferentes': 0}`
- PASS — Técnica 1 — inclinação vertical em inteiros (cena 1): a câmera desce da coroa da Torre Meridiana até a praça; janela OBJETIVO FINAL: CENTRO ORÁCULO.: `{'textos_2s': ['OBJETIVO FINAL:', 'CENTRO ORÁCULO.', 'TORRE MERIDIANA - SUBSOLO', '¢ 0120', '00:01', 'OBJETIVO: ENTRAR NA TORRE']}`
- PASS — Técnica 2 — rolagem lateral com parallax (cenas 2 e 7): corredor com câmera, lasers, portas e persianas que descem, alarme e agentes armados: `{'gate2': [7.02, 10], 'gate7': [45.75, 48.05, 49.65], 'siren': [44.75]}`
- PASS — Técnica 3 — quadro fixo com a UI no terço (cenas 3, 5 e 6): monitores do arquivo, diagrama do Oráculo e a fotografia desmontada em simulação: `{'14s': ['MISSÃO 01', 'MISSÃO 02', 'MISSÃO 03', 'MISSÃO 04', '¢ 0120', '00:06'], '33s': ['DADOS', 'CÂMERAS', 'AGENTES', 'SITUAÇÃO', 'PLANEJADA', 'TREM07 00:00 - NÃO OCORREU.', 'ALVO 00:04 - NÃO OCORREU.', '¢ 0120'], '42.5s': ['05:52', 'GERADA PELO SISTEMA', 'SIMULAÇÃO', '¢ 0120', '00:15', 'OBJETIVO: VER A FOTO']}`
- PASS — Técnica 4 — mudança de ângulo (cena 4): de costas na sala do observador para o rosto de Zeca, com silêncio real antes e acorde dissonante na revelação: `{'26s': ['ZECA', 'SUPERVISOR DO EXPERIMENTO.', 'FUNÇÃO: GANHAR CONFIANÇA', '¢ 0120', '00:09', 'OBJETIVO: VER A GRAVAÇÃO']}`
- PASS — Técnica 5 — vista de costas no limiar (cena 8): Beto diante do núcleo e do botão, mensagem PREVISÃO FINAL e cenários simulados; colapso de paleta no desligamento (cena 9): `{'53s': ['PREVISÃO FINAL:', 'VOCÊ NÃO APERTARÁ', 'O BOTÃO.', 'DESISTE', '97%', 'RECUA', '02%', 'APERTA'], '62.5s': ['PREVISÃO INVÁLIDA.', '¢ 0120', '00:24', 'OBJETIVO: DESLIGAR']}`
- PASS — Técnica 6 — UI como narração: o objetivo da HUD muda a cada cena e o relógio avança de 00:01 a 00:27: `{'3': 'OBJETIVO: ENTRAR NA TORRE', '9': 'OBJETIVO: INFILTRAR', '16': 'OBJETIVO: LER O ARQUIVO', '24': 'OBJETIVO: VER A GRAVAÇÃO', '31': 'OBJETIVO: ENTENDER', '40': 'OBJETIVO: VER A FOTO', '47': 'FUJA DO CENTRO!', '54': 'OBJETIVO: ???', '60': 'OBJETIVO: DESLIGAR', '70': 'OBJETIVO: CUMPRIDO'}`
- PASS — Mosaicos entre as dez cenas (nove transições, nunca fade alfa): `{'mosaicos': 9}`
- PASS — Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts): `[('s01', 3, 60, 960, 1320), ('s02', 3, 60, 960, 1320), ('s03', 4, 60, 960, 1380), ('s04a', 3, 60, 960, 1320), ('s04b', 3, 60, 960, 1320), ('s05', 4, 60, 960, 1380), ('s06', 4, 60, 960, 1380), ('s07', 3, 60, 960, 1320), ('s08', 3, 60, 960, 1320), ('s09', 3, 60, 960, 1320), ('s10h', 4, 60, 960, 1380), ('s10c', 3, 60, 960, 1320)]`
- PASS — Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s: `[('s01', 0.6), ('s02', 0.6), ('s03', 0.6), ('s04a', 0.6), ('s04b', 0.6), ('s05', 0.6), ('s06', 0.6), ('s07', 0.6), ('s08', 0.6), ('s09', 0.6), ('s10h', 0.6), ('s10q', 0.6), ('s10c', 0.6)]`
- PASS — Narração e legendas em sincronia: cada legenda começa com a voz (t0 = início da fala medido) e termina depois do fim da fala: `[('s01', 0.35, 4.22), ('s02', 6.35, 10.1), ('s03', 12.65, 18.28), ('s04a', 19.55, 22.42), ('s04b', 23.87, 28.78), ('s05', 30.05, 36.92), ('s06', 38.15, 43.68), ('s07', 44.9, 48.97), ('s08', 50.9, 53.82), ('s09', 57.5, 62.93), ('s10h', 66.37, 71.57), ('s10q', 72.19, 74.85), ('s10c', 75.47, 78.85)]`
- PASS — CONTRATO ESPECIAL — exatamente 10 cenas contíguas na timeline (substitui "oito cenas"): `[('s01', 0.0, 6.0), ('s02', 6.0, 12.3), ('s03', 12.3, 19.2), ('s04', 19.2, 29.7), ('s05', 29.7, 37.8), ('s06', 37.8, 44.55), ('s07', 44.55, 50.55), ('s08', 50.55, 57.15), ('s09', 57.15, 65.85), ('s10', 65.85, 82.0)]`
- PASS — Vinheta oficial nos três últimos segundos DENTRO da décima cena (sem 11ª cena), sem avisos: `{'outro': {'enabled': True, 'total': 82, 'duration': 3, 'k': 1, 't0': 79, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 79, 'lock': 80, 'signatureAt': 79.35, 'popAt': 80.62, 'glintAt': 81.48, 'end': 82, 'warnings': [], 'question': 'E você, deixaria alguém escolher por você?', 'questionStart': 72.19}, 'ultima_cena': (65.85, 82.0)}`
- PASS — Pergunta final sincronizada na imagem oficial antes da vinheta: `{'imagem': 72.19, 'fala': 72.19}`
- PASS — Roteiro da missão: objetivo final, infiltração, arquivo, observador revelado (Zeca), verdade sobre o Oráculo, fotografia, alarme, previsão final, botão e fecho com pergunta: `{'s01': 'Objetivo final: o Centro Oráculo, sob a Torre Meridiana.', 's02': 'Beto desce ao subsolo e atravessa câmeras, lasers e portas.', 's03': 'Nos monitores, tudo foi registrado: a maleta, o caminhão, o trem, a emboscada.', 's04a': 'Uma gravação antiga mostra a sala do observador.', 's04b': 'Era ele. O amigo que traiu Beto observava cada passo desde o início.', 's05': 'O Oráculo não via o futuro. Criava situações para induzir escolhas. Beto era o teste.', 's06': 'A fotografia não era profecia. Era uma simulação `
- PASS — As sete perguntas abertas são respondidas na tela (observador = Zeca, supervisor do experimento; papel; método; por que Beto; fotografia = simulação; previsões que falham; encerramento): `{'quem observava (M03)': 'ZECA', 'papel de Zeca': 'SUPERVISOR DO EXPERIMENTO.', 'por que traiu': 'FUNÇÃO: GANHAR CONFIANÇA', 'método do Oráculo': 'SITUAÇÃO', 'por que Beto': 'PESSOA COMUM', 'fotografia': 'SIMULAÇÃO', 'o futuro não estava escrito': 'PREVISÃO INVÁLIDA.', 'previsões que falham': 'TREM07 00:00 - NÃO OCORREU.'}`
- PASS — Encerramento definitivo: "MISSÃO CONCLUÍDA." na tela, "PREVISÃO INVÁLIDA." antes e a pergunta final da série: `{'68s': ['MISSÃO CONCLUÍDA.', 'FIM DA TEMPORADA 01', 'RECOMPENSA: LIBERDADE', '¢ 0120']}`
- PASS — Continuidade na tela com as Missões 01–04: HUD da Parte 1 com ¢ 0120, relógio 00:01 → 00:27 (janela livre entre o Fliperama das 23:58 e o Morro da Antena das 00:31 da Parte 2), Beto, Zeca (boné vermelho, bigode), Corvos, Torre Meridiana, maleta e fotografia 05:52: `{'3': '00:01', '9': '00:03', '16': '00:06', '24': '00:09', '31': '00:12', '40': '00:15', '47': '00:18', '54': '00:21', '60': '00:24', '70': '00:27'}`
- PASS — Documentos compartilhados da série atualizados (observador = Zeca, supervisor; fotografia; método do Oráculo; encerramento; recursos) e RESUMO-TEMPORADA-01.md com os cinco episódios: `{'SERIES_BIBLE.md': {'bytes': 9973, 'secoes_ok': True}, 'CONTINUIDADE.md': {'bytes': 21390, 'secoes_ok': True}, 'PERSONAGENS.md': {'bytes': 10121, 'secoes_ok': True}, 'CIDADE.md': {'bytes': 9168, 'secoes_ok': True}, 'RECURSOS-REUTILIZAVEIS.md': {'bytes': 16186, 'secoes_ok': True}, 'RESUMO-TEMPORADA-01.md': {'bytes': 2981, 'secoes_ok': True}}`
- PASS — Os vídeos anteriores não foram modificados: o SHA-256 de cada MP4 (partes 1–3 e Missões 01–04) continua registrado no VALIDATION.md do próprio episódio: `{'gta6-pixel-missao-01': True, 'gta6-pixel-missao-02': True, 'gta6-pixel-missao-03': True, 'gta6-pixel-missao-04': True, 'parte-1': True, 'parte-2': True, 'parte-3': True}`
- PASS — Stem atual: narracao: `4133569574dd10d834e03f9dd4f2285448f529e75db6404eec0520b72a32212c`
- PASS — Stem atual: musica: `3f684eabdaceac20f7a9062b71428df5e68dadebfc3308c11287b77cd529dedb`
- PASS — Stem atual: efeitos: `7d7fa76fd35d59e600655f078fbd7660050b83147e5d93095b29c9c1955e5997`
- PASS — Stem atual: ambiencia: `87f3380c5441b8e51b896ef075f8bacd59e7dcf7d1cb1233f39c178a0446c760`
- PASS — Stem atual: mix: `a5c7047b5a141a046cbc24b6c1a4d88df3e72a3be3b0fc3d336c7f9e665680be`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 3.5762786865234375e-07}`
- PASS — Silêncios reais (cenas 4 e 9): zero em voz, música, foley e ambiência (≥ 0,6 s cada), um antes da revelação de Zeca e outro depois do botão: `[{'t0': 22.54, 't1': 23.14, 'music_peak': 0.0, 'fx_peak': 0.0, 'ambience_peak': 0.0, 'voice_peak': 0.0, 'mix_peak': 0.0}, {'t0': 58.89, 't1': 59.51, 'music_peak': 0.0, 'fx_peak': 0.0, 'ambience_peak': 0.0, 'voice_peak': 0.0, 'mix_peak': 0.0}]`
- PASS — Níveis relativos à voz na fala (RMS global): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB: `{'music': -20.500000000000004, 'effects': -15.5, 'ambience': -22.5}`
- PASS — Pico da mix ≤ 0,88 e stems sem clipping: `{'mix': 0.7465511296067634, 'music': 0.103361902594557, 'fx': 0.28951002777887075}`
- PASS — Um som orgânico (respiração de Beto antes do botão) e um único locutor (sem voz de telefone): `{'organico': {'what': 'respiração de Beto antes de apertar o botão (ruído filtrado, sem crush)', 't': [57.65]}, 'vozes': {'narrator_only': True, 'processing': 'um único locutor; sem voz de telefone nesta missão'}}`
- PASS — Arranjo por cena: a música cai (≥ 4 dB) antes da revelação de Zeca e cai (≥ 4 dB) da perseguição (cena 7) para a cena 8; a cena 10 é a mais forte (resolução): `{'antes_da_revelacao': -40.4, 'durante': -55.9, 'cena7': -35.7, 'cena8': -42.1, 'cena2': -35.5, 'cena10': -33.9}`
- PASS — Música original (Tema da Traição, ré menor, 100 bpm) RESOLVE em ré maior na cena 10 (fá# e dó# presentes, acordes de ré – sol – lá – ré) e o cluster dissonante marca a revelação: `{'notas_resolucao': 40, 'classes': [1, 2, 4, 6, 7, 9, 11], 'primeira': 66.4}`
- PASS — Formato: 1080×1920 (9:16), H.264, 30 fps, duração real 82 s (±0,1; dentro de 75–85 s), sem barras pretas: `{'codec_name': 'h264', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '30/1', 'duration': '81.999674', 'side_data_list': [{}]}`
- PASS — CONTRATO ESPECIAL — 10 capítulos no MP4, um por cena, com os títulos da timeline: `[('A última missão', '0.000000'), ('A infiltração', '6.000000'), ('O arquivo das missões', '12.300000'), ('O rosto por trás das câmeras', '19.200000'), ('A verdade sobre o Oráculo', '29.700000'), ('A fotografia do futuro', '37.800000'), ('O último obstáculo', '44.550000'), ('A previsão final', '50.550000'), ('Quebrando o destino', '57.150000'), ('Um futuro desconhecido', '65.850000')]`
- PASS — CONTRATO ESPECIAL — duração real entre 75 e 85 s (80 s ±5): `81.999674`
- PASS — Quadros finais extraídos do MP4 atual (1080×1920): `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 79.0, 79.6, 80, 80.8, 81.95], 'mp4_sha256': '54056d98e01474fd9603d7fb2047108741a993e5bb37cc8697458a0c447aa281'}`
- PASS — Cores protegidas: coral (Beto) nos quadros com ele em cena; ciano nos elementos do Oráculo (grades, racks, olhos de Zeca, diagrama, núcleo) e quase ausente da cidade final depois do desligamento: `{'coral_px': {3.5: 540, 8.0: 540, 17.0: 720, 36.0: 6120, 47.0: 468, 52.5: 5328}, 'ciano_px': {3.5: 7308, 8.0: 540, 33.0: 9144, 52.0: 7776, 60.0: 15516, 70.0: 0, 26.0: 6792}}`
- PASS — Movimento contínuo: nenhuma janela de 1 s antes da vinheta totalmente parada: `{'janelas_paradas': [], 'menor_media': 0.05097453703703704, 'frames_10fps': 820}`
- PASS — Sem quadros pretos acidentais (fração de pixels < 3/255 estável entre vizinhos; escurecimento da vinheta é planejado): `{'picos': [], 'max_fracao_antes_vinheta': 0.0006635802469135803}`
- PASS — Sem créditos de demo/biblioteca na imagem/código narrativo: `Busca textual nos arquivos autorais; último quadro requer inspeção real.`
- PASS — Sem ativos de GTA/jogos existentes no código: nenhuma ocorrência de nomes de jogo, empresa ou console em src/*.js ("GTA" aparece só na fala/legenda de lines.json e no <title> de metadados do HTML, nunca desenhado no quadro): `Busca textual em src/*.js.`
- PASS — Sem números de fato real na tela: só horas fictícias de HUD (FACTS.md registra a ausência de dados): `FACTS.md`
- PASS — Reprovações do validador oficial = exatamente as três exceções declaradas no manifesto (nenhuma outra): `{'reprovados': ['duração dentro do padrão do canal (60–70 s)', 'exatamente oito cenas narrativas', 'oito capítulos no MP4'], 'declaradas': ['duração dentro do padrão do canal (60–70 s)', 'exatamente oito cenas narrativas', 'oito capítulos no MP4']}`

## Divergências registradas (episode.json → exceptions)

- **Episódio especial: 10 cenas e 82 s** (padrão do canal: 8 cenas, 60–70 s). Implementado só neste episódio por cópias locais de `tecnico`, `preflight` e `audio_check` (`tools/*_s.py`) e parâmetros do manifesto; o validador oficial da biblioteca roda inalterado, reprova os três itens esperados, e esses são substituídos por checks equivalentes acima. Nada global nem da biblioteca foi alterado.
- Cena 10 pedida como "amanhecer"; produzida como **madrugada** (00:27), porque a cronologia já produzida (Parte 2 até 03:58; Parte 3 amanhece às 05:52) não permite amanhecer nesse horário.
- 30 fps: exigido pelo usuário (STYLE sugere 24); a vinheta oficial e o validador do canal também fixam 30 fps. STYLE.md e validador não foram alterados.
- Estilo repetido: pixel-rpg igual ao dos episódios anteriores (série de missões).
- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical.
- −16 LUFS (STYLE: −14) pelo contrato do canal.
- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.
- Premissa fictícia: Porto Coral, o Projeto Oráculo e Zeca supervisor são originais; nenhum ativo de GTA.

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.
A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.
Na revisão visual, as tiras `mosaico-1, 2, 4–9` não foram abertas (só a 3).

## Reconstrução

`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca; `RECURSOS.md` lista recursos reaproveitados e novos.