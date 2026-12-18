# Finanças — Catálogo de vídeos

Fonte editorial do canal `financas_explicador`: diretrizes, pautas, IDs, ganchos sugeridos, vínculos e provas. Operação técnica: [README.md](README.md). Voz editorial: [config/voice.md](config/voice.md). Roteiro: [prompts/yt-script.md](prompts/yt-script.md). Ler este catálogo não inicia produção.

## Diretrizes permanentes do canal

- Perfil, duração, voz e legendas: seguir `config/canal.json`, `config/visual.json` e `config/voice.md`; o estilo visual e o FPS vêm do Lemo, escolhidos por vídeo como no E SE...? (`short-vertical` 1080 × 1920, 45–65 s, preferir cerca de 60 s). Não herdar título "E se", vinheta, CTA ou estética do E SE.
- O gancho sugerido é ponto de partida, não roteiro aprovado. A skill yt-script continua obrigatória: cinco alternativas pontuadas, top 2 e escolha registrada em `editorial/yt-script.json`. O gancho sugerido pode ser um dos cinco candidatos.
- Fatos, taxas, regras e limites conferidos em fontes oficiais na data da produção (por exemplo Banco Central, Tesouro Nacional, B3, CVM, Receita Federal, INSS/gov.br, Procon, birôs de crédito). Registrar em FACTS.md com data de consulta; a coluna Fontes é ponto de partida, não pesquisa concluída.
- Taxas e rendimentos mudam: nunca fixar número sem fonte e data. Simulações e exemplos são identificados (`illustrative: true`); dados reais exigem `source`.
- Educação financeira, não recomendação individual: sem promessa de rentabilidade, sem indicar produto, banco ou corretora específicos, sem "garantido". Separar fato, regra geral, exceção e opinião.
- Afirmações absolutas dos ganchos ("a mais cara", "o mais seguro", "rende mais") só ficam se confirmadas pela fonte; senão, reescrever o gancho com a ressalva.
- Sincronização não aprova mídia; critérios de entrega em [README.md — Master e entrega](README.md#master-e-entrega).

## Controle de produção

| Status | Significado |
|---|---|
| PENDENTE | Pauta sem manifesto; conferir o acervo antes de criar. |
| EM PRODUÇÃO | Manifesto vinculado, sem entrega comprovada. |
| PRODUZIDO | Master, validação e entrega comprovados por checkpoints, relatórios e hashes. |
| PUBLICADO | URL do vídeo enviado ao YouTube (público ou agendado) com entrega comprovada. |

Regras:

- IDs FIN-001… são permanentes: não reutilizar. Preservar colunas; não usar `|` nas células; `—` = não registrado.
- Sem manifesto, o status é PENDENTE. Vínculo, status e evidência são mantidos por `ese.ps1 momentos sync --canal financas_explicador` (também ao fim de `run`/`approve` de episódio vinculado) a partir de manifesto, checkpoints, relatórios e hashes; não editar à mão. A URL entra por `youtube videos sync-momentos`, nunca por inferência.
- Não inventar fontes nem URLs. MP4, capa e textos de publicação não comprovam conclusão nem publicação.
- Pautas do mesmo cluster não devem repetir a mesma promessa; ao produzir uma, conferir os vídeos já vinculados do cluster.

```powershell
.\canais\financas_explicador\financas.ps1 check --production   # confere o perfil
.\canais\financas_explicador\financas.ps1 new nome-do-video     # somente sob pedido de produção
.\canais\financas_explicador\financas.ps1 plan nome-do-video    # caracteres de voz, sem gastar
.\canais\financas_explicador\financas.ps1 new nome-do-video --pauta FIN-001   # vincula a pauta; o título inicial é a pauta
.\ese.ps1 momentos status --canal financas_explicador       # contagens e próxima pauta
.\yt.ps1 recomendar --canal financas_explicador             # pautas com mais sinal de audiência pública (não inicia produção)
```

## Decisões vigentes

- 2026-12-17: catálogo criado com 36 pautas em 5 clusters (reserva de emergência, orçamento, dívidas e crédito, primeiros investimentos, aposentadoria). Todas PENDENTE, sem manifesto nem fontes registradas.

## Clusters

| Cluster | Tema | IDs |
|---|---|---|
| 1 | 💰 Reserva de Emergência | FIN-001 a FIN-007 |
| 2 | 💸 Orçamento e Controle de Gastos | FIN-008 a FIN-014 |
| 3 | 📉 Dívidas e Crédito | FIN-015 a FIN-021 |
| 4 | 📈 Primeiros Investimentos | FIN-022 a FIN-030 |
| 5 | 🧓 Aposentadoria e Longo Prazo | FIN-031 a FIN-036 |

## Catálogo

| ID | Cluster | Pauta | Gancho sugerido (0–3 s) | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| FIN-001 | 1 | Quanto guardar de reserva (3 vs 6 meses) | “3 meses ou 6 meses? Depende de uma coisa que quase ninguém olha.” | — | PENDENTE | — | — | — | — |
| FIN-002 | 1 | Onde deixar a reserva (liquidez diária) | “Sua reserva não pode ficar em qualquer lugar. Precisa de uma coisa: liquidez.” | — | PENDENTE | — | — | — | — |
| FIN-003 | 1 | Erro de usar a reserva para investir | “Você está usando o dinheiro da emergência para investir. Isso é emergência esperando acontecer.” | — | PENDENTE | — | — | — | — |
| FIN-004 | 1 | Reserva para autônomo vs CLT | “Autônomo precisa de reserva maior. E o motivo é simples.” | — | PENDENTE | — | — | — | — |
| FIN-005 | 1 | Como montar reserva ganhando pouco | “Ganha pouco e acha que não dá para guardar? Dá. Mas o método é outro.” | — | PENDENTE | — | — | — | — |
| FIN-006 | 1 | Reserva em conta remunerada vale a pena? | “Conta remunerada rende menos que CDB? Depende do que você compara.” | — | PENDENTE | — | — | — | — |
| FIN-007 | 1 | Reserva de emergência para casais | “Casal com reserva separada ou junta? A resposta muda o risco.” | — | PENDENTE | — | — | — | — |
| FIN-008 | 2 | Por que o dinheiro some antes do fim do mês | “Seu dinheiro some antes do fim do mês? Não é só disciplina.” | — | PENDENTE | — | — | — | — |
| FIN-009 | 2 | Método 50/30/20 adaptado à realidade brasileira | “O 50/30/20 funciona no Brasil? Só com um ajuste.” | — | PENDENTE | — | — | — | — |
| FIN-010 | 2 | Gastos invisíveis (assinaturas, delivery, taxas) | “Você tem 5 assinaturas e não usa 3. Isso é dinheiro vazando.” | — | PENDENTE | — | — | — | — |
| FIN-011 | 2 | Como fazer orçamento em 5 minutos | “Orçamento não precisa de planilha. Precisa de 5 minutos e uma regra.” | — | PENDENTE | — | — | — | — |
| FIN-012 | 2 | Separar dinheiro por potes (metas) | “Quem separa o dinheiro por objetivo gasta menos. E o motivo é psicológico.” | — | PENDENTE | — | — | — | — |
| FIN-013 | 2 | Gastos por impulso: o gatilho de 24h | “A regra das 24 horas funciona para compra por impulso. Mas tem exceção.” | — | PENDENTE | — | — | — | — |
| FIN-014 | 2 | Como cortar gasto sem perder qualidade de vida | “Cortar gasto não é parar de viver. É cortar o que você não percebe.” | — | PENDENTE | — | — | — | — |
| FIN-015 | 3 | Rotativo do cartão: por que é a dívida mais cara | “O rotativo do cartão é a dívida mais cara do Brasil. E tem saída.” | — | PENDENTE | — | — | — | — |
| FIN-016 | 3 | Ordem certa para pagar dívidas | “Pagar dívida na ordem errada te faz perder dinheiro. A ordem é essa.” | — | PENDENTE | — | — | — | — |
| FIN-017 | 3 | Negociar dívida: o que funciona | “Negociar dívida não é pedir desconto. É saber o que falar.” | — | PENDENTE | — | — | — | — |
| FIN-018 | 3 | Cheque especial vs empréstimo pessoal | “Cheque especial ou empréstimo? A diferença de juros é brutal.” | — | PENDENTE | — | — | — | — |
| FIN-019 | 3 | Como sair do Serasa (passo a passo) | “Está no Serasa? O caminho para sair é mais curto do que parece.” | — | PENDENTE | — | — | — | — |
| FIN-020 | 3 | Dívida boa vs dívida ruim | “Nem toda dívida é ruim. Mas a maioria é. A diferença é uma pergunta.” | — | PENDENTE | — | — | — | — |
| FIN-021 | 3 | Consignado vale a pena? | “Consignado tem juro baixo. Mas tem uma pegadinha.” | — | PENDENTE | — | — | — | — |
| FIN-022 | 4 | 3 perguntas antes de investir em qualquer coisa | “Antes de investir, responda 3 perguntas. Se não souber a segunda, não invista.” | — | PENDENTE | — | — | — | — |
| FIN-023 | 4 | Tesouro Selic para iniciante | “Tesouro Selic é o investimento mais seguro do país. Mas não é para tudo.” | — | PENDENTE | — | — | — | — |
| FIN-024 | 4 | CDB de liquidez diária: quando faz sentido | “CDB de liquidez diária rende mais que poupança. Mas tem condição.” | — | PENDENTE | — | — | — | — |
| FIN-025 | 4 | Poupança ainda vale a pena? | “Poupança ainda vale a pena? Depende do prazo. E do objetivo.” | — | EM PRODUÇÃO | episodios/poupanca-ainda-vale-a-pena/episode.json | — | — | validação/entrega pendente |
| FIN-026 | 4 | Renda fixa vs renda variável (diferença simples) | “Renda fixa ou variável? A diferença não é o risco. É a previsibilidade.” | — | PENDENTE | — | — | — | — |
| FIN-027 | 4 | Como começar a investir com R$ 100 | “Com R$ 100 já dá para investir. Mas o primeiro passo não é o investimento.” | — | PENDENTE | — | — | — | — |
| FIN-028 | 4 | O que é CDI e por que ele aparece em tudo | “CDI aparece em todo lugar. Mas você sabe o que é?” | — | PENDENTE | — | — | — | — |
| FIN-029 | 4 | Erro de investir sem reserva | “Investir sem reserva é o erro que faz você vender no pior momento.” | — | PENDENTE | — | — | — | — |
| FIN-030 | 4 | Fundo de investimento: vale a pena para iniciante? | “Fundo de investimento para iniciante? Depende da taxa.” | — | PENDENTE | — | — | — | — |
| FIN-031 | 5 | Quanto precisa para se aposentar | “Quanto você precisa para se aposentar? A conta é mais simples do que parece.” | — | PENDENTE | — | — | — | — |
| FIN-032 | 5 | INSS vs previdência privada | “INSS ou previdência privada? A resposta não é ‘os dois’.” | — | PENDENTE | — | — | — | — |
| FIN-033 | 5 | Tesouro IPCA+ para longo prazo | “Tesouro IPCA+ é para aposentadoria? Pode ser. Mas tem risco.” | — | PENDENTE | — | — | — | — |
| FIN-034 | 5 | Começar a investir para aposentadoria aos 40 | “Começou aos 40? Ainda dá. Mas o aporte precisa ser maior.” | — | PENDENTE | — | — | — | — |
| FIN-035 | 5 | O erro de depender só do INSS | “Depender só do INSS é o plano de aposentadoria mais arriscado.” | — | PENDENTE | — | — | — | — |
| FIN-036 | 5 | Aposentadoria para autônomo | “Autônomo não tem INSS de empresa. Mas tem caminho.” | — | PENDENTE | — | — | — | — |

## Ganchos com afirmação a conferir

Antes de fechar o roteiro, confirmar em fonte oficial e datada ou reescrever com ressalva:

- FIN-015: "a dívida mais cara do Brasil" — comparar com as taxas médias por modalidade do Banco Central na data da produção.
- FIN-018: "diferença de juros é brutal" — mostrar as taxas reais com fonte e data, não só o adjetivo.
- FIN-021: "juro baixo" — comparar com outras modalidades e citar os limites vigentes.
- FIN-023: "o investimento mais seguro do país" — explicar em relação a quê (risco de crédito do Tesouro) e o risco que permanece.
- FIN-024: "rende mais que poupança" — depende da taxa do CDB, do prazo e do imposto; mostrar a condição.
- FIN-034 e FIN-035: "aporte precisa ser maior", "mais arriscado" — demonstrar com simulação identificada como ilustrativa.

## Prompt reutilizável

```text
Produza o vídeo FIN-0XX de canais/financas_explicador/FINANCAS_VIDEOS.md no canal financas_explicador.
Siga o README.md e o prompts/yt-script.md do canal; use o gancho sugerido como um dos cinco candidatos.
Só arquivos locais; sem upload. Mostre o top 2 de ganchos e o orçamento de voz antes de gerar áudio.
```

Após a entrega validada, a linha do ID é atualizada pela sincronização ("Controle de produção"). O título do vídeo, se diferente da pauta, é decidido com o usuário antes da publicação.
