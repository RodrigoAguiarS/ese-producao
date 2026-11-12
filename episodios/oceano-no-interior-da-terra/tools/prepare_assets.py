import json, urllib.request, importlib.metadata, sys, subprocess
from pathlib import Path
P=Path(__file__).resolve().parents[1]
ROOT=P.parents[1]
cfg=json.loads((ROOT/'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
fonts=P/'fonts'; fonts.mkdir(exist_ok=True)
spec=[('bodonimoda','BodoniModa[opsz,wght].ttf','BodoniModa.ttf'),('bodonimoda','BodoniModa-Italic[opsz,wght].ttf','BodoniModa-Italic.ttf'),('pinyonscript','PinyonScript-Regular.ttf','PinyonScript.ttf'),('bodonimoda','OFL.txt','OFL-bodoni.txt'),('pinyonscript','OFL.txt','OFL-pinyon.txt')]
sources=[]
for family,name,out in spec:
    url='https://raw.githubusercontent.com/google/fonts/main/ofl/'+family+'/'+urllib.parse.quote(name)
    dest=fonts/out
    if not dest.exists():
        with urllib.request.urlopen(url,timeout=60) as r: data=r.read()
        dest.write_bytes(data)
    sources.append({'file':str(dest.relative_to(P)),'url':url,'license':'SIL OFL 1.1'})
versions={}
for mod in ['numpy','scipy','soundfile','edge-tts','faster-whisper','ctranslate2','Pillow']:
    versions[mod]=importlib.metadata.version(mod)
versions['python']=sys.version
for tool in ['ffmpeg','node']:
    versions[tool]=subprocess.run([cfg[tool],'-version' if tool=='ffmpeg' else '--version'],capture_output=True,text=True,check=True).stdout.splitlines()[0]
lib=Path(cfg['lemo_root'])
versions['playwright-core']=json.loads((lib/'node_modules/playwright-core/package.json').read_text())['version']
(P/'sources').mkdir(exist_ok=True)
(P/'sources/dependencies.json').write_text(json.dumps({'fonts':sources,'versions':versions,'no_shaders':True,'no_external_images':True,'runtime':cfg},ensure_ascii=False,indent=2),encoding='utf-8')
print('Fontes OFL locais e versões registradas; nenhuma instalação.')
