"""Importa recursos existentes por leitura, sem tomadas nem animação de episódios anteriores."""
from common import *
import shutil
OLD=P.parent/'gta6-pixel-missao-02'
for d in ['src/shared','src/scenes','sources']:(P/d).mkdir(parents=True,exist_ok=True)
inputs=[]
for n in ['px.js','font.js','ui.js','sprites.js','extra.js','chip.py']:
 src=OLD/'src/shared'/n;shutil.copy2(src,P/'src/shared'/n);inputs.append(src)
for n in ['alley.js','orla.js']:
 src=OLD/'src/scenes'/n;shutil.copy2(src,P/'src/scenes'/n);inputs.append(src)
# Gaivota: mesmo veículo, remover somente o figurante incorporado para compor Beto existente.
extra=(OLD/'src/shared/extra.js').read_text(encoding='utf-8')
moto=extra[extra.index('export function moto'):extra.index('// piloto (figurante)')]
moto=moto.replace('export function moto','export function motoBare').replace("memo('moto'","memo('motoBare'")+ '  })));\n}\n'
mission=(OLD/'src/mission.js').read_text(encoding='utf-8');inputs.append(OLD/'src/mission.js')
racks=mission[mission.index('export function racks'):mission.index('export function trainForecast')]
start=mission.index('  fb.rect(x,y,38,19');end=mission.index('\n }\n const ex=',start)
body=mission[start:end].replace('Math.floor(u*15)','Math.floor(t*15)').replace(',155,',',y+21,')
assets="import {FB,C,sprite,outlined,mod,bayer,applyLUT} from './shared/px.js';\nconst cache=new Map();const memo=(k,fn)=>{if(!cache.has(k))cache.set(k,fn());return cache.get(k);};\n"+moto+racks+'\nexport function trainCar(fb,x,y,t,i=0){\n'+body+'\n}\n'
(P/'src/assets.js').write_text(assets,encoding='utf-8')
write('sources/reuse.json',dict(source_episode=str(OLD),files={str(p):sha(p) for p in inputs},note='Primitivas existentes, Gaivota sem figurante, trem e racks preservados; novas composições e percursos em main.js/world.js.'))
print('Recursos importados; moto/trem/racks sem regeneração e sem modificar originais.')
