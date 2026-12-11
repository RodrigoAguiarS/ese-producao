# E SE...? — Estúdio de produção audiovisual

Um estúdio para transformar perguntas em vídeos de ciência, história e divulgação do conhecimento.

O **ese-producao** integra agentes de IA, a biblioteca de estilos **Lemo Opuscar** e ferramentas de produção audiovisual em um fluxo que vai da pesquisa à entrega do vídeo.

A proposta é dar a cada episódio uma direção própria, com roteiro, linguagem visual, narração, animação, música, legendas e materiais de publicação — mantendo fontes, decisões e verificações organizadas.

## Da pergunta ao filme

Tudo começa com uma pergunta:

> E se você testemunhasse o primeiro passo da humanidade na Lua?

A partir do tema, o projeto organiza:

- Pesquisa e registro das fontes.
- Desenvolvimento do roteiro.
- Escolha de estilo e tratamento de direção.
- Planejamento de cenas, planos e movimentos de câmera.
- Narração, trilha, efeitos e sincronização.
- Animação, renderização e legendas.
- Revisão visual, artística, técnica e sonora.
- Entrega do vídeo e dos materiais de publicação.

O processo combina execução por código com decisões editoriais e revisão humana.

## Integração com o Lemo Opuscar

O **Lemo Opuscar** fornece estilos, demonstrações e fundamentos de direção e implementação audiovisual.

O **ese-producao** acrescenta a camada de produção do canal: configuração, episódios, comandos, estados, cache, decisões, verificações e entregáveis.

Cada episódio segue o `STYLE.md` escolhido. O estilo orienta materiais, cores, tipografia, movimento, câmera e FPS de saída. Formato, duração e loudness seguem a configuração do canal.

A infraestrutura pode ser reutilizada; a composição e a direção de cada filme são desenvolvidas para seu tema. A biblioteca Lemo permanece preservada, sem alterações durante a produção dos episódios.

## Direção antes da execução

Antes de produzir, o agente desenvolve três estruturas narrativas e justifica a escolha.

Depois, estuda o demo do estilo e planeja os planos do filme: enquadramento, câmera, duração e transformação visual.

A quantidade de cenas e planos nasce da narrativa. Gestos, apoios e transições são conferidos nas provas e no vídeo final.

## Formatos

| Perfil | Resolução | Duração total |
|---|---|---|
| Vertical curto | 1080 × 1920 | 90–180 segundos |
| Documentário vertical | 1080 × 1920 | 4–5 minutos |
| Horizontal | 1920 × 1080 | 90–360 segundos |

O perfil curto prefere aproximadamente 95 segundos quando a narrativa permite. As durações incluem a vinheta.

Os parâmetros vigentes ficam em `config/canal.json`. O FPS é definido pelo estilo.

## Narração com ElevenLabs

O projeto possui integração com a API do ElevenLabs, com planejamento de consumo, autorização para novas gerações e reaproveitamento de falas em cache.

A chave é fornecida pelo ambiente local e não deve aparecer em episódios, prompts ou relatórios.

A geração da voz é seguida por verificações e sincronização com as durações reais. A aprovação sonora final depende de audição humana.

## Continuidade e rastreabilidade

Cada episódio reúne seus materiais, decisões e estado de produção.

O fluxo acompanha dependências e hashes para identificar resultados válidos, alterações e etapas que precisam ser refeitas. O cache permite reaproveitar trabalho quando seus insumos permanecem compatíveis.

Decisões são registradas em `DECISOES.md`; pendências e avaliações, em `PENDENCIAS.md`. Os comandos de contexto e status permitem retomar o episódio após interrupções ou compactação da conversa.

## Revisão com evidências

A entrega passa por três frentes:

- **Técnica:** verificações dos arquivos, parâmetros, áudio e demais requisitos.
- **Visual e artística:** composição, atuação, câmera, ritmo, legibilidade e transições em movimento.
- **Sonora:** medições e audição humana da mix.

Cada revisão registra o que foi inspecionado e o que permanece pendente. Gerar um arquivo não equivale a aprová-lo. Nos episódios novos, deliver só conclui quando a revisão final declara CONCLUÍDA; PENDENTE mantém o arquivo disponível para revisão.

A audição humana é necessária antes do master.

## Entregáveis

Cada episódio deve reunir:

- Vídeo final em MP4 e legendas.
- `poster.jpg` e `thumbnail.jpg`.
- `youtube.md`, com os campos do YouTube e TikTok. A etapa publicacao gera capa e textos; publicacao-check os confere.
- Áudios e materiais utilizados.
- Fontes científicas e históricas, créditos e licenças.
- Documentação de reconstrução e relatórios de revisão.

O objetivo é entregar um episódio que possa ser conferido, retomado e reconstruído.

## Estrutura

```text
ese-producao/
├── AGENTS.md           # Orientações para agentes
├── CLAUDE.md           # Entrada para Claude Code
├── PRODUCAO.md         # Fluxo e regras de produção
├── PROMPT-VIDEO.md     # Modelo de pedido de vídeo
├── MOMENTOS-HISTORICOS.md # Catálogo editorial e acompanhamento da série
├── ese.ps1             # Interface de comandos
├── config/             # Perfis, ambiente, catálogo e pipeline
├── episodios/          # Projetos e entregas dos episódios
├── tools/              # Ferramentas de produção e verificação
├── assets/             # Recursos do projeto
├── cache/              # Resultados reutilizáveis
├── logs/               # Registros de execução
├── backups/            # Cópias locais
└── tests/              # Testes da infraestrutura
```

## Como começar

O ambiente precisa ter acesso ao Lemo Opuscar e às dependências das etapas utilizadas, como Python, Node.js, FFmpeg e navegador de renderização. Os caminhos locais são configurados em `config/ambiente.local.json`.

Abra a pasta do projeto no agente e consulte:

1. `AGENTS.md`
2. `PRODUCAO.md`
3. `PROMPT-VIDEO.md`

Confira o ambiente:

```powershell
.\ese.ps1 doctor
```

Use o modelo de `PROMPT-VIDEO.md` para informar tema, estilo, formato e observações. Os guias são lidos no próprio projeto.

## Comandos úteis

```powershell
# Listar episódios
.\ese.ps1 list

# Consultar andamento
.\ese.ps1 status nome-do-episodio

# Recuperar decisões e pendências
.\ese.ps1 contexto nome-do-episodio

# Registrar uma decisão
.\ese.ps1 decidir nome-do-episodio "Decisão editorial" --tipo decisao

# Executar uma etapa e suas dependências
.\ese.ps1 run nome-do-episodio <etapa>

# Criar backup local
.\ese.ps1 backup nome-do-episodio

# Consultar o acompanhamento da série
.\ese.ps1 momentos status
```

Os comandos e contratos completos estão em `PRODUCAO.md`. A documentação técnica e os vídeos são em português brasileiro; os episódios antigos são preservados.

## Momentos Históricos

A série possui um catálogo editorial para organizar acontecimentos, pautas, vínculos com o acervo e andamento dos episódios.

O acompanhamento distingue episódios pendentes, em produção, produzidos e publicados. Uma publicação exige o registro explícito de sua URL; a existência de um MP4 não comprova publicação.

## Créditos

Este projeto utiliza o **Lemo Opuscar** como biblioteca de estilos e recursos de produção:

https://github.com/lemomo-ai/lemo-opuscar

Imagens, músicas, vozes e outros materiais seguem suas próprias condições de uso. Os créditos específicos são registrados em cada episódio.

---

**E SE...?**  
Perguntas que viram histórias. Ciência que ganha imagem, movimento e voz.
