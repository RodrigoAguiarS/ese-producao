# Prompt reutilizável para produzir vídeos

Abra `G:\ese-producao` no agente e copie o bloco abaixo. Troque o tema; os demais campos são opcionais. Não é preciso colar os guias: eles são lidos no projeto.

```text
Produza um novo vídeo completo do canal E SE...?

TEMA: [E se ...?]
ESTILO: automático
FORMATO: vertical curto (padrão)
ROTEIRO: crie a partir do tema
OBSERVAÇÕES: nenhuma

Siga AGENTS.md e PRODUCAO.md. Se retomar após compactação, rode `.\ese.ps1 contexto <slug>` primeiro; registre com `decidir` cada decisão minha.

Direção primeiro: leia o STYLE.md escolhido inteiro, escreva o tratamento com três estruturas antes de abrir o demo, depois estude o demo no tempo (ritmo, câmera, atuação, som) e planeje os PLANOS do filme (o número de cenas e planos nasce da direção, não de uma cota). Cite no TREATMENT.md o FPS de saída do estilo. Adapte escala de personagem, enquadramento e câmera ao formato e à duração.

Consumo: use as ferramentas do projeto (status, folha, approve, audio-check) em vez de scripts improvisados, inspecione por folhas reduzidas e não reabra imagens sem mudança.

Aprovações: técnica, visual/artística em uma só revisão, e sonora. Avalie as transições em movimento a partir do vídeo final; quadros isolados não comprovam continuidade. Em cada revisão liste o que você realmente abriu e o que não abriu. Você não consegue ouvir: deixe a audição pendente e me peça; não declare ouvido o que não foi. Corrija falhas diagnosticadas sem pedir confirmação de rotina; pergunte só se faltar decisão indispensável. Se eu pedir storyboard, aguarde minha aprovação.

Entregue MP4, legendas, poster.jpg, thumbnail.jpg (estilo e formato do vídeo, logo oficial, "E SE" + título), youtube.md, áudio, fontes, créditos e relatórios. Preserve o Lemo e os episódios anteriores. Termine com caminhos, verificações, o que foi inspecionado e o que está pendente (audição).
```

## Como personalizar

- **Estilo:** troque `automático` pelo nome ou slug. Em automático o agente mostra 3 estilos que encaixam no tema para você escolher.
- **Formato:** `vertical curto` (1080×1920, 90–180 s, incluindo a vinheta), `documentário vertical` (1080×1920, 4–5 min) ou `horizontal` (1920×1080). Outra duração ou proporção: peça nas observações e o agente registra a exceção com a decisão em arquivo.
- **Roteiro:** cole seu texto para preservar sua intenção, com ajustes de rigor, clareza e duração.
- **Observações:** só diferenças deste vídeo: voz, materiais próprios, elementos obrigatórios, restrições, storyboard para aprovação.
- **Narração ElevenLabs:** informe “usar ElevenLabs com a voz [nome/ID]”. O agente consulta o consumo previsto e pede autorização antes de gerar; falas em cache são reutilizadas. A chave fica no ambiente local, nunca no prompt. Sem escolha explícita, continua a voz padrão de config/canal.json.
- **Série:** informe a série, o capítulo e a referência de continuidade existente.

Sem alterações valem os perfis de config/canal.json: português brasileiro, vertical 1080×1920, 90–180 s no total (preferência de 90 s), pergunta final e vinheta oficial nos últimos três segundos. O FPS vem do estilo.

## Retomar um episódio existente

```text
Retome o episódio [slug] seguindo AGENTS.md e PRODUCAO.md. Antes de alterar arquivos, rode `.\ese.ps1 contexto [slug]` e `status`, e leia TREATMENT.md e DECISOES.md. Continue do primeiro ponto inválido ou pendente, aproveitando só resultados válidos. Mantenha pendente o que depende de audição minha. Preserve decisões aprovadas e versões entregues; pergunte só por decisões indispensáveis.
ALTERAÇÃO SOLICITADA: [nenhuma / descreva]
```

## Ouvir e aprovar o som (sua parte)

O agente mede e inspeciona, mas não ouve. Depois de ouvir a mix em celular e fone:

```powershell
.\ese.ps1 approve <slug> audio-review --human --note "Ouvi no celular e no fone: ..."
```

Sem isso o fluxo para antes do master.
