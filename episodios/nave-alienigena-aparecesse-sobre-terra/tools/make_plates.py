"""Placas ilustrativas da nave, 100 % procedurais e determinísticas. Desenho original deste episódio.
Mesma graduação do STYLE.md §6 para todas as placas: duotone #0E1013 -> #ECE7D8."""
import json
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

from common import *

W, H = 1320, 2340
D0, D1 = np.array([0x0E, 0x10, 0x13], float), np.array([0xEC, 0xE7, 0xD8], float)
OUT = P / 'assets/plates'
OUT.mkdir(parents=True, exist_ok=True)


def fbm(seed, oct=6, base=340, h=H, w=W, gain=.56):
    r = np.random.default_rng(seed)
    out = np.zeros((h, w))
    amp = 1.0
    sig = base
    for _ in range(oct):
        out += amp * gaussian_filter(r.standard_normal((h, w)), sig, mode='wrap') * sig
        amp *= gain
        sig /= 2
    out -= out.min()
    return out / out.max()


def grade(y):
    lo, hi = np.percentile(y, .5), np.percentile(y, 99.6)
    v = np.clip((y - lo) / max(hi - lo, 1e-6), 0, 1) ** (1 / 1.05)
    s = v * v * (3 - 2 * v)
    v = .65 * v + .35 * s
    v = (8 + v * (232 - 8)) / 255
    return v


def duo(v):
    return np.clip(D0 + v[..., None] * (D1 - D0), 0, 255).astype('uint8')


def vignette(h=H, w=W, k=.52):
    y, x = np.mgrid[0:h, 0:w]
    r = np.sqrt(((x - w / 2) / (w * .72)) ** 2 + ((y - h / 2) / (h * .72)) ** 2)
    return 1 - k * np.clip(r, 0, 1) ** 2.4


def sky(top, bot, horizon=H, curve=1.25):
    y = np.arange(H) / max(horizon, 1)
    return np.repeat((bot + (top - bot) * (1 - np.clip(y, 0, 1)) ** curve)[:, None], W, 1)


def stars(seed, amount):
    r = np.random.default_rng(seed)
    a = np.zeros((H, W))
    n = int(amount)
    ys, xs = r.integers(0, H, n), r.integers(0, W, n)
    a[ys, xs] = r.random(n) ** 3
    return gaussian_filter(a, .8) * 3.5


def ship(cx, cy, L, Wd, ang, light=(0.3, -0.75, 0.6), haze=.22, sky_l=.5, seed=7):
    """Lança longa e afilada: costelas transversais, trilhos longitudinais, placas, uma costura pálida no ventre."""
    y, x = np.mgrid[0:H, 0:W]
    c, s = np.cos(ang), np.sin(ang)
    u = ((x - cx) * c + (y - cy) * s) / (L / 2)
    v = (-(x - cx) * s + (y - cy) * c) / (Wd / 2)
    # perfil assimétrico: proa aguda em u=+1, popa escalonada em u=-1
    au = np.clip((u + 1) / 2, 0, 1)
    h = np.where(u > 0, (1 - np.clip(u, 0, 1) ** 1.45) ** .72, (1 - np.clip(-u, 0, 1) ** 3.4) ** .55)
    steps = 1 - .07 * (np.floor(np.clip(-u, 0, 1) * 5) / 5)
    h = np.maximum(h * steps, 1e-4)
    sv = v / h
    inside = (np.abs(u) < 1) & (np.abs(sv) < 1)
    edge = np.clip((1 - np.abs(sv)) * h * Wd / 2 / 2.2, 0, 1) * np.clip((1 - np.abs(u)) * L / 2 / 2.2, 0, 1)
    alpha = inside * edge
    nz = np.sqrt(np.clip(1 - sv ** 2, 0, 1))
    lx, ly, lz = light
    diff = np.clip(sv * ly + nz * lz + np.clip(u, -1, 1) * lx * .25, 0, 1)
    r = np.random.default_rng(seed)
    n1 = r.random(4096)
    # módulos ao longo do casco e faixas transversais: placas grandes, escala de cidade
    mod = (u + 1) * 58
    im = np.floor(mod).astype(int)
    fm = mod - im
    band = np.floor((sv + 1) * 8).astype(int)
    fb = (sv + 1) * 8 - band
    key = (im * 37 + band * 311) % 4096
    pan = n1[key]
    fine_m = (u + 1) * 610
    fine_b = (sv + 1) * 52
    fk = (np.floor(fine_m).astype(int) * 61 + np.floor(fine_b).astype(int) * 17) % 4096
    greeble = n1[fk]
    trench_m = (fm < .05) * .8 + ((im % 9 == 0) & (fm < .22)) * .95
    trench_b = (np.abs(fb - .5) > .47) * .55
    # uma coluna dorsal alta e duas galerias contínuas
    ridge = np.exp(-((sv + .28) / .05) ** 2)
    gal = np.exp(-((sv - .2) / .022) ** 2) + np.exp(-((sv - .34) / .012) ** 2)
    albedo = .34 + .22 * pan ** 1.5 + .08 * (greeble - .5)
    albedo = albedo * (1 - np.clip(trench_m, 0, 1) * .9) * (1 - trench_b * .7)
    albedo = albedo + ridge * .28 + gal * .32
    lum = np.clip(albedo, 0, 1) * (.14 + .95 * diff)
    # borda iluminada do lado do sol
    rim = np.clip((sv * np.sign(ly) - .86) / .14, 0, 1) ** 2 * .7
    lum = lum + rim
    # costura ventral pálida
    seam = np.exp(-((sv - .62) / .018) ** 2) * (np.abs(u) < .94) * (.4 + .6 * (np.sin(u * 900) > -.3))
    lum = lum + seam * .95
    lum = lum * (1 - haze) + sky_l * haze
    return np.clip(lum, 0, 1), np.clip(alpha, 0, 1)


def over(base, lum, a):
    return base * (1 - a) + lum * a


def save_bg(name, y):
    v = grade(y) * vignette()
    Image.fromarray(duo(v)).save(OUT / f'{name}.jpg', quality=90, subsampling=0)


def save_rgba(name, v, a):
    rgb = duo(np.clip(v, 0, 1))
    Image.fromarray(np.dstack([rgb, (np.clip(a, 0, 1) * 255).astype('uint8')]), 'RGBA').save(OUT / f'{name}.png', optimize=True)


def skyline(seed, base, h_max, dens=26):
    r = np.random.default_rng(seed)
    a = np.zeros((H, W))
    lum = np.zeros((H, W))
    x = -20
    while x < W + 20:
        bw = int(r.integers(44, 150))
        bh = int(r.uniform(.22, 1) ** 1.6 * h_max)
        top = base - bh
        a[max(top, 0):H, max(x, 0):min(W, x + bw)] = 1
        rows = np.arange(top + 10, H, 18)
        for yy in rows:
            for xx in range(x + 7, x + bw - 7, 14):
                if r.random() < .3 and 0 <= xx < W - 8 and 0 <= yy < H - 10:
                    lum[yy:yy + 8, xx:xx + 6] = r.uniform(.45, 1)
        x += bw + int(r.integers(-6, 18))
    return gaussian_filter(lum, .6), a


# === Placas ===
def p_dawn():
    b = sky(.74, .22, H * .78, 1.3)
    c = fbm(11, base=280)
    b = b * (.86 + .22 * c)
    l, a = ship(W * .62, H * .3, 3600, 640, -.15, light=(.2, .9, .45), haze=.24, sky_l=float(b[int(H * .3), W // 2]))
    save_bg('dawn_bg', over(b, l, a))
    lum, al = skyline(31, int(H * .82), int(H * .3))
    fg = .04 + lum * .9
    save_rgba('dawn_fg', fg, al)


def p_sea():
    b = sky(.82, .3, H * .62, 1.5)
    c = fbm(13, base=200)
    b = b * (.82 + .3 * c)
    l, a = ship(-260, H * .3, 3000, 400, -.07, light=(.4, .85, .4), haze=.3, sky_l=.55, seed=9)
    y = over(b, l, a)
    # mar
    h0 = int(H * .62)
    r2 = np.random.default_rng(21)
    hor = np.arange(H - h0) / (H - h0)
    n = r2.standard_normal((H - h0, W))
    wave = sum(gaussian_filter(n, (sy, sx), mode='wrap') * sx ** .4 for sy, sx in [(1.2, 26), (3, 60), (7, 120), (14, 240)])
    wave = (wave - wave.min()) / (wave.max() - wave.min())
    wave = (wave ** 2.2) * (.35 + 1.0 * hor[:, None])
    g = np.exp(-((np.arange(W) - W * .46) / (W * (.08 + .4 * hor[:, None]))) ** 2)
    y[h0:] = (.06 + .3 * (1 - hor[:, None]) ** 2) * (.7 + wave * 1.4) + g * .55 * wave
    save_bg('sea_bg', y)


def p_dunes():
    b = sky(.66, .34, H * .62, 1.2)
    c = fbm(14, base=380)
    b = b * (.85 + .2 * c)
    l, a = ship(W * 1.18, H * .32, 3000, 500, .09, light=(-.25, .9, .45), haze=.3, sky_l=.55, seed=12)
    y = over(b, l, a)
    # dunas em camadas
    r = np.random.default_rng(5)
    X = np.arange(W)
    for k, (base, amp, tone) in enumerate([(.6, .05, .28), (.68, .08, .2), (.78, .1, .13), (.9, .12, .08)]):
        ph = r.random(4) * 6.28
        ridge = H * base + amp * H * (np.sin(X / 240 + ph[0]) * .6 + np.sin(X / 113 + ph[1]) * .3 + np.sin(X / 47 + ph[2]) * .1)
        mask = (np.arange(H)[:, None] > ridge)
        shade = tone * (1 + .35 * np.clip((np.sin(X / 90 + ph[3]))[None], -1, 1))
        y = np.where(mask, shade, y)
    save_bg('dunes_bg', y)


def p_peaks():
    b = sky(.5, .18, H * .55, 1.1) + stars(15, 900) * .4
    l, a = ship(W * .62, H * .28, 3000, 520, .62, light=(.3, .85, .5), haze=.14, sky_l=.3, seed=14)
    y = over(b, l, a)
    r = np.random.default_rng(6)
    X = np.arange(W)
    sn = fbm(33, base=26, oct=4, gain=.7)
    for k, (base, amp, tone) in enumerate([(.54, .12, .3), (.68, .15, .17), (.82, .16, .08)]):
        rid = np.zeros(W)
        for o in range(7):
            f = 2 ** o
            rid += np.interp(X, np.linspace(0, W, 6 * f), r.random(6 * f)) * .5 ** o
        rid = rid / rid.max()
        ridge = H * base - amp * H * rid
        m = np.arange(H)[:, None] > ridge
        snow = (np.arange(H)[:, None] - ridge)
        v = tone + .5 * np.clip(1 - snow / (70 + 90 * sn), 0, 1) * (k < 2)
        y = np.where(m, v, y)
    save_bg('peaks_bg', y)


def p_street():
    b = sky(.56, .3, H * .55, 1.0)
    c = fbm(16, base=260)
    b = b * (.85 + .24 * c)
    l, a = ship(W * .42, H * .2, 3400, 620, -.42, light=(.1, .9, .4), haze=.28, sky_l=.5, seed=17)
    y = over(b, l, a)
    # prédios em duas distâncias, com névoa clara atrás da multidão
    lum, al = skyline(44, int(H * .58), int(H * .3))
    y = over(y, .2 + lum * .2, al)
    lum2, al2 = skyline(47, int(H * .62), int(H * .18))
    y = over(y, .09 + lum2 * .5, al2)
    yy, xx = np.mgrid[0:H, 0:W]
    y = y + np.exp(-((yy - H * .62) / (H * .07)) ** 2) * .36
    save_bg('street_bg', y)
    # multidão em contraluz; poucos celulares, pequenos
    r = np.random.default_rng(8)
    fg = np.zeros((H, W))
    af = np.zeros((H, W))
    for i in range(170):
        cx = r.uniform(-40, W + 40)
        d = r.random() ** 1.5
        cy = H * (.6 + .14 * d)
        rad = 16 + 60 * d
        t = (xx - cx) ** 2 / rad ** 2 + (yy - cy) ** 2 / (rad * 1.2) ** 2 < 1
        shoulders = (np.abs(xx - cx) < rad * 1.9) & (yy > cy + rad * 1.1)
        af = np.maximum(af, (t | shoulders).astype(float))
        if i % 9 == 0 and d < .4:
            ph = (np.abs(xx - cx - rad * 1.0) < rad * .24) & (np.abs(yy - cy + rad * 1.9) < rad * .42)
            arm = (np.abs((xx - cx) - (yy - cy) * -.34 - rad * .8) < rad * .13) & (yy > cy - rad * 1.5) & (yy < cy + rad * 1.2)
            af = np.maximum(af, (ph | arm).astype(float))
            scr = (np.abs(xx - cx - rad * 1.0) < rad * .19) & (np.abs(yy - cy + rad * 1.9) < rad * .36)
            fg = np.where(scr, r.uniform(.5, .85), fg)
    save_rgba('street_fg', .035 + gaussian_filter(fg, .8), af)


def p_orbit():
    y = np.zeros((H, W)) + stars(17, 2600) * .9
    # Terra como limbo inferior, nuvens sem contornos reconhecíveis
    Y, X = np.mgrid[0:H, 0:W]
    R = 2300
    ex, ey = W * .42, H + R - H * .34
    d = np.sqrt((X - ex) ** 2 + (Y - ey) ** 2)
    inside = d < R
    cloud = gaussian_filter(fbm(23, base=70, oct=7, gain=.62), (2, 9))
    land = fbm(25, base=260, oct=5)
    day = np.clip((Y - (ey - R)) / (H * .12), 0, 1)
    earth = (.08 + .36 * np.clip((cloud - .42) * 3.4, 0, 1) ** 1.6 + .05 * gaussian_filter(land, 30)) * (.2 + .8 * np.clip(1 - (R - d) / 1100, 0, 1) ** .6)
    earth = earth * (.5 + .6 * (1 - np.clip((X - W * .85) / 700, 0, 1)))
    y = np.where(inside, earth, y)
    atm = np.exp(-((d - R) / 16) ** 2) * .9 + np.exp(-((d - R) / 90) ** 2) * (d > R) * .34
    y = np.clip(y + atm * .95, 0, 1)
    # a nave inteira, afilada, sobre o limbo; escala de cenário
    l, a = ship(W * .62, H * .28, 1180, 210, -.3, light=(.45, .8, .5), haze=.03, sky_l=.02, seed=21)
    y = over(y, l, a)
    # sombra da nave no planeta
    sd = np.exp(-(((X - W * .36) * np.cos(.3) + (Y - H * .66) * np.sin(.3)) ** 2 / (520 ** 2) + ((Y - H * .66) * np.cos(.3) - (X - W * .36) * np.sin(.3)) ** 2 / (78 ** 2)))
    y = y * (1 - .55 * sd * inside)
    save_bg('orbit_bg', y)


def p_antenna():
    b = sky(.34, .12, H * .75, 1.0) + stars(18, 1200) * .55
    l, a = ship(W * .5, H * .19, 3400, 690, .02, light=(.1, .8, .55), haze=.1, sky_l=.2, seed=22)
    y = over(b, l, a)
    yy, xx = np.mgrid[0:H, 0:W]
    # antena parabólica vista de baixo: prato, costelas, foco suspenso e torre treliçada
    cx, cy = W * .5, H * .62
    Rx, Ry = 470, 150
    rim_e = ((xx - cx) / Rx) ** 2 + ((yy - cy) / Ry) ** 2
    ang_d = np.arctan2((yy - cy) / Ry, (xx - cx) / Rx)
    dish = rim_e < 1
    rr = np.sqrt(np.clip(rim_e, 0, 1))
    tone_d = .09 + .1 * np.clip(rim_e, 0, 1) + .05 * (np.mod(ang_d * 6 / 3.14159, 1) < .05) + .1 * (np.abs(rr - .62) < .012) + .08 * (np.abs(rr - .32) < .012)
    y = np.where(dish, tone_d, y)
    edge = np.abs(np.sqrt(np.clip(rim_e, 0, 2)) - 1) < .012
    y = np.where(edge & (yy < cy + Ry + 4), .78, y)
    y = np.where(edge & (yy >= cy), .4, y)
    fx, fy = cx, cy - 330
    for ex_, ey_ in [(cx - Rx * .72, cy + 18), (cx + Rx * .72, cy + 18), (cx - Rx * .2, cy + Ry * .86), (cx + Rx * .2, cy + Ry * .86)]:
        t = np.clip(((xx - fx) * (ex_ - fx) + (yy - fy) * (ey_ - fy)) / ((ex_ - fx) ** 2 + (ey_ - fy) ** 2), 0, 1)
        dist = np.hypot(xx - (fx + t * (ex_ - fx)), yy - (fy + t * (ey_ - fy)))
        y = np.where(dist < 3.2, .03, y)
    y = np.where(((xx - fx) ** 2 + (yy - fy) ** 2) < 32 ** 2, .05, y)
    y = np.where(((xx - fx) ** 2 + (yy - fy) ** 2) < 11 ** 2, .96, y)
    ty0 = cy + Ry * .7
    half = 46 + np.clip((yy - ty0) * .32, 0, 240)
    tower = (np.abs(xx - cx) < half) & (yy > ty0)
    lat = (np.mod((yy - ty0) + (xx - cx) * .9, 96) < 5) | (np.mod((yy - ty0) - (xx - cx) * .9, 96) < 5) | (np.abs(np.abs(xx - cx) - half) < 5)
    y = np.where(tower, .025, y)
    y = np.where(tower & lat, .22, y)
    # terreno
    y = np.where(yy > H * .9, .05, y)
    save_bg('antenna_bg', y)


def p_clouds():
    c = fbm(41, base=210, oct=5, gain=.62)
    a = np.clip((c - .5) / .3, 0, 1) ** 1.8 * .72
    save_rgba('clouds', .78 * np.ones_like(c), a)


def p_map():
    src = LIB / 'output/terra-com-aneis/src/coastlines.geojson'
    g = json.loads(src.read_text(encoding='utf-8'))
    box = (-105, -60, 40, 62)
    feats = []
    for f in g['features']:
        geom = f['geometry']
        polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else ([geom['coordinates']] if geom['type'] == 'Polygon' else [])
        lines = geom['coordinates'] if geom['type'] == 'MultiLineString' else ([geom['coordinates']] if geom['type'] == 'LineString' else [])
        for ring in [p[0] for p in polys] + lines:
            ptsx = [q for q in ring if box[0] <= q[0] <= box[2] and box[1] <= q[1] <= box[3]]
            if len(ptsx) >= 3:
                feats.append([[round(q[0], 2), round(q[1], 2)] for q in ring])
    # Limite o recorte: nada a leste de 40°E, nada do leste asiático em quadro.
    (P / 'assets/map.json').write_text(json.dumps({'source': 'Natural Earth 1:110m (via Lemo output/terra-com-aneis/src/coastlines.geojson)', 'box': box, 'rings': feats}), encoding='utf-8')
    print('Mapa: anéis', len(feats))


def tiles():
    r = np.random.default_rng(99)
    for i in range(6):
        n = np.clip(gaussian_filter(r.standard_normal((512, 512)), .7) * .9 + .5, 0, 1)
        Image.fromarray((n * 255).astype('uint8')).save(OUT / f'grain{i}.png')


if __name__ == '__main__':
    for fn in [p_dawn, p_sea, p_dunes, p_peaks, p_street, p_orbit, p_antenna, p_clouds, p_map, tiles]:
        fn()
    print('Placas prontas')
