"""Folha de inspeção rápida (uso interno durante a construção): renderiza instantes do filme e monta uma grade reduzida.
Uso: python tools/contato.py [--sb] t1 t2 ...   (saída em stills/inspecao.jpg)"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageOps
from common import *

sb = '--sb' in sys.argv; ts = [float(a) for a in sys.argv[1:] if not a.startswith('--')]
out = P / 'stills' / 'insp'; out.mkdir(parents=True, exist_ok=True)
for f in out.glob('i_*.jpg'): f.unlink()
args = [ENV['node'], LIB / 'core/render/still.mjs', P, *[f'{t:.2f}' for t in ts], '--size', '1080x1920', '--out', out, '--prefix', 'i_']
if sb: args[4:4] = []; args += ['--q', 'sb=1']
run(args)
w = 270; h = 480; cols = min(6, len(ts)); rows = (len(ts) + cols - 1) // cols
cv = Image.new('RGB', (cols * (w + 6) + 6, rows * (h + 26) + 6), '#101214'); d = ImageDraw.Draw(cv); fnt = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 16)
for i, t in enumerate(ts):
    im = Image.open(out / f'i_{t:.2f}.jpg').convert('RGB').resize((w, h), Image.LANCZOS); x = 6 + (i % cols) * (w + 6); y = 6 + (i // cols) * (h + 26)
    cv.paste(im, (x, y + 20)); d.text((x, y), f'{t:.2f}s', font=fnt, fill='#F2C14E')
cv.save(P / 'stills' / 'inspecao.jpg', quality=88); print('ok', cv.size)
