"""Vardelia v2: original layered, indexed RPG scenery and character rigs."""
from pathlib import Path
import hashlib
import json
import math
import random
from PIL import Image, ImageDraw

EP=Path(__file__).resolve().parents[1]
OUT=EP/'assets/v2'
CFG=json.loads((EP/'src/palette.json').read_text(encoding='utf-8'))
COL=[tuple(bytes.fromhex(x[1:])) for x in CFG['colors']]
COL += [COL[0],COL[18],COL[11]]
PAL=[v for c in COL for v in c]+[0]*(768-len(COL)*3)
T=255

def image(w,h,bg=T):
    a=Image.new('P',(w,h),bg);a.putpalette(PAL);return a
def save(a,name):
    p=OUT/name;p.parent.mkdir(parents=True,exist_ok=True)
    a.save(p,transparency=T)
    p.with_suffix('.px').write_bytes(a.width.to_bytes(2,'little')+a.height.to_bytes(2,'little')+a.tobytes())
def paste(a,b,x,y):
    m=Image.frombytes('L',b.size,bytes(0 if p==T else 255 for p in b.tobytes()))
    a.paste(b,(round(x),round(y)),m)
def line(d,a,b,c,w=1):d.line([a,b],fill=c,width=w)
def rng(x,y=0):return random.Random(x*971+y*547+7919)

def stone(d,box,c=22):
    x,y,w,h=box
    d.rectangle((x,y,x+w-1,y+h-1),fill=21)
    for j in range(0,h,5):
        for k in range(-6 if j%10 else 0,w,12):
            xx=x+k; yy=y+j
            x0,y0,x1,y1=max(x,xx+1),yy+1,min(x+w-1,xx+11),min(y+h-1,yy+4)
            if x1<x0 or y1<y0:continue
            d.rectangle((x0,y0,x1,y1),fill=c)
            if xx+2>=x and xx+9<x+w:line(d,(xx+2,yy+1),(xx+9,yy+1),23)

def ground(kind,w=640,h=180):
    a=image(w,h);d=ImageDraw.Draw(a)
    d.rectangle((0,80,w,h),fill=17 if kind=='village' else 16)
    for x in range(0,w,4):
        for y in range(84,h,4):
            r=rng(x,y)
            if r.random()<.35:
                c=r.choice([16,18,19] if kind=='village' else [17,18,9])
                d.line([(x,y),(x+2,y-1)],fill=c)
    # Walkable riverbank/clearing, with clustered dirt edges and stones.
    pts=[(0,120),(70,109),(145,116),(210,103),(280,117),(340,108),(410,114),(475,99),(550,113),(640,103),(640,143),(550,151),(475,137),(410,146),(340,140),(280,149),(210,137),(145,145),(70,137),(0,150)]
    d.polygon(pts,fill=9)
    d.line(pts[:10],fill=10,width=2)
    for x in range(4,w,7):
        r=rng(x,10);y=119+r.randrange(17)
        d.rectangle((x,y,x+r.randrange(2,5),y+1),fill=r.choice([10,11,8]))
    if kind=='village':
        d.rectangle((0,146,w,172),fill=25)
        d.rectangle((0,147,w,149),fill=22)
        d.rectangle((0,150,w,168),fill=26)
        d.line([(0,151),(w,151)],fill=27)
        for x in range(3,w,17):
            yy=154+rng(x,2).randrange(11)
            d.line([(x,yy),(x+7,yy)],fill=27)
            d.line([(x+3,yy+1),(x+10,yy+1)],fill=25)
        for y in (145,170):
            for x in range(0,w,13):
                d.rectangle((x,y,x+11,y+2),fill=22);d.point((x+1,y),fill=24)
        # Stone bridge with wood rail and arch shadow.
        stone(d,(286,140,48,37),22)
        d.ellipse((293,151,327,188),fill=25)
        for x in range(288,333,5):line(d,(x,134),(x,144),9,2)
        line(d,(286,133),(333,133),12,2)
    save(a,f'{kind}-ground.png');return a

def tree(size=1,seed=0,autumn=False):
    w=int(76*size);h=int(101*size)
    a=image(w,h);d=ImageDraw.Draw(a);rr=rng(seed,31)
    def p(x,y):return round(x*size),round(y*size)
    d.ellipse((*p(12,86),*p(65,98)),fill=16)
    d.polygon([p(31,50),p(45,50),p(46,83),p(58,94),p(39,89),p(19,94),p(30,82)],fill=8)
    d.polygon([p(32,52),p(39,53),p(36,86),p(28,90),p(33,80)],fill=10)
    line(d,p(33,59),p(34,81),11,max(1,round(size)))
    line(d,p(41,61),p(42,84),9,max(1,round(size)))
    ramps=[16,17,18,19] if not autumn else [8,9,10,12]
    # Interlocking leaf clusters form a rounded irregular crown, never triangles.
    centers=[(23,23,17),(39,14,19),(54,27,18),(17,40,15),(38,39,23),(58,43,15),(30,54,17),(47,54,16)]
    for cx,cy,r in centers:
        d.ellipse((*p(cx-r,cy-r),*p(cx+r,cy+r)),fill=ramps[0])
    for cx,cy,r in centers:
        d.ellipse((*p(cx-r+2,cy-r+1),*p(cx+r-2,cy+r-5)),fill=ramps[1])
        d.ellipse((*p(cx-r+4,cy-r+2),*p(cx+r-7,cy+r-10)),fill=ramps[2])
        for k in range(5):
            lx=cx+rr.randrange(-r+5,max(-r+6,r-5));ly=cy+rr.randrange(-r+4,3)
            d.line([p(lx,ly),p(lx+3,ly-1),p(lx+5,ly)],fill=ramps[3],width=max(1,round(size)))
    # Staggered shadow cuts articulate clusters and avoid smooth vector rims.
    for cx,cy,r in centers:
        line(d,p(cx+r-6,cy+7),p(cx+r-9,cy+11),ramps[0],max(1,round(size)))
    return a

def house(seed=0,w=79,h=84):
    a=image(w+16,h+10);d=ImageDraw.Draw(a);rr=rng(seed)
    roofh=31; wall_y=roofh; bottom=h
    d.polygon([(8,roofh),(w-8,roofh),(w-8,bottom),(12,bottom+4)],fill=8)
    d.polygon([(12,roofh),(w-17,roofh),(w-17,bottom),(12,bottom)],fill=14)
    d.polygon([(w-17,roofh),(w-8,roofh-5),(w-8,bottom-5),(w-17,bottom)],fill=11)
    stone(d,(12,bottom-13,w-29,13),22)
    for xx in (13,30,w-19):line(d,(xx,roofh),(xx,bottom-13),9,3)
    for yy in (roofh+6,roofh+26):line(d,(13,yy),(w-19,yy),9,2)
    line(d,(14,roofh+7),(29,roofh+25),10,2)
    line(d,(31,roofh+25),(w-20,roofh+7),10,2)
    # Overhung, three-plane tiled roof.
    d.polygon([(2,roofh+3),(w//2,0),(w+5,roofh-2),(w-14,roofh+9)],fill=8)
    d.polygon([(4,roofh+1),(w//2,2),(w-15,roofh+5)],fill=10)
    d.polygon([(w//2,2),(w+2,roofh-3),(w-15,roofh+5)],fill=9)
    for yy in range(8,roofh+2,4):
        left=round(w//2-(yy/roofh)*(w//2-4));right=round(w//2+(yy/roofh)*(w//2-15))
        line(d,(left,yy),(right,yy+3),11)
        for xx in range(left+3,right,7):
            line(d,(xx,yy),(xx-1,yy+3),9)
            if rr.random()<.65:d.point((xx+1,yy),fill=12)
    line(d,(3,roofh+2),(w-15,roofh+7),12,2)
    # Chimney, framed glazed panes, arch door, step, flowerbox.
    stone(d,(w-32,8,8,17),22);line(d,(w-33,8),(w-24,8),24,2)
    for xx in (19,45):
        d.rectangle((xx,roofh+14,xx+12,roofh+27),fill=8)
        d.rectangle((xx+2,roofh+16,xx+10,roofh+25),fill=26)
        line(d,(xx+6,roofh+16),(xx+6,roofh+25),13)
        line(d,(xx+2,roofh+21),(xx+10,roofh+21),13)
        d.rectangle((xx-2,roofh+13,xx,roofh+28),fill=10)
        d.rectangle((xx+12,roofh+13,xx+14,roofh+28),fill=10)
    dx=34;dy=bottom-32
    d.rectangle((dx,dy+5,dx+15,bottom-1),fill=8);d.ellipse((dx,dy,dx+15,dy+11),fill=8)
    d.rectangle((dx+2,dy+6,dx+13,bottom-2),fill=10)
    for xx in (dx+4,dx+8,dx+12):line(d,(xx,dy+6),(xx,bottom-2),9)
    for yy in (dy+12,bottom-7):line(d,(dx+2,yy),(dx+13,yy),12)
    d.point((dx+12,dy+16),fill=14)
    d.rectangle((dx-3,bottom,dx+19,bottom+3),fill=23)
    d.rectangle((17,roofh+29,33,roofh+32),fill=9)
    for xx in range(19,33,3):d.point((xx,roofh+27),fill=19);d.point((xx+1,roofh+26),fill=30)
    return a

def layers():
    sky=image(320,180,25);d=ImageDraw.Draw(sky)
    for y in range(96):
        c=26 if y>30 else 25
        for x in range(320):
            threshold=CFG['bayer4'][y%4][x%4]
            sky.putpixel((x,y),27 if y>58 and threshold<(y-58)/3 else c)
    # Structured clouds with dark undersides, no blur or alpha.
    for cx,cy in ((39,25),(181,14),(285,43)):
        d.polygon([(cx-24,cy+8),(cx-20,cy+4),(cx-10,cy+4),(cx-6,cy),(cx+9,cy),(cx+15,cy+5),(cx+24,cy+5),(cx+29,cy+9)],fill=23)
        line(d,(cx-17,cy+6),(cx+18,cy+6),24)
    save(sky,'sky.png')
    hills=image(640,180);d=ImageDraw.Draw(hills)
    d.polygon([(0,79),(34,58),(71,70),(122,34),(160,67),(198,49),(250,78),(303,45),(346,62),(392,26),(434,61),(480,48),(535,79),(590,32),(640,63),(640,150),(0,150)],fill=21)
    d.polygon([(0,94),(65,69),(103,87),(143,60),(199,86),(255,71),(310,95),(374,64),(436,89),(493,68),(547,92),(605,60),(640,77),(640,150),(0,150)],fill=16)
    for x in range(0,640,13):
        r=rng(x,8);y=89+r.randrange(13)
        d.polygon([(x-6,y+8),(x,y-9),(x+6,y+8)],fill=17)
    save(hills,'hills.png')
    vg=ground('village');vo=image(640,180);d=ImageDraw.Draw(vo)
    for x,y,seed in ((14,30,0),(116,15,1),(350,23,2),(461,10,3)):
        paste(vo,house(seed),x,y)
    paste(vo,tree(.65,4),90,27);paste(vo,tree(.6,5),552,39)
    # Foreground fencing, market canopy and barrels.
    for x in range(4,104,8):
        d.polygon([(x,138),(x+2,135),(x+4,138),(x+4,149),(x,149)],fill=9)
        line(d,(x+1,138),(x+1,147),12)
    line(d,(4,142),(104,142),11,2)
    for bx,by in ((220,115),(241,116),(424,121)):
        d.ellipse((bx,by-8,bx+11,by+5),fill=8);d.rectangle((bx+1,by-5,bx+10,by+3),fill=10)
        line(d,(bx+2,by-4),(bx+2,by+2),12)
        for yy in (by-4,by+2):line(d,(bx,yy),(bx+11,yy),22)
    for x in (202,253):line(d,(x,85),(x,121),9,2)
    d.polygon([(198,87),(210,71),(244,71),(258,87)],fill=8)
    for i in range(7):
        x=201+i*8
        d.polygon([(x,85),(210+(i*5),73),(215+i*5,73),(x+7,85),(x+7,90),(x+1,90)],fill=14 if i%2 else 30)
    stone(d,(205,113,49,7),9)
    for x in range(209,250,6):d.ellipse((x,107,x+4,112),fill=30 if x%3 else 19)
    # Waterwheel building's independent wheel is animated in the film.
    stone(d,(536,121,20,36),22);d.rectangle((537,117,555,123),fill=10)
    save(vo,'village-objects.png')
    fg=ground('forest');far=image(640,180);mid=image(640,180);front=image(640,180)
    for x in range(-30,660,43):paste(far,tree(.75,x),x,5+rng(x).randrange(18))
    for x in (-30,70,185,333,450,563):paste(mid,tree(1.0,x),x,22+rng(x).randrange(12))
    d=ImageDraw.Draw(mid)
    for x,y in ((50,124),(150,131),(252,119),(418,125),(530,119)):
        for k in range(5):
            line(d,(x,y),(x+(k-2)*4,y-9+abs(k-2)*2),18)
            line(d,(x+(k-2)*3,y-5),(x+(k-2)*4-3,y-8),19)
        for dx in (7,12):
            d.rectangle((x+dx,y-3,x+dx+1,y+2),fill=14)
            d.ellipse((x+dx-2,y-6,x+dx+3,y-2),fill=30)
    paste(front,tree(1.6,84),-81,41);paste(front,tree(1.6,97),578,38)
    save(far,'forest-far.png');save(mid,'forest-mid.png');save(front,'forest-front.png')
    # Clearing contains depth, ruins, roots and open space for animated actors.
    clearing=image(320,180);paste(clearing,sky,0,0);paste(clearing,hills,-93,0);paste(clearing,fg,-80,0)
    paste(clearing,far,-50,-9);paste(clearing,mid,-90,-8)
    d=ImageDraw.Draw(clearing)
    d.polygon([(39,122),(68,99),(239,100),(286,122),(282,134),(49,134)],fill=10)
    for x in range(46,280,12):
        y=115+rng(x,53).randrange(14)
        line(d,(x,y),(x+4,y),11)
    stone(d,(242,72,15,32),22);stone(d,(260,60,11,42),22)
    d.polygon([(238,73),(261,55),(276,63),(276,70),(244,80)],fill=23)
    paste(clearing,tree(.85,90),-28,20);paste(clearing,tree(.85,93),282,24)
    save(clearing,'clearing.png')

def mountain():
    a=image(420,240,25);d=ImageDraw.Draw(a)
    d.polygon([(0,240),(32,152),(73,134),(112,67),(154,54),(189,8),(230,47),(261,67),(304,81),(344,141),(384,164),(419,239)],fill=2)
    for points,col in [([(73,134),(112,67),(154,54),(125,109),(153,166),(84,240),(0,240)],3), ([(154,54),(189,8),(181,79),(207,125),(183,232),(126,239),(151,161),(125,109)],4), ([(230,47),(261,67),(281,118),(254,163),(267,240),(194,240),(208,125)],3), ([(304,81),(344,141),(332,203),(386,240),(282,240),(270,171)],4)]:d.polygon(points,fill=col)
    for i in range(160):
        r=rng(i,89);x=r.randrange(80,330);y=r.randrange(80,225)
        line(d,(x,y),(x+r.randrange(3,11),y-2),2 if i%2 else 3)
    d.polygon([(188,34),(180,62),(191,81),(175,109),(184,129),(169,155),(179,164)],fill=29)
    line(d,(187,39),(183,62),30,2);line(d,(183,62),(194,80),30,2)
    # Sealed mechanical portal; its doors are separate sprites below.
    stone(d,(240,147,97,93),22)
    d.polygon([(235,157),(247,138),(291,125),(337,139),(346,157)],fill=21)
    d.line([(239,155),(250,141),(291,129),(334,141),(342,155)],fill=24,width=2)
    d.rectangle((251,162,326,239),fill=1)
    for x in (245,332):
        stone(d,(x,155,6,85),23)
        for yy in range(162,234,12):d.rectangle((x+1,yy,x+4,yy+5),fill=12)
    for x,y in ((273,150),(290,141),(307,150)):
        d.ellipse((x-5,y-5,x+5,y+5),fill=1);d.ellipse((x-3,y-3,x+3,y+3),fill=12)
        d.point((x-1,y-2),fill=14)
    save(a,'mountain.png')
    for side in ('left','right'):
        b=image(38,79);q=ImageDraw.Draw(b)
        stone(q,(0,0,38,79),22)
        q.rectangle((4,4,34,74),fill=8);q.rectangle((6,6,32,72),fill=9)
        for yy in (9,42):
            q.rectangle((9,yy,29,yy+25),fill=10)
            q.line([(9,yy+25),(9,yy),(29,yy)],fill=12,width=2)
            q.line([(29,yy),(29,yy+25),(9,yy+25)],fill=8,width=2)
        for y in (3,75):
            for x in (3,33):q.rectangle((x,y,x+1,y+1),fill=13)
        save(b,f'door-{side}.png')

def limb(d,a,b,width,ramp):
    for ww,c,off in ((width+2,1,0),(width,ramp[0],0),(max(1,width-1),ramp[1],-1),(1,ramp[2],-1)):
        x0,y0=a;x1,y1=b
        line(d,(x0+off,y0),(x1+off,y1),c,ww)

def actor(who,pose='idle',f=0,direction='right'):
    a=image(48,48);d=ImageDraw.Draw(a)
    skin={'nilo':(9,11,13),'ada':(8,10,12),'iara':(9,10,12),'bren':(9,11,13),'salvia':(9,11,13)}[who]
    cloth={'nilo':(16,33,19),'ada':(9,12,13),'iara':(21,23,24),'bren':(16,27,28),'salvia':(2,4,5)}[who]
    metal=(21,22,24);body=metal if who=='nilo' else cloth
    step=(0,2,0,-2)[f%4] if pose=='walk' else 0
    bob=1 if pose=='walk' and f%2 else 0
    ox=2 if pose=='attack' and f in (2,3) else -2 if pose=='hurt' else 0
    oy=bob+(4 if pose=='kneel' else 0)
    p=lambda x,y:(x+ox,y+oy)
    # Asymmetrical, softly tapered torso and compact articulated boots.
    d.polygon([p(15,22),p(24,22),p(29,35),p(25,34),p(23,38),p(18,34),p(13,36)],fill=cloth[0])
    d.polygon([p(16,23),p(23,23),p(27,34),p(24,32),p(23,36),p(18,32),p(14,34)],fill=cloth[1])
    limb(d,p(18,31),p(17+step,40),3,(8,9,11))
    limb(d,p(24,31),p(25-step,40),3,(8,9,11))
    d.rectangle((*p(14+step,40),*p(19+step,42)),fill=8)
    d.rectangle((*p(23-step,40),*p(29-step,42)),fill=8)
    line(d,p(15+step,40),p(18+step,40),11)
    d.polygon([p(15,22),p(21,20),p(26,23),p(25,31),p(17,32),p(15,27)],fill=1)
    d.polygon([p(16,23),p(21,21),p(25,24),p(24,30),p(18,31),p(16,27)],fill=body[1])
    line(d,p(17,23),p(20,22),body[2]);line(d,p(18,25),p(23,25),body[0])
    line(d,p(18,31),p(25,30),9,2);d.point(p(22,31),fill=13)
    # Arm has distinct anticipation, contact and recovery positions.
    ax,ay=((24,28),(23,20),(29,21),(32,27),(29,30),(25,29))[f%6] if pose=='attack' else (27,25) if pose=='guard' else (29,16) if pose=='cast' else (27,31)
    limb(d,p(24,24),p(ax,ay),3,body);d.point(p(ax,ay+1),fill=skin[1])
    limb(d,p(16,24),p(14,31),3,body)
    if direction=='back':
        d.polygon([p(15,22),p(24,22),p(28,35),p(24,34),p(23,38),p(18,34),p(14,36)],fill=cloth[0])
        d.polygon([p(16,23),p(23,23),p(26,34),p(23,32),p(22,36),p(18,32),p(15,34)],fill=cloth[1])
    # Hand-placed head, with asymmetric hair clusters rather than a crown.
    rows=['....hh....','..hhHHh...','.hHHHHHh..','.hSSSSSh..','.hSSsES...','..SSSSSn..','..sSSS....','...ss.....']
    if direction=='front':rows=['...hh.....','..hHHHh...','.hHHHHHh..','.hSSSSSh..','.hSESESh..','..SSSSS...','..sSMS....','...ss.....']
    if direction=='back':rows=['....hh....','..hhHHh...','.hHHHHHh..','.hHHHHHh..','.hhHHHhh..','..hHHHh...','...hhs....','...ss.....']
    colors={'.':T,'h':10 if who=='nilo' else 8,'H':34 if who=='nilo' else 9,'S':skin[1],'s':skin[0],'E':1,'n':skin[2],'M':9}
    for yy,row in enumerate(rows):
        for xx,ch in enumerate(row):
            if ch!='.':d.point(p(15+xx,13+yy),fill=colors[ch])
    if who=='nilo':
        if pose!='guard':
            end=(ax+7,ay-8) if pose=='attack' and f<3 else (ax+8,ay+5) if pose=='attack' else (ax+5,ay+7)
            line(d,p(ax,ay),p(*end),1,3);line(d,p(ax,ay),p(*end),24,1)
            line(d,p(ax-2,ay-1),p(ax+2,ay+1),12,2)
        sx,sy=(24,24) if pose=='guard' else (12,27)
        d.polygon([p(sx-4,sy-4),p(sx+3,sy-5),p(sx+4,sy+3),p(sx,sy+7),p(sx-4,sy+3)],fill=1)
        d.polygon([p(sx-3,sy-3),p(sx+2,sy-4),p(sx+3,sy+2),p(sx,sy+5),p(sx-3,sy+2)],fill=22)
        line(d,p(sx-2,sy-2),p(sx+1,sy-3),24)
        line(d,p(sx,sy-1),p(sx,sy+3),12)
    elif who=='ada':
        d.polygon([p(14,14),p(16,12),p(24,13),p(25,16)],fill=12)
        d.rectangle((*p(17,26),*p(23,32)),fill=14)
    elif who=='salvia':
        d.polygon([p(13,18),p(14,12),p(19,9),p(25,14),p(27,23),p(23,20),p(22,14),p(16,15),p(16,23)],fill=4)
        line(d,p(23,15),p(24,21),14)
    elif who=='iara':
        line(d,p(23,16),p(24,25),8,2)
        d.arc((*p(29,19),*p(39,38)),270,90,fill=12,width=1)
        line(d,p(34,19),p(34,38),14)
    elif who=='bren':
        line(d,p(31,18),p(31,41),10,2)
        line(d,p(31,21),p(28,16),10,2);line(d,p(31,21),p(34,16),10,2)
        d.rectangle((*p(30,16),*p(32,19)),fill=28)
    if direction=='left':a=a.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return a

def characters():
    atlasmap={}
    for who in ('nilo','ada','iara','bren','salvia'):
        atlas=image(8*48,4*48);frames=[]
        specs=[('walk',i,di) for di in ('right','left','front','back') for i in range(4)]
        specs += [('attack',i,'right') for i in range(6)]+[('idle',i,'right') for i in range(2)]
        specs += [('guard',i,'right') for i in range(2)]+[('hurt',i,'right') for i in range(2)]+[('cast',i,'right') for i in range(2)]+[('kneel',i,'right') for i in range(2)]
        for i,(pose,f,di) in enumerate(specs):
            x=i%8*48;y=i//8*48
            paste(atlas,actor(who,pose,f,di),x,y)
            frames.append({'id':f'{pose}-{di}-{f}','rect':[x,y,48,48],'anchor':[22,42]})
        save(atlas,f'actors/{who}.png');atlasmap[who]=frames
    # Expressive, individually constructed three-quarter portraits.
    por=image(4*32,5*32)
    for r,who in enumerate(('nilo','ada','salvia','iara','bren')):
        for e in range(4):
            a=image(32,32,25);d=ImageDraw.Draw(a)
            cloth=22 if who=='nilo' else {'ada':12,'salvia':4,'iara':23,'bren':27}[who]
            d.polygon([(1,31),(4,24),(12,21),(22,21),(29,26),(31,31)],fill=1)
            d.polygon([(3,31),(6,25),(13,23),(21,23),(28,28),(29,31)],fill=cloth)
            face=[(9,9),(14,4),(22,7),(25,12),(23,21),(18,25),(11,21),(8,15)]
            if who=='ada':face=[(8,9),(14,6),(23,8),(25,14),(22,23),(15,26),(9,21),(7,15)]
            if who=='bren':face=[(10,9),(16,5),(23,9),(25,16),(21,25),(15,25),(10,19)]
            d.polygon(face,fill=9 if who=='ada' else 10)
            d.polygon([(11,10),(16,7),(22,10),(23,16),(20,22),(15,22),(11,18)],fill=11)
            line(d,(11,11),(11,16),12,2);d.point((18,18),fill=13)
            hair=34 if who=='nilo' else 8
            d.polygon([(7,14),(8,7),(12,3),(15,5),(18,2),(20,6),(25,7),(24,13),(20,10),(16,8),(12,11),(10,17)],fill=10 if who=='nilo' else 8)
            d.polygon([(9,8),(13,4),(16,6),(18,4),(21,8),(17,7),(13,9),(10,12)],fill=hair)
            if who=='salvia':
                d.polygon([(4,22),(5,9),(12,1),(22,2),(28,12),(28,27),(23,22),(23,10),(16,6),(10,10),(9,22)],fill=3)
                line(d,(23,10),(25,20),14,2)
            elif who=='ada':
                d.polygon([(5,12),(7,6),(13,3),(23,5),(27,13),(22,10),(14,8),(9,12)],fill=12)
                line(d,(9,6),(18,5),13,2)
                d.ellipse((6,17,9,20),fill=13)
            elif who=='iara':
                line(d,(23,10),(27,17),8,3);line(d,(27,17),(25,27),8,3);d.point((25,25),fill=13)
            elif who=='bren':
                d.polygon([(10,9),(11,5),(18,3),(24,7),(24,11),(19,8),(15,8)],fill=1)
                d.polygon([(13,22),(16,25),(20,22),(18,27),(15,27)],fill=8)
            for x,y in ((14,14),(21,15)):
                d.point((x,y),fill=1)
                if e==3:d.point((x,y-1),fill=15)
            if e==0:line(d,(16,21),(20,21),9)
            elif e==1:
                line(d,(12,11),(16,12),8);line(d,(20,13),(23,12),8);line(d,(17,21),(20,20),8)
            elif e==2:
                line(d,(12,12),(16,10),8);line(d,(20,11),(23,13),8);line(d,(16,22),(18,21),8)
            else:d.ellipse((17,20,19,23),fill=8)
            paste(por,a,e*32,r*32)
    save(por,'portraits.png')
    atlasmap['portraits']={'rows':['nilo','ada','salvia','iara','bren'],'columns':['neutral','determined','worried','surprised']}
    (OUT/'atlas.json').write_text(json.dumps(atlasmap,ensure_ascii=False,indent=2),encoding='utf-8')

def enemies():
    a=image(8*48,2*48);d=ImageDraw.Draw(a)
    for row in range(2):
        for f in range(8):
            x=f*48;y=row*48;bob=(f%2)
            if row==0:
                for xx in (14,23,31):
                    line(d,(x+xx,y+30),(x+xx+(-2 if f%2 else 1),y+39),8,3)
                d.ellipse((x+8,y+18+bob,x+36,y+34+bob),fill=1)
                d.ellipse((x+10,y+18+bob,x+34,y+31+bob),fill=9)
                for xx,yy in ((11,23),(16,18),(23,17),(29,21)):
                    d.polygon([(x+xx,y+yy+8),(x+xx-2,y+yy+1),(x+xx+4,y+yy-2),(x+xx+8,y+yy+3),(x+xx+6,y+yy+8)],fill=16)
                    line(d,(x+xx,y+yy+2),(x+xx+4,y+yy),18,2)
                d.polygon([(x+31,y+26),(x+39,y+26),(x+41,y+31),(x+34,y+34)],fill=10)
                d.point((x+37,y+28),fill=13)
                for xx in (33,38):
                    line(d,(x+xx,y+27),(x+xx-1,y+17),9,2);line(d,(x+xx-1,y+19),(x+xx+3,y+15),12)
            else:
                for yy in (24,29,33):
                    line(d,(x+20,y+yy),(x+7,y+yy-5+f%2),21,2)
                    line(d,(x+27,y+yy),(x+40,y+yy-5+f%2),21,2)
                d.polygon([(x+23,y+10),(x+36,y+21),(x+33,y+35),(x+19,y+40),(x+10,y+29),(x+12,y+18)],fill=1)
                d.polygon([(x+23,y+12),(x+33,y+22),(x+30,y+33),(x+19,y+36),(x+13,y+28),(x+15,y+19)],fill=26)
                d.polygon([(x+23,y+13),(x+30,y+22),(x+23,y+31),(x+16,y+25),(x+17,y+19)],fill=27)
                d.polygon([(x+23,y+13),(x+26,y+21),(x+22,y+25),(x+18,y+21)],fill=28 if f<6 else 15)
                d.point((x+19,y+33),fill=13);d.point((x+25,y+33),fill=13)
    save(a,'enemies.png')
    # Small six-legged companion, original leaf ears and paddle tail.
    pet=image(4*32,32);d=ImageDraw.Draw(pet)
    for f in range(4):
        x=f*32
        d.ellipse((x+8,15,x+24,24),fill=10);d.ellipse((x+10,16,x+22,21),fill=13)
        d.polygon([(x+21,16),(x+22,9),(x+25,15),(x+28,12),(x+28,20)],fill=17)
        d.point((x+25,18),fill=1)
        d.ellipse((x+2,20,x+11,24),fill=12)
        for xx in (12,17,22):line(d,(x+xx,22),(x+xx+(f%2)*2,27),9,1)
    save(pet,'fio.png')

def overview():
    a=image(960,540,25)
    sky=Image.open(OUT/'sky.png');hills=Image.open(OUT/'hills.png')
    for n,kind in enumerate(('village','forest','gate')):
        b=image(320,180);paste(b,sky,0,0);paste(b,hills,-56,0)
        if kind=='village':
            paste(b,Image.open(OUT/'village-ground.png'),-55,0);paste(b,Image.open(OUT/'village-objects.png'),-55,0)
        elif kind=='forest':b=Image.open(OUT/'clearing.png')
        else:
            paste(b,Image.open(OUT/'mountain.png'),-80,-59)
            paste(b,Image.open(OUT/'door-left.png'),171,103);paste(b,Image.open(OUT/'door-right.png'),209,103)
        paste(b,actor('nilo'),120,86)
        paste(a,b,n*320,0)
    for i,who in enumerate(('nilo','ada','iara','bren','salvia')):
        im=Image.open(OUT/f'actors/{who}.png')
        paste(a,im.crop((0,0,192,48)),i*192,202)
    paste(a,Image.open(OUT/'portraits.png'),12,274)
    paste(a,Image.open(OUT/'enemies.png'),172,290)
    paste(a,Image.open(OUT/'fio.png'),172,410)
    save(a.resize((1920,1080),Image.Resampling.NEAREST),'model-sheet.png')

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    layers();mountain();characters();enemies();overview()
    files=[]
    for p in sorted(OUT.rglob('*')):
        if p.is_file() and p.name!='manifest.json':
            rec={'path':str(p.relative_to(EP)).replace('\\','/'),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
            if p.suffix=='.png':
                with Image.open(p) as a:rec.update(mode=a.mode,size=list(a.size))
            files.append(rec)
    (OUT/'manifest.json').write_text(json.dumps({'version':'vardelia-v2','art_direction':'detailed-medieval-fantasy','files':files},ensure_ascii=False,indent=2),encoding='utf-8')
    print(f'V2: {len(files)} arquivos; cenários em camadas, rigs, retratos e Fio.')

if __name__=='__main__':main()
