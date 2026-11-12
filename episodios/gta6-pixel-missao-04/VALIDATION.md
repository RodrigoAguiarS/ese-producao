# Validação — E se GTA 6 tivesse uma traição em 16 bits? — Missão 04: Traição na Cidade

MP4: `gta6-pixel-missao-04.mp4` — SHA-256 `5e285fa7d264c7d1c7722bbef9f3f41518caa464539d2ec5208ef8e42207d43b`.
Checks oficiais da vinheta/integração: 34/34. Complementares: 38/38.

## Confirmações pedidas

- `ffprobe` do MP4 final: **1080×1920**, proporção **9:16** nativa (framebuffer 180×320 ×6, sem barras pretas), **30/1 fps**, duração real **64.000 s** (alvo 64 s). O MP4 da Missão 03 foi medido antes com `ffprobe`: h264, 1080×1920, SAR 1:1 / DAR 9:16, 30/1 fps, 64,000 s.
- Oito cenas narrativas contíguas: s01 0.00–6.00, s02 6.00–13.20, s03 13.20–19.65, s04 19.65–27.60, s05 27.60–33.45, s06 33.45–39.75, s07 39.75–44.25, s08 44.25–64.00.
- Estilo **pixel-rpg** (16-bit Pixel RPG): paleta indexada de 36 cores, rolagem lateral com parallax, mapa de cima, mosaico, caixa de diálogo como legenda.
- Vinheta oficial E SE...? nos três últimos segundos da cena 8 (61–64 s), checks oficiais de integração e layout.
- Continuidade: continua após a Missão 03 (23:39); Zeca (já cadastrado) revelado como agente do Oráculo; relógio 23:40–23:56, antes do Fliperama da Parte 2; HUD e ¢ 0120 preservados.
- Nenhum recurso de GTA: arte, som e código originais; fan-fiction sem associação com a Rockstar Games.

## Evidências técnicas

- PASS — Estilo oficial pixel-rpg declarado no manifesto e STYLE.md existente: `pixel-rpg`
- PASS — Framebuffer nativo 180×320 ampliado ×6 sem suavização: todos os blocos 6×6 são uniformes em 14 quadros amostrados: `{'native': {'w': 180, 'h': 320, 'scale': 6}, 'quadros': 23}`
- PASS — Paleta indexada: só as 36 cores (ENDESGA-32 + 4 duplicatas protegidas), no máximo 36 cores por quadro, nenhum bloco fora da paleta: `{'max_cores': 31, 'blocos_fora': 0}`
- PASS — Determinismo em ordem inversa: canvas do jogo e vinheta idênticos bit a bit em 15 quadros: `{'quadros': 23, 'pixels_diferentes': 0}`
- PASS — Técnica 1 — quadro fixo com a UI no terço de cima (cena 1): janela do dispositivo PREVISÃO 003 / ALVO SERÁ ELIMINADO. com a câmera de segurança que vira para Beto; e a ligação de Zeca com retrato e minimapa (cena 2): `{'textos_3s': ['PREVISÃO 003', 'ALVO SERÁ ELIMINADO.', 'MISSÃO 04 · 00:04', '¢ 0120', '23:40', 'OBJETIVO: ACHAR ZECA'], 'textos_10s': ['ZECA', 'TELEFONE', 'P', '¢ 0120', '23:41', 'OBJETIVO: IR À GARAGEM']}`
- PASS — Técnica 2 — rolagem lateral com parallax (cenas 2, 3, 5): orla, garagem com pilares, canos, carros e portões que descem; fuga a pé e de carro até a saída: `{'drive': 6, 'gate': 3}`
- PASS — Técnica 3 — mapa de cima com a câmera seguindo (cena 6): curvas de 90°, barricada e van que derrubam dois dos três perseguidores: `{'screech': [34.754, 35.896, 37.611, 38.754], 'crash': [35.914, 37.361]}`
- PASS — Técnica 4 — zoom por mosaico numa miniatura (cena 7): a tela do dispositivo roubado cresce até o terminal de tela cheia; mosaicos entre cenas (nunca fade alfa): `{'mosaicos': 5, 'textos_43.5s': ['PROJETO ORÁCULO', 'CENTRO DE CONTROLE', 'TORRE MERIDIANA', '¢ 0120', '23:53']}`
- PASS — Técnica 5 — vista de costas no limiar (cena 8): Beto de costas diante da Torre Meridiana, a mensagem de Zeca em ciano e o silêncio real antes dela: `{'textos_52s': ['ZECA', 'VOCÊ NÃO PODE', 'VENCER. O SISTEMA', 'JÁ VIU O FINAL.', '¢ 0120', '23:56']}`
- PASS — Técnica 6 — UI como narração: o objetivo da HUD muda a cada cena (ACHAR ZECA → IR À GARAGEM → VER ZECA → ARMADILHA! → FUJA → DESPISTE → LER DADOS → ???) e a traição usa tremor de tela: `{'3': 'OBJETIVO: ACHAR ZECA', '9': 'OBJETIVO: IR À GARAGEM', '16': 'OBJETIVO: VER ZECA', '24': 'ARMADILHA!', '30': 'FUJA DOS AGENTES!', '36': 'DESPISTE OS CARROS', '42': 'OBJETIVO: LER DADOS', '55': 'OBJETIVO: ???'}`
- PASS — Caixa de diálogo (= legenda) com no máximo 5 linhas, dentro de x 58–960 e acima de y 1440 (zona do Shorts): `[('s01', 3, 60, 960, 1320), ('s02', 1, 60, 960, 1272), ('s02v', 3, 60, 960, 1320), ('s03', 4, 60, 960, 1380), ('s04', 2, 60, 960, 1272), ('s04v', 2, 60, 960, 1272), ('s04b', 2, 60, 960, 1272), ('s05', 2, 60, 960, 1272), ('s06', 2, 60, 960, 1272), ('s07', 3, 60, 960, 1320), ('s08h', 2, 60, 960, 1272), ('s08m', 2, 60, 960, 1272), ('s08c', 3, 60, 960, 1320)]`
- PASS — Legendas retêm 0,6 s após a fala (ou a próxima fala) e duram ≥ 1,8 s: `[('s01', 0.6), ('s02', 0.6), ('s02v', 0.6), ('s03', 0.6), ('s04', 0.6), ('s04v', 0.6), ('s04b', 0.6), ('s05', 0.6), ('s06', 0.6), ('s07', 0.6), ('s08h', 0.6), ('s08m', 0.6), ('s08q', 0.6), ('s08c', 0.6)]`
- PASS — Oito cenas contíguas; vinheta oficial nos três últimos segundos dentro da oitava, sem avisos: `{'cenas': [('s01', 0.0, 6.0), ('s02', 6.0, 13.2), ('s03', 13.2, 19.65), ('s04', 19.65, 27.6), ('s05', 27.6, 33.45), ('s06', 33.45, 39.75), ('s07', 39.75, 44.25), ('s08', 44.25, 64.0)], 'outro': {'enabled': True, 'total': 64, 'duration': 3, 'k': 1, 't0': 61, 'shift': 0, 'shiftCap': 0.1500000000000002, 'narrativeEnd': 61, 'lock': 62, 'signatureAt': 61.35, 'popAt': 62.62, 'glintAt': 63.48, 'end': 64, 'warnings': [], 'question': 'E se até a sua traição já estivesse prevista?', 'questionStart': 54.33}}`
- PASS — Pergunta final sincronizada na imagem oficial antes da vinheta: `{'imagem': 54.33, 'fala': 54.33}`
- PASS — Roteiro da missão: sentença, mensagem do aliado, encontro, traição ("Você nunca esteve no controle."), fuga, perseguição, terminal roubado, aviso final e a pergunta pedida: `{'s01': 'Beto relê a previsão: alvo será eliminado. Só resta um aliado.', 's04v': 'Você nunca esteve no controle.', 's04b': 'O Oráculo manipulou cada missão.', 's07': 'No terminal roubado, o centro de controle do Oráculo.', 's08m': 'Você não pode vencer. O sistema já viu o final.', 's08q': 'E se até a sua traição já estivesse prevista?'}`
- PASS — Continuidade na tela com as Missões 01–03 e a Parte 2: HUD da Parte 1 com ¢ 0120, relógio 23:40 → 23:56 (termina antes do Fliperama das 23:58), Brisa, táxi, Corvos, Farol, orla e cidade já cadastrados, Zeca já cadastrado: `{'3': '23:40', '9': '23:41', '16': '23:44', '24': '23:46', '30': '23:48', '36': '23:50', '42': '23:53', '55': '23:56'}`
- PASS — Documentos compartilhados da série atualizados (revelação de Zeca, emboscada, cenários, recursos, centro de controle) e guia independente para a Missão 05: `{'SERIES_BIBLE.md': {'bytes': 9303, 'secoes_ok': True}, 'CONTINUIDADE.md': {'bytes': 18728, 'secoes_ok': True}, 'PERSONAGENS.md': {'bytes': 9435, 'secoes_ok': True}, 'CIDADE.md': {'bytes': 8551, 'secoes_ok': True}, 'RECURSOS-REUTILIZAVEIS.md': {'bytes': 14745, 'secoes_ok': True}, 'MISSAO-05-GUIA.md': {'bytes': 3072, 'secoes_ok': True}}`
- PASS — Os vídeos anteriores não foram modificados: o SHA-256 de cada MP4 (partes 1–3 e Missões 01–03) continua registrado no VALIDATION.md do próprio episódio: `{'gta6-pixel-missao-01': True, 'gta6-pixel-missao-02': True, 'gta6-pixel-missao-03': True, 'parte-1': True, 'parte-2': True, 'parte-3': True}`
- PASS — Stem atual: narracao: `0fcf38d156029536c3af0776661b547875c102bdf2f1992d6cd25bd0be36a2c1`
- PASS — Stem atual: musica: `255eccf287f1dde1bff1c975748eb42eab3c402ede05d27e9a3973d29c593219`
- PASS — Stem atual: efeitos: `5a3e91cedb83ff4dc9cd81bd1bb304f1092254e6f169a1edf00d463fbe6e99ee`
- PASS — Stem atual: ambiencia: `6b2dbe773c0a70961152ddae550da3570717ba333b184aa010f627b970e49750`
- PASS — Stem atual: mix: `1962b66b0231d6f6b3a49041bf35e070956deb278b7a55f15b08a3d8dc4b8ec2`
- PASS — Mix corresponde à soma dos quatro stems: `{'max_absolute_error': 3.5762786865234375e-07}`
- PASS — Silêncio real (cena 8): zero em voz, música, foley e ambiência (≥ 0,6 s), antes de a mensagem de Zeca chegar: `{'t0': 48.99, 't1': 49.59, 'music_peak': 0.0, 'fx_peak': 0.0, 'ambience_peak': 0.0, 'voice_peak': 0.0, 'mix_peak': 0.0}`
- PASS — Níveis relativos à voz na fala (RMS global): música ≈ −20 dB, efeitos −12 a −18 dB, ambiência −20 a −24 dB: `{'music': -20.5, 'effects': -15.5, 'ambience': -22.5}`
- PASS — Pico da mix ≤ 0,88 e stems sem clipping: `{'mix': 0.6819597708266751, 'music': 0.12602978258324157, 'fx': 0.5469628498357315}`
- PASS — Um som orgânico (respiração de Beto ao escapar) e voz de telefone tratada (banda 350–3400 Hz) na ligação de Zeca e na mensagem final: `{'organico': {'what': 'respiração de Beto ao escapar para o carro (ruído filtrado, sem crush)', 't': [28.6]}, 'telefone': {'cues': ['s02v', 's08m'], 'processing': 'banda 350–3400 Hz, taxa reduzida, chiado e eco curto'}}`
- PASS — Arranjo por cena: a música cresce da tensão da garagem (cena 3) até a fuga e a perseguição (cenas 5–6) e CAI (≥ 4 dB) quando Zeca revela a traição: `{'s03': -41.8, 's05': -33.9, 's06': -33.6, 'antes_da_traicao': -40.3, 'durante': -45.7}`
- PASS — Música original (Tema da Traição, ré menor, 100 bpm): acorde suspenso A sus (Lá, Mi, Ré, Mi, Lá) na mensagem final, sem resolver até a vinheta: `{'a_sus': [33, 52, 62, 64, 69, 74]}`
- PASS — Formato: 1080×1920 (9:16), H.264, 30 fps, duração real 64 s (±0,1), sem barras pretas: `{'codec_name': 'h264', 'width': 1080, 'height': 1920, 'pix_fmt': 'yuvj420p', 'r_frame_rate': '30/1', 'duration': '64.000000', 'side_data_list': [{}]}`
- PASS — Quadros finais extraídos do MP4 atual (1080×1920): `{'times': [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 61.0, 61.6, 62, 62.8, 63.95], 'mp4_sha256': '5e285fa7d264c7d1c7722bbef9f3f41518caa464539d2ec5208ef8e42207d43b'}`
- PASS — Cores protegidas: coral (Beto) nos quadros com ele em cena; ciano só nos elementos do Oráculo (alerta, terminal e mensagem) e ausente do estacionamento e da perseguição de cima: `{'coral_px': {3.0: 540, 17.0: 540, 21.0: 540, 45.0: 468}, 'ciano_px': {3.0: 7056, 17.0: 0, 36.0: 0, 38.0: 0, 41.8: 27648, 52.0: 29916}}`
- PASS — Movimento contínuo: nenhuma janela de 1 s antes da vinheta totalmente parada: `{'janelas_paradas': [], 'menor_media': 0.05825154320987654, 'frames_10fps': 640}`
- PASS — Sem quadros pretos acidentais (fração de pixels < 3/255 estável entre vizinhos; escurecimento da vinheta é planejado): `{'picos': [], 'max_fracao_antes_vinheta': 0.0004320987654320988}`
- PASS — Sem créditos de demo/biblioteca na imagem/código narrativo: `Busca textual nos arquivos autorais; último quadro requer inspeção real.`
- PASS — Sem ativos de GTA/jogos existentes no código: nenhuma ocorrência de nomes de jogo, empresa ou console em src/*.js ("GTA" aparece só na fala/legenda de lines.json e no <title> de metadados do HTML, nunca desenhado no quadro): `Busca textual em src/*.js.`
- PASS — Sem números de fato real na tela: só horas fictícias de HUD (FACTS.md registra a ausência de dados): `FACTS.md`

## Divergências registradas (episode.json → exceptions)

- 30 fps: exigido pelo usuário (STYLE sugere 24); a vinheta oficial e o validador do canal também fixam 30 fps. STYLE.md e validador não foram alterados.
- Estilo repetido: pixel-rpg igual ao dos dois episódios anteriores (série de missões).
- Framebuffer 180×320 retrato ×6 (STYLE: 320×180 ×6) para o formato vertical.
- −16 LUFS (STYLE: −14) pelo contrato do canal.
- Caixa de diálogo dentro das zonas seguras do Shorts, não no quarto inferior da tela.
- Premissa fictícia: Porto Coral, o Projeto Oráculo e Zeca agente são originais; nenhum ativo de GTA.

## Inspeções e limites

Ver `validation/visual-review.md`, `validation/audio-review.md` e `validation/final-review.md`. Ciência/fatos: `FACTS.md`. Originalidade: `comparacao.jpg`. Nenhum check automático declara audição.
A escuta subjetiva em dispositivo físico não está disponível ao agente; permanece recomendada/pendente, explicitamente fora da aprovação técnica.
As vozes de Zeca (Antonio com tom e velocidade alterados; filtro de telefone na ligação e na mensagem) foram checadas só por ASR.

## Reconstrução

`REBUILD.md` identifica runtime e dependências; `CREDITS` lista fontes, licenças e marca; `RECURSOS.md` lista recursos reaproveitados e novos.