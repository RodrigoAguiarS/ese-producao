// world.js — cenários do Capítulo 2 (autorais): floresta escura do teaser, ponte de Vau-do-Ferro ao amanhecer, mapa de cima da trilha,
// portal da floresta, floresta em parallax, clareira com menir e fachos de sol, árvore gigante (inclinação), chão rente com cogumelos,
// parede escura da revelação, fundo de batalha, chão de musgo visto de cima com o disco rúnico das Seis Chamas.
import { FB, C, T, bayer, bayer8, hash, vnoise, clamp, lerp, mod, step, LIGHT, DARK, outline } from './serie/px.js';

const cache = {};
// ruído de valor 2D (bilinear suavizado), determinístico
export const n2 = (x, y, sd = 0) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, sd), b = hash(ix + 1, iy, sd), c = hash(ix, iy + 1, sd), d = hash(ix + 1, iy + 1, sd); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export function once(key, w, h, fn) { if (!cache[key]) { const f = new FB(w, h); fn(f); cache[key] = f; } return cache[key]; }
// cópia de uma camada com deslocamento inteiro (cada camada arredonda o próprio deslocamento)
export function layer(fb, src, ox, oy, wrapX = false) {
  ox = Math.round(ox); oy = Math.round(oy);
  for (let y = 0; y < fb.h; y++) { const sy = y + oy; if (sy < 0 || sy >= src.h) continue;
    for (let x = 0; x < fb.w; x++) { let sx = x + ox; if (wrapX) sx = mod(sx, src.w); else if (sx < 0 || sx >= src.w) continue;
      const c = src.d[sy * src.w + sx]; if (c !== T) fb.d[y * fb.w + x] = c; } }
}
const ditherFill = (f, x0, y0, w, h, a, b, v) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f.px(x0 + x, y0 + y, bayer(x0 + x, y0 + y) < v ? b : a); };
// tronco vertical com casca (3 tons), musgo do lado da luz e raízes
function trunk(f, cx, y0, y1, w, cols, seed, moss = true) {
  for (let y = y0; y < y1; y++) { const ww = w + (y > y1 - 14 ? (y - (y1 - 14)) * .9 : 0) + Math.sin(y * .05 + seed) * .8;
    for (let x = -Math.ceil(ww); x <= Math.ceil(ww); x++) { const u = x / ww; if (Math.abs(u) > 1) continue;
      const bark = (Math.floor((x + seed * 3) / 3) + Math.floor(y / (5 + hash(Math.floor(x / 3), seed) * 6))) % 4 === 0;
      let c = u < -.5 ? cols[2] : u > .45 ? cols[0] : cols[1]; if (bark) c = cols[0];
      if (moss && u < -.35 && hash(Math.floor(y / 3), seed, 2) < .45) c = hash(x, y, seed) < .5 ? C.green : C.dgreen;
      f.px(cx + x, y, Math.abs(u) > .93 ? C.ink : c); } }
}
function mushroom(f, x, y, s, capc = [C.navy, C.blue, C.sky], lit = 0) {   // cogumelo azul: haste clara, chapéu de 3 tons
  for (let j = 0; j < Math.round(3 * s); j++) { f.px(x, y - j, C.pale); if (s > 1.4) f.px(x + 1, y - j, C.silver); }
  const r = Math.max(1.5, 2.6 * s), cy = y - Math.round(3 * s);
  for (let j = -Math.ceil(r * .7); j <= 0; j++) for (let i = -Math.ceil(r); i <= Math.ceil(r); i++) { if ((i / r) ** 2 + (j / (r * .7)) ** 2 > 1) continue; f.px(x + i, cy + j, j === 0 ? capc[0] : i < -r * .3 && j < -r * .25 ? capc[2] : capc[1]); }
  if (lit) f.px(x - Math.round(r * .4), cy - Math.round(r * .4), C.white);
}
function stars(f, w, h, n, seed, cols) { for (let i = 0; i < n; i++) f.px(Math.floor(hash(i, seed) * w), Math.floor(hash(i, seed + 1) * h), cols[i % cols.length]); }
function canopyBlob(f, cx, cy, r, seed, dark = false) {   // copa vista de cima: disco com 3 tons e cachos
  for (let y = -r - 2; y <= r + 2; y++) for (let x = -r - 2; x <= r + 2; x++) { const d = Math.hypot(x, y) + (vnoise(Math.atan2(y, x) * 3 + seed, seed) - .5) * 3; if (d > r) continue;
    const sh = (x + y) / r; f.px(cx + x, cy + y, d > r - 1.2 ? C.ink : sh < -.55 ? (dark ? C.green : C.lgreen) : sh > .35 ? (dark ? C.ink : C.dgreen) : (bayer(cx + x, cy + y) < .3 && sh < -.1 ? (dark ? C.green : C.moss) : (dark ? C.dgreen : C.green))); }
}

// —— 1a. teaser: floresta escura de frente (fumaça de névoa, troncos), sem luz ——
export function darkForest(fb, t, depth = 0) {
  const S = once('dark' + depth, 180, 320, f => {
    f.gradV(0, 0, 180, 320, [C.night, C.dnavy, C.navy, C.dnavy, C.night]);
    for (let i = 0; i < 9; i++) { const x = Math.round(hash(i, 40 + depth) * 190 - 5), w = 3 + hash(i, 41) * 4; trunk(f, x, 0, 210 + Math.round(hash(i, 42) * 30), w, [C.ink, C.night, C.dnavy], i + depth, false); }
    for (let y = 150; y < 320; y++) for (let x = 0; x < 180; x++) if (bayer(x, y) < (y - 150) / 170) f.px(x, y, C.night);
    for (let i = 0; i < 6; i++) { const x = Math.round(hash(i, 50 + depth) * 180), w = 7 + hash(i, 51) * 6; trunk(f, x, 0, 320, w, [C.ink, C.ink, C.night], 30 + i, false); }
  });
  layer(fb, S, 0, 0);
  // névoa que deriva (dither por faixas)
  for (let y = 120; y < 230; y++) { const v = .18 * Math.sin((y - 120) / 110 * Math.PI); for (let x = 0; x < 180; x++) if (bayer8(x + Math.round(t * 6), y) < v && fb.get(x, y) !== C.ink) fb.px(x, y, C.navy); }
}

// —— 1b. Vau-do-Ferro ao amanhecer: céu, colinas, casas de ardósia, ponte de três arcos, rio ——
export const BRIDGE_Y = 172;
export function dawnBridge(fb, t) {
  const S = once('dawn', 180, 320, f => {
    f.gradV(0, 0, 180, 150, [C.blue, C.sky, C.sky, C.pale, C.pale, C.sand]);
    for (let i = 0; i < 5; i++) { const cx = hash(i, 60) * 180, cy = 20 + hash(i, 61) * 70, w = 18 + hash(i, 62) * 24; for (let j = 0; j < 4; j++) f.hline(cx - w + j * 3, cx + w - j * 4, cy + j, j < 2 ? C.white : C.pale); }
    f.disc(146, 128, 9, C.white); f.disc(146, 128, 7, C.pale); f.disc(146, 128, 5, C.white);   // sol branco de manhã (sem ouro: o ouro é só da Chama)
    for (let x = 0; x < 180; x++) { const h1 = 132 + Math.round(Math.sin(x * .035 + 1) * 7 + Math.sin(x * .11) * 2); for (let y = h1; y < 160; y++) f.px(x, y, y < h1 + 2 ? C.lgreen : bayer(x, y) < .4 ? C.green : C.lgreen); }
    for (let x = 0; x < 180; x++) { const h2 = 142 + Math.round(Math.sin(x * .05 + 3) * 5); for (let y = h2; y < 166; y++) f.px(x, y, bayer(x, y) < .5 ? C.dgreen : C.green); }
    // casas de pedra com telhado de ardósia azul e chaminés de tijolo
    for (let i = 0; i < 7; i++) { const x = 4 + i * 25 + Math.round(hash(i, 63) * 6), w = 16 + Math.round(hash(i, 64) * 5), h = 10 + Math.round(hash(i, 65) * 5), base = 160;
      f.rect(x, base - h, w, h, C.stoneL); f.rect(x, base - h, 1, h, C.stone); f.rect(x + w - 1, base - h, 1, h, C.stoneD);
      for (let j = 0; j < 7; j++) f.hline(x - 2 + j, x + w + 1 - j, base - h - 1 - j, j === 0 ? C.navy : j < 3 ? C.blue : j < 5 ? C.navy : C.blue);
      f.rect(x + 3, base - h + 3, 2, 3, C.dnavy); if (w > 18) f.rect(x + w - 6, base - h + 3, 2, 3, C.dnavy);
      if (i % 2 === 0) { f.rect(x + w - 5, base - h - 9, 3, 6, C.red); f.rect(x + w - 5, base - h - 9, 3, 1, C.dred); } }
    // ponte de três arcos (parapeito de trás + tabuleiro + arcos sobre o rio)
    f.rect(0, 160, 180, 160, C.blue);
    for (let y = 160; y < 320; y++) for (let x = 0; x < 180; x++) if (bayer(x, y + 1) < .25) f.px(x, y, C.navy);
    const deck = BRIDGE_Y;
    for (let x = 0; x < 180; x++) for (let y = deck - 7; y < 236; y++) {
      const ax = mod(x - 30, 60) - 30, inArch = y > deck + 14 && (ax * ax) / (24 * 24) + ((y - 236) ** 2) / (46 * 46) < 1;
      if (inArch) continue;
      const row = Math.floor((y - deck + 7) / 4), off = row % 2 ? 3 : 0, mortar = (y - deck + 7) % 4 === 3 || (x + off) % 7 === 6;
      let c = mortar ? C.stoneD : hash(Math.floor((x + off) / 7), row, 5) < .35 ? C.stone : C.stoneL;
      if (y < deck - 3) c = (y === deck - 7) ? C.white : mortar ? C.stone : C.stoneL;
      if (y >= deck - 3 && y < deck) c = C.stoneD;
      if (y === deck) c = C.ink;
      f.px(x, y, c);
    }
    for (let k = 0; k < 3; k++) { const cx = 30 + k * 60; for (let a = 0; a < 180; a++) { const r = a * Math.PI / 180; f.px(Math.round(cx + Math.cos(r) * 24), Math.round(236 - Math.sin(r) * 46), C.stoneD); } }
  });
  layer(fb, S, 0, 0);
  // fendas do céu fechando devagar sob a luz branca (BÍBLIA §2.2)
  for (const [x, y, l0, s] of [[34, 52, 14, 1], [118, 34, 18, 2], [76, 88, 10, 3]]) { const len = Math.max(0, Math.round(l0 * (1 - t / 14))); if (!len) continue;
    for (let j = -len; j <= len; j++) { const X = x + Math.round(Math.sin(j * .9 + s) * 1.5), w = Math.abs(j) < len * .5 ? 1 : 0; for (let i = -w; i <= w; i++) fb.px(X + i, y + j, i ? C.rose : (step(t, 6) + j) % 5 ? C.hot : C.rose); if (bayer(X + 2, y + j) < .5) fb.px(X + 2, y + j, C.pale); } }
  // brilho do rio e da fumaça das chaminés
  for (let i = 0; i < 26; i++) { const x = Math.round(mod(hash(i, 70) * 180 + t * (6 + hash(i, 71) * 6), 180)), y = 240 + Math.round(hash(i, 72) * 76); if (step(t, 4) % 3 !== i % 3) fb.hline(x, x + 3, y, C.sky); }
  for (const cx of [17, 67, 117, 167]) for (let i = 0; i < 6; i++) { const ph = (t * .35 + i / 6) % 1, X = Math.round(cx + ph * 9 + Math.sin(ph * 6 + cx) * 2), Y = Math.round(128 - ph * 30); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, C.white); }
}

// —— 2a. mapa de cima: Vau-do-Ferro embaixo, trilha pelo campo, muralha de copas em cima ——
export const OVER_H = 560;
const PATH = y => 90 + Math.sin(y * .018) * 26 + Math.sin(y * .047 + 1) * 8;
export const pathX = PATH;
export function overworld(fb, t, camY) {
  const S = once('over', 180, OVER_H, f => {
    for (let y = 0; y < OVER_H; y++) for (let x = 0; x < 180; x++) f.px(x, y, (n2(x * .15, y * .15, 3) > .62 && bayer(x, y) < .5) ? C.lgreen : bayer(x * 3 + y, y) < .08 ? C.moss : C.green);
    for (let i = 0; i < 160; i++) { const x = Math.floor(hash(i, 80) * 180), y = 180 + Math.floor(hash(i, 81) * 300); f.px(x, y, C.dgreen); f.px(x + 1, y, C.dgreen); f.px(x, y - 1, C.lgreen); }
    for (let i = 0; i < 30; i++) { const x = Math.floor(hash(i, 82) * 180), y = 200 + Math.floor(hash(i, 83) * 260); f.px(x, y, [C.white, C.rose, C.sand][i % 3]); }
    // trilha de terra
    for (let y = 100; y < 490; y++) { const cx = PATH(y), w = 3.2; for (let x = Math.floor(cx - w - 1); x <= cx + w + 1; x++) { const d = Math.abs(x - cx); f.px(x, y, d > w ? C.dbrown : d > w - 1 ? C.brown : hash(x, y, 4) < .2 ? C.sand : C.tan); } }
    // rio e a ponte da vila
    for (let x = 0; x < 180; x++) { const ry = 500 + Math.round(Math.sin(x * .05) * 4); for (let y = ry - 6; y < ry + 6; y++) f.px(x, y, Math.abs(y - ry) > 4 ? C.navy : bayer(x, y) < .2 ? C.sky : C.blue); }
    f.rect(PATH(500) - 5, 490, 11, 20, C.stoneL); f.rect(PATH(500) - 5, 490, 1, 20, C.stoneD); f.rect(PATH(500) + 5, 490, 1, 20, C.stoneD);
    for (let i = 0; i < 9; i++) { const x = 18 + (i % 5) * 32 + Math.round(hash(i, 84) * 8), y = 518 + Math.floor(i / 5) * 18 + Math.round(hash(i, 85) * 4); if (Math.abs(x - PATH(500)) < 12) continue;
      f.rect(x, y, 12, 9, C.blue); f.rect(x, y, 12, 4, C.sky); f.hline(x, x + 11, y + 4, C.navy); f.rect(x, y + 9, 12, 2, C.stoneD); }
    // muralha de copas: borda irregular e núcleo escuro
    for (let i = 0; i < 70; i++) { const x = Math.round(hash(i, 86) * 200 - 10), y = Math.round(hash(i, 87) * 120 - 10) + (i < 40 ? 50 : 0); canopyBlob(f, x, y, 11 + Math.round(hash(i, 88) * 7), i, y < 70); }
    for (let i = 0; i < 20; i++) { const x = Math.round(hash(i, 89) * 190 - 5), y = 120 + Math.round(hash(i, 90) * 16); canopyBlob(f, x, y, 8 + Math.round(hash(i, 91) * 5), i + 99); }
    for (const s of [-1, 1]) canopyBlob(f, PATH(126) + s * 20, 124, 15, s + 7);   // as duas árvores colossais do portal
    for (let y = 104; y < 140; y++) for (let x = Math.floor(PATH(y) - 3); x <= PATH(y) + 3; x++) f.px(x, y, C.ink);
  });
  layer(fb, S, 0, camY);
  // sombras de nuvens à deriva (dither)
  for (const [x0, y0, r] of [[40, 300, 26], [140, 420, 30], [80, 180, 22]]) { const cx = mod(x0 + t * 7, 240) - 30, cy = y0 - camY; for (let y = -r; y <= r; y++) for (let x = -r * 1.6; x <= r * 1.6; x++) if ((x / 1.6) ** 2 + y * y < r * r && bayer8(cx + x, cy + y) < .35) { const X = Math.round(cx + x), Y = Math.round(cy + y), c = fb.get(X, Y); if (c !== T) fb.px(X, Y, DARK[c]); } }
}
// Kael minúsculo no mapa (3×6), quadros de andar a 8 fps; mostra a bainha nas costas
export function tinyKael(fb, x, y, t) {   // Kael no mapa (5×9 com contorno), quadros de andar a 8 fps, bainha com a brasa
  const f = step(t, 8) % 2, S = new FB(7, 11); x = Math.round(x); y = Math.round(y);
  S.rect(2, 1, 3, 3, C.dbrown); S.px(1, 1, C.dbrown); S.px(5, 1, C.dbrown); S.px(3, 0, C.brown); S.hline(2, 4, 2, C.bronze);
  S.rect(2, 4, 3, 3, C.teal); S.px(2, 4, C.tealL); S.px(4, 3, C.goldL); S.px(5, 4, C.dbrown);
  S.px(2 + f, 7, C.slate); S.px(4 - f, 7, C.slate); S.px(2 + f, 8, C.dbrown); S.px(4 - f, 8, C.dbrown);
  fb.blit(outline(S), x - 4, y - 10);
}

// —— 2b. portal: dois troncos colossais em arco, verga de pedra com runas apagadas, trilha para o escuro ——
export function gate(fb, t) {
  const S = once('gate', 180, 320, f => {
    f.gradV(0, 0, 180, 320, [C.sky, C.pale, C.lgreen, C.green, C.dgreen]);
    for (let y = 0; y < 320; y++) for (let x = 0; x < 180; x++) { const d = Math.hypot((x - 90) / 1.2, y - 150); if (d < 52) f.px(x, y, d < 30 ? (bayer(x, y) < d / 30 ? C.night : C.ink) : bayer(x, y) < (d - 30) / 22 ? C.dgreen : C.night); }
    for (let y = 150; y < 320; y++) { const w = (y - 150) * .55 + 1; for (let x = Math.floor(90 - w); x <= 90 + w; x++) f.px(x, y, Math.abs(x - 90) > w - 1 ? C.dbrown : hash(x, y, 9) < .15 ? C.sand : y < 175 ? C.brown : C.tan); }
    for (let y = 150; y < 320; y++) for (let x = 0; x < 180; x++) if (Math.abs(x - 90) > (y - 150) * .55 + 1 && f.get(x, y) !== C.night) f.px(x, y, bayer(x, y) < (y - 150) / 300 ? C.green : C.dgreen);
    for (const s of [-1, 1]) {   // troncos que se curvam para dentro e se encontram no alto
      for (let y = 0; y < 320; y++) { const bend = y < 120 ? (120 - y) ** 2 / 300 : 0, cx = 90 + s * (62 - bend * .9), w = 20 + (y > 270 ? (y - 270) * .5 : 0);
        for (let x = -Math.ceil(w); x <= Math.ceil(w); x++) { const u = x / w * s, X = Math.round(cx + x); if (X < 0 || X >= 180) continue;
          const bark = (Math.floor((x + 40) / 4) + Math.floor((y + x * .3) / 9)) % 5 === 0; let c = u < -.5 ? C.brown : u > .5 ? C.umber : C.dbrown; if (bark) c = C.umber; if (u < -.7 && hash(Math.floor(y / 4), s + 3) < .5) c = C.green;
          f.px(X, y, Math.abs(x) >= Math.ceil(w) - .5 ? C.ink : c); } }
    }
    for (let y = 0; y < 60; y++) for (let x = 0; x < 180; x++) if (n2(x * .2, y * .2, 5) > .45 + y / 120) f.px(x, y, bayer(x, y) < .4 ? C.green : C.dgreen);
    // verga de pedra com runas apagadas
    for (let y = 100; y < 114; y++) for (let x = 44; x < 136; x++) { const row = Math.floor((y - 100) / 7), off = row ? 4 : 0, j = (x - 44 + off) % 9 === 8 || (y - 100) % 7 === 6; f.px(x, y, j ? C.stoneD : y === 100 ? C.stoneL : hash(Math.floor((x + off) / 9), row, 6) < .4 ? C.stone : C.slate); }
    for (let x = 44; x < 136; x++) { f.px(x, 99, C.ink); f.px(x, 114, C.ink); }
    for (let i = 0; i < 8; i++) { const x = 50 + i * 11, y = 103; f.vline(x, y, y + 6, C.stoneD); f.px(x + 1, y + 1 + (i % 3), C.stoneD); f.px(x - 1, y + 4 - (i % 2), C.stoneD); }
  });
  layer(fb, S, 0, 0);
  for (let i = 0; i < 9; i++) { const X = 70 + Math.round(hash(i, 92) * 40), Y = 150 + Math.round(hash(i, 93) * 20); if ((step(t, 3) + i) % 4) fb.px(X, Y, C.sky); }   // cogumelos distantes
}

// —— 3. floresta em parallax: céu de copas fixo, troncos na névoa (.25), troncos com musgo (.55), chão (1), samambaias (1.4) ——
export const FLOOR3 = 176;
export const MUSH3 = Array.from({ length: 16 }, (_, i) => ({ x: 40 + i * 19 + Math.round(hash(i, 120) * 10), s: .9 + hash(i, 121) * .9, dy: Math.round(hash(i, 122) * 3) }));
export const RUNE3 = 236;
export function forestScroll(fb, t, camX, lightAt) {
  const sky = once('f3sky', 180, 200, f => { f.gradV(0, 0, 180, 200, [C.ink, C.dgreen, C.teal, C.tealL, C.teal]); for (let y = 0; y < 70; y++) for (let x = 0; x < 180; x++) if (n2(x * .25, y * .25, 8) > .35 + y / 100) f.px(x, y, bayer(x, y) < .5 ? C.dgreen : C.ink); stars(f, 180, 50, 14, 9, [C.lgreen, C.tealL]); });
  layer(fb, sky, 0, 0);
  const far = once('f3far', 240, 200, f => { for (let i = 0; i < 9; i++) trunk(f, Math.round(i * 27 + hash(i, 123) * 10), 30, 190, 3 + hash(i, 124) * 2, [C.teal, C.tealL, C.pale], i + 50, false);
    for (let y = 130; y < 200; y++) for (let x = 0; x < 240; x++) if (bayer(x, y) < (y - 130) / 70 * .7) f.px(x, y, C.tealL); });
  layer(fb, far, camX * .25, 0, true);
  const mid = once('f3mid', 300, 200, f => { for (let i = 0; i < 6; i++) { const x = Math.round(i * 50 + hash(i, 125) * 18); trunk(f, x, 0, 186, 7 + hash(i, 126) * 4, [C.umber, C.dbrown, C.brown], i + 60);
      for (let j = 0; j < 3; j++) { const vy = 20 + j * 30 + Math.round(hash(i, j, 127) * 10); for (let k = 0; k < 26; k++) f.px(x + 8 + Math.round(Math.sin(k * .3 + j) * 2), vy + k, k % 3 ? C.green : C.dgreen); } } });
  layer(fb, mid, camX * .55, 0, true);
  // chão (1×): musgo, trilha, raízes
  for (let y = FLOOR3 - 4; y < 320; y++) for (let x = 0; x < 180; x++) { const wx = x + Math.round(camX), edge = FLOOR3 - 3 + Math.round(Math.sin(wx * .13) * 1.5);
    if (y < edge) continue; fb.px(x, y, y < edge + 2 ? C.lgreen : y < FLOOR3 + 6 ? (bayer(x, y) < .3 ? C.green : C.dgreen) : y < FLOOR3 + 10 ? (hash(wx, y, 3) < .2 ? C.tan : C.brown) : bayer(x, y) < (y - 186) / 140 ? C.night : C.dbrown); }
  // pedra rúnica
  const rx = RUNE3 - Math.round(camX); if (rx > -20 && rx < 200) { for (let y = FLOOR3 - 22; y < FLOOR3 + 2; y++) for (let x = -8; x <= 8; x++) { const u = x / 8, v = (y - FLOOR3 + 22) / 24; if (u * u + Math.max(0, .4 - v) ** 2 * 6 > 1) continue; fb.px(rx + x, y, Math.abs(x) > 7 ? C.ink : u < -.4 ? C.stoneL : u > .5 ? C.stoneD : C.stone); }
    const lit = lightAt(RUNE3), pulse = lit > 0 ? Math.max(0, Math.sin(Math.min(1, lit / .9) * Math.PI)) : 0;
    const rc = pulse > .3 ? C.pale : pulse > .05 ? C.sky : C.stoneD; for (const [a, b] of [[-3, -14], [0, -18], [3, -14]]) fb.line(rx + a, FLOOR3 + b, rx, FLOOR3 - 8, rc); fb.line(rx - 3, FLOOR3 - 5, rx + 3, FLOOR3 - 5, rc);
    if (pulse > .05) fb.glow(rx, FLOOR3 - 10, 4, 10 + pulse * 6, LIGHT); }
  // cogumelos: acendem quando Kael passa (anel Bayer por índice)
  for (const m of MUSH3) { const x = m.x - Math.round(camX); if (x < -10 || x > 190) continue; const lit = lightAt(m.x), k = clamp(lit / .35, 0, 1);
    if (k > 0) fb.glow(x, FLOOR3 - 4 - m.dy, 2 + k * 2, 6 + k * 7 * m.s, LIGHT);
    mushroom(fb, x, FLOOR3 - m.dy, m.s, k > .5 ? [C.blue, C.sky, C.pale] : [C.dnavy, C.navy, C.blue], k > .5); }
}
export function forestFront(fb, t, camX) {   // samambaias do primeiro plano (1,4×)
  for (let i = 0; i < 5; i++) { const wx = i * 110 + 60, x = Math.round(wx - camX * 1.4); if (x < -40 || x > 220) continue;
    for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .38, L = 30 + (k % 2) * 8; for (let r = 0; r < L; r++) { const X = Math.round(x + Math.cos(a) * r + Math.sin(r * .2) * 1), Y = Math.round(200 + Math.sin(a) * r * .9 + r * r * .012); fb.px(X, Y, C.ink); if (r % 3 === 0) { fb.px(X - 1, Y + 1, C.dgreen); fb.px(X + 1, Y + 1, C.dgreen); } } } }
}

// —— 4. clareira: anel de árvores, abertura de céu, menir com runas, chão de capim, fachos de sol em xadrez ——
export const MENHIR = { x: 140, top: 104, base: 178 };
export function clearing(fb, t, runeK, shafts = 1) {
  const S = once('clear', 180, 320, f => {
    f.gradV(0, 0, 180, 140, [C.pale, C.sky, C.tealL, C.teal, C.dgreen]);
    for (let y = 0; y < 150; y++) for (let x = 0; x < 180; x++) { const open = Math.hypot((x - 70) / 1.4, y - 10); if (open > 70 && n2(x * .15, y * .15, 11) > .3) f.px(x, y, bayer(x, y) < (open - 70) / 40 ? C.dgreen : C.green); }
    for (let i = 0; i < 7; i++) trunk(f, Math.round([6, 26, 48, 118, 164, 176, 90][i]), 0, 178, [6, 4, 3, 3, 6, 4, 2][i], i === 6 ? [C.teal, C.tealL, C.pale] : [C.umber, C.dbrown, C.brown], i + 70, i !== 6);
    for (let y = 172; y < 320; y++) for (let x = 0; x < 180; x++) f.px(x, y, y < 175 ? C.lgreen : y < 186 ? (bayer(x, y) < .35 ? C.lgreen : C.green) : bayer(x, y) < (y - 186) / 120 ? C.dgreen : C.green);
    for (let i = 0; i < 50; i++) { const x = Math.floor(hash(i, 130) * 180), y = 174 + Math.floor(hash(i, 131) * 10); f.vline(x, y - 2, y, C.moss); }
    for (let i = 0; i < 9; i++) { const x = Math.floor(hash(i, 132) * 180), y = 176 + Math.floor(hash(i, 133) * 8); f.px(x, y, [C.white, C.sky, C.rose][i % 3]); }
    const { x: mx, top, base } = MENHIR; for (let y = top; y < base; y++) { const v = (y - top) / (base - top), w = 11 + v * 3 - Math.max(0, .12 - v) * 30; for (let x = -Math.ceil(w); x <= Math.ceil(w); x++) { const u = x / w; if (Math.abs(u) > 1) continue;
      let c = u < -.5 ? C.stoneL : u > .45 ? C.stoneD : C.stone; if (hash(Math.floor((x + 20) / 3), Math.floor(y / 4), 7) < .12) c = C.slate; if (u > .2 && hash(Math.floor(y / 3), 8) < .3 && v > .7) c = C.green; f.px(mx + x, y, Math.abs(u) > .92 ? C.ink : c); } }
  });
  layer(fb, S, 0, 0);
  // runas do menir: acendem conforme Iros traça (runeK 0..1), azul das estrelas
  const RUNES = [[-5, 116, -5, 128], [-5, 122, 1, 116], [3, 118, 3, 132], [-6, 138, 4, 138], [-1, 134, -1, 150], [-6, 146, 5, 152], [2, 156, 2, 168], [-4, 160, 5, 160]];
  RUNES.forEach(([x0, y0, x1, y1], i) => { const on = runeK * RUNES.length - i; const c = on > 1 ? C.pale : on > 0 ? C.sky : C.slate; fb.line(MENHIR.x + x0, y0, MENHIR.x + x1, y1, c); if (on > 0) fb.glow(MENHIR.x + (x0 + x1) / 2, (y0 + y1) / 2, 1, 4 + Math.min(1, on) * 3, LIGHT); });
  // fachos de sol: faixas diagonais em xadrez 50 % com borda 25 % (luz por índice)
  if (shafts > 0) for (const [x0, w] of [[18, 14], [52, 9], [84, 12]]) for (let y = 20; y < 178; y++) { const cx = x0 + (y - 20) * .42 + Math.sin(t * .4) * 1.5; for (let x = Math.floor(cx - w / 2); x <= cx + w / 2; x++) { if (x < 0 || x >= 180) continue; const e = Math.abs(x - cx) / (w / 2);
      const on = e < .7 ? ((x + y) & 1) === 0 : ((x & 1) === 0 && (y & 1) === 0); if (on && shafts >= 1) { const c = fb.get(x, y); if (c !== T) fb.px(x, y, LIGHT[c]); } } }
  // poeira dourada? não — partículas claras (o ouro é só da Chama)
  for (let i = 0; i < 10; i++) { const ph = (t * .12 + hash(i, 134)) % 1, X = Math.round(30 + hash(i, 135) * 90 + Math.sin(ph * 6 + i) * 4), Y = Math.round(40 + ph * 130); if ((step(t, 4) + i) % 3) fb.px(X, Y, C.white); }
}

// —— 5. árvore gigante (mundo de 900 px de altura): tronco central, galho alto de Nara, chão embaixo ——
export const TREE_H = 900, TREE_BRANCH = 132, TREE_FLOOR = 758;
export function bigTree(fb, t, camY) {
  const S = once('tree', 180, TREE_H, f => {
    for (let y = 0; y < TREE_H; y++) { const v = y / TREE_H; for (let x = 0; x < 180; x++) f.px(x, y, bayer(x, y) < v ? (v > .8 ? C.green : C.dgreen) : (v < .3 ? (bayer(x * 2, y) < .5 ? C.teal : C.dgreen) : C.dgreen)); }
    for (let i = 0; i < 14; i++) trunk(f, Math.round(hash(i, 140) * 180), 0, TREE_H, 3 + hash(i, 141) * 3, [C.ink, C.dgreen, C.teal], i + 80, false);
    for (let y = 0; y < TREE_H; y++) { const w = 26 + (y > TREE_FLOOR - 40 ? (y - TREE_FLOOR + 40) * .9 : 0) + Math.sin(y * .02) * 2; const cx = 90 + Math.sin(y * .006) * 6;
      for (let x = -Math.ceil(w); x <= Math.ceil(w); x++) { const u = x / w, X = Math.round(cx + x); if (X < 0 || X > 179 || Math.abs(u) > 1) continue;
        const ridge = (Math.floor((x + 60) / 5) + Math.floor(y / (9 + hash(Math.floor((x + 60) / 5), 9) * 10))) % 3 === 0;
        let c = u < -.55 ? C.brown : u > .5 ? C.umber : C.dbrown; if (ridge) c = u < -.55 ? C.dbrown : C.umber; if (u < -.6 && vnoise(y * .08, 3) > .5) c = hash(x, y, 2) < .5 ? C.green : C.lgreen;
        f.px(X, y, Math.abs(u) > .95 ? C.ink : c); } }
    // galho de Nara (à direita) e galhos menores
    for (const [by, dir, len, th] of [[TREE_BRANCH, 1, 90, 6], [330, -1, 60, 4], [520, 1, 50, 4], [700, -1, 45, 3]]) for (let i = 0; i < len; i++) { const X = Math.round(90 + dir * (24 + i)), Yc = by - Math.round(i * .12 * (i / len)), w = th * (1 - i / len * .5);
      for (let j = -Math.ceil(w); j <= Math.ceil(w); j++) { const c = j <= -w + 1 ? C.brown : j > w - 1.5 ? C.ink : C.dbrown; if (X >= 0 && X < 180) f.px(X, Yc + j, c); }
      if (i % 9 === 0) for (let k = 0; k < 14; k++) { const a = hash(i, k, by) * 6.3, r = 4 + hash(k, i, by) * 7; f.px(X + Math.round(Math.cos(a) * r), Yc - 4 + Math.round(Math.sin(a) * r * .6), hash(k, i) < .5 ? C.lgreen : C.green); } }
    for (let y = TREE_FLOOR; y < TREE_H; y++) for (let x = 0; x < 180; x++) if (Math.abs(x - 90) > 26 + (y - TREE_FLOOR + 40) * .9 || true) { const c = f.get(x, y); if (c === C.dgreen || c === C.green || c === C.teal || c === C.ink) f.px(x, y, y < TREE_FLOOR + 3 ? C.lgreen : bayer(x, y) < .4 ? C.green : C.dgreen); }
  });
  layer(fb, S, 0, camY);
}

// —— 6. rente ao chão: musgo, cogumelos grandes no primeiro plano, tronco com marcas de garra ——
export const MUSH6 = [[16, 176, 3.2], [44, 166, 2.2], [66, 160, 1.4], [96, 157, 1.2], [118, 160, 1.6], [150, 168, 2.6], [172, 180, 3.4], [84, 182, 3.0]];
export function groundLevel(fb, t, onK) {
  const S = once('ground', 180, 320, f => {
    f.gradV(0, 0, 180, 160, [C.ink, C.night, C.dgreen, C.teal]);
    for (let i = 0; i < 10; i++) trunk(f, Math.round(hash(i, 150) * 180), 0, 156, 2 + hash(i, 151) * 3, [C.ink, C.dgreen, C.teal], i + 90, false);
    trunk(f, 132, 0, 162, 16, [C.umber, C.dbrown, C.brown], 99);
    for (const [y0, dx] of [[70, 0], [76, 5], [82, 10]]) for (let k = 0; k < 26; k++) { const X = 124 + dx + Math.round(k * .5), Y = y0 + k; f.px(X, Y, C.sand); f.px(X + 1, Y, C.tan); f.px(X - 1, Y, C.ink); }   // garras
    for (let y = 150; y < 320; y++) for (let x = 0; x < 180; x++) { const edge = 152 + Math.round(Math.sin(x * .2) * 1.5 + Math.sin(x * .07) * 2); if (y < edge) continue;
      f.px(x, y, y < edge + 2 ? C.lgreen : y < 172 ? (bayer(x, y) < .45 ? C.green : C.lgreen) : y < 190 ? (bayer(x, y) < .4 ? C.dgreen : C.green) : bayer(x, y) < (y - 190) / 120 ? C.night : C.dgreen); }
    for (let i = 0; i < 70; i++) { const x = Math.floor(hash(i, 152) * 180), y = 154 + Math.floor(hash(i, 153) * 30); f.vline(x, y - 1 - (i % 3), y, i % 4 ? C.moss : C.lgreen); }
  });
  layer(fb, S, 0, 0);
  MUSH6.forEach(([x, y, s], i) => { const k = onK(i); if (k > 0) fb.glow(x, y - 3 * s, 2 + 3 * k, (6 + 8 * s) * k, LIGHT); mushroom(fb, x, y, s, k > .5 ? [C.blue, C.sky, C.pale] : k > 0 ? [C.navy, C.blue, C.sky] : [C.ink, C.dnavy, C.navy], k > .5); });
}

// —— 8. fundo de batalha (vista lateral): troncos, chão de musgo, cogumelos apagados ——
export const FLOOR8 = 141;
export function battleBG(fb, t) {
  const S = once('battle', 180, 320, f => {
    f.gradV(0, 0, 180, 150, [C.ink, C.night, C.dgreen, C.teal, C.dgreen]);
    for (let i = 0; i < 8; i++) trunk(f, Math.round(i * 24 + hash(i, 160) * 10), 0, 140, 3 + hash(i, 161) * 3, [C.ink, C.dgreen, C.teal], i + 100, false);
    for (let i = 0; i < 4; i++) trunk(f, Math.round(i * 52 + 14), 0, 144, 7, [C.umber, C.dbrown, C.brown], i + 110);
    for (let y = 136; y < 320; y++) for (let x = 0; x < 180; x++) f.px(x, y, y < 138 ? C.lgreen : y < 150 ? (bayer(x, y) < .4 ? C.lgreen : C.green) : bayer(x, y) < (y - 150) / 110 ? C.night : C.dgreen);
    for (const [x, s] of [[6, 1.4], [92, 1], [172, 1.2]]) mushroom(f, x, 139, s, [C.ink, C.dnavy, C.navy]);
  });
  layer(fb, S, 0, 0);
}

// —— 9–10. chão de musgo visto de cima e o disco rúnico das Seis Chamas ——
export const DISK = { r: 62, rg: 46 };   // raio do disco e raio do anel de chamas
export function forestFloorTop(fb, t, ox, oy) {
  const S = once('floorTop', 220, 520, f => {
    for (let y = 0; y < 520; y++) for (let x = 0; x < 220; x++) { const n = n2(x * .08, y * .08, 21) + n2(x * .3, y * .3, 22) * .5; f.px(x, y, n > 1.12 ? (bayer(x, y) < .5 ? C.lgreen : C.green) : n > .78 ? C.green : n > .5 ? (bayer(x, y) < .5 ? C.dgreen : C.green) : C.dgreen); }
    for (let i = 0; i < 16; i++) { let x = hash(i, 170) * 220, y = hash(i, 171) * 520, a = hash(i, 172) * 6.3; for (let k = 0; k < 60; k++) { a += (hash(i, k, 173) - .5) * .5; x += Math.cos(a); y += Math.sin(a); f.px(Math.round(x), Math.round(y), C.dbrown); f.px(Math.round(x) + 1, Math.round(y), C.brown); f.px(Math.round(x), Math.round(y) + 1, C.umber); } }
    for (let i = 0; i < 40; i++) { const x = Math.round(hash(i, 174) * 220), y = Math.round(hash(i, 175) * 520); mushroom(f, x, y, .8, [C.dnavy, C.navy, C.blue]); }
    for (let i = 0; i < 26; i++) { const x = Math.round(hash(i, 176) * 220), y = Math.round(hash(i, 177) * 520); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + i; for (let r = 0; r < 7; r++) f.px(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r), r % 2 ? C.dgreen : C.ink); } }
  });
  layer(fb, S, ox, oy);
}
// o disco: pedra antiga com anéis, seis canais radiais e seis glifos de chama; flow(s) = 0..1 do ouro correndo; revealK = musgo que sai
const GLYPH = ['..#..', '.#.#.', '.#..#', '#...#', '#.#.#', '.###.'];
export const glyphPos = (cx, cy, i, rg = DISK.rg) => { const a = Math.PI / 2 + i * Math.PI / 3; return [Math.round(cx + Math.cos(a) * rg), Math.round(cy + Math.sin(a) * rg)]; };
export function runeDisk(fb, t, cx, cy, o = {}) {
  const R = o.r || DISK.r, rg = o.rg || DISK.rg, rev = o.reveal ?? 1, gold = o.flow ?? 0;
  for (let y = -R - 1; y <= R + 1; y++) for (let x = -R - 1; x <= R + 1; x++) { const d = Math.hypot(x, y); if (d > R + .5) continue;
    const X = Math.round(cx + x), Y = Math.round(cy + y); if (rev < 1 && hash(X, Y, 31) > rev * 1.2 - (1 - d / R) * .2) continue;
    let c = (x + y) / R < -.6 ? C.stoneL : (x + y) / R > .7 ? C.stoneD : bayer(X, Y) < .25 ? C.slate : C.stone;
    if (Math.abs(d - R) < 1) c = C.ink; else if (Math.abs(d - R + 3) < .6 || Math.abs(d - rg - 10) < .6 || Math.abs(d - 14) < .6) c = C.stoneD;
    if (hash(Math.floor(X / 3), Math.floor(Y / 3), 33) < .07) c = C.green;
    fb.px(X, Y, c); }
  if (rev < .6) return;
  // canais: do centro para cada glifo, e o ouro correndo (cor protegida)
  const lit = new Set();
  for (let i = 0; i < 6; i++) { const [gx, gy] = glyphPos(cx, cy, i, rg); for (let s = 0; s <= 1; s += .02) { const X = Math.round(cx + (gx - cx) * s), Y = Math.round(cy + (gy - cy) * s); if (Math.hypot(X - cx, Y - cy) < 8) continue;
      const on = gold > 0 && (o.flowOf ? o.flowOf(i, s) : gold) >= s; fb.px(X, Y, on ? (s > .9 ? C.goldL : C.gold) : C.ink); if (on) lit.add(i); } }
  // centro: encaixe em forma de espada
  for (let j = -9; j <= 9; j++) fb.px(cx, cy + j, gold > 0 ? C.goldL : C.ink); for (let i = -4; i <= 4; i++) fb.px(cx + i, cy - 4, gold > 0 ? C.gold : C.ink);
  if (gold > 0) fb.glow(cx, cy, 3, 10 + gold * 6, LIGHT);
  // glifos (contorno de chama gravado); state(i): 0 apagado/gravado, 1 aceso em ouro, -1 morto (cinza)
  for (let i = 0; i < 6; i++) { const [gx, gy] = glyphPos(cx, cy, i, rg), st = o.glyph ? o.glyph(i) : 0; GLYPH.forEach((r, j) => { for (let k = 0; k < 5; k++) if (r[k] === '#') fb.px(gx - 2 + k, gy - 3 + j, st > 0 ? C.goldD : st < 0 ? C.slate : C.stoneD); }); }
  return lit;
}
// chama de glifo acesa (15 fps), ouro protegido; k = 0..1; dead = 0..1 virando cinza-pedra
export function glyphFlame(fb, t, x, y, k, dead = 0, seed = 0) {
  if (k <= 0) return; const fr = step(t + seed * .13, 15);
  const map = c => dead >= 1 ? [C.stoneD, C.stone, C.stoneL, C.silver][c] : dead > 0 && bayer(x, y + c) < dead ? [C.stoneD, C.stone, C.stoneL, C.silver][c] : [C.goldD, C.gold, C.goldL, C.goldW][c];
  const H = Math.round((dead >= 1 ? 6 : 10) * k);
  if (dead < 1) fb.glow(x, y - 3, 2, 6 + 4 * k, LIGHT);
  for (let j = 0; j < H; j++) { const v = j / Math.max(1, H), w = (1 - v) * 3.2 * (.85 + .15 * Math.sin(fr * 1.7 + j)), sw = Math.sin(fr * .9 + v * 4) * v * 1.4;
    for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) { if (Math.abs(i - sw) > w) continue; const hot = 1 - Math.abs(i - sw) / Math.max(.6, w) * .7 - v * .5; fb.px(x + i, y + 2 - j, map(hot > .65 ? 3 : hot > .4 ? 2 : hot > .2 ? 1 : 0)); } }
}
