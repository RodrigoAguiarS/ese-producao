# Painel de envios

Tela local para acompanhar e enviar os vídeos dos dois canais. Na raiz do repositório:

```powershell
.\painel.ps1
```

Abre `http://127.0.0.1:8765/`. Opções: `--porta 9000`, `--sem-navegador`. `Ctrl+C` encerra.

## O que faz

| Tela | Conteúdo |
|---|---|
| Visão geral | Vídeos que esperam a sua revisão, com capa, e os próximos 10 dias; um dia "Livre" abre a Fila de envio com a data já escolhida (08:00, pode mudar) |
| Fila de envio | Vídeos em abas (prontos, envios pendentes, faltando material, ocultos) e busca; cada um abre a janela com prévia, textos, revisão do envio, retomada e vínculo manual |
| Calendário | Publicados e agendados por dia (horário de Fortaleza) |
| No YouTube | Todos os vídeos do canal, situação, visualizações, legenda e capa; **Refazer** abre uma versão nova de um vídeo publicado |
| Novo vídeo | Formulário que abre uma sessão do Claude Code para produzir um episódio |
| Produção ao vivo | Etapas do vídeo, a peça mais nova em destaque e um cartão com a decisão da vez; material em abas; conversa e detalhes técnicos ficam recolhidos |
| Todas as produções | Etapas registradas de cada episódio não entregue |
| Pautas | Catálogo, recomendações (`yt.ps1 recomendar`), temas novos (do canal ou de um assunto) e conciliação (`sync-momentos`) |
| Comentários | YouTube e Instagram, em abas: sem resposta, sugestão com o Haiku, rascunho e publicação |
| Desempenho | Relatórios de retenção; a busca de um vídeo novo fica na ficha dele |
| Conexões | Enviar o arquivo do Google, autorizar, verificar e reconectar YouTube e Analytics por canal; colar e verificar a chave do Instagram do canal; entrar no Claude, testá-lo e ver os limites do plano; informar a chave da ElevenLabs e ver os créditos |

No menu, o número amarelo mostra o que espera você: decisões na Produção ao vivo e vídeos na Fila de envio.

## Como funciona

O painel reaproveita os comandos e clientes do motor. As regras de [envio](../README.md#youtube-api) continuam valendo, inclusive a exigência de `audio-review`, `validate` e `deliver` atuais.

- **Envio:** escolher modo, categoria e as três declarações (nada vem marcado, exceto a data vinda de um dia "Livre"), revisar o plano e digitar a frase mostrada (`PUBLICAR <slug>` ou `ENVIAR <slug>`). O plano é refeito na hora; se algo mudou, nada é enviado. A frase digitada é registrada como autorização: **só o usuário a digita, nunca um agente**.
- **Capa:** o envio espera o YouTube processar o vídeo antes de mandá-la (até 30 min). Se ficar pendente, use "Reenviar legenda e capa", que aceita os mesmos arquivos aprovados no envio.
- **Vídeo já enviado:** alterar data ou privacidade exige aprovações atuais; se o motor bloquear, use o YouTube Studio. Tornar privado pede `TORNAR PRIVADO <slug>`.
- **Conexões:** `Conectar` abre o consentimento oficial do Google no navegador. O painel verifica o canal antes de substituir a credencial no cofre local. O **arquivo do Google** (JSON do cliente “App para computador”) é enviado na linha do YouTube, serve ao YouTube e ao Analytics do canal e fica criptografado em `.youtube/client.dpapi`; uma cópia aberta existe só durante o login, numa pasta provisória dentro de `.youtube/`. Sem envio pela tela, vale o `client_secrets.json` da pasta do canal, que o `youtube auth` do terminal continua exigindo. YouTube e Analytics têm autorizações separadas. O horário mostrado é o da última verificação manual.
- **Envio interrompido:** use **Envios pendentes → Revisar retomada**. O painel recupera as opções originais, confere os arquivos e o canal e pede nova confirmação. Um agendamento vencido ou uma divergência no plano bloqueia a retomada.
- **Vínculo manual:** na ficha de um episódio com pauta no catálogo, informe o ID ou a URL do vídeo já enviado e simule. Para gravar apenas a pauta revisada, digite `VINCULAR <ID>`. O motor reconfere o canal, o vídeo e as evidências de entrega antes de gravar.
- **Respostas e catálogo:** publicar exige `RESPONDER`; gravar no catálogo exige `APLICAR`.
- **Atualizar do YouTube:** lê a lista de vídeos e guarda em `desempenho/painel/inventario.json` (ignorado pelo Git). Associa por ID ou título idêntico. Título apenas parecido gera o alerta "Pode já estar no YouTube", sem associar.
- **Sem registro de envio** não significa "não está no YouTube": vídeos enviados pelo Studio com outro título continuam na fila até serem ocultados ou vinculados.
- O estado de produção mostrado é o último registrado; "Conferir aprovações" valida os arquivos.
- **Produção ao vivo:** relê a cada 5 s os arquivos do episódio e o registro `.jsonl` da sessão que rodou o motor para ele. Os números e etapas são só leitura: não conferem os arquivos. O registro é um formato interno do Claude Code; se mudar, a parte da sessão pode sumir e a do motor continua. Os tokens incluem leituras de cache.
- **Novo vídeo:** abre `claude -p` neste computador, com o login da assinatura (recusa chave de API). Instale o Claude Code e use **Entrar** em Conexões antes. A sessão é acompanhada e respondida em Produção ao vivo.
- **Resumo nas esperas:** quando o turno termina esperando você e a conversa já passa de 120 mil tokens, o painel pede o `/compact` depois de 50 minutos, antes de o cache de 1 hora vencer; sem isso, a resposta seguinte regravaria a conversa inteira. A conversa mostra um aviso, e os arquivos do episódio não mudam. Não acontece com pergunta em botões ou permissão aberta (o Claude Code não aceita o pedido), com tarefa em segundo plano, com o painel fechado ou se o computador dormiu além do prazo.
- **Refazer:** em No YouTube, o botão de um vídeo público ou não listado abre o Novo vídeo com o tema tirado do título, o campo "O que mudar" e a narração do original, lida da legenda do YouTube (só leitura; gasta um pouco da cota da API). O texto vai para o Claude como referência, não como fonte, e o vídeo antigo continua no ar. Sem "O que mudar", ele propõe três contextos e espera a escolha. As visualizações são as da última leitura em **Atualizar do YouTube**; "Mais visualizados" ordena por elas.
- **Voz do vídeo novo:** no E SE...?, "Narrar com ElevenLabs" vem marcada, com o saldo de créditos. Desmarcada, o pedido manda narrar com o Edge TTS (grátis, `pt-BR-AntonioNeural`) e ajustar o episódio; é uma instrução ao Claude, e a ElevenLabs continua sem gastar antes da aprovação do lote. O canal de IA mantém a voz fixa.
- **Cartão de decisão:** a tela mostra um por vez. Perguntas do Claude viram botões (um clique responde quando há uma só; "Aprovar tudo" aparece quando todas começam por uma aprovação e lista o que cobre); "Outra resposta…" abre o campo de texto. Pedidos de permissão seguem o mesmo formato. Se o turno terminar sem pergunta, há "Continuar", que não aprova nada.
- **Aprovação humana:** quando o Claude da sessão do painel escreve um `ese.ps1 approve … --human`, o cartão mostra o botão que declara o que foi conferido (na audição, "Aprovar vídeo" só libera depois de marcar "Assisti do começo ao fim", "Ouvi no celular" e "Ouvi no fone"), com a nota editável e o comando recolhidos. Um clique registra e o Claude continua. O painel aceita apenas episódio e etapa de revisão humana, sem shell. A audição nunca entra em "Aprovar tudo". **Só o usuário clica, nunca um agente.**
- **Um vídeo por vez:** o cartão, os botões e a conversa são da sessão do painel e só aparecem no vídeo dela. Escolhendo outro na lista, aparecem a situação e o material dele, com um atalho de volta quando há produção em andamento ou parada.
- **Material na tela ao vivo:** mostra, dentro do cartão, o vídeo, a prévia, o storyboard, as imagens pesquisadas (`pesquisa/`, com legendas em `pesquisa/legendas.json`) e os originais baixados; abre o grupo que mudou por último. Mídia ou texto que o Claude cita pelo caminho completo também aparece. **Aprovar storyboard** e **Aprovar o download destas peças** enviam uma mensagem que cita só aquele material. O formulário tem a opção de pedir storyboard.
- **Claude em Conexões:** `Entrar` e `Trocar conta` abrem o login oficial (`claude auth login --claudeai`) no navegador; se o site mostrar um código, cole-o no campo. Quem guarda o login é o Claude Code, para o computador inteiro; o painel não o vê. Não abre com uma produção em andamento. `Verificar` olha a instalação e o login (sem e-mail e sem gastar o plano). A linha mostra também o uso do limite de 5 horas e do semanal, com a hora de reinício, lidos do comando `/usage` do Claude Code, que não chama o modelo; o texto desse comando é feito para leitura e pode mudar de formato em outra versão. `Testar Opus`, `Testar Sonnet` e `Testar Haiku` (o das sugestões de comentários) fazem uma pergunta curta ao modelo e usam um pouco do plano.
- **ElevenLabs em Conexões:** mostra os créditos usados, o limite, a porcentagem e a data de renovação do plano, consultando a assinatura ao abrir a tela e em **Atualizar**; a consulta não gasta créditos. A chave é colada na tela, conferida e guardada criptografada em `.conexoes/elevenlabs.dpapi` (só o usuário atual do Windows a abre), e nunca volta para a tela. Vale para os dois canais, nas sessões abertas pelo painel, que a recebem como `ELEVENLABS_API_KEY`. Produção fora do painel usa a variável do Windows; ela também vale no painel quando não há chave guardada. Chave restrita precisa de Text to Speech e, para o saldo, da leitura do usuário.
- **Instagram em Conexões:** o token gerado na Meta é colado na tela, conferido no perfil e guardado criptografado em `.instagram/token.dpapi` do canal; não volta para a tela nem passa por linha de comando. O painel só lê e responde comentários. Requisitos e limites em [Comentários do Instagram](../README.md#instagram).
- **Permissões:** "Automático" é o modo do aplicativo: o Claude roda comandos e altera arquivos sem perguntar, salvo o que o Claude Code barrar ou perguntar. "Perguntar antes de cada ação" mostra cada pedido na tela. O painel nunca usa o modo sem travas.
- **Temas novos:** quando nenhuma pauta do catálogo passa no filtro de `recomendar`, o painel pede cerca de 30 temas ao Claude (uma chamada sem ferramentas, que usa um pouco do plano) e mede cada um no YouTube com o mesmo método. "Buscar temas novos" faz o mesmo quando você quiser, com um assunto opcional. **O assunto informado manda:** o pedido ao Claude deixa de citar a série e os assuntos do canal (continua exigindo acontecimento real e título "E se"), e a pesquisa no YouTube não leva o sufixo do catálogo (` história`). A tela mostra os temas da última busca; os das anteriores ficam recolhidos em "Buscas anteriores", sem os que já estão no catálogo. **Só "Adicionar ao catálogo" grava** uma linha `A CONFIRMAR`, sem fontes; "Descartar" esconde a sugestão. Sinal em um canal só vem marcado como fraco. Vale para os catálogos com status `A CONFIRMAR` (E SE...? e IA). O canal com `config/temas.json` (IA) usa esse texto no pedido, sem série, nicho nem formato "E se" do E SE...?. Resultados e descartes ficam em `desempenho/temas-novos/` do canal.
- **Sugestão de respostas:** depois de buscar os comentários, "Sugerir respostas com o Haiku" preenche os campos vazios (até 30 por clique, numa chamada só, que usa um pouco do plano). Vão para o modelo o texto dos comentários (sem o nome do autor), o `config/voice.md`, os vídeos que o último "Atualizar do YouTube" viu como públicos e o `FACTS.md` dos vídeos comentados. Ele roda sem ferramentas, e link fora dessa lista é retirado (no Instagram, todo link; o `FACTS.md` é achado pelo título do episódio na primeira linha da legenda). Cada campo diz se é para revisar, conferir os fatos ou não responder. **Nada é salvo nem publicado:** seguem "Salvar rascunho" e `RESPONDER`.
- **Texto formatado:** as respostas do Claude aparecem com títulos, listas, tabelas e código. Pedidos de permissão ficam como texto puro, para o comando ser lido como será executado.
- **Uma produção por vez.** "Interromper" para o turno; "Encerrar sessão" fecha o processo e o que ele iniciou, como um render. Fechar o painel também encerra; uma resposta depois retoma a mesma conversa. O estado fica em `desempenho/painel/producao.json`.

O servidor só aceita conexões desta máquina, exige um código de sessão nas ações e entrega somente capa, MP4, SRT e os arquivos de revisão dos episódios (textos, áudio, vídeo e imagens).

## Testes

```powershell
.\.venv-youtube\Scripts\python.exe -B -m unittest tests.test_painel tests.test_instagram
```

Sem rede, mídia real ou envio.
