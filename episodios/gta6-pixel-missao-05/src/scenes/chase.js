// Cena 5 — a perseguição vista de cima (mapa top-down, câmera seguindo o conversível). Grade de ruas de 64 px com quadras de telhados, faixas e faixas de pedestres;
// o conversível faz curvas de 90° (derrapando), desvia de uma caixa na pista e de um táxi que cruza; um Corvo bate na caixa e rodopia, o outro fica para trás.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { carTop } from '../shared/extra.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
const ROOF = [C.clay, C.rust, C.sand, C.plum, C.magenta, C.teal, C.blue, C.silver, C.tan, C.orange, C.slate];
const G = 64, RW = 22;                                         // espaçamento da grade e largura das ruas

export const NODES = [[192, 760], [192, 576], [320, 576], [320, 384], [192, 384], [192, 40]];
const LEGS = NODES.slice(1).map((n, i) => { const a = NODES[i], dx = n[0] - a[0], dy = n[1] - a[1], len = Math.hypot(dx, dy); return { a, len, dx: dx / len, dy: dy / len }; });
const CUM = LEGS.reduce((acc, l) => (acc.push((acc.length ? acc[acc.length - 1] : 0) + l.len), acc), []);
export const CRATE_D = 250, V2C = 376, V = 112, CUT = 14;

// posição e rumo (0 = norte, sentido horário) ao longo do percurso arredondado nas esquinas; d = distância percorrida
export function pathAt(d) {
  d = Math.max(0, Math.min(CUM[CUM.length - 1] - .01, d));
  let i = 0; while (i < LEGS.length - 1 && d >= CUM[i]) i++;
  const L = LEGS[i], l = d - (i ? CUM[i - 1] : 0);
  let x = L.a[0] + L.dx * l, y = L.a[1] + L.dy * l, hx = L.dx, hy = L.dy;
  const corner = (end, A, B, s) => { const P = [end[0] - A.dx * CUT, end[1] - A.dy * CUT], Q = [end[0] + B.dx * CUT, end[1] + B.dy * CUT];
    x = (1 - s) * (1 - s) * P[0] + 2 * (1 - s) * s * end[0] + s * s * Q[0]; y = (1 - s) * (1 - s) * P[1] + 2 * (1 - s) * s * end[1] + s * s * Q[1];
    hx = (1 - s) * (end[0] - P[0]) + s * (Q[0] - end[0]); hy = (1 - s) * (end[1] - P[1]) + s * (Q[1] - end[1]); };
  if (i < LEGS.length - 1 && l > L.len - CUT) corner(NODES[i + 1], L, LEGS[i + 1], (l - (L.len - CUT)) / (2 * CUT));
  else if (i > 0 && l < CUT) corner(NODES[i], LEGS[i - 1], L, (l + CUT) / (2 * CUT));
  const hd = Math.atan2(hx, -hy);                              // 0 = norte
  return { x, y, hd: mod(hd, 2 * Math.PI), turning: (i < LEGS.length - 1 && l > L.len - CUT) || (i > 0 && l < CUT) };
}
export const a16 = hd => Math.round(hd / (2 * Math.PI) * 16);

export function drawCity(fb, t, o) {
  const cx = Math.round(o.cx), cy = Math.round(o.cy);
  fb.rect(0, 0, 180, 320, C.slate); fb.dith(0, 0, 180, 320, C.nslate, C.slate, 4);
  const k0 = Math.floor(cx / G) - 1, k1 = Math.floor((cx + 180) / G) + 1, m0 = Math.floor(cy / G) - 1, m1 = Math.floor((cy + 320) / G) + 1;
  for (let m = m0; m <= m1; m++) for (let k = k0; k <= k1; k++) {
    const bx = k * G + RW / 2 - cx, by = m * G + RW / 2 - cy, bw = G - RW;
    fb.rect(bx, by, bw, bw, C.silver); fb.rect(bx, by, bw, 1, C.white); fb.rect(bx + bw - 1, by, 1, bw, C.steel); fb.rect(bx, by + bw - 1, bw, 1, C.steel);
    const id = k * 131 + m * 17, h = hash(id, 1);
    if (h < .1) { fb.rect(bx + 2, by + 2, bw - 4, bw - 4, C.green); fb.disc(bx + 14, by + 14, 8, C.mgreen); fb.disc(bx + 28, by + 26, 9, C.dgreen); continue; }     // praça
    const split = hash(id, 2) > .5;
    const roofs = split ? [[2, 2, bw - 4, 18], [2, 22, bw - 4, bw - 24]] : [[2, 2, 18, bw - 4], [22, 2, bw - 24, bw - 4]];
    roofs.forEach(([rx, ry, rw, rh], j) => { const c = ROOF[Math.floor(hash(id + j * 7, 3) * ROOF.length)]; fb.rect(bx + rx + 1, by + ry + 1, rw, rh, C.night); fb.rect(bx + rx, by + ry, rw, rh, c); fb.rect(bx + rx, by + ry, rw, 2, C.white === c ? C.silver : C.sand); fb.rect(bx + rx + rw - 2, by + ry, 2, rh, C.nslate);
      if (hash(id + j, 4) > .4) fb.rect(bx + rx + 4, by + ry + 5, 5, 4, C.steel); if (hash(id + j, 5) > .6) fb.rect(bx + rx + rw - 9, by + ry + rh - 8, 4, 4, C.sky); });
  }
  // marcações: faixa central tracejada das ruas e faixas de pedestres nas esquinas
  for (let k = k0; k <= k1; k++) for (let y = 0; y < 320; y++) { const wy = y + cy; if ((wy % 16) < 8 && ((wy % G) > RW / 2 + 5 || (wy % G) < G - RW / 2 - 5)) { const wx = k * G - cx; if (wx > -2 && wx < 182) fb.px(wx, y, C.yellow); } }
  for (let m = m0; m <= m1; m++) for (let x = 0; x < 180; x++) { const wx = x + cx; if ((wx % 16) < 8 && ((wx % G) > RW / 2 + 5 || (wx % G) < G - RW / 2 - 5)) { const wy = m * G - cy; if (wy > -2 && wy < 322) fb.px(x, wy, C.yellow); } }
  for (let m = m0; m <= m1; m++) for (let k = k0; k <= k1; k++) { const ix = k * G - cx, iy = m * G - cy; for (let j = -8; j <= 8; j += 3) { fb.rect(ix + j - 1, iy - RW / 2 - 5, 2, 4, C.white); fb.rect(ix + j - 1, iy + RW / 2 + 1, 2, 4, C.white); fb.rect(ix - RW / 2 - 5, iy + j - 1, 4, 2, C.white); fb.rect(ix + RW / 2 + 1, iy + j - 1, 4, 2, C.white); } }
  applyLUT(fb, 0, 0, 180, 320, o.lut);
}

// carro de cima (sprite rotacionado em 16 ângulos) centralizado em (x,y) do mundo
export function topCar(fb, kind, wx, wy, a, cx, cy, lut) {
  const s = carTop(kind, a); fb.blit(s, Math.round(wx - cx) - (s.w >> 1), Math.round(wy - cy) - (s.h >> 1), false, lut);
}
export function crate(fb, wx, wy, cx, cy) {
  const x = Math.round(wx - cx) - 5, y = Math.round(wy - cy) - 5; fb.rect(x - 1, y - 1, 12, 12, C.ink); fb.rect(x, y, 10, 10, C.clay); fb.rect(x, y, 10, 2, C.tan); fb.line(x, y, x + 9, y + 9, C.brown); fb.line(x + 9, y, x, y + 9, C.brown); fb.frame(x, y, 10, 10, C.dbrown);
}
export function smoke(fb, wx, wy, cx, cy, t, n = 6, col = C.silver) {
  for (let i = 0; i < n; i++) { const ph = mod(t * 2.2 + i / n, 1); const x = Math.round(wx - cx + (hash(i, 3) - .5) * 14 * ph), y = Math.round(wy - cy + (hash(i, 4) - .5) * 14 * ph); if (bayer(x, y) < 14 * (1 - ph)) fb.disc(x, y, 1 + Math.round(ph * 3), (i & 1) ? col : C.steel); }
}
export function sparks(fb, wx, wy, cx, cy, t) {
  for (let i = 0; i < 10; i++) { const ph = mod(t * 5 + i * .1, 1), a = i * 2.4, x = Math.round(wx - cx + Math.cos(a) * ph * 16), y = Math.round(wy - cy + Math.sin(a) * ph * 16); if (ph < .85) fb.px(x, y, (i & 1) ? C.yellow : C.white); }
}
// faróis: cone de dither que clareia o asfalto à frente do carro (depois da LUT)
export function headlights(fb, wx, wy, hd, cx, cy) {
  const dx = Math.sin(hd), dy = -Math.cos(hd);
  for (let k = 6; k < 40; k++) { const w = 3 + k * .32; for (let j = -w; j <= w; j += 1) { const x = Math.round(wx - cx + dx * k - dy * j), y = Math.round(wy - cy + dy * k + dx * j); if (bayer(x, y) < 5 - k / 9) { const g = fb.get(x, y), up = { [C.slate]: C.steel, [C.nslate]: C.slate, [C.silver]: C.white, [C.steel]: C.silver, [C.night]: C.nslate, [C.yellow]: C.white }[g]; if (up != null) fb.px(x, y, up); } } }
}

// barricada da polícia do Oráculo: cavaletes listrados e cones, vistos de cima
export function barricade(fb, wx, wy, cx, cy, ang = 0) {
  for (let i = -2; i <= 2; i++) { const x = Math.round(wx - cx + i * 6 * Math.cos(ang)), y = Math.round(wy - cy + i * 6 * Math.sin(ang)); fb.rect(x - 3, y - 2, 6, 4, C.ink); fb.rect(x - 2, y - 1, 4, 2, (i & 1) ? C.white : C.red); }
  [-1, 1].forEach(s0 => { const x = Math.round(wx - cx + s0 * 17), y = Math.round(wy - cy); fb.disc(x, y, 2, C.orange); fb.px(x, y, C.white); });
}
