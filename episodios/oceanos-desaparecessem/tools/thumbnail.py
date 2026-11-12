"""Executa somente a thumbnail, preserva versões anteriores e registra os insumos reais."""
import datetime, shutil, sys
from PIL import Image
from common import *

def thumbnail_checks():
    data=read('validation/thumbnail-build.json'); layout=read('validation/thumbnail-layout.json')
    im=Image.open(P/'thumbnail.jpg'); w,h=M['params']['width'],M['params']['height']
    probe=json.loads(run([str(Path(ENV['ffmpeg']).with_name('ffprobe.exe')),'-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','json',P/(P.name+'.mp4')]).stdout)['streams'][0]
    expected=M['title'] if M['title'].lower().startswith('e se') else 'E SE '+M['title']
    logo=layout['logo']; margin=round(w*.12); size=round(w*.15); ly=round(h*.64)
    crops=[]
    for label,ratio in [('2x3',2/3),('3x4',3/4),('1x1',1)]:
        ch=round(w/ratio); top=(h-ch)//2
        crops.append(dict(crop=label,top=top,height=ch,logo_inside=logo['y']>=top and logo['y']+size<=top+ch))
    results=[
      dict(name='JPEG e dimensões iguais ao vídeo e manifesto',ok=im.format=='JPEG' and im.size==(w,h)==(probe['width'],probe['height']),evidence={'image':im.size,'video':probe,'jpeg_quality':96}),
      dict(name='Título integral, com E SE em destaque',ok=layout['text'].casefold()==expected.casefold(),evidence=layout['text']),
      dict(name='Logo oficial quadrado, 15%, posição interna segura',ok=logo==dict(x=w-size-margin,y=ly,width=size,height=size,marginRight=margin,marginBottom=h-ly-size) and ly>=250 and ly+size<=1440,evidence=logo),
      dict(name='Logo inteiro nos recortes centrais 2:3, 3:4 e 1:1',ok=all(c['logo_inside'] for c in crops),evidence=crops),
      dict(name='Texto principal nas zonas seguras',ok=all(b['y']>=250 and b['y']+b['height']<=1440 and b['x']>=58 and b['x']+b['width']<=960 for b in layout['textBoxes']),evidence=layout['textBoxes']),
      dict(name='Vídeo, áudios, legendas e poster preservados',ok=all(sha(P/n)==v for n,v in data['protected_sha256'].items()),evidence=data['protected_sha256']),
      dict(name='Imagem confere com o build',ok=sha(P/'thumbnail.jpg')==data['thumbnail_sha256'],evidence=data['thumbnail_sha256']),
      dict(name='Insumos atuais conferem com o build',ok=all(sha(Path(n))==v for n,v in data['input_sha256'].items()),evidence=data['input_sha256']),
    ]
    return results

def main():
    protected=[*P.glob('*.mp4'),*P.glob('*.srt'),*P.glob('audio/**/*.wav'),P/'poster.jpg']
    before={str(p.relative_to(P)):sha(p) for p in protected}
    out=P/'thumbnail.jpg'; backup=None
    if out.exists():
        backup=P/'stills/thumbnail-history'/datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')/'thumbnail.jpg'
        backup.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(out,backup)
    # Registra quadros novos extraídos do MP4, sem alterar o arquivo de entrada.
    frames=[]
    for t in [4,12,20,48,52]:
        dest=P/f'validation/thumbnail-source-{t:02}.jpg'
        run([ENV['ffmpeg'],'-y','-v','error','-ss',t,'-i',P/(P.name+'.mp4'),'-frames:v','1','-q:v','2',dest]);frames.append(dest.name)
    env=os.environ.copy();env['LEMO_OPUSCAR_HOME']=str(LIB)
    result=run([ENV['node'],P/'tools/thumbnail-render.mjs'],env=env)
    print(result.stdout)
    if result.stderr: print(result.stderr)
    im=Image.open(P/'validation/thumbnail-render.png').convert('RGB');im.save(out,quality=96,subsampling=0)
    im.resize((270,480),Image.Resampling.LANCZOS).save(P/'validation/thumbnail-270.jpg',quality=96,subsampling=0)
    for label,ratio in [('2x3',2/3),('3x4',3/4),('1x1',1)]:
        w,h=im.size; ch=round(w/ratio); top=(h-ch)//2
        im.crop((0,top,w,top+ch)).resize((270,round(270/ratio)),Image.Resampling.LANCZOS).save(P/f'validation/thumbnail-crop-{label}.jpg',quality=96,subsampling=0)
    stage=next(s for s in M['steps'] if s['id']=='thumbnail')
    files=[]
    for name in stage['inputs']:
        name=name.replace('{lib}',str(LIB)).replace('{root}',str(ROOT)).replace('{style}',M['style'])
        for key in ['python','node','ffmpeg']: name=name.replace('{'+key+'}',ENV[key])
        p=Path(name);p=p if p.is_absolute() else P/p
        if '*' in name: files.extend(p.parent.glob(p.name))
        elif p.is_dir(): files.extend(x for x in p.rglob('*') if x.is_file())
        else: files.append(p)
    write('validation/thumbnail-build.json',dict(thumbnail_sha256=sha(out),protected_sha256=before,input_sha256={str(p):sha(p) for p in files},previous_thumbnail=str(backup) if backup else None,source_frames=frames,jpeg_quality=96))
    run([ENV['python'],'-B',P/'tools/validate_extra.py','--thumbnail-only'])
    print('Thumbnail 1080×1920; JPEG 96; verificações em validation/thumbnail-checks.json.')

if __name__=='__main__':main()
