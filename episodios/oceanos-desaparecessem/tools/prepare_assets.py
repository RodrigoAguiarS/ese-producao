"""Gera os ativos de dados do episódio, de forma determinística.

Entradas: costas Natural Earth 1:110m (domínio público, só linhas de costa, lidas do Lemo sem alteração) e fontes OFL
do Google Fonts. Saídas: texturas do globo (modelo esquemático, não batimetria real) e sources/dependencies.json.
O relevo do fundo é gerado por código e calibrado para a profundidade média da NOAA (3 682 m).
"""
import json, sys, math, hashlib, urllib.request, urllib.parse, importlib.metadata, subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

P = Path(__file__).resolve().parents[1]
ROOT = P.parents[1]
ENV = json.loads((ROOT / 'config/ambiente.local.json').read_text(encoding='utf-8-sig'))
LIB = Path(ENV['lemo_root'])
COAST = LIB / 'output/terra-com-aneis/src/coastlines.geojson'
OUT = P / 'assets'
OUT.mkdir(exist_ok=True)
(P / 'fonts').mkdir(exist_ok=True)
(P / 'sources').mkdir(exist_ok=True)

W, H = 4096, 2048          # equirretangular
HW, HH = 2048, 1024        # relevo para deslocamento
R_EARTH = 6371.0           # km (NASA)
MEAN_DEPTH = 3.682         # km (NOAA)
RIDGE_TOP = 2.5            # km (NOAA, média até o topo da dorsal)
EX = 40.0                  # exagero vertical do modelo

# ---------------------------------------------------------------- fontes (OFL)
fonts = [('inter', 'Inter[opsz,wght].ttf', 'Inter.ttf'), ('inter', 'OFL.txt', 'OFL-inter.txt'),
         ('jetbrainsmono', 'JetBrainsMono[wght].ttf', 'JetBrainsMono.ttf'), ('jetbrainsmono', 'OFL.txt', 'OFL-jetbrainsmono.txt')]
font_src = []
for fam, name, out in fonts:
    url = 'https://raw.githubusercontent.com/google/fonts/main/ofl/' + fam + '/' + urllib.parse.quote(name)
    dest = P / 'fonts' / out
    if not dest.exists():
        with urllib.request.urlopen(url, timeout=90) as r:
            dest.write_bytes(r.read())
    font_src.append({'file': str(dest.relative_to(P)), 'url': url, 'license': 'SIL OFL 1.1', 'sha256': hashlib.sha256(dest.read_bytes()).hexdigest()})


# ---------------------------------------------------------------- máscara de terra
def lonlat_px(lon, lat, w=W, h=H):
    return (np.asarray(lon) + 180.0) / 360.0 * w, (90.0 - np.asarray(lat)) / 180.0 * h


from PIL import ImageDraw
gj = json.loads(COAST.read_text(encoding='utf-8'))
bar = Image.new('L', (W, H), 0)
d = ImageDraw.Draw(bar)
for f in gj['features']:
    c = f['geometry']['coordinates']
    px = [lonlat_px(a, b) for a, b in c]
    for p, q in zip(px[:-1], px[1:]):
        if abs(p[0] - q[0]) > W / 2:
            continue
        d.line([p, q], fill=255, width=3)
barrier = np.array(bar) > 0
tiled = np.concatenate([barrier] * 3, axis=1)
lab, n = ndi.label(~tiled)
seeds = [(-150, 0), (-30, 0), (-40, 40), (-30, -40), (80, -20), (0, 86), (0, -65), (18, 34), (34, 43), (38, 20), (52, 27), (19, 58),
         (-85, 60), (-90, 25), (-75, 15), (150, 55), (135, 40), (123, 30), (113, 12), (-175, 60), (3, 56), (140, -14), (130, -35),
         (95, 12), (88, 15), (65, 15), (155, -15), (160, -38), (-55, 57), (-62, 48), (-120, -50), (-170, -30), (20, -50), (-150, 40),
         (-25, 62), (10, 70), (60, 74), (-100, 75), (-150, 72), (-60, 72), (-12, 40), (-8, 49), (12, 40), (24, 36), (-70, 12), (-80, 0)]
wl = np.cos(np.deg2rad(lat_g_px := 90 - (np.arange(H) + .5) / H * 180))[:, None] * np.ones((1, W))
def comp_area(l):
    return float(((lab[:, W:2 * W] == l) * wl).sum() / wl.sum())
x0, y0 = lonlat_px(-150, 0)
main = int(lab[int(y0), int(x0) + W])
ids = {main}
for lon, lat in seeds:
    x, y = lonlat_px(lon, lat)
    l = int(lab[int(y), int(x) + W])
    if l and (l == main or comp_area(l) < 0.02):   # mares fechados pequenos; nunca um continente vazado
        ids.add(l)
assert 0.60 < comp_area(main) < 0.80, 'máscara de oceano vazou ou falhou: %.3f' % comp_area(main)
ocean = np.isin(lab, list(ids))[:, W:2 * W]
ocean = ndi.binary_dilation(ocean, iterations=1)
land = ~ocean
land_frac = land.mean()

# ---------------------------------------------------------------- geometria esférica
lon_g = (np.arange(W) + .5) / W * 360 - 180
lat_g = 90 - (np.arange(H) + .5) / H * 180
LON, LAT = np.meshgrid(np.deg2rad(lon_g), np.deg2rad(lat_g))
def unit(lon, lat):
    return np.stack([np.cos(lat) * np.cos(lon), np.sin(lat), np.cos(lat) * np.sin(lon)], -1)
XYZ = unit(LON, LAT).astype(np.float32)
oc_idx = np.where(ocean)
ocean_pts = XYZ[oc_idx]
edge = land & ndi.binary_dilation(ocean, iterations=2)
coast_pts = XYZ[np.where(edge)][::2]
tree_c = cKDTree(coast_pts)
dist_c = np.zeros((H, W), np.float32)
dd, _ = tree_c.query(ocean_pts, workers=-1)
dist_c[oc_idx] = 2 * np.arcsin(np.clip(dd / 2, 0, 1)) * R_EARTH
# distância de terra para pontos em terra (para relevo continental)
land_pts = XYZ[np.where(land)]
tree_o = cKDTree(XYZ[np.where(ndi.binary_dilation(land, iterations=2) & ocean)][::2])
dl, _ = tree_o.query(land_pts, workers=-1)
dist_o = np.zeros((H, W), np.float32)
dist_o[np.where(land)] = 2 * np.arcsin(np.clip(dl / 2, 0, 1)) * R_EARTH


def polyline_pts(pts, step_km=18.0):
    out = []
    for (a1, b1), (a2, b2) in zip(pts[:-1], pts[1:]):
        u = unit(np.deg2rad(a1), np.deg2rad(b1)); v = unit(np.deg2rad(a2), np.deg2rad(b2))
        om = math.acos(max(-1, min(1, float(u @ v))))
        k = max(2, int(om * R_EARTH / step_km))
        for t in np.linspace(0, 1, k):
            s = math.sin(om)
            out.append((math.sin((1 - t) * om) * u + math.sin(t * om) * v) / s if s > 1e-9 else u)
    return np.array(out, np.float32)


def dist_to(pts, mask=None):
    tree = cKDTree(polyline_pts(pts))
    q = XYZ.reshape(-1, 3)
    dd, _ = tree.query(q, workers=-1)
    return (2 * np.arcsin(np.clip(dd / 2, 0, 1)) * R_EARTH).reshape(H, W).astype(np.float32)


# traçado ESQUEMÁTICO aproximado (não é dado batimétrico)
RIDGES = [
    [(-19, 66), (-24, 62), (-30, 56), (-33, 52), (-29, 45), (-28, 38), (-37, 30), (-45, 22), (-45, 15), (-42, 10), (-35, 5), (-20, 0), (-14, -8),
     (-13, -20), (-15, -35), (-12, -45), (-5, -52), (3, -55)],
    [(3, -55), (20, -52), (40, -50), (60, -47), (70, -38), (68, -25), (66, -12), (62, 0), (57, 12), (53, 12)],
    [(-109, 23), (-106, 10), (-104, 0), (-111, -10), (-113, -20), (-112, -30), (-111, -40), (-115, -50), (-130, -57), (-150, -60), (-170, -64), (170, -64), (160, -58), (145, -52), (110, -50), (80, -42), (70, -38)],
]
TRENCHES = [
    ([(-81, -4), (-80, -10), (-76, -15), (-72, -22), (-72, -30), (-74, -38), (-76, -45)], 4.6),
    ([(-105, 18), (-98, 15), (-92, 12), (-86, 10)], 4.2),
    ([(-70, 19.8), (-64, 19.5)], 4.6),
    ([(-25.5, -55), (-24, -58), (-27, -60)], 4.5),
    ([(-165, 53), (-175, 51), (-179.9, 51)], 4.0),
    ([(-173, -16), (-174, -24), (-176, -30), (-178, -38)], 4.8),
]
dr = np.full((H, W), 1e9, np.float32)
for rd in RIDGES:
    dr = np.minimum(dr, dist_to(rd))


def fbm(h, w, beta, seed):
    rng = np.random.default_rng(seed)
    f = np.fft.fft2(rng.standard_normal((h, w)))
    fy = np.fft.fftfreq(h)[:, None] * h / 2; fx = np.fft.fftfreq(w)[None, :] * w / 2
    k = np.sqrt(fx ** 2 + fy ** 2); k[0, 0] = 1
    a = np.fft.ifft2(f * k ** (-beta / 2)).real
    a -= a.mean()
    return (a / (a.std() + 1e-9)).astype(np.float32)


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)

n1 = fbm(H, W, 2.2, 11); n2 = fbm(H, W, 1.6, 12); n3 = fbm(H, W, 2.8, 13)
# fraturas: faixas perpendiculares às dorsais, aproximadas por ruído anisotrópico no entorno de dr
frac = np.sin(LON * 24 + n3 * 1.2) * np.exp(-dr / 1800.0)


def build(A):
    deep = RIDGE_TOP + (A - RIDGE_TOP) * np.minimum(1, np.sqrt(dr / 2200.0))
    dc = dist_c
    edge_d = 0.13 * smooth(dc / 85.0) ** .7 + (3.1 - 0.13) * smooth((dc - 85.0) / 260.0)
    wgt = smooth((dc - 260.0) / 700.0)
    z = edge_d * (1 - wgt) + np.maximum(deep, edge_d * (1 - wgt) + 0) * wgt
    hills = (0.22 * n1 + 0.10 * n2) * (0.35 + 0.65 * smooth(dc / 600.0)) * (0.5 + 0.5 * np.minimum(1, dr / 500.0))
    ridge_rough = 0.35 * n2 * np.exp(-dr / 220.0) + 0.22 * frac
    z = z + hills + ridge_rough
    for pts, amp in TRENCHES:
        dt = dist_to(pts)
        z = z + amp * np.exp(-(dt / 70.0) ** 2) - 0.25 * np.exp(-((dt - 170.0) / 70.0) ** 2)
    return np.maximum(z, 0.02)

wlat = np.cos(np.deg2rad(lat_g))[:, None] * np.ones((1, W))
wo = (wlat * ocean)
lo, hi = 3.0, 7.0
for _ in range(14):
    A = (lo + hi) / 2
    depth = build(A)
    mean = float((depth * wo).sum() / wo.sum())
    if mean > MEAN_DEPTH:
        hi = A
    else:
        lo = A
A = (lo + hi) / 2
depth = build(A)
mean_model = float((depth * wo).sum() / wo.sum())

# relevo continental esquemático
ridged = 1 - np.abs(fbm(H, W, 2.0, 21))
elev = 0.25 + 0.55 * np.clip(n1 * .5 + 1, 0, 3) + 1.0 * smooth(dist_o / 900.0) * ridged ** 2 * np.clip(n2 * .5 + .8, 0, 2)
elev = np.minimum(elev, 4.2).astype(np.float32)
h_km = np.where(ocean, -depth, elev).astype(np.float32)

# ---------------------------------------------------------------- normais (inclinação exagerada ×EX, tangente: u leste, v norte)
kmx = (2 * math.pi * R_EARTH * np.maximum(np.cos(np.deg2rad(lat_g)), .05) / W)[:, None]
kmy = math.pi * R_EARTH / H
hs = ndi.gaussian_filter(h_km, .8)
gx = (np.roll(hs, -1, 1) - np.roll(hs, 1, 1)) / (2 * kmx) * EX
gy = (hs[:-2] - hs[2:]) / (2 * kmy) * EX            # v cresce para o norte (linha acima)
gy = np.pad(gy, ((1, 1), (0, 0)), mode='edge')
nx, ny, nz = -gx, -gy, np.ones_like(gx)
ln = np.sqrt(nx ** 2 + ny ** 2 + nz ** 2)
normal = np.stack([nx / ln, ny / ln, nz / ln], -1) * .5 + .5
Image.fromarray((normal * 255).astype(np.uint8)).save(OUT / 'normal.png')

# altura 16 bits para deslocamento (-9..+5 km)
hh = np.array(Image.fromarray(((np.clip(h_km, -9, 5) + 9) / 14 * 65535).astype(np.uint16)).resize((HW, HH), Image.BILINEAR))
Image.fromarray(np.dstack([(hh >> 8).astype(np.uint8), (hh & 255).astype(np.uint8), np.zeros_like(hh, dtype=np.uint8)]), 'RGB').save(OUT / 'height_rg.png')   # R = byte alto, G = byte baixo

# ---------------------------------------------------------------- cores
def lerp3(a, b, t):
    return np.array(a, np.float32) * (1 - t[..., None]) + np.array(b, np.float32) * t[..., None]

lat_true = np.abs(np.rad2deg(LAT))
lat_abs = lat_true + 7.0 * ndi.gaussian_filter(n2, 6) * np.minimum(1, lat_true / 25.0)   # biomas irregulares, não faixas retas
nb = ndi.gaussian_filter(n1, 2)
# terra
trop = np.array([.16, .34, .13], np.float32); sav = np.array([.60, .50, .28], np.float32); temp = np.array([.26, .40, .17], np.float32); bor = np.array([.34, .38, .30], np.float32)
col_land = np.zeros((H, W, 3), np.float32)
t1 = smooth((lat_abs - 8) / 12.0)       # trópico -> savana/deserto
col_land = lerp3(trop, sav, t1 * (1 - smooth((lat_abs - 28) / 10.0)))
col_land = np.where((lat_abs > 28)[..., None], lerp3(sav, temp, smooth((lat_abs - 28) / 12.0)), col_land)
col_land = np.where((lat_abs > 52)[..., None], lerp3(temp, bor, smooth((lat_abs - 52) / 12.0)), col_land)
lonD, latD = np.rad2deg(LON), np.rad2deg(LAT)
ice_w = np.maximum(smooth((lat_abs - 64) / 8.0), smooth(((-latD) - 60) / 4.0))
gl = ((latD > 59.5) & (latD < 84) & (lonD > -74) & (lonD < -11)).astype(np.float32)
ice_w = np.maximum(ice_w, ndi.gaussian_filter(gl, 3))
ice_w = ice_w * land
ice = ice_w > .5
col_land = lerp3(col_land, np.array([.93, .96, .98], np.float32), np.clip(ice_w * 0.96, 0, 1))
col_land = col_land * (0.88 + 0.12 * np.clip(n2 * .4, -1, 1)[..., None]) + 0.03 * n1[..., None] * (1 - ice[..., None])
# fundo exposto (por profundidade)
shelf = np.array([.80, .70, .52], np.float32); slope = np.array([.60, .53, .46], np.float32); plain = np.array([.50, .45, .42], np.float32)
basalt = np.array([.27, .24, .24], np.float32); trench = np.array([.13, .12, .13], np.float32)
dd = depth
c = lerp3(shelf, slope, smooth((dd - .13) / 1.6))
c = lerp3(c, plain, smooth((dd - 2.8) / 1.4))
c = lerp3(c, basalt, np.clip(np.exp(-dr / 450.0), 0, 1))
c = lerp3(c, trench, smooth((dd - 6.0) / 2.0))
c = c * (0.90 + 0.10 * np.clip(n1, -1.5, 1.5)[..., None] * .7)
col_floor = c
col = np.where(ocean[..., None], col_floor, col_land)
rgba = np.dstack([np.clip(col, 0, 1), land.astype(np.float32)])
Image.fromarray((rgba * 255 + .5).astype(np.uint8), 'RGBA').save(OUT / 'color.png')

# água: tom por profundidade; alfa = oceano (borda suave)
oc_soft = ndi.gaussian_filter(ocean.astype(np.float32), 1.0)
tone = smooth(depth / 3.5)
water = lerp3(np.array([.10, .62, .78], np.float32), np.array([.02, .20, .56], np.float32), tone)
wrgba = np.dstack([water, oc_soft])
Image.fromarray((np.clip(wrgba, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(OUT / 'water.png')

# plâncton: pontos discretos, mais densos em plataformas, margens, altas latitudes e faixa equatorial
rng = np.random.default_rng(7)
dens = ocean * (0.35 * np.exp(-((dist_c - 150) / 420.0) ** 2) + 0.25 * smooth((lat_abs - 42) / 18.0) * (lat_abs < 72) + 0.18 * np.exp(-(lat_abs / 4.5) ** 2) + 0.05)
dens = dens * wlat
flat = (dens / dens.sum()).ravel()
idx = rng.choice(flat.size, size=3000, replace=False, p=flat)
pl = np.zeros((H, W), np.float32)
ys, xs = np.divmod(idx, W)
pl[ys, xs] = rng.uniform(.5, 1.0, size=len(ys))
pl = ndi.gaussian_filter(pl, 3.4) * 3.4 * 40
pl = np.clip(pl / max(pl.max(), 1e-6) * 1.6, 0, 1)
pl = pl * (pl > 0.18)
Image.fromarray((pl * 255).astype(np.uint8)).resize((HW, HH), Image.BILINEAR).save(OUT / 'plankton.png')

# nuvens: ruído sem emenda sobre a esfera (soma de ondas planas em 3D, sem esticar nos polos), com faixas de latitude
def sphere_noise(h, w, beta, nwaves, seed, kmin=1.6, kmax=48.0):
    rng = np.random.default_rng(seed)
    lo_ = (np.arange(w) + .5) / w * 2 * np.pi - np.pi
    la_ = np.pi / 2 - (np.arange(h) + .5) / h * np.pi
    LO, LA = np.meshgrid(lo_, la_)
    Pn = np.stack([np.cos(LA) * np.cos(LO), np.sin(LA), np.cos(LA) * np.sin(LO)], -1).astype(np.float32)
    out = np.zeros((h, w), np.float32)
    for _ in range(nwaves):
        k = float(np.exp(rng.uniform(np.log(kmin), np.log(kmax))))
        dvec = rng.standard_normal(3); dvec /= np.linalg.norm(dvec)
        out += (k ** (-beta / 2)) * np.cos(k * (Pn @ dvec.astype(np.float32)) + rng.uniform(0, 2 * np.pi))
    out -= out.mean()
    return (out / (out.std() + 1e-9)).astype(np.float32)

cn = sphere_noise(HH, HW, 1.1, 900, 31, kmin=2.5, kmax=110.0)
lat2 = np.deg2rad(90 - (np.arange(HH) + .5) / HH * 180)[:, None]
band = 0.45 * np.exp(-(np.rad2deg(lat2) / 10.0) ** 2) + 0.40 * np.exp(-((np.abs(np.rad2deg(lat2)) - 50) / 14.0) ** 2) - 0.10 * np.exp(-((np.abs(np.rad2deg(lat2)) - 25) / 7.0) ** 2)
cl = 0.40 + 0.30 * cn + 0.42 * band
cl = np.clip(cl, 0, 1)
Image.fromarray((cl * 255).astype(np.uint8)).save(OUT / 'clouds.png')

# ---------------------------------------------------------------- relatório
versions = {m: importlib.metadata.version(m) for m in ['numpy', 'scipy', 'Pillow', 'edge-tts', 'faster-whisper', 'ctranslate2', 'soundfile']}
versions['python'] = sys.version
for tool in ['ffmpeg', 'node']:
    versions[tool] = subprocess.run([ENV[tool], '-version' if tool == 'ffmpeg' else '--version'], capture_output=True, text=True, check=True).stdout.splitlines()[0]
versions['playwright-core'] = json.loads((LIB / 'node_modules/playwright-core/package.json').read_text())['version']
versions['three'] = json.loads((LIB / 'node_modules/three/package.json').read_text())['version']
model = {'model_status': 'esquemático, não é batimetria real', 'vertical_exaggeration': EX, 'target_mean_depth_km': MEAN_DEPTH,
         'model_mean_depth_km': round(mean_model, 4), 'abyssal_param_km': round(A, 3), 'ridge_top_km': RIDGE_TOP,
         'model_max_depth_km': round(float(depth[ocean].max()), 3), 'land_fraction': round(float(land_frac), 4),
         'ocean_fraction': round(1 - float(land_frac), 4), 'coast_source': str(COAST), 'coast_sha256': hashlib.sha256(COAST.read_bytes()).hexdigest(),
         'textures': {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(OUT.glob('*.png'))}}
(P / 'sources/dependencies.json').write_text(json.dumps({'fonts': font_src, 'versions': versions, 'model': model, 'no_shaders': True, 'no_external_images': True, 'runtime': ENV}, ensure_ascii=False, indent=2), encoding='utf-8')
(OUT / 'model.json').write_text(json.dumps(model, indent=2), encoding='utf-8')
print(f'Ativos prontos. Modelo: profundidade média {mean_model:.3f} km (alvo {MEAN_DEPTH}), máx {depth[ocean].max():.2f} km, oceano {100*(1-land_frac):.1f}% da grade; nenhuma imagem externa.')
