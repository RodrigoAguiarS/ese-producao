from common import *
from PIL import Image, ImageOps, ImageDraw, ImageFont
FONT=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',20)
def sheet(files,out,cols=4,w=270,labels=None):
 imgs=[Image.open(f).convert('RGB') for f in files]
 h=max(round(im.height*w/im.width) for im in imgs)+32
 canvas=Image.new('RGB',(cols*w,((len(imgs)+cols-1)//cols)*h),'#181425');d=ImageDraw.Draw(canvas)
 for i,im in enumerate(imgs):
  im=ImageOps.contain(im,(w,h-32));x=i%cols*w;y=i//cols*h;canvas.paste(im,(x,y));d.text((x+5,y+h-28),labels[i] if labels else str(i+1),font=FONT,fill='white')
 canvas.save(P/out,quality=94)
