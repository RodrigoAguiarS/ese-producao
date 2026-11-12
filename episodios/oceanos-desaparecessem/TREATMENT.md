# A camada azul — E SE...? E se todos os oceanos da Terra sumissem?

Tratamento escrito **antes** de abrir `DEMO.md` ou o código do demo. `styles/teardown/STYLE.md` lido inteiro. Brief: episódio completo, pt-BR, 64 s (60–70), oito cenas, 1080 × 1920, vinheta oficial nos últimos 3 s dentro da oitava cena, sem storyboard e sem aprovação intermediária. Lemo somente leitura; episódios anteriores preservados.

## Estilo, candidatos e histórico

Estilo pedido pelo usuário: **Exploded Teardown** → pasta oficial `styles/teardown` (o gallery name "Exploded Teardown" mapeia para o slug `teardown`; não existe pasta `exploded-teardown`). Foi usado como escolha explícita do usuário, sem substituição. Candidatos considerados apenas para registro: Satellite Briefing (mapas e imagens de satélite, mas exigiria imagens reais baixadas), Data Physicalization (dados em objetos, sem desmontagem) e Exploded Teardown. O teardown ganha porque o tema é uma **remoção de camada**: o oceano é literalmente uma peça que sai do objeto Terra, e o estilo tem a gramática de mostrar o que há por baixo (separação, mergulho entre camadas, cotas desenhadas sobre a peça).

Dois episódios anteriores (ordem editorial registrada nos manifestos, sem mtime): `campo-magnetico-desaparecesse` (paper-lantern) → `oceano-no-interior-da-terra` (engraving, o mais recente). Nenhum usa teardown nem 3D PBR; sem repetição de estilo ou de família visual (gravura creme e lanterna de papel contra grafite escuro com materiais físicos). Provas lado a lado em `comparacao.jpg`.

## Honestidade sobre o "produto"

O STYLE exige um objeto real construído de arquivos de engenharia. Aqui o objeto é o planeta, e não há CAD. Segue-se a regra do STYLE para o caso sem arquivos: **construir só de dimensões publicadas, dizer na tela que é um modelo e não mostrar número sem fonte**.

- Raio, massa e atmosfera: NASA Earth Fact Sheet. Volume, profundidade média, Challenger Deep e dorsal: NOAA. Fração de evaporação e chuva: NASA GPM. Comércio marítimo: UNCTAD. Correntes e calor: NOAA. Tudo em `FACTS.md`.
- Linhas de costa: Natural Earth 1:110m, domínio público, **sem fronteiras** (arquivo já existente no Lemo, lido sem alterar).
- O relevo do fundo oceânico é **modelo esquemático** gerado por código determinístico: plataforma, talude e planície abissal calibrados para que a profundidade média do modelo seja a da NOAA (3 682 m); dorsal com topo a 2 500 m (NOAA); fossas ao longo de margens de subducção; **traçado esquemático aproximado, não é batimetria real**. Aparece na tela como "modelo · relevo ×40" e nunca como mapa.
- O relevo é **exagerado ×40** na vertical (a Terra real é lisa como uma bola de bilhar nessa escala); cotas e legendas dizem isso.
- Frames de globo evitam o leste da Ásia por completo (centro do globo entre 120° W e 20° W, o que mantém a China e disputas fora do quadro); sem fronteiras, sem nomes de países em rótulos.

## Premissa e escopo científico

"Sumir" = a água líquida dos oceanos deixa o planeta de uma vez, **sem** virar vapor. Lagos, gelo, água subterrânea e atmosfera ficam. Diferença explícita de evaporação: se a água evaporasse, ela continuaria no planeta como vapor, numa atmosfera centenas de vezes mais pesada (cálculo derivado dos dados da NASA, ver FACTS). A massa dos oceanos é ≈ 0,02 % da massa da Terra: sem mudança relevante de órbita. Efeitos tratados como **cenário**, com "poderia", sem números de temperatura ou chuva que não temos fonte para dar. Não se afirma que toda a vida acabaria de uma vez: o colapso é da vida **marinha**; a vida em terra perderia chuva, comida e equilíbrio climático.

## Três estruturas candidatas

A. **Uma órbita, duas paradas**: a Terra se abre uma vez, câmera orbita e para no fundo exposto e numa nuvem; fecha. Limpa, mas descreve só o "primeiro instante" e deixa a cadeia de efeitos (vida, chuva, calor, humanidade) para a voz.

B. **O fluxo através das camadas**: uma pilha vertical de três peças (nuvens, água, crosta) e a câmera **sobe pela pilha**, um subsistema por cena: fundo exposto → vida → ciclo da água → calor → humanidade. Cada consequência é um estado visível da mesma peça, não um cartão.

C. **Duas Terras lado a lado**: Terra com oceano e Terra sem, cada uma desmontada e mantida parada antes de nomear a diferença. Comparação clara, mas em 9:16 as duas peças ficam pequenas e a cena vira infográfico.

**Escolha: B.** Em vertical, a pilha de três globos é naturalmente alta; o movimento nativo "subir pela pilha" é a transição entre cenas (nenhum corte, nenhum slide); o fim fecha a peça **sem** a camada de água, e a ausência do azul é o final.

**Logline:** Tire a camada azul do planeta e descubra, camada por camada, tudo que ela sustentava.

**Arco:** peça fechada azul → a água se destaca → fundo exposto → vida apaga → nuvens rareiam → calor desce desigual → rotas e comida → fecha sem o azul → pergunta → vinheta.

## Referências de direção (próprias do tema)

1. Pranchas de anatomia com abas de papel que levantam em ordem (do mais externo ao mais interno): aprender a ordem da revelação e que cada camada só sai depois da anterior ter sido lida. Não copiar nenhuma prancha.
2. Retratos da Terra inteira em fotografia orbital: aprender a contenção da cor (o azul é o objeto mais saturado do quadro) e a luz de lado. Não copiar nenhuma imagem.

## Plano das oito cenas (tempos iniciais; os finais saem das falas reais)

Grade musical: 96 bpm (batida 0,625 s; subdivisão 0,15625 s). Câmera sempre em movimento contínuo, chaveada em coordenadas do objeto, interpolação monótona.

| Cena | ≈ janela | Função | Plano e câmera | Ação do objeto e rótulos | Som |
|---|---|---|---|---|---|
| 1 | 0–7,5 | Gancho + "não é evaporação" | Aberto, Terra fechada azul girando; órbita e recuo curto. Gancho em < 3 s | A casca de água se destaca para cima (primeira peça a sair); nuvens engrossam por 1 s e retornam ("evaporar: o vapor fica") contra a água que sai limpa. Rótulos: 01 Camada de água (1 335 000 000 km³), 02 Evaporação ≠ sumiço | Silêncio de sala; tique de abertura, whoosh da casca, marimba seca |
| 2 | 7,5–14,5 | O fundo exposto | **Mergulho entre as camadas**; dolly rasante sobre bacia atlântica; push na dorsal | Planície abissal, dorsal, fossa em macro; cota radial "3 682 m média" desenhada do nível do mar ao fundo; "×40" | Whoosh de mergulho, tiques de rótulo, chiado de caneta da cota |
| 3 | 14,5–21,5 | Vida marinha | Push lento sobre a casca de água parada | **Luzes por dentro**: pontos de plâncton acesos se apagam em onda; sem vida no fundo | Marimba/vibrafone em quintas, depois queda; silêncio quase total na onda de apagar |
| 4 | 21,5–28,5 | Ciclo da água | **Subida pela pilha** até as nuvens, câmera de baixo | Nuvens rareiam; terra verde → ocre; "86 % da evaporação vem do oceano" | Whoosh de subida, sinos de vidro que rareiam |
| 5 | 28,5–35,5 | Calor | Deriva alta em três quartos | Contraste térmico equador–polos aumenta; correntes (setas) levam calor aos polos antes e desaparecem; "Gulf Stream ≈ +10 °C" | Baixo redondo, kick curto, ruído de escala |
| 6 | 35,5–42,5 | Humanidade | Rotas como linhas na casca de água, câmera desce de lado | Pontos de navios param; rotas ficam sobre o fundo seco; "mais de 80 % do comércio mundial por mar" | Cliques de plástico, parada seca |
| 7 | 42,5–50,5 | A Terra continua | **Recuo rápido**; as peças fecham de baixo para cima | A crosta e as nuvens fecham, mas a casca azul **não volta**; pouso com resposta mecânica; "≈ 0,02 % da massa da Terra" | Silêncio real antes do pouso; thud suave; primeira nota depois dele é a mais importante |
| 8 | 50,5–64 | Planeta não azul, pergunta e vinheta | Fecha com cota do diâmetro desenhada sobre a peça; leve afastamento | Pergunta antes de 61; vinheta 61–64 | Cauda de vidro; ducking e assinatura oficial |

Três ou mais técnicas características (todas identificáveis): (1) **A casca que se destaca / onda de separação** (S1, S4, S7); (2) **Dentro da fresta**: a câmera entra entre a casca de água e a crosta para ver o lado escondido (S2); (3) **Cotas desenhadas sobre a peça**, em perspectiva, com chiado de caneta (S2, S8); (4) **Luzes por dentro**: emissores de plâncton se apagam em onda (S3); (5) **O rótulo cujo fio pousa na peça** (S2–S6). Movimentos de câmera usados (≥ 4): órbita enquanto separa (S1), dolly rasante (S2), mergulho entre camadas (S2), push lento (S3), subida pela pilha (S4), deriva alta (S5), queda lateral (S6), recuo rápido (S7).

Variedade de plano: S1 aberto, S2 macro rasante, S3 médio frontal, S4 contra-plongée, S5 alto, S6 lateral médio, S7 aberto com recuo, S8 aberto simétrico. Direção de câmera mudando em cada cena; sem mais de duas cenas consecutivas com a mesma direção.

## Roteiro e legendas

Oito linhas narrativas para as sete primeiras cenas e a oitava (pergunta + convite). Texto final e pronúncia em `lines.json`; cada fala é medida na voz real antes de cortar cenas. Narração calma, perto, sem pressa; números por extenso na fala e em dígitos na legenda.

Legenda: faixa centrada sem caixa, sombra suave, **acima da zona do Shorts (y ≤ 1440, x ≤ 960)**; o STYLE pede os 12 % de baixo, mas o contrato do canal exige evitar a interface inferior do Shorts, então a faixa fica logo acima da zona e o planeta e os rótulos ficam acima dela. Duas linhas no máximo, 40 px. Cada cue ≥ max(1,8 s, fala + 0,6 s). Rótulos: índice de dois dígitos em laranja (#ff6b3d, reservado a medidas), nome em sans médio (Inter/Noto-like, 30 px), uma linha de especificação em mono (20 px) a 60 % de brilho; uma só informação extra que a voz não diz. Todos os rótulos ≥ 20 px e dentro de x 58–960.

## Mapa de som

Instrumentos: marimba/vibrafone/vidro sintetizados, baixo redondo, kick curto sintético, percussão seca. Foley é a matéria: cliques de plástico para peças, tique por rótulo, chiado fino de caneta quando uma cota desenha, whoosh nas separações e mergulhos, thud macio no pouso. Dois quase-silêncios (antes da onda de luzes apagadas, S3, e antes do pouso das camadas, S7), J-cut do whoosh da subida antes de S4 e L-cut do sino após S3. Mix: voz sobre tudo; música ~ 20 dB abaixo da voz durante a fala; efeitos 12–18 dB; ambiência 20–24 dB; ducking 0,16/0,4 s; sub-grave contido. Alvo −16 LUFS pelo contrato do canal (STYLE cita −14: divergência registrada). Só síntese própria; nenhuma amostra externa.

## Pergunta final e vinheta

Pergunta, antes de 61 s: "E você, conseguiria viver em um mundo sem oceanos?" (49 caracteres; o componente reduz a fonte se necessário). Convite como última fala, terminando até 61,25 s. Vinheta oficial 61–64 s, incorporada à cena 8; legenda sai até 0,3 s após o início da vinheta. Planejamento com `plan.mjs --total 64`.

## Divergências registradas

1. **FPS**: o STYLE diz "24 fps on ones" e a vinheta/validador oficial fixam 30 fps. O requisito de fundo do estilo é movimento liso, determinístico e animado **em uns** (nada em dois). Renderizamos 30 fps, sempre em uns, sem steps. Não alteramos o STYLE nem o validador. Registrado em `episode.json` como exceção; o usuário pode pedir uma versão a 24 fps (sem a validação oficial) se a cadência de cinema for importante.
2. **Loudness**: −16 LUFS (canal) em vez de −14 (STYLE).
3. **Legenda**: acima da zona do Shorts em vez dos 12 % inferiores do STYLE.
4. **Objeto sem CAD**: planeta modelado a partir de dimensões publicadas, conforme fallback do STYLE; declarado na tela.
