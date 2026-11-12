"""Isolated thumbnail stage. Never launches episode build or video/audio checks."""
import json, subprocess, hashlib, shutil
from pathlib import Path
from PIL import Image, ImageDraw
P=Path(__file__).resolve().parents[1]; ROOT=P.parents[1]
CFG=json.loads((ROOT/'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
EP=Path(CFG['lemo_root'])/'output/terra-com-aneis'; V=P/'validation/thumbnail'; V.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def run(args):
 r=subprocess.run(list(map(str,args)),capture_output=True,text=True,encoding='utf-8',errors='replace')
 with (V/'commands.log').open('a',encoding='utf-8') as f:f.write('\n'+repr(list(map(str,args)))+'\n'+r.stdout+r.stderr)
 if r.returncode:raise RuntimeError(r.stderr[-2500:])
 return r.stdout
if not (V/'legacy-before.json').exists():
 (V/'legacy-before.json').write_text(json.dumps({str(p.relative_to(EP)):sha(p) for p in EP.rglob('*') if p.is_file()},indent=2),encoding='utf-8')
before=json.loads((V/'legacy-before.json').read_text())
probe=json.loads(run([Path(CFG['ffmpeg']).with_name('ffprobe.exe'),'-v','error','-show_streams','-show_format','-of','json',EP/'terra-com-aneis.mp4']))
(V/'video-probe.json').write_text(json.dumps(probe,indent=2),encoding='utf-8')
times=[3.5,22,30.7,44.1,58.1,58.8]
for t in times:
 out=V/f'mp4-{t}.jpg'
 if not out.exists():run([CFG['ffmpeg'],'-v','error','-ss',t,'-i',EP/'terra-com-aneis.mp4','-frames:v','1','-q:v','2',out])
sheet=Image.new('RGB',(810,1010),'#111522');d=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 im=Image.open(V/f'mp4-{t}.jpg');im.thumbnail((270,480));x=i%3*270;y=i//3*505
 sheet.paste(im,(x,y+25));d.text((x+8,y+5),f'MP4 | {t}s',fill='white')
sheet.save(V/'mp4-contact.jpg',quality=95)
if (P/'thumbnail.jpg').exists():
 backup=V/f'thumbnail-before-{sha(P/"thumbnail.jpg")[:12]}.jpg'
 if not backup.exists():shutil.copy2(P/'thumbnail.jpg',backup)
run([CFG['node'],P/'tools/thumbnail-render.cjs'])
im=Image.open(P/'thumbnail.jpg')
im.resize((270,480),Image.Resampling.LANCZOS).save(V/'reduced-270.jpg',quality=95)
for label,h in [('2x3',1620),('3x4',1440),('1x1',1080)]:
 top=(1920-h)//2
 im.crop((0,top,1080,top+h)).resize((270,round(h/4)),Image.Resampling.LANCZOS).save(V/f'crop-{label}-270.jpg',quality=95)
run([CFG['python'],'-B',P/'tools/validate_extra.py'])
print('Thumbnail e provas produzidas; nenhuma etapa audiovisual executada.')
