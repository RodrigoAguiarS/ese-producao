# Perfil de entrada para a skill yt-script — ia

Contrato do perfil, sem roteiro de teste.

## Insumos

Ler `../config/voice.md`, `../config/canal.json`, `../config/yt-script.json`,
`../config/visual.json` (regras do canal, sem estilo) e `../config/legendas.json`, relativos a este arquivo.
Aplicar a skill yt-script instalada, incluindo as 21 fórmulas e o pontuador
pt-BR compartilhado. Não sincronizar nem substituir o perfil global de voz
do E SE. Não escrever roteiro fora da execução da metodologia yt-script.

## Identidade

Style: living-screencast (Lemo Opuscar), fixo para todos os episódios do canal. Indicações `[ON SCREEN: ...]` acontecem na janela de terminal/conversa do canal; ver [voz editorial](../config/voice.md#identidade-visual-fixa).

## Pedido ao gerador

A partir do tema recebido, gerar cinco ganchos alternativos, pontuá-los e
apresentar os dois melhores. O gancho escolhido começa imediatamente, nos
primeiros três segundos, sem obrigatoriedade de narrar o título antes dele.
Prosseguir por gancho, virada, desenvolvimento, entrega da promessa e fechamento.
Vincular cada unidade às falas e à indicação `[ON SCREEN: ...]`, fora da narração.
A promessa do gancho é uma coisa que o espectador passa a entender ou consegue fazer.

O fim do roteiro volta à imagem da abertura (loop visual).

Entregar `lines.json` e `editorial/yt-script.json` no novo episódio, com vínculos,
avaliações editoriais e revisão factual reais. Em cada fala, `text` é a legenda e
`say` (opcional) é a pronúncia; usar `say` só em nomes e siglas, sem reescrever a frase.

Além de `on_screen`, um beat pode trazer `visual` (opcional): os dados do gráfico ou
diagrama, que a página do episódio lê em `timeline.json` (`scenes[].visual`). Quando
existe, é validado:

~~~json
{
  "type": "simple_diagram",
  "title": "Como a resposta nasce",
  "caption": "Simplificação",
  "data": [{"label": "Sua pergunta"}, {"label": "Modelo"}, {"label": "Próxima palavra"}]
}
~~~

Tipos aceitos: `animated_text`, `bar_chart`, `line_chart`, `comparison` e `simple_diagram`;
a aparência é a do estilo do Lemo, desenhada pela página do episódio.
Usar até seis elementos, títulos e rótulos curtos e unidades explícitas.
Gráficos numéricos exigem `illustrative` booleano; dados reais exigem `source`.
Texto e diagramas usam `data` com objetos `label`, sem inventar valores.
Fazer `on_screen` corresponder ao desenho da página; inspecionar a animação real antes de aprovar.

## Página do episódio

Visual em `index.html` e `src/` do episódio, no estilo do canal e STYLE.md, DEMO.md, DIRECTOR.md e TECHNIQUE.md do Lemo. `film-data` grava `film-data.json` (título, estilo, timeline com cenas e blocos de
legenda, regras visuais e cores das legendas) e `src/legendas.mjs`. A página:

- carrega `film-data.json` e usa `import { drawSubtitles, subtitleState } from './src/legendas.mjs'`;
- expõe `window.DUR`, `window.render(t)`, `window.TEXTS()` (caixas dos textos, para o readcheck),
  `window.SUBTITLE_STATE(t)`, `window.FILM_CONTRACT = { channel: 'ia', logo: false, openingSting: false, burnIn: true }`
  e `window.READY = true`;
- anima digitação, enter e saída nos instantes de `timeline.sfx` (os mesmos em que os efeitos soam);
- faz o último quadro emendar no primeiro, inclusive a fase do cursor (a etapa compara os dois);
- desenha as legendas no canvas por cima do estilo, na área segura de `visual.json`, sem logo,
  vinheta ou saudação nos três primeiros segundos;
- identifica gráficos hipotéticos e exemplos ilustrativos e mostra a fonte dos dados reais.
- com `?capa=1` na URL (etapa publicacao), não desenha legendas; se compuser o título da capa, declarar
  `publicacao.capa.titulo_pela_pagina: true` no episode.json (README, Master e entrega).

Duração/abertura: seguir [voz editorial](../config/voice.md). Não acelerar voz para compensar texto excessivo. CTA: `closing_invite` no JSON do canal; quando o usuário pedir outro só para um episódio, `closing_invite: {"text", "reason"}` em `editorial/yt-script.json`.

## Evidências e limites

Fontes verificáveis para afirmações sobre ferramentas, empresas, leis e números: documentação e anúncios oficiais, páginas de preço e política, artigos. Registrar data de consulta e versão. Resposta de IA mostrada como real precisa ter sido gerada de fato (FACTS.md: ferramenta, modelo, data e pedido); caso contrário, aparece como exemplo ilustrativo. A skill orienta o agente; o Python local valida arquivos preenchidos, sem gerar texto autonomamente. Serviço gerador externo solicitado exige identificação/conexão antes do roteiro.
