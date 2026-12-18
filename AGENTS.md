# Produção dos canais

Motor único, um canal por pasta em `canais/`. Definir o canal antes de agir; sem indicação, o pedido é do E SE...?.

- **E SE...?** (`canais/e_se/`, padrão): mapa abaixo.
- **Finanças** (`canais/financas_explicador/`): [README](canais/financas_explicador/README.md) e [catálogo](canais/financas_explicador/FINANCAS_VIDEOS.md). Não aplicar identidade, voz, CTA ou estética do E SE...?.

Caminhos como `config/` e `episodios/` são relativos à pasta do canal; comandos rodam na raiz do repositório. O motor (`tools/`) é compartilhado: mudança nele vale para todos os canais e precisa passar nos testes de ambos (README.md, “Verificação da infraestrutura”).

## Canal E SE...?

Entrada única para agentes. Antes de agir, leia [PRODUCAO.md](PRODUCAO.md): regras essenciais, fluxo, fontes de verdade e aprovações. Depois siga o mapa abaixo, consultando as referências da etapa e os trechos necessários/alterados.

## Mapa de leitura

| Quando | Ler/consultar | Responsabilidade |
|---|---|---|
| Receber pedido de vídeo | [Entrada e escopo](PRODUCAO.md#entrada-e-escopo); [PROMPT-VIDEO.md](canais/e_se/PROMPT-VIDEO.md) só para exemplos de pedido | Padrões e limites do trabalho local |
| Tema/ID de Momentos Históricos | [Diretrizes da série](canais/e_se/MOMENTOS-HISTORICOS.md#diretrizes-permanentes-da-série), [controle](canais/e_se/MOMENTOS-HISTORICOS.md#controle-de-produção) e linha do ID no [catálogo](canais/e_se/MOMENTOS-HISTORICOS.md#catálogo) | Acervo autêntico, recorte, estilo padrão, vínculo e status |
| Criar ou retomar; após compactação | [Fluxo de trabalho](PRODUCAO.md#fluxo-de-trabalho), item 2; contexto/status e TREATMENT.md, DECISOES.md, PENDENCIAS.md do episódio | Continuidade, decisões e pendências |
| Pesquisar e dirigir | [Direção](PRODUCAO.md#direção-o-que-o-treatmentmd-precisa-conter), fluxo item 3 e guias do Lemo ali exigidos | Fontes, estruturas, planos e estilo; respeitar a ordem tratamento/demo |
| Criar roteiro ou reescrever/remasterizar | [YOUTUBE.md — Roteiros obrigatórios](canais/e_se/YOUTUBE.md#roteiros-obrigatórios-com-yt-script), [config/voice.md](canais/e_se/config/voice.md) e yt-script/SKILL.md inteiro | Executar a metodologia e o pontuador pt-BR; conferir script-check antes da direção/voz; preservar a identidade e os contratos legados |
| Usar apoio editorial do YouTube | [YOUTUBE.md](canais/e_se/YOUTUBE.md) e [config/voice.md](canais/e_se/config/voice.md); SKILL.md pertinente à etapa | Seleção e limites das skills existentes |
| Recomendar temas do catálogo sem produzir | [YOUTUBE.md — Dados reais](canais/e_se/YOUTUBE.md#dados-reais); [comando recomendar](README.md#recomendar--pesquisa-automática-de-pautas) | Pesquisa pública com yt-viral, evidências e limites; recomendação não inicia produção |
| Preparar código, voz ou executar etapas | [Referência técnica](PRODUCAO.md#referência-técnica), especialmente Narração, Manifesto e parâmetros, Cache e retomada; README operacional pertinente | Insumos, ferramentas, custos e execução |
| Inspecionar, renderizar e entregar | [Aprovações e revisão final](PRODUCAO.md#aprovações-e-revisão-final) e [Entregáveis](PRODUCAO.md#entregáveis) | Evidências, audição humana, arquivos finais e estado real da entrega |
| Enviar/agendar ou operar comentários, sob pedido | [PROMPT-ENVIO.md](canais/e_se/PROMPT-ENVIO.md) ou [PROMPT-COMENTARIOS.md](canais/e_se/PROMPT-COMENTARIOS.md), depois a seção operacional indicada | Operações externas separadas da produção |

## Onde manter as regras

[PRODUCAO.md — Fonte de verdade de cada regra](PRODUCAO.md#fonte-de-verdade-de-cada-regra) define os responsáveis e a precedência. Este arquivo orienta a leitura; prompts são exemplos de entrada. Ao atualizar uma regra, editar seu documento responsável e usar referências nos demais, sem copiar seu conteúdo. O mapa não dispensa leituras integrais exigidas pelo fluxo.
