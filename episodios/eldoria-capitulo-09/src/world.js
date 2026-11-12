// world.js — cenários do Capítulo 9 (composição própria). Identidade do Santuário vinda do Cap. 1 (janela redonda de oito raios,
// colunas de pedra clara, braseiro de pedra branca em três degraus, piso de lajes), agora congelado: geada, pingentes, neve, cinza fria.
// A trilha nevada, a subida vista de cima, a fachada escavada na rocha, a colunata, o salão (de lado, de baixo, de cima), a batalha,
// o close do braseiro e o plano final da escolha.
import { FB, W, H, T, C, LIGHT, DARK, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step } from './serie/px.js';
import { sunRing } from './serie/muralha.js';
import { markerStone } from './serie/registros.js';
import { brazier, steps3, frostTop, icicles, snow, duskSky, bloodSky, roundWindow, floorSign } from './serie/santuario.js';

const CACHE = {};
export function once(key, w, h, fn) { if (!CACHE[key]) { const f = new FB(w, h); fn(f); CACHE[key] = f; } return CACHE[key]; }
export function layer(fb, src, ox, oy, wrapX = false) {   // copia um buffer grande deslocado (câmera em pixels inteiros)
  ox = Math.round(ox); oy = Math.round(oy);
  for (let y = 0; y < H; y++) { const sy = y + oy; if (sy < 0 || sy >= src.h) continue;
    for (let x = 0; x < W; x++) { let sx = x + ox; if (wrapX) sx = mod(sx, src.w); else if (sx < 0 || sx >= src.w) continue; const c = src.d[sy * src.w + sx]; if (c !== T) fb.d[y * W + x] = c; } }
}
const n2 = (x, y, s = 0) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), u), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), u), v); };
const fbm = (x, y, s = 0) => n2(x, y, s) * .6 + n2(x * 2.1, y * 2.1, s + 1) * .3 + n2(x * 4.3, y * 4.3, s + 2) * .1;
function masonry(f, x0, y0, w, h, cols, bw = 12, bh = 7, seed = 1) {   // blocos: cols = [junta, escuro, médio, claro]
  for (let y = y0; y < y0 + h; y++) { const row = Math.floor((y - y0) / bh), off = row % 2 ? Math.floor(bw / 2) : 0;
    for (let x = x0; x < x0 + w; x++) { const lx = mod(x - x0 + off, bw), ly = mod(y - y0, bh), id = Math.floor((x - x0 + off) / bw);
      let c = lx === 0 || ly === 0 ? cols[0] : ly === 1 ? cols[3] : hash(id, row, seed) < .3 ? cols[1] : cols[2];
      if (c !== cols[0] && hash(x, y, seed + 7) < .035) c = cols[1]; f.px(x, y, c); } }
}
function column(f, cx, y0, y1, hw = 7, o = {}) {   // coluna de pedra clara com capitel e base; luz do alto à esquerda
  for (let y = y0; y < y1; y++) for (let x = -hw; x <= hw; x++) { const u = x / hw; f.px(cx + x, y, Math.abs(x) === hw ? C.ink : u < -.45 ? C.white : u < .1 ? C.stoneL : u < .55 ? C.stone : C.stoneD); }
  for (const [y, dw] of [[y0, 3], [y0 + 1, 3], [y0 + 2, 2], [y1 - 3, 2], [y1 - 2, 3], [y1 - 1, 3]]) for (let x = -hw - dw; x <= hw + dw; x++) f.px(cx + x, y, Math.abs(x) === hw + dw ? C.ink : x < 0 ? C.white : C.stone);
  if (o.sign) floorSign(f, cx, o.sign, o.r || 4.2, 1, { small: true });
  if (o.frost !== false) { frostTop(f, cx - hw - 3, cx + hw + 3, y0, 1, cx); icicles(f, cx - hw - 2, cx + hw + 2, y0 + 3, 6, cx + 3); }
}
function floorPersp(f, y0, y1, cx = 90, seed = 1, camX = 0) {   // piso de lajes em perspectiva com geada
  for (let y = y0; y < y1; y++) { const z = (y - y0 + 6) / (y1 - y0), rowH = Math.max(2, Math.round(3 + z * 12));
    for (let x = 0; x < f.w; x++) { const col = Math.floor((x - cx + camX * (.4 + z)) / (12 + z * 26) + 100), row = Math.floor((y - y0) / rowH);
      const joint = (y - y0) % rowH === 0 || mod(x - cx + camX * (.4 + z), 12 + z * 26) < 1;
      let c = joint ? C.stoneD : (col + row) % 2 ? C.stone : C.stoneL; if (!joint && fbm(x * .08 + camX * .03, y * .1, seed) > .7) c = bayer(x, y) < .5 ? C.stoneL : C.white; f.px(x, y, c); } }
}

// ================= 1. a trilha gelada: encosta em diagonal (chão da tela em y = 196 − 0,42x), parallax e nevasca =================
export const SLOPE = x => Math.round(196 - x * .42);
export function trailSlope(fb, t, camX) {
  fb.gradV(0, 0, W, 200, [C.silver, C.pale, C.pale, C.white]);
  const far = once('farPeaks', 480, 200, f => { for (let x = 0; x < 480; x++) { const h = 96 + Math.round(Math.abs(Math.sin(x / 61)) * 34 + vnoise(x / 23, 3) * 22);
    for (let y = 200 - h; y < 200; y++) { const v = (y - (200 - h)) / h; f.px(x, y, v < .18 ? (bayer(x, y) < .6 ? C.white : C.pale) : (x / 9 + y / 4) % 7 < 1 ? C.silver : bayer(x, y) < v * .8 ? C.steel : C.silver); } } });
  layer(fb, far, camX * .15, -14 + camX * .42 * .15, true);
  const mid = once('midRidge', 480, 220, f => { for (let x = 0; x < 480; x++) { const h = 70 + Math.round(vnoise(x / 30, 9) * 40);
    for (let y = 220 - h; y < 220; y++) f.px(x, y, y < 222 - h ? C.white : bayer(x, y) < .35 ? C.silver : C.pale); }
    for (let i = 0; i < 40; i++) { const x = Math.floor(hash(i, 4) * 480), y = 150 + Math.floor(hash(i, 5) * 60); for (let j = 0; j < 4; j++) f.px(x + j, y, C.steel); } });
  layer(fb, mid, camX * .4, 30 + camX * .42 * .4 - camX * .42 * .55, true);
  // a encosta: neve com sombra em dither e pedras que passam com a câmera
  for (let x = 0; x < W; x++) { const g = SLOPE(x), wx = x + camX;
    for (let y = g; y < H; y++) { const d = y - g, wy = d + wx * .42; let c = d < 1 ? C.white : fbm(wx * .05, wy * .07, 2) > .58 ? (bayer(x, y) < .5 ? C.silver : C.pale) : C.white;
      if (d > 2 && fbm(wx * .12, wy * .14, 6) > .74) c = d % 3 ? C.steel : C.slate; fb.px(x, y, c); } }
}
export function slopeSnow(fb, t) { snow(fb, t, 60, -70, 40, 3, { col: C.white }); snow(fb, t, 26, -120, 60, 8, { big: .6 }); }

// ================= 2. a subida vista de cima: zigue-zague na neve, pedras-marco, sombras que se alongam =================
export const TOP = { h: 600, path: [[92, 580], [36, 500], [146, 410], [40, 318], [142, 226], [62, 140], [92, 74]] };
export function pathAt(s) {   // s 0..1 ao longo da trilha → [x, y] no mundo
  const P = TOP.path, L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let r = clamp(s, 0, 1) * tot; for (let i = 0; i < L.length; i++) { if (r <= L[i]) { const q = r / L[i]; return [lerp(P[i][0], P[i + 1][0], q), lerp(P[i][1], P[i + 1][1], q)]; } r -= L[i]; }
  return P[P.length - 1];
}
export function topTrail(fb, t, camY, shadowQ) {
  const S = once('topSnow', W, TOP.h, f => {
    for (let y = 0; y < TOP.h; y++) for (let x = 0; x < W; x++) { const n = fbm(x * .03, y * .03, 11); f.px(x, y, n > .66 ? C.pale : n < .3 ? (bayer(x, y) < .5 ? C.pale : C.white) : C.white); }
    // a trilha pisada (prata/pálido) com pegadas
    for (let s = 0; s <= 1; s += .0008) { const [x, y] = pathAt(s); for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) f.px(x + i, y + j, Math.abs(i) === 3 ? C.pale : bayer(x + i, y + j) < .5 ? C.silver : C.pale); }
    for (let s = 0; s <= 1; s += .006) { const [x, y] = pathAt(s); f.px(x + (Math.round(s * 1000) % 2 ? -1 : 1), y, C.steel); }
    // o patamar de rocha branca no alto e a borda da escadaria
    for (let y = 0; y < 66; y++) for (let x = 0; x < W; x++) { const e = y > 60 + Math.round(vnoise(x / 9, 4) * 4); if (e) continue; f.px(x, y, y > 56 ? C.stone : (mod(x, 14) === 0 || mod(y, 9) === 0) ? C.stone : x < 90 ? C.white : C.stoneL); }
    for (let k = 0; k < 5; k++) for (let x = 76; x < 108; x++) f.px(x, 58 - k * 3, k % 2 ? C.stoneD : C.white);
  });
  layer(fb, S, 0, camY);
  // pedras do campo com sombra para a direita que se alonga com o sol baixando (shadowQ 0..1)
  for (let i = 0; i < 26; i++) { const x = Math.round(hash(i, 21) * 170 + 5), y = Math.round(80 + hash(i, 22) * 500) - camY; if (y < -10 || y > H + 10) continue;
    const r = 2 + Math.round(hash(i, 23) * 3), L = Math.round(2 + shadowQ * 9 + r);
    for (let k = 1; k <= L; k++) for (let j = -r + 1; j < r; j++) { const X = x + k, Y = y + j + Math.round(k * .25); const c = fb.get(X, Y); if (c !== T && bayer(X, Y) < .75) fb.px(X, Y, DARK[c]); }
    fb.disc(x, y, r, C.steel); fb.px(x - 1, y - 1, C.silver); fb.px(x, y - r, C.white); }
}
export const MARKS = [.16, .33, .5, .67, .83];

// ================= 3. a fachada escavada na rocha branca: tilt de baixo (patamar) até a janela e o céu =================
export const FAC = { h: 620, win: [90, 226, 23], door: [90, 300], ledge: 585 };
export function facade(fb, t, camY) {
  const F = once('facade', W, FAC.h, f => {
    f.gradV(0, 0, W, 190, [C.navy, C.sky, C.pale, C.sand, C.rose]);   // fim de tarde, luz baixa
    for (let i = 0; i < 4; i++) { const y = 40 + i * 30, x0 = hash(i, 2) * 120; for (let x = 0; x < 60 + i * 10; x++) if (bayer(x0 + x, y) < .6) f.px(x0 + x, y + (x % 11 < 5 ? 0 : 1), i < 2 ? C.pale : C.sand); }
    // o maciço do pico (rocha branca) atrás da fachada
    for (let x = 0; x < W; x++) { const top = 118 + Math.round(Math.abs(x - 90) * .55 + vnoise(x / 12, 5) * 10);
      for (let y = top; y < FAC.h; y++) { const n = fbm(x * .05, y * .05, 3); f.px(x, y, y < top + 2 ? C.white : n > .72 ? (bayer(x, y) < .5 ? C.stone : C.stoneL) : n > .55 ? C.stoneL : x < 90 ? C.white : (bayer(x, y) < .3 ? C.stoneL : C.white)); } }
    // frontão, entablamento, colunas, porta, a janela (escura por dentro: ninguém lá)
    for (let y = 148; y < 178; y++) { const hw = (y - 148) * 2.4 + 6; for (let x = -hw; x <= hw; x++) f.px(90 + x, y, Math.abs(x) > hw - 1 || y === 177 ? C.ink : x < 0 ? C.white : C.stoneL); }
    f.rect(16, 178, 148, 9, C.stoneL); f.hline(16, 163, 178, C.white); f.hline(16, 163, 186, C.ink);
    masonry(f, 63, 187, 54, 129, [C.stone, C.stoneL, C.white, C.white], 13, 8, 5);
    for (const cx of [26, 56, 124, 154]) column(f, cx, 187, 316, 6, {});
    for (let y = 270; y < 316; y++) for (let x = -12; x <= 12; x++) { if (y < 282 && Math.hypot(x, y - 282) > 12) continue; f.px(90 + x, y, Math.abs(x) > 10 || (y < 284 && Math.hypot(x, y - 282) > 10) ? C.stoneD : C.ink); }
    f.rect(8, 316, 164, 6, C.stoneL); f.hline(8, 171, 316, C.white); f.hline(8, 171, 321, C.ink);
    // a escadaria escavada até o patamar
    for (let k = 0; k < 44; k++) { const y = 322 + k * 6, hw = 14 + k * 1.2; f.rect(90 - hw, y, hw * 2, 6, k % 2 ? C.stone : C.stoneL); f.hline(90 - hw, 90 + hw, y, C.white); f.hline(90 - hw, 90 + hw, y + 5, C.stoneD); }
    // neve nas cornijas e pingentes
    for (const [x0, x1, y] of [[16, 163, 178], [8, 171, 316], [40, 140, 148]]) { frostTop(f, x0, x1, y, 1.6, y); icicles(f, x0 + 2, x1 - 2, y + (y === 178 ? 9 : 6), 10, y + 1); }
    // o patamar nevado embaixo
    for (let y = FAC.ledge - 12; y < FAC.h; y++) for (let x = 0; x < W; x++) f.px(x, y, y < FAC.ledge - 10 ? C.white : fbm(x * .06, y * .08, 7) > .6 ? C.pale : C.white);
  });
  layer(fb, F, 0, camY);
  const [wx, wy, wr] = FAC.win; roundWindow(fb, wx, wy - camY, wr, t, (u, v, tt, X, Y) => bayer(X, Y) < .2 + (v + 1) * .12 ? C.dnavy : C.night);
}
export function facadeSnow(fb, t) { snow(fb, t, 30, -25, 22, 13); }

// ================= 4. a colunata congelada: rolagem para a esquerda; o sinal dos guardiões em cada coluna =================
export const COL = { w: 420, floor: 184, cols: [20, 80, 140, 200, 260, 320, 380], sign: 108 };
export function colonnade(fb, t, camX) {
  const back = once('colBack', 520, 240, f => { masonry(f, 0, 0, 520, 240, [C.ink, C.slate, C.stoneD, C.stone], 14, 8, 4);
    for (let k = 0; k < 9; k++) { const x = 30 + k * 58; for (let y = 50; y < 130; y++) for (let i = -1; i <= 1; i++) f.px(x + i, y, Math.abs(i) === 1 ? C.slate : C.pale); frostTop(f, x - 3, x + 3, 50, 1, k); } });
  layer(fb, back, camX * .6, -40, true);
  // fachos de luz fria das frestas (xadrez 50 %, borda 25 %), por índice
  for (let k = 0; k < 9; k++) { const sx = 30 + k * 58 - camX * .6; for (let y = 90; y < COL.floor; y++) { const q = (y - 90) / 94, cx = sx + q * 22, w = 3 + q * 8;
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) { const e = Math.abs(x - cx) / w; if ((e < .7 ? (x + y) % 2 : (x % 2 || y % 2))) continue; const c = fb.get(x, y); if (c !== T) fb.px(x, y, LIGHT[c]); } } }
  floorPersp(fb, COL.floor, H, 90, 5, camX);
  const cols = once('colCols', COL.w, 200, f => { for (const cx of COL.cols) column(f, cx, 20, 190, 8, { sign: COL.sign - 0, r: 5 }); });
  layer(fb, cols, camX, -0);
}
export function colonnadeFront(fb, t, camX) {   // primeiro plano: pingentes grandes passando mais rápido (parallax 1,4)
  for (let k = 0; k < 6; k++) { const x0 = mod(k * 97 - camX * 1.4, 560) - 60; for (let i = 0; i < 26; i++) { const h = hash(i, k + 40); if (h > .5) continue; const L = Math.round(8 + h * 40);
    for (let j = 0; j < L; j++) { const w = Math.max(0, Math.round((1 - j / L) * 2)); for (let q = -w; q <= w; q++) fb.px(x0 + i * 2 + q, 30 + j, q < 0 ? C.white : q > 0 ? C.sky : C.pale); } } }
}

// ================= 5. o salão de lado: a janela no fundo, o braseiro nos três degraus; pan para a direita =================
export const HALL = { w: 300, floor: 184, win: [222, 92, 30], braz: 222, step: 184 };
export function hallSide(fb, t, camX, sky = duskSky) {
  const B = once('hallSide', HALL.w, 320, f => {
    masonry(f, 0, 0, HALL.w, HALL.floor, [C.stoneD, C.stone, C.stoneL, C.white], 16, 9, 8);
    for (let x = 0; x < HALL.w; x++) for (let y = 0; y < 30; y++) if (bayer(x, y) < 1 - y / 30) f.px(x, y, DARK[DARK[f.get(x, y)]]);   // abóbada na sombra
    for (const cx of [40, 120]) column(f, cx, 26, HALL.floor, 7, { sign: 120, r: 4 });
    floorPersp(f, HALL.floor, 320, 150, 9);
  });
  layer(fb, B, camX, 0);
  const [wx, wy, wr] = HALL.win; roundWindow(fb, wx - camX, wy, wr, t, sky);
  steps3(fb, HALL.braz - camX, HALL.step, 40);
  return brazier(fb, HALL.braz - camX, HALL.step - 15, .78, { frost: 1 });
}

// ================= 6. o salão de baixo: a janela grande no alto (contra-plongée), colunas convergindo, o piso onde as fendas abrem =================
export const UP = { win: [90, 92, 52], floor: 182 };
export function hallUp(fb, t, sky) {
  const B = once('hallUp', W, H, f => {
    f.rect(0, 0, W, H, C.stoneD);
    // nervuras da abóbada convergindo para a janela
    for (let y = 0; y < 170; y++) for (let x = 0; x < W; x++) { const a = Math.atan2(y - 92, x - 90), r = Math.hypot(x - 90, y - 92); const rib = Math.abs(Math.sin(a * 6)) < .06 + 2 / Math.max(8, r);
      f.px(x, y, rib ? C.stone : (Math.floor(r / 14) % 2 ? C.stoneD : C.slate)); }
    // colunas em perspectiva (largas embaixo, finas em cima)
    for (const side of [-1, 1]) for (let y = 20; y < UP.floor; y++) { const q = (y - 20) / (UP.floor - 20), cx = 90 + side * lerp(66, 78, q), hw = lerp(4, 11, q);
      for (let x = -hw; x <= hw; x++) { const u = x / hw * side; f.px(Math.round(cx + x), y, Math.abs(x) > hw - 1 ? C.ink : u < -.4 ? C.white : u < .3 ? C.stoneL : C.stone); } }
    // piso visto de baixo (lajes)
    for (let y = UP.floor; y < H; y++) for (let x = 0; x < W; x++) { const z = (y - UP.floor + 4) / 60, col = Math.floor((x - 90) / (8 + z * 30) + 100), row = Math.floor(Math.log(y - UP.floor + 2) * 6);
      f.px(x, y, mod(x - 90, 8 + z * 30) < 1 || (y - UP.floor) % Math.round(3 + z * 6) === 0 ? C.stoneD : (col + row) % 2 ? C.stone : C.stoneL); }
    frostTop(f, 0, W, UP.floor, 1.3, 4);
  });
  layer(fb, B, 0, 0);
  const [wx, wy, wr] = UP.win; roundWindow(fb, wx, wy, wr, t, sky, { frost: true });
  steps3(fb, 90, UP.floor + 2, 22, { k: .7 }); return brazier(fb, 90, UP.floor - 13, .42, { frost: 1 });
}

// ================= 7–8. o salão para a batalha (lado): parede de pedra clara, colunas, a janela no alto à esquerda =================
export const BAT = { floor: 182, win: [40, 70, 24], fendas: [24, 50, 76] };
export function battleBg(fb, t, sky, camX = 0) {
  const B = once('battle', 260, 320, f => {
    masonry(f, 0, 0, 260, BAT.floor, [C.stoneD, C.stone, C.stoneL, C.white], 16, 9, 12);
    for (let x = 0; x < 260; x++) for (let y = 0; y < 40; y++) if (bayer(x, y) < 1 - y / 40) f.px(x, y, DARK[f.get(x, y)]);
    for (const cx of [88, 196]) column(f, cx, 24, BAT.floor, 7, { sign: 124, r: 4 });
    floorPersp(f, BAT.floor, 320, 110, 14);
  });
  layer(fb, B, camX, 0);
  const [wx, wy, wr] = BAT.win; roundWindow(fb, wx - camX, wy, wr, t, sky);
}

// ================= 9. o salão visto de cima: o braseiro no centro de um grande sinal dos guardiões gravado no piso =================
export const TOPH = { c: [90, 118] };
export function hallTop(fb, t) {
  const B = once('hallTop', W, H, f => {
    f.rect(0, 0, W, H, C.stoneD); const [cx, cy] = TOPH.c;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx), ring = Math.floor(r / 13), seg = Math.floor((a + Math.PI) / (Math.PI * 2) * (8 + ring * 4));
      const joint = mod(r, 13) < 1 || mod((a + Math.PI) / (Math.PI * 2) * (8 + ring * 4), 1) < .03 * (1 + 4 / Math.max(1, r / 13));
      let c = joint ? C.stoneD : (ring + seg) % 2 ? C.stone : C.stoneL; if (!joint && fbm(x * .07, y * .07, 3) > .7) c = bayer(x, y) < .5 ? C.stoneL : C.white; f.px(x, y, c); }
    floorSign(f, cx, cy, 44, 1, { flame: false });
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8, x = Math.round(cx + Math.cos(a) * 82), y = Math.round(cy + Math.sin(a) * 82);   // colunas vistas de cima
      f.disc(x + 2, y + 2, 8, C.slate); f.disc(x, y, 8, C.ink); f.disc(x, y, 7, C.stone); f.disc(x - 1, y - 1, 5, C.stoneL); f.disc(x - 2, y - 2, 2, C.white); }
    for (const [r, c] of [[32, C.stone], [26, C.stoneL], [20, C.white]]) { f.disc(cx + 1, cy + 2, r, C.stoneD); f.disc(cx, cy, r, c); f.disc(cx, cy, r - 1, c); }
    f.disc(cx, cy, 15, C.ink); f.disc(cx, cy, 14, C.white); f.disc(cx, cy, 12, C.stoneL);   // o aro do braseiro
    for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) if (x * x + y * y <= 110) f.px(cx + x, cy + y, hash(cx + x, cy + y, 9) < .3 ? C.silver : (x + y) < 0 ? C.slate : C.steel);   // a cinza fria
    frostTop(f, cx - 15, cx + 15, cy - 15, 1, 2);
  });
  layer(fb, B, 0, 0);
}

// ================= 10. o close do braseiro: Ignira sobre a boca, a cinza fria; inclinação lenta para baixo =================
export const CLOSE = { h: 420, guard: 120, mouth: 316 };
export function brazierClose(fb, t, camY) {
  const B = once('close', W, CLOSE.h, f => {
    masonry(f, 0, 0, W, CLOSE.h, [C.ink, C.slate, C.stoneD, C.stone], 22, 12, 21);
    for (let y = 0; y < CLOSE.h; y++) for (let x = 0; x < W; x++) { const c = f.get(x, y); if (bayer(x, y) < .5) f.px(x, y, DARK[c]); }
  });
  layer(fb, B, 0, camY);
  roundWindow(fb, 90, 34 - camY, 74, t, duskSky, { frost: false });
  return brazier(fb, 90, CLOSE.mouth + 2 * 52 * 1.0 - camY - 0, 2.4, { frost: 1 });
}

// ================= 11. o plano final: perfil de Kael no alto dos degraus, o braseiro, a janela dividida acima =================
export const FIN = { h: 420, win: [92, 64, 38], step: 200, braz: 124, kael: 94 };
export function finalHall(fb, t, camY, split) {
  const B = once('final', W, FIN.h, f => {
    masonry(f, 0, 0, W, FIN.step, [C.stoneD, C.stone, C.stoneL, C.white], 16, 9, 31);
    for (let x = 0; x < W; x++) for (let y = 0; y < 26; y++) if (bayer(x, y) < 1 - y / 26) f.px(x, y, DARK[f.get(x, y)]);
    for (const cx of [14, 168]) column(f, cx, 18, FIN.step, 7, { sign: 112, r: 4 });
    floorPersp(f, FIN.step, FIN.h, 92, 17);
  });
  layer(fb, B, 0, camY);
  const [wx, wy, wr] = FIN.win; roundWindow(fb, wx, wy - camY, wr, t, duskSky, { skyB: bloodSky, split });
  steps3(fb, FIN.braz - 6, FIN.step - camY, 54);
  return brazier(fb, FIN.braz, FIN.step - 15 - camY, .62, { frost: 1 });
}
