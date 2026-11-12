# Registro da implementação — 8 de novembro de 2026

Camada independente em G:\ese-producao. Biblioteca em G:\lemo-opuscar\lemo-opuscar mantida sem alterações. Nenhuma instalação, renderização, geração real de voz ou download de modelos foi feito nesta implementação.

## Disponível

- Entrada PowerShell 5.1: ese.ps1 (encaminha para tools/ese.ps1).
- Motor Python padrão: dependências, SHA-256, retomada, execução sem shell, logs completos/resumo curto e estado JSON atômico.
- Bloqueio por episódio pelo sistema operacional; falha/interrupção não conta como conclusão.
- Cache de tomadas por conteúdo/configuração e cache ASR por áudio/modelo/opções.
- Adaptadores compartilhados: voz, ASR por tomada, SRT, readcheck, master com vídeo copiado, ASR final e validação oficial/complementar.
- Pontos explícitos de revisão de direção, provas e entrega; sem aprovação automática de arte.
- Criação de episódio, listagem, status, dry-run, backup ZIP completo do episódio e histórico de execuções/cache.
- Instruções AGENTS.md/CLAUDE.md para usar o prompt habitual e ler fontes por etapa.

## Verificação executada

24 testes unitários/de integração passaram:

```powershell
python -B -m unittest discover -s G:\ese-producao\tests -v
```

Cobrem cache/retomada entre instâncias, mudança de insumos, saída alterada/ausente, falhas, checkpoint interrompido, revisão invalidada, separação áudio/visual, ciclos, limites de saída, concorrência, timeout, mutação de input, ZIP íntegro, status sem escrita e wrapper PowerShell com --dry-run. Testes de voz usam um serviço falso local e WAV de fixture, sem rede. Testes técnicos cobrem SRT, falha de readcheck, conflito de FPS e criação sem sobrescrita.

doctor encontrou versões de Python/Node/FFmpeg, ffprobe, módulos necessários e arquivos de navegador. É verificação de presença, não benchmark nem prova de renderização/ASR reais. Validar rede TTS, carregamento de modelos, GPU e resultado audiovisual somente durante produção autorizada de um episódio.

## Limites deliberados

- O novo episódio ainda precisa de roteiro, fontes e adaptadores autorais make_timeline.py, make_audio.py, proof.py e validate_extra.py. Eles dependem do tratamento e do estilo e não são substituídos por cenas genéricas.
- Imports, assets, fontes e ferramentas consumidos precisam constar nos inputs. Não há scanner automático capaz de garantir que um manifesto incompleto seja seguro.
- O render oficial não foi modificado e continua completo quando invalidado. Cache é conservador por etapa.
- Validador oficial com FPS fixo em 30 permanece sem alterações; conflito com STYLE.md bloqueia o fluxo e exige resolução explícita.
- Nenhum episódio antigo foi movido, convertido ou cadastrado como aprovado.
- Não há troca automática de modelos nem medição automática da franquia/token do Codex. history.jsonl mede execução local; economia de tokens ainda precisa ser observada.
- Backup é local; copiar para outro dispositivo para proteger contra perda do disco.

## Uso

Abrir G:\ese-producao como pasta do projeto no agente e seguir PRODUCAO.md. O prompt habitual continua válido. Todos os comandos atuam nos novos episódios desta pasta; a biblioteca é utilizada por referência.
