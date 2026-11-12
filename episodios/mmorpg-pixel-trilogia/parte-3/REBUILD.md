# Reconstrução — Parte 3

Na raiz G:\ese-producao, executar `.\ese.ps1 status mmorpg-pixel-trilogia/parte-3`. Para retomar: `run mmorpg-pixel-trilogia/parte-3 proof`, depois `run ... audio-check`. Inspecionar provas e evidências antes das revisões `approve ... visual-review` e `approve ... audio-review`. Em seguida `run ... validate` e `run ... export-short`. `approve ... deliver` só após a inspeção real documentada. Runner retoma por SHA256, sem reexecutar etapas válidas. Não editar scripts no meio de uma execução.

Ambiente em config/ambiente.local.json: Python3.11.9,Node24.13,FFmpeg9.0.1,Pillow13,numpy,scipy,soundfile,edge-tts,faster-whisper small,playwright-core/Chrome já existentes. Uso de -B/PYTHONDONTWRITEBYTECODE. Lemo somente leitura. Sem instalação/API paga. Modelos,browser,biblioteca e ferramentas compartilhadas do produtor são dependências externas ao backup do episódio.

episode.json declara os insumos por etapa. identity executa tools/build_finale.py: stage dos quatro rigs/retratos/Fio/paleta v2 daP1, core genérico rpg-core-v2.js e quatro vistas originais em assets/dungeon. Rig novo do Ressonante com quatro poses em ressonante.px/png. Model sheet acompanha o gerador. src/film.js contém encenação nova e um reducer de estado que alimenta tanto barras quanto window.STATE. src/story.json contém alvos e estado final esperado; não é uma timeline antiga renomeada.

Voz,ASR,SRT,readcheck,master,diagnóstico e áudio-check continuam compartilhados. native_timeline monta a voz medida; tools/cue_map.py exporta o relógio de eventos. native_proof/native_page_v2 geram imagens e amostram o estado da página real. make_audio.py é nova partitura/foley; chip_audio.py é infraestrutura de síntese, sem score. native_validate executa os validadores oficiais intactos; tools/validate_extra.py usa native_extra_v2 e verifica estados,foley e hashesP1/P2.

Perfil autorizado: Shorts1080×1920,180×320×6,24fps,−14LUFS. As diferenças30fps/−16 e a possível interrupção do seek−0,04s ficam registradas, sem aprovação oficial falsa. O quadro final independente usa duration−0,05s. Layout oficial deve passar realmente. Cinzas/cores vêm da paleta indexada; marca oficial é uma camada separada.

Revisões especificam imagens/medições realmente inspecionadas e a pendência de escuta humana. ASR e RMS não provam timbre ou ausência de artefatos. Fontes compartilhadas de autoria prepare_part3.py são apenas proveniência inicial; não são um comando de reconstrução e não devem reescrever o episódio pronto.

Continuidade encerrada em CONTINUIDADE-FINAL.md. A trilogia termina aqui; não existe Parte4 planejada. PreservarP1/P2 e arquivos históricos da raiz. Novo índice de conclusão pode ser adicionado sem modificar insumos antigos.
