# Momentos Históricos — E SE...?

Fonte editorial: diretrizes, acervo, pautas, IDs, vínculos e provas. Entrada: [AGENTS.md](../../AGENTS.md); técnica/entregas: [PRODUCAO.md](../../PRODUCAO.md). Leitura não inicia produção. Tabela relativa a `canais/e_se/`; comandos na raiz do repositório.

## Diretrizes permanentes da série

- Idioma, perfis/FPS, direção e revisões: seguir PRODUCAO.md. Na série, usar `short-vertical` (duração de 90 a 180 s, a que a história pedir) e estilo `hd-2d`, salvo pedido do usuário.
- Fatos reais, com contexto, datas, locais e pessoas. Título começa com "E se". Extrapolação (ex.: repetir hoje um evento) é identificada e separada dos fatos.
- Fontes primárias e instituições especializadas; registrar em FACTS.md e CREDITS. A coluna Fontes é ponto de partida, não pesquisa concluída.
- Pesquisar obrigatoriamente fotos, filmagens, documentos e áudios originais, priorizando fontes primárias. Baixar/incorporar registros pertinentes, verificando origem/autoria/direitos por arquivo; registrar fontes/créditos em FACTS.md/CREDITS e usos em TREATMENT.md/episode.json. Áudio original disponível/relevante exige uso e tradução fiel quando necessária. Justificar no tratamento material indisponível/inutilizável ou categoria sem contribuição ao recorte. Identificar reconstruções; nunca substituir registro autêntico por imagem/voz sintética sem identificação.
- Vítimas e sobreviventes com respeito: sem imagens gráficas, diálogos inventados ou sensacionalismo. Separar causa comprovada, interpretação e incerteza.
- Sincronização não aprova mídia; critérios de entrega em PRODUCAO.md, “Aprovações e revisão final”.

## Controle de produção

| Status | Significado |
|---|---|
| A CONFIRMAR | Acervo não conciliado; verificar se já existe episódio antes de iniciar. |
| PENDENTE | Pauta sem manifesto; conferir o acervo antes de criar. |
| EM PRODUÇÃO | Manifesto vinculado, sem entrega comprovada. |
| PRODUZIDO | Master, validação e entrega comprovados por checkpoints, relatórios e hashes. |
| PUBLICADO | URL do vídeo enviado ao YouTube (público ou agendado) com entrega comprovada, ou recebimento legado confirmado pelo usuário. |

Regras:

- IDs MH-001… são permanentes: não reutilizar. Preservar colunas; não usar `|` nas células; `—` = não registrado.
- Sem manifesto, o status é PENDENTE ou A CONFIRMAR. Status de produção vêm da sincronização por evidência: não editar à mão.
- Não inventar fontes nem URLs. MP4, thumbnail e youtube.md não comprovam conclusão nem publicação.
- Novo episódio: `new --momentos` recusa duplicatas e entradas a conciliar, registra o recorte em DECISOES.md e grava `serie` no manifesto. Alteração de pauta que afete o filme deve ser registrada no manifesto.
- Episódio antigo: preencher só a coluna Manifesto e executar `momentos sync`; não modificar os arquivos dele. `momentos sync --importar-historico` confere mídia, relatórios e hashes, sem render nem nova aprovação. Arquivo alterado invalida a evidência.
- `youtube videos sync-momentos --apply` registra só PUBLICADO com URL e prova local; vídeo público ou agendado (privado com publicação futura) conta como enviado. Ambiguidades, privados sem agendamento, não listados e indisponíveis bloqueiam. `--link MH-XXX=ID_OU_URL` associa sem sobrescrever conflitos. Conferir `--dry-run` antes.
- Recebimento legado (`youtube videos receive-legacy`): só com confirmação explícita do usuário. Detalhes: README.md.

```powershell
.\ese.ps1 momentos status                          # consulta
.\ese.ps1 momentos check                           # confere estrutura e conclusões
.\ese.ps1 momentos sync                            # sincroniza vínculos e evidências
.\ese.ps1 youtube videos sync-momentos --dry-run   # plano, sem gravar
.\ese.ps1 youtube videos sync-momentos --apply     # grava só publicação e entrega comprovadas
.\ese.ps1 new nome-do-episodio --momentos MH-027   # somente sob pedido de produção
```

## Decisões vigentes

- 2026-12-10: série adotada; integração anterior retirada do fluxo ativo; protótipo fora do fluxo; episódios antigos preservados. Markdown técnico e vídeos em português.
- Conciliação inicial: vínculos por título coincidente; Venera, Chernobyl e Goiânia também conferidos em FACTS.md. Títulos originais preservados. Itens não conferidos seguem A CONFIRMAR ou PENDENTE, sem inferir publicação.
- 2026-12-14: controle de envios: vídeo enviado ao YouTube, mesmo agendado, conta como PUBLICADO (MH-023, 028, 050, 053, 058, URLs na coluna Publicação).
- 2026-12-14: lista única por ID, com episódios antigos e novos. Pautas novas sem manifesto passam a A CONFIRMAR. Itens com manifesto mantêm status e provas.

## Catálogo

| ID | Título | Acontecimento | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|
| MH-001 | E se você testemunhasse o primeiro passo da humanidade na Lua? | Apollo 11 (1969) | episodios/primeiro-passo-na-lua/FACTS.md | PUBLICADO | episodios/primeiro-passo-na-lua/episode.json | episodios/primeiro-passo-na-lua/primeiro-passo-na-lua.mp4 | https://www.youtube.com/watch?v=wBK1YPq2z-8 | histórico:5687172a807dfa23557678df55adebbf619f6202f84784680a154d1441cfab4e |
| MH-002 | E se você fosse o primeiro humano a viajar ao espaço? | Yuri Gagarin (1961) | — | PUBLICADO | episodios/primeiro-humano-espaco-gagarin/episode.json | episodios/primeiro-humano-espaco-gagarin/primeiro-humano-espaco-gagarin.mp4 | https://www.youtube.com/watch?v=zgSE-qWl67s | pipeline:dacecceddac42de5f401985a51f36d06c489139b2df3a22f830d403e414a16c6 |
| MH-003 | E se você ficasse preso no espaço a caminho da Lua? | Apollo 13 (1970) | — | PUBLICADO | episodios/apollo-13-preso-no-espaco/episode.json | episodios/apollo-13-preso-no-espaco/apollo-13-preso-no-espaco.mp4 | https://www.youtube.com/watch?v=lEYv9tdESlc | pipeline:8f21c9e01c31bcea1af275dc0b0484fa415961e8e47f91ec899cab6ecb9445a4 |
| MH-004 | E se você testemunhasse o início da era espacial? | Sputnik 1 (1957) | — | PUBLICADO | episodios/inicio-era-espacial-sputnik/episode.json | episodios/inicio-era-espacial-sputnik/inicio-era-espacial-sputnik.mp4 | https://www.youtube.com/watch?v=kA_sGnzheVo | pipeline:960d4f13da13df128c81d5bd88dc23c421ed5cbbe95d39d8bf076e26590d5c14 |
| MH-005 | E se uma missão espacial terminasse em desastre após 73 segundos? | Challenger (1986) | episodios/challenger-73-segundos/FACTS.md | PUBLICADO | episodios/challenger-73-segundos/episode.json | episodios/challenger-73-segundos/challenger-73-segundos.mp4 | https://www.youtube.com/watch?v=x7ifsWImS6E | histórico:c254bdab03a2d48a72aff6acef0b41b7effc25edb8ea9b3dc794fdd28f6c8bd4 |
| MH-006 | E se você testemunhasse o primeiro pouso em Vênus? | Programa Venera | episodios/venera-16-missoes-venus/FACTS.md | PUBLICADO | episodios/venera-16-missoes-venus/episode.json | episodios/venera-16-missoes-venus/venera-16-missoes-venus.mp4 | https://www.youtube.com/watch?v=b2iUnlKzrAU | histórico:cdac69868c78d848b6d2ae9aa389bdb6b4b2ae6e8300b35936a7de6a43432a58 |
| MH-007 | E se um telescópio espacial nascesse com um defeito? | Hubble e seu reparo | — | A CONFIRMAR | — | — | — | — |
| MH-008 | E se você estivesse a bordo do Titanic? | Titanic (1912) | episodios/a-bordo-do-titanic/FACTS.md | PUBLICADO | episodios/a-bordo-do-titanic/episode.json | episodios/a-bordo-do-titanic/a-bordo-do-titanic.mp4 | https://www.youtube.com/watch?v=mQ1B6CW0BGE | histórico:eac77970f6aa38f85e472d4b69e7ca49d4ae325246d88586e66a07476f8796c2 |
| MH-009 | E se você testemunhasse o fim da era dos dirigíveis? | Hindenburg (1937) | — | PUBLICADO | episodios/fim-era-dirigiveis-hindenburg/episode.json | episodios/fim-era-dirigiveis-hindenburg/fim-era-dirigiveis-hindenburg.mp4 | https://www.youtube.com/watch?v=yNar7AZZEt4 | pipeline:0107cdca8205081e9ba8dd8d86a2777f06b03a38e20e4598735738537ba4b695 |
| MH-010 | E se uma montanha explodisse diante dos seus olhos? | Monte Santa Helena (1980) | — | PUBLICADO | episodios/montanha-explodisse-santa-helena/episode.json | episodios/montanha-explodisse-santa-helena/montanha-explodisse-santa-helena.mp4 | https://www.youtube.com/watch?v=ZgAH1Ceacj4 | pipeline:5ee2f8c67863ca0dd1ec85aa5299356bc61ec60db41a279e5c2694cfbb4ea29a |
| MH-011 | E se você estivesse em Pompeia no dia da erupção? | Vesúvio (79 d.C.) | — | A CONFIRMAR | — | — | — | — |
| MH-012 | E se o oceano recuasse repentinamente? | Tsunami do Índico (2004) | — | PUBLICADO | episodios/oceano-recuasse-tsunami-indico/episode.json | episodios/oceano-recuasse-tsunami-indico/oceano-recuasse-tsunami-indico.mp4 | https://www.youtube.com/watch?v=fe3W5GzHlQo | pipeline:13b2356ff93f597abee890c2aa24f548c611e884efca525178e5896a6da13b38 |
| MH-013 | E se um tsunami atingisse uma usina nuclear? | Fukushima (2011) | — | PUBLICADO | episodios/tsunami-atingisse-usina-fukushima/episode.json | episodios/tsunami-atingisse-usina-fukushima/tsunami-atingisse-usina-fukushima.mp4 | https://www.youtube.com/watch?v=I87h1XYTk_o | pipeline:5ae18df15643f25f7e6efd0b87ec6e7f5deb2d12308960628ba36db509c88971 |
| MH-014 | E se você testemunhasse o início da era nuclear? | Hiroshima (1945) | episodios/hiroshima-inicio-era-nuclear/FACTS.md | PUBLICADO | episodios/hiroshima-inicio-era-nuclear/episode.json | episodios/hiroshima-inicio-era-nuclear/hiroshima-inicio-era-nuclear.mp4 | https://www.youtube.com/watch?v=4QRn0SfGyWc | recebido-legado:b51c58886bbdd5d4065934dd0bbd93c5a14352c232394fe0086e0e83accd964d |
| MH-015 | E se você testemunhasse o nascimento da aviação? | Irmãos Wright (1903) | — | A CONFIRMAR | — | — | — | — |
| MH-016 | E se você estivesse em Paris quando Santos Dumont fez história? | 14-Bis (1906) | episodios/santos-dumont-14-bis/FACTS.md | PUBLICADO | episodios/santos-dumont-14-bis/episode.json | episodios/santos-dumont-14-bis/santos-dumont-14-bis.mp4 | https://www.youtube.com/watch?v=nk_tMwhQXHI | histórico:6ddaa3885ed2b8bb75439e0eaa91a7a4c0893deaec13e85c3ecca7b219f9cf2e |
| MH-017 | E se a eletricidade pudesse ser transmitida sem fios? | Tesla e Wardenclyffe | episodios/tesla-energia-sem-fios/FACTS.md | PUBLICADO | episodios/tesla-energia-sem-fios/episode.json | episodios/tesla-energia-sem-fios/tesla-energia-sem-fios.mp4 | https://www.youtube.com/watch?v=jKMOlDVH34g | histórico:669fa9a5a41cdc654c233eb69e2485796459e70dde805fcf4f3391fda3b1566b |
| MH-018 | E se um computador ocupasse uma sala inteira? | ENIAC (1946) | — | A CONFIRMAR | — | — | — | — |
| MH-019 | E se você acessasse o primeiro site da história? | Nascimento da Web | — | PUBLICADO | episodios/primeiro-site-da-historia/episode.json | episodios/primeiro-site-da-historia/primeiro-site-da-historia.mp4 | https://www.youtube.com/watch?v=WA30Os4k9wA | pipeline:9df35d40a332dd45580e18f84c2bc1b7d00b7279db357af432222650e6ae74d1 |
| MH-020 | E se uma explosão misteriosa devastasse uma floresta inteira? | Tunguska (1908) | — | A CONFIRMAR | — | — | — | — |
| MH-021 | E se recebêssemos um sinal inexplicável do espaço? | Sinal Wow! (1977) | — | PUBLICADO | episodios/sinal-inexplicavel-wow/episode.json | episodios/sinal-inexplicavel-wow/sinal-inexplicavel-wow.mp4 | https://www.youtube.com/watch?v=RiY6jFfQJi4 | pipeline:76920318d27d43a390a36cbe3a50e5110b04a8224018b89a79542fdc21fb0e56 |
| MH-022 | E se a maior tempestade solar registrada acontecesse hoje? | Evento Carrington (1859) | — | A CONFIRMAR | — | — | — | — |
| MH-023 | E se um fungo mudasse para sempre a medicina? | Penicilina | — | PUBLICADO | episodios/fungo-mudasse-medicina-penicilina/episode.json | episodios/fungo-mudasse-medicina-penicilina/fungo-mudasse-medicina-penicilina.mp4 | https://www.youtube.com/watch?v=XZBqzQP6xJY | pipeline:d3ffe146271ea3b1bab184ff1d1bc4904930f14fff2591e684ab1a80fa8e2395 |
| MH-024 | E se a decisão de um homem ajudasse a evitar uma guerra nuclear? | Vasili Arkhipov (1962) | — | A CONFIRMAR | — | — | — | — |
| MH-025 | E se um reator nuclear explodisse durante um teste? | Chernobyl (1986) | episodios/reator-fora-de-controle-chernobyl/FACTS.md | PUBLICADO | episodios/reator-fora-de-controle-chernobyl/episode.json | episodios/reator-fora-de-controle-chernobyl/reator-fora-de-controle-chernobyl.mp4 | https://www.youtube.com/watch?v=ZiwJnehJ1tA | histórico:7b455e467cd60744b9716db8604d1638b717feab6d60d5b159c7dc039f40c814 |
| MH-026 | E se uma substância que brilhasse no escuro contaminasse uma cidade? | Césio-137 em Goiânia (1987) | episodios/brilho-azul-cesio-137/FACTS.md | PUBLICADO | episodios/brilho-azul-cesio-137/episode.json | episodios/brilho-azul-cesio-137/brilho-azul-cesio-137.mp4 | https://www.youtube.com/watch?v=mKEPWS9HPVo | histórico:5356a469a52c56547ebf23f672684fcecb5f7ddbd8a2cb6cbf3baf97c5ad50f9 |
| MH-027 | E se você fosse o primeiro humano a caminhar no espaço? | Alexei Leonov (1965) | — | A CONFIRMAR | — | — | — | — |
| MH-028 | E se uma nave se desintegrasse durante a volta à Terra? | Columbia (2003) | — | PUBLICADO | episodios/nave-desintegrasse-columbia/episode.json | episodios/nave-desintegrasse-columbia/nave-desintegrasse-columbia.mp4 | https://www.youtube.com/watch?v=qQGdD0GX_Xo | pipeline:d01dae6a07bee4a0a05d3d3adf0fa0dd00c41592278d123a43dc84c80359cff8 |
| MH-029 | E se um robô pousasse em um cometa? | Rosetta e Philae (2014) | — | A CONFIRMAR | — | — | — | — |
| MH-030 | E se uma sonda fotografasse Plutão de perto pela primeira vez? | New Horizons (2015) | — | A CONFIRMAR | — | — | — | — |
| MH-031 | E se conseguíssemos fotografar um buraco negro? | Event Horizon Telescope (2019) | EHT Collaboration 2019, ApJL 875 L1 (Paper I): https://iopscience.iop.org/article/10.3847/2041-8213/ab0ec7 ; ESO, comunicado eso1907: https://www.eso.org/public/news/eso1907/ ; ESO, imagem eso1907a: https://www.eso.org/public/images/eso1907a/ | PUBLICADO | episodios/fotografar-buraco-negro-eht/episode.json | episodios/fotografar-buraco-negro-eht/fotografar-buraco-negro-eht.mp4 | https://www.youtube.com/watch?v=J1xgWjH4YfQ | pipeline:85f0a93d9060f057be16664b128fc5553fcece8280ebfae7d57ee8e9ce824e84 |
| MH-032 | E se uma nave conseguisse mudar a órbita de um asteroide? | DART (2022) | — | A CONFIRMAR | — | — | — | — |
| MH-033 | E se uma estação espacial caísse na Terra? | Skylab (1979) | — | A CONFIRMAR | — | — | — | — |
| MH-034 | E se você pilotasse o primeiro veículo na Lua? | Apollo 15 (1971) | Resumo oficial da missão (NASA SP-4029): https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15a_Summary.htm ; NSSDC, Lunar Roving Vehicle: https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_lrv.html ; LROC, rovers soviéticos (Lunokhod 1): https://www.lroc.asu.edu/images/11 | PUBLICADO | episodios/pilotar-veiculo-lunar-apollo-15/episode.json | episodios/pilotar-veiculo-lunar-apollo-15/pilotar-veiculo-lunar-apollo-15.mp4 | https://www.youtube.com/watch?v=nS6C5y-jGbE | pipeline:b9b3bb06e3b3aef3ba423f7dfa63b0e611fe6939fcc4f2daac8d509d7927f71b |
| MH-035 | E se uma cidade inteira fosse sufocada por uma nuvem tóxica? | Bhopal (1984) | — | PUBLICADO | episodios/nuvem-toxica-bhopal/episode.json | episodios/nuvem-toxica-bhopal/nuvem-toxica-bhopal.mp4 | https://www.youtube.com/watch?v=4gY2NHfAJGc | pipeline:825bbd6c00647e7a061a9d4e1a75568bd1da8018ed80d397d33bb66fad157393 |
| MH-036 | E se um lago liberasse uma nuvem mortal de gás? | Lago Nyos (1986) | — | PUBLICADO | episodios/lago-nuvem-mortal-nyos/episode.json | episodios/lago-nuvem-mortal-nyos/lago-nuvem-mortal-nyos.mp4 | https://www.youtube.com/watch?v=LZMI6p1lfxs | pipeline:dbd2c3b63a42a31f1ec0cfed814b9d2abbf55b384f01b944a8be3b0581095992 |
| MH-037 | E se uma cidade fosse inundada por uma onda de melaço? | Boston (1919) | — | A CONFIRMAR | — | — | — | — |
| MH-038 | E se dois aviões colidissem em uma pista coberta de neblina? | Tenerife (1977) | — | A CONFIRMAR | — | — | — | — |
| MH-039 | E se um avião precisasse pousar em um rio? | Voo US Airways 1549 (2009) | episodios/aviao-pousar-rio-hudson/FACTS.md | PUBLICADO | episodios/aviao-pousar-rio-hudson/episode.json | episodios/aviao-pousar-rio-hudson/aviao-pousar-rio-hudson.mp4 | https://www.youtube.com/watch?v=yqD-dmxXIBY | histórico:a77b042dfd27d73c40c6e49774e0b7f3b7354d0a12e96068fd3c30cb99d378e4 |
| MH-040 | E se sobreviventes ficassem isolados nos Andes? | Voo 571 (1972) | — | PUBLICADO | episodios/sobreviventes-dos-andes/episode.json | episodios/sobreviventes-dos-andes/sobreviventes-dos-andes.mp4 | https://www.youtube.com/watch?v=2EV8jydbSos | pipeline:07d3d35652cfc024039445899cfce1af94b16d988a0b40ce9c6ce351f36499f4 |
| MH-041 | E se uma barragem de rejeitos destruísse uma comunidade? | Brumadinho (2019) | episodios/barragem-rejeitos-brumadinho/FACTS.md | PUBLICADO | episodios/barragem-rejeitos-brumadinho/episode.json | episodios/barragem-rejeitos-brumadinho/barragem-rejeitos-brumadinho.mp4 | https://www.youtube.com/watch?v=faQ_JnWXQoA | histórico:5e9c255449c3b13c6343de0fc8f1da072300176741409151f857377ed3166daa |
| MH-042 | E se um incêndio destruísse um dos maiores acervos do Brasil? | Museu Nacional (2018) | — | A CONFIRMAR | — | — | — | — |
| MH-043 | E se uma erupção alterasse o clima do planeta? | Tambora (1815) | — | A CONFIRMAR | — | — | — | — |
| MH-044 | E se 33 mineiros ficassem presos debaixo da Terra? | Resgate de Atacama (2010) | episodios/mineiros-presos-san-jose/FACTS.md | PUBLICADO | episodios/mineiros-presos-san-jose/episode.json | episodios/mineiros-presos-san-jose/mineiros-presos-san-jose.mp4 | https://www.youtube.com/watch?v=YTVPN8E7M5I | recebido-legado:f00049a7ec290887d843a4bb3c5cfb32390e16cf0b33ff8958183965d114e0ca |
| MH-045 | E se você testemunhasse o nascimento do transistor? | Bell Labs (1947) | — | A CONFIRMAR | — | — | — | — |
| MH-046 | E se uma máquina decifrasse mensagens secretas de guerra? | Bletchley Park e a Enigma | — | PUBLICADO | episodios/maquina-decifrar-enigma/episode.json | episodios/maquina-decifrar-enigma/maquina-decifrar-enigma.mp4 | https://www.youtube.com/watch?v=mt2wqGAok_Y | pipeline:f69e7b82639c00262eaaf31eb83542d62079df961c7ed7b5b54724a6d87fd126 |
| MH-047 | E se você testemunhasse a primeira ligação por celular portátil? | Martin Cooper (1973) | — | A CONFIRMAR | — | — | — | — |
| MH-048 | E se fosse possível ler o código da vida? | Projeto Genoma Humano | — | PUBLICADO | episodios/ler-codigo-vida-genoma/episode.json | episodios/ler-codigo-vida-genoma/ler-codigo-vida-genoma.mp4 | https://www.youtube.com/watch?v=JXxKdUciK-w | pipeline:53befc898cdcb944371ece5e7b8f4f550598a057e4d00c94f1121eb1128bc2e9 |
| MH-049 | E se um coração humano pudesse ser transplantado? | Primeiro transplante cardíaco humano (1967) | — | A CONFIRMAR | — | — | — | — |
| MH-050 | E se uma vacina ajudasse a eliminar uma doença do planeta? | Erradicação da varíola (1980) | — | PUBLICADO | episodios/vacina-erradicacao-variola/episode.json | episodios/vacina-erradicacao-variola/vacina-erradicacao-variola.mp4 | https://www.youtube.com/watch?v=m-GU3RvGBEI | pipeline:8119e332905ed9ca2c0a58e69e64ffa496da92d45c753b5f34a22f79e974f81a |
| MH-051 | E se você testemunhasse a primeira reação nuclear em cadeia controlada? | Chicago Pile-1 (1942) | — | PUBLICADO | episodios/primeira-reacao-nuclear-controlada/episode.json | episodios/primeira-reacao-nuclear-controlada/primeira-reacao-nuclear-controlada.mp4 | https://www.youtube.com/watch?v=bf6UBWqIiz8 | pipeline:69dcd30a4191df4c9503d338014efe33f07d4c3e8d23cb92963f80f6e24100a9 |
| MH-052 | E se um computador derrotasse um campeão mundial de xadrez? | Deep Blue e Kasparov (1997) | — | A CONFIRMAR | — | — | — | — |
| MH-053 | E se você encontrasse uma tumba intacta após milhares de anos? | Tutancâmon (1922) | — | PUBLICADO | episodios/tumba-intacta-tutancamon/episode.json | episodios/tumba-intacta-tutancamon/tumba-intacta-tutancamon.mp4 | https://www.youtube.com/watch?v=tPvDWeOG0cg | pipeline:081fb8e35bb861d5dfac10c3e7152ad036c95405f5f783aa650478bf919eb159 |
| MH-054 | E se uma pedra revelasse uma língua esquecida? | Pedra de Roseta | — | PUBLICADO | episodios/pedra-roseta-lingua-esquecida/episode.json | episodios/pedra-roseta-lingua-esquecida/pedra-roseta-lingua-esquecida.mp4 | https://www.youtube.com/watch?v=c-69j7DyqFU | pipeline:5375c14b400fd2b19eb12f6d615f2e891c8a9bc574b81f42f6fe311b6c76a2f9 |
| MH-055 | E se um muro dividisse sua cidade durante décadas? | Muro de Berlim (1961–1989) | — | A CONFIRMAR | — | — | — | — |
| MH-056 | E se um navio ficasse preso no gelo da Antártida? | Expedição Endurance (1914–1916) | — | A CONFIRMAR | — | — | — | — |
| MH-057 | E se você testemunhasse a primeira chegada ao Polo Sul? | Expedição Amundsen (1911) | — | A CONFIRMAR | — | — | — | — |
| MH-058 | E se você encontrasse um exército inteiro enterrado? | Exército de Terracota (1974) | — | PUBLICADO | episodios/exercito-enterrado-terracota/episode.json | episodios/exercito-enterrado-terracota/exercito-enterrado-terracota.mp4 | https://www.youtube.com/watch?v=b6z8XgENHLs | pipeline:c458274973e7c5e474b12336cdf7cc635bfad72028bc1713941b2b1c2f5a5c76 |
| MH-059 | E se você presenciasse a inauguração de uma cidade construída do zero? | Brasília (1960) | — | A CONFIRMAR | — | — | — | — |
| MH-060 | E se você testemunhasse a abertura de uma passagem entre dois oceanos? | Canal do Panamá (1914) | The Canal Record, v. 7 (19/08/1914, 07/01/1914 e 15/10/1913): https://archive.org/details/canalrecord7152isth ; Autoridade do Canal do Panamá: https://pancanal.com/en/end-of-the-construction/ ; National Archives (RG 185): https://www.archives.gov/publications/prologue/1997/summer/panama-canal | PRODUZIDO | episodios/abertura-canal-do-panama/episode.json | episodios/abertura-canal-do-panama/abertura-canal-do-panama.mp4 | — | pipeline:8ec9028fcb6895d120eba7109e315e163601af9eca3c2b8ffa8645dfa9f560b5 |
| MH-061 | E se o voo de volta para casa nunca chegasse? | Acidente aéreo dos Mamonas Assassinas (1996) | — | PUBLICADO | episodios/mamonas-ultimo-voo/episode.json | episodios/mamonas-ultimo-voo/mamonas-ultimo-voo.mp4 | https://www.youtube.com/watch?v=5tpZ__jel20 | pipeline:8183194061321dfd2ca94f4d86cfd262e55528952dcc406313a22188c63a63c3 |
| MH-062 | E se você revivesse a noite da Boate Kiss? | Incêndio da Boate Kiss (2013) | — | PUBLICADO | episodios/boate-kiss-o-que-falhou/episode.json | episodios/boate-kiss-o-que-falhou/boate-kiss-o-que-falhou.mp4 | https://www.youtube.com/watch?v=-0UEuQAj7I8 | pipeline:baca6c270c5acb82f42a83f2e88812a2ac6839b51f6b72937629a4f9451bfc26 |
| MH-063 | E se você estivesse em uma barcaça rumo à Normandia no Dia D? | Desembarque do Dia D (1944) | — | PUBLICADO | episodios/barcaca-normandia-dia-d/episode.json | episodios/barcaca-normandia-dia-d/barcaca-normandia-dia-d.mp4 | https://www.youtube.com/watch?v=YptkSqeqdEE | pipeline:237ceb7208836ffca8f8263a85fe2d8cf89bbf6e3bad6ef8e0547f09ea3b8855 |
| MH-064 | E se você estivesse no voo que desapareceu? | Voo MH370 (2014) | — | PUBLICADO | episodios/voo-desapareceu-mh370/episode.json | episodios/voo-desapareceu-mh370/voo-desapareceu-mh370.mp4 | https://www.youtube.com/watch?v=ufqEZENGzTU | pipeline:57a7c543dd4405a47e0ebbca1533f630f42f0eac5cc612196d70349424151f89 |
| MH-065 | E se você estivesse no teste da Apollo 1? | Apollo 1 (1967) | — | PRODUZIDO | episodios/teste-apollo-1/episode.json | episodios/teste-apollo-1/teste-apollo-1.mp4 | — | pipeline:3723c1e6ab54bcc0ca6633d94e70c2e03d5b082a7bff45dff2ef7fde3f52bcca |
| MH-066 | E se você estivesse em Ímola no fim de semana que mudou a Fórmula 1? | Acidente de Ayrton Senna (1994) | — | PUBLICADO | episodios/imola-1994-formula-1/episode.json | episodios/imola-1994-formula-1/imola-1994-formula-1.mp4 | https://www.youtube.com/watch?v=7ALnsv59UqY | pipeline:bde8b328b84b0ac5716a950371ca93d0761af8420b61156f3f012fbcc84c4bd1 |
| MH-067 | E se duas tripulações dividissem uma ilha sem saber? | Naufrágios do Grafton e do Invercauld (1864) | https://www.teara.govt.nz/en/castaways/print | PRODUZIDO | episodios/duas-tripulacoes-uma-ilha/episode.json | episodios/duas-tripulacoes-uma-ilha/duas-tripulacoes-uma-ilha.mp4 | — | pipeline:40aa7052678a042c5f3596854a92a0ab8623b94d68275d878f2f6eacf63fd2f7 |

## Prompt reutilizável

Exemplos de novo pedido e retomada: [PROMPT-VIDEO.md](PROMPT-VIDEO.md). Entrada do agente: [AGENTS.md](../../AGENTS.md). Após a entrega validada, sincronizar o catálogo conforme “Controle de produção”.
