# Recursos reutilizáveis — Missão 03

Fontes e hashes em sources/reuse.json. Sem regeneração de personagens/veículos: `src/shared/{px,font,ui,sprites,extra}.js` e `chip.py` copiados da Missão02; código original da série, somente leitura na origem. A moto Gaivota já existia: `src/assets.js:motoBare` usa seu desenho removendo somente o figurante incorporado, para compor o sprite existente de Beto como condutor. Nenhuma motocicleta nova criada.

Trem e racks: `src/assets.js:trainCar` adapta o desenho da locomotiva e vagões da Missão02 a coordenadas livres, mantendo forma/cor/rodas; `racks` preserva os três módulos com LEDs e cabos. O filme não executa a previsão/explosão da Missão02. `src/scenes/alley.js` e `orla.js` preservam recursos de cenário; somente o desenho industrial de alley é usado nesta missão.

Novos elementos em `src/world.js`: interior do Trem07 com janelas onde passam postes/paisagem, trilhos/dormentes, caixas, terminal, câmera de segurança com servo, sala do observador sem identidade e monitor com cena realmente animada. Helpers de escala inteira, composição de moto/Beto e trem reutilizam os sprites existentes. Interiores não são laboratórios fixos do Estúdio Maré Alta.

`src/main.js`: novas trajetórias de aproximação e embarque (moto → arco do salto → alça → porta → interior), interação com servidores, recuo e rastreamento por câmera. Usar recursos do mundo em próximas missões; não copiar tomadas/agenda/encenação. `tools/make_audio.py` contém partitura ferroviária nova e foley; instrumentos chip preservados. Legendas e palavras sincronizadas em timeline.json e SRT; cinco stems no diretório audio.

Revelações a preservar: Trem07, destruição prevista00:00, perfis de milhares de pessoas, HUMBERTO ARAGÃO, missões MALETA01/PONTE02/FAROL registradas, PREVISÃO003 com eliminação na MISSÃO04 e AMANHÃ00:04. Nome do observador, autoria do Oráculo e conexão com Marina continuam desconhecidos. A previsão de morte não é fato consumado.
