# Padrão audiovisual reutilizável — canal E SE...?

Critérios de qualidade e evidências de inspeção dos episódios. Este documento complementa `output/PROMPT-MESTRE-E-SE.md`, `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md` e o `STYLE.md` escolhido.

O prompt mestre concentra formato, pesquisa, escolha de estilo e tratamento. `PRODUCAO.md` concentra execução, ferramentas, caminhos e registros. Não repetir essas sequências aqui nem criar comandos alternativos.

## 1. Princípio artístico

Cada episódio assume integralmente a direção de arte de seu estilo. A identidade do canal está na narração, na qualidade técnica, na honestidade científica e na vinheta oficial, não numa moldura visual fixa.

As invariantes do `STYLE.md` prevalecem sobre recomendações estéticas genéricas abaixo. Isso inclui movimento gráfico deliberado, materiais e convenções de representação. Não usar essa precedência para omitir legibilidade, avisos científicos ou evidências de revisão; registrar conflitos concretos conforme `PRODUCAO.md`.

No conteúdo narrativo, cabeçalhos, contadores, cartões, placas, rodapés e fundos escuros só devem aparecer quando o estilo ou o tratamento os justificar. Legendas devem integrar o layout sem comprometer leitura e sincronização.

As três técnicas características exigidas pelo prompt mestre precisam aparecer de maneira identificável nas cenas. Paleta e tipografia, sozinhas, não contam como técnicas. Registrar suas evidências visuais ou sonoras na validação.

## 2. Movimento e representação científica

- Entradas, saídas e mudanças de câmera devem ter aceleração e desaceleração coerentes. Movimento linear é adequado a instrumentos, scans, medições e às convenções previstas pelo estilo.
- Animação deve ser determinística: estado visual calculado a partir do tempo, com seed quando houver aleatoriedade, sem depender da ordem de renderização dos frames.
- Parallax deve corresponder a camadas espaciais reais. Não movimentar elementos apenas para preencher duração.
- Representações científicas devem diferenciar esquema, ilustração e simulação. Não apresentar uma animação ilustrativa como cálculo físico validado.
- Em representações contínuas, fumaça, nuvens, lava, água e partículas devem ter estrutura coerente, evitando pilhas de formas translúcidas sem intenção estilística.
- Fumaça: origem presa à fonte, deriva, expansão e dissipação coerentes com a cena.
- Lava: percurso orientado pelo relevo, ramificações e evolução de frente, largura e temperatura compatíveis com a representação proposta.
- Partículas: trajetória fisicamente plausível ou diagrama explicitamente esquemático. Se a simulação não comunicar bem o fenômeno, usar setas, isolinhas ou outra leitura adequada ao estilo.

## 3. Variedade e continuidade

Planejar uma matriz de enquadramentos dentro das 8 a 12 cenas definidas no prompt mestre. Escolher escalas, ângulos e funções narrativas próprias do estilo. Retornos de enquadramento devem ter função clara, como um fechamento que retome a abertura.

Antes do render completo, inspecionar dois quadros por cena e corrigir:

- Mais de três cenas com a mesma silhueta dominante, sem justificativa narrativa.
- Mais de duas cenas consecutivas com a mesma direção de câmera, sem intenção registrada.
- Fundos repetidos sem mudança clara de escala, ângulo ou função.
- Transições com frames vazios acidentais, saltos de posição ou perda de continuidade.

## 4. Voz e mixagem

Manter e medir stems separados de voz, música, efeitos/foley e ambiência. O stem de efeitos corresponde a `audio/efeitos.wav` no fluxo atual.

- Voz: tratamento moderado conforme a gravação, consistência de nível e ausência de clipping; evitar processamento que prejudique o timbre ou a inteligibilidade.
- Durante a fala, usar como referências música aproximadamente 20 dB abaixo da voz, efeitos 12–18 dB abaixo e ambiência 20–24 dB abaixo. Comparar RMS em janelas coincidentes de fala e registrar o método; não comparar apenas médias do episódio inteiro.
- Ducking com transições suaves; referências de ataque de 120–200 ms e liberação de 350–500 ms, respeitando o contrato específico da vinheta.
- Impactos podem ultrapassar brevemente as referências, sem encobrir sílabas críticas.
- Alvo inicial do canal: aproximadamente −16 LUFS integrados e true peak ≤ −1 dBTP. O master compartilhado aplica margem técnica própria; consultar `PRODUCAO.md` para divergências com guias ou validadores.
- Conferir por ASR as tomadas e, ao final, a voz isolada e o mix pós-AAC. Investigar divergências e termos científicos encobertos; não alterar ciência para satisfazer o reconhecedor.

Complementar medições com audição real quando disponível, preferencialmente em celular. Registrar dispositivo e alcance da escuta. ASR não equivale a audição; se ela não ocorreu, declarar a limitação sem inventar aprovação subjetiva.

## 5. Tipografia e segurança móvel

- Em 1080 × 1920, texto funcional não deve ser menor que 20 px. Legendas têm referência inicial de 28–36 px, podendo exigir tamanhos maiores conforme fonte, contraste e composição.
- Manter margem lateral mínima de 58 px e evitar as interfaces superior, inferior e a coluna de ícones do Shorts. Aplicar as zonas específicas do componente oficial ao encerramento.
- Manter uma leitura principal por vez; retirar informação que dispute atenção com a narração.
- Inspecionar quadros ou recortes representativos reduzidos à largura de 270 px. Se a leitura falhar, aumentar, simplificar ou melhorar o contraste.
- Verificar permanência, segmentação e sincronização conforme `DIRECTOR.md` e o contrato de legendas de `PRODUCAO.md`. A ferramenta atual rejeita cues menores que 1,8 segundo; planejar o texto para esse limite.
- Executar `readcheck`, mas também observar os quadros reais: conformidade geométrica não garante leitura confortável.

## 6. Encerramento oficial

O formato e as condições de uso da vinheta estão no prompt mestre. Implementação, parâmetros, eventos, áudio e limites temporais pertencem a `core/branding/ese-outro/README.md`.

Inspecionar no episódio real:

- Vinheta incluída na duração total e na última cena.
- Pergunta final legível antes da vinheta, sem poluir sua composição.
- Logotipo e assinatura oficiais preservados, sem distorção, redesenho ou duplicação de implementação.
- Convite falado dentro do limite do componente, sem sobreposição com a assinatura sonora.
- Ducking, transição visual e último quadro estável.
- Zonas seguras, sincronização e checks oficiais de integração e layout.

Não presumir conformidade apenas porque o componente foi importado. O fluxo atual de validação exige 30 fps; se o estilo fixar outro FPS, registrar e resolver o conflito conforme `PRODUCAO.md`, sem trocar o estilo para passar no check.

## 7. Provas e originalidade

A etapa `proof` deve produzir três quadros reais do código, incluindo o plano-assinatura, folha de contato com dois quadros por cena e comparação visual. As provas devem representar a implementação e a timeline atuais.

Comparar com o poster e quadros do demo e com os dois episódios anteriores identificados pelo histórico editorial. O estilo pode ser o mesmo; composição, câmera e encenação devem ser próprias. Refazer coincidências indevidas de moldura, silhueta dominante ou composição. Não usar justificativa escrita como autorização genérica para copiar composições ou animações proibidas pelo projeto.

Aplicar o teste “Não é o demo de novo” do `DIRECTOR.md` §11: pelo menos quatro de seis aspectos diferentes — estrutura, abertura, plano-assinatura, caminho de câmera, forma da trilha e final. Repetir a comparação com os dois episódios anteriores e registrar as evidências lado a lado. Excluir a vinheta oficial, que é idêntica por regra. Declarar comparações impossíveis por ausência de material, sem registrá-las como aprovadas.

Gerar tiras com amostragem de 0,2 segundo para os trechos críticos existentes de fumaça, lava, impactos e transições. Usar amostragem mais densa quando necessária para observar falhas entre esses instantes. Marcar fenômenos ausentes como não aplicáveis, com motivo. Em refinamentos, comparar a versão atual e a anterior nos trechos alterados.

## 8. Evidências e revisão final

O template organiza dependências e saídas; ele não automatiza todos os critérios deste documento. Distribuir sua comprovação entre ferramentas oficiais, `tools/validate_extra.py` do episódio e inspeções reais, conforme `PRODUCAO.md`.

Registrar no `VALIDATION.md`, com referência aos relatórios e arquivos pertinentes:

| Grupo | Evidência necessária |
|---|---|
| Ciência e narrativa | Correspondência entre roteiro, imagens e `FACTS.md`; hipóteses e limites comunicados ao espectador. |
| Estilo e originalidade | Três técnicas características, provas, comparações e teste dos quatro de seis aspectos. |
| Movimento e continuidade | Tiras críticas, variedade de planos e inspeção das transições. |
| Leitura | `readcheck`, inspeção reduzida, zonas seguras e legendas sincronizadas. |
| Áudio | Loudness, true peak, níveis relativos dos stems, transcrições e escuta efetivamente realizada. |
| Arquivo final | Decodificação integral, `blackdetect`, 8 a 12 cenas, duração e formato, conforme guias e verificadores oficiais. |
| Vinheta | Relatórios oficiais de integração e layout, mais inspeção da composição e da transição audiovisual. |
| Reconstrução | Manifesto atualizado, créditos, licenças e instruções com dependências identificadas. |

Diagnosticar resultados como frames escuros deliberados dentro do contexto da cena; não esconder alertas nem declarar falha artística apenas pelo nome de um teste.

Registrar sucesso, falha, limitação ou não aplicabilidade de forma explícita. Cada check positivo precisa de evidência pertinente e atual. Não criar testes que apenas confirmem a existência dos próprios relatórios.

Usar `validation/visual-review.md` para a inspeção das provas e `validation/final-review.md` para a revisão da entrega. Não registrar observação, audição ou aprovação que não ocorreu. Pendências obrigatórias impedem declarar a produção concluída.
