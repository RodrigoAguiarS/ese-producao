# Mapa esquemático: costas Natural Earth 1:110m (cópia local do Lemo) + relevo AUTORAL aproximado à mão.
# Não é modelo de elevação. Determinístico. Sem fronteiras. Regiões sem a China em quadro.
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt, gaussian_filter
from common import *

RES = 4
W, H = 360 * RES, 180 * RES
px = lambda lon, lat: ((lon + 180) * RES, (90 - lat) * RES)
geo = json.loads((LIB / 'output/terra-com-aneis/src/coastlines.geojson').read_text(encoding='utf-8'))
rings = []
for f in geo['features']:
    g = f['geometry']
    rings += [g['coordinates']] if g['type'] == 'LineString' else g['coordinates']
im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
for r in rings:
    pts = [tuple(p[:2]) for p in r]
    if len(pts) < 3: continue
    if pts[0] != pts[-1] and sum(p[1] for p in pts) / len(pts) < -60:
        pts = pts + [(180, -90), (-180, -90)]
    d.polygon([px(*p) for p in pts], fill=255)
land = np.asarray(im) > 0
dist_km = distance_transform_edt(land) * (111.0 / RES)
sea_km = distance_transform_edt(~land) * (111.0 / RES)
elev = np.minimum(8 + dist_km * 0.35, 340.0)
lons = (np.arange(W) + .5) / RES - 180; lats = 90 - (np.arange(H) + .5) / RES
LON, LAT = np.meshgrid(lons, lats)


def along(poly, sigma):
    best = np.full(LON.shape, 1e9); kx = np.cos(np.radians(LAT))
    for (a, b), (c, e) in zip(poly, poly[1:]):
        dx, dy = c - a, e - b; l2 = dx * dx + dy * dy
        u = np.clip(((LON - a) * dx + (LAT - b) * dy) / l2, 0, 1)
        best = np.minimum(best, ((LON - (a + u * dx)) * kx) ** 2 + (LAT - (b + u * dy)) ** 2)
    return np.exp(-best / (2 * sigma * sigma))


BASINS = [([(-50, -1), (-60, -3), (-70, -4), (-74, -6)], 18, 3.2), ([(-58, -34.5), (-59, -28), (-58, -22), (-57, -17)], 20, 2.6),
          ([(-62, 8.5), (-69, 7)], 25, 2), ([(-90, 29.5), (-90.5, 35), (-89, 38)], 25, 2), ([(-81, 25), (-82, 28), (-83, 30)], 12, 2.2),
          ([(-97, 28), (-90, 30), (-84, 30.5), (-80, 32.5), (-77, 35), (-75, 38)], 20, 1.6), ([(3, 51.5), (6, 52.8), (10, 53.6), (14, 53.5), (21, 53.5)], 15, 1.4),
          ([(-.5, 51.5), (1, 52)], 20, 1.0), ([(8.5, 45), (11, 45), (12.6, 45.2)], 18, .9), ([(31, 30.5), (31, 31.3)], 15, .9)]
RIDGES = [([(-71, -53), (-72, -40), (-70, -30), (-69, -20), (-74, -10), (-78, -2), (-75, 6), (-72, 10)], 3000, 1.3), ([(-50, -22), (-46, -19), (-42, -14), (-40, -8)], 900, 3.5),
          ([(-62, 4), (-56, 3)], 800, 2), ([(-112, 32), (-106, 40), (-114, 49)], 2200, 3), ([(-85, 34), (-79, 38), (-74, 43)], 700, 1.5), ([(6, 46), (10, 46.5), (14, 47)], 2000, .9),
          ([(-1, 42.8), (2, 42.6)], 1500, .7), ([(-4, 57), (-3, 55)], 500, .8), ([(6, 60), (14, 66), (20, 69)], 1100, 1.8), ([(-5, 32), (5, 35)], 1500, 1.5), ([(38, 8), (37, 12)], 2200, 2.5)]
for poly, target, sigma in BASINS:
    w = along(poly, sigma); elev = elev * (1 - w) + target * w
for poly, amp, sigma in RIDGES:
    elev += amp * along(poly, sigma)
rng = np.random.default_rng(7)
noise = gaussian_filter(rng.standard_normal(elev.shape), 6); elev *= 1 + noise / noise.std() * .22
ice = land & ((LAT < -60) | ((LAT > 60) & (LON > -56) & (LON < -18)))
rockn = gaussian_filter(rng.standard_normal(elev.shape), 10); rock = 45 + rockn / rockn.std() * 90
elev = np.where(ice, rock, elev)
# campo contínuo: negativo no mar, para a curva de nível ficar suave ao ampliar
field = np.where(land, np.maximum(elev, 2), -np.minimum(sea_km * .2, 18) - 1)
field = gaussian_filter(field, .7)
enc = lambda f: np.clip((f + 20) / 2, 0, 255).astype(np.uint8)  # 2 m por degrau, -20 a 490 m


def region(name, lon0, lon1, lat1, lat0, scale, places):
    x0, x1 = int((lon0 + 180) * RES), int((lon1 + 180) * RES); y0, y1 = int((90 - lat1) * RES), int((90 - lat0) * RES)
    crop = field[y0:y1, x0:x1]; size = (int((x1 - x0) * scale), int((y1 - y0) * scale))
    img = Image.fromarray(enc(crop)).resize(size, Image.BICUBIC)
    out = P / f'assets/map-{name}.png'; img.save(out, optimize=True)
    r = np.random.default_rng(len(name) * 31 + x0); ob = []
    e = field[y0:y1, x0:x1]; h, w = e.shape
    for _ in range(60000):
        i, j = int(r.integers(1, h - 1)), int(r.integers(1, w - 1)); v = float(e[i, j])
        if v < 2: continue
        if v > 900 and len([o for o in ob if o[2] == 0]) < 190: ob.append([round(j / w, 4), round(i / h, 4), 0, int(v)])
        elif 20 < v < 420 and r.random() < .05 and len([o for o in ob if o[2] == 1]) < 340: ob.append([round(j / w, 4), round(i / h, 4), 1, int(v)])
    pins = {s: [round((lo - lon0) / (lon1 - lon0), 4), round((lat1 - la) / (lat1 - lat0), 4)] for s, lo, la in places}
    cities = []
    for la_lo in places:
        lo, la = la_lo[1], la_lo[2]; ii, jj = int((90 - la) * RES) - y0, int((lo + 180) * RES) - x0
        for n in range(16):
            a, b = float(r.normal(0, 3.2)), float(r.normal(0, 3.2)); si, sj = int(clamp_(ii + a, 1, h - 2)), int(clamp_(jj + b, 1, w - 2)); v = float(e[si, sj])
            if v > 1: cities.append([round(sj / w, 4), round(si / h, 4), 2, int(v)])
    print(name, size, 'objs', len(ob), 'cidades', len(cities), f'abaixo de 65 m: {float(((crop > 0) & (crop < 65)).sum()) / max(int((crop > 0).sum()), 1):.1%}')
    return {'w': size[0], 'h': size[1], 'objs': ob + cities, 'pins': pins, 'lon': [lon0, lon1], 'lat': [lat1, lat0]}


def clamp_(x, a, b): return max(a, min(b, x))


regions = {
    'sa': region('sa', -84, -32, 14, -56, 2.5, [('AMAZÔNIA', -60, -3), ('BACIA DO PARAGUAI', -58, -24), ('BUENOS AIRES', -58.4, -34.6), ('RIO', -43.2, -22.9), ('RECIFE', -35, -8)]),
    'gulf': region('gulf', -100, -74, 39, 22, 5, [('FLÓRIDA', -81.5, 28), ('NOVA ORLEANS', -90, 30)]),
    'eu': region('eu', -12, 20, 60, 42, 4.6, [('LONDRES', -.1, 51.5), ('VENEZA', 12.3, 45.4), ('HOLANDA', 5, 52.3)]),
}
# Globo: elevação no canal R, gelo no G. Só o arco visível (sem China em quadro).
x0 = int((-150 + 180) * RES); x1 = int((62 + 180) * RES)
rgb = np.dstack([enc(field[:, x0:x1]), ice[:, x0:x1].astype(np.uint8) * 255, np.zeros_like(enc(field[:, x0:x1]))])
Image.fromarray(rgb, 'RGB').save(P / 'assets/map-world.png', optimize=True)
write('assets/map.json', {'regions': regions, 'world': {'lon': [-150, 62], 'res': RES}, 'encoding': 'm = R*2 - 20', 'note': 'Costas Natural Earth 1:110m; relevo esquemático autoral. Não é modelo de elevação.'})
print('ok')
