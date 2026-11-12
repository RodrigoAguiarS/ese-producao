// world.js — cenários do Capítulo 4 (composição própria do capítulo, não infraestrutura): o desfiladeiro de pedra vermelha, a torre do portão
// de Pedrarrubra, o adarve com braseiros, a escada interna, a planície vista do alto das ameias, a face da muralha, o corte vertical da
// batalha, a pedra do símbolo e o quadro noturno final. Tudo em índices da paleta da série; o ouro (38–41) nunca aparece aqui.
import { FB, W, H, T, C, LIGHT, DARK, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step } from './serie/px.js';
import { capsule } from './serie/chars.js';
import { fenda } from './serie/ceu.js';
import { sunRing } from './serie/muralha.js';

// arenito de Pedrarrubra: rampa escura → clara
export const SAND = [C.umber, C.dbrown, C.brown, C.skinS, C.tan, C.skin, C.sand];
const pick = (ramp, v) => ramp[clamp(Math.round(v * (ramp.length - 1)), 0, ramp.length - 1)];
const dith = (ramp, v, X, Y) => { const q = clamp(v, 0, .999) * (ramp.length - 1), a = Math.floor(q); return ramp[bayer(X, Y) < q - a ? Math.min(ramp.length - 1, a + 1) : a]; };

// —— céus ——
export const SKY = {
  tarde: [C.sky, C.sky, C.pale, C.pale, C.sand],
  rasante: [C.blue, C.sky, C.pale, C.sand, C.orange],
  poente: [C.plum, C.violet, C.rose, C.orange, C.sand],
  sangue: [C.plum, C.dred, C.red, C.hot, C.rose],
  anoitecer: [C.night, C.dnavy, C.navy, C.violet, C.plum],
  noite: [C.ink, C.night, C.night, C.dnavy, C.navy],
};
export function sky(fb, y0, y1, name, yoff = 0) { fb.gradV(0, y0, W, y1 - y0, SKY[name], yoff); }
export function stars(fb, y0, y1, n, seed = 1, t = 0, mask = null) {
  for (let i = 0; i < n; i++) { const X = Math.floor(hash(i, seed) * W), Y = Math.floor(y0 + hash(i, seed + 1) * (y1 - y0)); if (mask && !mask(X, Y)) continue;
    const tw = step(t + hash(i, seed + 2) * 3, 3) % 7 === 0; fb.px(X, Y, hash(i, seed + 3) < .25 && !tw ? C.white : tw ? C.navy : C.silver); }
}
// fiadas de pedra (blocos com juntas desencontradas e cantos iluminados do alto à esquerda); light(x,y) 0..1 = luz local
export function masonry(fb, x0, y0, w, h, ox, oy, light, o = {}) {
  const bh = o.bh || 6, bw = o.bw || 13, ramp = o.ramp || SAND;
  for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) {
    if (o.mask && !o.mask(x, y)) continue;
    const wy = y + oy, wx = x + ox, row = Math.floor(wy / bh), bx = wx + (row % 2) * Math.floor(bw / 2), col = Math.floor(bx / bw);
    const jy = mod(wy, bh), jx = mod(bx, bw), v = light(x, y) + (hash(col, row, 9) - .5) * .18;
    let c;
    if (jy === bh - 1 || jx === bw - 1) c = pick(ramp, v - .42);           // junta
    else if (jy === 0 || jx === 0) c = pick(ramp, v + .14);                  // aresta iluminada
    else c = dith(ramp, v, x, y);
    if (o.cracks && hash(col, row, 3) < .06 && Math.abs(jx - bw / 2 + jy * .6) < .6) c = pick(ramp, v - .5);
    fb.px(x, y, c);
  }
}
// ameias: dentes de largura mw com vãos gw, de y0 a y1, a partir de x0..x1
export function merlons(fb, x0, x1, y0, y1, mw, gw, ox, light, o = {}) {
  masonry(fb, x0, y0, x1 - x0, y1 - y0, ox, 0, light, { ...o, mask: (x, y) => mod(x + ox, mw + gw) < mw || y > y0 + (y1 - y0) * .55 });
}
// estandarte vinho tremulando (quadros a 8 fps): (x, y) = topo do mastro; h = comprimento do pano
export function banner(fb, x, y, h, t, seed = 0, f = 1) {
  fb.vline(x, y - 4, y + h + 6, C.dbrown); fb.px(x, y - 5, C.mustard);
  const fr = step(t + seed * .2, 8);
  for (let j = 0; j < h; j++) { const wv = Math.sin(j * .35 - fr * .9 + seed) * 2, len = 9 - j * .12;
    for (let i = 1; i <= len; i++) { const X = Math.round(x + f * i + (i > 3 ? wv * i / len : 0)), Y = y + j + Math.round(Math.sin(i * .5 + fr) * .6);
      fb.px(X, Y, i === 1 || j === 0 ? C.plum : (Math.sin(i * .5 - fr * .9 + j * .1 + seed) > .3 ? C.red : C.dred)); } }
  for (let i = 1; i <= 6; i++) fb.px(Math.round(x + f * i), y + h, C.mustard);   // franja
}

// ================= CENA 1: o desfiladeiro (aproximação frontal) =================
export const VP = [90, 150];
export const roadY = z => Math.round(VP[1] + 4 + Math.pow(z, 1.35) * 30);          // z 0 (longe) → 1 (perto, y 184)
export const roadX = (z, lane) => Math.round(VP[0] + lane * (2 + 30 * Math.pow(z, 1.3)));
export function canyon(fb, t) {
  sky(fb, 0, VP[1] + 2, 'tarde');
  // sol alto à esquerda, branco (o ouro é só da Chama)
  fb.disc(38, 34, 7, C.white); fb.glow(38, 34, 9, 22, LIGHT);
  for (let i = 0; i < 4; i++) { const cy = 22 + i * 13, cx = mod(120 + i * 47 + t * (3 + i), 230) - 25; for (let k = 0; k < 18; k++) fb.px(Math.round(cx + k), cy + (k % 5 === 0 ? -1 : 0), C.white); }
  // mesas distantes (tremem com o calor)
  for (let x = 0; x < W; x++) { const top = VP[1] - 6 - Math.round(vnoise(x * .06, 4) * 10 + (x > 120 && x < 150 ? 9 : 0)); for (let y = top; y <= VP[1]; y++) fb.px(x, y, y < top + 2 ? C.skin : y < VP[1] - 3 ? C.tan : C.skinS); }
  // estrada e chão
  for (let y = VP[1]; y < H; y++) { const z = clamp((y - VP[1]) / 34, 0, 2), half = 2 + 30 * Math.pow(Math.min(z, 1.5), 1.3);
    for (let x = 0; x < W; x++) { const road = Math.abs(x - VP[0]) < half, rut = Math.abs(Math.abs(x - VP[0]) - half * .45) < .5 + z * .4;
      fb.px(x, y, road ? (rut ? C.tan : (hash(x, y, 5) < .04 ? C.brown : C.sand)) : dith([C.brown, C.skinS, C.tan], .25 + z * .25 + vnoise(x * .2 + y * .1, 6) * .3, x, y)); } }
  // paredes do desfiladeiro (esquerda iluminada, direita na sombra), estratos horizontais
  for (let y = 18; y < H; y++) for (let x = 0; x < W; x++) {
    const L = 44 - Math.max(0, y - VP[1]) * 1.25 + vnoise(y * .08, 1) * 6 + 0, R = 138 + Math.max(0, y - VP[1]) * 1.3 - vnoise(y * .09, 2) * 6 - 0;
    const topL = 26 + vnoise(x * .05, 3) * 8, topR = 34 + vnoise(x * .05, 7) * 8;
    if (x < L && y > topL) { const v = .72 - (L - x) * .004 + Math.sin(y * .45) * .08 - (y > VP[1] ? (y - VP[1]) * .004 : 0); fb.px(x, y, mod(y, 9) === 0 ? C.brown : dith(SAND, v, x, y)); if (x > L - 1.2) fb.px(x, y, C.sand); }
    if (x > R && y > topR) { const v = .38 - (x - R) * .003 + Math.sin(y * .45 + 1) * .07; fb.px(x, y, mod(y + 3, 9) === 0 ? C.dbrown : dith(SAND, v, x, y)); if (x < R + 1.2) fb.px(x, y, C.brown); }
  }
  // pilares de pedra no meio do caminho (marcos)
  for (const [z, lane, h, w] of [[.25, -1.6, 22, 4], [.42, 1.7, 30, 5], [.7, -1.9, 40, 7]]) {
    const yb = roadY(z), xb = roadX(z, lane); for (let y = yb - h; y <= yb; y++) { const ww = w * (1 - .25 * Math.sin((y - yb + h) / h * 3)); for (let x = Math.round(xb - ww); x <= Math.round(xb + ww); x++) fb.px(x, y, x < xb - ww * .3 ? C.sand : x < xb + ww * .4 ? C.tan : C.brown); }
    fb.ellipse(xb + w, yb + 1, w * 1.4, 1.2, C.brown); }
  // calor: linhas da faixa distante deslocadas em degraus a 10 fps
  const fr = step(t, 10);
  for (let y = VP[1] - 22; y < VP[1] + 3; y++) { const dx = Math.round(Math.sin(y * .9 + fr * 1.3) * (y % 2 ? 1 : 0)); if (!dx) continue; const row = fb.d.slice(y * W, y * W + W); for (let x = 0; x < W; x++) fb.d[y * W + x] = row[clamp(x - dx, 0, W - 1)]; }
}
export function dust(fb, t, n = 14) { for (let i = 0; i < n; i++) { const q = mod(t * .35 + hash(i, 61), 1), X = Math.round(mod(hash(i, 62) * 200 - q * 220, 200) - 10), Y = Math.round(120 + hash(i, 63) * 70 - Math.sin(q * 6) * 3); if (bayer(X, Y) < .6) fb.px(X, Y, C.sand); } }

// ================= CENA 2: a torre do portão (mundo 180 × 620, câmera desce) =================
export const GATE = { ground: 480, top: 84, x0: 50, x1: 130 };
export function gateTower(fb, t, off) {
  const Y = wy => wy - off;
  for (let y = 0; y < H; y++) { const wy = y + off; const v = wy / 480 * 4; const cols = SKY.rasante; const b = Math.min(3, Math.floor(v)); fb.hline(0, W - 1, y, T); for (let x = 0; x < W; x++) fb.px(x, y, cols[bayer(x, wy) < v - b ? Math.min(4, b + 1) : b]); }
  const sy = Y(150); fb.disc(156, sy, 8, C.white); fb.glow(156, sy, 10, 26, LIGHT);
  for (let i = 0; i < 3; i++) { const cy = Y(40 + i * 46), cx = mod(30 + i * 61 + t * (2 + i), 230) - 25; for (let k = 0; k < 22; k++) fb.px(Math.round(cx + k), cy + (k % 6 === 0 ? -1 : 0), C.white); }
  const lightF = (x, y) => .62 + (GATE.x1 - x) / 80 * .18 - (y + off) / 480 * .1;
  // muralhas laterais
  const WT = 300;
  for (const [a, b] of [[0, GATE.x0], [GATE.x1, W]]) {
    merlons(fb, a, b, Y(WT - 12), Y(WT), 7, 5, 3, (x, y) => .55);
    masonry(fb, a, Y(WT), b - a, GATE.ground - WT, 0, off, (x, y) => .5 - (y + off - WT) / 400 * .1);
    for (let x = a; x < b; x++) fb.px(x, Y(WT), C.sand);
    for (const sx of [a + 12, b - 16]) if (sx > a + 4 && sx < b - 6) { fb.rect(sx, Y(WT + 50), 2, 9, C.ink); fb.rect(sx, Y(WT + 120), 2, 9, C.ink); }
  }
  // torre
  merlons(fb, GATE.x0 - 4, GATE.x1 + 4, Y(GATE.top), Y(GATE.top + 14), 8, 5, 0, (x, y) => .66 + (GATE.x1 - x) / 90 * .2);
  for (let x = GATE.x0 - 6; x < GATE.x1 + 6; x++) { fb.px(x, Y(GATE.top + 14), C.sand); fb.px(x, Y(GATE.top + 18), C.brown); for (let j = 15; j < 18; j++) fb.px(x, Y(GATE.top + j), mod(x, 6) < 2 ? C.dbrown : C.tan); }   // mata-cães
  masonry(fb, GATE.x0, Y(GATE.top + 18), GATE.x1 - GATE.x0, GATE.ground - GATE.top - 18, 0, off, lightF, { cracks: 1 });
  for (let y = Y(GATE.top + 18); y < Y(GATE.ground); y++) { fb.px(GATE.x0, y, C.sand); fb.px(GATE.x1 - 1, y, C.dbrown); }
  // seteiras e janela
  for (const [x, wy] of [[72, 150], [104, 150], [88, 220], [70, 290], [106, 290]]) { fb.rect(x, Y(wy), 3, 12, C.ink); fb.px(x + 1, Y(wy) - 1, C.ink); fb.vline(x + 3, Y(wy), Y(wy) + 11, C.sand); }
  // estandartes vinho
  banner(fb, 60, Y(52), 22, t, 0); banner(fb, 120, Y(52), 22, t, 1.7);
  banner(fb, 66, Y(GATE.top + 22), 34, t, 3.1); banner(fb, 112, Y(GATE.top + 22), 34, t, 4.2, -1);
  // portão em arco com a grade meio erguida
  const gx0 = 68, gx1 = 112, gTop = 404;
  for (let wy = gTop - 22; wy < GATE.ground; wy++) for (let x = gx0 - 4; x < gx1 + 4; x++) { const cx = (gx0 + gx1) / 2, rr = (gx1 - gx0) / 2, yy = wy - gTop;
    const inArch = yy > 0 ? Math.abs(x - cx) < rr : Math.hypot(x - cx, yy * 1.2) < rr, inRim = yy > 0 ? Math.abs(x - cx) < rr + 4 : Math.hypot(x - cx, yy * 1.2) < rr + 4;
    if (inArch) fb.px(x, Y(wy), wy > GATE.ground - 34 ? C.night : (mod(x - gx0, 7) === 0 || mod(wy, 7) === 0 ? C.steel : C.ink));
    else if (inRim) fb.px(x, Y(wy), mod(Math.round(Math.atan2(yy, x - cx) * 6), 2) ? C.sand : C.tan); }
  // chão
  for (let y = Y(GATE.ground); y < H; y++) for (let x = 0; x < W; x++) if (y >= 0) fb.px(x, y, dith([C.brown, C.skinS, C.tan, C.sand], .5 + (x > 74 && x < 106 ? .3 : 0) + vnoise(x * .3 + y * .2, 8) * .2, x, y));
  for (let x = 0; x < W; x++) fb.px(x, Y(GATE.ground), C.dbrown);
}

// ================= CENA 3: o adarve em perfil (mundo 380 px de largura) =================
export const RAMP3 = { floor: 168, braziers: [70, 150, 230, 310], width: 380 };
export function rampart(fb, t, camX, lit, night = 0) {
  if (night) { sky(fb, 0, 150, 'noite'); stars(fb, 0, 110, 40, 12, t); fb.disc(140, 36, 6, C.pale); fb.disc(142, 34, 5, C.night); }
  else { sky(fb, 0, 150, 'rasante'); fb.disc(30 - Math.round(camX * .1), 118, 9, C.white); fb.glow(30 - Math.round(camX * .1), 118, 11, 30, LIGHT); }
  // planície ao longe através dos vãos
  for (let x = 0; x < W; x++) for (let y = 132; y < 150; y++) fb.px(x, y, night ? (y < 135 ? C.dnavy : C.night) : y < 135 ? C.tan : dith([C.brown, C.skinS], .5, x, y));
  // ameias (lado de fora, atrás) e o corpo do adarve
  const NR = night ? { ramp: [C.ink, C.night, C.dnavy, C.umber, C.dbrown, C.brown, C.skinS] } : {};
  merlons(fb, 0, W, 112, 150, 9, 6, camX, (x, y) => .6, { bh: 5, bw: 9, ...NR });
  masonry(fb, 0, 150, W, RAMP3.floor - 150, camX, 0, (x, y) => .48, NR);
  for (let x = 0; x < W; x++) { fb.px(x, RAMP3.floor, night ? C.brown : C.sand); fb.px(x, RAMP3.floor + 1, night ? C.dbrown : C.tan); }
  masonry(fb, 0, RAMP3.floor + 2, W, H - RAMP3.floor - 2, camX, 0, (x, y) => .36 - (y - RAMP3.floor) * .002, { bh: 7, bw: 15, ...NR });
  // torre do sino ao fundo, à direita do mundo
  const bx = 352 - camX; if (bx < W + 20) { masonry(fb, bx - 14, 60, 28, 90, 0, 0, () => .55, NR); merlons(fb, bx - 16, bx + 16, 52, 62, 6, 4, 0, () => .6, NR);
    const sw = Math.sin(t * 7) * (t < 26 ? .5 : 0); fb.rect(bx - 7, 70, 14, 16, C.ink); for (let j = 0; j < 10; j++) for (let i = -4 - j * .3; i <= 4 + j * .3; i++) fb.px(Math.round(bx + i + sw * j), 72 + j, i < -2 ? C.bronze : i < 2 ? C.mustard : C.dbrown); }
  // braseiros: tigela de pedra no pedestal; fogo a 15 fps; anel de luz quente enquanto aceso (lit[i] 0..1; <1 = apagando)
  RAMP3.braziers.forEach((wx, i) => { const x = wx - camX; if (x < -20 || x > W + 20) return; const yb = RAMP3.floor;
    fb.rect(x - 2, yb - 8, 5, 8, C.stoneD); fb.rect(x - 1, yb - 8, 2, 8, C.stone); for (let k = -6; k <= 6; k++) { fb.px(x + k, yb - 9, C.stone); fb.px(x + k, yb - 10, k < 0 ? C.stoneL : C.stone); } fb.hline(x - 7, x + 7, yb - 11, C.stoneD);
    const L = lit[i]; if (L > 0) { const fr = step(t + i * .3, 15), hh = 3 + L * 6;
      for (let j = 0; j < hh; j++) for (let k = -5; k <= 5; k++) { const w = (1 - j / hh) * 5 + Math.sin(j + fr) * .8; if (Math.abs(k) > w) continue; fb.px(x + k + Math.round(Math.sin(fr * .7 + j * .6) * .8), yb - 12 - j, j > hh * .6 ? C.rose : Math.abs(k) < w * .4 ? C.sand : C.orange); }
      fb.glow(x, yb - 15, 5 * L, 26 * L, LIGHT); }
    else { for (let k = -5; k <= 5; k++) fb.px(x + k, yb - 12, hash(k, i) < .5 ? C.stoneD : C.slate); } });
}
export function steam(fb, x, y, q, seed = 0) { if (q <= 0 || q >= 1) return; for (let i = 0; i < 14; i++) { const a = hash(i, seed), X = Math.round(x + (a - .5) * 10 + Math.sin(q * 6 + i) * 2), Y = Math.round(y - q * 26 - hash(i, seed + 1) * 8); if (bayer(X, Y) < 1 - q) fb.px(X, Y, i % 3 ? C.pale : C.white); } }

// ================= CENA 4: a escada interna, contra-plongée =================
export function stairs(fb, t) {
  sky(fb, 0, 150, 'rasante');
  fb.disc(150, 128, 8, C.white); fb.glow(150, 128, 10, 24, LIGHT);
  // muralha interna (à direita, alta) e o patamar
  masonry(fb, 96, 70, 84, 250, 0, 0, (x, y) => .44 + (y < 132 ? .1 : 0));
  merlons(fb, 96, W, 58, 70, 8, 5, 0, () => .6);
  for (let x = 96; x < W; x++) { fb.px(x, 130, C.sand); fb.px(x, 131, C.tan); }
  // degraus diagonais de baixo à esquerda até o patamar (y 130)
  for (let k = 0; k < 12; k++) { const x0 = 104 - k * 9, y0 = 130 + k * 5; for (let y = y0; y < y0 + 5; y++) for (let x = x0 - 9; x < x0 + 2; x++) { if (x < 0) continue; fb.px(x, y, y === y0 ? C.sand : y === y0 + 1 ? C.tan : dith(SAND, .42, x, y)); } }
  for (let y = 136; y < H; y++) for (let x = 0; x < W; x++) { const edge = 104 - (y - 130) / 5 * 9 + 2; if (x > edge && fb.get(x, y) === T) fb.px(x, y, dith(SAND, .3, x, y)); }
  masonry(fb, 0, 190, W, 130, 0, 0, () => .28, { bh: 7, bw: 15 });
}
export const STEP = k => [104 - k * 9 - 4, 130 + k * 5];   // posição dos pés no degrau k (0 = patamar)

// ================= CENA 5: fundo dos retratos (céu do fim da tarde e a silhueta das ameias) =================
export function dusk5(fb, t) { sky(fb, 0, H, 'poente'); for (let x = 0; x < W; x++) { const top = 236 - (mod(x, 15) < 9 ? 12 : 0); for (let y = top; y < H; y++) fb.px(x, y, y < top + 1 ? C.plum : C.ink); } }

// ================= CENA 6: a planície vista do alto das ameias (plongée); faixas de luz entre as sombras dos pilares =================
export const PLAIN = { horizon: 62, foot: 170, pillars: [[34, 82, 5], [66, 72, 3], [112, 78, 4], [150, 90, 6], [20, 110, 7], [128, 118, 6], [86, 100, 5]] };
export const MARKS = [[38, 160], [90, 164], [140, 158]];
function inShadow(x, y, sun, len) {
  for (const [px, py, w] of PLAIN.pillars) { if (y < py) continue; const dx = px - sun[0], dy = py - sun[1], n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
    const ax = x - px, ay = y - py, along = ax * ux + ay * uy, across = Math.abs(ax * -uy + ay * ux), sp = w * (.8 + along / 60);
    if (along > 0 && along < len && across < sp) return true; }
  return false;
}
export function plain(fb, t, red, len) {
  sky(fb, 0, PLAIN.horizon + 1, red > .5 ? 'sangue' : 'poente');
  const sun = [92, PLAIN.horizon - 4 + red * 6]; fb.disc(sun[0], sun[1], 7, red > .5 ? C.rose : C.sand); fb.disc(sun[0], sun[1], 4, C.white);
  for (let y = PLAIN.horizon; y < PLAIN.foot; y++) for (let x = 0; x < W; x++) {
    const z = (y - PLAIN.horizon) / (PLAIN.foot - PLAIN.horizon), sh = inShadow(x, y, sun, len);
    let c;
    if (sh) c = dith([C.plum, C.dbrown, C.brown], .35 + z * .3 - red * .2, x, y);
    else { const v = .55 + vnoise(x * .15 + y * .3, 5) * .25; c = red < .25 ? dith([C.skinS, C.tan, C.sand], v, x, y) : red < .6 ? dith([C.skinS, C.orange, C.rose], v, x, y) : dith([C.red, C.hot, C.rose], v, x, y);
      if (z > 0 && bayer(x, y) < .5 && inShadow(x, y - 1, sun, len)) c = sh ? c : (red > .5 ? C.red : C.tan); }
    fb.px(x, y, c); }
  for (const [px, py, w] of PLAIN.pillars) { const h = w * 3.2; for (let y = py - h; y <= py; y++) { const ww = w * .6 * (1 - .2 * Math.sin((y - py + h) / h * 3)); for (let x = Math.round(px - ww); x <= Math.round(px + ww); x++) fb.px(x, y, x < px ? (red > .5 ? C.rose : C.skin) : C.brown); } }
  // pé da muralha visto de cima e o parapeito em primeiro plano
  for (let y = PLAIN.foot; y < 186; y++) for (let x = 0; x < W; x++) fb.px(x, y, y < 174 ? dith([C.dbrown, C.brown], .5, x, y) : C.ink);
  masonry(fb, 0, 174, W, 30, 0, 0, () => .3, { bh: 6, bw: 14, ramp: [C.ink, C.umber, C.dbrown, C.brown, C.skinS] });
}
// marcador de alvo (interface): losango que pisca a 4 fps, com a sombra no chão
export function target(fb, x, y, t, k = 1) {
  if (k <= 0) return; const on = step(t, 4) % 2, r = 4 + (on ? 1 : 0);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { fb.line(x + a * r, y + b * (r - 2) * .6, x + a * (r - 2), y + b * r * .6, C.white); }
  fb.px(x, y, on ? C.white : C.pale); fb.ellipse(x, y + 1, 3, 1, C.ink);
  const ay = y - 9 - (on ? 1 : 0); fb.line(x - 2, ay - 2, x, ay, C.white); fb.line(x + 2, ay - 2, x, ay, C.white); fb.px(x, ay - 3, C.white);
}
// mão de Iros com o astrolábio em silhueta no canto inferior (primeiro plano)
export function irosArm(fb, x, y, t, ang) {
  capsule(fb, 0, y + 30, x, y, 3.2, [C.night, C.dnavy, C.navy]);
  fb.disc(x, y, 2.2, C.skinL); const ex = x + Math.cos(ang) * 7, ey = y + Math.sin(ang) * 7; fb.line(x, y, ex, ey, C.skinL);
  fb.disc(x - 8, y + 10, 6, C.ink); fb.disc(x - 8, y + 10, 5, C.bronze); fb.disc(x - 8, y + 10, 3, C.dbrown); fb.line(x - 8, y + 10, x - 8 + Math.cos(t * 2) * 4, y + 10 + Math.sin(t * 2) * 4, C.sand);
}

// ================= CENA 7: a face da muralha vista de baixo, ao poente =================
export const FACE = { top: 70, ground: 178 };
export function faceDusk(fb, t, red) {
  sky(fb, 0, FACE.top + 8, red > .5 ? 'sangue' : 'poente');
  merlons(fb, 0, W, FACE.top - 12, FACE.top, 10, 6, 0, () => .6, { ramp: [C.plum, C.dred, C.red, C.hot, C.rose, C.rose] });
  masonry(fb, 0, FACE.top, W, FACE.ground - FACE.top, 0, 0, (x, y) => .55 - (y - FACE.top) / 300, { cracks: 1, ramp: [C.plum, C.dred, C.dred, C.red, C.hot, C.rose] });
  for (const sx of [30, 88, 150]) { fb.rect(sx, 96, 3, 11, C.ink); fb.rect(sx, 136, 3, 11, C.ink); }
  for (let y = FACE.ground; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, dith([C.plum, C.dred, C.red], .6 - (y - FACE.ground) * .01, x, y));
  for (let x = 0; x < W; x++) fb.px(x, FACE.ground, C.plum);
}

// ================= CENA 8: corte vertical da muralha (batalha) =================
export const CUT = { top: 104, face: 104, ground: 182 };
export function wallCut(fb, t, sunY, night) {
  sky(fb, 0, CUT.ground, night >= 1 ? 'anoitecer' : 'sangue');
  if (night >= 1) stars(fb, 0, 120, 30, 4, t);
  if (sunY < CUT.ground + 6) { fb.setClip(0, 0, W, CUT.ground); fb.disc(158, sunY, 9, C.rose); fb.disc(158, sunY, 6, C.white); fb.noClip(); }
  // planície lá fora
  for (let y = CUT.ground; y < H; y++) for (let x = CUT.face; x < W; x++) fb.px(x, y, night >= 1 ? dith([C.ink, C.night, C.plum], .4, x, y) : dith([C.plum, C.dred, C.red], .5 - (y - CUT.ground) * .01, x, y));
  for (let x = CUT.face; x < W; x++) fb.px(x, CUT.ground, night >= 1 ? C.night : C.plum);
  // corpo da muralha em corte (blocos), adarve, ameias externas
  const ramp = night >= 1 ? [C.ink, C.night, C.umber, C.dbrown, C.brown, C.skinS] : SAND;
  masonry(fb, 0, CUT.top, CUT.face, H - CUT.top, 0, 0, (x, y) => .42 - (y - CUT.top) * .0015 + (x > CUT.face - 5 ? .12 : 0), { bh: 7, bw: 15, ramp, cracks: 1 });
  for (let x = 0; x < CUT.face; x++) { fb.px(x, CUT.top, night >= 1 ? C.brown : C.sand); fb.px(x, CUT.top + 1, night >= 1 ? C.dbrown : C.tan); }
  merlons(fb, CUT.face - 8, CUT.face, CUT.top - 14, CUT.top, 8, 0, 0, () => .55, { ramp });
  for (let y = CUT.top; y < CUT.ground; y++) fb.px(CUT.face - 1, y, night >= 1 ? C.night : C.dred);   // a face, com a luz vermelha rasante
}

// ================= CENA 9: a pedra do símbolo =================
export function footDusk(fb, t) {
  sky(fb, 0, 150, 'anoitecer'); stars(fb, 0, 110, 26, 9, t);
  masonry(fb, 0, 30, 92, 152, 0, 0, (x, y) => .34, { cracks: 1, ramp: [C.ink, C.night, C.umber, C.dbrown, C.brown, C.skinS] });
  for (let y = 150; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, dith([C.night, C.umber, C.dbrown], .45 + vnoise(x * .2, 3) * .2, x, y));
}
export function stoneTop(fb, t, k, crack) {
  // a face do bloco vista de cima, areia escorrendo (k = quanto do sinal está à mostra)
  for (let y = 40; y < 186; y++) for (let x = 0; x < W; x++) { const v = .45 + vnoise(x * .12 + y * .07, 2) * .25 - (y > 160 ? .1 : 0); fb.px(x, y, dith([C.umber, C.dbrown, C.brown, C.skinS, C.tan], v, x, y)); }
  for (let x = 0; x < W; x++) { fb.px(x, 40 + Math.round(Math.sin(x * .3) * .8), C.ink); }
  if (crack) for (let i = 0; i < 40; i++) fb.px(20 + i * 3, 60 + Math.round(Math.sin(i) * 3 + i * .4), C.ink);
  sunRing(fb, 90, 116, 22, { kind: 'stone', flame: true, k });
  // areia por cima (some com k)
  for (let y = 60; y < 175; y++) for (let x = 40; x < 140; x++) { const d = Math.hypot(x - 90, y - 116) / 55; if (hash(x, y, 13) < (1 - k) * (1.2 - d)) fb.px(x, y, bayer(x, y) < .5 ? C.tan : C.sand); }
}
export function shieldClose(fb, t) {
  sky(fb, 0, H, 'anoitecer');
  // o escudo de Thessa enche o quadro; o sol gravado na mesma posição de tela do símbolo (90, 116)
  for (let y = 30; y < 204; y++) for (let x = 34; x < 146; x++) { const edge = x < 36 || x > 143 || y < 32 || y > 201, rim = x < 39 || x > 140 || y < 35 || y > 198, lit = (146 - x) / 112 * .6 + (204 - y) / 174 * .4;
    fb.px(x, y, edge ? C.ink : rim ? (x < 39 || y < 35 ? C.white : C.silver) : bayer(x, y) < lit - .2 ? C.silver : lit > .3 ? C.steel : C.slate); }
  for (const [u, v] of [[44, 42], [136, 42], [44, 192], [136, 192]]) { fb.disc(u, v, 2, C.silver); fb.px(u - 1, v - 1, C.white); }
  sunRing(fb, 90, 116, 22, { kind: 'shield' });
}
// quadro final noturno: a muralha à esquerda, os quatro de perfil, a escuridão ao sul (apaga as estrelas) com o ponto vermelho
export const FINAL = { horizon: 182, ledge: 182 };
export function nightWide(fb, t, off, dark) {
  const Y = y => y - off;
  for (let y = 0; y < H; y++) { const wy = y + off; const v = clamp(wy / 260, 0, 1) * 3, b = Math.min(2, Math.floor(v)), cols = [C.ink, C.night, C.dnavy, C.navy]; for (let x = 0; x < W; x++) fb.px(x, y, cols[bayer(x, wy) < v - b ? b + 1 : b]); }
  // a escuridão: domo de sombra sobre o horizonte, borda que treme a 10 fps; dentro dela as estrelas somem
  const cx = 150, base = Y(FINAL.horizon), R = 10 + dark * 26, fr = step(t, 10);
  const inDark = (x, y) => { const dx = (x - cx) / (R * 1.5), dy = (y - base) / R; const e = Math.sin(Math.atan2(dy, dx) * 9 + fr * 1.7) * .06; return dy < 0 && dx * dx + dy * dy < 1 + e; };
  stars(fb, 0, H, 120, 21, t, (x, y) => !inDark(x, y + 0) && y + off < FINAL.horizon - 4);
  for (let y = Math.max(0, base - 40); y < base; y++) for (let x = 100; x < W; x++) if (inDark(x, y)) { const dx = (x - cx) / (R * 1.5), dy = (y - base) / R, d = Math.sqrt(dx * dx + dy * dy); fb.px(x, y, d > .9 ? (bayer(x, y) < .5 ? C.violet : C.plum) : d > .75 ? C.plum : C.ink); }
  // ponto vermelho na base (o mesmo do fim do Cap. 3)
  const pr = step(t, 1.5) % 2; fb.disc(cx, base - 1, 1.5, C.hot); if (pr) { fb.px(cx, base - 4, C.red); fb.px(cx - 3, base - 1, C.red); fb.px(cx + 3, base - 1, C.red); }
  // planície e horizonte
  for (let y = base; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, dith([C.ink, C.night, C.umber], .35 + (y - base) * .004, x, y));
  for (let x = 0; x < W; x++) fb.px(x, base, C.night);
  // a muralha à esquerda (alta, noturna) com uma janela acesa? não: nenhuma brasa à noite (regra do mundo). Só a lua no arenito.
  masonry(fb, 0, Y(70), 62, FINAL.horizon - 70 + 2, 0, off, (x, y) => .3 + (62 - x) * -.002, { ramp: [C.ink, C.night, C.umber, C.dbrown, C.brown], cracks: 1 });
  merlons(fb, 0, 66, Y(58), Y(70), 8, 5, 0, () => .4, { ramp: [C.ink, C.night, C.umber, C.dbrown, C.brown] });
  for (let y = Y(70); y < base; y++) fb.px(61, y, C.navy);
  return base;
}
