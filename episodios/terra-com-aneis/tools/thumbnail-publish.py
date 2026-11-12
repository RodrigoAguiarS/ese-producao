"""Publish only the expressly requested thumbnail and its reproducibility records."""
import json,shutil,hashlib,datetime
from pathlib import Path
P=Path(__file__).resolve().parents[1];M=json.loads((P/'episode.json').read_text(encoding='utf-8'));EP=Path(M['source_episode'])
V=P/'validation/thumbnail';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
checks=json.loads((V/'checks.json').read_text(encoding='utf-8'))
assert all(c['ok'] for c in checks['checks'])
assert checks['thumbnail_sha256']==sha(P/'thumbnail.jpg')
assert (P/'validation/final-review.md').is_file()
backups=EP/'validation/thumbnail/backups';backups.mkdir(parents=True,exist_ok=True)
preserved=[]
def preserve(f):
 if f.exists():
  dst=backups/(f.stem+'-'+sha(f)[:12]+f.suffix)
  if not dst.exists():shutil.copy2(f,dst)
  preserved.append(str(dst))
if (EP/'thumbnail.jpg').exists() and sha(EP/'thumbnail.jpg')!=sha(P/'thumbnail.jpg'):preserve(EP/'thumbnail.jpg')
shutil.copy2(P/'thumbnail.jpg',EP/'thumbnail.jpg')
for f in V.iterdir():
 if f.is_file():shutil.copy2(f,EP/'validation/thumbnail'/f.name)
for name in ['episode.json']:
 dst=EP/name
 if dst.exists() and sha(dst)!=sha(P/name):preserve(dst)
 shutil.copy2(P/name,dst)
review=EP/'validation/final-review.md'
if review.exists() and sha(review)!=sha(P/'validation/final-review.md'):preserve(review)
shutil.copy2(P/'validation/final-review.md',review)
marker='## Thumbnail — tarefa isolada de 2026-11-11'
credit='''

## Thumbnail — tarefa isolada de 2026-11-11
thumbnail.jpg: recomposição autoral em Canvas da cena 8 do próprio episódio (quadros do master em 58,1 e 58,8 s). Logo oficial assets/branding/logo-ese.png, RGBA original, sem redesenho; 162 × 162 em x788/y1229. Recursos reaproveitados somente deste episódio: src/globe.js, geo.js, kit.js, silk.js e coastlines.geojson; fontes BarlowCondensed-SemiBold.ttf e JosefinSans.ttf (SIL OFL 1.1). Motor MIT e costas Natural Earth em domínio público, conforme créditos originais acima. Sem imagens geradas por IA ou downloads.
Manifesto episode.json registra arquivos, ferramentas e origem dos parâmetros. Inspeção e checks exclusivos da imagem: validation/final-review.md e validation/thumbnail/. Código e execução autoral ficam em G:/ese-producao/episodios/terra-com-aneis/tools/thumbnail*; biblioteca e recursos originais somente lidos. Vídeo, voz, legendas, mix e poster preservados.
'''
rebuild='''

## Thumbnail — tarefa isolada de 2026-11-11
Reconstrução SOMENTE da thumbnail, na pasta G:/ese-producao:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run terra-com-aneis thumbnail`
Depois de inspecionar novamente a imagem e atualizar validation/final-review.md local, publicar somente a imagem e seus registros:
`powershell -NoProfile -ExecutionPolicy Bypass -File ./ese.ps1 run terra-com-aneis thumbnail-publish`
Não usar build.ps1 para essa tarefa. O projeto local contém thumbnail.html, tools/thumbnail.js (Canvas), thumbnail-render.cjs (render estático com Chromium), thumbnail.py (extração de provas, render JPEG 96 e recortes Pillow) e validate_extra.py (checks exclusivos da thumbnail). O legado não tinha manifesto; episode.json é um registro novo limitado à thumbnail, com título original documentado e formato confirmado por FFprobe. Dependências instaladas existentes, sem instalação: Python/Pillow, Node/playwright-core/Chromium, FFmpeg/FFprobe. Inventário completo no manifesto; logs no projeto produtor. Fontes, geometria e logo são lidos dos caminhos originais, nunca modificados.
Provas: validation/thumbnail/mp4-contact.jpg, reduced-270.jpg, crop-2x3-270.jpg, crop-3x4-270.jpg, crop-1x1-270.jpg, layout.json, checks.json e legacy-before.json. Logo de 162px em (788,1229), seguro nos três recortes. Revisão humana do agente restrita à imagem: validation/final-review.md. CREDITS/REBUILD anteriores preservados em validation/thumbnail/backups. Qualquer thumbnail anterior à publicação é preservada por SHA-256 ali.
'''
for name,addition in [('CREDITS',credit),('REBUILD.md',rebuild)]:
 f=EP/name;txt=f.read_text(encoding='utf-8-sig')
 if marker not in txt:
  preserve(f);f.write_text(txt.rstrip()+addition,encoding='utf-8')
# Tiny adapter keeps the requested per-episode check entry point without duplicating infrastructure.
wrapper=EP/'tools/validate_extra.py'
content='"""Thumbnail-only validator; no video approval or production stages."""\nimport runpy\nrunpy.run_path('+repr(str(P/'tools/validate_extra.py'))+', run_name="__main__")\n'
if wrapper.exists() and wrapper.read_text(encoding='utf-8')!=content:preserve(wrapper)
wrapper.write_text(content,encoding='utf-8')
before=json.loads((V/'legacy-before.json').read_text());allowed={'CREDITS','REBUILD.md'}
changed=[f for f,h in before.items() if f not in allowed and (not (EP/f).exists() or sha(EP/f)!=h)]
assert not changed,changed
assert sha(EP/'thumbnail.jpg')==sha(P/'thumbnail.jpg')
receipt={'scope':'thumbnail only','delivered':str(EP/'thumbnail.jpg'),'sha256':sha(EP/'thumbnail.jpg'),'preserved':preserved,'unchanged_original_files':len(before)-len(allowed),'changed_protected':changed,'video_reviews_approved':False,'timestamp':datetime.datetime.now().astimezone().isoformat()}
(P/'validation/thumbnail-delivery.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding='utf-8')
shutil.copy2(P/'validation/thumbnail-delivery.json',EP/'validation/thumbnail-delivery.json')
print('Entregue thumbnail.jpg; hashes dos originais preservados; evidências e recursos registrados.')
