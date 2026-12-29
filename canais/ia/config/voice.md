# Voz editorial — ia

Inteligência artificial explicada para adultos sem formação técnica: como funciona e como usar no dia a dia. Pt-BR, linguagem direta, exemplos concretos, sem jargão não explicado. Pode usar “você”. Não herdar título, slogans, CTA, vinhetas ou estética do E SE.

Linha: explicadores e uso prático, de validade longa. Não fazer noticiário nem corrida de lançamentos.

O vídeo começa com um gancho e uma imagem relevante. Sem olá, logo, apresentação
do canal ou vinheta nos primeiros três segundos. Uma ideia por unidade narrativa,
com indicação visual de diagrama, comparação, gráfico simples, exemplo de conversa ou texto animado.
Usar gancho, virada, corpo, entrega da promessa e fechamento da skill yt-script.

1080×1920; objetivo 60 s, aceitar 45–65 s com áudio real. Duração do MP4 prevalece sobre palavras. Legendas/área segura são do canal. Sem vinheta de abertura.

## Identidade visual (fixa)

Style: living-screencast (Lemo Opuscar), fixo para todos os episódios do canal. Não oferecer outras opções de estilo.

- Palco principal: uma janela de terminal/conversa em tema escuro, redesenhada em 2D; digitação, enter, saída aparecendo e cursor piscando são a linguagem do canal.
- Interface genérica do canal, identificada como ilustrativa quando a conversa for montada. Não imitar a identidade de produto de empresa alguma; se um vídeo mostrar um produto real, seguir o STYLE.md e as diretrizes de demonstração.
- Mascote de pixels original do canal, o mesmo em todos os episódios. Não usar o Clawd nem mascote de empresa. Definir o desenho no primeiro episódio e reaproveitar.
- Sem trilha musical (desvio do STYLE.md decidido pelo usuário); ficam os efeitos de interface.

## Loop visual

O último quadro emenda no primeiro: mesma janela, mesma posição de câmera, mesmo texto na tela e cursor na mesma fase do piscar. A volta acontece durante o fechamento. `preview-check` e `validate` comparam os dois quadros e reprovam a diferença (a faixa da legenda fica fora da comparação).

## Efeitos de interface

Digitação, enter e saída aparecendo, só na passagem de um bloco do roteiro para o outro, num respiro de 0,45 s: nunca sobre o começo de uma palavra. Picos entre -22 e -18 dBFS antes da masterização. Sem ruído, chiado ou whoosh. A página anima a digitação nos instantes de `timeline.sfx`.

Voz fixa ElevenLabs de canal.json: Randel - Deep Epic (pt-BR), Multilingual v2, stability 0.50, similarity 0.75, style 0.15, speaker boost ligado, speed 1.0; somente falas do gancho escolhido usam stability 0.40. Cada pedido leva a fala anterior e a seguinte (`previous_text`/`next_text`) para manter a entonação; elas não entram na identidade da tomada. Sem troca automática.

CTA exclusivamente no fechamento, curto: "Salva e comenta sua dúvida." (texto de
yt-script.json). Outro texto só por pedido do usuário para o episódio, em `closing_invite` de
`editorial/yt-script.json`. Não pedir inscrição. A pergunta final separada é opcional.

## Nomes e siglas em inglês

`text` é o que aparece na legenda; `say` é o que a voz lê. Escrever o nome correto em `text` e, só quando a pronúncia exigir, a forma falada em `say`, mantendo o resto da fala igual. A etapa timeline junta os dois pelos tempos reais; um trecho de `say` diferente demais de `text` é recusado.

Palavras que a voz costuma errar ficam em [pronuncia.json](pronuncia.json), cadastradas como dicionário de alias na ElevenLabs (`ia.ps1 pronuncia`); com elas não é preciso escrever `say`. Termo novo entra ali antes de gerar a voz.

## Verdade sobre a tecnologia

Separar o que a ferramenta faz do que se promete que ela faz. Sem promessa de ganho, sem “a melhor IA” e sem prever futuro como fato. Recursos, preços, limites e versões mudam: dizer quando foram conferidos.

Perfil local: não executar voz --sync nem substituir ~/.claude/youtube/voice.md.
