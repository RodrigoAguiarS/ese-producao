# Reconstrução da Parte 2

Em G:\ese-producao usar `.\ese.ps1 status mmorpg-pixel-trilogia/parte-2`. Reconstruir por etapas: `run ... proof`, `run ... audio-check`, registrar inspeções reais, `approve ... visual-review` e `approve ... audio-review`, então `run ... validate` e `run ... export-short`. Não executar comandos dentro da biblioteca nem modificar P1.

O ambiente vem de config/ambiente.local.json: Python3.11.9 existente no Lemo, Node24.13, FFmpeg9.0.1, Pillow13,numpy,scipy,soundfile,edge-tts,faster-whisper small,playwright-core/Chrome já instalados. Runner usa -B/PYTHONDONTWRITEBYTECODE. Sem instalação/API paga. Browser e modelo ASR não fazem parte do ZIP de backup.

Manifesto episode.json declara todas as etapas e dependências. identity copia somente3rigs,Fio,retratos e paleta da artev2, mais recursos/rpg-core.js; tools/build_dungeon.py desenha3ambientes inéditos. src/film.js é uma composição original. Infraestrutura nativa e síntese genérica está em G:\ese-producao\tools; render, FB,font.js,vinheta,logo,fontes e áudio oficiais são lidos do Lemo. Cache de tomada/ASR é verificável por hashes; nenhum arquivo do cache é prova de conclusão por si só.

O perfil autorizado pixel-rpg-shorts preserva1080×1920,180×320×6,24fps e−14LUFS. native_preflight/native_validate chamam verificadores oficiais intactos e preservam diferenças30fps/−16. O erro oficial no seek−0,04s, menor que um frame24fps, é registrado se ocorrer; checks finais independentes usam duration−0,05s. Layout oficial deve passar de verdade. Não chamar esse perfil de aprovação oficial completa.

Timeline montada de13tomadas reais. Legendas, animação,eventos e áudio usam o mesmo relógio. Dois silêncios cortam todas as caudas. Partitura e foley novos em tools/make_audio.py, sem arranjo musical anterior. Revisões contêm o alcance real da inspeção e a pendência de escuta humana.

Para continuar, ler CONTINUIDADE-FINAL.md desta pasta e PLANO-PARTE-3-ATUALIZADO.md. P3 não é produzida junto com esta solicitação. Preservar aparência v2 e formatoShorts. Não repetir console, ponte ou luta do Vigia como abertura da P3.
