# Produção independente do canal E SE...?

Esta pasta é a camada do produtor. Leia PRODUCAO.md uma vez no início da tarefa.
O prompt habitual de episódio continua válido; não peça que o usuário o reformule.

- Biblioteca e guias: caminho `lemo_root` em config/ambiente.local.json. Lemo é dependência somente de leitura: nunca editar, instalar, mover ou remover arquivos lá.
- Novos episódios ficam em episodios/<slug>/. Episódios antigos no Lemo ficam preservados.
- As regras oficiais e STYLE.md continuam obrigatórios. Ler STYLE.md escolhido inteiro; tratamento com três estruturas ANTES do demo. Preservar originalidade, pesquisa científica, áudio, provas, comparações, validações e vinheta oficial.
- Consultar guias por etapa conforme PRODUCAO.md; não recarregar documentação já presente no contexto. Uma sessão nova lê novamente as regras necessárias. Um hash não substitui compreensão.
- Antes de trabalhar em episódio existente, rodar status; ler checkpoint, tratamento e pendências relevantes. Nunca considerar existência de arquivo prova de conclusão.
- Executar tarefas determinísticas com ese.ps1; logs completos ficam em disco. Mostrar apenas resumo e erro relevante. Diagnosticar antes de repetir.
- Declarar TODOS os arquivos e ferramentas consumidos por etapa em episode.json (fontes, imagens, shaders, fontes tipográficas, bibliotecas e helpers). Compartilhar infraestrutura; não copiar composições nem animações anteriores.
- Revisões kind=review são registros de inspeção real, não aprovação automática. Nunca registrar audição ou observação que não ocorreu. Storyboard solicitado pelo usuário exige parar e obter sua aprovação.
- Todo episódio novo entrega também `thumbnail.jpg` no formato do vídeo, no estilo do episódio, com o logo oficial E SE...? em área interna segura contra recortes (em vertical, à direita do assunto e acima do rodapé) e o texto "E SE" + título do vídeo; posição, recortes de prova e validação em PRODUCAO.md ("Thumbnail"). Não precisa de pedido a cada vídeo.
- Não trocar modelo automaticamente nem prometer economia percentual. Registrar métricas quando disponíveis; render local não equivale a tokens do agente.
