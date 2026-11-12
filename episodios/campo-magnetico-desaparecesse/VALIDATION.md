# VALIDAÇÃO — E se o campo magnético da Terra desaparecesse por 24 horas?

MP4 final: `campo-magnetico-desaparecesse.mp4` — sha256 `96386cf1f786b30a…`. Gerado por `tools/validate_extra.py` a partir de medições do arquivo final; a revisão cinematográfica e a auditiva estão em `validation/final-review.md` (não há audição humana registrada: o som foi medido, não ouvido).

## Estilo e histórico

- Estilo escolhido: **Paper-cut Lightbox** (`styles/paper-lantern`, `STYLE.md` lido inteiro). Candidatos avaliados: Satellite Briefing (exige imagem de satélite real georreferenciada), Sports Telestrator (exige filmagem de partida) e Paper-cut Lightbox (escolhido: o escudo invisível vira camadas de papel que acendem e apagam). Justificativa completa em `TREATMENT.md › Direção de arte`.
- Dois episódios anteriores: `satelites-param-de-funcionar` (cel-anime-80s); `terra-com-aneis` (silkscreen-poster). Ordem inferida pelas datas dos arquivos de `output/` (o Lemo não tem registro editorial explícito: lacuna declarada). Nenhum dos dois estilos foi repetido.

## Verificações (medidas)

### Oficiais da vinheta (`validate_integration.py` e `check_layout.mjs`)

- ✔ vídeo 1080×1920, 30 fps, H.264 — 1080x1920 30/1 h264
- ✔ áudio AAC 48 kHz — aac 48000
- ✔ duração final = timeline (±0,05 s) — 64.000 s vs 64.0
- ✔ duração dentro do padrão do canal (60–70 s) — 64.00 s
- ✔ exatamente oito cenas narrativas — 8 cenas
- ✔ cenas contíguas e a última termina no fim do vídeo — 
- ✔ oito capítulos no MP4 — 8
- ✔ vinheta ocupa os últimos segundos: t0 = duração − duração da vinheta — t0 61, dur 3.0, total 64.0
- ✔ vinheta não é cena independente (nenhuma cena começa depois de t0) — 
- ✔ eventos sonoros da vinheta presentes (assinatura, lock, pop, glint) — ['ese-glint', 'ese-lock', 'ese-pop', 'ese-signature']
- ✔ eventos da vinheta dentro dos últimos segundos — 
- ✔ decodificação integral sem erros — 
- ✔ nenhum quadro preto (blackdetect) — 
- ✔ loudness integrado ≈ −16 LUFS (−16,6 a −15,4) — -15.9 LUFS
- ✔ true peak ≤ −1 dBTP — -1.9 dBTP
- ✔ pico de amostra ≤ −1 dBFS (sem clipping) — -1.86 dBFS
- ✔ a faixa de narração vai até o fim da última fala (não foi cortada) — última amostra audível 61.00 s; fim da fala no roteiro 61.10 s
- ✔ a narração termina antes da assinatura sonora (folga ≥ 0) — folga +0.35 s (assinatura em 61.35, voz até 61.00)
- ✔ a vinheta não passa do nível da fala (sem picos indesejados) — máx. da vinheta -22.3 dBFS (RMS 100 ms) vs fala p95 -15.3 dBFS
- ✔ a mix final preserva a fala: transcrição da mix ≈ transcrição da voz isolada (≥ 0,95) — 1.000
- ✔ a voz isolada reproduz o roteiro (≥ 0,85; o ASR erra nomes e "E SE") — 0.960
- ✔ a chamada final (convite) aparece inteira na transcrição da mix — scudo invisível? Inscreva-se no IC e descubra mais cenários incríveis.
- ✔ SRT com uma legenda por fala do roteiro — 9 legendas
- ✔ tempos do SRT = tempos do roteiro (±1 ms) — 
- ✔ legendas sem sobreposição — 
- ✔ a última legenda sai até 0,5 s depois do início da vinheta (limpa o encerramento) — 61.30 s
- ✔ legendas sincronizadas com a fala (início audível da voz ≤ 0,08 s do instante da legenda) — desvio máx. 0.032 s em 9/9 falas
- ✔ ASR da mix: o último trecho falado termina junto com a última fala (±0,5 s) — ASR 60.86 s; roteiro 61.10 s
- ✔ a animação termina estável (último quadro ≈ 0,4 s antes) — diferença média 1.50/255
- ✔ logotipo presente no último quadro (contorno azul-elétrico) — 32221 px
- ✔ botão vermelho INSCREVA-SE presente no último quadro — 30646 px
- ✔ nenhum vermelho/ciano da marca nas áreas de interface do Shorts (topo < 250 px, base > 1440 px) nem vermelho nas margens laterais de 58 px — 0 px
- ✔ último quadro não é preto — luminância média 35.9
- ✔ pergunta final visível antes da vinheta (destaque amarelo) — 9925 px amarelos em t0−0,5 s

### Complementares do episódio

- ✔ **resolução 1080×1920, 30 fps, H.264, AAC 48 kHz** — 1080x1920 30/1 h264 / aac 48000
- ✔ **duração 64 s (faixa do canal 60–70 s) com a vinheta de 3 s incluída** — 64.000 s; vinheta 61–64.0 s
- ✔ **oito cenas na timeline e oito capítulos no MP4; nenhuma nona cena** — 8 cenas, 8 capítulos; a oitava termina em 64.0
- ✔ **validação oficial da vinheta (validate_integration.py) sem falhas** — 34/34 verificações; falhas: []
- ✔ **master ≈ −16 LUFS e true peak ≤ −1 dBTP** — -15.9 LUFS, -1.9 dBTP
- ✔ **níveis dos stems durante a fala: efeitos −12…−18 dB e ambiência −20…−24 dB em relação à voz (sem trilha musical)** — {"effects": -15.0, "ambience": -23.0}
- ✔ **silêncio 1 (apagão do campo): ambiência ≤ −40 dBFS e nenhuma voz por ≥ 0,45 s (sem trilha musical)** — ambiência -53.7 dBFS, música -240.0 dBFS em 7.77–8.22 s
- ✔ **silêncio 2 (dip S6→S7, luz apaga e acende): ambiência ≤ −40 dBFS e sem música** — ambiência -59.3 dBFS, música -240.0 dBFS em 41.06–41.31 s
- ✔ **o primeiro som depois do silêncio do apagão é a fala "Imagine-o sumindo"** — voz entra em 8.42 s a -18.2 dBFS depois de -240.0 dBFS
- ✔ **transição sonora 1 (J-cut): ambiência da atmosfera entra ≥ 0,4 s antes do corte para a S5** — -45.2 → -36.3 dBFS
- ✔ **transição sonora 2 (L-cut): tons de satélite da S3 continuam sobre a cortina da S4** — proeminência do tom de 880 Hz: 3.9× (sobre o corte) vs 0.9× (depois)
- ✔ **cada linha da tabela de som está de fato na faixa de efeitos (energia > −70 dBFS no evento)** — 15 tipos de evento; ausentes: []
- ✔ **sem música de fundo (pedido do usuário): o stem musica.wav está em silêncio e o mix é voz + efeitos de ação + ambiência + assinatura da vinheta** — stem musica.wav: -240.0 dBFS
- ✔ **legendas ≥ 1,8 s e ≥ fala + 0,6 s (a última, até 0,3 s depois do início da vinheta, fica com +0,2 s por regra da vinheta)** — 9 legendas; margens pós-fala [0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.2]
- ✔ **legendas de até duas–três linhas de ~60 caracteres (36 px, largura segura 964 px)** — máx. 120 caracteres
- ✔ **ao menos três técnicas características do paper-lantern aplicadas (6 de 6 verificadas no código)** — {"a lâmpada acende (retroiluminação por camada com escalonamento) — S1 e S8": true, "furos e janelas emissivas (glowDraw/uGlowLit) — aurora S6, satélites S3, janelas S7": true, "rack focus entre camadas (foco por distância) — S4": true, "cortina de plano próximo e íris dentro do próprio meio — S3→S4, S7→S8, S5→S6": true, "papel que se escreve (tira cresce da borda, uRev) — S1, S2, S3, S4, S6, S7": true, "luz apaga e acende com silêncio (dip) — S6→S7 e apagão S1→S2": true}
- ✔ **composições próprias: nenhum dos 16 quadros é quase-duplicado do poster do demo nem de 8 quadros de cada episódio anterior (correlação de luminância em miniatura < 0,8; o valor alto em ~0,63 vem do gradiente claro-em-cima/escuro-embaixo comum a qualquer quadro vertical com faixa de legenda, conferido visualmente em comparacao.jpg)** — {"demo": 0.545, "satelites-param-de-funcionar": 0.632, "terra-com-aneis": 0.567}
- ✔ **sem assinatura da biblioteca nem do modelo no filme: busca de marca em todo texto do episódio, exceto CREDITS, este script e os relatórios gerados** — ocorrências: []
- ✔ **render determinístico: o quadro 12,5 s sai idêntico antes e depois de renderizar o 33,3 s** — sha 069192cea10b / 069192cea10b
- ✔ **arquivos de entrega e prova presentes** — ausentes: []; tiras de 0,1–0,2 s: ['dip.jpg', 'fail.jpg', 'off.jpg', 'on.jpg', 'rack.jpg']
- ✔ **CREDITS cita fonte e licença de cada insumo de terceiros (IM Fell English, Barlow Condensed, three.js, módulos do demo, voz, logotipo, Whisper)** — 2637 bytes
- ✔ **poster.jpg gerado do MP4 final (S1, escudo aceso)** — poster.jpg 1080×1920 em t = 6,7 s

## Três (ou mais) técnicas do estilo e onde aparecem

- a lâmpada acende (retroiluminação por camada com escalonamento) — S1 e S8
- furos e janelas emissivas (glowDraw/uGlowLit) — aurora S6, satélites S3, janelas S7
- rack focus entre camadas (foco por distância) — S4
- cortina de plano próximo e íris dentro do próprio meio — S3→S4, S7→S8, S5→S6
- papel que se escreve (tira cresce da borda, uRev) — S1, S2, S3, S4, S6, S7
- luz apaga e acende com silêncio (dip) — S6→S7 e apagão S1→S2

## Não é o demo de novo / não são os anteriores

| Item | Demo oficial (trem noturno) | Este episódio |
|---|---|---|
| Estrutura | viagem linear de um trem por seis cenários | descida por altitude com *bookend* (S1↔S8): espaço → órbita → solo → atmosfera → polo → sala de controle → retorno |
| Abertura | plataforma com a lâmpada que estala e janelas acendendo | tela preta, um furo de luz que se alarga até o Sol e a lâmpada acender |
| Plano-assinatura | trem em viaduto sobre vale nevado | a Terra de papel com cascas de campo verde-água desviando partículas âmbar; o apagão do escudo |
| Caminho de câmera | push, pull-out, travelling junto ao trem, guindaste | dolly in, corte, dolly out, travelling com paralaxe, rack focus, tilt down, vista de cima, quadro fixo, pull out até a caixa |
| Forma da trilha | harpa travada às batidas das rodas, glockenspiel por janela | sem trilha musical (pedido do usuário): voz, foley, sinos curtos amarrados à ação, ambiência e silêncios reais em S2 e S6→S7 |
| Final | janelas apagando no terminal e o bilhete da folha-cartão | o campo reacende, a câmera recua até a moldura da caixa, pergunta e vinheta oficial |

Seis de seis diferem (mínimo exigido: quatro de seis). Comparação visual em `comparacao.jpg` (demo + dois episódios anteriores + este). O que ficou semelhante de propósito: a gramática do estilo (pilha de folhas, luz por trás, sombras, serifa quente, tiras de papel) e o Sol à esquerda como lâmpada.

## Limitações declaradas

- O som foi medido (loudness, stems, janelas de silêncio, ASR) e não ouvido por pessoa; a escuta em celular continua recomendada.
- O terço inferior de cada cena é a faixa escura da legenda (limite do Shorts); em miniatura parece vazio.
- A ASR (Whisper) valida a voz e a mix mas não substitui a conferência científica (`FACTS.md`).
- A cena S6 tem 4,3 s; a pergunta final aparece como texto da vinheta (não legendada).
- A interação do vento solar sem campo "mais perto da Terra" é inferência da produção (marcada em `FACTS.md`).
