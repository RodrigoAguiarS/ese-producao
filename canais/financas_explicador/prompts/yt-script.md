# Perfil de entrada para a skill yt-script — financas_explicador

Este documento configura um novo canal. Não contém um roteiro de teste.

## Insumos

Ler `../config/voice.md`, `../config/canal.json`, `../config/yt-script.json`,
`../config/visual.json` e `../config/legendas.json`, relativos a este arquivo.
Aplicar a skill yt-script instalada, incluindo as 21 fórmulas e o pontuador
pt-BR compartilhado. Não sincronizar nem substituir o perfil global de voz
do E SE. Não escrever roteiro fora da execução da metodologia yt-script.

## Pedido ao gerador

A partir do tema recebido, gerar cinco ganchos alternativos, pontuá-los e
apresentar os dois melhores. O gancho escolhido começa imediatamente, nos
primeiros três segundos, sem obrigatoriedade de narrar o título antes dele.
Prosseguir por gancho, virada, desenvolvimento, entrega da promessa e fechamento.
Vincular cada unidade às falas e à indicação `[ON SCREEN: ...]`, fora da narração.

Entregar `lines.json` e `editorial/yt-script.json` no novo episódio, com vínculos,
avaliações editoriais e revisão factual reais. Gerar indicações de gráficos
simples e texto animado. Além de `on_screen`, cada beat exige `visual`, consumido
pelos componentes de `templates/film.mjs`:

~~~json
{
  "type": "bar_chart",
  "title": "O saldo aumenta",
  "caption": "10% por período",
  "unit": "R$",
  "illustrative": true,
  "data": [{"label": "Início", "value": 100}, {"label": "1º período", "value": 110}]
}
~~~

O exemplo acima documenta o contrato, não um roteiro pronto. Tipos disponíveis:
`animated_text`, `bar_chart`, `line_chart`, `comparison` e `simple_diagram`.
Usar até seis elementos, títulos e rótulos curtos e unidades explícitas.
Gráficos numéricos exigem `illustrative` booleano; dados reais exigem `source`.
Texto e diagramas usam `data` com objetos `label`, sem inventar valores.
O `on_screen` deve corresponder ao visual escolhido, sem prometer imagens
que o componente não implementa. Inspecionar a animação real antes de aprovar.

Planejar 60 s e aceitar 45–65 s medidos após a voz. Não compensar excesso de
texto acelerando a voz. O texto do CTA vem de `closing_invite` no JSON do canal.
Não inserir saudação, logo, apresentação institucional ou vinheta na abertura.

## Evidências e limites

Usar fontes verificáveis para afirmações e números financeiros. Declarar data,
unidades e premissas de exemplos. Não inventar rentabilidade nem prometer ganho.
A skill instalada orienta um agente: o módulo Python local valida arquivos já
preenchidos e não é uma API autônoma de geração. Se o pedido exigir um serviço
gerador externo, sua identificação e conexão precisam preceder o roteiro.
