"""Original Part3 environments and mineral-animal rig; stage canonical identity."""
from pathlib import Path
import json,struct,hashlib,shutil,random,math
from PIL import Image,ImageDraw
E=Path(__file__).resolve().parents[1];S=E.parent;P=S/'parte-1';O=E/'assets/dungeon';I=E/'assets/identity'
O.mkdir(parents=True,exist_ok=True);I.mkdir(parents=True,exist_ok=True)
for n in ['portraits','fio','actors/nilo','actors/iara','actors/bren','actors/ada']:
    p=I/(n+'.px');p.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(P/'assets/v2'/(n+'.px'),p)
shutil.copyfile(P/'src/palette.json',E/'src/palette.json');shutil.copyfile(S/'recursos/rpg-core-v2.js',E/'src/core.js')
pal=json.loads((E/'src/palette.json').read_text())['colors'];pal+= [pal[0],pal[18],pal[11]]
palette=[int(h[i:i+2],16) for h in pal for i in (1,3,5)];palette+=[0]*(768-len(palette))
files=[]
def save(im,n):
    im.putpalette(palette);im.save(O/(n+'.png'));(O/(n+'.px')).write_bytes(struct.pack('<HH',*im.size)+im.tobytes())
    for ext in ['png','px']:
        p=O/(n+'.'+ext);files.append({'path':p.relative_to(E).as_posix(),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
def block(d,x,y,w,h,c=22):
    d.rectangle((x,y,x+w-1,y+h-1),fill=1);d.rectangle((x+1,y+1,x+w-2,y+h-2),fill=c);d.line((x+2,y+1,x+w-3,y+1),fill=23 if c<23 else 24);d.line((x+w-2,y+3,x+w-2,y+h-2),fill=21)
def house(d,x,y,w,h):
    d.rectangle((x,y,x+w,y+h),fill=9);d.rectangle((x+2,y+2,x+w-2,y+h-1),fill=7)
    for xx in (x+2,x+w//2,x+w-3):d.rectangle((xx,y,xx+3,y+h),fill=8);d.line((xx+1,y+2,xx+1,y+h-2),fill=11)
    d.line((x+5,y+5,x+w//2,y+h//2),fill=9,width=2);d.line((x+w-4,y+5,x+w//2,y+h//2),fill=9,width=2)
    d.polygon([(x-8,y+1),(x+w//2,y-34),(x+w+8,y+1)],fill=1);d.polygon([(x-5,y-1),(x+w//2,y-30),(x+w+5,y-1)],fill=29)
    for yy in range(y-24,y,5):
        frac=(y-yy)/30;ww=int(w/2*(1-frac))+5;cx=x+w//2;d.line((cx-ww,yy,cx+ww,yy),fill=31 if yy%2 else 30)
    for xx in (x+8,x+w-18):
        d.rectangle((xx,y+14,xx+10,y+31),fill=8);d.rectangle((xx+2,y+16,xx+8,y+29),fill=13);d.line((xx+5,y+16,xx+5,y+29),fill=9);d.line((xx+2,y+23,xx+8,y+23),fill=9)
    for yy in (y+39,y+h-6):d.rectangle((x,yy,x+w,yy+3),fill=9);d.line((x+2,yy,x+w-2,yy),fill=11)
    d.line((x+4,y+h-9,x+w//2-3,y+43),fill=9,width=3);d.line((x+w//2+5,y+43,x+w-5,y+h-8),fill=9,width=3)
    d.rectangle((x+w//2-6,y+h-26,x+w//2+8,y+h),fill=8)
    for xx in (x+8,x+w-18):
        d.rectangle((xx-2,y+31,xx+12,y+35),fill=9);d.line((xx-1,y+31,xx+11,y+31),fill=11)
        for j in range(4):d.rectangle((xx+j*3,y+28,xx+j*3+2,y+31),fill=18);d.point((xx+j*3+1,y+27),fill=31)
        d.line((xx-3,y+15,xx-3,y+30),fill=11);d.line((xx+13,y+15,xx+13,y+30),fill=11)
    for yy in range(y-22,y-1,5):
        ww=int(w/2*(1-(y-yy)/30))+4
        for xx in range(x+w//2-ww+3,x+w//2+ww,9):d.line((xx,yy,xx+2,yy+3),fill=8)
    d.line((x-4,y+2,x+w+4,y+2),fill=11,width=2)
for name in ['chamber','elevated','confluence','village']:
    rng=random.Random({'chamber':6381,'elevated':7409,'confluence':486,'village':1025}[name]);im=Image.new('P',(260,420),1);d=ImageDraw.Draw(im)
    if name=='chamber':
        for row,y in enumerate(range(-12,190,19)):
            for x in range(-20+(row%2)*19,270,38):block(d,x,y,38,19,3)
        # Deep domed grotto; this is not the three-window wall fromP2.
        d.ellipse((29,-25,228,169),fill=21);d.ellipse((37,-19,220,164),fill=4);d.ellipse((43,-14,214,162),fill=1)
        d.rectangle((42,80,215,167),fill=1)
        for j in range(11):
            x=45+j*16;y=math.floor(8+18*abs(j-5)/5);d.polygon([(x,y),(x+7,y+5),(x+4,y+25+rng.randrange(14))],fill=2)
        for x,y in [(55,102),(86,113),(118,96),(155,111),(190,97)]:
            d.polygon([(x-6,165),(x-2,y),(x+2,y-9),(x+6,165)],fill=2);d.line((x-2,y,x+2,y+20),fill=3)
        for x in (18,231):
            d.rectangle((x-9,4,x+8,196),fill=1);d.rectangle((x-6,4,x+5,194),fill=9);d.line((x-5,7,x-5,190),fill=12)
            for y in (28,72,116,162):block(d,x-12,y,25,7,21)
        d.rectangle((0,166,259,419),fill=21)
        for row,y in enumerate(range(166,420,20)):
            for x in range(-20+(row%2)*21,280,42):block(d,x,y,42,20,22)
        for x0 in (20,207):
            d.polygon([(x0,166),(x0+14,166),(x0+35,419),(x0+3,419)],fill=1)
            d.polygon([(x0+3,168),(x0+11,168),(x0+30,419),(x0+6,419)],fill=25)
        for y in range(246,420,29):
            d.line((39,y,224,y),fill=8,width=5);d.line((39,y-2,224,y-2),fill=11)
        for j in range(20):
            x=rng.choice([rng.randrange(0,16),rng.randrange(242,258)]);y=rng.randrange(170,418);d.rectangle((x,y,x+6,y+3),fill=16);d.line((x+1,y,x+4,y-3),fill=18)
    elif name=='elevated':
        d.rectangle((0,0,259,419),fill=25)
        for y in range(0,420,18):
            for x in range((y//18%2)*20,260,40):block(d,x,y,40,18,21)
        for x,y in [(5,36),(78,5),(159,44),(230,12)]:
            d.rectangle((x,y,x+27,y+80),fill=1);d.rectangle((x+3,y+4,x+24,y+78),fill=2);d.polygon([(x+3,y+78),(x+12,y+42),(x+24,y+78)],fill=3)
        d.polygon([(0,181),(0,150),(68,150),(91,119),(259,119),(259,149),(103,149),(78,181)],fill=1)
        d.polygon([(0,177),(0,153),(70,153),(94,123),(259,123),(259,145),(101,145),(76,177)],fill=9)
        for j in range(6):block(d,38+j*9,155-j*6,15,9,22)
        for x in range(100,260,14):block(d,x,121,14,29,22)
        for x in (11,75,130,208,245):d.rectangle((x,172 if x<80 else 147,x+9,419),fill=1);d.line((x+2,174 if x<80 else 149,x+2,419),fill=22)
        d.rectangle((102,99,259,120),fill=1);d.rectangle((106,102,259,116),fill=25)
        d.rectangle((156,69,183,120),fill=8);block(d,154,69,31,7,23);d.rectangle((160,77,179,119),fill=21)
        for y in range(83,119,7):d.line((162,y,177,y),fill=24)
        d.line((167,83,167,72),fill=12,width=2);d.ellipse((162,66,173,76),outline=13,width=2)
        d.rectangle((0,272,259,315),fill=1);d.rectangle((0,279,259,307),fill=25);d.line((0,278,259,278),fill=12)
    elif name=='confluence':
        # Actual distributor seen from above: broad carved channels replace an arch silhouette.
        for row,y in enumerate(range(-6,420,18)):
            for x in range(-20+(row%2)*17,280,34):block(d,x,y,34,18,22 if row%3 else 21)
        for x,y in [(78,98),(130,83),(183,98)]:
            d.line((x,y+10,x,127,130,152),fill=8,width=13);d.line((x,y+10,x,127,130,152),fill=1,width=9);d.line((x,y+10,x,127,130,152),fill=25,width=5)
            d.ellipse((x-17,y-17,x+17,y+17),fill=1,outline=12,width=2);d.ellipse((x-14,y-14,x+14,y+14),fill=21)
        d.ellipse((113,135,147,169),fill=1,outline=12,width=2)
        d.rectangle((119,165,141,419),fill=8);d.rectangle((123,165,137,419),fill=25)
        for y in range(184,420,19):d.line((120,y,124,y+2),fill=12);d.line((138,y,141,y-2),fill=12)
        for x in (12,229):
            d.rectangle((x,5,x+18,419),fill=1);d.line((x+2,5,x+2,419),fill=11)
            for y in range(14,420,34):block(d,x+3,y,13,22,21)
        for j in range(45):
            x=rng.choice([rng.randrange(35,53),rng.randrange(211,228)]);y=rng.randrange(5,417);d.rectangle((x,y,x+5,y+2),fill=16);d.line((x+1,y,x+3,y-2),fill=18)
    else:
        # New view of the same village, after the water returns.
        d.rectangle((0,0,259,82),fill=27)
        d.polygon([(0,83),(21,50),(41,68),(65,35),(92,63),(117,44),(155,76),(188,46),(216,65),(244,38),(259,64),(259,119),(0,119)],fill=17)
        d.polygon([(0,100),(28,79),(64,87),(97,65),(129,86),(165,73),(195,91),(230,69),(259,83),(259,132),(0,132)],fill=18)
        d.rectangle((0,112,259,419),fill=19)
        for y in range(116,420,14):
            for x in range((y//14%2)*13,260,26):d.line((x,y,x+10,y),fill=18)
        house(d,78,105,35,36);house(d,121,104,39,37)
        house(d,-14,72,82,92);house(d,174,76,77,88)
        # Chipped stone plinths, a hanging mill sign and firewood under the eaves.
        for x in (-14,174):
            for yy in (148,157):
                for xx in range(x,x+79,13):block(d,xx,yy,13,8,11)
        d.line((173,94,163,94,163,110),fill=8,width=2);d.rectangle((157,107,170,119),fill=9);d.rectangle((159,109,168,117),fill=12);d.line((161,112,166,114),fill=8)
        for yy in (143,150):
            for xx in range(4,31,7):d.ellipse((xx,yy,xx+6,yy+5),fill=8);d.ellipse((xx+1,yy+1,xx+5,yy+4),fill=11);d.point((xx+3,yy+2),fill=9)
        d.rectangle((4,161,259,212),fill=8);d.rectangle((5,162,259,166),fill=13)
        for row,y in enumerate(range(166,211,10)):
            for x in range(-15+(row%2)*12,270,24):block(d,x,y,24,10,11)
        d.ellipse((81,173,134,233),fill=1);d.rectangle((84,195,132,235),fill=1)
        d.rectangle((0,214,259,255),fill=1);d.rectangle((0,218,259,250),fill=26)
        d.line((0,213,259,213),fill=12);d.line((0,254,259,254),fill=8,width=3)
        # Mill feeder and foreground vegetable beds are continuous below dialogue.
        d.rectangle((158,131,174,218),fill=8);d.rectangle((161,131,171,220),fill=27)
        d.polygon([(92,256),(115,256),(161,420),(116,420)],fill=11)
        for y in range(264,420,15):
            left=92+int((y-256)*.15);right=115+int((y-256)*.28)
            for xx in range(left,right,10):d.line((xx,y,xx+7,y-1),fill=14);d.line((xx+1,y+4,xx+7,y+3),fill=9)
        for x in range(10,260,35):
            for y in (285,335,385):
                if 89<x<163:continue
                d.rectangle((x,y,x+27,y+18),fill=9)
                for xx in range(x+3,x+26,6):d.ellipse((xx,y-2,xx+5,y+7),fill=17);d.line((xx+2,y,xx+3,y+5),fill=20)
        for x,y in [(15,284),(231,294)]:
            d.rectangle((x-3,y+3,x+3,y+47),fill=8);d.line((x-1,y+12,x,y+44),fill=11)
            for dx,dy,r in [(-16,0,15),(14,-3,17),(0,-18,20),(0,4,20),(-14,-16,12),(17,-18,13)]:
                d.ellipse((x+dx-r,y+dy-r,x+dx+r,y+dy+r),fill=16);d.ellipse((x+dx-r+2,y+dy-r,x+dx+r-2,y+dy+r-3),fill=17)
                d.arc((x+dx-r+3,y+dy-r+1,x+dx+r-5,y+dy+r-5),190,290,fill=19,width=3)
        for j in range(35):
            x=rng.randrange(10,248);y=rng.choice([rng.randrange(126,151),rng.randrange(260,271)])
            if 87<x<158:continue
            d.line((x,y,x+1,y-4),fill=17);d.point((x+1,y-4),fill=13 if j%2 else 31)
        for x in (19,239):
            d.rectangle((x,108,x+6,159),fill=8);d.line((x+1,110,x+1,158),fill=11);d.rectangle((x-3,106,x+10,110),fill=12)
        d.line((82,162,153,162),fill=14,width=3)
    save(im,name)
# A reusable new animal rig, four stepped breathing/leg positions, no commercial silhouette.
sheet=Image.new('P',(512,96),255)
for f in range(4):
    a=Image.new('P',(128,96),255);d=ImageDraw.Draw(a);bob=[0,-1,-2,-1][f]
    d.polygon([(2,69),(20,55),(28,65),(18,78)],fill=1);d.polygon([(4,69),(20,60),(22,68),(15,74)],fill=22)
    for j in range(3):
        x=25+j*26;z=(f+j)%2;d.polygon([(x-3,65),(x+4,63),(x+9,79+z),(x+6,85),(x-2,85)],fill=1);d.polygon([(x-1,66),(x+3,66),(x+6,79),(x+3,82),(x,81)],fill=21)
    d.polygon([(13,59+bob),(32,43+bob),(80,43+bob),(107,58+bob),(110,72+bob),(84,80),(30,78)],fill=1)
    d.polygon([(17,59+bob),(34,47+bob),(78,47+bob),(104,60+bob),(106,70+bob),(80,76),(32,74)],fill=22)
    for j in range(3):
        x=30+j*26;y=47+bob+(1 if j!=1 else -5)
        pts=[(x-19,y+16),(x-18,y-8),(x-9,y-24),(x+5,y-29),(x+18,y-15),(x+20,y+10),(x+12,y+21)]
        d.polygon(pts,fill=1);d.polygon([(xx+(1 if xx<x else -1),yy+1) for xx,yy in pts],fill=21)
        d.line((x-16,y+12,x-15,y-7,x-7,y-21,x+4,y-25,x+14,y-13),fill=24,width=2)
        d.polygon([(x-9,y+12),(x-9,y-5),(x-2,y-17),(x+7,y-9),(x+12,y+10),(x+6,y+15)],fill=1)
        d.line((x-7,y+9,x-6,y-4,x,y-12),fill=9,width=2);d.line((x+2,y-11,x+8,y+10),fill=12)
        d.line((x-14,y+18,x-6,y+21,x+7,y+18),fill=23)
        for yy in range(y-6,y+10,5):d.line((x-5,yy,x+5,yy+2),fill=29)
    for j in range(3):
        x=31+j*26;z=(f+j+1)%2;d.polygon([(x-5,70),(x+4,69),(x+7,84+z),(x+2,91),(x-8,91)],fill=1);d.polygon([(x-3,72),(x+2,71),(x+4,83),(x,88),(x-5,88)],fill=23);d.line((x-2,74,x-1,84),fill=24)
    d.polygon([(101,58+bob),(113,55+bob),(123,63+bob),(125,72+bob),(118,78+bob),(105,75+bob)],fill=1)
    d.polygon([(104,60+bob),(113,58+bob),(121,64+bob),(122,70+bob),(117,74+bob),(107,72+bob)],fill=23);d.line((110,61+bob,118,64+bob),fill=24)
    d.rectangle((116,65+bob,119,66+bob),fill=1);d.point((117,65+bob),fill=13);d.line((119,72+bob,122,72+bob),fill=21)
    sheet.paste(a,(f*128,0))
save(sheet,'ressonante')
# Inspection-only model sheet: canonical expressions/poses plus the newly drawn rig.
def px(p):
    b=p.read_bytes();w,h=struct.unpack('<HH',b[:4]);im=Image.frombytes('P',(w,h),b[4:]);im.putpalette(palette);return im.convert('RGB')
ms=Image.new('RGB',(768,400),pal[0]);d=ImageDraw.Draw(ms)
for row,n in enumerate(['nilo','iara','bren','ada']):
    im=px(I/f'actors/{n}.px')
    for k,idx in enumerate([0,8,12,16,24,26,28]):
        tile=im.crop((idx%8*48,idx//8*48,idx%8*48+48,idx//8*48+48));ms.paste(tile.resize((72,72),Image.Resampling.NEAREST),(k*72,row*76))
    d.text((515,row*76+20),n,fill='white')
boss=sheet.convert('RGB');ms.paste(boss,(0,304));ms.save(O/'model-sheet.png')
for p in [O/'model-sheet.png',*sorted(I.rglob('*.px'))]:files.append({'path':p.relative_to(E).as_posix(),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(O/'manifest.json').write_text(json.dumps({'original':True,'version':'parte3-original','files':files,'runtime':'Python3.11,Pillow13;indexed original palette;no remote images','reused':'Only canonical identity and generic core; all environments/new animal rig authored forPart3'},indent=2),encoding='utf-8')
print('4 vistas novas da câmara/canal/confluência/vila,rig mineral4poses e model sheet;4atores/Fio/retratosv2 preservados.')
