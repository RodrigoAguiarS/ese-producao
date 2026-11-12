# Revisão sonora — Capítulo 8 (A Mentira de Thessa)

**Alcance:** inspeção de medições, espectrograma e ASR. **Não houve audição humana**: o agente não tem saída de áudio. Nada aqui afirma como a mix soa; a escuta em celular continua pendente para o usuário.

## Evidências inspecionadas
- `validation/audio-checks.json` (ferramenta compartilhada): cinco WAVs de 115,0 s, 48 kHz, finitos, sem clipping (pico da mix 0,836); voz a −19,0 dBFS RMS nas janelas de fala; sem avisos.
- RMS relativo nas mesmas janelas de fala (episódio inteiro): música −21,3 dB, efeitos −17,5 dB, ambiência −21,1 dB — dentro das referências do canal (−20 / −12 a −18 / −20 a −24).
- `validation/analise-audio.json` (por fala): a música fica entre −18,6 e −25,3 dB da voz; a exceção é kael4 ("Salvar quem?"), a −32,3 dB, de propósito: ali a música é só a nota grave em baixa fidelidade antes do silêncio do rasgo. Os efeitos ficam entre −15,1 e −22,5 dB depois do teto por fala (o `make_audio.py` baixou os efeitos em l02, thessa1, thessa3, thessa5, iros4 e kael7, onde passavam de −14 dB). A ambiência fica entre −18,1 e −26,8 dB (o mais baixo é em thessa4: a cripta abafada no começo da cena 6, intencional).
- **Ambiência corrigida:** na primeira mix, nara1 (26,3 s) não tinha leito de cripta (o evento da cena 3 acabava em 26 s; medido −219 dB). Estendido para 10 s; agora −19 a −20 dB.
- **Silêncios reais:** pico 0,0 em todos os stems e na mix em 32,65–33,65 s (depois de "Não.") e 58,95–60,05 s (o rasgo).
- **Depois da pergunta:** faixa 300–600 Hz de música+efeitos a −65,2 dBFS entre o fim da pergunta e a vinheta (nada melódico na região da voz; memória `master-lra-asr`). Pad grave com passa-baixa de 260 Hz.
- **Loudness antes do master:** −16,8 LUFS integrados, TP −1,55 dBTP, LRA 5,6 LU (abaixo de 7: o loudnorm do master não deve virar dinâmico de forma perceptível).
- `validation/espectrograma-stems.png`: o espectrograma mostra o bitonal da cena 7 (linhas paralelas próximas), o pulso de Nara (traços regulares) e o uníssono da cena 10; a baixa fidelidade da cena 6 aparece sem agudos.
- **ASR de cada fala recortada da mix** (`validation/mix-cue-asr.json`, Whisper small): as 32 falas reconhecidas com as palavras certas. Divergências só de pontuação/maiúsculas e "glua" no início de iros2 ("Lua", voz Giuseppe; a tomada isolada também tem o ataque do "L"). "Eldoria" foi ouvido corretamente na mix (kael5).

## Segunda mix (depois do validate)
- O check oficial de integração reprovou "o último trecho falado termina junto com a última fala": no ASR da mix pós-AAC, o Whisper inventou "Legendas pela comunidade Amara.org" sobre a vinheta (fim do ASR em 114,84 s × 110,15 s do roteiro). A voz isolada estava certa (similaridade 0,997).
- Diagnóstico: o vento frio da cena 11 (ruído de banda larga, até 6 kHz) continuava por baixo da pergunta e da vinheta até 115 s. Ruído largo sem fala é o gatilho conhecido de alucinação (memória `master-lra-asr`).
- Correção só na mix (o vídeo não muda): o vento termina 0,5 s depois do fim da pergunta, com fade de 1,2 s. Silêncios, níveis por fala e ASR por fala medidos de novo, sem mudança (silêncios com pico 0,0; faixa 300–600 Hz depois da pergunta a −65,1 dBFS).

## Terceira mix (segundo validate)
- Só tirar o vento não bastou: o ASR final ainda inventava a mesma frase (fim em 114,42 s), e o true peak pós-master subiu para −0,9 dBTP.
- **Diagnóstico com variantes** (stems pré-master, Whisper small com as mesmas opções do final-asr; script em scratchpad, registro aqui): mix atual → alucina (fim 114,72 s); com um drone de sol → alucina (114,46 s); **com um leito de ruído grave (passa-baixa 400 Hz) de 104 s até o fim → não alucina (fim 110,06 s, na pergunta)**. O fim quase silencioso (pad a 260 Hz + assinatura) é o gatilho.
- **Correção:** o vento frio mantém a faixa aguda até 0,5 s depois da pergunta e ganha um **leito grave (passa-baixa 400 Hz)** que segue até o fim (ambiência a −21,4 dB da voz no episódio).
- **Pico:** o pico da mix vinha do papel rasgando (51,7 s, efeitos a 0,88). O rasgo foi normalizado para pico 0,22. Agora o pico da mix é a própria voz (0,82); TP antes do master −1,55 dBTP.
- Remedido: silêncios com pico 0,0; faixa 300–600 Hz depois da pergunta a −63,3 dBFS; variante "atual" transcrita até 110,06 s.

## Quarta mix (terceiro validate)
- O arquivo masterizado ainda alucinava (fim em 114,62 s). Zerar o fim inteiro resolveria, mas apagaria a assinatura oficial, então não serve.
- **Diagnóstico pela mesma cadeia do master** (loudnorm em duas passagens, TP −1,3, LRA 7, linear; AAC 192k): "só a assinatura no fim" → alucina; "pad mais alto" → alucina; "leito grave ×3" → não alucina. O resultado é instável entre variantes parecidas: é comportamento do Whisper, não um defeito audível.
- **Correção:** um leito grave da noite (ruído com passa-baixa de 400 Hz, entrada em 104–106 s) somado à ambiência depois da calibragem.

## Quinta mix (quarto validate) — causa encontrada
- A quarta mix ainda alucinava (fim em 114,72 s), sempre sobre os **sinos de vidro da assinatura** (113,6–114,7 s). O Whisper é determinístico aqui (temperatura 0, duas execuções iguais), mas mínimas diferenças na cadeia mudam o resultado. Por isso os testes anteriores, numa cadeia aproximada, não previam o arquivo real.
- **Emulação exata do master** (mesmo comando ffmpeg, com o vídeo silencioso, os capítulos e `-t`, e transcrição pelo caminho do arquivo), que reproduz o resultado do pipeline (114,72 s):
  - assinatura 2 e 4 dB mais baixa: continua alucinando (não é o nível da assinatura);
  - sem ambiência no fim: continua alucinando;
  - **sem a música depois de 110,3 s: não alucina (fim em 110,06 s)**;
  - só a assinatura no fim: não alucina.
- **Correção:** a música (pad grave e caudas de eco) some com um fade de 0,8 s, de fim da pergunta + 0,25 s até + 1,05 s. A vinheta fica com a assinatura oficial, o leito grave da noite e o vento baixo. O "pad sob a vinheta" do plano original fica só sob a pergunta. Os passos anteriores (vento agudo terminando depois da pergunta, leito grave, rasgo com pico limitado) continuam.

## Sexta mix (final)
- O fade de 0,8 s da quinta mix e um corte de 0,1 s só da música, ambos verificados pela emulação exata, **ainda alucinavam** (114,64 e 114,86 s). O resultado do Whisper muda com diferenças mínimas, então não há um "nível seguro"; a decisão foi estrutural.
- **Correção final:** música **e** ambiência cortam em 0,1 s logo depois da pergunta (fim da fala + 0,1 a + 0,2 s). Sob a vinheta fica só a assinatura oficial (efeitos), com cerca de 2 s de silêncio de respiração antes dela. **Emulação exata do master: o ASR termina em 110,06 s, na pergunta.**
- Esteticamente, o fim fica assim: a pergunta, um silêncio e a assinatura do canal sozinha. O pad grave e o vento da noite ficam só até a pergunta. A escuta em celular decide se o corte soa seco demais (pendência do usuário).

## Ligação entre avisos e decisões de mixagem
- Tetos por fala (música −18,5 → −20,5; efeitos −14 → −16; ambiência −18 → −21) aplicados só nas janelas que passavam do teto, com rampas de 150 ms.
- Ducking com ataque 150 ms e liberação 400 ms; assinatura da vinheta com o `add_outro_sounds` oficial a −11,5 dB; `music_envelope` oficial na música e na ambiência.
- Blips de texto baixos (0,07) e sem blips para o narrador.

## Desenho de som conferido contra a tabela do TREATMENT §8
Todos os eventos de `events.json` têm som (o `make_audio.py` falha com evento sem som): papel, gaveta de pedra, glifos, tinido do aço no match cut, bit-drop na mentira, lança e escudo pousados, o papel rasgando (único som orgânico, sem bitcrush), deslizes dos pedaços, batimento de brasa na pista de Aurin, degraus da janela de grupo, cursor no mapa, fivela, bainha, vento frio (J-cut em 99 s), passos no capim.

## Limitações
- Sem audição: timbre das vozes multilíngues (sotaque italiano de Iros em "Lua"), o equilíbrio do bitonal, o volume do papel rasgando e o pad final dependem do ouvido do usuário.
- ASR não equivale a inteligibilidade humana.
