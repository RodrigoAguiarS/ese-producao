# Catálogo editorial dos 99 estilos oficiais — Canal E SE...?

**Uso:** seleção de estilos por Claude Code e Codex no Lemo-Opuscar.

> **Distinção:** nomes e pastas dos estilos foram conferidos no índice oficial `styles/README.md`. As descrições de usos por assunto abaixo são **recomendações editoriais**, não garantias técnicas nem substitutos da leitura de `STYLE.md`.

**Atualização:** 2 de dezembro de 2026. Conferido com o índice do clone local: 99 estilos em 15 categorias; 33 estilos acrescentados em relação ao catálogo anterior de 66. Nomes oficiais e categorias foram atualizados; as pastas existentes foram mantidas.

**✦ Geração de imagens obrigatória:** `text-flash-cuts`, `comic-history` e `manga-panels` precisam de um gerador de imagens disponível antes de iniciar a produção. Não substituir a arte exigida por personagens desenhados em código.

## Regras de seleção (para agentes)

1. Ler este catálogo para pré-selecionar de 2 a 3 candidatos; comparar a adequação ao tema, às imagens necessárias e à novidade visual.
2. Se o usuário especificou `ESTILO`, respeitá-lo, verificando que a pasta existe. Se `ESTILO` estiver vazio, escolher livremente, justificando a opção em uma frase.
3. Após a escolha, ler **integralmente** `styles/<slug>/STYLE.md`. Escrever o `TREATMENT.md` antes de abrir `DEMO.md`; depois estudar a demonstração para compreender técnicas, sem copiar composições.
4. Aplicar ao menos três técnicas **específicas** do estilo e testá-las com quadros de prévia. Não basta trocar cores ou fontes.
5. Reutilizar infraestrutura técnica (build, áudio, renderização, validação), não copiar o desenho das cenas.
6. As regras do projeto `AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md` e `output/QUALITY-GUIDELINES-E-SE.md` têm prioridade.
7. Registrar estilo, pasta, motivos da escolha e estilos dos dois episódios anteriores no tratamento e validação.

## Atalhos por assunto

| Tema do episódio | Estilos para considerar | Evitar por padrão |
|---|---|---|
| Astronomia, Sol, Lua, planetas | `satellite-briefing`, `flat-space-explainer`, `paper-lantern`, `engraving`, `hd-2d` | Repetir HUD só por haver planetas |
| Catástrofes e mudanças na Terra | `lowpoly-island`, `flow-field`, `thermal-camera`, `countdown`, `white-model` | Mesma cena de Terra girando em HUD |
| Biologia, evolução, corpo humano | `microscope`, `colored-pencil`, `assembly-line-diagram`, `pip-simulation`, `engraving` | Interface tecnológica genérica |
| Tecnologia, IA, simulação | `ascii-crt`, `circuit-board`, `hardcore-info`, `precise-mechanism`, `scifi-toon` | Confundir tecnologia com HUD obrigatório |
| História, civilizações, passado | `newsreel`, `archive-lighttable`, `vintage-collage`, `comic-history` ✦, `woodcut` | Misturar épocas sem intenção |
| Mistérios e descobertas | `visual-investigation`, `halftone-dossier`, `backrooms`, `dark-documentary`, `security-xray` | Interface de dossiê em todos os episódios |
| Matemática, física, explicações | `oscilloscope-math`, `marker-paper`, `blueprint`, `bauhaus-shapes`, `sketchnote` | Gráficos sem relação com a narração |
| Oceanos, clima, ecologia | `flow-field`, `colored-pencil`, `watercolor`, `double-exposure`, `lowpoly-island` | Simular fluidos complexos sem teste |
| Sociedade, mudanças humanas | `stick-explainer`, `pip-simulation`, `transit-map`, `isometric-picture-book`, `dataviz` | Mesma moldura jornalística |
| Ficção científica e futuros | `cel-anime-80s`, `scifi-toon`, `hd-2d`, `dark-keynote`, `glass-product` | Copiar estética de franquias conhecidas |

## Catálogo completo (99/99)

### Edição e documentário (8)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Caption News | `caption-news` | Notícias, acontecimentos, sociedade | Manchetes e legendas como linguagem visual. |
| 1920s Newsreel | `newsreel` | História, descobertas, passado | Cinejornal de época para hipóteses históricas. |
| Live Countdown Split-screen | `countdown` | Catástrofes, tempo, suspense | Contagens e acontecimentos simultâneos. |
| City Symphony | `city-symphony` | Clima, civilização, cidades | Transformações e passagem acelerada do tempo. |
| Visual Investigation | `visual-investigation` | Mistérios, ciência, história | Investigação com evidências e revelações graduais. |
| Constructivist Montage | `kino-montage` | História, sociedade, catástrofes | Montagem gráfica de alto contraste e ritmo. |
| Sports Telestrator | `telestrator` | Física, movimento, ciência | Setas e anotações sobre trajetórias e movimentos. |
| Broadcast News Package | `news-package` | Sociedade, catástrofes, tecnologia | Cobertura jornalística fictícia de um evento hipotético. |

### Pintura e ilustração (5)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Crayon Picture Book | `crayon-book` | Natureza, fantasia, educação | Visual de livro infantil para explicações acessíveis. |
| Watercolor Brush | `watercolor` | Clima, oceanos, natureza | Pigmentos orgânicos e transformações fluidas. |
| Impasto Oil Painting | `impasto` | História, natureza, universo | Pintura expressiva com textura e matéria. |
| Urban Sketch · Pen & Wash | `urban-sketch` | Cidades, história, arquitetura | Paisagens urbanas em desenho e aquarela leve. |
| Colored-Pencil Science Illustration | `colored-pencil` | Biologia, ecologia, estruturas subterrâneas | Cortes científicos em lápis de cor revelam estruturas e processos ocultos. |

### Esboço e quadro (7)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| One-line Drawing | `one-line` | Matemática, lógica, ciência | Uma linha conduz conceitos e transformações. |
| Whiteboard Explainer | `whiteboard` | Física, educação, matemática | Explicação desenhada passo a passo. |
| Chalkboard | `chalkboard` | Física, astronomia, educação | Experimentos e esquemas com aparência de giz. |
| Sketchnote | `sketchnote` | Ciência, educação, sínteses de conceitos | Notas, setas e desenhos surgem em uma página que termina como um resumo visual. |
| Stick-figure Explainer | `stick-explainer` | Sociedade, redes, comportamento coletivo | Bonecos de traço encenam conexões e propagação de mudanças. |
| Tablet Sketch Explainer | `ipad-sketch` | Alimentação, processos artesanais, ciência cotidiana | Desenho a lápis e blocos de cor se acumulam em uma tela movimentada por gestos. |
| Marker on Paper | `marker-paper` | Matemática, física, distâncias e proporções | Um problema por folha, com dados em azul e incógnita e resposta em vermelho. |

### Artes tradicionais (7)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Chinese Ink Wash | `ink-wash` | Natureza, história, filosofia | Tinta e espaço negativo para narrativas contemplativas. |
| Shadow Puppetry | `shadow-puppet` | Mitologia, história, mistérios | Silhuetas articuladas e dramatização teatral. |
| Ukiyo-e | `ukiyoe` | História, natureza, oceanos | Gravuras tradicionais para cenários narrativos. |
| Red Paper-cut | `papercut-red` | História, folclore, cultura | Recortes decorativos e silhuetas simbólicas. |
| Paper-cut Lightbox | `paper-lantern` | `woodcut`, `watercolor` | Materializar a iluminação desaparecendo. |
| Stained Glass | `stained-glass` | Mitologia, história, universo | Composição luminosa com vitrais estilizados. |
| Gilded Illumination | `gilded-illumination` | Fábulas, mitologia, histórias de origem | Miniaturas de pigmento plano e folha de ouro que brilha com a passagem da luz. |

### Impressão e gravura (8)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Risograph Print | `risograph` | Sociedade, ciência, história | Impressão colorida e textura gráfica editorial. |
| Halftone Dossier | `halftone-dossier` | Mistérios, conspirações, história | Dossiê visual com retículas de impressão. |
| Woodcut Print | `woodcut` | História, natureza, catástrofes | Entalhes contrastados e narrativa dramática. |
| Copperplate Engraving | `engraving` | Biologia, história, astronomia | Pranchas científicas antigas com hachuras. |
| Silkscreen Travel Poster | `silkscreen-poster` | Geografia, exploração, história | Cartazes de viagem para destinos hipotéticos. |
| Scratchboard Long Take | `printed-long-take` | História, natureza, mistérios | Sequência visual contínua em linguagem impressa. |
| Pop Art | `pop-art` | Consumo, objetos cotidianos, produção em massa | Cartazes com retículas e repetição de impressões para comparar cópias e diferenças. |
| Vintage Engraving Collage | `vintage-collage` | História de objetos, sociedade, arquivos | Gravuras e impressos reais em domínio público viram recortes animados sobre papel. |

### Gráfico e tipografia (8)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Swiss Motion Graphics | `swiss-motion` | Tecnologia, sistemas, matemática | Grade tipográfica e movimentos editoriais. |
| 60s Spy Title Sequence | `spy-titles` | Mistérios, espionagem, tecnologia | Abertura de suspense com silhuetas e tipografia. |
| Art Deco | `art-deco` | História, futuro alternativo, cidades | Geometria monumental e elegância de época. |
| Pictogram Motion | `pictogram-motion` | Sociedade, comportamento, ciência | Símbolos simplificados e comunicação rápida. |
| Bauhaus Shapes | `bauhaus-shapes` | Economia, proporções, mecanismos | Formas geométricas representam quantidades por área e relações sobre uma grade. |
| Scale Zoom Explainer | `flat-space-explainer` | Astronomia, escalas, micro e macro | Viagem contínua entre ordens de grandeza com escala indicada e proporções coerentes. |
| Text Flash Cuts ✦ | `text-flash-cuts` | Suspense, drama, hipóteses inquietantes | Cartelas tipográficas de poucos quadros colidem com arquitetura simbólica e personagens gerados por imagem. |
| Silhouette Rhythm | `silhouette-rhythm` | Movimento, esportes, natureza | Silhuetas pretas mudam de pose na batida, com contraluz e reflexos na água. |

### Diagramas de linhas (8)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Blueprint | `blueprint` | Engenharia, astronomia, física | Desenho técnico de fenômenos e mecanismos. |
| Isometric Infographic | `iso-infographic` | Engenharia, catástrofes, geografia | Esquemas espaciais de processos e sistemas. |
| Exploded Teardown | `teardown` | Tecnologia, anatomia, engenharia | Desmontagem visual de objetos e mecanismos. |
| Line-Art Cutaway | `hardcore-info` | Tecnologia, engenharia, componentes internos | Objetos 3D viram desenhos técnicos em corte, com cotas e chamadas ligadas às peças. |
| Color-Coded Mechanism | `precise-mechanism` | Máquinas, física, transmissão de energia | Mecanismos funcionam com relações coerentes e uma cor por subsistema. |
| Instruction Manual Art | `instruction-manual` | Montagem, segurança, procedimentos | Manual isométrico com etapas, peças, setas e comparações de certo e errado. |
| Pen Plotter | `pen-plotter` | Geografia, relevo, medições e dados | Uma máquina com canetas traça mapas, hachuras e letras sobre papel, linha a linha. |
| Assembly-Line Diagram | `assembly-line-diagram` | Biologia, processos industriais, cadeias de suprimento | Um corte de fábrica transforma processos em estações ligadas por tubulações coloridas. |

### Cartoon e animação (6)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| 1930s Rubber Hose Cartoon | `rubber-hose` | Fantasia, humor, história | Animação elástica vintage e exagero expressivo. |
| 80s Cel Anime | `cel-anime-80s` | Ficção científica, futuro, catástrofes | Anime retrô para cenas dramáticas estilizadas. |
| Sci-Fi Sitcom Toon | `scifi-toon` | Simulação, alienígenas, inteligência artificial | Cartoon de ficção científica com personagens. |
| Mid-century Cartoon | `midcentury-toon` | Sociedade, ciência, educação | Cartoon moderno de inspiração histórica. |
| Comic History Cartoon ✦ | `comic-history` | História, geopolítica, disputas territoriais | Países como bonecos de papel disputam recortes de território sobre um mapa impresso. |
| Manga Panels ✦ | `manga-panels` | Ação, ficção científica, revelações dramáticas | Página de mangá com retículas, quadros que abrem na batida e imagens geradas para a arte. |

### Jogos (4)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| 16-bit Pixel RPG | `pixel-rpg` | Fantasia, história alternativa, mistérios | Narrativa pixelada em mundo de jogo. |
| 2.5D Pixel Art | `hd-2d` | Catástrofes, ficção científica, exploração | Cenários pixelados com luz e profundidade. |
| Microgame Frenzy | `microgame` | Tempo, física, humor | Microdesafios e mudanças visuais rápidas. |
| Rhythm Game Show | `game-show` | Curiosidades, ciência, comparações | Perguntas e respostas em ritmo de programa. |

### Filme e fita (5)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| CRT ASCII Terminal | `ascii-crt` | `desktop-flythrough`, `scifi-toon` | Tornar a ruptura do mundo uma transformação gráfica compreensível. |
| 1920s Silent Film | `silent-film` | História, humor, sociedade | Cinema mudo com atuação e cartões de época. |
| Liminal Found Footage | `backrooms` | Mistérios, simulação, terror | Filmagem encontrada de espaços desconcertantes. |
| Scratch Film | `scratch-film` | Escuridão, aventuras, formação de sistemas | Luz aparece como riscos em emulsão preta, com cor de tinta transparente e traço redesenhado. |
| Double Exposure | `double-exposure` | Natureza, habitats, relação entre animal e paisagem | Silhuetas de animais abrigam fotografias de paisagens em dupla exposição monocromática. |

### Telas e interfaces (6)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Dark Tech Keynote | `dark-keynote` | Tecnologia, inteligência artificial | Apresentação tecnológica com foco em conceitos. |
| Mascot Screencast | `living-screencast` | Computação, simulação, tecnologia | Interações com aplicativos e interfaces em movimento. |
| Sci-fi Hologram HUD | `hologram-hud` | Astronomia, tecnologia, física | Wireframes, leituras instrumentais e HUD futurista. |
| Tabletop App Flythrough | `desktop-flythrough` | Computação, simulação, mistérios | Travessia cinematográfica de ambientes digitais. |
| Spreadsheet Film | `spreadsheet` | Dados, finanças, custos e análise | Células e formatação condicional constroem imagens calculadas dentro de uma planilha. |
| 1-bit Dither | `one-bit-dither` | História das mídias, sinais, espaço e cenas noturnas | Mundo 3D em apenas duas tintas, com pontos fixos às superfícies para representar tons. |

### Luz e linhas (5)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Circuit Board | `circuit-board` | Computação, eletrônica, inteligência artificial | Circuitos e fluxos de sinais eletrônicos. |
| Firefly Pointillism | `firefly-pointillism` | Natureza noturna, transformação, coletividade | Um conjunto conservado de pontos luminosos se dispersa e se reúne em novas formas. |
| Flow-field Wind Lines | `flow-field` | Ventos, tempestades, correntes e enchentes | Linhas de corrente calculadas de dados ou modelo físico tornam fluxos e limiares visíveis. |
| Oscilloscope Math | `oscilloscope-math` | Matemática, ondas, física e eletrônica | Curvas de fósforo e leituras de instrumento vêm dos mesmos cálculos. |
| Neon Tubes | `neon-tubes` | Cidades à noite, festivais, narrativas musicais | Tubos de néon construídos como letreiros animam poses e iluminam chuva e reflexos. |

### 3D e miniaturas (8)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Brick Toy | `brick-toy` | Astronomia, engenharia, educação | Modelos e construções com peças de brinquedo. |
| Paper Pop-up Book | `paper-popup` | Natureza, história, astronomia | Cenários desdobráveis como livros tridimensionais. |
| Tilt-Shift Miniature | `tilt-shift` | Cidades, catástrofes, sociedade | Cenas em miniatura com profundidade de campo. |
| Low-poly Isometric Island | `lowpoly-island` | `countdown`, `woodcut` | Mostrar transformações geográficas, sem depender de partículas hiper-realistas. |
| Glass Product Render | `glass-product` | Tecnologia, física, materiais | Objetos translúcidos e demonstração de propriedades. |
| Memphis Diorama | `memphis-diorama` | Sociedade, natureza, educação | Dioramas estilizados, coloridos e geométricos. |
| Isometric People Scene | `isometric-picture-book` | Sociedade, cidades, educação | Cenários isométricos ilustrados. |
| Crayon World 3D | `crayon-world` | Jornadas, natureza, histórias e homenagens | Câmera percorre um mundo 3D redesenhado em giz de cera, com profundidade e paralaxe. |

### Instrumentos e evidências (8)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Satellite Briefing | `satellite-briefing` | `blueprint`, `hd-2d` | Evidenciar direção de rotação e consequências geográficas. |
| Engineering Briefing Board | `briefing-board` | Engenharia, física, tecnologia | Esquemas de sistemas e explicações técnicas. |
| LiDAR Survey | `lidar-survey` | Arqueologia, mistérios, geografia | Revelações por varredura e nuvens de pontos. |
| Under the Microscope | `microscope` | `dataviz`, `watercolor` | Aproximar a narrativa de mecanismos biológicos e ambientais. |
| Archive Light Table | `archive-lighttable` | História, mistérios, descobertas | Documentos e arquivos examinados visualmente. |
| Security X-ray | `security-xray` | Inspeção, materiais, interior de produtos | Radiografia de transmissão revela espessuras e materiais por cores de um console de inspeção. |
| Radar Sweep Documentary | `dark-documentary` | História da ciência, arqueologia, astronomia | Varreduras revelam geometria no escuro e deixam ecos e leituras instrumentais. |
| Thermal Camera | `thermal-camera` | Calor, eficiência energética, fauna noturna | Imagem térmica de sensor com escala, medições e comparação com a imagem visível. |

### Dados e mapas (6)

| Estilo oficial | Pasta (`styles/`) | Temas sugeridos | Uso editorial proposto |
|---|---|---|---|
| Data Storytelling | `dataviz` | Dados, clima, população | Gráficos e relações numéricas animadas. |
| Projection-Mapped Model | `white-model` | Cidades, arquitetura, catástrofes | Maquetes neutras com projeções de mudanças. |
| Data Physicalization | `data-physical` | Matemática, ciência, dados | Números e relações transformados em objetos. |
| Transit Map | `transit-map` | Sociedade, redes, história | Mapas de conexões, trajetórias e bifurcações. |
| 3D Map Explainer | `map-explainer` | Geografia, geopolítica, energia e comércio | Relevo e imagens reais sustentam voos de câmera e camadas de rotas e dados geográficos. |
| Blob Simulation | `pip-simulation` | Evolução, epidemias, filas e teoria dos jogos | Personagens executam uma simulação determinística e formam os gráficos do resultado. |

## Novos estilos nesta atualização (33)

Novos em relação à versão anterior deste catálogo; renomeações de pastas já catalogadas não entram nesta contagem. Os temas sugeridos de cada um aparecem nas tabelas acima.

- Colored-Pencil Science Illustration — `colored-pencil`.
- Sketchnote — `sketchnote`.
- Stick-figure Explainer — `stick-explainer`.
- Tablet Sketch Explainer — `ipad-sketch`.
- Marker on Paper — `marker-paper`.
- Gilded Illumination — `gilded-illumination`.
- Pop Art — `pop-art`.
- Vintage Engraving Collage — `vintage-collage`.
- Bauhaus Shapes — `bauhaus-shapes`.
- Scale Zoom Explainer — `flat-space-explainer`.
- Text Flash Cuts ✦ — `text-flash-cuts`.
- Silhouette Rhythm — `silhouette-rhythm`.
- Line-Art Cutaway — `hardcore-info`.
- Color-Coded Mechanism — `precise-mechanism`.
- Instruction Manual Art — `instruction-manual`.
- Pen Plotter — `pen-plotter`.
- Assembly-Line Diagram — `assembly-line-diagram`.
- Comic History Cartoon ✦ — `comic-history`.
- Manga Panels ✦ — `manga-panels`.
- Scratch Film — `scratch-film`.
- Double Exposure — `double-exposure`.
- Spreadsheet Film — `spreadsheet`.
- 1-bit Dither — `one-bit-dither`.
- Firefly Pointillism — `firefly-pointillism`.
- Flow-field Wind Lines — `flow-field`.
- Oscilloscope Math — `oscilloscope-math`.
- Neon Tubes — `neon-tubes`.
- Crayon World 3D — `crayon-world`.
- Security X-ray — `security-xray`.
- Radar Sweep Documentary — `dark-documentary`.
- Thermal Camera — `thermal-camera`.
- 3D Map Explainer — `map-explainer`.
- Blob Simulation — `pip-simulation`.

## Recomendações para episódios concretos

| Episódio | Primeira escolha | Alternativas | Justificativa editorial |
|---|---|---|---|
| E se a Lua desaparecesse? | `paper-lantern` | `engraving`, `satellite-briefing` | Transformar a ausência de luz em linguagem narrativa. |
| E se todos os vulcões entrassem em erupção? | `lowpoly-island` | `countdown`, `woodcut` | Mostrar transformações geográficas, sem depender de partículas hiper-realistas. |
| E se vivêssemos em uma simulação? | `ascii-crt` | `desktop-flythrough`, `scifi-toon` | Tornar a ruptura do mundo uma transformação gráfica compreensível. |
| E se a Terra parasse de girar? | `satellite-briefing` | `blueprint`, `hd-2d` | Evidenciar direção de rotação e consequências geográficas. |
| E se o oxigênio da Terra dobrasse? | `microscope` | `dataviz`, `watercolor` | Aproximar a narrativa de mecanismos biológicos e ambientais. |
| E se o Sol se apagasse? | `paper-lantern` | `woodcut`, `watercolor` | Materializar a iluminação desaparecendo. |

## Histórico de estilos conhecidos — revisar antes de cada produção

- `terra-parar-girar-cinco-segundos`: `hologram-hud` (confirmado na auditoria do usuário).
- `mensagem-escondida-dna-humano`: `hologram-hud` (conforme auditoria do usuário).
- `oxigenio-terra-dobrado`: `hologram-hud` (conforme auditoria do usuário).
- `sol-apagasse-agora`: `swiss-motion` (confirmado na auditoria do usuário).
- Prévia alternativa do Sol: `paper-lantern`.
- Outras produções: consultar seus `TREATMENT.md`, sem presumir estilo.

## Prompt mínimo de seleção

```text
Vamos criar um novo vídeo do canal E SE...?
TEMA: E se ...?
ROTEIRO: [texto ou "crie conforme as regras do canal"]
ESTILO: automático
CENAS: definir conforme a estrutura narrativa e o ritmo do STYLE.md.
Consulte o CATALOGO-ESTILOS-E-SE.md e o PROMPT-MESTRE-E-SE.md.
Escolha entre 2–3 estilos, evite repetição dos dois episódios anteriores,
justifique o escolhido e siga o STYLE.md, os guias oficiais e a validação.
Não reutilize composições de episódios anteriores.
```

## Fontes de referência

- Galeria com demonstrações: https://lemomo-ai.github.io/lemo-opuscar/
- Índice local utilizado nesta atualização: `styles/README.md` e metadados `styles/<slug>/style.json`.
- Índice oficial: https://github.com/lemomo-ai/lemo-opuscar/blob/main/styles/README.md
- Repositório: https://github.com/lemomo-ai/lemo-opuscar
- Para detalhes técnicos de um estilo: `styles/<slug>/STYLE.md` no clone local.
