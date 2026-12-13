# Momentos Históricos — E SE...?

Fonte de verdade editorial da série: pautas, IDs estáveis, vínculos com episódios e evidências de entrega/publicação. Regras técnicas e entregáveis pertencem a PRODUCAO.md. Esta lista e seu prompt são referências; a leitura do arquivo não inicia produção.

## Diretrizes permanentes da série

- Produzir em português brasileiro: narração, textos na tela, legendas, documentos técnicos e materiais de publicação. Preservar nomes próprios, citações e identificadores de código.
- Perfil `short-vertical`: 1080 × 1920, 9:16, de 90 a 180 segundos incluindo vinheta; preferir cerca de 95 segundos quando o tema permitir. FPS vem do STYLE.md.
- Estilo padrão da série: `hd-2d`, conforme a proposta editorial aprovada. O usuário pode solicitar outro estilo. Ler o STYLE.md inteiro; criar três estruturas antes de estudar o demo; definir quantidade e duração de planos pela direção.
- Apresentar acontecimentos reais com contexto, datas, locais e pessoas. O título começa com “E se”; o gancho não transforma o registro histórico em hipótese. Se a pauta incluir extrapolação (por exemplo, repetir um evento hoje), identificá-la e separar fatos de cenário hipotético.
- Pesquisar fontes primárias e instituições especializadas; registrar fontes, alcance de leitura, incertezas e direitos em FACTS.md e CREDITS. A coluna Fontes é ponto de partida, não pesquisa concluída.
- Combinar animação com fotografias, documentos, filmagens e áudios históricos autênticos quando disponíveis e licenciados. Verificar origem, autoria, licença e atribuição por arquivo. Identificar reconstruções; nunca apresentar imagem gerada por IA como arquivo histórico autêntico.
- Tratar vítimas e sobreviventes com respeito, sem imagens gráficas, diálogos inventados ou sensacionalismo. Diferenciar causa comprovada, interpretação e incerteza.
- Seguir etapas, materiais de publicação e revisões de PRODUCAO.md. Arquivo pronto com revisão final pendente não conclui a entrega. Nenhuma sincronização aprova mídia.

## Controle de produção

| Status | Significado |
|---|---|
| A CONFIRMAR | Acervo ainda não conciliado; não iniciar antes de verificar possível episódio existente. |
| PENDENTE | Pauta disponível, sem manifesto vinculado; conferir o acervo antes de criar. |
| EM PRODUÇÃO | Manifesto vinculado, sem evidência válida de entrega concluída. |
| PRODUZIDO | Master, validação e entrega comprovados por checkpoints, relatórios e hashes. |
| PUBLICADO | URL pública registrada com entrega comprovada ou recebimento legado explicitamente confirmado pelo usuário. |

Os IDs MH-001… são permanentes, independentemente de categoria, título ou ordem de produção. Não reutilizar IDs. Preservar as colunas e evitar barras verticais dentro das células.

```powershell
.\ese.ps1 momentos status                         # consulta sem escrever
.\ese.ps1 momentos check                          # confere estrutura e conclusões sem produzir
.\ese.ps1 momentos sync                           # sincroniza vínculos e evidências
.\ese.ps1 momentos sync --importar-historico       # importação deliberada de entregas antigas
.\ese.ps1 youtube videos list --all               # inventário oficial do canal; não altera o catálogo
.\ese.ps1 youtube videos sync-momentos --dry-run   # plano de URLs e correspondências, sem gravar
.\ese.ps1 youtube videos sync-momentos --apply     # registra somente publicação pública e entrega comprovadas
# Somente após um pedido de produção:
.\ese.ps1 new nome-do-episodio --momentos MH-027
```

`new --momentos` recusa duplicatas e entradas a conciliar, aplica o perfil e o estilo padrão, registra o recorte e uma cópia das diretrizes em DECISOES.md. O manifesto recebe `serie: {"id":"momentos-historicos","episodio":"MH-027"}`. Alterações posteriores de pauta aplicáveis ao filme precisam ser registradas nele.

Para vincular um episódio antigo, preencher apenas Manifesto nesta tabela e executar `momentos sync`; não modificar seus arquivos. Vínculos em manifestos novos também são reconhecidos. A importação histórica confere mídia, relatórios e hashes existentes, sem executar render, renovar aprovações ou afirmar inspeção audiovisual nova. `histórico:<sha256>` preserva essa evidência; `pipeline:<sha256>` exige checkpoints atuais somente no registro; depois vale pelos hashes da mídia e dos relatórios, mesmo que ferramentas ou guias mudem. Se os arquivos entregues mudarem, a evidência deixa de valer.

`run` e `approve` sincronizam automaticamente episódios vinculados à série por manifesto ou catálogo. Atualizar outra pauta não invalida renders: o catálogo mutável fica fora dos insumos visuais. A existência de MP4, thumbnail ou youtube.md não prova conclusão nem publicação. Fontes e URLs de publicação não são inventadas; `—` significa não registrado.

Conciliação com o YouTube: `youtube videos sync-momentos` usa a API oficial para apresentar IDs/URLs já registrados ou títulos exatamente iguais e únicos. Com `--apply`, somente linhas já produzidas, vinculadas e com evidências locais válidas recebem `PUBLICADO` e a URL confirmada de um vídeo público e processado do canal autenticado. Privados, não listados, agendados, títulos ambíguos ou provas pendentes ficam sem promoção de status. `--link MH-XXX=ID_OU_URL` resolve uma associação explícita sem sobrescrever conflitos; conferir primeiro o dry-run. Não altera manifestos, aprovações ou mídia e não publica vídeos. O README.md documenta a auditoria e as limitações do filtro estimado de Shorts.

Recebimento de legado: sob confirmação explícita do usuário, `youtube videos receive-legacy` registra um recibo em `historico/recebimentos-legados/<ID>.json`, com hash/tamanho do MP4 existente, autorização e URL pública conferida pela API. A evidência `recebido-legado:<sha256-do-recibo>` identifica um recebimento administrativo, sem criar aprovações, audição, reprodução contínua ou revisão técnica nova. `momentos check/sync` verificam o recibo e o MP4 sem reescrever os registros antigos da pipeline. Esse recebimento não é automático nem se aplica a novos vídeos por rotina.

## Decisões vigentes

- Revisão autorizada pelo usuário: corrigir ambiguidades dos guias e validadores, encurtar instruções, manter português e preservar episódios antigos. Requisitos novos entram no template; não migrar manifestos antigos.

- Refatoração autorizada pelo usuário em 2026-12-10: retirar a integração ativa da série anterior, adotar Momentos Históricos, retirar o protótipo do fluxo atual e manter Markdown técnico e vídeos em português. Episódios antigos preservados.
- Conciliação inicial: vínculos por título coincidente; Venera, Chernobyl e Goiânia também conferidos nos FACTS.md existentes. Os títulos originais dos filmes permanecem preservados. Itens ainda não conferidos seguem A CONFIRMAR ou PENDENTE, sem inferir publicação.

## Catálogo inicial aprovado

| ID | Título | Acontecimento | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|
| MH-001 | E se você testemunhasse o primeiro passo da humanidade na Lua? | Apollo 11 (1969) | episodios/primeiro-passo-na-lua/FACTS.md | PUBLICADO | episodios/primeiro-passo-na-lua/episode.json | episodios/primeiro-passo-na-lua/primeiro-passo-na-lua.mp4 | https://www.youtube.com/watch?v=wBK1YPq2z-8 | histórico:5687172a807dfa23557678df55adebbf619f6202f84784680a154d1441cfab4e |
| MH-002 | E se você fosse o primeiro humano a viajar ao espaço? | Yuri Gagarin (1961) | — | A CONFIRMAR | — | — | — | — |
| MH-003 | E se você ficasse preso no espaço a caminho da Lua? | Apollo 13 (1970) | — | PRODUZIDO | episodios/apollo-13-preso-no-espaco/episode.json | episodios/apollo-13-preso-no-espaco/apollo-13-preso-no-espaco.mp4 | — | pipeline:8f21c9e01c31bcea1af275dc0b0484fa415961e8e47f91ec899cab6ecb9445a4 |
| MH-004 | E se você testemunhasse o início da era espacial? | Sputnik 1 (1957) | — | A CONFIRMAR | — | — | — | — |
| MH-005 | E se uma missão espacial terminasse em desastre após 73 segundos? | Challenger (1986) | episodios/challenger-73-segundos/FACTS.md | PUBLICADO | episodios/challenger-73-segundos/episode.json | episodios/challenger-73-segundos/challenger-73-segundos.mp4 | https://www.youtube.com/watch?v=x7ifsWImS6E | histórico:c254bdab03a2d48a72aff6acef0b41b7effc25edb8ea9b3dc794fdd28f6c8bd4 |
| MH-006 | E se você testemunhasse o primeiro pouso em Vênus? | Programa Venera | episodios/venera-16-missoes-venus/FACTS.md | PUBLICADO | episodios/venera-16-missoes-venus/episode.json | episodios/venera-16-missoes-venus/venera-16-missoes-venus.mp4 | https://www.youtube.com/watch?v=b2iUnlKzrAU | histórico:cdac69868c78d848b6d2ae9aa389bdb6b4b2ae6e8300b35936a7de6a43432a58 |
| MH-007 | E se um telescópio espacial nascesse com um defeito? | Hubble e seu reparo | — | A CONFIRMAR | — | — | — | — |
| MH-008 | E se você estivesse a bordo do Titanic? | Titanic (1912) | episodios/a-bordo-do-titanic/FACTS.md | PUBLICADO | episodios/a-bordo-do-titanic/episode.json | episodios/a-bordo-do-titanic/a-bordo-do-titanic.mp4 | https://www.youtube.com/watch?v=mQ1B6CW0BGE | histórico:eac77970f6aa38f85e472d4b69e7ca49d4ae325246d88586e66a07476f8796c2 |
| MH-009 | E se você testemunhasse o fim da era dos dirigíveis? | Hindenburg (1937) | — | A CONFIRMAR | — | — | — | — |
| MH-010 | E se uma montanha explodisse diante dos seus olhos? | Monte Santa Helena (1980) | — | A CONFIRMAR | — | — | — | — |
| MH-011 | E se você estivesse em Pompeia no dia da erupção? | Vesúvio (79 d.C.) | — | A CONFIRMAR | — | — | — | — |
| MH-012 | E se o oceano recuasse repentinamente? | Tsunami do Índico (2004) | — | A CONFIRMAR | — | — | — | — |
| MH-013 | E se um tsunami atingisse uma usina nuclear? | Fukushima (2011) | — | A CONFIRMAR | — | — | — | — |
| MH-014 | E se você testemunhasse o início da era nuclear? | Hiroshima (1945) | episodios/hiroshima-inicio-era-nuclear/FACTS.md | PUBLICADO | episodios/hiroshima-inicio-era-nuclear/episode.json | episodios/hiroshima-inicio-era-nuclear/hiroshima-inicio-era-nuclear.mp4 | https://www.youtube.com/watch?v=4QRn0SfGyWc | recebido-legado:b51c58886bbdd5d4065934dd0bbd93c5a14352c232394fe0086e0e83accd964d |
| MH-015 | E se você testemunhasse o nascimento da aviação? | Irmãos Wright (1903) | — | A CONFIRMAR | — | — | — | — |
| MH-016 | E se você estivesse em Paris quando Santos Dumont fez história? | 14-Bis (1906) | episodios/santos-dumont-14-bis/FACTS.md | PUBLICADO | episodios/santos-dumont-14-bis/episode.json | episodios/santos-dumont-14-bis/santos-dumont-14-bis.mp4 | https://www.youtube.com/watch?v=nk_tMwhQXHI | histórico:6ddaa3885ed2b8bb75439e0eaa91a7a4c0893deaec13e85c3ecca7b219f9cf2e |
| MH-017 | E se a eletricidade pudesse ser transmitida sem fios? | Tesla e Wardenclyffe | episodios/tesla-energia-sem-fios/FACTS.md | PUBLICADO | episodios/tesla-energia-sem-fios/episode.json | episodios/tesla-energia-sem-fios/tesla-energia-sem-fios.mp4 | https://www.youtube.com/watch?v=jKMOlDVH34g | histórico:669fa9a5a41cdc654c233eb69e2485796459e70dde805fcf4f3391fda3b1566b |
| MH-018 | E se um computador ocupasse uma sala inteira? | ENIAC (1946) | — | A CONFIRMAR | — | — | — | — |
| MH-019 | E se você acessasse o primeiro site da história? | Nascimento da Web | — | A CONFIRMAR | — | — | — | — |
| MH-020 | E se uma explosão misteriosa devastasse uma floresta inteira? | Tunguska (1908) | — | A CONFIRMAR | — | — | — | — |
| MH-021 | E se recebêssemos um sinal inexplicável do espaço? | Sinal Wow! (1977) | — | A CONFIRMAR | — | — | — | — |
| MH-022 | E se a maior tempestade solar registrada acontecesse hoje? | Evento Carrington (1859) | — | A CONFIRMAR | — | — | — | — |
| MH-023 | E se um fungo mudasse para sempre a medicina? | Penicilina | — | PRODUZIDO | episodios/fungo-mudasse-medicina-penicilina/episode.json | episodios/fungo-mudasse-medicina-penicilina/fungo-mudasse-medicina-penicilina.mp4 | — | pipeline:d3ffe146271ea3b1bab184ff1d1bc4904930f14fff2591e684ab1a80fa8e2395 |
| MH-024 | E se a decisão de um homem ajudasse a evitar uma guerra nuclear? | Vasili Arkhipov (1962) | — | A CONFIRMAR | — | — | — | — |
| MH-025 | E se um reator nuclear explodisse durante um teste? | Chernobyl (1986) | episodios/reator-fora-de-controle-chernobyl/FACTS.md | PUBLICADO | episodios/reator-fora-de-controle-chernobyl/episode.json | episodios/reator-fora-de-controle-chernobyl/reator-fora-de-controle-chernobyl.mp4 | https://www.youtube.com/watch?v=ZiwJnehJ1tA | histórico:7b455e467cd60744b9716db8604d1638b717feab6d60d5b159c7dc039f40c814 |
| MH-026 | E se uma substância que brilhasse no escuro contaminasse uma cidade? | Césio-137 em Goiânia (1987) | episodios/brilho-azul-cesio-137/FACTS.md | PUBLICADO | episodios/brilho-azul-cesio-137/episode.json | episodios/brilho-azul-cesio-137/brilho-azul-cesio-137.mp4 | https://www.youtube.com/watch?v=mKEPWS9HPVo | histórico:5356a469a52c56547ebf23f672684fcecb5f7ddbd8a2cb6cbf3baf97c5ad50f9 |

## Novos episódios — espaço

| ID | Título | Acontecimento | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|
| MH-027 | E se você fosse o primeiro humano a caminhar no espaço? | Alexei Leonov (1965) | — | PENDENTE | — | — | — | — |
| MH-028 | E se uma nave se desintegrasse durante a volta à Terra? | Columbia (2003) | — | PRODUZIDO | episodios/nave-desintegrasse-columbia/episode.json | episodios/nave-desintegrasse-columbia/nave-desintegrasse-columbia.mp4 | — | pipeline:d01dae6a07bee4a0a05d3d3adf0fa0dd00c41592278d123a43dc84c80359cff8 |
| MH-029 | E se um robô pousasse em um cometa? | Rosetta e Philae (2014) | — | PENDENTE | — | — | — | — |
| MH-030 | E se uma sonda fotografasse Plutão de perto pela primeira vez? | New Horizons (2015) | — | PENDENTE | — | — | — | — |
| MH-031 | E se conseguíssemos fotografar um buraco negro? | Event Horizon Telescope (2019) | — | PENDENTE | — | — | — | — |
| MH-032 | E se uma nave conseguisse mudar a órbita de um asteroide? | DART (2022) | — | PENDENTE | — | — | — | — |
| MH-033 | E se uma estação espacial caísse na Terra? | Skylab (1979) | — | PENDENTE | — | — | — | — |
| MH-034 | E se você pilotasse o primeiro veículo na Lua? | Apollo 15 (1971) | — | PENDENTE | — | — | — | — |

## Novos episódios — desastres e sobrevivência

| ID | Título | Acontecimento | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|
| MH-035 | E se uma cidade inteira fosse sufocada por uma nuvem tóxica? | Bhopal (1984) | — | PENDENTE | — | — | — | — |
| MH-036 | E se um lago liberasse uma nuvem mortal de gás? | Lago Nyos (1986) | — | PENDENTE | — | — | — | — |
| MH-037 | E se uma cidade fosse inundada por uma onda de melaço? | Boston (1919) | — | PENDENTE | — | — | — | — |
| MH-038 | E se dois aviões colidissem em uma pista coberta de neblina? | Tenerife (1977) | — | PENDENTE | — | — | — | — |
| MH-039 | E se um avião precisasse pousar em um rio? | Voo US Airways 1549 (2009) | episodios/aviao-pousar-rio-hudson/FACTS.md | PUBLICADO | episodios/aviao-pousar-rio-hudson/episode.json | episodios/aviao-pousar-rio-hudson/aviao-pousar-rio-hudson.mp4 | https://www.youtube.com/watch?v=yqD-dmxXIBY | histórico:a77b042dfd27d73c40c6e49774e0b7f3b7354d0a12e96068fd3c30cb99d378e4 |
| MH-040 | E se sobreviventes ficassem isolados nos Andes? | Voo 571 (1972) | — | PUBLICADO | episodios/sobreviventes-dos-andes/episode.json | episodios/sobreviventes-dos-andes/sobreviventes-dos-andes.mp4 | https://www.youtube.com/watch?v=2EV8jydbSos | pipeline:07d3d35652cfc024039445899cfce1af94b16d988a0b40ce9c6ce351f36499f4 |
| MH-041 | E se uma barragem de rejeitos destruísse uma comunidade? | Brumadinho (2019) | episodios/barragem-rejeitos-brumadinho/FACTS.md | PUBLICADO | episodios/barragem-rejeitos-brumadinho/episode.json | episodios/barragem-rejeitos-brumadinho/barragem-rejeitos-brumadinho.mp4 | https://www.youtube.com/watch?v=faQ_JnWXQoA | histórico:5e9c255449c3b13c6343de0fc8f1da072300176741409151f857377ed3166daa |
| MH-042 | E se um incêndio destruísse um dos maiores acervos do Brasil? | Museu Nacional (2018) | — | PENDENTE | — | — | — | — |
| MH-043 | E se uma erupção alterasse o clima do planeta? | Tambora (1815) | — | PENDENTE | — | — | — | — |
| MH-044 | E se 33 mineiros ficassem presos debaixo da Terra? | Resgate de Atacama (2010) | episodios/mineiros-presos-san-jose/FACTS.md | PUBLICADO | episodios/mineiros-presos-san-jose/episode.json | episodios/mineiros-presos-san-jose/mineiros-presos-san-jose.mp4 | https://www.youtube.com/watch?v=YTVPN8E7M5I | recebido-legado:f00049a7ec290887d843a4bb3c5cfb32390e16cf0b33ff8958183965d114e0ca |
| MH-061 | E se o voo de volta para casa nunca chegasse? | Acidente aéreo dos Mamonas Assassinas (1996) | — | PUBLICADO | episodios/mamonas-ultimo-voo/episode.json | episodios/mamonas-ultimo-voo/mamonas-ultimo-voo.mp4 | https://www.youtube.com/watch?v=5tpZ__jel20 | pipeline:8183194061321dfd2ca94f4d86cfd262e55528952dcc406313a22188c63a63c3 |

## Novos episódios — ciência e tecnologia

| ID | Título | Acontecimento | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|
| MH-045 | E se você testemunhasse o nascimento do transistor? | Bell Labs (1947) | — | PENDENTE | — | — | — | — |
| MH-046 | E se uma máquina decifrasse mensagens secretas de guerra? | Bletchley Park e a Enigma | — | PENDENTE | — | — | — | — |
| MH-047 | E se você testemunhasse a primeira ligação por celular portátil? | Martin Cooper (1973) | — | PENDENTE | — | — | — | — |
| MH-048 | E se fosse possível ler o código da vida? | Projeto Genoma Humano | — | PENDENTE | — | — | — | — |
| MH-049 | E se um coração humano pudesse ser transplantado? | Primeiro transplante cardíaco humano (1967) | — | PENDENTE | — | — | — | — |
| MH-050 | E se uma vacina ajudasse a eliminar uma doença do planeta? | Erradicação da varíola (1980) | — | PRODUZIDO | episodios/vacina-erradicacao-variola/episode.json | episodios/vacina-erradicacao-variola/vacina-erradicacao-variola.mp4 | — | pipeline:8119e332905ed9ca2c0a58e69e64ffa496da92d45c753b5f34a22f79e974f81a |
| MH-051 | E se você testemunhasse a primeira reação nuclear em cadeia controlada? | Chicago Pile-1 (1942) | — | PENDENTE | — | — | — | — |
| MH-052 | E se um computador derrotasse um campeão mundial de xadrez? | Deep Blue e Kasparov (1997) | — | PENDENTE | — | — | — | — |

## Novos episódios — história e arqueologia

| ID | Título | Acontecimento | Fontes | Status | Manifesto | Vídeo | Publicação | Evidência |
|---|---|---|---|---|---|---|---|---|
| MH-053 | E se você encontrasse uma tumba intacta após milhares de anos? | Tutancâmon (1922) | — | PRODUZIDO | episodios/tumba-intacta-tutancamon/episode.json | episodios/tumba-intacta-tutancamon/tumba-intacta-tutancamon.mp4 | — | pipeline:081fb8e35bb861d5dfac10c3e7152ad036c95405f5f783aa650478bf919eb159 |
| MH-054 | E se uma pedra revelasse uma língua esquecida? | Pedra de Roseta | — | PENDENTE | — | — | — | — |
| MH-055 | E se um muro dividisse sua cidade durante décadas? | Muro de Berlim (1961–1989) | — | PENDENTE | — | — | — | — |
| MH-056 | E se um navio ficasse preso no gelo da Antártida? | Expedição Endurance (1914–1916) | — | PENDENTE | — | — | — | — |
| MH-057 | E se você testemunhasse a primeira chegada ao Polo Sul? | Expedição Amundsen (1911) | — | PENDENTE | — | — | — | — |
| MH-058 | E se você encontrasse um exército inteiro enterrado? | Exército de Terracota (1974) | — | PENDENTE | — | — | — | — |
| MH-059 | E se você presenciasse a inauguração de uma cidade construída do zero? | Brasília (1960) | — | PENDENTE | — | — | — | — |
| MH-060 | E se você testemunhasse a abertura de uma passagem entre dois oceanos? | Canal do Panamá (1914) | — | PENDENTE | — | — | — | — |


## Prompt reutilizável

Usar somente quando o usuário pedir produção:

```text
Produza um episódio de Momentos Históricos. ID: [MH-XXX ou escolha o primeiro PENDENTE após conferir o acervo].
Siga AGENTS.md, PRODUCAO.md e as diretrizes desta série. Vídeo e documentação em português brasileiro.
Retome um episódio já vinculado; não crie duplicata. Após a entrega validada, sincronize o catálogo.
```
