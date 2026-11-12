# Revisão sonora — Rhaenys e Meleys vs. Aemond e Vhagar

**Audição:** não houve audição humana nem do agente. O agente não ouve áudio. Esta revisão se baseia em medições (`validation/audio-checks.json`, `validation/sound-metrics.json`, `validation/integration-checks.json`), em espectrograma e forma de onda (`validation/audio/`), no ASR final e na leitura do código de síntese (`tools/make_audio.py`). **Pendência obrigatória:** ouvir a mix final num celular antes de publicar.

## Medições da mix entregue

| Medida | Valor | Referência | Decisão |
|---|---|---|---|
| Música × voz (janelas de fala) | −20,0 dB | −23 a −17 | Ducking de 9 dB (150/450 ms) mais balanço por RMS |
| Efeitos × voz | −15,0 dB | −18 a −12 | Efeitos cedem ~4 dB sob a fala; rugidos e impactos passam do nível fora das falas, por intenção |
| Ambiência × voz | −22,0 dB | −24 a −20 | Camadas de vento e fogo por altitude |
| Pico da mix pré-master | 0,80 | < 1 | Sem limitador |
| Loudness final (MP4) | −16,2 LUFS, TP −1,1 dBTP | −16 ±0,6, ≤ −1 | Master compartilhado em duas passagens |
| Silêncio 29,4–30,0 s | −62,7 dBFS | real | Música, efeitos e reverberação zerados |
| Silêncio 80,0–80,6 s | −68,8 dBFS | real | Idem |
| Vinheta × fala | −14,5 contra p95 −13,3 dBFS | vinheta ≤ fala | Ver abaixo |
| ASR final | voz 0,997; mix × voz 0,963 | ≥ 0,85 / ≥ 0,95 | Ver abaixo |

## Problemas encontrados e decisões

1. **Coda e ASR.** O solo de FM depois da pergunta (294–587 Hz, na faixa da voz) fazia o Whisper repetir "Se ela tivesse recuado?" cinco vezes sobre a música. Depois de 99,2 s, o FM sai e fica um pad grave com passa-baixa em 260 Hz, sustentado até o fim.
2. **Vinheta acima da fala.** O master do canal pede `LRA=7`, mas a mix tem LRA ≈ 17 por causa da calmaria e dos silêncios. Nesse caso o ffmpeg passa ao modo dinâmico e levantava a assinatura em 12 dB (−10,5 contra −13,3 dBFS).
   - **Tentativa descartada:** um nivelador que trazia o LRA para 5. Para isso, a calmaria subia até +9 dB, e o ASR passava a "ouvir" falas inexistentes sobre os trechos quietos (mix × voz caía para 0,84). Removido.
   - **Solução adotada:** pad grave sustentado no fim, que dá chão ao ganho dinâmico, e `level_db=-11.5` no parâmetro oficial de `add_outro_sounds` (o padrão é −8). O componente da vinheta não foi editado.
3. **Efeito de fita.** O tom modulado de 900 Hz virou só chiado, para não competir com a faixa da voz.
4. **Resíduo do ASR.** Sobre o grito da mordida (82,6 s), o ASR da mix transcreve "Rainha Vermelha", que não é fala; é o rugido sintetizado. O check oficial passa (0,963 ≥ 0,95). A voz isolada não tem esse trecho.

## Estrutura vista no espectrograma e na onda

- Abertura com voz, pad e arpejo.
- Ameaça grave com pedal e sinos FM.
- Silêncio real em 29,4 s.
- Banda completa de 30 a 70 s, com impactos em 41,5, 45,5, 55,0 e 68,6 s.
- Calmaria de 70 a 80 s.
- Segundo silêncio em 80 s.
- Cluster de metais e mordida em 82 s.
- Batimento grave que desacelera até 88,6 s.
- Grito distante sobre o corte 9→10 (L-cut).
- Coda grave sob a pergunta, depois a assinatura.

Todas as linhas da tabela de som do tratamento têm som no código.

## Limitações

- A qualidade subjetiva não foi verificada: timbre dos rugidos por formantes, naturalidade das asas, equilíbrio da trilha.
- O LRA alto (≈ 17) faz o master normalizar no modo dinâmico. O contraste entre batalha e calmaria pode ter sido atenuado de forma desigual ao longo do filme.
- O J-cut de 8,6 s (grave filtrado) e a calmaria quase silenciosa podem passar despercebidos ou parecer vazios num alto-falante de celular.
- A assinatura da vinheta está 3,5 dB abaixo do padrão do componente.
