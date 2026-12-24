# Painel de envios

Tela local para acompanhar e enviar os vídeos dos dois canais. Na raiz do repositório:

```powershell
.\painel.ps1
```

Abre `http://127.0.0.1:8765/`. Opções: `--porta 9000`, `--sem-navegador`. `Ctrl+C` encerra.

## O que faz

| Tela | Conteúdo |
|---|---|
| Visão geral | Fila de revisão, envios pendentes, materiais faltando e próximas publicações |
| Fila de envio | Busca, filtros por situação, capa, prévia, textos, revisão do envio, retomada e vínculo manual |
| Calendário | Publicados e agendados por dia (horário de Fortaleza) |
| No YouTube | Todos os vídeos do canal, situação, legenda e capa |
| Em produção | Etapas registradas de cada episódio não entregue |
| Pautas | Catálogo, recomendações (`yt.ps1 recomendar`) e conciliação (`sync-momentos`) |
| Comentários | Sem resposta, rascunho e publicação |
| Desempenho | Relatórios de retenção; a busca de um vídeo novo fica na ficha dele |
| Conexões | Autorizar, verificar e reconectar YouTube e Analytics por canal |

## Como funciona

O painel reaproveita os comandos e clientes do motor. As regras de [envio](../README.md#youtube-api) continuam valendo, inclusive a exigência de `audio-review`, `validate` e `deliver` atuais.

- **Envio:** escolher modo, categoria e as três declarações (nada vem marcado), revisar o plano e digitar a frase mostrada (`PUBLICAR <slug>` ou `ENVIAR <slug>`). O plano é refeito na hora; se algo mudou, nada é enviado. A frase digitada é registrada como autorização: **só o usuário a digita, nunca um agente**.
- **Capa:** o envio espera o YouTube processar o vídeo antes de mandá-la (até 30 min). Se ficar pendente, use "Reenviar legenda e capa", que aceita os mesmos arquivos aprovados no envio.
- **Vídeo já enviado:** alterar data ou privacidade exige aprovações atuais; se o motor bloquear, use o YouTube Studio. Tornar privado pede `TORNAR PRIVADO <slug>`.
- **Conexões:** `Conectar` abre o consentimento oficial do Google no navegador. O painel verifica o canal antes de substituir a credencial no cofre local. YouTube e Analytics têm autorizações separadas. O horário mostrado é o da última verificação manual.
- **Envio interrompido:** use **Envios pendentes → Revisar retomada**. O painel recupera as opções originais, confere os arquivos e o canal e pede nova confirmação. Um agendamento vencido ou uma divergência no plano bloqueia a retomada.
- **Vínculo manual:** na ficha de um episódio com pauta no catálogo, informe o ID ou a URL do vídeo já enviado e simule. Para gravar apenas a pauta revisada, digite `VINCULAR <ID>`. O motor reconfere o canal, o vídeo e as evidências de entrega antes de gravar.
- **Respostas e catálogo:** publicar exige `RESPONDER`; gravar no catálogo exige `APLICAR`.
- **Atualizar do YouTube:** lê a lista de vídeos e guarda em `desempenho/painel/inventario.json` (ignorado pelo Git). Associa por ID ou título idêntico. Título apenas parecido gera o alerta "Pode já estar no YouTube", sem associar.
- **Sem registro de envio** não significa "não está no YouTube": vídeos enviados pelo Studio com outro título continuam na fila até serem ocultados ou vinculados.
- O estado de produção mostrado é o último registrado; "Conferir aprovações" valida os arquivos.

O servidor só aceita conexões desta máquina, exige um código de sessão nas ações e entrega somente capa, MP4 e SRT dos episódios.

## Testes

```powershell
.\.venv-youtube\Scripts\python.exe -B -m unittest tests.test_painel
```

Sem rede, mídia real ou envio.
