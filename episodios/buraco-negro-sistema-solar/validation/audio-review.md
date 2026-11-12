# Revisão sonora — E se um buraco negro atravessasse o Sistema Solar?

**Alcance**: medição e inspeção numérica dos cinco WAVs (narração, música, efeitos, ambiência, mix) e dos relatórios `audio-checks.json`, `sound-metrics.json`, `takes-asr.json`. **Não houve audição humana nem em celular**: o agente não ouve áudio. Nenhuma observação subjetiva (timbre, balanço percebido) é afirmada. A escuta em dispositivo físico permanece pendente e recomendada, fora da aprovação técnica.

## Medições

- Duração de todos os WAVs: 64,000 s, igual à timeline; amostras finitas; sem clipping (pico da mix 0,786; música 0,104; efeitos 0,405).
- Níveis RMS relativos à voz nas janelas t0..speech_end de cada fala: música −20,5 dB, efeitos −15,6 dB, ambiência −21,0 dB (referências do canal: música ≈ −20, efeitos −12 a −18, ambiência −20 a −24). Método: RMS por janela de fala, não média do episódio.
- Loudness medido antes do master: −14,99 LUFS integrado, true peak −2,03 dBTP (contrato do canal: −16 LUFS e TP ≤ −1 dBTP é obtido no master; o master compartilhado aplica sua margem). Divergência com o STYLE (−14 LUFS) registrada em `episode.json` (exceções).
- Todas as 12 tomadas de voz passaram no ASR por tomada (similaridade 1,0, `takes-asr.json`).
- Nível médio por 2 s (mix) varia de −16,2 a −29,3 dBFS; as quedas coincidem com pausas entre falas e com o quase-silêncio da cena 7 (verificado numericamente em `lvl` da sessão).

## Relação dos avisos e das decisões de mixagem

`audio-checks.json` terminou com 0 avisos. Decisões: música ducking de −3 dB com ataque 160 ms e liberação 400 ms sob cada fala; efeitos com metade desse ducking; limitador suave (tanh) só nos transientes do carimbo e dos baques, depois de o efeito do anel ter sido reduzido (o primeiro cálculo deixava o pico da mix em 0,895, acima do limite do episódio); o brilho de vidro do anel ficou 10 dB abaixo do primeiro ensaio para não passar o limite de efeitos durante a pergunta.

## Estrutura sonora conferida em evidência

- **Dois quase-silêncios reais**: 23,33–24,39 s (depois de “algo invisível”) e 51,92–53,57 s (push-in da cena 7, sem voz). Nas duas janelas: pico de voz, música e efeitos = 0 (música com cauda de fade < −90 dB), só ruído de sala (ambiência −39,4 dBFS), 1,06 s e 1,65 s.
- **J-cut**: as cordas spiccato da cena 4 começam 0,30 s antes do corte (instante 24,39 s, logo após o fim do silêncio 1).
- **L-cut**: o brilho de vidro do anel e o acorde suspenso são disparados no corte da cena 8 (53,59 s) e continuam sob a pergunta; o anel acende em silêncio (52,8 s).
- **Primeiros sons depois dos silêncios**: cordas e corte para a passagem intermediária (silêncio 1); acorde de vidro e a pergunta falada (silêncio 2). A relevância sonora destes sons é afirmada pela partitura, não por escuta.
- Instrumentos: cravo, fagote, spiccato, harpa, celesta e caixinha de música por síntese própria (numpy/scipy), sem amostras; foley de papel, pena, compasso, régua T, carimbo, cliques de peça.
- Vinheta: eventos `ese-*` do componente oficial, assinatura em 61,35 s; envelope de música e ambiência do componente.

## Limitações

- Sem escuta humana (celular ou fone): timbres, equilíbrio percebido e a naturalidade da síntese de instrumentos barrocos não foram avaliados por escuta.
- Medição e ASR não equivalem a audição.
- O ASR de uma tomada com “E SE...?” pode divergir; o convite usa a pronúncia `say` e passou.

## Resultado

Medições e estrutura conferidas; sem avisos técnicos. Aprovação técnica do áudio para seguir ao render, com a escuta humana pendente.
