"""Placas reais do episódio: recorte vertical, grade de cópia 35 mm (STYLE §3) e dados do mapa.

Toda imagem vem de sources/raw (ver sources/SOURCES.jsonl). Nenhuma imagem é gerada aqui além de
texturas auxiliares (grão, nuvens) e da lista de sítios hipotéticos, que serve à camada desenhada.
"""
import json
import shutil

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from common import *

W, H = 1080, 1920
RAW = P / 'sources/raw'
OUT = P / 'assets/plates'
Image.MAX_IMAGE_PIXELS = None


def lut():
    x = np.linspace(0, 1, 1024)
    s = 1 / (1 + np.exp(-6.2 * (x - .47)))
    s = (s - s[0]) / (s[-1] - s[0])
    y = .55 * s + .45 * x
    return 7 / 255 + y * (243 / 255)


L = lut()


def grade(a, night=False):
    a = a.astype(np.float32) / 255
    if not night:  # balanço parcial, desligado à noite (STYLE §9)
        lum = a.mean(2)
        m = (lum > .12) & (lum < .88)
        if m.sum() > 500:
            g = a[m].mean(0)
            a = a * (1 + .3 * (g.mean() / np.maximum(g, 1e-3) - 1))
    a = np.interp(np.clip(a, 0, 1), np.linspace(0, 1, 1024), L)
    a = a * np.array([1.025, 1, .965], np.float32)
    lum = a.mean(2, keepdims=True)
    a = lum + (a - lum) * .86
    hi = np.clip(a.mean(2) - 170 / 255, 0, 1)
    hi = ndi.gaussian_filter(hi[::8, ::8], 6)
    hi = np.array(Image.fromarray((np.clip(hi, 0, 1) * 255).astype(np.uint8)).resize((a.shape[1], a.shape[0]), Image.BICUBIC), np.float32) / 255
    a = a + (.18 if night else .09) * hi[..., None] * np.array([1, .82, .62], np.float32)
    return (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)


def save(name, a, q=90):
    Image.fromarray(a).save(OUT / f'{name}.jpg', quality=q, subsampling=0)
    return a


def rotated_crop(im, cx, cy, deg, scale, w=W, h=H):
    """Recorte w×h centrado em (cx, cy), girado deg graus; scale = px de saída por px da fonte."""
    a, b = np.cos(np.radians(deg)) / scale, np.sin(np.radians(deg)) / scale
    # Mapa saída → fonte
    c = cx - a * w / 2 - b * h / 2
    f = cy + b * w / 2 - a * h / 2
    return np.asarray(im.transform((w, h), Image.AFFINE, (a, b, c, -b, a, f), Image.BICUBIC))


def crop(im, x, y, cw, ch):
    return np.asarray(im.crop((x, y, x + cw, y + ch)).resize((W, H), Image.LANCZOS))


# Relógio: arquipélago do Rio Negro, girado para o rio correr na vertical (ver exceção no manifesto).
R23 = Image.open(RAW / 'rionegro_2023.jpg').convert('RGB')
R22 = Image.open(RAW / 'rionegro_2022.jpg').convert('RGB')
AX, AY, ROT, SCALE = 1900, 1250, 52.0, .85  # rio na vertical; Manaus fica fora do quadro
r23 = rotated_crop(R23, AX, AY, ROT, SCALE)
r22 = rotated_crop(R22, AX, AY, ROT, SCALE)
day = save('relogio_2023', grade(r23))
save('relogio_2022', grade(r22))
night = (day.astype(np.float32) * np.array([.17, .19, .28], np.float32)).astype(np.uint8)
save('relogio_noite', night)

# Escala maior do mesmo arquivo: floresta para fundo de ilustração.
save('floresta', grade(rotated_crop(R23, 950, 2300, -20.0, .95)))

# Rio visto da ISS, sem a tarja da NASA na base.
iss = Image.open(RAW / 'rionegro_iss.jpg').convert('RGB')
sw, sh = iss.size
cw = int((sh - 90) * 9 / 16)
save('rio_iss', grade(crop(iss, (sw - cw) // 2 + 180, 0, cw, sh - 90)))

# Órbita noturna: fatia vertical; as luzes apagam em etapas.
orb = Image.open(RAW / 'brasil_iss.jpg').convert('RGB')
sw, sh = orb.size
cw = int(sh * 9 / 16)
x0 = 2400
base = np.asarray(orb.crop((x0, 0, x0 + cw, sh)).resize((W, H), Image.LANCZOS)).astype(np.float32)
R, G, B = base[..., 0], base[..., 1], base[..., 2]
lights = (R > 95) & (R - B > 18)
mask = ndi.binary_dilation(lights, iterations=2)
lab, n = ndi.label(mask)
rng = np.random.default_rng(1500)
order = rng.permutation(n) + 1
# Fundo sem luz: dilata e substitui pelos arredores suavizados.
dark = ndi.gaussian_filter(np.where(mask[..., None], 0, base), sigma=(14, 14, 0))
den = ndi.gaussian_filter((~mask).astype(np.float32), 14)
dark = dark / np.maximum(den[..., None], .02)
STEPS = 8
for k in range(STEPS):
    off = order[:int(round(n * k / (STEPS - 1)))]
    gone = np.isin(lab, off)
    a = np.where(gone[..., None], dark, base)
    save(f'orbita_{k}', grade(np.clip(a, 0, 255).astype(np.uint8), night=True))

# Noites reais para o contraponto (recorte 1080×960, sem a tarja).
for src, name, off in [('brasilia_noite', 'brasilia', 300), ('rio_noite', 'rio', 900)]:
    im = Image.open(RAW / f'{src}.jpg').convert('RGB')
    sw, sh = im.size
    usable = sh - 110
    cw = int(usable * 1080 / 960)
    x = min(off, sw - cw)
    a = np.asarray(im.crop((x, 0, x + cw, usable)).resize((1080, 960), Image.LANCZOS))
    save(name, grade(a, night=True))

# Urna marajoara: recorte entre os dois painéis de texto do museu (x 705–2680).
urn = Image.open(RAW / 'urna_marajoara.jpg').convert('RGB')
save('urna', grade(crop(urn, 705, 300, 1975, 3511)))

# Rampa para o preto na base dos cartões? Não: escurecimento é feito no canvas.
# Grão pré-calculado (STYLE §3), seis ladrilhos para variar por quadro.
rng = np.random.default_rng(35)
for i in range(6):
    n = rng.normal(0, 1, (540, 960))
    n = np.array(Image.fromarray(np.clip(n * 42 + 128, 0, 255).astype(np.uint8)).resize((1080, 1920), Image.BICUBIC), np.float32) - 128
    n = ndi.gaussian_filter(n, .6)
    a = np.clip(n * 1.25 + 128, 0, 255).astype(np.uint8)
    Image.fromarray(a).save(OUT / f'grain{i}.png', optimize=True)

# Nuvens simuladas em ladrilho (ruído fractal), usadas só sob etiqueta de simulação.
rng = np.random.default_rng(2026)
c = np.zeros((960, 540), np.float32)
for octave, w in [(8, 1), (4, .5), (2, .25), (1, .125)]:
    g = rng.random((960 // (8 * octave) + 2, 540 // (8 * octave) + 2))
    g = np.array(Image.fromarray((g * 255).astype(np.uint8)).resize((540, 960), Image.BICUBIC), np.float32) / 255
    c += g * w
c = c / c.max()
alpha = np.clip((c - .56) / .24, 0, 1) ** 1.4
rgba = np.dstack([np.full((960, 540), 245, np.uint8), np.full((960, 540), 240, np.uint8), np.full((960, 540), 232, np.uint8), (alpha * 150).astype(np.uint8)])
Image.fromarray(rgba, 'RGBA').resize((1080, 1920), Image.BICUBIC).save(OUT / 'nuvens.png', optimize=True)

# Sítios hipotéticos: pontos nas margens reais do rio, para a camada desenhada.
d = day.astype(np.float32).mean(2)
forest = (day[..., 1] > day[..., 0] + 4) & (d < 110)
water = ndi.binary_opening(~forest, iterations=2)
lab_w, nw = ndi.label(water)
sizes = ndi.sum(water, lab_w, range(1, nw + 1))
big = np.isin(lab_w, 1 + np.where(sizes > 4000)[0])
edge = ndi.binary_dilation(big, iterations=6) & ~ndi.binary_erosion(big, iterations=2)
ys, xs = np.where(edge)
rng = np.random.default_rng(1500)
sites, tries = [], 0
while len(sites) < 118 and tries < 60000:
    tries += 1
    k = rng.integers(len(xs))
    x, y = int(xs[k]), int(ys[k])
    if not (70 < x < W - 70 and 80 < y < H - 80):
        continue
    if all((x - s['x']) ** 2 + (y - s['y']) ** 2 > 54 ** 2 for s in sites):
        sites.append({'x': x, 'y': y})
sites.sort(key=lambda s: abs(s['y'] - H / 2) + rng.random() * 260)
n = len(sites)
for i, s in enumerate(sites):
    u = i / max(n - 1, 1)
    s['born'] = round(1500 + (2026 - 1500) * (u ** 1.35), 1)  # anos da camada hipotética
    s['r'] = round(float(9 + 13 * rng.random()), 1)
    s['kind'] = int(rng.integers(4))
    s['seed'] = int(rng.integers(1 << 30))
edges = []
for i, a in enumerate(sites):
    dist = sorted(range(len(sites)), key=lambda j: (sites[j]['x'] - a['x']) ** 2 + (sites[j]['y'] - a['y']) ** 2)
    for j in dist[1:3]:
        if i < j:
            edges.append([i, j])
write('assets/sites.json', {'source': 'lista hipotética sobre margens reais; ver FACTS.md §3', 'sites': sites, 'edges': edges})

# Costa do Natural Earth 1:110m, já presente no Lemo: só contorno, sem países nem fronteiras.
src = LIB / 'output/terra-com-aneis/src/coastlines.geojson'
g = json.loads(src.read_text(encoding='utf-8'))
box = [-90, -60, -28, 16]
rings = []
for f in g['features']:
    geo = f['geometry']
    lines = [geo['coordinates']] if geo['type'] == 'LineString' else geo['coordinates']
    for l in lines:
        pts = [[round(p[0], 2), round(p[1], 2)] for p in l if box[0] - 6 <= p[0] <= box[2] + 6 and box[1] - 6 <= p[1] <= box[3] + 6]
        if len(pts) > 2:
            rings.append(pts)
write('assets/map.json', {'source': 'Natural Earth 1:110m, domínio público (via arquivo do Lemo)', 'box': box, 'rings': rings})

shutil.copy2(LIB / 'core/branding/ese-outro/fonts/BarlowCondensed-SemiBold.ttf', P / 'assets/fonts/BarlowCondensed-SemiBold.ttf')
shutil.copy2(LIB / 'core/branding/ese-outro/fonts/OFL-Barlow.txt', P / 'assets/fonts/OFL-Barlow.txt')
print('Placas prontas;', len(sites), 'sítios;', len(edges), 'ligações;', len(rings), 'trechos de costa')
