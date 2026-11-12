"""Original indexed pixel assets for Vardelia. Preparation, not a film renderer."""
from pathlib import Path
import hashlib
import importlib.metadata
import json
import math
import sys
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parents[1]
CFG = json.loads((HERE / 'src/palette.json').read_text(encoding='utf-8'))
RGB = [tuple(bytes.fromhex(s[1:])) for s in CFG['colors']]
RGB += [RGB[0], RGB[18], RGB[11]]
PAL = [c for rgb in RGB for c in rgb] + [0] * (768 - len(RGB) * 3)
OUT = HERE / 'assets'


def canvas(w, h, bg=0):
    im = Image.new('P', (w, h), bg)
    im.putpalette(PAL)
    return im


def save(im, rel, transparent=False):
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    im.save(p, **({'transparency': 0} if transparent else {}))
    return p


def write(rel, data):
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def capsule(im, a, b, width, shades):
    """Separate shaded rig piece, global ink silhouette with internal dark edge."""
    dark, base, light = shades
    d = ImageDraw.Draw(im)
    for w, col, dx in ((width+2, 1, 0), (width, dark, 0), (max(1,width-2), base, 0), (1,light,-1)):
        aa = (int(a[0]+dx), int(a[1])); bb = (int(b[0]+dx), int(b[1]))
        d.line([aa,bb], fill=col, width=w)
        r = w//2
        for x,y in (aa,bb):
            d.ellipse((x-r,y-r,x+r,y+r),fill=col)


def hero(direction='front', phase=0, pose='walk', who='nilo'):
    im = canvas(32,40); d = ImageDraw.Draw(im)
    skin = {'nilo':(9,11,12),'ada':(8,9,11),'iara':(9,10,12),'bren':(10,11,13),'salvia':(9,11,13)}[who]
    cloth = {'nilo':(16,33,19),'ada':(10,12,13),'iara':(21,23,24),'bren':(16,18,28),'salvia':(2,3,5)}[who]
    metal=(21,22,24)
    bob = 1 if phase in (1,3) and pose=='walk' else 0
    ox = 2 if pose=='attack' and phase in (2,3) else -1 if pose=='recoil' else 0
    oy = bob + (3 if pose=='kneel' else 0)
    def pt(x,y): return x+ox,y+oy
    stride = (0,2,0,-2)[phase%4] if pose=='walk' else 0
    # Garment silhouette is always bifurcated, including back and side views.
    poly=[pt(10,15),pt(22,15),pt(23,29),pt(18,27),pt(16,30),pt(12,27),pt(8,29)]
    d.polygon(poly,fill=1); d.polygon([pt(11,16),pt(21,16),pt(21,26),pt(18,25),pt(16,28),pt(12,25),pt(10,27)], fill=cloth[1])
    capsule(im,pt(13,24),pt(12+stride,33),3,metal)
    capsule(im,pt(19,24),pt(20-stride,33),3,metal)
    d.rectangle((*pt(9+stride,33),*pt(14+stride,35)),fill=8)
    d.rectangle((*pt(18-stride,33),*pt(23-stride,35)),fill=8)
    body=metal if who=='nilo' else cloth
    capsule(im,pt(16,17),pt(16,24),9,body)
    d.line([pt(12,24),pt(20,24)],fill=10,width=2)
    d.point(pt(16,24),fill=13)
    armend=pt(25,16) if pose=='guard' else pt(25,21)
    if pose=='attack':
        armend=pt(22+int(2*math.sin(phase*math.pi/5)),13+phase*2)
    capsule(im,pt(21,17),armend,3,body)
    capsule(im,pt(11,17),pt(9,25),3,body)
    if who=='nilo':
        if direction=='back':
            d.polygon([pt(10,15),pt(21,15),pt(23,29),pt(18,27),pt(16,30),pt(12,27),pt(8,29)],fill=16)
            d.polygon([pt(11,16),pt(20,16),pt(21,27),pt(18,25),pt(16,28),pt(12,25),pt(10,27)],fill=33)
            d.line([pt(12,17),pt(11,24)],fill=19)
        else:
            d.polygon([pt(9,18),pt(8,27),pt(11,29),pt(13,25),pt(12,20)],fill=33)
            d.polygon([pt(20,18),pt(21,26),pt(23,28),pt(23,21)],fill=33)
    # Face as deliberately placed pixel blocks, no raster font or game asset.
    d.rectangle((*pt(12,7),*pt(20,15)),fill=1)
    d.rectangle((*pt(13,8),*pt(19,14)),fill=skin[1])
    d.line([pt(13,9),pt(13,13)],fill=skin[2])
    if direction=='back':
        d.rectangle((*pt(12,7),*pt(20,13)),fill=10 if who=='nilo' else 8)
    else:
        eye_x=18 if direction!='left' else 13
        d.point(pt(eye_x,11),fill=1)
        if direction=='front': d.point(pt(14,11),fill=1)
        d.point(pt(17,14),fill=9)
    if who=='nilo':
        d.polygon([pt(11,8),pt(12,4),pt(15,6),pt(17,3),pt(18,6),pt(21,5),pt(20,10),pt(18,8)],fill=10)
        d.line([pt(12,7),pt(15,7),pt(17,5),pt(18,7),pt(20,6)],fill=34)
        # Sword belongs to the back hand and cannot intersect the face.
        ex,ey=armend
        tip=(ex+5,ey-6) if pose=='attack' else (ex+3,ey+9)
        d.line([armend,tip],fill=1,width=3);d.line([armend,tip],fill=24,width=1)
        d.line([(ex-2,ey),(ex+2,ey+1)],fill=12,width=2)
        shield=[pt(5,20),pt(12,20),pt(12,29),pt(8,29),pt(5,26)]
        d.polygon(shield,fill=1);d.polygon([pt(6,21),pt(11,21),pt(11,27),pt(8,27),pt(6,25)],fill=22)
        d.line([pt(7,22),pt(10,22),pt(10,25)],fill=24)
    elif who=='salvia':
        d.polygon([pt(10,10),pt(11,5),pt(16,2),pt(22,7),pt(22,16),pt(19,13),pt(18,8),pt(13,8),pt(12,13)],fill=3)
        d.point(pt(12,16),fill=14);d.point(pt(14,17),fill=14);d.point(pt(16,16),fill=14)
        d.line([pt(18,8),pt(20,13)],fill=14)
    elif who=='iara':
        d.arc((23+ox,12+oy,30+ox,29+oy),270,90,fill=12,width=2)
        d.line([(27+ox,12+oy),(27+ox,29+oy)],fill=14)
        d.line([pt(20,8),pt(21,20)],fill=8,width=2)
    elif who=='bren':
        d.line([pt(26,12),pt(26,34)],fill=10,width=2)
        d.line([pt(26,14),pt(23,9)],fill=10,width=2)
        d.line([pt(26,14),pt(29,9)],fill=10,width=2)
        d.rectangle((*pt(25,10),*pt(27,12)),fill=28)
    elif who=='ada':
        d.rectangle((*pt(11,6),*pt(20,8)),fill=12)
        d.rectangle((*pt(12,20),*pt(19,27)),fill=14)
    return im


def paste_sprite(dst, src, x,y):
    mask=Image.frombytes('L',src.size,bytes(255 if p else 0 for p in src.tobytes()))
    dst.paste(src,(x,y),mask)


def portraits():
    sheet=canvas(4*32,5*32)
    for row,who in enumerate(('nilo','ada','salvia','iara','bren')):
        for col,emotion in enumerate(('neutral','determined','worried','surprised')):
            im=canvas(32,32,25);d=ImageDraw.Draw(im)
            d.polygon([(4,31),(5,24),(11,20),(22,20),(28,27),(29,31)],fill=22 if who=='nilo' else 3 if who=='salvia' else 18)
            d.polygon([(10,9),(14,5),(22,7),(25,13),(23,23),(18,26),(12,22),(9,15)],fill=1)
            d.polygon([(11,10),(15,7),(21,9),(23,14),(21,22),(17,24),(12,20)],fill=11)
            d.line([(12,11),(12,17),(15,21)],fill=12,width=2)
            hair=34 if who=='nilo' else 8
            d.polygon([(8,13),(9,6),(12,3),(15,6),(19,2),(21,6),(25,5),(24,13),(21,9),(17,8),(13,10),(11,15)],fill=hair)
            if who=='salvia':
                d.polygon([(6,19),(7,7),(15,1),(23,3),(28,13),(26,25),(23,19),(23,10),(16,7),(11,11),(10,21)],fill=3)
                d.line([(23,10),(25,19)],fill=14,width=2)
            elif who=='ada':
                d.polygon([(8,10),(10,5),(22,5),(25,10),(21,9),(12,9)],fill=12)
                d.line([(9,9),(7,16)],fill=13,width=2)
            elif who=='iara':
                d.line([(23,8),(26,15),(25,25)],fill=8,width=3)
                d.point((25,24),fill=12)
            for ex,ey in ((14,14),(21,15)):
                d.line([(ex,ey),(ex+1,ey)],fill=1)
            if emotion=='determined':
                d.line([(13,11),(16,12)],fill=8);d.line([(20,13),(23,12)],fill=8)
                d.line([(17,21),(20,21)],fill=8)
            elif emotion=='worried':
                d.line([(13,12),(16,10)],fill=8);d.line([(20,11),(23,13)],fill=8)
                d.line([(17,22),(19,21),(21,22)],fill=8)
            elif emotion=='surprised':
                d.line([(13,10),(16,10)],fill=8);d.line([(20,11),(23,11)],fill=8)
                d.ellipse((18,20,20,23),fill=8)
            else: d.line([(17,21),(19,22),(21,21)],fill=8)
            paste_sprite(sheet,im,col*32,row*32)
    save(sheet,'portraits.png')
    write('portraits.json',{'cell':[32,32],'rows':['nilo','ada','salvia','iara','bren'],'columns':['neutral','determined','worried','surprised']})
    return sheet


def tree(d,x,y,scale=1):
    def poly(points,col): d.polygon([(x+a*scale,y+b*scale) for a,b in points],fill=col)
    poly([(-3,0),(3,0),(5,-30),(1,-44),(-4,-30)],9)
    poly([(-2,-3),(0,-4),(1,-34),(-1,-35)],11)
    for yy,ww in ((-46,18),(-36,24),(-26,21)):
        poly([(-ww,yy+12),(-ww+4,yy+1),(-6,yy-4),(1,yy-8),(ww-2,yy),(ww,yy+13),(7,yy+17),(-5,yy+15)],16)
        poly([(-ww+3,yy+6),(-10,yy-2),(0,yy-5),(ww-5,yy+1),(9,yy+8),(-8,yy+9)],17)
        poly([(-ww+5,yy+5),(-8,yy-1),(-1,yy-3),(4,yy),(0,yy+5)],18)


def environment(kind):
    im=canvas(320,180,25);d=ImageDraw.Draw(im)
    # Ordered dither, never an RGB gradient.
    for y in range(65):
        for x in range(320):
            if CFG['bayer4'][y%4][x%4] < y/65*16: im.putpixel((x,y),26)
    d.polygon([(0,78),(35,59),(73,70),(103,43),(133,67),(175,33),(210,62),(248,24),(281,51),(319,42),(319,100),(0,100)],fill=21)
    if kind=='village':
        d.rectangle((0,83,319,179),fill=17)
        d.polygon([(0,141),(127,102),(193,104),(320,129),(320,144),(175,117),(133,117),(0,155)],fill=11)
        d.rectangle((0,153,319,169),fill=26); d.line([(0,156),(319,156)],fill=27)
        for hx,hy in ((12,81),(91,68),(194,76),(254,90)):
            d.rectangle((hx,hy,hx+49,hy+43),fill=1)
            d.rectangle((hx+2,hy+2,hx+47,hy+40),fill=23)
            for yy in range(hy+8,hy+40,8): d.line([(hx+2,yy),(hx+47,yy)],fill=22)
            d.polygon([(hx-5,hy+2),(hx+24,hy-23),(hx+55,hy+2)],fill=9)
            for yy in range(hy-17,hy+1,5):
                span=round((yy-(hy-23))*1.2)
                d.line([(hx+24-span,yy),(hx+24+span,yy)],fill=10 if yy%2 else 11,width=2)
            d.rectangle((hx+17,hy+18,hx+29,hy+40),fill=8)
            d.rectangle((hx+19,hy+20,hx+27,hy+39),fill=10)
            d.line([(hx+19,hy+29),(hx+27,hy+29)],fill=12)
            d.point((hx+26,hy+31),fill=13)
            d.rectangle((hx+34,hy+10,hx+43,hy+20),fill=25)
            d.line([(hx+38,hy+10),(hx+38,hy+20)],fill=14)
        d.polygon([(137,154),(160,148),(183,154),(183,167),(137,167)],fill=9)
        for xx in range(140,182,6): d.line([(xx,155),(xx,165)],fill=12,width=2)
        d.regular_polygon((220,145,18),8,rotation=22.5,fill=9,outline=12)
        for a in range(8):
            d.line([(220,145),(220+round(16*math.cos(a*math.pi/4)),145+round(16*math.sin(a*math.pi/4)))],fill=12,width=2)
        d.ellipse((216,141,224,149),fill=13)
    elif kind=='forest':
        d.rectangle((0,83,319,179),fill=16)
        for x in range(-10,340,27): tree(d,x,113,1)
        d.polygon([(0,152),(92,126),(213,135),(320,121),(320,146),(216,158),(97,149),(0,173)],fill=9)
        for x,y in ((30,128),(112,116),(230,118),(298,124)): tree(d,x,y,1.3)
        for x,y in ((6,175),(314,179)): tree(d,x,y,2)
        for x in range(12,311,19):
            y=160+(x*7%13)
            d.line([(x,y),(x+3,y-5),(x+5,y)],fill=18)
        d.rectangle((246,131,268,147),fill=1);d.rectangle((248,133,266,145),fill=10)
        d.rectangle((249,134,265,137),fill=12);d.rectangle((256,137,259,142),fill=13)
    else:
        d.polygon([(0,179),(25,81),(73,63),(112,19),(158,0),(205,28),(245,51),(288,82),(319,174)],fill=2)
        for a in range(7):
            x=25+a*42
            d.polygon([(x,125),(x+17,55+(a*13)%25),(x+35,116),(x+23,161)],fill=3 if a%2 else 4)
        d.polygon([(92,179),(92,86),(105,66),(157,50),(211,66),(226,89),(226,179)],fill=1)
        d.polygon([(100,179),(100,89),(112,72),(157,58),(207,74),(218,91),(218,179)],fill=22)
        d.rectangle((116,92,202,179),fill=8)
        for x in (116,160):
            d.rectangle((x,94,x+41,178),fill=9)
            d.rectangle((x+3,98,x+37,173),outline=11,width=2)
            d.rectangle((x+7,102,x+33,139),fill=10)
            d.rectangle((x+7,146,x+33,169),fill=10)
            for y in (99,171): d.rectangle((x+3,y,x+5,y+2),fill=13)
        for x,y in ((133,84),(160,74),(187,84)):
            d.ellipse((x-5,y-5,x+5,y+5),fill=1);d.ellipse((x-3,y-3,x+3,y+3),fill=12)
        d.line([(159,94),(159,178)],fill=30,width=2)
        d.line([(160,94),(160,178)],fill=31)
        d.polygon([(151,56),(156,34),(148,29),(164,10),(160,33),(167,38),(159,58)],fill=30)
    save(im,f'environments/{kind}.png')
    return im


def build():
    OUT.mkdir(exist_ok=True)
    atlas=canvas(8*32,4*40); frames=[]
    specs=[(dire,p,'walk') for dire in ('front','right','back','left') for p in range(4)]
    specs += [('right',p,'attack') for p in range(6)]
    specs += [('front',0,'idle'),('front',1,'idle'),('front',0,'guard'),('front',1,'guard'),('right',0,'recoil'),('right',1,'recoil'),('front',0,'kneel'),('front',1,'kneel')]
    for i,(dire,p,pose) in enumerate(specs):
        x=i%8*32;y=i//8*40
        paste_sprite(atlas,hero(dire,p,pose),x,y)
        frames.append({'id':f'{pose}-{dire}-{p}','rect':[x,y,32,40],'origin':[16,35],'fps':8 if pose=='walk' else 12})
    save(atlas,'sprites/nilo.png',True);write('sprites/nilo.json',{'version':'v1','frames':frames})
    party=canvas(4*32,40)
    for i,who in enumerate(('ada','iara','bren','salvia')): paste_sprite(party,hero(who=who,pose='idle'),i*32,0)
    save(party,'sprites/party.png',True);write('sprites/party.json',{'cell':[32,40],'columns':['ada','iara','bren','salvia'],'state':'identity-models-only'})
    enemy=canvas(4*40,2*32);d=ImageDraw.Draw(enemy)
    for row in range(2):
        for f in range(4):
            x=f*40;y=row*32
            if row==0:
                d.ellipse((x+7,y+10,x+32,y+25),fill=1)
                d.ellipse((x+9,y+11,x+30,y+23),fill=9)
                for xx in (10,16,22): d.polygon([(x+xx,y+13),(x+xx+2,y+7),(x+xx+7,y+10),(x+xx+5,y+16)],fill=17)
                for xx in (11,27):
                    d.line([(x+xx,y+23),(x+xx+(f%2)*2,y+28)],fill=8,width=3)
                d.rectangle((x+29,y+15,x+35,y+21),fill=10)
                d.point((x+33,y+16),fill=13)
                for xx in (29,33):
                    d.line([(x+xx,y+14),(x+xx-1,y+8),(x+xx+2,y+5)],fill=12,width=1)
            else:
                for xx in (8,28):
                    for yy in (12,18,24): d.line([(x+20,y+18),(x+xx,y+yy)],fill=22,width=2)
                d.polygon([(x+20,y+5),(x+30,y+14),(x+26,y+25),(x+13,y+25),(x+9,y+15)],fill=1)
                d.polygon([(x+20,y+7),(x+27,y+14),(x+24,y+23),(x+14,y+22),(x+12,y+15)],fill=27)
                d.polygon([(x+20,y+8),(x+24,y+14),(x+20,y+19),(x+15,y+15)],fill=28 if f!=3 else 15)
                d.point((x+14,y+22),fill=13);d.point((x+23,y+22),fill=13)
    save(enemy,'sprites/enemies.png',True);write('sprites/enemies.json',{'cell':[40,32],'rows':['taludim','lascario'],'columns':['idle-a','idle-b','windup','hit'],'note':'Combat displacement and HP logic not baked into atlas.'})
    portrait=portraits()
    ui=canvas(160,64,25);d=ImageDraw.Draw(ui)
    for y,c,fill in ((6,30,0.85),(20,27,0.7),(34,12,0.4)):
        d.rectangle((5,y,117,y+9),fill=1);d.rectangle((6,y+1,116,y+8),fill=24)
        d.rectangle((8,y+3,114,y+6),fill=21);d.rectangle((8,y+3,8+int(106*fill),y+6),fill=c)
    for x in (6,30,54,78,102,126):
        d.rectangle((x,48,x+19,62),fill=1);d.rectangle((x+1,49,x+18,61),outline=24,width=1)
    d.polygon([(10,53),(14,50),(19,53),(17,59),(12,59)],fill=12)
    d.line([(35,52),(43,59)],fill=24,width=2)
    d.polygon([(60,59),(62,51),(67,54),(65,59)],fill=13)
    save(ui,'ui.png')
    fx=canvas(8*32,32);d=ImageDraw.Draw(fx)
    for f in range(8):
        x=f*32
        d.arc((x+4,3,x+27,28),210+f*12,285+f*12,fill=14,width=2)
        for k in range(4):
            px=x+16+round((4+f)*math.cos(k*math.pi/2+f));py=16+round((4+f)*math.sin(k*math.pi/2+f))
            d.rectangle((px,py,px+1,py+1),fill=13 if f<4 else 30)
    save(fx,'effects.png',True);write('effects.json',{'cell':[32,32],'frames':8,'type':'slash-and-indexed-particles','timing':'to-be-defined-by-events'})
    envs=[environment(k) for k in ('village','forest','gate')]
    sheet=canvas(1024,400,25)
    sheet.paste(atlas,(8,8));sheet.paste(party,(288,8));sheet.paste(portrait,(440,8));sheet.paste(enemy,(288,60));sheet.paste(ui,(288,136));sheet.paste(fx,(8,176))
    for i,im in enumerate(envs): sheet.paste(im,(8+i*336,212))
    # Each visible pixel is doubled exactly. No fractional downscales.
    save(sheet.resize((2048,800),Image.Resampling.NEAREST),'model-sheet.png')
    rows=[]
    for p in sorted(OUT.rglob('*')):
        if p.is_file() and p.name!='asset-manifest.json':
            info={'path':str(p.relative_to(HERE)).replace('\\','/'),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
            if p.suffix=='.png':
                with Image.open(p) as im: info.update(mode=im.mode,size=list(im.size))
            rows.append(info)
    write('asset-manifest.json',{'version':'vardelia-v1','status':'preproduction-assets-only','generator':'tools/build_resources.py','runtime':{'python':sys.version.split()[0],'Pillow':importlib.metadata.version('Pillow')},'files':rows,'limits':['No episode animation or final frames.','Future font, layered scenery, Fio and bosses still require implementation.']})
    print(f'{len(rows)} recursos autorais indexados; sem render de vídeo ou áudio.')


if __name__=='__main__': build()
