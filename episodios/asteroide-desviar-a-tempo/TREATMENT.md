# O empurrão a giz — E SE...? E se um asteroide estivesse vindo em direção à Terra — daria para desviá-lo a tempo?

Tratamento escrito **antes** de abrir `DEMO.md` ou o código do demo. `styles/chalkboard/STYLE.md` lido inteiro (153 linhas). Brief: tema e observações do usuário; roteiro criado a partir do tema; estilo automático; pt-BR; vertical 1080 × 1920, 30 fps; 90–120 s incluindo a vinheta oficial nos últimos 3 s da última cena; sem storyboard. Voz pt-BR-AntonioNeural, rate +0 %, pitch −2 Hz (config/canal.json); o texto se ajusta à fala medida, nunca a voz acelerada. Lemo somente leitura; episódios anteriores preservados.

## Estilo: candidatos, escolha e histórico

Dois episódios anteriores pela ordem editorial explícita dos manifestos (sem mtime): **`dia-tivesse-48-horas` (tilt-shift)**, que registra vir depois de **`terra-tivesse-duas-luas` (hologram-hud)**; nenhum manifesto registra episódio posterior ao `dia-tivesse-48-horas`. Episódios antigos de `output/` não são usados como referência (decisão do usuário sobre HUD antigos).

| Candidato | Pasta | A favor | Contra |
|---|---|---|---|
| Chalkboard | `chalkboard` | Movimento nativo "escrever o equívoco, apagar numa passada, reescrever no mesmo lugar" é exatamente a exigência "não confundir desviar com destruir"; "giz como régua" mostra o desvio contra o diâmetro da Terra sem gráfico; conta trabalhada na lousa = a regra do tempo; nunca usado no canal | Demo em chinês; o letreiro latino depende de fonte de traço único e acentos desenhados; som de giz pede gravações reais (download) |
| Blueprint | `blueprint` | Desenho técnico de nave e órbitas | Usado em `buraco-negro-sistema-solar` com o mesmo tipo de assunto (órbitas no Sistema Solar); azul-e-branco de linhas acesas repetiria a família visual do HUD de dois episódios atrás |
| Engineering Briefing Board | `briefing-board` | Engenharia, comparação de opções | Exige fotografias reais recortadas (DART/Dimorphos), com limites de resolução e downloads de material; o tema é mais física do que engenharia de opções |

**Escolha: Chalkboard (`styles/chalkboard`)**, porque o tema é uma lição sobre um equívoco de física (explodir × empurrar) com uma conta que todo mundo erra (o tempo vale mais que a força), e o estilo foi feito para isso. Diferença frente aos anteriores: tilt-shift é 3D fotográfico em miniatura com desfoque; hologram-hud é wireframe luminoso 3D. A lousa é 2D, fosca, de giz pressionado, sem brilho, com sala de aula real; a semelhança "fundo escuro + traço claro" com o HUD é superficial (material, movimento, câmera frontal e som são opostos) e está registrada aqui como exceção consciente.

## Três estruturas candidatas

A. **Contagem regressiva de avisos**: a lousa é uma linha do tempo do encontro para trás — "faltam 50 anos", "10 anos", "1 ano", "3 meses" — e a cada degrau as opções diminuem. Tensão forte, mas o DART (o fato real) ficaria espremido num degrau, e a composição e o tamanho virariam notas laterais.

B. **Três respostas erradas apagadas**: "explodir", "empurrar forte no fim", "esperar a NASA resolver", cada uma escrita e apagada antes da certa. Nativo do estilo, mas três apagadas cansam em 100 s, e o STYLE pede uma apagada por filme ("one wipe per film is plenty").

C. **Uma lição, uma conta, uma prova (escolhida)**: o caso real de alarme (2024 YR4) abre a pergunta; o aluno (segunda mão, giz pálido) escreve "E SE NÃO?"; a lousa escreve o equívoco **DESTRUIR**, apaga numa passada e reescreve **DESVIAR** no mesmo lugar; depois monta a conta do desvio com o **empurrão (Δv) em giz laranja**, a componente rastreada; o painel da frente desliza e revela a **prova** (DART, só números medidos, com o rótulo MEDIDO); a mesma conta aplicada vira **hipótese** (rótulo ESTIMATIVA) e o giz laranja é deitado ao longo do diâmetro da Terra para medir o quanto falta; tamanho (cubo) e composição (cascalho × rocha maciça) mudam o valor do Δv laranja; fecha no plano largo da sala com a lição inteira e um telescópio desenhado. Escolhida porque mantém DART como o centro factual, separa demonstrado de hipótese por rótulos escritos na própria lousa, usa uma única apagada no ponto que o usuário pediu para não confundir, e o suspense nasce da conta ("dez anos não bastam").

**Logline:** Uma lousa tenta responder se daria para desviar um asteroide a tempo e descobre que a resposta não está na força do golpe, mas em quantos anos antes ele é dado.
**Arco:** alarme real e descartado (setup) → o equívoco de destruir é apagado → a conta do tempo → a prova medida do DART (virada) → a conta aplicada não fecha com dez anos (tensão) → tamanho e composição apertam mais → anos de aviso salvam, meses não → a primeira defesa é ver antes → pergunta → vinheta.

## Referências de direção (gramática, nunca cópia)

1. **Aulas de física em lousa filmadas em plano frontal** (por exemplo, as aulas de mecânica introdutória do MIT gravadas nos anos 1990–2000). Aprender: o número que chega no fim de uma conta escrita ao vivo, a pausa antes do resultado, o diagrama esquemático assumido como esquema. Não levar: nenhum professor, gesto, frase, demonstração ou layout de lousa específico.
2. **Diagramas de "plano-alvo" dos exercícios de defesa planetária** (a Terra como um disco e o desvio medido em raios terrestres). Aprender: medir o desvio contra o tamanho da Terra em vez de dar só quilômetros. Não levar: figuras, dados ou cenários de nenhum exercício; os números aqui vêm de `FACTS.md` §5.

## Exceções e conflitos resolvidos antes das etapas caras

- **Idioma do quadro e das legendas.** O STYLE descreve chinês + inglês. O canal é pt-BR: o quadro usa só palavras-chave em português, na fonte latina de traço único do motor (família EMS, OFL), desenhada pelo mesmo motor de giz; acentos (ã, ç, é, ê, á, í, ó, ú) e símbolos (Δ, ≈, ×, setas) são desenhados como traços, como o STYLE prevê para símbolos ausentes. A placa de legenda tem **uma** linha de idioma (pt-BR), em fonte OFL lisa, sobre placa escura suave, acima da zona inferior do Shorts. Não há tradução inglesa.
- **Formato.** O STYLE não fixa proporção; o vertical exige uma lousa composta em colunas (painéis estreitos) e câmera frontal com escala própria; a sala aparece no plano largo final (o STYLE exige ao menos um plano que leia lousa, moldura, bandeja e parede).
- **FPS.** STYLE: 30 fps contínuo = validador oficial. Sem conflito.
- **Mix.** STYLE: música 15–18 dB abaixo da voz; canal: ~20 dB. Adoto 18–20 dB (atende aos dois). STYLE: TP ≤ −1,5 dBFS na mix; master do canal: −16 LUFS, TP ≤ −1 dBTP: a mix é entregue com TP ≤ −1,5 antes do master.
- **Ruído.** Preferência do usuário: nada de leitos contínuos de ruído acima de ~2 kHz nem whooshes. Giz é foley discreto ligado a cada traço (grãos curtos), nunca leito; sala com tom de ambiente grave e baixíssimo; sem vento/chiado. A apagada é um feltro grave e curto.
- **Material de som de giz.** O STYLE indica três gravações CC0/CC BY do Wikimedia Commons (URLs no `build.sh` do demo). Baixá-las exige autorização explícita do usuário; ver "Pendências de decisão".

## Lousa, câmera e escala

Sala de aula vista de frente. A lousa (motor `stage.js` copiado sem alteração, adaptado só no compositor) tem painel deslizante à esquerda e painel fixo à direita; o enquadramento vertical lê **uma coluna de ~1000 unidades de largura** por vez. Toda escrita a ser lida fica entre y = 300 e y = 1240 da tela; a placa de legenda ocupa ~1270–1420; abaixo disso só bandeja/moldura. Câmera sempre frontal (sem inclinação), movimentos cúbicos; um único chicote com desfoque (≤ 0,5 s).

Cores de giz: **branco** = estrutura, palavras, Terra, órbitas; **laranja** = só o empurrão Δv (seta da nave, Δv na conta, régua do desvio, o "Δv" que encolhe com o cubo); **amarelo pálido** = segunda mão (a pergunta do aluno "E SE NÃO?" e a pergunta final escrita).

### Plano de cenas (11 cenas; tempos-alvo, refeitos com a fala medida)

| # | Tempo-alvo | Fala | Ação na lousa | Enquadramento / câmera | Por quê | Som |
|---|---|---|---|---|---|---|
| 1 · Alarme | 0–9 s | L01 (YR4, 3 %, 2032) | Bandeja em close; um giz começa sozinho: "2024 YR4", "3,1 %" e "2032" escritos grandes; um arco de órbita cruza um pequeno disco da Terra | Abre em close da escrita (sujeito > 1/3), puxa para médio frontal | Gancho nos 3 primeiros segundos: um número real de risco | grãos de giz por traço, batida leve na bandeja; trilha ausente: só sala |
| 2 · E se não? | 9–14 s | L02 | "DESCARTADO" em branco sobre o 3,1 %; logo abaixo, a segunda mão (amarelo pálido) escreve "E SE NÃO?" | Mesmo quadro mais tarde (julgamento), leve push | O quadro "mesmo quadro depois" é a gramática de correção do estilo | giz pálido mais leve; primeira nota dedilhada nasce do ponto de interrogação |
| 3 · O equívoco | 14–21 s | L03 | Esboço de asteroide; "DESTRUIR" escrito sob ele; o asteroide é riscado em estilhaços e setas de fragmentos continuam rumo ao disco da Terra | Pan lateral curta para a coluna 2, depois trava | Escrever o que as pessoas pensam, com o mesmo traço do resto | grãos rápidos nos estilhaços; marimba grave em staccato |
| 4 · Apagar, reescrever | 21–27 s | L04 | **Uma passada do apagador** leva DESTRUIR e os estilhaços; névoa fina; no mesmo lugar e da mesma câmera: "DESVIAR" e uma seta curta **laranja** (o empurrão) encostada no asteroide | Quadro travado (mesma posição) | Movimento nativo 1 (write–wipe–rewrite): o pedido do usuário vira imagem | feltro grave da apagada; **silêncio quase total** de 0,4 s antes de "desviar" |
| 5 · A conta | 27–37 s | L05 | "desvio ≈ 3 × **Δv** × t" (Δv laranja); sob t, uma flecha do tempo com marcas "anos"; o trajeto curvo se afasta da Terra conforme t cresce | Pan lateral lento ao longo da linha da conta | Movimento nativo 2 (componente rastreada em laranja) | grãos pequenos; pizzicato marca cada termo |
| 6 · A prova | 37–50 s | L06 + L07 | **Painel da frente desliza** e revela a lousa de trás: Didymos (círculo grande) e Dimorphos (pequeno) com a órbita; a nave DART como um traço curto com seta laranja; rótulos "DART · 580 kg · 6 km/s", "Dimorphos ≈ 150 m", "26/09/2022" | Quadro travado enquanto o painel corre; depois close no par | Movimento nativo 3 (painel deslizante: a resposta guardada) | rolagem grave do painel terminando num batente; batida seca no impacto do traço da nave |
| 7 · Medido | 50–58 s | L08 | Etiqueta "MEDIDO" em caixa; "órbita: −33 min" com a órbita velha em tracejado e a nova menor; "empurrão × 2 a 5" ao lado do Δv laranja | Close no rótulo → médio | Separa demonstrado de hipótese na própria lousa | pizzicato ascendente curto; silêncio no "medido" |
| 8 · A hipótese | 58–72 s | L09 + L10 | Etiqueta "ESTIMATIVA"; a Terra grande (diâmetro em giz branco, "12.742 km"); **o giz laranja é deitado ao longo do diâmetro** e marcado em tiques: 2.560 km cobrem só um quinto; "10 anos: 2.560 km", "precisa: ~13.000 km"; "várias naves ou décadas" | Chicote (≤ 0,5 s) para a coluna da Terra; médio frontal fixo enquanto a régua marca | Movimento nativo 4 (giz como régua): a tensão mostrada, não dita | um tique por marca; trilha desce; **silêncio de ~1,5 s** depois de "treze mil" (pausa do veredito) |
| 9 · Ao cubo | 72–80 s | L11 | Dois asteroides: D e 10 D (fora de escala, dito na lousa); "massa × 1000"; o Δv laranja reescrito minúsculo "÷ 1000" | Pan lateral para baixo-direita, médio | O tamanho muda o valor rastreado | grãos; marimba em registro grave |
| 10 · Composição | 80–90 s | L12 | Um monte de cascalho (pontos e contornos soltos) "≈ Dimorphos: cascalho solto" com Δv laranja grande; ao lado, um bloco maciço com "?" e "ainda não medido" | Close → médio, mesmo eixo | Composição como variável do mesmo Δv | grãos pontilhados (taps) para o cascalho; nota suspensa no "?" |
| 11 · Daria tempo? + vinheta | 90–~108 s | L13, L14, pergunta, convite | Linha do aviso: "anos → desviar ✓", "meses → só simulação"; um telescópio desenhado em linhas simples; **puxada para o plano largo da sala** (moldura, bandeja, relógio, parede) com a lição inteira; a pergunta final em giz pálido; vinheta oficial sobre o quadro | Puxada larga lenta (sumário) → vinheta | Final que ecoa a abertura: o primeiro número do vídeo ainda está lá, agora riscado como "DESCARTADO" | a trilha volta inteira por uma frase, cai para pad grave sustentado; nada melódico na faixa da voz após a pergunta; assinatura oficial da vinheta |

Matriz de enquadramentos: close (1, 7, 10), médio frontal (2, 3, 4, 6, 9), pan lateral (3, 5, 9), painel deslizante (6), chicote (8), plano largo da sala (11). Nenhuma direção de câmera se repete em mais de duas cenas seguidas; a silhueta dominante muda (números → asteroide → conta → par binário → disco da Terra → dois tamanhos → cascalho → sala).

### Técnicas do estilo (mínimo 3; evidência visual na validação)

1. **Escrever, apagar numa passada, reescrever no mesmo lugar** (cena 4): DESTRUIR → DESVIAR.
2. **Componente rastreada em giz de destaque** (cenas 4, 5, 6, 7, 8, 9, 10): o empurrão Δv em laranja, único uso dessa cor.
3. **Painel deslizante que revela a lousa de trás** (cena 6): a prova do DART.
4. **Giz como instrumento de medida** (cena 8): a régua laranja no diâmetro da Terra.
5. **Segunda mão** (cenas 2 e 11): giz amarelo pálido do aluno.
Mais as invariantes de motor: traço com perfis de pressão e largura, revelação pelo comprimento de arco, grãos só na saída do traço, sem brilho na ponta (o gradiente do `drawFront` removido, STYLE §9).

## Pergunta final e encerramento

- Pergunta: **"E se o aviso viesse tarde demais?"** (33 caracteres; liga-se ao eixo do episódio, o tempo). Escrita na tela pelo componente oficial (`outro.json`), lead automático (caracteres/15 + 2 ≈ 4,2 s).
- Última cena contém L13, L14, a pergunta falada e o convite oficial "Inscreva-se no E SE...? e descubra mais cenários incríveis!", que termina até `t0 + 0,25 s`. Duração total decidida pela fala medida (`plan.mjs --total <T> --voice-end <fim>`), dentro de 90–120 s; alvo ~108 s.
- Fim da mix: pad grave sustentado (passa-baixa ~260 Hz) nos 6 s finais; `add_outro_sounds` com nível oficial; nenhum solo melódico 300–600 Hz depois da pergunta (lição do canal sobre ASR e loudnorm).

## Mapa de trilha (cue map)

- 84 BPM, compasso 4/4 (1 compasso ≈ 2,857 s). Instrumentos (paleta do STYLE): violão de nylon dedilhado (modelo de corda por síntese), marimba, contrabaixo em pizzicato. Nada de piano + cordas.
- Seções: abertura sem trilha (cenas 1–2, só sala e giz; a primeira nota nasce do "?") → motivo de três notas no violão (cena 3) → corte para quase silêncio (cena 4, antes de "desviar") → pizzicato marcando a conta (5) → batente do painel como downbeat, motivo completo (6–7) → descida e silêncio do veredito (8) → marimba grave e nota suspensa (9–10) → motivo inteiro uma vez, cai para pad grave (11) → assinatura da vinheta.
- A trilha nunca soma acima de −18 dB da voz durante a fala; sobe só nas pausas.

## Som (tabela de design)

| Seção | Ambiência | Foley principal | Estado da música |
|---|---|---|---|
| 1–2 | tom de sala grave (passa-baixa ~500 Hz), −30 dB; um sinal escolar distante uma vez, como pontuação, antes da pergunta do aluno | grãos de giz por traço; batida leve na bandeja | ausente → primeira nota no "?" |
| 3–4 | sala | grãos rápidos dos estilhaços; feltro da apagada (grave, curto) | motivo de 3 notas → silêncio |
| 5 | sala | grãos finos | pizzicato por termo |
| 6–7 | sala | rolagem do painel com batente; batida seca do traço da nave | motivo completo, ducking sob voz |
| 8 | sala | tiques da régua (taps) | desce → silêncio de 1,5 s |
| 9–10 | sala | grãos; taps pontilhados do cascalho | marimba grave, nota suspensa |
| 11 | sala | grãos; nenhum foley sob a assinatura | motivo uma vez → pad grave → vinheta |

## Legendas e letreiro

- Placa de legenda: uma linha (no máximo duas) em pt-BR, fonte OFL lisa, ~44 px, placa escura suave, entrando e saindo com a voz; falas longas divididas em fim de frase; cues ≥ 1,8 s e ≥ fala + 0,6 s; início no começo audível da voz.
- Lousa: palavras-chave grandes (≥ 110 px de altura de maiúscula na tela para as palavras-chave; ≥ 40 px para rótulos); cada bloco termina de ser escrito antes de ser lido e fica inteiro no quadro por (letras ÷ 15 + 1,5) s.

## Pendências de decisão (antes das etapas caras)

- Download das três gravações de giz CC0/CC BY indicadas pelo STYLE (Wikimedia Commons) — pedir autorização ao usuário com nome, origem e tamanho. Sem autorização, alternativa: grãos de giz sintetizados (cliques curtos com corpo grave), registrados como divergência do STYLE §7.
