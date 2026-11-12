# Personagens — contratos de identidade v1

As descrições e os IDs são canônicos para o desenvolvimento. O atlas é preparação; a continuidade temporal só poderá ser fechada após o vídeo final.

| ID | Nome e papel | Silhueta, cores e atuação | Restrição |
|---|---|---|---|
| nilo | Nilo, guerreiro | Pele castanha; cabelo cobre em três mechas assimétricas; capa verde dividida em duas caudas; armadura ardósia, escudo chanfrado com base em ponta, espada curta reta. Corpo útil ~30 px, célula 48×48 com margem para golpes | Modelo v2 substitui a arte rejeitada. Capa/cabelo em índices protegidos; sem chifres ou ombreiras gigantes |
| ada | Ada, reparadora | Pele escura, lenço mostarda, avental de linho e martelo de madeira; mãos abertas ao pedir ajuda | Fica na vila; não acompanha Nilo nem sabe o segredo completo |
| iara | Iara, caçadora | Pele marrom, trança lateral, poncho cinza, arco âmbar; postura baixa de observação | Só personagem jogável a partir da P2; seleção da P1 é uma prévia de classe |
| fio | Fio, companheiro | Pequeno corredor de seis patas, orelhas como folhas e cauda achatada; bege e verde | Criatura inventada; não raposa ou mascote copiado. Não fala |
| bren | Bren, xamã | Pele oliva, cabelo preto curto, manta azul esverdeada, bastão bifurcado com pedra clara; gesto aberto de cura | Sem totens ou símbolos de franquias; só entra no grupo na P2 |
| salvia | Sálvia, guardiã | Capuz ameixa, perfil com nariz marcado, broche de três pontos, uma mecha branca; retrato preocupado | Revela urgência, não a solução inteira na P1. Não é vilã |
| taludim | Ameaça do bosque | Quadrúpede baixo, seis placas de casca, galhos bifurcados; oliva e ocre | Ataque físico com recuo; sem sangue |
| lascario | Ameaça do bosque | Artrópode de abdome de quartzo, pernas laterais, brilho azul | Ataque telegrafado por dois quadros claros, nunca flash de tela inteira |
| vigia-oco | Guardião da P2 | Carapaça vertical suspensa em três aros desalinhados, vazio interno | É obstáculo, não a criatura final |
| ressonante | Ameaça principal | Corpo mineral horizontal enorme, três placas ocas que se abrem em sequência e fendas vermelhas descontínuas | Na P1 só pulsos e uma sombra sem rosto; revelação inteira reservada à P3 |

## Rig e atuação

Rig em peças, luz no alto à esquerda, três tons por material, linha interna escura e contorno global de 1 px. Cabeça desenhada manualmente em pixels. Sequências planejadas: idle (4), andar (4 por direção a 8 fps), atacar (6 a 12 fps), guarda (2), recuo (2), ajoelhar (2). Sem interpolação borrada. Cada sequência precisa de antecipação e recuperação, e a espada fica longe do rosto.

Retratos 32×32 em três quartos: neutro, determinado, preocupado e surpreso. Olhos, sobrancelhas e boca separados. Não usar apenas a mesma boca com cores diferentes.

## Estado de Nilo ao longo da P1

Inicial: nível 1, HP 40/40, vigor 30/30, XP 0/30, espada comum ATQ 6, escudo DEF 2. Primeiro encontro: taludim 12 HP, dois golpes de 6; Nilo sofre 4, fica em 36 HP, recebe 12 XP. Segundo encontro: lascário 18 HP, guarda reduz 6 para 2, três golpes de 6; fica em 34 HP, recebe 18 XP. Ao atingir 30 XP sobe ao nível 2, máximo 50 HP, recuperação para 50/50. Braçadeira rara adiciona DEF 2, não troca espada ou capa. Vigor regenera fora de combate para 30/30. Esses números são regras ficcionais, não estatísticas de outro jogo.
