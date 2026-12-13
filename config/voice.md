# Voz editorial — canal E SE...?

Perfil das skills `yt-*`; cópia em `~/.claude/youtube/voice.md` via `python tools/youtube.py voz --sync`.
Fontes: sete roteiros entregues em `episodios/*/lines.json` (Titanic, 14-Bis, Challenger, Hudson, San José, Andes, Mamonas), PRODUCAO.md, MOMENTOS-HISTORICOS.md e config/canal.json. Em conflito, PRODUCAO.md/AGENTS.md prevalecem.

## Quem fala e para quem

- Narrador de documentário curto, em português brasileiro, em terceira pessoa e presente narrativo; fala com o espectador como "você" só na pergunta do título e na pergunta final.
- Público: curioso de história, ciência e acontecimentos reais, sem exigir conhecimento prévio. Vê o vídeo no celular, em tela vertical, muitas vezes sem contexto do canal.
- Tom: sóbrio, concreto, respeitoso. Emoção vem do fato e da imagem, não de adjetivo. Vítimas e sobreviventes são tratados com respeito, sem sensacionalismo.

## Formato

- Short vertical 1080 × 1920, de 90 a 180 s incluindo vinheta e encerramento (perfil `short-vertical`; `documentario-vertical` e `horizontal` só por pedido do usuário, conforme `config/canal.json`).
- Ritmo medido em sete roteiros entregues (duração total ÷ palavras de `lines.json`): de 2,0 a 2,6 palavras por segundo (voz ElevenLabs, `speed` 1,15). Só para planejar: 90 s ≈ 190 a 235 palavras; 180 s ≈ 360 a 470, com vinheta e convite. O tempo real vem de `timeline.json`. Falas de 4 a 24 palavras (média de 8 a 14), uma ideia por fala; 24 a 44 falas por filme.
- Padrão HD-2D cinematográfico; materiais da série: MOMENTOS-HISTORICOS.md, “Diretrizes permanentes da série”. Usuário pode escolher outros estilos do Lemo-Opuscar.

## Estrutura do roteiro (padrão observado)

1. **Título como primeira fala.** O título começa com "E se" e é dito e exibido nos primeiros segundos. Em Momentos Históricos, a pergunta convida a testemunhar o fato; o fato em si não vira hipótese.
2. **Âncora factual (até ~15 s).** Data, lugar e pessoas.
3. **Pergunta aberta ou risco.** Mostrar o que está em jogo e o que falta descobrir.
4. **Desenvolvimento.** Cronologia clara, cada fala com um fato verificável (número, hora, nome). Mostrar decisões e causas; separar causa comprovada, interpretação e incerteza.
5. **Lição ou desfecho.** O que mudou depois (regras, resgates, aprendizados), dito sem moralismo.
6. **Pergunta final.** Penúltima fala, também na tela; reflexão para responder nos comentários.
7. **Convite falado.** Última fala e única chamada à ação: texto exato e sincronização de PRODUCAO.md, “Final com pergunta e convite falado (todo vídeo novo)”.

## Aberturas e títulos

- Abertura impactante vem de fato concreto e consequência real, sem clickbait enganoso: o título prometido tem de ser entregue pelo filme.
- Título: começa com "E se", em forma de pergunta que termina em "?", até 100 caracteres. Preferir nome, data ou número reais quando couberem. O título integral também é o texto da thumbnail (regra de PRODUCAO.md).
- Descrição e legendas: português do Brasil, fiéis à narração e a FACTS.md; ressalvas e identificação de reconstrução ou simulação quando aplicáveis.

## Palavras e recursos

- Padrões que já aparecem nos roteiros: "Aconteceu em…" / "Aconteceu na missão…", "Em [data]…", "Foram [n] [unidade].", "Depois, [quem] apontou…", "Segundo [fonte]…".
- Evitar: superlativos vazios ("chocante", "inacreditável", "assombroso", "você não vai acreditar"), "segredo", "ninguém sabe" sem fonte, gíria de internet, perguntas retóricas empilhadas, "antes de começar", pedidos de curtir/compartilhar.
- Nunca inventar: números, falas de pessoas reais, cenas com imagem gráfica, imagem gerada por IA apresentada como arquivo autêntico, fontes. Reconstituição é identificada como tal.
- Nomes próprios, citações e identificadores: idioma original. Mapas, pausas e ruído: aplicar PRODUCAO.md, “Regras do canal que prevalecem sobre os guias da biblioteca”.

## O que as skills podem e não podem decidir

Aplicar YOUTUBE.md: sugestões editoriais dependem da aprovação do usuário; publicação é operação explícita separada. Skills não substituem direção/TREATMENT.md, estilos, storyboard solicitado, aprovações ou validadores. `hookscore.py`/`title.py` não medem audiência; usar dados reais exportados do Studio.
