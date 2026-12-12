"""Shared delivery of an expressly requested legacy thumbnail and its records."""
# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('publish_thumbnail.py', via_runner=True)
import json,shutil,hashlib,sys,datetime
from pathlib import Path
P=Path(sys.argv[1]);M=json.loads((P/'episode.json').read_text(encoding='utf-8'));EP=Path(M['source_episode']);V=P/'validation/thumbnail';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
checks=json.loads((V/'checks.json').read_text(encoding='utf-8'));assert all(c['ok'] for c in checks['checks']);assert checks['thumbnail_sha256']==sha(P/'thumbnail.jpg')
back=EP/'validation/thumbnail/backups';back.mkdir(parents=True,exist_ok=True);saved=[]
def preserve(f):
 if f.exists():
  dst=back/(f.stem+'-'+sha(f)[:12]+f.suffix)
  if not dst.exists():shutil.copy2(f,dst)
  saved.append(str(dst))
def copy(src,dst):
 if dst.exists() and sha(src)!=sha(dst):preserve(dst)
 shutil.copy2(src,dst)
copy(P/'thumbnail.jpg',EP/'thumbnail.jpg')
for f in V.iterdir():
 if f.is_file():copy(f,EP/'validation/thumbnail'/f.name)
copy(P/'episode.json',EP/'episode.json');copy(P/'validation/final-review.md',EP/'validation/final-review.md')
for name,addition in [('CREDITS','thumbnail-credits.md'),('REBUILD.md','thumbnail-rebuild.md')]:
 f=EP/name;txt=f.read_text(encoding='utf-8-sig');extra=(P/addition).read_text(encoding='utf-8');marker=extra.splitlines()[0]
 if marker not in txt:preserve(f);f.write_text(txt.rstrip()+'\n\n'+extra,encoding='utf-8')
wrapper=EP/'tools/validate_extra.py'
if M.get('preserve_legacy_validator'):
 marker='# Thumbnail-only entry point; original video validator follows unchanged.'
 original=wrapper.read_text(encoding='utf-8-sig')
 if marker not in original:
  preserve(wrapper)
  gate=marker+'\nimport sys as _thumbnail_sys\nif "--thumbnail" in _thumbnail_sys.argv:\n    import runpy as _thumbnail_runpy\n    _thumbnail_runpy.run_path('+repr(str(P/'tools/validate_extra.py'))+',run_name="__main__")\n    raise SystemExit(0)\n'
  wrapper.write_text(gate+original,encoding='utf-8')
else:
 content='"""Thumbnail only; no movie validation or approval."""\nimport runpy\nrunpy.run_path('+repr(str(P/'tools/validate_extra.py'))+',run_name="__main__")\n'
 if wrapper.exists() and wrapper.read_text(encoding='utf-8')!=content:preserve(wrapper)
 wrapper.write_text(content,encoding='utf-8')
before=json.loads((V/'legacy-before.json').read_text());allowed={'CREDITS','REBUILD.md','thumbnail.jpg','episode.json','validation/final-review.md','tools/validate_extra.py'}
validator_preserved=None
if M.get('preserve_legacy_validator'):
 body=wrapper.read_text(encoding='utf-8').split('    raise SystemExit(0)\n',1)[1]
 original_key=next(f for f in before if Path(f).as_posix()=='tools/validate_extra.py')
 # read_text normalizes Windows newlines; compare the stored original using the same normalization.
 original_backup=next(f for f in back.glob('validate_extra-*.py') if sha(f)==before[original_key])
 assert body==original_backup.read_text(encoding='utf-8-sig'),'Original video validator body changed'
 validator_preserved={'original_sha256':before[original_key],'original_body_preserved':True,'thumbnail_mode':'--thumbnail; original video code not executed'}
changed=[f for f,h in before.items() if Path(f).as_posix() not in allowed and (not (EP/f).exists() or sha(EP/f)!=h)];assert not changed,changed
assert sha(P/'thumbnail.jpg')==sha(EP/'thumbnail.jpg')
receipt={'scope':'thumbnail only','delivered':str(EP/'thumbnail.jpg'),'sha256':sha(EP/'thumbnail.jpg'),'preserved':saved,'original_files_checked':len(before),'changed_protected':changed,'legacy_validator':validator_preserved,'video_reviews_approved':False,'timestamp':datetime.datetime.now().astimezone().isoformat()}
(P/'validation/thumbnail-delivery.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding='utf-8');shutil.copy2(P/'validation/thumbnail-delivery.json',EP/'validation/thumbnail-delivery.json')
print('Thumbnail entregue; evidências e recursos registrados; arquivos audiovisuais preservados por SHA-256.')
