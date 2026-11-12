"""Folha de contato de quadros de desenvolvimento: python contato.py saida.jpg largura cols arq1 arq2 ..."""
import sys
from PIL import Image, ImageDraw
out, w, cols, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
h = round(1920 * w / 1080); rows = (len(files) + cols - 1) // cols
cv = Image.new('RGB', (cols * w + (cols + 1) * 4, rows * (h + 14) + 4), '#202020'); d = ImageDraw.Draw(cv)
for i, f in enumerate(files):
    x, y = 4 + (i % cols) * (w + 4), 4 + (i // cols) * (h + 14)
    cv.paste(Image.open(f).convert('RGB').resize((w, h), Image.NEAREST), (x, y + 12)); d.text((x, y), f.split('/')[-1], fill='#ffffff')
cv.save(out, quality=88)
