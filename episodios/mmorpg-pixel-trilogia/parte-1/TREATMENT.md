# Parte 1 — O despertar do herói

## Formato vigente v3 — Shorts

Última determinação do usuário: vídeo vertical, como os demais Shorts. Esta decisão substitui somente o aspecto horizontal da v2: **1080×1920, 180×320 indexado ×6**, mantendo arte v2, 24fps, −14LUFS, roteiro, som e tempos medidos. Fonte de autorização: sources/decisao-shorts-v3.md. Os planos abaixo descrevem a dramaturgia; seu enquadramento atual é recomposto em src/portrait.js.

As oito cenas têm mise-en-scène vertical própria: ação central, menu de classes ao lado do personagem ampliado, HUDs curtos no combate, inventário compacto, tilt da montanha e porta central. Cenários e chão continuam em profundidade pelo quadro inteiro, sem faixas ou vídeo anterior encolhido. Caixa de diálogo com retrato em y=178–239 nativos, acima da área inferior dos Shorts; textos em x=10–160, y≥42. A vinheta oficial usa seu layout vertical nativo. Provas, readcheck, geometria e MP4 precisam ser renovados para esse formato.

Tratamento autoral, escrito antes de abrir DEMO.md ou código do demo. STYLE pixel-rpg lido inteiro. Pedido original em sources/brief-original.txt. Sem storyboard para aprovação; seguir revisões internas reais. Escopo audiovisual: somente Parte 1. Bíblia e planos das outras partes em `../`.

## Três estruturas antes da técnica

**A — Arquivo de aventura:** uma seleção de save leva a capítulos vistos como recordações de Nilo. Boa continuidade, mas esfria a descoberta do primeiro jogador e aproxima o filme do clichê de nostalgia.

**B — Tutorial que deixa de proteger:** console liga, três classes, pequena missão, dois encontros com resultado verificável, XP e item raro; o sistema parece compreensível até a barra de ameaça de algo fora da tela interromper o tutorial. A porta responde ao pulso e fica aberta. Aprendizado mecânico torna o suspense concreto.

**C — Defesa da vila em tempo real:** começar no tremor e voltar à seleção de classe em flashback. Gancho forte, mas sacrifica o crescimento do iniciante e torna difícil distinguir duas linhas de tempo em 64 s.

**Escolha B.** Mantém a ordem solicitada e faz o “mundo gigantesco” nascer de deslocamento, combate e profundidade de cenário, em vez de uma coleção de cartões. **Logline:** Nilo aprende a lutar por uma vila e descobre uma ameaça grande demais para um herói sozinho. Arco: curiosidade → escolha → competência → recompensa → ameaça → convite à cooperação.

## Estilo e histórico

Escolha obrigatória do usuário: 16-bit Pixel RPG, pasta `styles/pixel-rpg`. Alternativas apenas de adequação: hd-2d acrescentaria luz e DOF incompatíveis com os pixels pedidos; microgame mudaria gênero e ritmo. Nenhuma substituição.

Dois anteriores pela ordem editorial explícita: mais recente `buraco-negro-sistema-solar` (blueprint), depois `oceanos-desaparecessem` (teardown). Lidos os dois TREATMENTs e final-reviews; suas provas reais precisam ser abertas na futura comparação. Não usar mtime. Nenhum compartilha família visual com pixel-rpg. Não copiar layouts, animações ou helpers de cena desses episódios. Exceções de FPS registradas em episódios passados não autorizam uma nova exceção.

Referências de direção, somente gramática: (1) um diário de teste de um RPG fictício, para revelar mecânicas por resultados observáveis; (2) mapas de trilhas vistos do chão, para fazer horizonte, direção da viagem e destino compartilharem o mesmo eixo espacial. Não há imagem externa ou obra comercial copiada. Referência de comportamento de console é genérica; console sem marca, sem logo de fabricante.

## Oito cenas, plano e som

Tempos **planejados**, não medidos. Grade original 120 bpm, batida 0,5 s, subdivisão 0,25 s. Oito cenas contíguas, vinheta contida na oitava.

| Cena / alvo | Enquadramento, câmera e razão | Ação e hit points | Voz / som |
|---|---|---|---|
| 1 / 0–9 | Insert do dedo no botão → jogo ocupa a imagem por mosaico; aproximação inteira, sem zoom borrado | 0,0 pergunta começa; 0,5 botão; 1,0 tela acende; 2,0 aviso HIPÓTESE NÃO OFICIAL; 5,0 mapa amplo do vale, aviso continua até 9 | Pergunta literal e aviso falado. Clique original e duas notas de pulso; não usar boot de console real |
| 2 / 9–16 | Quadro fixo, menu à direita, três bonecos à esquerda; escolha com espaço para agir | 9–11 guerreiro demonstra guarda; 11–13 caçador/arco e Fio; 13–14,5 xamã/raio e cura; 14,5–15 cursor hesita; 15 confirma guerreiro | Blips distintos; descrição visual de cada classe. Pulso 25%, baixo triangular e eco |
| 3 / 16–22 | Vista superior da vila com pan curto para leste; estabelece saída e canal | 16–17 Nilo anda; 17 Ada acena; 18 janela da missão; 20 chave desenhada no marcador; 21 caminhada para o bosque | Missão pela voz; roda e água em foley sintetizado; J-cut de folhas antes de 22 |
| 4 / 22–28 | Tracking lateral com três planos de floresta; mosaico de encontro e enquadramento de combate | 22 exploração; 23 taludim avisa; 24/25 golpes; 25,5 recuo do herói; 26 HP 36; 26,5 XP +12; 27–28 volta à trilha | Passos a 8 fps, ruído LFSR, impacto e tick de HP; música mais rítmica |
| 5 / 28–35 | Plano lateral de batalha → insert do inventário; a câmera trava durante a leitura | 28 lascário; 28,5 guarda; 29/30/31 golpes; 31,5 XP completa; 32 nível 2; 32,5 chave recolhida; 33 baú abre; 33,5 braçadeira entra no slot | Fanfare inédita, som de inventário; XP/HP coerentes com PERSONAGENS |
| 6 / 35–41 | Plano de costas no mirante, tilt inteiro do pé ao topo do monte; plano-assinatura | 35–35,5 pausa sem voz/trilha/eco; 35,5 tremor 3–2–1 em oito frames; 37 pulso vermelho sobe em dither; 39 Nilo dá um passo e para | Primeiro som após silêncio é pulso grave curto; depois arpejo incompleto, sem lava |
| 7 / 41–49 | Médio do retrato de Sálvia com mundo ainda visível; recuo curto revela a direção da porta | 41 Sálvia surge atrás do tronco; 42 olha o monte; 44 avisa do despertar; 46 três vagas do grupo aparecem vazias; 48 marca da porta | Voz conta revelação; tema perde bateria, eco continua por L-cut na próxima cena |
| 8 / 49–64 | Costas de Nilo diante da porta; enquadramento fixo assimétrico, hold; vinheta 61–64 | 49–49,5 silêncio real; 49,5 tranca cede; 50–56 folhas abrem lentamente por passos inteiros; 56–60,5 permanece escuro além do limiar; Nilo não entra; 61 camada oficial | Gancho literal, pergunta P2, convite curto; ranger original, tensão suspensa; assinatura oficial a 61,35 |

Revisar a distribuição depois de medir voz, sem acelerar tomadas para caber. Se o texto não couber em 64 s, reduzir frases de apoio ou usar a faixa 60–70 s e replanejar a vinheta; não remover o gancho, a pergunta ou os fatos dramáticos do brief.

## Roteiro e legendas

Falas autorais em lines.json e ROTEIRO.md, separadas por unidade curta. Pergunta inicial literal: “E se World of Warcraft tivesse sido lançado em 1995?”. A imagem e a segunda fala explicitam interpretação hipotética e não oficial. Nenhuma alegação de implementação de MMO real ou de rede para console histórico. Classes demonstram: guerreiro armadura/espada, caçador arco/companheiro, xamã raio/cura; rótulos curtos no menu dizem suas funções sem disputar a narração.

Gancho obrigatório preservado: “Mas o verdadeiro desafio estava escondido nas profundezas daquela montanha...”. Depois: “Você vem descobrir na Parte 2?” e “Inscreva-se no E SE...?”. Convite adaptado curto para caber antes da assinatura. A abertura da porta é a última ação narrativa; pergunta e convite acontecem sobre ela.

Caixa de diálogo nativa em y=135–177, com retrato 32×32; texto em duas/três linhas conforme largura, cap ~7 px, sombra de 1 px. O rosto e os pés nunca ficam atrás da caixa. Segmentar por falas; cada cue inclui t0, speech_end medido e t1≥speech_end+0,6. Sem SRT com tempos inventados. TEXTS deve incluir todos os rótulos e texto digitado para readcheck. Tipografia autoral ainda não implementada.

## Técnicas específicas e autoria

1. **UI como narrativa:** escolha, barras e inventário mudam pelo que aconteceu, cenas 2–5 e vagas vazias na 7.
2. **Level up:** XP de dois combates fecha 30 e produz nível 2/fanfare, cena 5.
3. **Encontro por mosaico/paleta:** floresta vira batalha no pico do mosaico, cena 4.
4. **Paleta protegida e index stepping:** capa/cabelo continuam reconhecíveis sob o vermelho, cenas 6–8.
5. **Ação nativa:** andar a 8 fps, guarda/avanço/recuo, blink de KO e desaparecimento, cenas 3–5.

Provas futuras: modelo com quatro vistas e expressões, três frames reais (classe, batalha, porta), dois por cena, tiras 0,2 s de ataques/mosaico/tremor/porta e versões a 270 px. Lava/fumaça não aplicáveis à P1. Comparar demo + dois anteriores em estrutura, abertura, assinatura, câmera, forma da trilha e final, pelo menos quatro diferenças verificadas. Não registrar comparação visual enquanto só houver texto.

## Som

Partitura original: Ré–Lá–Dó–Mi; pulso 25% e 12,5%, baixo triangular quantizado a 4 bits, lead wavetable, bateria LFSR; eco com taps 0,18/0,29/0,37 s e filtro no retorno. Harmonia de descoberta → aceleração de combate → fanfare → dominante sem resolução. Sem samples ou música de jogos.

Toda ação visível produz evento de foley, inclusive cursor, passos, guarda, dano, XP, item e porta. Dois silêncios de zero real (35–35,5 e 49–49,5 planejados) incluem caudas de eco. J-cut de folhas S3→4; L-cut do motivo S7→8. Ducking musical 7–8 dB além da relação de nível base, ataque rápido e liberação suave. Métricas por janelas coincidentes de fala; não chamar ASR ou RMS de audição. Timbres e inteligibilidade só aprováveis com inspeção real.

## Revisão v2 — decisão do usuário e nova arte

O usuário resolveu explicitamente o conflito em favor do estilo obrigatório e rejeitou a arte v1. Escolheu **fantasia medieval detalhada, com cenários ricos e personagens expressivos**. Registro integral recuperável em sources/decisao-estilo-v2.md.

Manter narrativa/estrutura B e identidades, reconstruir desenho: casas de enxaimel em perspectiva de RPG, telhas individuais em clusters, pedra com rampas tonais, canais com margens construídas, ponte e mercado; bosque com árvores de copa orgânica, raízes, samambaias e planos distintos; porta em rocha talhada com contrapesos. Sprites com proporções de 28–34 px, poses orientadas à ação e retratos com rostos diferentes. Refazer em código original; não reutilizar a composição da v1 nem cenas do demo.

Aplicar perfil de validação **pixel-rpg-native** (1920×1080, 24 fps, −14 LUFS), autorizado pelo usuário. Preservar relatório bruto dos verificadores oficiais, inclusive as falhas que decorrem de seu perfil vertical; complementar com medições reais correspondentes ao estilo, sem alegar aprovação oficial inexistente. O componente oficial de encerramento continua sendo importado, sem redesenhar marca ou assinatura. No horizontal, conferir seu enquadramento real e registrar a diferença de formato.

## Histórico do bloqueio v1 (superado pela decisão explícita)

STYLE: 320×180 ×6 = 1920×1080; 24 fps; −14 LUFS. Canal/validador antigo: 1080×1920; 30 fps; alvo −16. A primeira execução parou nesses conflitos; a decisão v2 acima autoriza o perfil nativo sem modificar a biblioteca ou apagar resultados originais.

Planejamento oficial de tempo em validation/outro-plan.json usa 64 s, vinheta 61–64, limite de voz 61,25, assinatura 61,35. Não existe speech_end real enquanto a voz não for gerada.
