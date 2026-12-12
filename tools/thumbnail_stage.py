"""Shared thumbnail-only extraction, static render and reduced proofs."""
# FERRAMENTA HISTÓRICA/ESPECIALIZADA (tools/historico.py): não é um comando genérico; execução direta exige ESE_HISTORICO=1.
import os as _os, sys as _sys; _sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import historico as _historico; _historico.exigir('thumbnail_stage.py', via_runner=True)
import json, subprocess, hashlib, shutil,sys
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1];P=Path(sys.argv[1]);M=json.loads((P/'episode.json').read_text(encoding='utf-8'))
CFG=json.loads((ROOT/'config/ambiente.local.json').read_text(encoding='utf-8-sig'));EP=Path(M['source_episode']);V=P/'validation/thumbnail';V.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def run(args):
 r=subprocess.run(list(map(str,args)),capture_output=True,text=True,encoding='utf-8',errors='replace')
 with (V/'commands.log').open('a',encoding='utf-8') as f:f.write('\n'+repr(list(map(str,args)))+'\n'+r.stdout+r.stderr)
 if r.returncode:raise RuntimeError(r.stderr[-2500:])
 return r.stdout
if not (V/'legacy-before.json').exists():(V/'legacy-before.json').write_text(json.dumps({str(p.relative_to(EP)):sha(p) for p in EP.rglob('*') if p.is_file()},indent=2),encoding='utf-8')
video=EP/M.get('source_video',EP.name+'.mp4')
probe=json.loads(run([Path(CFG['ffmpeg']).with_name('ffprobe.exe'),'-v','error','-show_streams','-show_format','-of','json',video]))
(V/'video-probe.json').write_text(json.dumps(probe,indent=2),encoding='utf-8')
times=M['thumbnail_samples'];sheet=Image.new('RGB',(810,1010),'#111522');d=ImageDraw.Draw(sheet)
for i,t in enumerate(times):
 f=V/f'mp4-{t}.jpg'
 if not f.exists():run([CFG['ffmpeg'],'-v','error','-ss',t,'-i',video,'-frames:v','1','-q:v','2',f])
 im=Image.open(f);im.thumbnail((270,480));x=i%3*270;y=i//3*505;sheet.paste(im,(x,y+25));d.text((x+8,y+5),f'MP4 | {t}s',fill='white')
sheet.save(V/'mp4-contact.jpg',quality=95)
if (P/'thumbnail.jpg').exists():
 backup=V/f'thumbnail-before-{sha(P/"thumbnail.jpg")[:12]}.jpg'
 if not backup.exists():shutil.copy2(P/'thumbnail.jpg',backup)
run([CFG['node'],ROOT/'tools/static_thumbnail_render.cjs',P])
im=Image.open(P/'thumbnail.jpg');im.resize((270,480),Image.Resampling.LANCZOS).save(V/'reduced-270.jpg',quality=95)
for label,h in [('2x3',1620),('3x4',1440),('1x1',1080)]:
 top=(1920-h)//2;im.crop((0,top,1080,top+h)).resize((270,round(h/4)),Image.Resampling.LANCZOS).save(V/f'crop-{label}-270.jpg',quality=95)
run([CFG['python'],'-B',P/'tools/validate_extra.py'])
print('Thumbnail, seis quadros do MP4 e quatro provas reduzidas. Nenhuma etapa audiovisual.')
