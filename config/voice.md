# Voz editorial — canal E SE...?

Perfil lido pelas skills `yt-*` (cópia em `~/.claude/youtube/voice.md`, sincronizada por `python tools/youtube.py voz --sync`).
Fonte: roteiros entregues em `episodios/*/lines.json` (Titanic, 14-Bis, Challenger, Hudson, San José, Andes, Mamonas), `PRODUCAO.md`, `MOMENTOS-HISTORICOS.md` e `config/canal.json`. Em conflito, valem PRODUCAO.md e AGENTS.md.

## Quem fala e para quem

- Narrador de documentário curto, em português brasileiro, em terceira pessoa e presente narrativo; fala com o espectador como "você" só na pergunta do título e na pergunta final.
- Público: curioso de história, ciência e acontecimentos reais, sem exigir conhecimento prévio. Vê o vídeo no celular, em tela vertical, muitas vezes sem contexto do canal.
- Tom: sóbrio, concreto, respeitoso. Emoção vem do fato e da imagem, não de adjetivo. Vítimas e sobreviventes são tratados com respeito, sem sensacionalismo.

## Formato

- Short vertical 1080 × 1920, de 90 a 180 s incluindo vinheta e encerramento (perfil `short-vertical`; `documentario-vertical` e `horizontal` só por pedido do usuário, conforme `config/canal.json`).
- Ritmo medido em sete roteiros entregues (duração total ÷ palavras de `lines.json`): de 2,0 a 2,6 palavras por segundo (voz ElevenLabs, `speed` 1,15). Só para planejar: 90 s ≈ 190 a 235 palavras; 180 s ≈ 360 a 470, com vinheta e convite. O tempo real vem de `timeline.json`. Falas de 4 a 24 palavras (média de 8 a 14), uma ideia por fala; 24 a 44 falas por filme.
- Estilo visual padrão da série: HD-2D cinematográfico, combinado com fotografias, documentos e filmagens históricas autênticas e licenciadas quando existirem. Os demais estilos do Lemo-Opuscar continuam disponíveis; o usuário escolhe.

## Estrutura do roteiro (padrão observado)

1. **Título como primeira fala.** O título começa com "E se" e é dito e exibido nos primeiros segundos. Em Momentos Históricos, a pergunta convida a testemunhar o fato; o fato em si não vira hipótese.
2. **Âncora factual (até ~15 s).** Data, lugar e pessoas: "Outubro de 1972. Um avião cai na neve, a mais de 3.500 metros." / "Aconteceu na missão STS-51L, em 28 de janeiro de 1986."
3. **Pergunta aberta ou risco.** O que está em jogo e o que o espectador ainda não sabe: "Como encontrar e retirar todos, a quase 700 metros de profundidade?"
4. **Desenvolvimento.** Cronologia clara, cada fala com um fato verificável (número, hora, nome). Mostrar decisões e causas; separar causa comprovada, interpretação e incerteza.
5. **Lição ou desfecho.** O que mudou depois (regras, resgates, aprendizados), dito sem moralismo.
6. **Pergunta final.** Penúltima fala; também na tela. Termina em reflexão que o espectador responde nos comentários: "Quanto da sobrevivência de cada um depende do grupo?"
7. **Convite falado.** Última fala, sempre este texto: "Inscreva-se no canal e descubra mais cenários incríveis!" Termina até 0,25 s depois do início da vinheta. É a única chamada à ação do vídeo.

## Aberturas e títulos

- Abertura impactante vem de fato concreto e consequência real, sem clickbait enganoso: o título prometido tem de ser entregue pelo filme.
- Título: começa com "E se", em forma de pergunta que termina em "?", até 100 caracteres. Preferir nome, data ou número reais quando couberem. O título integral também é o texto da thumbnail (regra de PRODUCAO.md).
- Descrição e legendas: português do Brasil, fiéis à narração e a FACTS.md; ressalvas e identificação de reconstrução ou simulação quando aplicáveis.

## Palavras e recursos

- Padrões que já aparecem nos roteiros: "Aconteceu em…" / "Aconteceu na missão…", "Em [data]…", "Foram [n] [unidade].", "Depois, [quem] apontou…", "Segundo [fonte]…".
- Evitar: superlativos vazios ("chocante", "inacreditável", "assombroso", "você não vai acreditar"), "segredo", "ninguém sabe" sem fonte, gíria de internet, perguntas retóricas empilhadas, "antes de começar", pedidos de curtir/compartilhar.
- Nunca inventar: números, falas de pessoas reais, cenas com imagem gráfica, imagem gerada por IA apresentada como arquivo autêntico, fontes. Reconstituição é identificada como tal.
- Nomes próprios, citações e identificadores ficam no idioma original; mapas sem fronteiras (salvo IBGE, com crédito).
- Pausas nunca são mudas: respiro de cerca de 1 s com ambiência ou grave. Sem chiado, vento largo ou whoosh de ruído.

## O que as skills podem e não podem decidir

- Podem sugerir ganchos, títulos, descrições e priorização; o usuário aprova, e a publicação é manual.
- Não substituem a direção de PRODUCAO.md/TREATMENT.md, os estilos, o storyboard (quando pedido), as aprovações nem os validadores.
- Pontuações heurísticas (`hookscore.py`, `title.py`) não medem audiência. Só os dados exportados do YouTube Studio medem.
