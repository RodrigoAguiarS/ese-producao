# Recursos reutilizáveis — v2 vigente

A arte v1 foi rejeitada pelo usuário. Não usar nas continuações. Mantida em parte-1/archive/rejeitado-v1 apenas como histórico. Fonte vigente: parte-1/tools/build_art_v2.py, parte-1/src/palette.json e parte-1/assets/v2/manifest.json.

| Recurso v2 | Uso |
|---|---|
| actors/nilo, ada, iara, bren, salvia | 32 células por personagem, 48×48 com margens para armas; corpos ~30px; quatro direções, idle, ataque, guarda, recuo, cast e ajoelhar |
| atlas.json | Nomes das poses, retângulos e ponto de apoio dos pés |
| portraits | Cinco personagens × quatro expressões, 32×32 |
| enemies | Taludim e lascário, oito variantes por criatura |
| fio | Companheiro original de seis patas, quatro frames |
| sky, hills | Céu e relevo em camadas |
| village-ground, village-objects | Canal, ponte, casas, mercado e objetos; roda/água animadas na página |
| forest-ground, forest-far, forest-mid, forest-front, clearing | Planos de floresta e área de combate |
| mountain, door-left, door-right | Rocha/fachada e folhas separadas da porta |
| src/film.js | Integração narrativa própria da P1; não copiar composição/timeline para P2/P3 |

Cada bitmap tem PNG indexado e .px: largura uint16 LE, altura uint16 LE, um byte de índice por pixel. Transparência=255. Índices 33/34 preservam capa/cabelo. Os hashes atuais estão no manifesto v2. Não reconverter RGB para índices, pois isso perde as duplicatas protegidas.

Infraestrutura genérica importada em leitura: FB/dither de px.js e fonte original variável de font.js. Diacríticos portugueses implementados no episódio. Não são assets de jogo comercial. Declarar os arquivos importados em cada manifesto. Vinheta continua sendo a oficial, sem copiar/redesenhar código, marca ou áudio.

Reutilizar rigs, identidades, paleta e convenções; criar encenação, câmera, animação temporal e partitura novas. Motivo original Ré–Lá–Dó–Mi e partitura efetiva em parte-1/audio/score-events.json; não copiar o arranjo inteiro. Chefes e galerias futuras ainda precisam de autoria própria.