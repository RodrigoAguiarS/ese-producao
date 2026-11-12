"""Publish a local identical MP4 alias, no encoding and no external upload."""
from pathlib import Path
import sys,shutil,hashlib,json
E=Path(sys.argv[1]).resolve();src=E/(E.name+'.mp4');dst=E/(E.name+'-shorts.mp4')
shutil.copyfile(src,dst)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
if sha(src)!=sha(dst):raise SystemExit('Export alias differs')
(E/'validation/export.json').write_text(json.dumps({'source':src.name,'alias':dst.name,'sha256':sha(src),'identical':True},indent=2),encoding='utf-8')
print('Exportação Shorts idêntica ao master, SHA256 conferido.')
