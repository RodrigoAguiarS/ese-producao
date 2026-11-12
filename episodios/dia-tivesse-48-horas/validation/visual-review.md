# Revisão visual — dia-tivesse-48-horas (tilt-shift)

Inspeção real das imagens geradas pelo código atual (`proof` de 2026-11-11, mesma timeline e mesmo `src/`): `style-proof.jpg`, `contact-sheet.jpg` (2 quadros por cena), `comparacao.jpg`, 11 tiras em `strips/` e quadros de teste ampliados em `stills/test/` durante o desenvolvimento. Feita pelo agente, olhando as imagens; não é aprovação do usuário.

## O que foi corrigido nesta rodada (encontrado olhando os quadros)

1. **Quadros pretos** em metade das cenas: NaN no shader do céu (`pow` de valor levemente negativo e divisão por zero nas estrelas) contaminava o mapa de ambiente. Corrigido em `src/sky.js` (clamp e guarda); conferido por leitura de pixel antes/depois e por novas provas.
2. **Enquadramentos apertados demais** para o vertical (praça, deserto, parque, porto, janela): distâncias refeitas; a praça cabe inteira, o parque mostra as duas elipses e os três rótulos dentro do quadro entre o relógio e a legenda.
3. **Pessoa da janela invisível**: um volume sólido da casa ficava à frente dela; refeito como parede de fundo. Agora a figura aparece inteira na janela, com o gesto do relógio de pulso e da caneca (tira `janela-gesto`).
4. **Legenda estourando a placa** (texto longo): quebra com redução de corpo (54 → 50 → 46 px), sempre em 2 linhas dentro da placa.
5. **Poças de luz dos postes liam como bolhas** (armadilha do STYLE §9), muito visíveis no mergulho: removidas.
6. **Sombras de nuvem pouco visíveis**: nuvens maiores e menos luz de preenchimento só na cena 5; a tira `nuvens-sombra` mostra a grande sombra varrendo a cidade.
7. **Caminhão da cena 3** passava em 0,05 s (velocidade física × 1.200): virou herói roteirizado com passo de 10 Hz e rastro de poeira.
8. **Pergunta final** reprovava o readcheck (precisava de 5,6 s): texto da tela em algarismos (“24 horas de sol, 24 de noite... você se adaptaria?”), a voz continua por extenso.

## Leitura por cena (contact sheet)

| Cena | O que se vê | Avaliação |
|---|---|---|
| S1 | Praça do relógio de 48 h em zenital no pré-amanhecer, pessoas-cápsula; inclina para oblíquo | Gancho legível; “48 HORAS” pintado no piso; luz de antes do nascer (baixa saturação, não meia-noite) |
| S2 | Cidade inteira, plano fixo, sombras girando de 15:17 a 21:54 | Plano-sistema mais forte do filme; maquete convincente (faixa, saturação, gagueira) |
| S3 | Deserto em primeiro plano, morro, cidade e mar ao fundo; rack da faixa do deserto para a orla | O rack funciona (tira `rack-deserto-orla`). Limitação: o caminhão é pequeno no vertical; a poeira ajuda a achá-lo |
| S4 | Jardineiros pintam as elipses; subida até zenital; “HOJE: 21 KM”, “48 H: ~5 KM”, “ACHATAMENTO EXAGERADO 100×” | Legível; exagero declarado na tela |
| S5 | Zenital alto girando para oblíquo; sombra de nuvem grande atravessa a cidade | Funciona como escala maior dos sistemas de tempo (ilustração) |
| S6 | Píer com régua de maré, barcos, placa “PREAMAR A CADA 26 H (HOJE: 12 H 25)”; pôr do sol | Placa legível nos quadros finais; transição para crepúsculo |
| S7 | Noite: janelas acesas, rastros de luz de longa exposição na avenida da orla | Bonito e legível; a geada no morro é sutil (aparece no alto do quadro no fim) |
| S8 | Estufa acesa e campo de girassóis voltados para o nascente, faixa estreitando | Mais fraca visualmente (textura repetitiva do campo); aceitável, mas é a cena menos rica |
| S9 | Mergulho contínuo do alto até a janela, speed drop ×3.600 → ×1, pessoa em tempo real | Plano-assinatura; sem frames vazios; legível |
| S10 | Volta à praça no segundo amanhecer, sobe para zenital; pergunta; vinheta | Eco claro da abertura; pergunta fora do relógio (o HUD some antes da vinheta) |

Variedade: zenital (S1, S4 fim, S5 início, S10 fim), grande geral oblíquo (S2, S3, S5, S7), geral (S6, S8), plano na altura do ator (S9). Nenhuma silhueta dominante repetida em mais de três cenas seguidas; a praça volta só no fecho (intencional).

## Técnicas do estilo com evidência visual

1. **Faixa tilt-shift (DOF física + banda) seguindo o sujeito projetado**: todas as cenas; rack na S3, estreitamento na S8 e S9 (`strips/rack-deserto-orla.jpg`, `strips/tape-stop-mergulho-drop.jpg`).
2. **Gagueira de time-lapse a 10 Hz com câmera lisa** e **speed drop**: relógio e atores pulam em passos de 0,1 s; o drop para ×1 no mergulho (`strips/tape-stop-mergulho-drop.jpg`).
3. **Relógio de time-lapse com leitura de velocidade** (`HH:MM /48:00`, barra do dia, `×N TIME-LAPSE`/`×1 TEMPO REAL`) em todas as cenas.
4. **Céu e Sol por relógio, sol trapaceado por plano**, noite dessaturada, **sombras de nuvem varrendo** (S5) e **rastros de luz de longa exposição** (S7).
5. **Títulos no mundo**: relógio de sol pintado (linhas de hora pelo mesmo modelo do Sol), elipses e rótulos no gramado, placa do píer.

## Comparações (comparacao.jpg)

Teste “não é o demo de novo” (DIRECTOR §11), demo *Toy Town Rush Hour*:

| Aspecto | Demo | Este episódio | Difere? |
|---|---|---|---|
| Estrutura | hora do rush que cresce até o engarrafamento, solta e sobe | um único dia de 48 h, do pré-amanhecer à segunda aurora, consequências encenadas por horário | sim |
| Abertura | rastro de luz de um carro ao amanhecer | zenital da praça-relógio de 48 h | sim |
| Plano-assinatura | mergulho até patos atravessando, speed drop | mergulho até uma janela acesa na madrugada, speed drop | **parcial** (mesma gramática nativa de mergulho com drop; conteúdo, hora e função diferentes) |
| Caminho de câmera | deslize → letreiro → push → zenital girando → mergulho → subida | zenital→oblíquo → fixo → siga+rack → subida → giro → push → travelling → estreitamento → mergulho → oblíquo→zenital | sim |
| Forma da trilha | crescendo até o pico, tape-stop, soltura | segue o arco do Sol (cresce, phasing, desce, rarefaz, tape-stop, renasce), notas disparadas pelas horas | sim (tape-stop em comum) |
| Final | subida até a cidade virar circuito | retorno à praça no segundo amanhecer, pergunta | sim |

Resultado: 5 de 6 diferentes. Poster do demo (prédios altos, letreiro neon) também difere em lugar, paleta e altura dos edifícios.

Episódios anteriores: **terra-tivesse-duas-luas** (hologram-hud: wireframe roxo sobre fundo escuro, HUD) e **eldoria-capitulo-10** (pixel-rpg: 2D pixelado, interiores) — nenhuma composição, câmera ou material em comum; comparação lado a lado em `comparacao.jpg`. A vinheta oficial é idêntica por regra.

## Movimento e transições (tiras)

- `abertura-speedup`, `transicao-s1-s2`, `transicao-s2-s3`: cortes secos no compasso, sem quadro vazio.
- `tinta-e-subida`: tinta revelada pela varredura dos jardineiros e subida logarítmica sem salto.
- `mare-por-do-sol`: água sobe pela régua e o céu passa ao crepúsculo; luzes acendem.
- `rastros-noite`: rastros crescem com o carro, sem picos de bloom.
- `tape-stop-mergulho-drop`: corte da S8 para o mergulho, entrada no tempo real; a pessoa aparece sem pulo.
- `aurora-pergunta-vinheta`: o HUD some em 0,6 s antes de 108 s; vinheta sem frame vazio, último quadro estável.
- Fumaça, lava e partículas físicas: não aplicáveis (o filme não tem esses fenômenos; a poeira do caminhão é ilustrativa, esférica e curta).

## Leitura e zonas seguras

- `readcheck` oficial: PASS (velocidade, rótulos do parque, placa da maré, pergunta da vinheta).
- Textos de cena em y ≥ 252 e legendas com base ≤ 1416; margens ≥ 58 px. Os dígitos do relógio mudam a cada quadro (é um medidor, não texto de leitura): o readcheck recebe o rótulo de velocidade estável, que muda só por cena.
- Inspeção reduzida (quadros a 270 px de largura no contact sheet): legendas, relógio e rótulos do parque continuam legíveis; a placa do píer só fica legível nos quadros finais da S6.

## Limitações que permanecem

- S8 (girassóis) é a cena visualmente menos rica; S3 tem um herói pequeno.
- A geada da S7 é discreta.
- Representações ilustrativas, não simulações: Sol por geometria simples do equador, marés com fase e altura ilustrativas, nuvens e elipses esquemáticas (exagero declarado).
