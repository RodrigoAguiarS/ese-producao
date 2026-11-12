"""Reutiliza primitivas existentes sem modificar originais; extrai apenas desenho de ambiente/instrumentos."""
import ast, shutil
from common import *
OLD = ROOT / 'episodios/gta6-pixel-missao-01'
(P/'src/scenes').mkdir(parents=True,exist_ok=True)
for name in ['px','font','ui','sprites','extra']:
    dest=P/'src/shared'/f'{name}.js'; dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(OLD/'src/shared'/f'{name}.js',dest)
    if name=='ui':
        raw=dest.read_text(encoding='utf-8')
        raw=raw.replace('let shown = Math.ceil(k * total);',"let shown = Math.ceil(k * total);\n  if (cue.words?.length) { const ws=cue.text.split(/\\s+/); const n=cue.words.filter(w=>t>=w.start).length; shown=ws.slice(0,n).join(' ').length; if(t>=cue.speech_end-.06) shown=total; }")
        dest.write_text(raw,encoding='utf-8')
for name, stop in [('lot','// maleta aberta'),('chase','// carro de cima'),('orla',None),('alley',None)]:
    raw=(OLD/'src/scenes'/f'{name}.js').read_text(encoding='utf-8')
    if stop: raw=raw.split(stop)[0]
    raw=raw.replace("import { drawFarol3, saveSpot } from './farol3.js';",'')
    if name=='chase':
        start=raw.index('export const NODES'); end=raw.index('export function drawCity')
        raw=raw[:start]+raw[end:]
    if name=='alley':
        raw=raw.replace("import { coast } from './map.js';",'')
        raw=raw.split('export const ROUTE')[0] if 'export const ROUTE' in raw else raw.split('const ROUTE')[0]
    (P/'src/scenes'/f'{name}.js').write_text(raw,encoding='utf-8')
source=(OLD/'tools/make_audio.py').read_text(encoding='utf-8')
tree=ast.parse(source)
names=['rng_for','tt','lp','hp','bp','mid','seg','put','crush','adsr','pulse','tri4','lfsr_noise','kick','snare','hat','echo_snes','sumx','blip','sweep','breath','thunk','plastic_clack','step_snd','fanfare','glitch','bitdrop','heart','engine']
defs=[ast.get_source_segment(source,n) for n in tree.body if isinstance(n,ast.FunctionDef) and n.name in names]
(P/'src/shared/chip.py').write_text('import numpy as np, zlib\nfrom scipy.signal import butter, sosfilt\nSR=48000\n'+ '\n\n'.join(defs)+'\n',encoding='utf-8')
write('sources/reuse.json',{'source_episode':str(OLD),'files':{str(f.relative_to(OLD)):sha(f) for f in [*[(OLD/'src/shared'/f'{n}.js') for n in ['px','font','ui','sprites','extra']],*[(OLD/'src/scenes'/f'{n}.js') for n in ['lot','chase','orla','alley']],OLD/'tools/make_audio.py']},'note':'Somente primitivas, sprites e ambientes; novas tomadas/traçados/score na Missão 02.'})
print('Reuso preparado; originais somente leitura.')
