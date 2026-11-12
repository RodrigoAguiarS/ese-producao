"""Include the parent series documents in the episode's portable backup."""
from pathlib import Path
import hashlib
import json
import shutil

EP=Path(__file__).resolve().parents[1];SERIES=EP.parent;ROOT=EP.parents[2]
OUT=EP/'sources/series-package';OUT.mkdir(parents=True,exist_ok=True)
video=EP/'parte-1.mp4';shorts=EP/'parte-1-shorts.mp4'
shutil.copyfile(video,shorts)
video_hash=hashlib.sha256(video.read_bytes()).hexdigest()
if hashlib.sha256(shorts.read_bytes()).hexdigest()!=video_hash:
    raise SystemExit('Exportação Shorts não corresponde ao MP4 validado.')
names=['SERIES_BIBLE.md','CONTINUIDADE.md','PERSONAGENS.md','MUNDO.md','ESTILO-VISUAL.md','RECURSOS-REUTILIZAVEIS.md','PLANO-PARTE-2.md','PLANO-PARTE-3.md','RESUMO-PRODUCAO.md','README.md']
entries=[]
for name in names:
    source=SERIES/name;destination=OUT/name
    shutil.copyfile(source,destination)
    entries.append({'original':str(source),'copy':name,'sha256':hashlib.sha256(destination.read_bytes()).hexdigest()})
for name in ('ambiente.local.json','canal.json'):
    source=ROOT/'config'/name;dest=OUT/'producer-config'/name;dest.parent.mkdir(exist_ok=True)
    shutil.copyfile(source,dest)
    entries.append({'original':str(source),'copy':'producer-config/'+name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
(OUT/'INDEX.json').write_text(json.dumps({'purpose':'Series documents included with episode backup; originals remain in parent series directory.','canonical_art':'assets/v2','format':'Shorts 1080x1920; native 180x320 scale6','video_export':'parte-1-shorts.mp4','video_sha256':video_hash,'final_continuity':'../../CONTINUIDADE-FINAL.md','files':entries},ensure_ascii=False,indent=2),encoding='utf-8')
print(f'{len(entries)} documentos/configurações incluídos no episódio para backup, com hashes.')
