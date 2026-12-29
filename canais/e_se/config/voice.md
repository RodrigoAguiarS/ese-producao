# Voz editorial — canal E SE...?

Perfil das skills `yt-*`; cópia `~/.claude/youtube/voice.md` via `python tools/youtube.py voz --sync`.
Base: sete `episodios/*/lines.json` entregues (Titanic, 14-Bis, Challenger, Hudson, San José, Andes, Mamonas), PRODUCAO.md, MOMENTOS-HISTORICOS.md e config/canal.json. Autoridade por domínio: PRODUCAO.md; método obrigatório: yt-script, adaptado por YOUTUBE.md. Este perfil define a identidade.

## Quem fala e para quem

- Narrador documental em pt-BR, terceira pessoa e presente narrativo. “Você” só nas perguntas do título e final.
- Público curioso de história, ciência e fatos reais, sem conhecimento prévio; assiste no celular vertical, frequentemente sem contexto do canal.
- Tom sóbrio, concreto e respeitoso. Emoção do fato/imagem, não de adjetivos; sem sensacionalismo, respeitando vítimas/sobreviventes.

## Formato

- `short-vertical`: 1080×1920, 90–180 s incluindo encerramento/vinheta. `documentario-vertical` e `horizontal` só por pedido (config/canal.json).
- Planejamento medido nos sete roteiros (duração total ÷ palavras): 2,0–2,6 palavras/s, ElevenLabs `speed` 1,15. Essas medidas são de falas gravadas sem contexto; com `elevenlabs.context` a fala saiu cerca de 10% mais lenta numa amostra de seis falas (2026-12-29): planejar na parte baixa da faixa de palavras e conferir a duração real. Com vinheta/convite: 90 s ≈190–235 palavras; 180 s ≈360–470. Tempo real: timeline.json. Uma ideia por fala, 4–24 palavras (média 8–14), 24–44 falas/filme.
- Padrão HD-2D cinematográfico; materiais: MOMENTOS-HISTORICOS.md, “Diretrizes permanentes da série”. Usuário pode escolher outro estilo do Lemo-Opuscar.

## Progressão do roteiro

1. **Título:** primeira fala, dito/exibido nos primeiros segundos, começa com “E se”. Na série histórica, convida a testemunhar; não transforma fato em hipótese.
2. **Gancho (~15 s):** confirmar promessa, abrir pergunta, indicar desfecho; âncora factual cedo (data/lugar/pessoas quando aplicáveis). Cinco alternativas pontuadas em português conforme YOUTUBE.md.
3. **Virada:** explicitar percurso e iniciar ação, sem apresentação do canal/convite antecipado.
4. **Desenvolvimento:** uma ideia/unidade, com imagem indicada; progressão de fatos, decisões e causas. Separar causa comprovada, interpretação e incerteza. Reordenar cronologia só com transições claras, sem distorção, servindo à promessa.
5. **Entrega:** responder explicitamente ao gancho; consequências/aprendizados pertinentes, sem moralismo.
6. **Pergunta final:** penúltima fala, também na tela; reflexão para comentários.
7. **Convite:** última fala e única CTA; texto/sincronização de [PRODUCAO.md](../../../PRODUCAO.md#final-com-pergunta-e-convite-falado-todo-vídeo-novo).

## Aberturas e títulos

- Impacto por fato concreto/consequência real; sem clickbait enganoso. Entregar a promessa.
- Título: “E se” … “?”, ≤100 caracteres; preferir nome/data/número reais quando couberem. Thumbnail: título integral conforme PRODUCAO.md.
- Descrição/legendas: pt-BR, fiéis à narração/FACTS.md, com ressalvas e identificação de reconstrução/simulação aplicáveis.

## Palavras e recursos

- Padrões do acervo: “Aconteceu em…” / “Aconteceu na missão…”, “Em [data]…”, “Foram [n] [unidade].”, “Depois, [quem] apontou…”, “Segundo [fonte]…”.
- Evitar superlativos vazios (“chocante”, “inacreditável”, “assombroso”, “você não vai acreditar”), “segredo”/“ninguém sabe” sem fonte, gíria de internet, perguntas retóricas empilhadas, “antes de começar” e pedidos de curtir/compartilhar.
- Nunca inventar números, falas de pessoas reais ou fontes, nem criar cenas com imagem gráfica ou apresentar imagem de IA como arquivo autêntico. Identificar reconstituições.
- Nomes próprios, citações e identificadores: idioma original. Mapas/pausas/ruído: PRODUCAO.md, “Regras do canal que prevalecem sobre os guias da biblioteca”.

## O que as skills podem e não podem decidir

Seguir [YOUTUBE.md](../YOUTUBE.md): yt-script obrigatório, execução/evidências pt-BR, decisões rotineiras sem nova parada e desvios da recomendação com justificativa/aprovação humana. Preservar direção/TREATMENT.md, estilos, storyboard solicitado, aprovações e validadores. Publicação exige pedido separado. Pontuação não mede audiência nem verifica fatos; desempenho exige dados reais.
