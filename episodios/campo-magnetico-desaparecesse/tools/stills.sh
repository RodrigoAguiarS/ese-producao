#!/bin/sh
# uso: stills.sh <prefixo> t1 t2 ...
NODE="/c/Users/Rodri/AppData/Local/JetBrains/IntelliJIdea2026.1/acp-agents/.runtimes/node/24.13.0/bin/node.exe"
EP=/g/ese-producao/episodios/campo-magnetico-desaparecesse
export PATH="/c/Users/Rodri/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg.Essentials_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.0.1-essentials_build/bin:$PATH"
P=$1; shift
cd /g/lemo-opuscar/lemo-opuscar && "$NODE" core/render/still.mjs $EP "$@" --size 1080x1920 --out $EP/stills --prefix ${P}_ 2>&1 | grep -v "^G:"
cd $EP/stills && F=""; for t in "$@"; do F="$F ${P}_$t.jpg"; done
/g/lemo-opuscar/lemo-opuscar/.venv/Scripts/python.exe /g/lemo-opuscar/lemo-opuscar/core/render/sheet.py ../sheet_$P.jpg $F --cols $# --w 380 | tail -1
