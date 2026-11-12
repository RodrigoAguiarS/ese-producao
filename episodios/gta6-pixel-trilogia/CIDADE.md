# CIDADE — Porto Coral

Cidade litorânea fictícia, tropical, na **Costa do Néon** (nome da faixa de litoral; sem relação com cidade real). Cabe num mapa de ~64×96 tiles de 8 px (512×768 px de mundo), visto de cima na visão de mapa e de lado nas cenas de rua. A cidade roda em **tempo real**: o relógio do jogo é o do mundo do jogador (pista central da trilogia).

## Bairros (norte → sul, como aparecem na visão de mapa vertical)

| Bairro | Cor-tema | O que há | Partes |
|---|---|---|---|
| **Farol da Ponta** | branco/vermelho + ponto de salvar | Farol listrado, píer curto, porta de ferro no pé do farol, **ponto de salvar (cartucho dourado giratório)** (rotaciona, 8 quadros por 90°) | P1 clímax; P3 final |
| **Morro da Antena** | verde-escuro 14 | Antena da Rádio Coral FM, casa do locutor | P2 |
| **Centro Velho** | sand 2 / tan 3 | Fliperama Cometa (tem uma máquina do próprio jogo), banca de jornal, banco, praça | P2 |
| **Praia do Sol** | amarelo 11 / azul 17 | Orla, quiosque da Dona Cida, calçadão, coqueiros, píer do Seu Tonico | P1 cenas 3–6 |
| **Bairro Jacarandá** | plum 27 / magenta 28 | Casas baixas, jacarandás, casa de Marina (placa apagada) | P2 |
| **Porto** | slate 22 / navy 23 | Cais, contêineres, galpão do **Estúdio Maré Alta** (abandonado) | P2 |
| **Ilha Silêncio** | night 24 / cyan 18 | Ilha ao largo, só aparece de noite; entrada pela chave do Seu Tonico | P3 |

## Ruas e marcos que não mudam

- **Avenida da Orla**: avenida costeira de 4 pistas ligando Praia do Sol → Farol (cena de direção da Parte 1). Sentido de leste para oeste na cena de rua (veículos andam para a direita em tela → o mar fica ao fundo, atrás).
- **Calçadão de ondas**: calçada preta e branca em onda (padrão fixo de tile).
- **Quiosque da Dona Cida**: telhado de palha, balcão amarelo, 3 cocos.
- **Farol da Ponta**: 7 faixas alternadas branco(19)/vermelho(8), topo com lanterna amarela; o feixe só gira à noite.
- **Placas** (diegéticas, na fonte pixel): "PORTO CORAL", "PRAIA DO SOL", "CENTRO", "PORTO", "FAROL", "FLIPERAMA COMETA", "ÁGUA DE COCO DA CIDA".

## Hora e clima

- Dia/noite por **tabela de paleta** (LUT), nunca por alfa: manhã (identidade), tarde, pôr do sol (quente, preserva laranja/rosa), noite (azulada, preserva coral e ciano).
- Parte 1 cobre ~21:47 (quarto) e o jogo avança: dia → entardecer → noite nas cenas 3–7 ("tempo de jogo acelerado", mas o relógio da HUD mostra a hora real do jogador nas cenas estranhas).
- A Parte 2 acontece na mesma noite (21:47 → ~04:00). A Parte 3 vai até o **amanhecer (05:52)**.

## Pontos que voltam nas Partes 2 e 3

- **Farol da Ponta**: porta de ferro + ponto de salvar (P1) → subsolo / Arquivo 00 (P3).
- **Quiosque da Dona Cida**: fonte de missões (P1) → conversas-chave (P2) → despedida (P3).
- **Seu Tonico e o píer**: olhar para a tela (P1) → falas antecipadas (P2) → chave da Ilha (P3).
- **Rádio Coral FM**: tocando em P1 (cena 4, só música) → locutor lê notícias do futuro (P2) → voz de Marina (P2, fim).
- **Estúdio Maré Alta** (Porto): primeira menção em P2 → fita de Marina → P3.
- **Mapa vertical**: apresenta o mundo na P1 (cena 3), reabre a P2 e volta nos créditos da P3. O bookend da P1 é o **quarto** (cenas 1 e 8).

## Atualização da Parte 2

- **Morro da Antena:** colina interior ao norte do Centro; torre de treliça com luzes vermelhas piscando e a casinha do locutor com janela acesa.
- **Fliperama Cometa (Centro Velho):** salão com cinco máquinas; a central é a de Porto Coral; letreiro neon magenta/amarelo.
- **Porto — Estúdio Maré Alta:** galpão de chapa ondulada, prateleiras de fitas, mesa com o crachá, porta do estúdio de controle com placa luminosa. Abandonado.
- **Bairro Jacarandá:** copas ameixa/magenta; casa azul-petróleo de Marina com placa apagada e janela acesa.
- **Ilha Silêncio** avistada ao largo (ciano) do cais, à direita do horizonte; entrada só na Parte 3.

## Atualização da Parte 3

- **Ilha Silêncio:** rochedo escuro com o bunker do **Arquivo 00** (porta de ferro, placa e relógio em ciano) e, dentro, a sala de fitas e monitores. De manhã a ilha **não aparece mais** no mapa.
- **Farol da Ponta:** a torre de sete faixas, a porta de ferro e o ponto de salvar (cartucho dourado) voltam como lugar da escolha; de manhã o sol listrado nasce atrás do mar.
- **Quarto de Beto:** volta ao amanhecer com o assoalho, o feixe de sol e a caixa de cartuchos.

## Atualização da Missão 01

- **Orelhão da Praia do Sol** (cúpula laranja) na Avenida da Orla; **pórtico PORTO** na entrada do porto.
- **Cais Sete:** pátio de contêineres e guindastes do **Porto** (já cadastrado); onde estava o Corsário.
- **Centro Velho (grade de ruas):** quadras de telhados com praça, ruas de 22 px a cada 64 px, vistas de cima na perseguição.
- **Beco do Tambor**, rua estreita de sobrados e **Distrito das Fábricas** (chaminés, galpões, vapor), a leste entre o Centro Velho e Jacarandá.
- **Estacionamento do antigo Cine Aurora** (Bairro Jacarandá): cine abandonado, carros enferrujados, poste que falha, barril.

## Atualização da Missão 02 — A Ligação do Amanhã

- **Cine Aurora:** ponto de partida imediato após a fotografia, às 23:03; local e objetos da Missão 01 preservados.
- **Avenida da Orla / Distrito das Fábricas:** mesmos ambientes, novas rotas de aceleração e perseguição. No Centro Velho, bloqueio dos Corvos e pátio de serviço pavimentado à esquerda da rua; não é bairro novo.
- **Ponte do Estaleiro:** novo acesso da marginal industrial ao eixo do porto, mostrado de cima e de lado; cabos, pilares, água e trecho de pista avariado com barreiras. Caminhão Sinaleiro interceptado aqui às 23:06. Sua posição exata no mapa geral ainda não é fixada em coordenadas; não redesenhar bairros existentes para inventar precisão.
- **Interior da carga do Sinaleiro:** cenário móvel com três racks, cabos, LEDs e terminal Oráculo. Não é laboratório fixo nem nova sede do Estúdio Maré Alta.
- **Ferrovia do monitor:** trilhos, locomotiva e vagões vistos em PREVISÃO. Local exato e hora não são revelados; a explosão ainda não aconteceu na cronologia real. A futura Missão 03 investigará esse gancho sem alterar a resolução da trilogia.

## Atualização da Missão 03 — O Trem Fantasma

- **Corredor ferroviário industrial:** mostrado junto ao Distrito das Fábricas, com armazéns, chaminés, postes, rua paralela aos trilhos e ponto de acesso ao vagão. Não foram fixadas coordenadas exatas nem reordenados os bairros do mapa original.
- **Trem07:** locomotiva e vagões existentes da previsão, agora encontrados em movimento, com prazo de destruição00:00. Beto entra por alça/estribo/porta; moto Gaivota fica no acesso. Sem explosão real nesta missão.
- **Vagão de carga:** novo cenário móvel com caixas, cabos, janelas, piso metálico, racks e terminal; nas janelas passam postes enquanto o trem segue. Não é sede fixa do Oráculo nem galpão de Marina.
- **Área de dados do vagão:** terminais com milhares de perfis, registro HUMBERTO ARAGÃO e missões anteriores. Câmera acompanha Beto dentro.
- **Sala do observador:** nova sala de localização desconhecida, escura, com monitor e seletor. Nenhum mapa/ligação espacial com Estúdio Maré Alta ou Ilha Silêncio foi estabelecido. A imagem no monitor é vigilância atual, não outra previsão.
- **Cronologia espacial a preservar:** Missão03 termina23:39; próxima produção precisa mostrar ou acomodar saída/retorno de Beto ao eixo do Farol antes do mapa23:40 e o Fliperama23:58. Não mudar a geografia ou os horários dos episódios anteriores para acomodar a nova missão.

## Atualização da Missão 04 — Traição na Cidade

- **Estacionamento subterrâneo do Centro Velho** (`garage.js`): concreto, colunas azuladas com faixa de aviso, porta da escada, luminárias que falham, carros dormentes; portão de entrada (à esquerda) e de saída (à direita, dá numa rua à noite). Local da emboscada.
- **Torre Meridiana:** o arranha-céu mais alto, no Centro; **o centro de controle do Oráculo fica no subsolo** (brilho ciano discreto na base). Aparece no mirante da cena 8 e no corte do terminal. Coordenadas exatas não fixadas.
- **Mirante noturno** com vista para o Centro, grade e Brisa estacionado (cena 8). **Rota Farol → Centro Velho:** orla, depois a grade de ruas do Centro (mapa de cima).
- Preservado: Farol, orla, ruas e bairros; nenhum bairro foi movido.

## Atualização da Missão 05 — O Código do Destino

**Torre Meridiana por dentro e por fora:** praça com postes, entrada de vidro e grades do subsolo que piscam em ciano; elevador de aço; corredor técnico do Centro Oráculo (racks atrás de vidro, faixa de aviso amarela/preta, guia ciano no piso, lâmpadas que falham); arquivo de quatro monitores; sala do observador (mesma da Missão 03); câmara do núcleo com orbe ciano, pedestal e botão; praça de volta com a Torre apagando em ondas. Mirante da Missão 04 revisitado na **madrugada** (00:27) com a Torre escura e a cidade acesa. Nenhum novo bairro.
