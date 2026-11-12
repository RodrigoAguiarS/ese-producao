"""New indexed dungeon environments; stage only series identity and generic core."""
from pathlib import Path
import json,struct,hashlib,shutil,random
from PIL import Image,ImageDraw
E=Path(__file__).resolve().parents[1];S=E.parent;P=S/'parte-1'
O=E/'assets/dungeon';O.mkdir(parents=True,exist_ok=True)
I=E/'assets/identity';I.mkdir(parents=True,exist_ok=True)
for name in ['portraits','fio','actors/nilo','actors/iara','actors/bren']:
    dst=I/(name+'.px');dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(P/'assets/v2'/(name+'.px'),dst)
shutil.copyfile(P/'src/palette.json',E/'src/palette.json');shutil.copyfile(S/'recursos/rpg-core.js',E/'src/core.js')
pal=json.loads((E/'src/palette.json').read_text())['colors'];palette=[int(h[i:i+2],16) for h in pal for i in (1,3,5)]+[0]*(768-96)
files=[]
def save(im,name):
    im.putpalette(palette);im.save(O/(name+'.png'))
    (O/(name+'.px')).write_bytes(struct.pack('<HH',*im.size)+im.tobytes())
    for ext in ['png','px']:
        p=O/(name+'.'+ext);files.append({'path':str(p.relative_to(E)).replace('\\','/'),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
def block(d,x,y,w,h,col=22):
    d.rectangle((x,y,x+w-1,y+h-1),fill=1);d.rectangle((x+1,y+1,x+w-2,y+h-2),fill=col)
    d.line((x+2,y+1,x+w-3,y+1),fill=min(col+1,24));d.line((x+1,y+2,x+1,y+h-3),fill=23 if col==22 else col)
    d.line((x+3,y+h-2,x+w-2,y+h-2),fill=21)
def arch(d,x,y,w,h):
    # Voussoirs with alternating shaded masonry, opening keeps depth.
    d.rounded_rectangle((x-5,y-5,x+w+5,y+h),radius=w//2+4,fill=21)
    d.rounded_rectangle((x-3,y-3,x+w+3,y+h),radius=w//2+2,fill=23)
    d.rounded_rectangle((x,y,x+w,y+h),radius=w//2,fill=1)
    d.rectangle((x,y+w//2,x+w,y+h),fill=1)
    for yy in range(y+w//2,y+h,13):
        d.line((x-4,yy,x,yy),fill=1);d.line((x+w,yy,x+w+4,yy),fill=1)
    for xx in range(x+3,x+w,9):d.line((xx,y-2,xx+(w//2-(xx-x))//4,y+6),fill=21)
    d.line((x+4,y+w//2,x+4,y+h),fill=2);d.line((x+w-3,y+w//2,x+w-3,y+h),fill=0)
for name in ['gallery','cistern','sanctum']:
    rng=random.Random({'gallery':811,'cistern':914,'sanctum':331}[name]);im=Image.new('P',(240,420),1);d=ImageDraw.Draw(im)
    if name!='cistern':
        for row,y in enumerate(range(-10,151,14)):
            for x in range(-28+(row%2)*14,250,28):block(d,x,y,28,14,21 if row%4==0 else 22)
        for x in (18,101,184):
            arch(d,x,22,37,106)
            d.rectangle((x+9,63,x+28,123),fill=25)
            d.polygon([(x+9,63),(x+28,71),(x+28,123),(x+9,123)],fill=26)
            for yy in range(80,120,10):d.line((x+10,yy,x+26,yy-3),fill=27)
            d.rectangle((x+12,71,x+16,124),fill=1);d.rectangle((x+22,67,x+24,124),fill=1)
        for x in (-4,75,158,235):
            d.rectangle((x-5,5,x+8,145),fill=1);d.rectangle((x-3,5,x+6,144),fill=21);d.line((x-2,8,x-2,143),fill=24)
            for yy in (8,25,126,140):block(d,x-7,yy,19,6,23)
        d.rectangle((0,142,239,419),fill=21)
        for row,y in enumerate(range(143,420,17)):
            for x in range(-20+(row%2)*18,250,36):
                block(d,x,y,36,17,22 if row%3 else 21)
                if rng.random()<.22:d.line((x+17,y+2,x+20,y+7,x+17,y+11),fill=21)
        # Embedded water race, brass riveted edging and repeating arch reflection.
        for x in (28,183):
            d.rectangle((x,145,x+22,419),fill=1);d.rectangle((x+3,146,x+19,419),fill=25)
            d.line((x-1,145,x-1,419),fill=12);d.line((x+23,145,x+23,419),fill=9)
            for yy in range(150,420,10):
                d.line((x+6,yy,x+13,yy),fill=27);d.line((x+11,yy+3,x+18,yy+3),fill=26);d.point((x-1,yy+3),fill=14)
        for _ in range(55):
            x=rng.choice([rng.randrange(0,24),rng.randrange(211,239)]);y=rng.randrange(133,410)
            d.rectangle((x,y,x+4,y+2),fill=16);d.rectangle((x+1,y-1,x+2,y+1),fill=18)
        # Foreground balustrade leaves bottom as a continuous world, never a matte.
        for yy in (290,381):
            d.rectangle((0,yy,239,yy+6),fill=8);d.line((0,yy,239,yy),fill=11)
            for x in range(7,240,19):d.rectangle((x,yy+7,x+5,yy+35),fill=1);d.line((x,yy+7,x,yy+34),fill=9)
        if name=='sanctum':
            d.rectangle((56,18,174,132),fill=2)
            for y in range(19,132,16):
                for x in range(56+(y//16%2)*15,174,30):block(d,x,y,30,16,3)
            # Three curved ducts terminating in sockets, not borrowed runes.
            for x,y in [(78,57),(114,39),(150,57)]:
                d.ellipse((x-11,y-11,x+11,y+11),outline=9,width=3);d.ellipse((x-7,y-7,x+7,y+7),outline=12,width=1)
                d.line((x,y+11,x,102,114,121),fill=9,width=3)
            for yy in (18,128):d.line((55,yy,176,yy),fill=11,width=2)
    else:
        # Overhead sluice chamber with a real broken L gangway; new geography.
        d.rectangle((0,0,239,419),fill=25)
        for y in range(0,420,12):
            for x in range((y//12%2)*8,240,24):d.line((x,y,x+12,y),fill=26);d.line((x+4,y+2,x+17,y+2),fill=27)
        for x0,x1 in ((0,52),(171,239)):
            for y in range(0,420,16):
                for x in range(x0,x1,26):block(d,x,y,min(26,x1-x+1),16,22)
        d.rectangle((51,0,55,419),fill=11);d.rectangle((167,0,171,419),fill=9)
        for y in (22,121,268,365):
            block(d,43,y,17,25,23);block(d,164,y,17,25,21)
        for y in range(105,182,10):block(d,55,y,42,10,9)
        for x in range(93,168,10):block(d,x,151,10,31,10)
        d.rectangle((99,151,131,181),fill=25) # gap for the mechanism to span
        for x in (61,89,139,162):d.rectangle((x,150,x+2,182),fill=13)
        for x,y in [(17,140),(187,85),(189,168)]:
            block(d,x,y,27,14,8);d.rectangle((x+3,y+3,x+23,y+10),fill=12);d.line((x+6,y+5,x+20,y+8),fill=9)
        d.rectangle((20,59,30,87),fill=8);d.rectangle((21,61,28,84),fill=12)
        d.line((25,60,111,34,193,65),fill=11,width=2)
        for x in (107,188):d.ellipse((x-5,30 if x==107 else 59,x+5,40 if x==107 else 69),fill=1,outline=12)
    save(im,name)
for p in sorted(I.rglob('*.px')):files.append({'path':str(p.relative_to(E)).replace('\\','/'),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
manifest={'original':True,'seeded':True,'native':[240,420],'files':files,'reused_identity':[str(p.relative_to(E)).replace('\\','/') for p in sorted(I.rglob('*.px'))],'runtime':'Pillow13; indexed palette; no downloaded imagery'}
(O/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print('3 new indexed240x420 dungeon environments; 3series rigs/Fio/portraits staged without old scenes.')
