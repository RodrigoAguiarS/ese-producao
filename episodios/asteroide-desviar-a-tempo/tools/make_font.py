"""EMS Tech (OFL; Sheldon B. Michaels / Windell H. Oskay, derivada de Architects Daughter) → fonte SVG de traço único
para o motor de giz (hand.js loadSvgFont). Fonte de leitura: {lib}/styles/whiteboard/demo/fonts/EMSTech.json (somente leitura).
Correções próprias, desenhadas como traços: cedilha de ç/Ç (o JSON traz só a letra base) e × (o JSON repete o x)."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import LIB, P

src = LIB / 'styles/whiteboard/demo/fonts/EMSTech.json'
F = json.loads(src.read_text(encoding='utf-8'))
G = F['glyphs']


def bbox(s):
    xs = [v for p in s for v in p[0::2]]
    ys = [v for p in s for v in p[1::2]]
    return min(xs), max(xs), min(ys), max(ys)


def cedilla(cx, top):
    # gancho curto sob a letra: desce, curva para a direita e volta para a esquerda (unidades da fonte, y para cima)
    return [cx, top, cx + 6, top - 55, cx + 52, top - 82, cx + 44, top - 128, cx - 30, top - 142]


for ch in 'çÇ':
    s = [list(p) for p in G[ch]['s']]
    x0, x1, y0, _ = bbox(s)
    s.append(cedilla((x0 + x1) / 2 - 10, y0 + 6))
    G[ch] = {'w': G[ch]['w'], 's': s}
G['×'] = {'w': 485.0, 's': [[150.0, 380.0, 450.0, 80.0], [150.0, 80.0, 450.0, 380.0]]}

out = ['<?xml version="1.0" encoding="UTF-8"?>',
       '<svg xmlns="http://www.w3.org/2000/svg"><defs>',
       '<!-- EMS Tech, SIL Open Font License 1.1 (assets/fonts/OFL-EMS.txt, OFL-ArchitectsDaughter.txt). '
       'Convertida de EMSTech.json; cedilha e × redesenhados. -->',
       '<font id="EMSTech" horiz-adv-x="500">',
       '<font-face font-family="EMS Tech" units-per-em="1000" cap-height="680" ascent="800" descent="-200"/>']
esc = {'<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;'}
for ch, g in sorted(G.items()):
    d = ' '.join('M' + ' L'.join(f'{p[i]:.1f} {p[i + 1]:.1f}' for i in range(0, len(p), 2)) for p in g['s'] if len(p) >= 4)
    u = esc.get(ch, ch)
    out.append(f'<glyph unicode="{u}" horiz-adv-x="{g["w"]:.1f}" d="{d}"/>')
out += ['</font></defs></svg>']
dst = P / 'assets/fonts/EMSTech.svg'
dst.write_text('\n'.join(out), encoding='utf-8')
print('glifos', len(G), '->', dst)
