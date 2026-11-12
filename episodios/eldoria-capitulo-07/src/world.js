// world.js — cenários do Capítulo 7 (composição própria; identidade do templo da colina vinda do Cap. 1: blocos de pedra, teto partido,
// nichos com estátuas quebradas, altar, porta com painéis e rebites de bronze). Vau-do-Ferro ao longe com telhados de ardósia e chaminés sem fumaça.
// A memória (cenas 8–9) é desenhada em 90×160 (meia resolução) e dobrada em film.js.
import { FB, W, H, T, C, LIGHT, DARK, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, mod, step } from './serie/px.js';
import { frieze, guardianDoor, skyInverted } from './serie/aurin.js';
import { villager } from './serie/coroa.js';

const CACHE = {};
function once(key, w, h, fn) { if (!CACHE[key]) { const f = new FB(w, h); fn(f); CACHE[key] = f; } return CACHE[key]; }
export function layer(fb, src, ox, oy, wrapX = false) {   // copia um buffer grande deslocado (câmera em pixels inteiros)
  ox = Math.round(ox); oy = Math.round(oy);
  for (let y = 0; y < H; y++) { const sy = y + oy; if (sy < 0 || sy >= src.h) continue;
    for (let x = 0; x < W; x++) { let sx = x + ox; if (wrapX) sx = mod(sx, src.w); else if (sx < 0 || sx >= src.w) continue; const c = src.d[sy * src.w + sx]; if (c !== T) fb.d[y * W + x] = c; } }
}
const n2 = (x, y, s = 0) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return lerp(lerp(a, b, u), lerp(c, d, u), v); };
const fbm = (x, y, s = 0) => n2(x, y, s) * .6 + n2(x * 2.1, y * 2.1, s + 1) * .3 + n2(x * 4.3, y * 4.3, s + 2) * .1;
// alvenaria: blocos com junta de tinta, face com 2 tons e lascas; cols = [junta, escuro, médio, claro]
export function masonry(f, x0, y0, w, h, cols, bw = 12, bh = 7, seed = 1) {
  for (let y = y0; y < y0 + h; y++) { const row = Math.floor((y - y0) / bh), off = row % 2 ? Math.floor(bw / 2) : 0;
    for (let x = x0; x < x0 + w; x++) { const lx = mod(x - x0 + off, bw), ly = mod(y - y0, bh), id = Math.floor((x - x0 + off) / bw);
      let c = lx === 0 || ly === 0 ? cols[0] : ly === 1 || lx === 1 ? cols[3] : hash(id, row, seed) < .3 ? cols[1] : cols[2];
      if (c !== cols[0] && hash(x, y, seed + 7) < .04) c = cols[1]; f.px(x, y, c); } }
}

// ================= CENA 1: a colina das ruínas ao amanhecer (mundo 340 de largura; câmera para a esquerda) =================
export const S1W = 340, STEP1 = [[150, 196], [140, 203], [130, 210]];   // degraus do templo: [x final, y do topo]
export function dawnHill(fb, t, camX) {
  // céu do amanhecer frio (sem sol de ouro: o branco fica no horizonte)
  const sky = once('dawnSky', W, 200, f => { f.gradV(0, 0, W, 200, [C.night, C.dnavy, C.navy, C.blue, C.sky, C.pale, C.white]);
    for (let i = 0; i < 9; i++) { const cx = hash(i, 101) * W, cy = 40 + hash(i, 102) * 80, L = 20 + hash(i, 103) * 40; for (let x = -L; x < L; x++) { const th = (1 - (x / L) ** 2) * 2.4; for (let j = 0; j < th; j++) if (bayer(cx + x, cy + j) < .7) f.px(cx + x, cy + j, cy > 90 ? C.white : C.pale); } } });
  layer(fb, sky, 0, 0);
  // vila ao longe (parallax 0,45): telhados de ardósia, chaminés de tijolo SEM fumaça, o rio e a ponte de três arcos
  const far = once('farVillage', 420, 320, f => {
    for (let x = 0; x < 420; x++) { const h = 150 - Math.round(fbm(x / 40, 0, 3) * 22); for (let y = h; y < 320; y++) f.px(x, y, y === h ? C.lgreen : y < h + 3 ? C.green : C.dgreen); }
    for (let x = 0; x < 420; x++) { const ry = 186 + Math.round(Math.sin(x / 50) * 3); if (x > 230) for (let y = ry; y < ry + 6; y++) f.px(x, y, y === ry ? C.pale : bayer(x, y) < .4 ? C.sky : C.blue); }
    for (let i = 0; i < 14; i++) { const hx = 240 + i * 12 + Math.round(hash(i, 111) * 4), hy = 170 + Math.round(hash(i, 112) * 10);
      for (let y = 0; y < 7; y++) for (let x = 0; x < 9; x++) f.px(hx + x, hy + y, y < 3 ? (x + y) % 3 === 0 ? C.dnavy : C.navy : x === 0 ? C.dbrown : C.sand);
      if (i % 2 === 0) { f.rect(hx + 6, hy - 4, 2, 4, C.brown); f.px(hx + 6, hy - 4, C.dbrown); } }
    for (let x = 0; x < 30; x++) { const X = 380 + x, top = 182; f.px(X, top, C.stoneL); f.px(X, top + 1, C.stone); if (x % 10 > 2 && x % 10 < 8) { const a = Math.round(Math.sin((x % 10 - 2) / 6 * Math.PI) * 3); for (let y = top + 2; y < top + 5 - a; y++) f.px(X, y, C.stone); } else for (let y = top + 2; y < top + 6; y++) f.px(X, y, C.stoneD); } });
  layer(fb, far, camX * .45 + 40, 30);
  // a colina: encosta, degraus do templo, colunas quebradas, o acampamento dos moradores
  const mid = once('hillMid', S1W, 320, f => {
    for (let x = 0; x < S1W; x++) { const g = 212 - Math.round(Math.max(0, 140 - x) * .12) + Math.round(fbm(x / 30, 2, 5) * 6); for (let y = g; y < 320; y++) f.px(x, y, y < g + 2 ? C.moss : y < g + 5 ? C.lgreen : hash(x, y, 9) < .12 ? C.green : C.dgreen);
      if (hash(Math.floor(x / 3), 0, 121) < .25) f.px(x, g - 1, C.lgreen); }
    masonry(f, 0, 120, 120, 76, [C.ink, C.stoneD, C.stone, C.stoneL], 12, 7, 4);   // muro do templo
    for (let y = 120; y < 196; y++) for (let x = 0; x < 120; x++) if (hash(Math.floor(x / 5), Math.floor(y / 5), 122) < .06) f.px(x, y, C.dgreen);
    for (const [cx, h] of [[18, 70], [52, 46], [86, 64], [118, 30]]) { for (let y = 196 - h; y < 196; y++) for (let x = -6; x <= 6; x++) f.px(cx + x, y, Math.abs(x) === 6 ? C.ink : x < -2 ? C.stoneL : x > 3 ? C.stoneD : C.stone);
      f.rect(cx - 7, 196 - h, 15, 2, C.stoneL); for (let x = -6; x <= 6; x++) if (hash(x, h, 123) < .5) f.px(cx + x, 196 - h - 1, C.stone); }
    STEP1.forEach(([xe, y], i) => { for (let yy = y; yy < y + 7; yy++) for (let x = 0; x < xe; x++) f.px(x, yy, yy === y ? C.stoneL : yy === y + 6 ? C.ink : x % 17 === 0 ? C.stoneD : C.stone); });
    // o acampamento: mantas no chão (moradores dormindo) e uma panela fria
    for (let i = 0; i < 6; i++) { const bx = 168 + i * 22, by = 222 + (i % 2) * 6; for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) f.px(bx + x, by + y, y === 0 ? [C.red, C.teal, C.mustard, C.violet, C.tan, C.slate][i] : [C.dred, C.dnavy, C.brown, C.plum, C.dbrown, C.night][i]);
      f.rect(bx - 3, by, 3, 3, C.skin); f.px(bx - 3, by, C.dbrown); }
    f.disc(250, 236, 4, C.ink); f.disc(250, 235, 3, C.slate); for (let k = 0; k < 5; k++) f.px(246 + k * 2, 240, C.stoneD); });
  layer(fb, mid, camX, 30);
  return { ox: camX };
}
export function dawnFront(fb, t, camX) {   // primeiro plano: capim alto e uma coluna caída passando mais rápido
  for (let x = 0; x < W; x++) { const wx = Math.round(x + camX * 1.6); if (mod(wx, 41) < 12) { const h = 14 + Math.round(hash(Math.floor(wx / 41), 0, 131) * 12), sw = Math.round(Math.sin(t * 1.6 + wx * .1));
    for (let k = 0; k < h; k++) fb.px(x + (k > h * .6 ? sw : 0), 319 - k, k > h - 3 ? C.lgreen : k > h * .5 ? C.green : C.dgreen); } }
  const cx = Math.round(60 - camX * 1.6) + 420; for (let y = 290; y < 320; y++) for (let x = -18; x <= 18; x++) fb.px(cx + x, y, y === 290 ? C.stoneL : Math.abs(x) === 18 ? C.ink : x < -8 ? C.stone : C.stoneD);
}

// ================= CENA 2: o degrau do templo (médio) e o inserto da brasa =================
export function stepMedium(fb, t) {
  const bg = once('stepMed', W, H, f => { f.gradV(0, 0, W, 150, [C.navy, C.blue, C.sky, C.pale]); masonry(f, 0, 60, W, 120, [C.ink, C.stoneD, C.stone, C.stoneL], 14, 8, 6);
    for (let x = 0; x < W; x++) for (let y = 60; y < 70; y++) if (hash(Math.floor(x / 4), y, 141) < .3 - (y - 60) * .03) f.px(x, y, C.stoneL);
    for (let k = 0; k < 4; k++) { const y = 176 + k * 9; for (let yy = y; yy < y + 9; yy++) for (let x = 0; x < W; x++) f.px(x, yy, yy === y ? C.stoneL : yy === y + 8 ? C.ink : (x + k * 7) % 23 === 0 ? C.stoneD : C.stone); }
    for (let y = 212; y < H; y++) for (let x = 0; x < W; x++) f.px(x, y, (y - 212) % 9 === 0 ? C.ink : C.stoneD); });
  layer(fb, bg, 0, 0);
  return { seat: 177 };
}
export function emberInsertBG(fb, t) {   // fundo desfocado: degraus e capim em dither largo (sem detalhe)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = y / H, q = v < .45 ? [C.navy, C.dnavy] : v < .7 ? [C.stoneD, C.slate] : [C.slate, C.stoneD]; fb.px(x, y, bayer8(x >> 1, y >> 1) < .5 + Math.sin(y * .03) * .2 ? q[0] : q[1]); }
}

// ================= CENA 3: a parede do friso (mundo 420 de largura; câmera para a direita) =================
export const PANELS = [[26, 0], [122, 1], [218, 2], [314, 3]], PANEL_Y = 64, PANEL_W = 64, PANEL_H = 64;
export function friezeWall(fb, t, camX) {
  const wall = once('friezeWall', 420, H, f => {
    f.gradV(0, 0, 420, 70, [C.ink, C.night, C.dnavy]);
    masonry(f, 0, 30, 420, 160, [C.ink, C.night, C.stoneD, C.slate], 13, 8, 8);
    for (let x = 0; x < 420; x++) { const top = 30 + Math.round(fbm(x / 18, 0, 9) * 26 * (Math.sin(x / 70) > .2 ? 1 : 0)); for (let y = 0; y < top; y++) f.px(x, y, y < top - 4 ? (bayer(x, y) < .5 ? C.sky : C.pale) : C.stoneD); }   // teto partido: o céu da manhã
    for (let x = 0; x < 420; x++) { f.px(x, PANEL_Y - 6, C.stoneL); f.px(x, PANEL_Y - 5, C.stone); f.px(x, PANEL_Y + PANEL_H + 4, C.stoneL); f.px(x, PANEL_Y + PANEL_H + 5, C.ink); }
    for (const [px, i] of PANELS) frieze(f, px, PANEL_Y, PANEL_W, PANEL_H, i, 0);
    for (const [px] of PANELS) for (let k = 0; k < 3; k++) f.px(px + PANEL_W + 14 + k * 4, PANEL_Y + PANEL_H - 2, C.bronze);
    for (let y = 190; y < H; y++) for (let x = 0; x < 420; x++) f.px(x, y, (y - 190) % 7 === 0 ? C.ink : (Math.floor(x / 12) + Math.floor((y - 190) / 7)) % 2 ? C.stoneD : C.slate);
    for (let k = 0; k < 14; k++) { const rx = 220 + Math.round(hash(k, 151) * 60); f.px(rx, 190 - (k % 3), C.stone); f.px(rx + 1, 190 - (k % 3), C.stoneD); } });   // pedrisco sob o painel arrancado
  layer(fb, wall, camX, 0);
  // fachos de luz da manhã (xadrez 50 % com borda de 25 %) caindo do teto partido
  for (const [bx, w] of [[70, 18], [250, 22], [380, 16]]) { const sx = bx - camX; for (let y = 30; y < 200; y++) { const cx = sx + (y - 30) * .18, half = w * (.6 + y / 400);
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { if (x < 0 || x >= W) continue; const e = Math.abs(x - cx) > half - 3; if (((x + y) & 1) === 0 && (!e || ((x >> 1) + (y >> 1)) % 2 === 0)) fb.d[y * W + x] = LIGHT[fb.d[y * W + x]]; } } }
  // poeira nos fachos
  for (let i = 0; i < 24; i++) { const ph = mod(t * .08 + hash(i, 152), 1), X = Math.round(mod(hash(i, 153) * 420 - camX, 420)), Y = Math.round(40 + ph * 150 + Math.sin(t + i) * 2); if (X < W && bayer(X, Y) < .8) fb.px(X, Y, C.white); }
}
export function friezeFront(fb, t, camX) {   // colunas quebradas em primeiro plano (parallax 1,7)
  for (const wx of [60, 200, 430, 560]) { const cx = Math.round(wx - camX * 1.7); if (cx < -20 || cx > W + 20) continue;
    for (let y = 40; y < H; y++) for (let x = -11; x <= 11; x++) fb.px(cx + x, y, Math.abs(x) === 11 ? C.ink : x < -5 ? C.slate : x > 6 ? C.ink : C.stoneD);
    for (let x = -12; x <= 12; x++) { fb.px(cx + x, 40, C.slate); if (hash(x, wx, 161) < .5) fb.px(cx + x, 39, C.stoneD); } }
}

// ================= CENA 4: o interior do templo visto de cima (mapa) =================
export const ALTAR4 = { x: 90, y: 118, w: 34, h: 18 };
export function templeTop(fb, t, o = {}) {
  const map = once('templeTop', W, H, f => {
    f.clear(C.ink);
    for (let y = 40; y < 250; y++) for (let x = 14; x < 166; x++) { const cx = Math.floor((x - 14) / 10), cy = Math.floor((y - 40) / 10), e = (x - 14) % 10 === 0 || (y - 40) % 10 === 0;
      f.px(x, y, e ? C.stoneD : (cx + cy) % 2 ? C.stone : (hash(cx, cy, 171) < .2 ? C.stoneD : C.slate)); }
    for (let y = 40; y < 250; y++) for (let x = 14; x < 166; x++) if (fbm(x / 9, y / 9, 172) > .7) f.px(x, y, hash(x, y, 173) < .5 ? C.dgreen : C.green);   // musgo entre as lajes
    // paredes (topo das paredes visto de cima) e nichos
    for (let x = 8; x < 172; x++) for (let k = 0; k < 6; k++) { f.px(x, 34 + k, k === 0 ? C.stoneL : k === 5 ? C.ink : C.stone); f.px(x, 250 + k, k === 0 ? C.stoneL : k === 5 ? C.ink : C.stone); }
    for (let y = 34; y < 256; y++) for (let k = 0; k < 6; k++) { f.px(8 + k, y, k === 5 ? C.ink : k === 0 ? C.stoneL : C.stone); f.px(166 + k, y, k === 0 ? C.ink : k === 5 ? C.stoneD : C.stone); }
    for (const ny of [80, 150, 210]) for (const nx of [14, 160]) { f.rect(nx, ny, 6, 14, C.ink); f.disc(nx + 3, ny + 7, 2, C.stoneD); }
    // colunas (bases redondas vistas de cima) em anel; duas tombadas
    for (const [cx, cy, fallen] of [[40, 70, 0], [140, 70, 0], [34, 150, 1], [146, 150, 0], [40, 220, 0], [140, 220, 1]]) {
      if (fallen) { for (let k = 0; k < 26; k++) for (let j = -4; j <= 4; j++) f.px(cx + k * .9, cy + j + k * .3, Math.abs(j) === 4 ? C.ink : j < -1 ? C.stoneL : C.stone); }
      else { f.disc(cx, cy + 1, 7, C.ink); f.disc(cx, cy, 6, C.stone); f.disc(cx - 1, cy - 1, 4, C.stoneL); f.disc(cx, cy, 2, C.stone); } }
    // porta de entrada (embaixo) com luz da manhã
    for (let y = 250; y < 262; y++) for (let x = 78; x < 102; x++) f.px(x, y, bayer(x, y) < .5 ? C.sky : C.pale);
  });
  layer(fb, map, 0, 0);
  // o altar (laje que desliza para cima, revelando a escada escura)
  const A = ALTAR4, slide = Math.round((o.slide || 0) * 22);
  if (slide > 0) { for (let y = A.y; y < A.y + A.h; y++) for (let x = A.x - A.w / 2; x < A.x + A.w / 2; x++) { const k = y - A.y; fb.px(x, y, k % 4 === 0 ? C.night : C.ink); }
    for (let k = 0; k < 4; k++) fb.hline(A.x - A.w / 2 + 2, A.x + A.w / 2 - 3, A.y + 2 + k * 4, k === 0 ? C.slate : C.night); }
  const ay = A.y - slide;
  for (let y = ay; y < ay + A.h; y++) for (let x = A.x - A.w / 2; x < A.x + A.w / 2; x++) { const e = y === ay || x === A.x - A.w / 2; fb.px(x, y, y === ay + A.h - 1 || x === A.x + A.w / 2 - 1 ? C.ink : e ? C.stoneL : (x + y) % 9 === 0 ? C.stoneD : C.stone); }
  for (let i = 0; i < 5; i++) fb.rect(A.x - 12 + i * 6, ay + 7, 3, 3, C.slate);
  return { altar: A, ay };
}
// a corrente de ar: poeira escorrendo para a fresta e musgo se inclinando; k = 0..1
export function draft(fb, t, k) {
  if (k <= 0) return; const A = ALTAR4, fx = A.x, fy = A.y + A.h + 1;
  fb.hline(A.x - A.w / 2, A.x + A.w / 2 - 1, fy, C.ink);
  for (let i = 0; i < 26; i++) { const q = mod(t * .7 + hash(i, 181), 1), a = hash(i, 182) * Math.PI, r = (1 - q) * 30, X = Math.round(fx + Math.cos(a) * r * 1.4), Y = Math.round(fy + 2 + Math.sin(a) * r * .8);
    if (bayer(X, Y) < k * (.4 + q * .6)) fb.px(X, Y, q > .7 ? C.white : C.pale); }
  for (let i = 0; i < 8; i++) { const mx = fx - 30 + i * 8, my = fy + 10 + (i % 2) * 4, lean = Math.round(k * (mx < fx ? 2 : -2)); fb.px(mx, my, C.lgreen); fb.px(mx + lean, my - 1, C.lgreen); fb.px(mx + lean * 1.5, my - 2, C.moss); }
}

// ================= CENA 5: a escada em corte lateral (mundo 180 × 700; câmera desce) =================
export const STAIR5 = { top: 40, flights: [[20, 150, 40, 160], [150, 30, 160, 280], [30, 150, 280, 400], [150, 40, 400, 556]], floor: 560, door: { x: 110, y: 470 } };
export function stairY(x, fi) { const [x0, x1, y0, y1] = STAIR5.flights[fi]; const q = clamp((x - x0) / (x1 - x0), 0, 1); return Math.round(y0 + (y1 - y0) * q); }
export function stairsSection(fb, t, camY) {
  const world = once('stairs', W, 720, f => {
    // terra e rocha em camadas (corte), a passagem escavada
    for (let y = 0; y < 720; y++) for (let x = 0; x < W; x++) { const n = fbm(x / 26, y / 18, 191); f.px(x, y, y < 20 ? C.stoneD : n > .62 ? C.umber : n > .45 ? C.ink : C.night); }
    for (let i = 0; i < 70; i++) { const rx = hash(i, 192) * W, ry = 30 + hash(i, 193) * 680, r = 1 + hash(i, 194) * 3; f.disc(rx, ry, r, C.stoneD); f.px(rx - 1, ry - 1, C.slate); }
    // o piso do templo em cima, com a abertura do altar
    for (let y = 26; y < 34; y++) for (let x = 0; x < W; x++) f.px(x, y, y === 26 ? C.stoneL : y === 33 ? C.ink : C.stone);
    for (let y = 26; y < 34; y++) for (let x = 6; x < 34; x++) f.px(x, y, C.night);
    for (let y = 0; y < 26; y++) for (let x = 0; x < W; x++) f.px(x, y, bayer(x, y) < .4 ? C.slate : C.stoneD);
    // túnel de cada lance (espaço escavado acima dos degraus) e os degraus
    STAIR5.flights.forEach(([x0, x1, y0, y1], fi) => { const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
      for (let x = lo - 8; x <= hi + 8; x++) { const sy = stairY(clamp(x, lo, hi), fi); for (let y = sy - 34; y <= sy; y++) f.px(x, y, y < sy - 32 ? C.ink : bayer(x, y) < .25 ? C.night : C.dnavy); }
      for (let x = lo; x <= hi; x++) { const sy = stairY(x, fi), stepY = sy - (mod(x, 6) < 3 ? 0 : 0); for (let y = stepY; y < stepY + 4; y++) f.px(x, y, y === stepY ? C.stoneL : y === stepY + 3 ? C.ink : C.stone); if (mod(x - lo, 6) === 0) f.vline(x, stepY, stepY + 3, C.stoneD); } });
    // patamares
    for (const [px, py] of [[150, 160], [30, 280], [150, 400]]) for (let x = px - 14; x <= px + 14; x++) for (let y = py; y < py + 5; y++) f.px(x, y, y === py ? C.stoneL : y === py + 4 ? C.ink : C.stone);
    // o corredor de baixo e a porta dos guardiões
    for (let y = 446; y < STAIR5.floor; y++) for (let x = 20; x < W; x++) f.px(x, y, bayer(x, y) < .2 ? C.night : C.dnavy);
    for (let y = STAIR5.floor; y < STAIR5.floor + 8; y++) for (let x = 0; x < W; x++) f.px(x, y, y === STAIR5.floor ? C.stoneL : y === STAIR5.floor + 7 ? C.ink : C.stone);
    guardianDoor(f, 120, 482, 72, 78, 0);
    // gotas penduradas
    for (let i = 0; i < 10; i++) { const gx = Math.round(hash(i, 195) * W), gy = Math.round(60 + hash(i, 196) * 600); f.px(gx, gy, C.sky); }
  });
  layer(fb, world, 0, camY);
  return { oy: camY };
}

// ================= CENAS 6, 7, 10, 11: a cripta (sala baixa e redonda; mundo 180 × 440) =================
export const CRYPT = { floor: 184, cx: 90 };
export function crypt(fb, t, camY, o = {}) {
  const room = once('crypt', W, 440, f => {
    f.clear(C.ink);
    // abóbada: arcos de pedra concêntricos, escuros
    for (let y = 0; y < 440; y++) for (let x = 0; x < W; x++) { const u = (x - 90) / 120, v = (y - 300) / 300, d = Math.hypot(u, v);
      if (d < 1) { const ring = Math.floor(d * 14); f.px(x, y, mod(Math.round(Math.atan2(v, u) * 40 / Math.PI) + ring * 3, 9) === 0 || mod(Math.round(d * 140), 10) === 0 ? C.ink : ring % 2 ? C.night : C.dnavy); } }
    // parede do fundo com nichos vazios
    masonry(f, 0, 200, W, 104, [C.ink, C.ink, C.night, C.dnavy], 12, 8, 21);
    for (const nx of [24, 156]) { f.rect(nx - 10, 228, 20, 50, C.ink); f.ellipse(nx, 228, 10, 6, C.ink); }
    // piso de lajes em perspectiva
    for (let y = 304; y < 440; y++) for (let x = 0; x < W; x++) { const d = (y - 300) / 140, X = (x - 90) / (0.4 + d), row = Math.floor(d * 9);
      f.px(x, y, mod(Math.round(X / 8), 4) === 0 || mod(Math.round(d * 60), 7) === 0 ? C.ink : (row % 2 ? C.night : C.slate)); }
    // o feixe de luz da escada (alto à esquerda), entrando pela abertura
    for (let y = 120; y < 330; y++) { const cx = 30 + (y - 120) * .25, half = 6 + (y - 120) * .06; for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { if (x < 0 || x >= W) continue; const e = Math.abs(x - cx) > half - 2; if (((x + y) & 1) === 0 && (!e || ((x >> 1) + (y >> 1)) % 2 === 0)) f.d[y * W + x] = LIGHT[f.d[y * W + x]]; } }
    for (let y = 110; y < 122; y++) for (let x = 18; x < 44; x++) f.px(x, y, bayer(x, y) < .5 ? C.slate : C.steel);
  });
  layer(fb, room, 0, camY);
}

// ================= CENAS 8–9: a memória (meia resolução: 90 × 160 por quadro) =================
// mundo da memória: 90 × 300 (o Avesso invertido no alto; o céu de Eldoria; as montanhas do norte; o pico de rocha). cam = deslocamento vertical.
export const MEMW = { w: 90, h: 300, peak: { x: 45, y: 228 } };
export function memSky(M, cam, gapY, t, o = {}) {
  // céu de Eldoria (antes da Chama): frio, de manhã cedo; vira noite estrelada quando o Avesso se afasta (o.night 0..1)
  const night = o.night || 0;
  for (let y = 0; y < 160; y++) { const wy = y + cam; for (let x = 0; x < 90; x++) { const v = clamp((wy - gapY) / 160, 0, 1); const ramp = night > .5 ? [C.ink, C.night, C.dnavy, C.navy] : o.dark ? [C.night, C.dnavy, C.navy, C.blue] : [C.dnavy, C.navy, C.blue, C.sky];
    const q = v * (ramp.length - 1), a = Math.floor(q); M.px(x, y, ramp[bayer(x, y) < q - a ? Math.min(ramp.length - 1, a + 1) : a]); } }
  if (night > 0) for (let i = 0; i < 40; i++) { const X = Math.round(hash(i, 201) * 90), Y = Math.round(hash(i, 202) * 200) - cam; if (Y >= 0 && Y < 160 && hash(i, 203) < night) M.px(X, Y, i % 5 ? C.pale : C.white); }
  // o Avesso de cabeça para baixo, pendurado e descendo
  if (gapY > cam) { const S = new FB(90, Math.max(1, Math.round(gapY - cam + 30))); skyInverted(S, Math.round(gapY - cam), t, { top: 0 }); for (let y = 0; y < Math.min(160, S.h); y++) for (let x = 0; x < 90; x++) { const c = S.d[y * 90 + x]; if (c !== T && y < gapY - cam + 2) M.d[y * 90 + x] = c; } }
}
export function memMountains(M, cam, t) {
  const L = once('memMount', 90, 300, f => {
    for (let x = 0; x < 90; x++) { const h = 176 + Math.round(fbm(x / 14, 0, 211) * 26); for (let y = h; y < 300; y++) f.px(x, y, y < h + 2 ? C.white : y < h + 5 ? C.silver : bayer(x, y) < .3 ? C.steel : C.slate); }   // cordilheira ao fundo (neve)
    for (let x = 0; x < 90; x++) { const h = 208 + Math.round(fbm(x / 9, 0, 212) * 16); for (let y = h; y < 300; y++) f.px(x, y, y === h ? C.stoneL : y < h + 3 ? C.stone : (x + y) % 7 === 0 ? C.stoneD : C.stoneD); }
    // o pico de rocha onde Aurin está (primeiro plano)
    for (let y = 228; y < 300; y++) { const hw = 8 + (y - 228) * .9; for (let x = Math.round(45 - hw); x <= Math.round(45 + hw); x++) f.px(x, y, y === 228 ? C.stoneL : x < 45 - hw + 2 ? C.stoneL : x > 45 + hw - 3 ? C.ink : (x + y) % 5 === 0 ? C.stoneD : C.stone); }
  });
  for (let y = 0; y < 160; y++) { const sy = y + cam; if (sy < 0 || sy >= 300) continue; for (let x = 0; x < 90; x++) { const c = L.d[sy * 90 + x]; if (c !== T) M.d[y * 90 + x] = c; } }
}
// cena 9: o pico de perto (meia resolução, quadro fixo): rocha embaixo, Aurin de costas no alto dela
export const PEAK9 = { y: 92 };
export function memPeakClose(M, t) {
  for (let y = PEAK9.y; y < 160; y++) { const hw = 30 + (y - PEAK9.y) * 1.6; for (let x = 0; x < 90; x++) if (Math.abs(x - 45) <= hw) M.px(x, y, y === PEAK9.y ? C.stoneL : Math.abs(x - 45) > hw - 2 ? C.ink : (x * 3 + y) % 11 === 0 ? C.stoneD : C.stone); }
  for (let x = 0; x < 90; x++) { const h = 74 + Math.round(fbm(x / 12, 0, 221) * 10); for (let y = h; y < PEAK9.y; y++) if (Math.abs(x - 45) > 30 + (y - PEAK9.y) * 1.6 || y < PEAK9.y) M.px(x, y, y < h + 1 ? C.stoneD : bayer(x, y) < .4 ? C.slate : C.night); }
}
