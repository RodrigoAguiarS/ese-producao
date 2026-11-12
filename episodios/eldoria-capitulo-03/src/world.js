// world.js — cenários do Capítulo 3 (autorais): borda do Bosque de Velin, crista das colinas em lapso de tempo, a torre de Céu-Alto
// (exterior de dia, no poente e à noite), a torre em corte, a mesa dos registros, a ocular do telescópio, o terraço da batalha,
// o mapa de Eldoria e o interior da cúpula. Tudo em índices da paleta da série; luz por índice; degradês por Bayer.
import { FB, W, H, T, C, LIGHT, DARK, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, step, mod } from './serie/px.js';
import { capsule } from './serie/chars.js';
import { telescope, fenda } from './serie/ceu.js';

// —— utilidades ——
function clouds(fb, t, sp, y0, y1, n, seed, cols = [C.white, C.pale, C.sky]) {
  for (let i = 0; i < n; i++) { const w = 18 + hash(i, seed) * 30, x = mod(hash(i, seed + 1) * 260 + t * sp * (.7 + hash(i, seed + 2) * .6), 260) - 50, y = y0 + hash(i, seed + 3) * (y1 - y0);
    for (let j = -8; j <= 6; j++) for (let k = -w; k <= w; k++) { const X = Math.round(x + k), Y = Math.round(y + j), u = k / w, top = -(1 - u * u) * 7 - Math.sin(u * 6 + i) * 2;
      if (j < top || j > 4 * (1 - u * u) + 1) continue; const v = (j - top) / (5 + 7 * (1 - u * u)); fb.px(X, Y, v < .35 ? cols[0] : bayer(X, Y) < .55 ? cols[1] : cols[2]); } }
}
export function stars(fb, t, y0, y1, n, seed, tw = 1) {
  for (let i = 0; i < n; i++) { const X = Math.floor(hash(i, seed) * W), Y = Math.floor(y0 + hash(i, seed + 1) * (y1 - y0)), b = hash(i, seed + 2);
    const on = step(t + b * 3, 3) % 7 !== 0 || !tw; if (!on) continue;
    fb.px(X, Y, b > .85 ? C.white : b > .5 ? C.pale : C.sky); if (b > .95) { fb.px(X + 1, Y, C.sky); fb.px(X - 1, Y, C.sky); fb.px(X, Y + 1, C.sky); fb.px(X, Y - 1, C.sky); } }
}
function hillLine(fb, yAt, cols, yMax = H) { for (let x = 0; x < W; x++) { const y0 = Math.round(yAt(x)); for (let y = Math.max(0, y0); y < yMax; y++) { const v = (y - y0); fb.px(x, y, v === 0 ? cols[0] : typeof cols[1] === 'function' ? cols[1](x, y, v) : cols[1]); } } }
const grassTex = (a, b, c) => (x, y, v) => { const h = hash(x, y >> 1, 5); return h < .08 ? c : bayer(x, y) < .35 ? b : a; };

// ===================== CENA 1: borda do Bosque de Velin (manhã), mundo de 360 px =====================
export const FLOOR1 = 176, EDGE1 = 150;
export function forestEdge(fb, t, camX) {
  fb.gradV(0, 0, W, 150, [C.sky, C.sky, C.pale]);
  clouds(fb, t, 3, 22, 70, 5, 31);
  const far = camX * .3, mid = camX * .6;
  hillLine(fb, x => 128 + Math.sin((x + far) * .02) * 8 + vnoise((x + far) * .05, 2) * 6, [C.pale, (x, y) => bayer(x, y) < .5 ? C.sky : C.pale], 180);
  hillLine(fb, x => 146 + Math.sin((x + mid) * .03 + 1) * 6 + vnoise((x + mid) * .07, 4) * 5, [C.moss, grassTex(C.lgreen, C.moss, C.green)], 180);
  // chão: capim e a trilha de terra
  for (let y = 158; y < H; y++) for (let x = 0; x < W; x++) { const wx = x + camX, path = Math.abs(y - (FLOOR1 + 4) - Math.sin(wx * .02) * 2) < 4;
    fb.px(x, y, path ? (bayer(x, y) < .4 ? C.tan : C.sand) : y > 200 ? (bayer(x, y) < .5 ? C.green : C.dgreen) : grassTex(C.lgreen, C.green, C.moss)(wx, y)); }
  // o bosque à esquerda: troncos de faia lisos e cinza, copa escura, cogumelos azuis
  const trees = [[-10, 7], [18, 6], [44, 8], [76, 6], [104, 7], [128, 5]];
  for (let y = 0; y < 96; y++) for (let x = 0; x < W; x++) { const wx = x + camX; if (wx > EDGE1 + 20 + Math.sin(y * .2) * 6) continue; const edge = wx > EDGE1 - 6 + Math.sin(y * .3) * 8;
    const v = y / 96; if (y > 70 + Math.sin(wx * .15) * 10 + (edge ? -20 : 0)) continue; fb.px(x, y, bayer(x, y) < v * .6 + (edge ? .3 : 0) ? C.green : (hash(wx >> 2, y >> 2, 9) < .2 ? C.green : C.dgreen)); }
  for (const [tx, w] of trees) { const x0 = Math.round(tx - camX); for (let y = 40; y < FLOOR1 + 4; y++) for (let i = -w; i <= w; i++) { const u = i / w;
    fb.px(x0 + i, y, u < -.6 ? C.stoneL : u < .2 ? (bayer(x0 + i, y) < .5 ? C.stoneL : C.stone) : u < .7 ? C.stone : C.stoneD); }
    for (let i = -w - 2; i <= w + 2; i++) fb.px(x0 + i, FLOOR1 + 4, C.stoneD); }
  for (let i = 0; i < 14; i++) { const wx = hash(i, 51) * (EDGE1 - 10), x = Math.round(wx - camX), y = FLOOR1 + 6 + Math.round(hash(i, 52) * 8);
    fb.rect(x, y - 2, 1, 2, C.white); fb.rect(x - 2, y - 4, 5, 2, C.sky); fb.rect(x - 1, y - 5, 3, 1, C.pale); fb.glow(x, y - 4, 1, 4, LIGHT); }
}
// sombra da copa sobre quem está debaixo dela (luz por índice, borda pontilhada)
export function canopyShade(fb, camX) { fb.remap(0, 40, W, 150, DARK, (x, y) => { const d = EDGE1 - 8 - (x + camX) + Math.sin(y * .3) * 6; return d > 6 || (d > -6 && bayer(x, y) < (d + 6) / 12); }); }
// primeiro plano: samambaias (1,4×)
export function ferns(fb, camX) { for (let i = 0; i < 6; i++) { const x0 = Math.round(i * 70 - camX * 1.4 + 20), y0 = 300; for (let k = -4; k <= 4; k++) { for (let s = 0; s < 34; s++) { const X = Math.round(x0 + k * 4 + Math.sin(s * .1) * k * 2), Y = y0 - s; fb.px(X, Y, s % 3 ? C.dgreen : C.green); if (s % 4 === 0) { fb.px(X - 1, Y, C.green); fb.px(X + 1, Y, C.dgreen); } } } } }

// ===================== CENA 2: a crista das colinas em lapso de tempo =====================
export const RIDGE = [[24, 236], [96, 214], [44, 196], [118, 178], [70, 164], [150, 150]];
export function ridgePos(s) {   // s 0..1 ao longo da trilha em zigue-zague
  const seg = []; let L = 0; for (let i = 0; i < RIDGE.length - 1; i++) { const d = Math.hypot(RIDGE[i + 1][0] - RIDGE[i][0], RIDGE[i + 1][1] - RIDGE[i][1]); seg.push(d); L += d; }
  let d = clamp(s, 0, 1) * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const q = d / seg[i]; return [lerp(RIDGE[i][0], RIDGE[i + 1][0], q), lerp(RIDGE[i][1], RIDGE[i + 1][1], q), RIDGE[i + 1][0] < RIDGE[i][0]]; } d -= seg[i]; }
  return [...RIDGE[RIDGE.length - 1], false];
}
export function ridge(fb, t, ph, glint) {
  fb.gradV(0, 0, W, 170, [C.blue, C.sky, C.sky, C.pale]);
  const a = Math.PI * (1 - ph), sx = 90 + Math.cos(a) * 120, sy = 196 - Math.sin(a) * 160;
  fb.glow(sx, sy, 6, 18, LIGHT); fb.disc(Math.round(sx), Math.round(sy), 6, C.white); fb.disc(Math.round(sx), Math.round(sy), 4, C.white);
  clouds(fb, t, 55, 30, 110, 7, 77);
  hillLine(fb, x => 150 + Math.sin(x * .025) * 7 + vnoise(x * .06, 7) * 6, [C.pale, (x, y) => bayer(x, y) < .55 ? C.sky : C.pale], 230);
  hillLine(fb, x => 160 + Math.sin(x * .04 + 2) * 6, [C.moss, grassTex(C.moss, C.lgreen, C.green)], 240);
  // a colina de perto, com a trilha em zigue-zague
  hillLine(fb, x => 146 + (180 - x) * .05 + Math.sin(x * .05) * 3, [C.moss, (x, y) => { const v = (y - 150) / 170; return bayer(x, y) < v * 1.4 ? (v > .5 ? C.dgreen : C.green) : grassTex(C.lgreen, C.moss, C.green)(x, y); }]);
  for (let i = 0; i < RIDGE.length - 1; i++) { const [x0, y0] = RIDGE[i], [x1, y1] = RIDGE[i + 1]; for (let s = 0; s <= 1; s += .01) { const X = Math.round(lerp(x0, x1, s)), Y = Math.round(lerp(y0, y1, s)); fb.rect(X - 1, Y, 3, 2, C.sand); fb.px(X - 1, Y + 2, C.tan); } }
  // tufos de capim balançando
  for (let i = 0; i < 40; i++) { const x = Math.round(hash(i, 61) * W), y = Math.round(170 + hash(i, 62) * 140), sw = Math.round(Math.sin(t * 5 + i) * 1); fb.px(x + sw, y - 2, C.lgreen); fb.px(x, y - 1, C.green); fb.px(x + 1 + sw, y - 3, C.moss); }
  // o brilho de cobre lá no alto (a torre ainda é um ponto)
  if (glint > 0) { const X = 166, Y = 141; fb.rect(X, Y - 6, 2, 6, C.stoneL); fb.px(X, Y - 7, C.bronze); fb.px(X + 1, Y - 7, C.orange); if (step(t, 6) % 2) { fb.px(X, Y - 8, C.white); fb.px(X - 1, Y - 7, C.white); fb.px(X + 2, Y - 7, C.white); fb.glow(X, Y - 7, 1, 5, LIGHT); } }
}

// ===================== A TORRE (exterior): (cx, base) pé da torre; k escala; o: slit 0..1, scope ângulo|null, glint u, night, lit =====================
export function tower(fb, t, cx, base, k = 1, o = {}) {
  const R = Math.round(24 * k), Hh = Math.round(150 * k), top = base - Hh, ry = Math.round(23 * k), rx = R + Math.round(2 * k);
  // corpo cilíndrico de pedra clara
  for (let y = top; y <= base; y++) for (let x = -R; x <= R; x++) { const u = x / R, X = cx + x, lit = .62 - (u + 1) * .42 + (y - top) / Hh * -.08;
    const course = mod(y - top, Math.max(3, Math.round(6 * k))) === 0, joint = mod(Math.round(x + (Math.floor((y - top) / Math.max(3, Math.round(6 * k))) % 2) * 5 * k), Math.max(4, Math.round(10 * k))) === 0 && Math.abs(u) < .9;
    let c = bayer(X, y) < lit ? C.stoneL : (bayer(X, y) < lit + .45 ? C.stone : C.stoneD); if (Math.abs(u) > .93) c = C.stoneD; if ((course || joint) && c !== C.stoneD) c = c === C.stoneL ? C.stone : C.stoneD;
    fb.px(X, y, c); }
  // janelas em arco (acesas de noite)
  for (const [fy, fx] of [[.3, -.25], [.55, .2], [.8, -.1]]) { const wy = Math.round(top + fy * Hh), wx = Math.round(cx + fx * R), ww = Math.max(1, Math.round(3 * k)), wh = Math.max(2, Math.round(9 * k));
    for (let j = 0; j < wh; j++) for (let i = -ww; i <= ww; i++) { if (j < ww && i * i + (j - ww) * (j - ww) > ww * ww) continue; fb.px(wx + i, wy + j, o.lit ? (j > wh * .5 ? C.orange : C.sand) : (i < 0 ? C.night : C.ink)); }
    if (o.lit) fb.glow(wx, wy + wh / 2, 1, 6 * k, LIGHT); }
  // porta na base
  const dw = Math.max(2, Math.round(5 * k)), dh = Math.max(4, Math.round(14 * k)); for (let j = 0; j < dh; j++) for (let i = -dw; i <= dw; i++) { if (j < dw && i * i + (j - dw) ** 2 > dw * dw) continue; fb.px(cx - Math.round(4 * k) + i, base - dh + j, Math.abs(i) === dw ? C.stoneD : C.dbrown); }
  // terraço em anel com parapeito (a varanda da cúpula)
  const ty = top + Math.round(4 * k), TR = R + Math.round(6 * k);
  for (let x = -TR; x <= TR; x++) { const u = x / TR; for (let j = 0; j < Math.max(2, Math.round(4 * k)); j++) fb.px(cx + x, ty + j, j === 0 ? C.stoneL : u > .6 ? C.stoneD : C.stone); }
  for (let x = -TR; x <= TR; x += Math.max(2, Math.round(4 * k))) for (let j = 1; j <= Math.max(2, Math.round(5 * k)); j++) fb.px(cx + x, ty - j, x > TR * .6 ? C.stoneD : C.stone);
  fb.hline(cx - TR, cx + TR, ty - Math.max(2, Math.round(5 * k)) - 1, C.stoneL);
  // cúpula de cobre (hemisfério), meridianos, fresta
  const dy0 = ty - Math.max(2, Math.round(5 * k)) - 1, slit = o.slit ?? 1, sw = .13 * slit;
  for (let y = -ry; y <= 0; y++) for (let x = -rx; x <= rx; x++) { const u = x / rx, v = y / ry; if (u * u + v * v > 1) continue; const X = cx + x, Y = dy0 + y;
    const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v)), lit = (-u * .55 - v * .45 + nz * .6), mer = Math.abs(Math.sin(Math.asin(clamp(u / Math.sqrt(Math.max(.01, 1 - v * v)), -1, 1)) * 4)) < .1;
    let c = lit > .78 ? C.sand : lit > .5 ? C.orange : lit > .2 ? (bayer(X, Y) < lit ? C.orange : C.bronze) : lit > -.1 ? C.brown : C.dbrown;
    if (mer && c !== C.dbrown) c = c === C.sand ? C.orange : C.brown;
    if (Math.abs(u) < sw && v < -.05) c = Math.abs(u) > sw - .04 ? C.dbrown : (o.night ? C.night : C.ink);
    if (o.glint !== undefined && Math.abs(u - o.glint) < .07 && v < -.1) c = C.white;
    fb.px(X, Y, c); }
  fb.disc(cx, dy0 - ry - Math.round(1.5 * k), Math.max(1, 1.6 * k), C.bronze); fb.px(cx, dy0 - ry - Math.round(2 * k), C.sand);
  if (o.scope !== undefined && o.scope !== null && slit > .3) telescope(fb, cx + Math.round(2 * k), dy0 - Math.round(ry * .45), o.scope, 30 * k, k * .8, { mount: false });
  return { top, ty, dome: [cx, dy0 - ry], slitTop: [cx, dy0 - ry] };
}

// ===================== CENA 3: revelação (grua por cima da crista) =====================
export function towerDay(fb, t, p) {   // p 0..1 da grua
  fb.gradV(0, 0, W, 240, [C.blue, C.blue, C.sky, C.pale]);
  clouds(fb, t, 4, 30, 140, 5, 91);
  const off = Math.round((1 - eo(p)) * 60);
  hillLine(fb, x => 236 + off + Math.sin(x * .03) * 5, [C.pale, (x, y) => bayer(x, y) < .5 ? C.sky : C.pale]);
  hillLine(fb, x => 272 + off - Math.max(0, 40 - Math.abs(x - 96) * .8) + Math.sin(x * .1) * 2, [C.moss, grassTex(C.lgreen, C.moss, C.green)]);
  const glint = -1 + lin(.55, 1, p) * 2.2 + Math.sin(t * .8) * 0;
  tower(fb, t, 96, 258 + off, 1, { slit: 1, scope: 1.0, glint: glint < 1 ? glint : undefined });
  // primeiro plano: a crista de capim que desce mais rápido que a torre sobe (grua)
  const cy = Math.round(108 + eo(p) * 240);
  for (let x = 0; x < W; x++) { const y0 = cy + Math.round(Math.sin(x * .07) * 4 + vnoise(x * .2, 3) * 6); for (let y = y0; y < H; y++) fb.px(x, y, y - y0 < 2 ? C.lgreen : (bayer(x, y) < .5 ? C.green : C.dgreen)); }
  for (let i = 0; i < 46; i++) { const x = Math.round(hash(i, 71) * W), h = 10 + hash(i, 72) * 18, sw = Math.sin(t * 3 + i) * 2; for (let s = 0; s < h; s++) fb.px(Math.round(x + sw * s / h), cy - s + 4, s > h * .6 ? C.lgreen : C.green); }
}

// ===================== CENA 4: a torre em corte (casa de bonecas) =====================
export const CUT = { L: 24, R: 156, F0: 182, F1: 134, F2: 88 };
export const STAIR = [[118, 182], [148, 136], [148, 134], [118, 90]];   // lances: térreo → meio (sobe à direita), meio → alto (sobe à esquerda)
export function cutaway(fb, t, o = {}) {
  const { L, R, F0, F1, F2 } = CUT;
  fb.gradV(0, 0, W, 240, [C.blue, C.sky, C.sky, C.pale]); clouds(fb, t, 2, 20, 90, 4, 13);
  hillLine(fb, x => 186 + Math.sin(x * .05) * 4, [C.moss, grassTex(C.lgreen, C.moss, C.green)]);
  // parede do fundo (interior), mais escura, com janelas em arco
  for (let y = 44; y < F0; y++) for (let x = L; x <= R; x++) { const course = mod(y, 7) === 0, joint = mod(x + (Math.floor(y / 7) % 2) * 6, 12) === 0; fb.px(x, y, course || joint ? C.stoneD : bayer(x, y) < .35 ? C.stone : C.slate); }
  for (const [wx, wy] of [[52, 146], [128, 100], [66, 56]]) { for (let j = 0; j < 16; j++) for (let i = -4; i <= 4; i++) { if (j < 4 && i * i + (j - 4) ** 2 > 16) continue; fb.px(wx + i, wy + j, j < 8 ? C.sky : C.pale); } fb.rect(wx - 5, wy + 16, 11, 1, C.stoneL); }
  // cúpula em corte: casca de cobre com a fresta aberta
  const dc = [90, F2 + 2], drx = 70, dry = 56;
  for (let y = F2 + 2 - dry - 3; y <= F2 + 2; y++) for (let x = L - 6; x <= R + 6; x++) { const u = (x - dc[0]) / drx, v = (y - dc[1]) / dry, d = u * u + v * v; if (d > 1.12 || v > 0) continue;
    if (d < .86) { if (y >= 44 || true) { const inside = y < F2; if (inside && d < .86) fb.px(x, y, bayer(x, y) < .3 ? C.slate : C.stoneD); } continue; }
    if (Math.abs(u) < .1 && v < -.6) { fb.px(x, y, C.night); continue; }
    fb.px(x, y, d > 1.08 ? C.dbrown : u < -.3 ? C.orange : u < .3 ? (bayer(x, y) < .5 ? C.orange : C.bronze) : C.brown); }
  for (let i = 0; i < 6; i++) { const X = Math.round(dc[0] + (hash(i, 3) - .5) * 14), Y = Math.round(F2 + 2 - dry * .97 + hash(i, 4) * 12); if (Math.abs(X - 90) < 6) fb.px(X, Y, C.white); }
  // paredes em corte (pedra, face cortada mais clara)
  for (const [x0, x1] of [[L - 8, L], [R, R + 8]]) for (let y = F2; y <= F0 + 6; y++) for (let x = x0; x <= x1; x++) fb.px(x, y, mod(y, 7) === 0 ? C.stone : (x === x0 || x === x1) ? C.stoneD : bayer(x, y) < .5 ? C.stoneL : C.stone);
  // porta (térreo, parede esquerda) com a luz da tarde entrando
  for (let y = F0 - 22; y <= F0; y++) for (let x = L - 8; x <= L; x++) fb.px(x, y, y < F0 - 18 && Math.abs(x - (L - 4)) > (y - (F0 - 22)) + 1 ? C.stoneL : C.pale);
  for (let y = F0 - 20; y <= F0; y++) for (let x = L + 1; x < L + 1 + (y - (F0 - 20)) * .9; x++) if (bayer(x, y) < .5) fb.px(x, y, LIGHT[fb.get(x, y)]);
  // lajes dos andares (madeira) com os buracos da escada
  for (const [fy, hole] of [[F0, null], [F1, [126, 150]], [F2, [114, 140]]]) for (let y = fy; y < fy + 5; y++) for (let x = L; x <= R; x++) { if (hole && x >= hole[0] && x <= hole[1] && y < fy + 5) continue; fb.px(x, y, y === fy ? C.tan : y === fy + 4 ? C.dbrown : (mod(x, 9) === 0 ? C.dbrown : C.brown)); }
  for (let y = F0 + 5; y < H; y++) for (let x = L - 8; x <= R + 8; x++) fb.px(x, y, bayer(x, y) < .4 ? C.stoneD : C.slate);
  // escada (dois lances de degraus)
  for (let f = 0; f < 2; f++) { const [a, b] = [STAIR[f * 2], STAIR[f * 2 + 1]]; for (let s = 0; s <= 10; s++) { const X = Math.round(lerp(a[0], b[0], s / 10)), Y = Math.round(lerp(a[1], b[1], s / 10)); fb.rect(X - 4, Y, 9, 2, C.tan); fb.rect(X - 4, Y + 2, 9, 1, C.dbrown); }
    fb.line(a[0] + (f ? 4 : -4), a[1] - 12, b[0] + (f ? 4 : -4), b[1] - 12, C.bronze); }
  // TÉRREO: estantes com rolos e livros, mesa com mapas
  for (let sy = 0; sy < 3; sy++) { const y = F0 - 10 - sy * 13; fb.rect(84, y, 28, 2, C.dbrown); for (let i = 0; i < 9; i++) { const h = 6 + Math.round(hash(i, sy) * 4), c = [C.red, C.navy, C.green, C.tan, C.sand][Math.floor(hash(i, sy + 9) * 5)];
      if (hash(i, sy + 5) < .45) { fb.rect(85 + i * 3, y - 4, 3, 4, C.sand); fb.px(85 + i * 3, y - 4, C.tan); } else fb.rect(85 + i * 3, y - h, 2, h, c); } }
  fb.rect(40, F0 - 12, 30, 3, C.brown); fb.rect(42, F0 - 9, 2, 9, C.dbrown); fb.rect(66, F0 - 9, 2, 9, C.dbrown); fb.rect(44, F0 - 14, 14, 2, C.sand); fb.rect(58, F0 - 15, 8, 3, C.tan);
  // MEIO: esfera armilar girando e globo no suporte; carta estelar na parede
  const am = o.armillary ?? t * 1.2, ax = 58, ay = F1 - 22;
  fb.rect(ax - 1, F1 - 10, 3, 10, C.dbrown); fb.rect(ax - 5, F1 - 2, 11, 2, C.bronze);
  for (let r = 0; r < 3; r++) for (let s = 0; s < 360; s += 4) { const q = s * Math.PI / 180, rr = 10 - r * 2, ex = Math.cos(q) * rr, ey = Math.sin(q) * rr * [1, .35, .8][r], a0 = am * [1, -1.4, .6][r];
    fb.px(Math.round(ax + ex * Math.cos(a0) - ey * Math.sin(a0) * .4), Math.round(ay + ey + ex * Math.sin(a0) * .3), r === 1 ? C.mustard : C.bronze); }
  fb.disc(ax, ay, 2, C.sky); fb.px(ax - 1, ay - 1, C.pale);
  const gx = 96, gy = F1 - 20, sw = o.globe || 0;
  fb.rect(gx - 1, F1 - 8, 3, 8, C.dbrown); fb.rect(gx - 4, F1 - 2, 9, 2, C.bronze);
  for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { if (x * x + y * y > 49) continue; const X = gx + x + Math.round(sw * 2), Y = gy + y, land = vnoise((x + t * 3) * .4 + y * .1, 8) > .55; fb.px(X, Y, land ? (x < 0 ? C.lgreen : C.green) : (x + y < -4 ? C.sky : C.blue)); }
  for (let s = -8; s <= 8; s++) fb.px(gx + Math.round(sw * 2) + Math.round(Math.sin(s / 8 * 1.4) * 8), gy + s, C.bronze);
  fb.rect(110, F1 - 34, 14, 18, C.navy); for (let i = 0; i < 8; i++) fb.px(111 + Math.floor(hash(i, 17) * 12), F1 - 33 + Math.floor(hash(i, 18) * 16), C.white);
  // ALTO (dentro da cúpula): telescópio no suporte, apontado para a fresta
  telescope(fb, 88, F2 - 16, 1.25, 46, 1.1, { lens: 0 });
  fb.rect(40, F2 - 9, 18, 3, C.brown); fb.rect(42, F2 - 6, 2, 6, C.dbrown); fb.rect(54, F2 - 6, 2, 6, C.dbrown); fb.rect(43, F2 - 11, 8, 2, C.sand);
}

// ===================== CENA 5: a mesa dos registros (vista de cima), mundo de 560 px =====================
export const SCROLL = { y0: 74, y1: 150, cols: 22, x0: -20, x1: 560 };
export function scrollTable(fb, t, camX, o = {}) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const wx = x + camX * .9, plank = mod(Math.floor(wx / 26), 2), grain = Math.sin(y * .08 + wx * .01 + plank * 3) > .92;
    fb.px(x, y, mod(wx, 26) < 1 ? C.dbrown : grain ? C.brown : (plank ? (bayer(x, y) < .3 ? C.brown : C.tan) : C.brown)); }
  const { y0, y1 } = SCROLL;
  for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) { const wx = x + camX, edge = y === y0 || y === y1, v = (y - y0) / (y1 - y0);
    fb.px(x, y, edge ? C.tan : (hash(wx >> 1, y >> 1, 2) < .05 ? C.tan : bayer(x, y) < .12 + Math.abs(v - .5) * .3 ? C.tan : C.sand)); }
  for (const ex of [SCROLL.x0, SCROLL.x1]) { const X = Math.round(ex - camX); if (X < -10 || X > W + 10) continue; for (let y = y0 - 4; y <= y1 + 4; y++) for (let i = -4; i <= 4; i++) fb.px(X + i, y, Math.abs(i) > 3 ? C.dbrown : i < 0 ? C.tan : C.sand); }
  // colunas: lua cheia, linhas de escrita, marca de eclipse prevista (disco escuro com aro pontilhado) a cada 4 colunas
  for (let c = 0; c < 26; c++) { const wx = SCROLL.x0 + 18 + c * SCROLL.cols, X = Math.round(wx - camX); if (X < -12 || X > W + 12) continue;
    fb.vline(X + 10, y0 + 4, y1 - 4, C.tan);
    const ecl = mod(c, 4) === 2; fb.disc(X, y0 + 12, 4, ecl ? C.ink : C.white); if (!ecl) { fb.disc(X - 1, y0 + 11, 2, C.pale); } else { for (let s = 0; s < 360; s += 30) { const q = s * Math.PI / 180; fb.px(Math.round(X + Math.cos(q) * 6), Math.round(y0 + 12 + Math.sin(q) * 6), C.dbrown); } }
    for (let r = 0; r < 6; r++) { const w = 4 + Math.round(hash(c, r, 4) * 4); fb.hline(X - 6, X - 6 + w, y0 + 24 + r * 8, C.dbrown); if (hash(c, r, 6) < .6) fb.hline(X - 6 + w + 2, X + 6, y0 + 24 + r * 8, C.dbrown); }
    if (ecl) { fb.rect(X - 7, y1 - 12, 14, 7, C.tan); fb.hline(X - 5, X + 5, y1 - 9, C.ink); } }
  // vela no canto (chama comum: laranja/areia, nunca o ouro da Chama)
  const cx = 160 - Math.round(camX * 0), cy = 44; fb.disc(cx, cy + 6, 6, C.bronze); fb.rect(cx - 2, cy - 4, 5, 10, C.white); fb.px(cx + 2, cy - 4, C.pale);
  const fl = step(t, 15) % 3; fb.rect(cx, cy - 8 - fl % 2, 1, 4, C.orange); fb.px(cx, cy - 9 - fl % 2, C.sand); fb.glow(cx, cy - 7, 2, 14, LIGHT);
}
// mão de Iros (manga azul-noite com estrelas) apontando para (x, y) vinda de baixo
export function irosHand(fb, x, y) {
  capsule(fb, x + 18, y + 70, x + 4, y + 14, 6, [C.night, C.dnavy, C.navy]); for (const [u, v] of [[16, 60], [10, 40], [13, 30], [7, 22]]) fb.px(x + u, y + v, C.silver);
  capsule(fb, x + 4, y + 14, x + 1, y + 6, 3.2, [C.skinS, C.skinL, C.skinL]); capsule(fb, x + 1, y + 6, x, y, 1.2, [C.skinS, C.skinL, C.skinL]);
}
// lupa de latão
export function lens(fb, x, y, r = 11) { fb.remap(x - r, y - r, r * 2 + 1, r * 2 + 1, LIGHT, (X, Y) => (X - x) ** 2 + (Y - y) ** 2 < (r - 2) ** 2 && bayer(X, Y) < .5);
  for (let s = 0; s < 360; s += 3) { const q = s * Math.PI / 180; fb.px(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r), s > 200 && s < 330 ? C.mustard : C.bronze); fb.px(Math.round(x + Math.cos(q) * (r - 1)), Math.round(y + Math.sin(q) * (r - 1)), C.dbrown); }
  capsule(fb, x + r * .7, y + r * .7, x + r * 1.6, y + r * 1.6, 2, [C.dbrown, C.brown, C.tan]); }

// ===================== CENA 6: a ocular do telescópio =====================
export const EYE = { cx: 90, cy: 116, r: 64, path: 42 };
export function eyepiece(fb, t, o = {}) {
  const { cx, cy, r, path } = EYE, rot = o.rot || 0;
  fb.clear(C.ink);
  for (let y = -r - 8; y <= r + 8; y++) for (let x = -r - 8; x <= r + 8; x++) { const d = Math.hypot(x, y), X = cx + x, Y = cy + y; if (d > r + 7) continue;
    if (d > r) { const lit = -(x + y) / (d * 1.4); fb.px(X, Y, d > r + 6 ? C.ink : lit > .3 ? C.mustard : lit > -.2 ? C.bronze : C.dbrown); continue; }
    fb.px(X, Y, bayer(X, Y) < (d / r) * .7 ? C.night : C.dnavy); }
  for (let i = 0; i < 70; i++) { const a = hash(i, 81) * Math.PI * 2 + rot, rr = Math.sqrt(hash(i, 82)) * (r - 3), X = Math.round(cx + Math.cos(a) * rr), Y = Math.round(cy + Math.sin(a) * rr), b = hash(i, 83);
    fb.px(X, Y, b > .8 ? C.white : b > .4 ? C.pale : C.sky); }
  // o caminho da lua (anel pontilhado) e as marcas dos eclipses previstos
  for (let s = 0; s < 360; s += 4) { const q = s * Math.PI / 180 + rot; fb.px(Math.round(cx + Math.cos(q) * path), Math.round(cy + Math.sin(q) * path * .8), C.slate); }
  for (const m of [.3, 1.9, 3.5, 5.0]) { const q = m + rot, X = Math.round(cx + Math.cos(q) * path), Y = Math.round(cy + Math.sin(q) * path * .8); fb.px(X, Y - 2, C.sky); fb.px(X - 2, Y, C.sky); fb.px(X + 2, Y, C.sky); fb.px(X, Y + 2, C.sky); fb.px(X, Y, C.pale); }
  // retícula
  fb.hline(cx - r + 6, cx - 6, cy, C.steel); fb.hline(cx + 6, cx + r - 6, cy, C.steel); fb.vline(cx, cy - r + 6, cy - 6, C.steel); fb.vline(cx, cy + 6, cy + r - 6, C.steel);
  // o eclipse real: longe de qualquer marca
  const k = o.red || 0; if (k > 0) { const q = 2.75 + rot, X = Math.round(cx + Math.cos(q) * path), Y = Math.round(cy + Math.sin(q) * path * .8);
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const d = Math.hypot(x, y); if (d > 6 || bayer(X + x, Y + y) > k) continue; fb.px(X + x, Y + y, d > 5 ? C.rose : x + y < -2 ? C.hot : d < 3 ? C.dred : C.red); }
    if (o.blink && step(t, 4) % 2) for (let s = 0; s < 360; s += 10) { const a = s * Math.PI / 180; fb.px(Math.round(X + Math.cos(a) * 10), Math.round(Y + Math.sin(a) * 10), C.hot); } }
}

// ===================== CENA 7: a torre no poente (de longe) =====================
export const DUSK = { tx: 66, tb: 176, sunX: 150, fendas: [[30, 184, 26], [104, 178, 30], [146, 186, 22]] };
export function duskScene(fb, t, sunY) {
  fb.gradV(0, 0, W, 180, [C.plum, C.violet, C.rose, C.orange, C.sand]);
  fb.glow(DUSK.sunX, sunY, 10, 34, LIGHT); fb.disc(DUSK.sunX, Math.round(sunY), 13, C.sand); fb.disc(DUSK.sunX, Math.round(sunY), 10, C.white);
  clouds(fb, t, 2, 40, 110, 4, 17, [C.rose, C.orange, C.violet]);
  hillLine(fb, x => 160 + Math.sin(x * .04) * 4 + vnoise(x * .1, 1) * 3, [C.violet, (x, y) => bayer(x, y) < .5 ? C.plum : C.violet], 200);
  hillLine(fb, x => DUSK.tb + Math.max(0, 22 - Math.abs(x - DUSK.tx) * .45) * -1 + Math.sin(x * .07) * 2, [C.moss, (x, y) => { const v = (y - 170) / 150; return bayer(x, y) < v * 1.5 ? C.dgreen : grassTex(C.green, C.lgreen, C.dgreen)(x, y); }]);
  tower(fb, t, DUSK.tx, DUSK.tb - 20, .62, { slit: 1, scope: .9 });
}

// ===================== CENA 8: o terraço da batalha =====================
export const F8 = 142, STAR8 = [124, 34], PIVOT8 = [34, 56];
export function terrace(fb, t, o = {}) {
  const night = o.night || 0, sunY = o.sunY ?? 116;
  fb.gradV(0, 0, W, 130, night > .5 ? [C.night, C.dnavy, C.navy, C.blue] : [C.plum, C.violet, C.rose, C.orange]);
  if (night > 0) stars(fb, t, 4, 110, 40, 5);
  if (sunY < 124) { fb.glow(150, sunY, 8, 26, LIGHT); fb.disc(150, Math.round(sunY), 10, C.sand); fb.disc(150, Math.round(sunY), 7, C.white); }
  hillLine(fb, x => 116 + Math.sin(x * .05) * 3 + vnoise(x * .12, 4) * 4, [night > .5 ? C.dnavy : C.violet, (x, y) => night > .5 ? C.night : (bayer(x, y) < .5 ? C.plum : C.violet)], 128);
  // parapeito ao fundo e piso de lajes em pseudo-perspectiva
  for (let y = 116; y < 128; y++) for (let x = 0; x < W; x++) fb.px(x, y, y === 116 ? C.stoneL : mod(x + (y > 121 ? 6 : 0), 12) === 0 ? C.stoneD : y < 121 ? C.stone : C.stoneD);
  for (let y = 128; y < H; y++) { if (y > 186) { for (let x = 0; x < W; x++) fb.px(x, y, bayer(x, y) < .3 ? C.stone : C.stoneD); continue; }
    const v = (y - 128) / 58, pv = Math.pow(v, .8) * 7, row = Math.floor(pv), rowY = Math.abs(pv - Math.round(pv)) < .07;
    for (let x = 0; x < W; x++) { const X = (x - 90) / (.6 + v * .8) + 90 + (row % 2) * 8, joint = mod(Math.round(X), 16) === 0;
      fb.px(x, y, rowY || joint ? C.stoneD : bayer(x, y) < .5 - v * .25 ? C.stoneL : C.stone); } }
  // a parede da torre e a cúpula de cobre à esquerda, com o telescópio saindo da fresta
  for (let y = 40; y < F8 + 4; y++) for (let x = 0; x < 12; x++) fb.px(x, y, x > 9 ? C.stoneD : mod(y, 7) === 0 ? C.stoneD : bayer(x, y) < .5 ? C.stoneL : C.stone);
  for (let y = 0; y <= 64; y++) for (let x = 0; x <= 60; x++) { const u = (x + 8) / 64, v = (y - 64) / 58; if (u * u + v * v > 1) continue; const lit = -u * .3 - v * .5 + .4;
    fb.px(x, y, Math.abs(u - .55) < .08 && v < -.2 ? C.ink : lit > .55 ? C.orange : lit > .25 ? (bayer(x, y) < .5 ? C.orange : C.bronze) : C.brown); }
  fb.hline(0, 62, 64, C.stoneL); fb.hline(0, 62, 65, C.stoneD);
  const tel = telescope(fb, PIVOT8[0], PIVOT8[1], o.scope ?? 1.1, 40, 1, { mount: false, lens: o.lens || 0 });
  // manivela de latão na parede
  const ca = o.crank || 0; fb.disc(16, 104, 5, C.bronze); fb.disc(16, 104, 3, C.dbrown); fb.line(16, 104, 16 + Math.cos(ca) * 5, 104 + Math.sin(ca) * 5, C.mustard);
  // primeira estrela
  if (o.star > 0) { const [sx, sy] = STAR8, k = o.star; fb.glow(sx, sy, 2 + 2 * k, 6 + 10 * k, LIGHT, LIGHT); fb.px(sx, sy, C.white); for (let i = 1; i <= 2 + Math.round(k * 3); i++) { fb.px(sx + i, sy, C.pale); fb.px(sx - i, sy, C.pale); fb.px(sx, sy + i, C.pale); fb.px(sx, sy - i, C.pale); } }
  return tel;
}

// ===================== CENA 9: o mapa de Eldoria (vista de cima), com zoom =====================
export const MAPP = { ceu: [132, 92], vau: [40, 150], velin: [56, 112], santuario: [42, 52], ponto: [124, 170] };
const riverX = my => 44 + Math.sin(my * .06) * 8 + (my - 60) * -.05;
export function mapAt(fb, t, mcx, mcy, s) {   // (mcx, mcy) centro em coordenadas do mapa; s escala
  for (let Y = 36; Y < 190; Y++) for (let X = 0; X < W; X++) { const mx = (X - 90) / s + mcx, my = (Y - 112) / s + mcy;
    let c = bayer(X, Y) < .12 + vnoise(mx * .08 + my * .03, 3) * .25 ? C.tan : C.sand;
    if (mx < 6 || mx > 174 || my < 40 || my > 186) { c = (mx < 4 || mx > 176 || my < 38 || my > 188) ? (mod(X + Y, 9) === 0 ? C.dbrown : C.brown) : C.tan; fb.px(X, Y, c); continue; }
    // montanhas do norte: picos com encosta clara à esquerda
    const pk = mod(mx + 3, 16) - 8, ph = 16 - Math.abs(pk) * 1.7 - (mod(Math.floor((mx + 3) / 16), 2) ? 3 : 0); if (my > 44 && my < 64 && 64 - my < ph) c = pk < 0 ? C.stoneL : C.stone;
    if (my > 44 && my < 64 && Math.abs(64 - my - ph) < .6 / s + .4) c = C.dbrown;
    // Bosque de Velin
    const fd = Math.hypot(mx - 56, (my - 112) * 1.3) - (15 + vnoise(mx * .3, 2) * 4), fd2 = Math.hypot(mx - 72, (my - 124) * 1.4) - 9;
    if (fd < 0 || fd2 < 0) c = bayer(X, Y) < .45 + Math.sin(mx * 1.3) * Math.sin(my * 1.3) * .3 ? C.green : C.dgreen;
    // terras de pedra avermelhada ao sul
    if (my > 142 && mx > 92 + Math.sin(my * .2) * 4) { const rr = Math.sin(mx * .5 + my * .2) * Math.sin(my * .45); c = rr > .55 ? C.brown : bayer(X, Y) < .4 + rr * .3 ? C.skinS : C.tan; }
    if (Math.abs(mx - riverX(my)) < .9 + .3 / s && my > 60 && my < 186) c = C.blue;
    fb.px(X, Y, c); }
  const P = ([mx, my]) => [Math.round((mx - mcx) * s + 90), Math.round((my - mcy) * s + 112)], k = Math.max(1, Math.round(s));
  // ícones: santuário (braseiro branco no alto da montanha), vila com ponte e telhados azuis, torre com cúpula de cobre
  const [sx, sy] = P(MAPP.santuario); fb.rect(sx - 2 * k, sy - k, 4 * k, 2 * k, C.white); fb.rect(sx - k, sy + k, 2 * k, 2 * k, C.stoneL); fb.rect(sx - 2 * k, sy + 3 * k, 4 * k, k, C.stone);
  const [vx, vy] = P(MAPP.vau); for (const [u, v] of [[-6, -3], [-1, -5], [-5, 2], [4, -2], [0, 2]]) { fb.rect(vx + u * k, vy + v * k, 3 * k, 2 * k, C.stoneL); fb.rect(vx + u * k, vy + v * k - k, 3 * k, k, C.blue); }
  fb.rect(vx + 3 * k, vy + 5 * k, 7 * k, k, C.stoneL); fb.rect(vx + 3 * k, vy + 6 * k, k, k, C.stone); fb.rect(vx + 8 * k, vy + 6 * k, k, k, C.stone);
  const [cx, cy] = P(MAPP.ceu); fb.rect(cx - 2 * k, cy - 4 * k, 4 * k, 8 * k, C.stoneL); fb.rect(cx + k, cy - 4 * k, k, 8 * k, C.stone); fb.disc(cx, cy - 4 * k, 2.4 * k, C.orange); fb.disc(cx - k * .6, cy - 4.8 * k, k * .8, C.sand); fb.px(cx, cy + 3 * k, C.dbrown);
  // rosa dos ventos
  const [rx, ry] = P([156, 56]); for (let i = -6 * k; i <= 6 * k; i++) { fb.px(rx + i, ry, C.dbrown); fb.px(rx, ry + i, C.dbrown); } fb.px(rx, ry - 7 * k, C.dred); fb.px(rx, ry - 8 * k, C.dred);
  return P;
}
export function mapTable(fb, t, o = {}) {
  fb.gradV(0, 0, W, H, [C.dbrown, C.brown, C.dbrown]);
  const s = o.s || 1, c = o.c || [90, 112], P = mapAt(fb, t, c[0], c[1], s);
  const draw = (a, b, q, col) => { if (q <= 0) return; const [x0, y0] = P(a), [x1, y1] = P(b); for (let k = 0; k <= q; k += .004) { const X = Math.round(lerp(x0, x1, k)), Y = Math.round(lerp(y0, y1, k)); fb.px(X, Y, col); if (s > 1.5) fb.px(X + 1, Y, col); } };
  draw(MAPP.ceu, MAPP.ponto, o.lineA || 0, C.dred); draw(MAPP.vau, MAPP.ponto, o.lineB || 0, C.dred);
  if (o.point > 0) { const [px, py] = P(MAPP.ponto), on = step(t, 3) % 2, ph = (t * 1.5) % 1; fb.disc(px, py, Math.max(1.5, s * (on ? 1.8 : 1.3)), on ? C.hot : C.red); fb.px(px, py, C.rose);
    for (const rr of [ph, (ph + .5) % 1]) { const R = (3 + rr * 9) * Math.max(1, s * .7); for (let a = 0; a < 6.28; a += .25 / Math.max(1, s * .5)) { const X = Math.round(px + Math.cos(a) * R), Y = Math.round(py + Math.sin(a) * R); if (bayer(X, Y) < 1 - rr) fb.px(X, Y, C.dred); } } }
  return P;
}
// régua de latão do astrolábio
export function ruler(fb, x0, y0, x1, y1) { capsule(fb, x0, y0, x1, y1, 2, [C.dbrown, C.bronze, C.mustard]); const n = Math.hypot(x1 - x0, y1 - y0); for (let s = 4; s < n; s += 4) fb.px(Math.round(lerp(x0, x1, s / n)), Math.round(lerp(y0, y1, s / n)) - 1, C.dbrown); }

// ===================== CENA 10: interior da cúpula à noite, fecho das abas, geral noturno =====================
export function domeNight(fb, t) {
  fb.clear(C.night);
  for (let y = 0; y < 190; y++) for (let x = 0; x < W; x++) { const u = (x - 90) / 120, v = (y - 190) / 170, d = u * u + v * v; if (d > 1) { fb.px(x, y, C.ink); continue; }
    if (Math.abs(u) < .14 && v < -.35) { fb.px(x, y, C.dnavy); continue; }
    fb.px(x, y, d > .93 ? C.dbrown : bayer(x, y) < .35 - u * .2 ? C.bronze : C.brown); }
  for (let i = 0; i < 24; i++) { const X = Math.round(76 + hash(i, 41) * 28), Y = Math.round(hash(i, 42) * 100); if (fb.get(X, Y) === C.dnavy) fb.px(X, Y, hash(i, 43) < .3 ? C.white : C.pale); }
  fb.remap(0, 0, W, 190, DARK, (x, y) => { const u = (x - 90) / 120, v = (y - 190) / 170; return !(Math.abs(u) < .14 && v < -.35) && bayer(x, y) < .5; });
  for (let y = 178; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, y === 178 ? C.tan : mod(x, 11) === 0 ? C.dbrown : C.brown);
  telescope(fb, 112, 150, 1.95, 66, 1.2, { lens: .3 });
  fb.glow(166, 150, 2, 22, LIGHT); fb.rect(164, 150, 5, 10, C.white); fb.rect(166, 146, 1, 3, C.orange);   // lamparina
}
export function domeClose(fb, t, slit) {
  fb.gradV(0, 0, W, H, [C.ink, C.night, C.dnavy, C.night]); stars(fb, t, 4, 200, 60, 23);
  tower(fb, t, 90, 520, 2.6, { slit, night: 1, scope: slit > .5 ? 1.15 : null });
}
export function nightWide(fb, t, off) {
  fb.gradV(0, 0, W, 240 + off, [C.ink, C.night, C.night, C.dnavy, C.navy]);
  stars(fb, t, 0, 140 + off, 90, 61);
  for (let y = 0; y < 140 + off; y++) for (let x = 0; x < W; x++) { const v = Math.abs((x - 70) * .5 - (y - 60 - off * .5)); if (v < 14 && bayer8(x, y) < (14 - v) / 40) fb.px(x, y, C.navy); }   // faixa leitosa
  const hz = 150 + off;
  hillLine(fb, x => hz + Math.sin(x * .03) * 3 + vnoise(x * .1, 9) * 3, [C.dnavy, (x, y) => bayer(x, y) < .5 ? C.night : C.dnavy]);
  // o ponto vermelho no horizonte ao sul (à esquerda)
  const on = step(t, 1.5) % 2; if (t > 93.8) { fb.glow(22, hz - 3, 2, on ? 9 : 6, LIGHT, null, .6); fb.rect(21, hz - 4, 2, 2, on ? C.hot : C.red); fb.px(22, hz - 5, on ? C.rose : C.dred); for (let j = 1; j < (on ? 10 : 6); j++) if (bayer(22, hz - 5 - j) < 1 - j / 10) fb.px(22, hz - 5 - j, C.dred); }
  hillLine(fb, x => hz + 20 + Math.max(0, 40 - Math.abs(x - 138) * .7) * -1 + Math.sin(x * .09) * 2, [C.dgreen, (x, y) => { const v = (y - hz) / 120; return bayer(x, y) < v * 1.6 ? C.ink : (bayer(x, y) < .5 ? C.night : C.dgreen); }]);
  tower(fb, t, 138, hz - 6, .42, { slit: 0, night: 1, lit: 1 });
  for (let s = 0; s <= 1; s += .01) { const X = Math.round(lerp(128, 40, s) + Math.sin(s * 9) * 10), Y = Math.round(lerp(hz + 8, hz + 46, s)); fb.px(X, Y, C.slate); fb.px(X + 1, Y, C.night); }
  return hz;
}
export const pathNight = (s, hz) => [lerp(128, 40, s) + Math.sin(s * 9) * 10, lerp(hz + 8, hz + 46, s)];
