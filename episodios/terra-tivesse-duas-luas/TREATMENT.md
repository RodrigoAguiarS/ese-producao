# E se a Terra tivesse 2 luas? — Tratamento

Escrito **antes** de abrir `DEMO.md` ou o código do demo de `hologram-hud`. `STYLE.md` lido inteiro. Vertical 1080 × 1920, 30 fps, **10 cenas**, **100 s** com a vinheta oficial nos últimos 3 s (t0 = 97 s, dentro da cena 10). Português do Brasil, `pt-BR-AntonioNeural`. Storyboard de 10 cenas criado e validado internamente antes do render (o usuário pediu a etapa e dispensou aprovação intermediária). Recursos locais; nada baixado; nenhuma API paga.

## 0. Premissa física (fixa para todo o filme)

Cenário fictício: além da Lua, a Terra ganha uma **segunda lua com a mesma massa e o mesmo tamanho**, numa órbita circular **interna, a 180 000 km**, quase no mesmo plano (inclinação ~5°, como a Lua). Escolha justificada em `FACTS.md`:

- Separação de 3,59 raios de Hill mútuos, acima do limiar ~3,46 (2√3) de estabilidade para dois corpos em órbitas circulares coplanares: **inicialmente estável, por pouca margem**.
- Uma lua externa extra (≥ 2,07 × 384 400 km ≈ 795 000 km) cairia além do limite de órbitas progradas estáveis em torno da Terra (~0,49 raio de Hill ≈ 730 000 km), por causa do Sol. Por isso a lua nova é interna.
- Daí saem os números do filme (`tools/fisica.py`, `validation/fisica.json`): força de maré ×9,7; diâmetro aparente 1,1° (×2,1); luz da lua cheia ×4,6; período 8,75 d, fases a cada ~9 d; maré dominante a cada ~13,5 h; razão de períodos 3,12 (perto de 3:1); sombra da lua interna alcança a Lua externa (cone de umbra ~374 000 km > 204 400 km).
- O que **não** dizemos: nada de terremotos, colisões imediatas ou catástrofe inevitável. Tudo o que depende de dissipação de maré (migração, freio da rotação) é **estimativa de ordem de grandeza**, marcado como ESTIMATIVA na tela. As simulações da cena 9 são **ILUSTRAÇÃO**, não cálculo N-corpos.

Nomes na tela: **LUA** (a nossa, externa) e **LUA II** (a nova, interna). Rótulo permanente no HUD: `CENÁRIO HIPOTÉTICO`.

## 1. Três estruturas candidatas

1. **Varredura de um sistema (teardown orbital).** O sistema Terra–Lua–Lua II é o "objeto com partes" do estilo: escaneado, travado parte por parte (força, maré, céu, noite, órbitas), e no fim colocado sob simulação. Cada cena abre uma camada mais funda: do que se vê no céu ao que pode quebrar. Fecha voltando ao sistema inteiro visto de fora.
2. **Contagem regressiva de estabilidade.** Um relógio de milhões de anos corre do primeiro ao último quadro; cada cena é um marco de tempo. Forte em suspense, mas empurra a narrativa para o "vai dar errado" e encurta o céu e as noites, que o brief quer explorar com calma.
3. **Dois observadores.** Uma praia e um ponto no espaço alternados em espelho. Bonito, mas o estilo proíbe cortes dentro da cena e exige um sujeito wireframe sobre o projetor; a alternância viraria uma colagem.

**Escolha: 1.** É a gramática nativa do estilo (scan → travas → explode local → valores que rolam → simulação) e segue exatamente a progressão pedida: ver → entender a força → consequências na superfície → dinâmica → risco → destinos. A alternância superfície/espaço do brief vira o **loupe** e as transições por **plano de scan**, sem cortes: a câmera desce do sistema para um recorte de costa ou de céu projetado no mesmo pad, e sobe de volta.

**Logline.** Um projetor holográfico escaneia uma Terra com duas luas e mede, uma camada por vez, o que muda — até descobrir que a beleza do novo céu depende de um equilíbrio delicado.

**Arco.** Setup (céu duplo, a força) → desenvolvimento (marés, céu, noites, dança, costas) → virada (a ressonância: uma beat de silêncio digital) → final (três destinos simulados; o sistema inteiro visto de longe, com a pergunta).

## 2. Referências de direção (benchmark)

- **Visualizações orbitais do NASA Scientific Visualization Studio** (fases e libração da Lua, geometria de eclipses). *Aprender:* geometria honesta, câmera estável, um fenômeno por vez, legendas fora do objeto. *Não levar:* texturas fotográficas, layouts, ícones.
- **Simuladores de N-corpos de planetário** (rastros de órbita, contador de tempo acelerado). *Aprender:* rastros que mostram história orbital, tempo acelerado legível, comparação lado a lado de destinos. *Não levar:* interface, cores, ícones.

Os episódios hologram-hud antigos de `output/` **não** são referência nem comparação, por instrução do usuário (feitos com modelos anteriores).

## 3. Estilo, histórico e originalidade

- Estilo pedido pelo usuário: **Sci-fi Hologram HUD**, pasta oficial `styles/hologram-hud`. Preservado. O catálogo do canal alerta "repetir HUD só por haver planetas" e "mesma cena de Terra girando em HUD": aqui a Terra girando ocupa só a abertura e o fecho, com escalas diferentes, e oito cenas trazem outros sujeitos wireframe (costa, céu visto do chão, cone de sombra, coruja, manguezal, diagrama de ressonância, três pads).
- Anteriores pela ordem editorial explícita: `eldoria-capitulo-10` e `eldoria-capitulo-09` (pixel-rpg). Família visual completamente diferente.
- Cores: **matiz violeta-lunar (hue 262)** + **acento verde-lima (hue 86)**, escolhidos pelo tema (luz de lua fria; lima só em valores travados). Distintos do ciano/laranja do demo.

## 4. Técnicas características (associadas às cenas)

1. **Scan growth** — plano de scan faz crescer a Terra e as luas (S1); apaga e recria sujeitos nas transições (S3, S5, S7, S10).
2. **Target lock + leader + rolling digits** — trava em LUA II e rola 180 000 KM (S1), ×9,7 MARÉ (S2), 13,5 H (S3), 1,1° (S4), ×4,6 LUZ (S5), 3,12 : 1 (S6), 3 : 1 (S8).
3. **Local explode** — a crosta de oceano da Terra se abre ao longo do eixo Terra–Lua II mostrando os dois bojos de maré (S2–S3); o manguezal se abre em camadas de faixa entremarés (S7).
4. **Loupe (frame in frame)** — duas escalas: sistema inteiro + recorte de costa (S3), céu visto do chão (S4), eclipse da Lua pela sombra da Lua II (S4).
5. **Chip dock** — cada valor travado vai para o trilho lateral e fica até o fim (acúmulo de fatos).
6. **Power-down** (final da §11 do STYLE) — S10: arestas esfriam e painéis se apagam até restar o pad. O holograma sólido não é usado (o demo o gasta no clímax final; aqui seria repetição).
7. **Glitch** de 3 quadros, uma só vez, na maior mudança: a ressonância travando (S8).

## 5. Plano de cenas (10)

Duração exata vem da fala real; alvos abaixo. Grade musical 120 BPM (batida 0,5 s, compasso 2 s); cortes de informação nos tempos fortes.

| # | Tempo alvo | Função | Sujeito wireframe e ação | Enquadramento / câmera | Som |
|---|---|---|---|---|---|
| 1 | 0–10 s | Duas luas no céu (gancho) | **Uma parte primeiro:** o primeiro quadro já mostra a LUA II travada em close (target lock + crateras em wireframe); o plano de scan sai dela e faz crescer a Terra (costa atlântica) e a Lua. Rola 180 000 KM. | Close → pull-back longo e inclinado (dolly para trás + leve roll), até o sistema inteiro caber. Sujeito ≥ 1/3 da altura. | Zumbido do projetor 40/80/120 Hz; arpejo entra no compasso 2; thump+clack+bip na trava. |
| 2 | 10–19 s | O equilíbrio gravitacional | Setas de força (linhas tracejadas) da Terra para cada lua; explode local: a camada de oceano desliza ao longo do eixo da Lua II e revela dois bojos. Rola ×9,7. Fórmula ∝ M/d³ em cartão. | Plano superior (top-down), push-in suave até o eixo Terra–Lua II. | Baixo em colcheias entra; pulsos quadrados a cada força desenhada. |
| 3 | 19–29 s | Marés diferentes | Loupe abre sobre uma costa wireframe (perfil de praia); a linha d'água sobe e desce com a soma de três ondas (Lua II, Lua, Sol); gráfico de maré com batimento. Rola 13,5 H. | Perfil ao nível do olho, travado, com loupe acima; dolly lateral lento ao longo do gráfico. | Meio-tempo (half-time); chiado hidráulico suave a cada maré alta (J-cut). |
| 4 | 29–40 s | Um céu extraordinário | Hemisfério celeste wireframe sobre um observador: as duas luas em fases diferentes atravessam; Lua II eclipsa o Sol (sempre total); depois, alinhadas, a sombra da Lua II cai sobre a Lua (loupe). Rola 1,1°. | Contra-plongée do chão (pitch negativo), órbita lenta em torno do eixo do zênite; whip até o loupe do eclipse. | **Silêncio digital de 1 batida** no contato da totalidade; depois um seno sustentado na tônica. |
| 5 | 40–50 s | As noites da Terra | Paisagem noturna wireframe: luar cresce; silhueta extrudada de coruja e de roedor (modelFromPath); medidor de luz rola ×4,6; o roedor recua para a toca quando o luar sobe. | Plano médio quase estático, dolly lento (tempo de leitura). | Meio-tempo, pad desafinado, blips FM na tonalidade. |
| 6 | 50–60 s | A dança orbital | Vista de topo das duas órbitas com rastros; a cada conjunção, um ping branco e a órbita da Lua II se deforma levemente (exagerado ×, rotulado); contador de voltas 3,12 : 1. | Top-down → crane para 3/4 alto; órbita da câmera em torno do eixo do sistema (estrutura axial lê em rotação). | Arpejo volta inteiro; uma camada a mais por conjunção. |
| 7 | 60–70 s | Consequências na Terra | Plano de scan desce do sistema para um manguezal/estuário wireframe; explode em faixas (submersa / entremarés / terra firme): faixa entremarés se alarga. Depois chip "DIA +" com ESTIMATIVA: rotação freando ~95× mais rápido que hoje. | Push-in 3/4 e drift; crane de volta ao nível do olho. | Servo/sopro pneumático no explode; hats sintéticos. |
| 8 | 70–79 s | O risco de instabilidade | Volta ao sistema em perfil: Lua II migra para fora (seta lenta); trava em "RESSONÂNCIA 3 : 1"; glitch de 3 quadros; órbitas se esticam (excentricidade). | Perfil ao nível do olho travado → push-in curto no ponto de encontro. | **Silêncio digital** antes da trava; **drop** (glide 808 + acorde largo) na ressonância. |
| 9 | 79–89 s | O futuro das duas luas | Três pads lado a lado (frame em frame): A — estável em ressonância; B — encontro e colisão das luas (uma lua maior + anel de detritos); C — uma lua lançada para longe. Rótulo ILUSTRAÇÃO, contador de milhões de anos. | Pull-back amplo mostrando os três pads; pan lateral de um destino a outro. | Mudança de tonalidade; notas mais longas (desaceleração). |
| 10 | 89–100 s | Conclusão + pergunta + vinheta | O sistema inteiro visto de longe, as duas luas em órbita; **power-down**: as arestas esfriam, os painéis e chips se apagam um a um até restar o pad e as duas órbitas, sob a pergunta; vinheta oficial em 97 s. | Crane para trás e acima: a Terra pequena, duas órbitas inteiras; câmera estabiliza para a pergunta. | Tom sustentado grave (pad < 260 Hz) nos 6 s finais, nada melódico na faixa da voz; assinatura oficial. |

Matriz de enquadramentos: alto 3/4 (1), topo (2, 6), perfil (3, 8), contra-plongée (4), médio estático (5), 3/4 push-in (7), três pads (9), plano geral com crane (10). Nenhuma silhueta dominante em mais de três cenas (globo: 1, 2, 10; costas: 3, 7). Abertura e fecho se espelham: crane descendo × crane subindo.

## 6. Roteiro (narração)

Falas em `lines.json`. Ressalvas essenciais na voz ("poderia", "estimativa", "depende das órbitas") e na tela (CENÁRIO HIPOTÉTICO, ESTIMATIVA, ILUSTRAÇÃO).

## 7. Mapa de cues e som

- 120 BPM, compasso = 2 s, tonalidade inicial Ré menor (dórico); mudança para Fá menor na cena 9.
- Densidade segue a informação: meio-tempo nas cenas 3 e 5; silêncio digital de uma batida nas cenas 4 e 8 (duas pausas reais antes de picos); drop na cena 8; notas longas na cena 9; tom sustentado na cena 10.
- Travamentos (locks) nos tempos fortes; rolagens com tique por quadro; voz ducka música **e** efeitos com envelope sustentado.
- Fim da mix: pad grave sustentado nos 6 s finais e assinatura oficial a −11,5 dB (lição de master LRA=7 do canal).

| Seção | Ambiência | Foley principal | Música |
|---|---|---|---|
| 1 | zumbido do projetor + sala | scan (varredura em seno), trava | arpejo entra no compasso 2 |
| 2 | zumbido | pulsos de força, deslize do explode | + baixo em colcheias |
| 3 | zumbido + mar filtrado leve | chiado hidráulico nas marés altas | meio-tempo |
| 4 | zumbido | silêncio na totalidade; ping da sombra | seno sustentado |
| 5 | zumbido + grilos sintéticos baixos | blips FM do medidor | meio-tempo, pad |
| 6 | zumbido | pings nas conjunções | arpejo inteiro |
| 7 | zumbido + mar | servo + sopro pneumático | hats |
| 8 | silêncio → zumbido | trava + glitch | drop |
| 9 | zumbido | ticks do contador | tonalidade nova, notas longas |
| 10 | zumbido decrescente | power-down | pad grave; vinheta |

## 8. Legendas e títulos

Legendas como HUD: placa escura com cantos e barras de "voiceprint" acompanhando a fala, Rajdhani SemiBold em branco quase puro, centro-baixo **acima da interface do Shorts** (y ≤ 1440). Entram junto com a voz e ficam ≥ max(1,8 s, fala + 0,6 s) quando o tempo permite. Título dentro da cena 1: "E SE A TERRA TIVESSE 2 LUAS?" rola como um valor no canto superior. Nenhum texto sobre o wireframe: toda informação tem sua própria placa escura.

## 9. Pergunta final e encerramento

Pergunta pedida pelo usuário, falada e escrita: **"Duas luas tornariam nosso planeta mais incrível... ou muito mais imprevisível?"** Aparece pelo componente oficial antes da vinheta; a voz termina antes de t0 + 0,25 s. Sem convite falado (precedente do canal: a voz termina na pergunta; o botão INSCREVA-SE permanece). `plan.mjs --total 100` → t0 = 97.

## 10. Exceções previstas

Listadas em `episode.json` (`exceptions`): 30 fps em vez de 24 fps (validador oficial da vinheta), −16 LUFS do canal em vez de −14, pesos Rajdhani disponíveis, legendas do canal, sujeito composto por corpos celestes e paisagens (não um objeto com partes mecânicas), mapa com costa sem fronteiras e sem China em quadro.

## 11. Depois de ler DEMO.md — "Não é o demo de novo"

Lido após este tratamento (somente técnica: engine, modelo, mix). Comparação dos seis aspectos:

| Aspecto | Demo (*Volt · Spec Scan*) | Este episódio | Diferente? |
|---|---|---|---|
| Estrutura | Spec walkthrough de 3 peças + lockup + cartão final, 39 s | Teardown de um sistema em 10 camadas com virada (ressonância) e três destinos, 100 s | sim |
| Abertura | Órbita 3/4 descendo, plano de scan sobe pelo objeto inteiro | **Uma parte primeiro**: a LUA II já travada em close; o scan sai dela e o sistema aparece num pull-back | sim (revisto: a versão inicial repetia o crane down do demo) |
| Plano-assinatura | Peça 1: lock, push, tampa desliza, valor rola âmbar | **Sombra de uma lua sobre a outra**: dolly lateral ao longo do cone de umbra da LUA II até a mancha escura na Lua (S4) | sim |
| Caminho de câmera | 3/4 → push → whip → pull + loupe → crane → turntable → dolly | Close/pull-back → topo → perfil + loupe → contra-plongée → médio estático → topo/órbita → 3/4 → perfil → três pads → crane para trás | sim |
| Forma da trilha | Esparsa → camada por peça → desaceleração → 1 batida de silêncio → drop na ignição → meio-tempo no lockup | Dois silêncios (totalidade S4, antes da ressonância S8), drop na ressonância, mudança de tonalidade nos destinos, tom sustentado grave no fim | parcialmente (mesma paleta e grade de 120 BPM, por invariante; arco diferente) |
| Final | Holograma sólido + turntable + spec sheet + scan-erase + cartão | Power-down sobre o sistema inteiro + pergunta + vinheta oficial | sim |

Cinco de seis diferentes (a trilha compartilha a paleta exigida pelo STYLE §7). Cores, tamanhos e enquadramento vertical também são próprios. Infraestrutura reaproveitada: `engine/holo.js` e `engine/hud.js` (cópias sem alteração, hashes em `REBUILD.md`); modelos, câmera, timeline, partitura e mix são deste episódio.
