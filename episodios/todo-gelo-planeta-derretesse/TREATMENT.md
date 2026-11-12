# TREATMENT — E se todo o gelo do planeta derretesse?

## 1. Brief, premissa e histórico

Especial vertical 1080×1920, 30 fps, **90 s por pedido expresso do usuário**, oito cenas, narração pt-BR, legendas, vinheta oficial nos últimos 3 s. Estilo imposto: `iso-infographic` (`styles/iso-infographic`). Sem storyboard solicitado.

**Regra científica central:** derretimento completo é hipótese extrema, levaria milhares de anos, e a consequência principal é a elevação de cerca de 65 m. O filme nunca mostra derretimento instantâneo: a régua de nível carrega sempre uma etiqueta de era (SÉCULOS → MILÊNIOS).

**Histórico editorial** (ordem explícita dos manifestos, sem mtime): após `chovesse-sem-parar-durante-um-ano` (iso-infographic) e `terra-temperatura-aumentasse-20-graus` (iso-infographic). Quarta repetição por exigência do usuário. Das folhas de contato: placas quadradas centradas com prédios cinza; vale vertical com transição de maré; cartão de legenda no terço inferior. **Não repetir:** vale vertical, transição "maré", abertura com pingo em close, placa com "?" no final, atlas de quatro placas, globo de abertura.

**Adaptação de 90 s:** mantidas oito cenas. Os dez pontos do brief cabem em oito (7+8 na cena 7; 9+10 na cena 8). Os dois cues por cena mantêm a leitura.

**Candidatos de estilo:** nenhum; escolha do usuário. Biblioteca pessoal `~/lemo-my-styles` não existe nesta máquina (verificar registrado na revisão).

## 2. Três estruturas candidatas

### A — Placas gêmeas, antes e depois
Mesma costa em duas placas empilhadas no 9:16, hoje em cima e futuro embaixo. Compara bem, mas vira uma única ideia repetida por 90 s e recoloca placas quadradas.

### B — O livro-razão gelo → mar
Um balanço: cada bloco de gelo que sai da coluna "terra" entra na coluna "oceano". Rigoroso, mas abstrato demais para cidades e pessoas.

### C — A régua que sobe (escolhida)
O protagonista é **o próprio nível do mar**: uma régua de maré no canto da tela, com leitura em metros, que nunca volta atrás. Cada cena acontece num nível maior. Uma única variável, L(t), conduz água em todo plano: tanque, costa, mapa e globo. A marca-alvo de 65 m, tracejada num prédio de 22 andares na cena 2, só é alcançada na cena 8.

**Justificativa:** torna "gradual" visível, dá causalidade e suspense sem exagero (o espectador espera a água chegar à marca), e o movimento real é uma variável física, não zoom em imagem estática.

**Logline:** uma régua de maré sobe, lentamente e sem volta, até o mapa do mundo ser outro.

**Arco:** gelo some (1) → o mar sobe, com a meta à vista (2) → costa cede (3) → virada: o mapa muda (4) → gente recua (5) → sistema muda (6) → vida e abastecimento (7) → a água alcança a marca, e a pergunta volta para sua casa (8).

## 3. Referências de direção

- **Mapas de elevação do Atlas Nacional / maquetes hidráulicas em escala** (referência genérica de cartografia física). Aprender: água em curvas de nível faz a geografia se explicar sozinha. Não tirar: dados, traçados.
- **Powers of Ten** (já citado pelo estilo) só na gramática da abertura de escala na cena 8; não copiar nada.

Não aprender: planos, personagens, música.

## 4. Direção visual

**Paleta semântica em chão papel pálido quente-frio `#EEF1EC`:** água azul profundo (só mar); gelo ciano-branco (só gelo); terra ocre; vegetação verde; construção cinza-rosado; sal/alerta coral (só risco e pessoas); energia/sol amarelo (só radiação). Tinta azul-noite `#1D2A3A`.

**Plano-assinatura:** cena 4, o mapa voxel da América do Sul: milhares de colunas de terra afundando conforme a régua sobe, com a Amazônia sendo invadida do leste como braço de mar.

**Transição própria:** a *curva de nível*: um losango isométrico de tinta nasce no centro e se abre revelando a cena seguinte, com a leitura de nível correndo no próprio traço. Usada em todas as trocas, sem fade.

**Técnicas características:**
1. **Strata cross-section** — tanque com gelo flutuante e terrestre (cena 2); cunha salina no solo do delta (cena 7).
2. **Isotype number** — colunas de 58 + 7,4 + 0,3 m (cena 2); 68 ícones de 10 mi (cena 5).
3. **Focus + context** — só a faixa costeira em cor no mapa de deslocamento (cena 5).
4. **Frame within the frame** — inset da camada de água doce sobre a corrente (cena 6) e da colônia de pinguins (cena 7).
5. **Route line** — rotas de recuo desenhadas antes das pessoas (cena 5); esteira de corrente (cena 6).
6. **Cutaway** — corte do delta (cena 7).
7. **Scale reveal** — globo ao final (cena 8).

## 5. Plano das oito cenas

Janelas definitivas calculadas da fala real em `make_timeline.py`.

| Cena | Janela | Enquadramento e câmera | Ação e causalidade | L(t) | Som |
|---|---:|---|---|---|---|
| 1 — Gelo | 0–10 | Título isométrico em blocos de gelo; **pull-out** à calota em degraus | Letras de gelo derretem e descem como água; revelação da Antártida em terraços e do gelo marinho; etiqueta HIPÓTESE EXTREMA · MILHARES DE ANOS | 0 | Estalo de gelo em quase-silêncio; toy piano |
| 2 — Mar sobe | 10–22 | **Tilt ascendente** seguindo o nível na torre | Tanque em corte: gelo flutuante derrete sem mexer a água; gelo terrestre escorre e a água sobe; colunas 58+7,4+0,3; torre com marca 65 m tracejada | 0 → 8 | Gotejar → enchimento, marimba ascendente |
| 3 — Costa | 22–32 | **Travelling lateral** pela costa | Atol afunda → porto com guindastes e barcos subindo → avenidas-canais e prédios com janelas apagando abaixo da água | 8 → 28 | Mar, sinos de boia, madeira |
| 4 — Mapa | 32–44 | **Mapa voxel**, troca de placas: América do Sul → Golfo/Flórida → Europa | Colunas de terra afundam em onda; pins Amazônia, Paraguai, Flórida, Londres, Veneza; etiqueta MAPA ESQUEMÁTICO | 28 → 60 | Grave crescente; silêncio curto antes da virada |
| 5 — Gente | 44–55 | **Follow** nas rotas + pull-out | Costa coral em foco; rotas nascem e seguem ao interior; pessoas em passo 12 fps; 68 ícones | 60 | Passos, murmúrio, marcha |
| 6 — Clima | 55–66 | **Lateral sobre oceano**, depois inset | Par gelo/oceano com raios (reflete 50–70 % / 6 %); esteira de corrente diminui; chuva e estação mudam em etiqueta | 62 | Mar aberto, grave lento, glockenspiel |
| 7 — Vida e abastecimento | 66–77 | **Mergulho em cutaway** e cortes de placa | Banquisa encolhe sob urso e pinguins; mangue perde faixa; delta branqueia com cunha salina; guindaste submerso; geleira some e rio seca | 63 | Vento polar, sal, canos, relé |
| 8 — Outro planeta | 77–90 | **Scale reveal** ao globo centrado no Atlântico; torre | Água toca a marca dos 65 m; calotas somem e costas recuam; legenda; pergunta "E a sua casa... ficaria acima do mar?"; vinheta 87–90 | 65 | Uma nota por degrau, silêncio antes da pergunta, assinatura |

Matriz de câmera: seis movimentos distintos e nenhuma repetição consecutiva.

**Abertura / fim:** o título feito de gelo que vira água → a régua na marca final e a pergunta sobre a casa do espectador.

## 6. Mapa musical e som

84 BPM (batida 0,714 s; compasso 2,857 s). Paleta do estilo: **nylon guitar pizzicato, toy piano, baixo acústico, glockenspiel, shaker, cajon**, tudo sintetizado localmente. Forma: **escada**. O ostinato sobe um grau a cada degrau da régua (subida real no nível e na harmonia), cai em vazio nas cenas 6 e 8, e não resolve na pergunta.

| Trecho | Estado | Ambiência | Foley |
|---|---|---|---|
| 1 | Quase silêncio; notas isoladas de toy piano | Vento polar leve | Estalos de gelo; gotas |
| 2 | Pizzicato em escada; baixo entra | Água em tanque | Gotejo, enchimento com pitch sobe |
| 3 | Ostinato cheio, cajon | Mar, porto | Sino de boia, madeira, guindaste |
| 4 | Pico: grave cresce; silêncio de 0,8 s antes de "A Flórida" | Ondas largas | Rumor grave por coluna, pings dos pins |
| 5 | Marcha em colcheias | Multidão distante | Passos |
| 6 | Só glockenspiel e grave | Mar aberto | Raios (ping suave), corrente |
| 7 | Volta rarefeita | Vento, sal, manguezal | Estalo de gelo, sal, relé |
| 8 | Uma nota por degrau; **silêncio** antes da pergunta | Mar recua | Vinheta oficial |

J-cuts nas trocas 3→4 e 6→7. Música ~ −20 dB, efeitos −15, ambiência −22 relativos à voz em fala. −16 LUFS (padrão do canal; STYLE sugere −14, registrado em `exceptions`).

## 7. Legendas e tipografia

Legenda como etiqueta de mapa do STYLE, cartão pálido e cubo-chip. Bahnschrift (Jost indisponível, registrado em `exceptions`). Régua: x≈74–150, y≈420–1330, respeitando margem 58 px e a coluna direita livre. Nada abaixo de 20 px.

## 8. Pergunta final

**"E a sua casa... ficaria acima do mar?"** (35 caracteres), última palavra em destaque, antes da vinheta em 87 s.

## 9. Ciência e originalidade

Falas com "levaria", "poderia", "poderiam". Sem colapso uniforme nem número de deslocados inventado. Teste "não é o demo de novo" nas provas contra poster e dois anteriores.

## 10. Consumo por etapa

- Direção: brief, PRODUCAO.md, canal.json, AGENTS.md (Lemo), PROMPT-MESTRE, QUALITY-GUIDELINES, DIRECTOR.md, STYLE.md completo, FACTS, folhas de contato e TREATMENT do anterior.
- Técnica (após este tratamento): DEMO.md, engine isométrico, README da vinheta.
- Execução: manifesto, código autoral, fontes locais, ferramentas compartilhadas.
- QA: provas, tiras, comparação, relatórios oficiais, FFmpeg, ASR.

## 11. Conflito de duração (registrado para decisão explícita)

Os três verificadores oficiais fixam 60–70 s: `tools/preflight.py`, `tools/audio_check.py` e `core/branding/ese-outro/tools/validate_integration.py`. Pedido expresso de 90 s, e o usuário vetou alterar padrões globais; Lemo é somente leitura. Portanto: **os três verificadores rodam inalterados**, e esse único item reprova de verdade, permanecendo marcado como reprovado nos relatórios. O adaptador do episódio `tools/oficial_90s.py` aceita somente o check nomeado e exato de duração, e qualquer outra falha continua bloqueando. O resultado deve ser descrito ao usuário como "aprovado com uma exceção autorizada", nunca como aprovação integral.


## 12. Refação visual após crítica do usuário (2026-11-09; prevalece sobre §4 e §5 onde divergirem)

O usuário reprovou o primeiro rascunho por estar fora do estilo. Diagnóstico: usei os episódios anteriores como referência de qualidade e não estudei o demo oficial. Agora a referência visual é só o `STYLE.md` e a técnica de `demo/world.js` (placa flutuante, estratos, costas em polígono suave, dispersão densa, pinos finos com números leves), sem copiar rio, navio, rota, adereços ou composição do demo.

- **Medidor:** a régua lateral saiu. O nível é uma leitura numérica discreta (+NN m) e a costa de hoje aparece como linha tracejada no mundo.
- **Mapas:** placas com relevo em tons fixos, costa suave por curva de nível, cidades, florestas e serras pequenas. Duas placas empilhadas, HOJE e +NN m (gramática "two boards compared" do STYLE §11). Cada região desliza para fora ao trocar.
- **Transição:** troca de placa por deslizamento isométrico, no lugar do losango.
- **Cenas 1–3, 5–8:** cada uma é um diorama próprio em placa: manto de gelo em terraços, corte do oceano com torre e blocos de gelo (1 bloco = 5 m), costa em travelling, recuo para terra alta, oceano em corte, duas placas (polar e manguezal; delta e porto com geleira), globo sobre pedestal.
- **Técnicas:** placa com estratos, cross-section na borda, Isotype, focus + context (cena 5), inset (cenas 6 e 7), route line, two boards compared e scale reveal.


## 13. Duração após decisão do usuário (2026-11-09; prevalece sobre §11)

O usuário definiu a regra de 90–120 s para `tools/preflight.py` e `tools/audio_check.py`, que foram alterados. Com isso, 90 s passa nesses dois sem exceção. O `validate_integration.py` do Lemo foi alterado pelo próprio usuário para 60–120 s e 8–12 cenas, mas o arquivo ficou truncado; a correção aguarda a autorização dele.


## 14. Regra global atualizada (2026-11-09; prevalece sobre §11 e §13)

Por decisão do usuário, a regra do canal passou a ser 90–120 s (90 s preferenciais) e 8–12 cenas, no projeto e no Lemo. Os 90 s deste episódio não são mais exceção. O validador da vinheta foi concluído com o final original e passou a aplicar a nova regra.
