#!/bin/sh
# uso: strip.sh <nome> <t0> <t1> <passo>   -> strips/<nome>.jpg (tira de quadros)
NODE="/c/Users/Rodri/AppData/Local/JetBrains/IntelliJIdea2026.1/acp-agents/.runtimes/node/24.13.0/bin/node.exe"
EP=/g/ese-producao/episodios/campo-magnetico-desaparecesse
mkdir -p $EP/strips $EP/stills
cd /g/lemo-opuscar/lemo-opuscar && "$NODE" core/render/still.mjs $EP --range $2:$3:$4 --size 1080x1920 --out $EP/stills --prefix k_$1_ 2>&1 | grep -v "^G:"
cd $EP/stills && F=$(ls k_$1_*.jpg | sort -t_ -k3 -n)
/g/lemo-opuscar/lemo-opuscar/.venv/Scripts/python.exe /g/lemo-opuscar/lemo-opuscar/core/render/sheet.py ../strips/$1.jpg $F --cols 8 --w 200 | tail -1
