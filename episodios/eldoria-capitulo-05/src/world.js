// world.js — cenários do Capítulo 5 (composição própria do capítulo, não infraestrutura): a planície ao pé de Pedrarrubra vista de cima,
// as ruínas (lateral e de frente) em dois modos — Eldoria ('E') e Avesso ('A'), com a MESMA geometria —, o Avesso em perspectiva (nível do chão,
// em altura e em profundidade), a fresta de Eldoria vista de dentro e a crista do gancho. O ouro (38–41) nunca aparece aqui.
import { FB, W, H, T, C, LIGHT, DARK, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step } from './serie/px.js';
import { avSky, shards, glassFloor, reflectDraw, mirrorBand, deadTree, twistedWall, silhouette } from './serie/avesso.js';

const pick = (ramp, v) => ramp[clamp(Math.round(v * (ramp.length - 1)), 0, ramp.length - 1)];
const dith = (ramp, v, X, Y) => { const q = clamp(v, 0, .999) * (ramp.length - 1), a = Math.floor(q); return ramp[bayer(X, Y) < q - a ? Math.min(ramp.length - 1, a + 1) : a]; };
export const STONE = [C.umber, C.dbrown, C.brown, C.skinS, C.tan, C.sand];   // arenito avermelhado das ruínas
const GLASSB = [C.ink, C.ink, C.night, C.dnavy, C.navy];                       // as mesmas ruínas, do lado de dentro
const SKYS = { tarde: [C.sky, C.sky, C.pale, C.pale, C.sand], poente: [C.blue, C.sky, C.pale, C.sand, C.orange], dusk: [C.night, C.dnavy, C.navy, C.violet, C.plum], noite: [C.ink, C.night, C.night, C.dnavy, C.navy] };
export function sky(fb, y0, y1, name, yoff = 0) { fb.gradV(0, y0, W, y1 - y0, SKYS[name], yoff); }
export function stars(fb, y0, y1, n, seed = 1, t = 0) { for (let i = 0; i < n; i++) { const X = Math.floor(hash(i, seed) * W), Y = Math.floor(y0 + hash(i, seed + 1) * (y1 - y0)), tw = step(t + hash(i, seed + 2) * 3, 3) % 7 === 0; fb.px(X, Y, hash(i, seed + 3) < .25 && !tw ? C.white : tw ? C.navy : C.silver); } }

// ================= bloco de pedra (alvenaria) em dois modos =================
function block(fb, x0, y0, w, h, ox, A, litFn, seed = 0, brokenTop = 0) {
  const ramp = A ? GLASSB : STONE;
  for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) {
    const lx = x - x0, rx = w - 1 - lx; if (brokenTop && y < y0 + brokenTop * (.5 + hash(Math.floor((x + ox) / 3), seed, 2) * .8) * 2 - 2) continue;
    const wx = x + ox, row = Math.floor((y - y0) / 6), jy = mod(y - y0, 6), jx = mod(wx + (row % 2) * 7, 14);
    let v = .55 + (litFn ? (litFn(x, y) ? .22 : -.12) : 0) + (hash(Math.floor((wx + (row % 2) * 7) / 14), row, seed) - .5) * .2 - rx * .012 * (A ? 0 : 1) + (lx < 2 ? .1 : 0) - (rx < 2 ? .18 : 0);
    let c = jy === 5 || jx === 13 ? pick(ramp, v - .4) : jy === 0 || jx === 0 ? pick(ramp, v + .12) : dith(ramp, v, x, y);
    if (A && (lx < 1 || (jy === 0 && bayer(x, y) < .6))) c = C.violet;      // aro de luz fria nas arestas do vidro
    fb.px(x, y, c); }
}

// ================= ruínas (lateral) — geometria única; mode 'E' = Eldoria, 'A' = Avesso =================
export const GY = 170;
export const COLS = [[60, 14, 92], [132, 16, 70], [205, 14, 104], [262, 15, 58], [340, 16, 98], [430, 16, 98], [500, 14, 96], [570, 15, 76]];
export const FENDA_X = 385, ARCH = [340, 430, 74];
const BLOCKS = [[90, 14, 8], [172, 18, 10], [236, 12, 7], [300, 16, 9], [392, 14, 6], [470, 20, 9], [535, 13, 8]];
export function ruinLateral(fb, t, camX, mode, o = {}) {
  const A = mode === 'A', skyName = o.sky || 'tarde', lit = o.lit ?? 1, ph = o.ph ?? 0;
  const litFn = A || !lit ? null : (x, y) => mod(Math.floor(x * .85 + y * 1.1 + ph * 45), 64) < 26;
  // céu
  if (A) { avSky(fb, 0, 134, t, { yH: 134, dx: camX * .05 }); } else { sky(fb, 0, 134, skyName);
    if (o.sun !== false && skyName !== 'noite' && skyName !== 'dusk') { const sx = 30 - Math.round(camX * .02), sy = o.sunY ?? 108; fb.disc(sx, sy, 7, C.white); fb.disc(sx, sy, 5, C.pale); fb.glow(sx, sy, 8, 24, LIGHT, null, 1); }
    if (skyName === 'dusk' || skyName === 'noite') stars(fb, 0, 110, skyName === 'noite' ? 46 : 18, 7, t); }
  // colinas distantes (parallax .15) e, no gancho, a crista com a silhueta
  const hc = A ? [C.ink, C.night] : skyName === 'noite' ? [C.ink, C.night] : skyName === 'dusk' ? [C.night, C.dnavy] : [C.plum, C.violet];
  for (let x = 0; x < W; x++) { const wx = x + camX * .15, top = 118 + Math.sin(wx * .021) * 7 + Math.sin(wx * .057 + 2) * 3 + vnoise(wx * .03, 4) * 4; for (let y = Math.round(top); y < 134; y++) fb.px(x, y, y - top < 2 ? hc[1] : hc[0]); }
  if (o.crest) { const cx = o.crest[0] - Math.round(camX * .15), top = 118 + Math.sin((o.crest[0]) * .021) * 7 + vnoise(o.crest[0] * .03, 4) * 4 + Math.sin(o.crest[0] * .057 + 2) * 3;
    for (let k = -6; k <= 6; k++) { const yy = Math.round(top - 3 + Math.abs(k) * .35); for (let y = yy; y < 126; y++) fb.px(cx + k, y, hc[0]); } silhouette(fb, cx, Math.round(top - 2), o.crest[1] ?? 20, t); }
  // faixa escura do sul (Cap. 4): baixa, apaga as estrelas
  if (o.darkband) { for (let x = 0; x < W; x++) { const top = 121 + Math.round(vnoise((x + camX * .1) * .05, 8) * 3 + Math.sin((x + camX * .1) * .3) * .6); for (let y = top; y < 134; y++) fb.px(x, y, y === top ? C.night : C.ink); } }
  // chão
  if (A) glassFloor(fb, 134, 320, camX, t, { horizon: 134, span: 80, glow: 8 });
  else for (let y = 134; y < 320; y++) for (let x = 0; x < W; x++) { const d = Math.min(1.3, (y - 134) / 70), n = vnoise((x + camX) * .06 + y * .02, 6) * .5 + hash((x + camX) >> 1, y >> 1, 3) * .35, v = .42 + d * .18 + n * .2 + (litFn && litFn(x, y) ? .07 : -.02); fb.px(x, y, dith(STONE.slice(1), v, x, y)); }
  // muro baixo ao fundo (parallax .45)
  for (let k = -1; k < 6; k++) { const wx = 20 + k * 120 + 40, x0 = Math.round(wx - camX * .45), h = 14 + hash(k, 3) * 8; block(fb, x0, 142 - Math.round(h) + 14, 60, Math.round(h), Math.round(camX * .45), A, litFn, k + 4, 4); }
  // colunas e arco (parallax 1)
  for (const [cx, w, h] of COLS) { const x0 = cx - camX - Math.floor(w / 2); if (x0 > W + 8 || x0 < -w - 8) continue;
    block(fb, x0, GY - h, w, h, camX, A, litFn, cx, 5);
    if (!A) for (let y = GY; y < GY + 5; y++) for (let x = x0 + w; x < x0 + w + 26 - (y - GY) * 4; x++) if (bayer(x, y) < .55) fb.px(x, y, STONE[0]);      // sombra projetada no chão
  }
  { const x0 = ARCH[0] - camX + 6, w = ARCH[1] - ARCH[0] - 12; if (x0 < W && x0 + w > 0) block(fb, x0, ARCH[2] - 2, w, 16, camX, A, litFn, 77, 0); }                                  // verga do arco
  // blocos caídos
  for (const [bx, w, h] of BLOCKS) { const x0 = bx - Math.round(camX * 1.0); if (x0 > W || x0 < -w) continue; block(fb, x0, GY - h + 4, w, h, camX, A, litFn, bx, 2); }
  if (skyName === 'noite' || skyName === 'dusk') { fb.remap(0, 120, W, 200, DARK); if (skyName === 'noite') fb.remap(0, 120, W, 200, DARK); }
  return { fx: FENDA_X - camX };
}

// ================= planície vista de cima (cena 1) — coordenadas do mundo; camY = topo da tela =================
export const SCARS = [{ x: 86, y: 112, r: 22, h: 1 }, { x: 46, y: 176, r: 17, h: .55 }, { x: 128, y: 234, r: 19, h: .25 }];
export function plainTop(fb, t, camY) {
  const fr = step(t, 10);
  for (let y = 0; y < 320; y++) { const wy = y + camY; for (let x = 0; x < W; x++) {
    let c;
    if (wy < 44) { const row = Math.floor(wy / 6), jx = mod(x + (row % 2) * 7, 14), jy = mod(wy, 6); c = jy === 5 || jx === 13 ? STONE[1] : dith(STONE, .5 + (hash(Math.floor((x + (row % 2) * 7) / 14), row, 1) - .5) * .25 + (jy === 0 ? .1 : 0), x, wy); if (wy > 32 && mod(x, 9) < 5) c = STONE[4]; }   // topo da muralha visto de cima, com ameias
    else if (wy < 58) c = bayer(x, wy) < .75 - (wy - 44) / 18 ? C.umber : STONE[1];                                   // sombra da muralha
    else { const n = vnoise(x * .07 + wy * .03, 1) * .55 + hash(x >> 1, wy >> 1, 2) * .35; c = dith([C.brown, C.skinS, C.tan, C.sand], .1 + n * .62 + (wy > 360 ? -.08 : 0), x, wy); }
    fb.px(x, y, c); } }
  // portão no topo
  for (let y = 0; y < 46 - camY; y++) { if (y < 0) continue; for (let x = 76; x < 104; x++) fb.px(x, y, x < 78 || x > 101 ? C.ink : C.umber); }
  // trilha pisada (areia clara) e pedras
  for (let wy = 46; wy < 300; wy++) { const x = Math.round(92 + Math.sin(wy * .02) * 22 - (wy > 250 ? (wy - 250) * .2 : 0)), y = wy - camY; if (y < 0 || y > 320) continue; for (let k = -3; k <= 3; k++) if (bayer(x + k, wy) < .5 - Math.abs(k) * .1) fb.px(x + k, y, C.sand); }
  for (let i = 0; i < 70; i++) { const x = Math.floor(hash(i, 91) * W), wy = 70 + Math.floor(hash(i, 92) * 230), y = wy - camY; if (y < 0 || y > 315) continue; const s = 1 + Math.floor(hash(i, 93) * 3); fb.rect(x, y, s + 1, s, C.stoneD); fb.rect(x, y, s, s - (s > 1 ? 1 : 0), C.stone); fb.px(x, y, C.stoneL); fb.hline(x + 1, x + s + 2, y + s, C.dbrown); }
  // cicatrizes de fenda: anel queimado, rachaduras radiais com brasa que esfria
  for (const sc of SCARS) { const cy = sc.y - camY; if (cy < -sc.r * 1.4 || cy > 320 + sc.r * 1.4) continue; const R = sc.r;
    for (let y = -Math.ceil(R * 1.3); y <= Math.ceil(R * 1.3); y++) for (let x = -Math.ceil(R * 1.4); x <= Math.ceil(R * 1.4); x++) {
      const ang = Math.atan2(y / .8, x), d = Math.hypot(x, y / .8), edge = R * (.78 + vnoise(ang * 2.2 + sc.x, 5) * .34), X = sc.x + x, Y = Math.round(cy + y); if (X < 0 || X >= W || Y < 0 || Y > 315) continue;
      if (d > edge + 5) continue;
      if (d <= edge) { let c = d < edge * .55 ? (bayer(X, Y) < .5 ? C.ink : C.night) : bayer(X, Y) < .55 ? C.umber : C.ink;
        const crack = Math.abs(Math.sin(ang * 5 + sc.y * .3 + vnoise(d * .2, 9) * 3)) < .07 + .04 * sc.h && d > edge * .25;
        if (crack) c = sc.h > .5 ? (fr % 2 && hash(X, Y, fr) < .5 ? C.rose : C.hot) : sc.h > .2 ? (hash(X, Y, fr >> 1) < .5 ? C.red : C.dred) : C.dred;
        if (d < edge * .22 && sc.h > .5) c = (fr + X) % 3 ? C.hot : C.rose;
        fb.px(X, Y, c); } else if (bayer(X, Y) < (edge + 5 - d) / 7 * .5) fb.px(X, Y, C.dbrown); }
    if (sc.h > .4) fb.glow(sc.x, cy, R * .3, R * 1.3, LIGHT, null, .8); }
  // pegadas de garras (três riscos) saindo das cicatrizes
  for (const [px, py] of [[70, 78], [118, 92], [62, 146], [112, 150], [24, 214], [150, 196], [100, 252], [76, 262]]) { const y = py - camY; if (y < 0 || y > 315) continue; for (let k = -1; k <= 1; k++) { fb.vline(px + k * 2, y, y + 3, C.dbrown); fb.px(px + k * 2, y + 4, C.umber); } }
  // ruína ao sul (topo das colunas e do arco, vistos de cima)
  for (const [rx, ry, rr] of [[40, 290, 8], [84, 280, 9], [132, 292, 8], [160, 278, 7]]) { const y = ry - camY; if (y < -12 || y > 316) continue; fb.disc(rx + 3, y + 5, rr, C.umber); fb.disc(rx, y, rr, C.tan); fb.disc(rx - 1, y - 1, rr - 2, C.sand); fb.disc(rx, y, rr - 5, C.skinS); }
}

// ================= ruínas de frente (cenas 4–5, 10): o arco, a fenda no centro, colunas laterais; push 0..1 = avanço lento =================
export function ruinFront(fb, t, push, mode, o = {}) {
  const A = mode === 'A', sk = o.sky || 'poente', litK = o.lit ?? 1;
  if (A) avSky(fb, 0, 112, t, { yH: 112 }); else { sky(fb, 0, 112, sk); if (sk === 'dusk') stars(fb, 0, 70, 14, 5, t); if (sk === 'poente') { fb.disc(142, 100, 9, C.white); fb.disc(142, 100, 7, C.pale); fb.glow(142, 100, 10, 34, LIGHT, null, 1); } }
  for (let x = 0; x < W; x++) { const top = 100 + Math.sin(x * .05 + 1) * 4 + vnoise(x * .04, 7) * 5; for (let y = Math.round(top); y < 112; y++) fb.px(x, y, A ? (y - top < 2 ? C.night : C.ink) : sk === 'dusk' ? (y - top < 2 ? C.dnavy : C.night) : (y - top < 2 ? C.violet : C.plum)); }
  // chão em perspectiva
  if (A) glassFloor(fb, 112, 320, 0, t, { horizon: 112, span: 90, glow: 10 });
  else for (let y = 112; y < 320; y++) for (let x = 0; x < W; x++) { const d = Math.min(3, (y - 112) / 90), Z = 1 / (d * 1.7 + .08), rowV = Math.floor(Z * .75), X = (x - 90) * Z * .09 + hash(rowV, 5) * 4, V = Z * .75, cx0 = Math.floor(X), e = Math.min(X - cx0, V - rowV),
      n = hash(cx0, rowV, 3) * .3, base = .36 + Math.min(d, 1.2) * .16 + n + (sk === 'dusk' ? -.16 : 0), c = dith(STONE.slice(1), base, x, y); fb.px(x, y, e < .05 + d * .01 ? (bayer(x, y) < .6 ? DARK[c] : c) : c); }
  // muro do arco (ao fundo): dois panos e a verga, o vão no meio onde está a fenda
  const lf = A ? null : (x, y) => mod(Math.floor(x * .8 + y * 1.1 + t * 18), 64) < 24 && litK;
  const wl = 18, wr = 162, wt = 44, wb = 118, ax0 = 70 - Math.round(push * 3), ax1 = 110 + Math.round(push * 3);
  block(fb, wl, wt + 6, ax0 - wl, wb - wt - 6, 0, A, lf, 11, 5); block(fb, ax1, wt + 6, wr - ax1, wb - wt - 6, 0, A, lf, 12, 5); block(fb, ax0 - 6, wt, ax1 - ax0 + 12, 14, 0, A, lf, 13, 0);
  // vão do arco (interior escuro: a fenda é desenhada por cima)
  for (let y = wt + 14; y < wb; y++) for (let x = ax0; x < ax1; x++) fb.px(x, y, A ? C.ink : bayer(x, y) < .5 ? C.night : C.dnavy);
  // colunas laterais em primeiro plano (saem para fora com o avanço)
  const dx = Math.round(push * 14);
  block(fb, -4 - dx, 0, 22, 320, 0, A, lf, 21, 0); block(fb, 162 + dx, 0, 22, 320, 0, A, lf, 22, 0);
  if (sk === 'dusk' && !A) fb.remap(0, 40, W, 280, DARK);
  return { ax0, ax1, wt, wb, fx: 90, fy0: wt + 16, fy1: 116 };
}

// ================= o Avesso em perspectiva =================
// nível do chão: horizonte em yH; camX desloca as camadas (céu .05, muralha .1, árvores .3/.6/1)
const FAR = [[20, 34, 1], [88, 26, 2], [160, 38, 3], [230, 30, 4], [300, 36, 5], [372, 28, 6]], MID = [[40, 46, 11], [150, 52, 12], [270, 44, 13], [390, 50, 14]], NEAR = [[70, 92, 21], [240, 108, 22], [420, 96, 23]];
export function avView(fb, t, camX, o = {}) {
  const yH = o.yH ?? 118, fl = o.floor ?? 320;
  avSky(fb, 0, yH + 2, t, { yH, dx: camX * .05 });
  if (o.wall !== false) twistedWall(fb, o.wallX ?? 118 - Math.round(camX * .1), yH + 2, 160, 50, t, { seed: 3 });
  for (const [x, h, s] of FAR) { const sx = mod(x - Math.round(camX * .3) + 40, 360) - 40; deadTree(fb, sx, yH + 2, h, s, t); }
  glassFloor(fb, yH, fl, camX, t, { horizon: yH, span: o.span ?? 90, glow: 14 });
  mirrorBand(fb, yH + 1, 20, .42, t);
  const trees = [];
  for (const [x, h, s] of MID) { const sx = mod(x - Math.round(camX * .6) + 60, 480) - 60; trees.push([sx, yH + 22 + (s % 3) * 6, h, s, 52]); }
  for (const [x, h, s] of NEAR) { const sx = mod(x - Math.round(camX * 1.0) + 80, 560) - 80; trees.push([sx, o.nearY ?? 176, h, s, 100]); }
  for (const [sx, yb, h, s, rh] of trees) { if (sx < -50 || sx > W + 50) continue; reflectDraw(fb, sx, yb, (F, X, Y) => deadTree(F, X, Y, h, s, t), { w: 76, h: 98, depth: Math.min(26, Math.round(h * .3)), t, str: .55 }); deadTree(fb, sx, yb, h, s, t); }
  shards(fb, t, 6, yH + 6, 22, 4);
  return { yH };
}
// em altura (cena 6): camY = topo da tela no mundo; céu 0–340, horizonte 340, vidro 340–800; os quatro de costas em (x, 772)
export const TALL = { yH: 340, floorY: 800, hero: 772 };
const GH = new FB(170, 80);
export function avTall(fb, t, camY) {
  const sy = w => Math.round(w - camY), yH = TALL.yH;
  avSky(fb, 0, 320, t, { yH, wy0: camY });
  // o reflexo da Muralha no céu: a mesma silhueta, de cabeça para baixo, em dither
  GH.d.fill(T); twistedWall(GH, 85, 79, 160, 64, t, { seed: 3, drip: 0 }); const gy = sy(34);
  for (let j = 0; j < 80; j++) for (let i = 0; i < 170; i++) { const c = GH.d[(79 - j) * 170 + i]; if (c === T) continue; const X = 6 + i, Y = gy + j; if (bayer(X, Y) < .42) fb.px(X, Y, c === C.rose ? C.violet : C.plum); }
  twistedWall(fb, 118, sy(yH + 2), 170, 78, t, { seed: 3 });
  for (const [x, h, s] of FAR) deadTree(fb, mod(x + 30, 200) - 10, sy(yH + 2), h + 10, s, t);
  glassFloor(fb, Math.max(0, sy(yH)), 320, 0, t, { horizon: sy(yH), span: TALL.floorY - yH, glow: 18 });
  mirrorBand(fb, sy(yH + 1), 26, .42, t);
  const tr = [[16, 395, 70, 31], [66, 410, 56, 32], [150, 400, 80, 33], [38, 480, 120, 34], [118, 520, 110, 35], [168, 470, 96, 36], [90, 640, 190, 37], [10, 700, 210, 38], [172, 690, 200, 39]];
  for (const [x, yb, h, s] of tr) { const Y = sy(yb); if (Y < -20 || Y > 330) continue; reflectDraw(fb, x, Y, (F, X, Yb) => deadTree(F, X, Yb, h, s, t), { w: 76, h: 98, depth: 24, t, str: .5 }); deadTree(fb, x, Y, h, s, t); }
  shards(fb, t, 0, 191, 26, 6);
}
// em profundidade (cenas 9 e fim da 10): os quatro de costas em primeiro plano; a fresta no horizonte (yH 104)
export function avDepth(fb, t, o = {}) {
  const yH = 104; avSky(fb, 0, yH + 2, t, { yH, dx: 0 });
  for (const [x, h, s] of [[8, 40, 41], [34, 28, 42], [140, 34, 43], [168, 46, 44]]) deadTree(fb, x, yH + 2, h, s, t);
  twistedWall(fb, 90, yH + 2, 80, 22, t, { seed: 5, drip: 0 });
  glassFloor(fb, yH, 320, 0, t, { horizon: yH, span: 100, glow: 12, zoff: o.zoff ?? 0 });
  mirrorBand(fb, yH + 1, 14, .4, t);
  for (const [x, yb, h, s] of [[16, 150, 80, 51], [164, 154, 90, 52]]) { reflectDraw(fb, x, yb, (F, X, Y) => deadTree(F, X, Y, h, s, t), { w: 76, h: 98, depth: 24, t, str: .5 }); deadTree(fb, x, yb, h, s, t); }
  shards(fb, t, 4, yH + 4, 18, 8);
  return { yH };
}
// a fresta vista de Eldoria (para a cena 9): q 0 (poente laranja) → 1 (anoitecer azul)
export function eldoriaSlit(src, t, q) {
  const A = [[C.orange, C.sand, C.pale], [C.plum, C.rose, C.orange], [C.violet, C.plum, C.rose], [C.navy, C.violet, C.plum], [C.dnavy, C.navy, C.violet]], k = clamp(q, 0, .999) * (A.length - 1), a = Math.floor(k), f = k - a;
  for (let y = 0; y < 128; y++) for (let x = 0; x < W; x++) { const v = clamp((y - 30) / 70, 0, 1), i = v < .5 ? 0 : v < .85 ? 1 : 2, c1 = A[a][2 - i], c2 = A[Math.min(A.length - 1, a + 1)][2 - i]; src.px(x, y, bayer(x, y) < f ? c2 : c1); }
  stars(src, 0, 60, 12, 9, t);
  for (let x = 0; x < W; x++) { const top = 100 + Math.sin(x * .1) * 3; for (let y = Math.round(top); y < 128; y++) src.px(x, y, q > .6 ? C.night : C.plum); }
  for (const cx of [78, 100]) for (let y = 70; y < 128; y++) for (let k2 = -3; k2 <= 3; k2++) src.px(cx + k2, y, k2 === -3 ? C.umber : q > .6 ? C.night : C.dbrown);
}
