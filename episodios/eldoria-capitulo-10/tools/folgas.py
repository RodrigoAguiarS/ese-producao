"""Folgas do plano (uso interno): duração real de fala de cada tomada (mesmo método de make_timeline.py) e o fim previsto com a âncora atual,
comparado com a próxima fala e com o corte da cena. Uso: python tools/folgas.py"""
import numpy as np
import soundfile as sf
from common import *
from plano import *

L = read('lines.json'); rows = []
for l in L:
    x, sr = sf.read(P / 'audio/voice' / f"{l['id']}.wav", always_2d=True); m = x.mean(1); n = int(sr * .01)
    r = np.array([np.sqrt(np.mean(m[i:i + n] ** 2) + 1e-15) for i in range(0, len(m), n)]); hit = np.where(r > 10 ** (-48 / 20))[0]
    rows.append((ANCHOR[l['id']], l['id'], (hit[-1] + 1 - hit[0]) * .01))
rows.sort()
for i, (a, k, d) in enumerate(rows):
    sn = scene_of(a); nxt = rows[i + 1][0] if i + 1 < len(rows) else T_TOTAL; lim = min(nxt - .1, BOUNDS[sn] - .2)
    print(f"{k:8s} {a:7.2f} fala {d:4.2f} fim {a + d:7.2f} limite {lim:7.2f} folga {lim - (a + d):+.2f}  caixa≥{max(1.8, d + .3):.2f} até {min(nxt - .05, BOUNDS[sn] - .05):.2f}")
