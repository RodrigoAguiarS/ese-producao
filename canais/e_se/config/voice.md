# Voz editorial — canal E SE...?

Perfil das skills `yt-*`; cópia em `~/.claude/youtube/voice.md` via `python tools/youtube.py voz --sync`.
Fontes: sete roteiros entregues em `episodios/*/lines.json` (Titanic, 14-Bis, Challenger, Hudson, San José, Andes, Mamonas), PRODUCAO.md, MOMENTOS-HISTORICOS.md e config/canal.json. Hierarquia por domínio: PRODUCAO.md; metodologia de roteiro obrigatória: yt-script com as adaptações autorizadas em YOUTUBE.md. Este perfil preserva a identidade do canal.

## Quem fala e para quem

- Narrador de documentário curto, em português brasileiro, em terceira pessoa e presente narrativo; fala com o espectador como "você" só na pergunta do título e na pergunta final.
- Público: curioso de história, ciência e acontecimentos reais, sem exigir conhecimento prévio. Vê o vídeo no celular, em tela vertical, muitas vezes sem contexto do canal.
- Tom: sóbrio, concreto, respeitoso. Emoção vem do fato e da imagem, não de adjetivo. Vítimas e sobreviventes são tratados com respeito, sem sensacionalismo.

## Formato

- Short vertical 1080 × 1920, de 90 a 180 s incluindo vinheta e encerramento (perfil `short-vertical`; `documentario-vertical` e `horizontal` só por pedido do usuário, conforme `config/canal.json`).
- Ritmo medido em sete roteiros entregues (duração total ÷ palavras de `lines.json`): de 2,0 a 2,6 palavras por segundo (voz ElevenLabs, `speed` 1,15). Só para planejar: 90 s ≈ 190 a 235 palavras; 180 s ≈ 360 a 470, com vinheta e convite. O tempo real vem de `timeline.json`. Falas de 4 a 24 palavras (média de 8 a 14), uma ideia por fala; 24 a 44 falas por filme.
- Padrão HD-2D cinematográfico; materiais da série: MOMENTOS-HISTORICOS.md, “Diretrizes permanentes da série”. Usuário pode escolher outros estilos do Lemo-Opuscar.

## Progressão do roteiro

1. **Título como primeira fala.** O título começa com "E se" e é dito e exibido nos primeiros segundos. Em Momentos Históricos, a pergunta convida a testemunhar o fato; o fato em si não vira hipótese.
2. **Gancho nos primeiros ~15 s.** Confirmar a promessa, abrir uma pergunta e indicar que existe desfecho. Inserir âncora factual cedo (data, lugar e pessoas quando aplicáveis). Cinco alternativas pontuadas em português, seguindo YOUTUBE.md.
3. **Virada.** Explicitar o percurso do vídeo e começar a mostrar a ação, sem apresentação do canal nem convite antecipado.
4. **Desenvolvimento.** Uma ideia por unidade, com indicação do que aparece na tela. Fatos, decisões e causas em progressão clara; separar causa comprovada, interpretação e incerteza. Cronologia pode ser reorganizada para servir à promessa, com transições compreensíveis e sem distorcer os acontecimentos.
5. **Entrega da promessa.** Responder explicitamente ao que o gancho abriu. Consequências e aprendizados, quando pertinentes, sem moralismo.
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

Aplicar YOUTUBE.md: yt-script é obrigatório nos roteiros novos; o adaptador pt-BR executa seu motor e registra as evidências. Escolhas rotineiras dentro do método não criam novas paradas; desvios da recomendação exigem justificativa e aprovação humana. Direção/TREATMENT.md, estilos, storyboard solicitado, aprovações e validadores permanecem. Publicação é operação explícita separada. Pontuação editorial não mede audiência nem verifica fatos; melhoria de desempenho exige dados reais.
