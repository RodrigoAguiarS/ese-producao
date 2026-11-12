// world.js — cenários do Capítulo 1 (autorais): santuário, rua ao entardecer (parallax), rua à noite com a lua, mapa de cima da vila,
// praça de batalha, colina, fachada e interior das ruínas, vinhetas dos três heróis.
import { FB, C, T, bayer, bayer8, hash, vnoise, clamp, lerp, mod, step, LIGHT, DARK, WARM } from './serie/px.js';
import { drawSide, POSE, rasgado } from './serie/chars.js';

const cache = {};
function once(key, w, h, fn) { if (!cache[key]) { const f = new FB(w, h); fn(f); cache[key] = f; } return cache[key]; }
// cópia de uma camada com deslocamento inteiro (parallax: cada camada arredonda o próprio deslocamento)
export function layer(fb, src, ox, oy, wrapX = false) {
  ox = Math.round(ox); oy = Math.round(oy);
  for (let y = 0; y < fb.h; y++) { const sy = y + oy; if (sy < 0 || sy >= src.h) continue;
    for (let x = 0; x < fb.w; x++) { let sx = x + ox; if (wrapX) sx = mod(sx, src.w); else if (sx < 0 || sx >= src.w) continue;
      const c = src.d[sy * src.w + sx]; if (c !== T) fb.d[y * fb.w + x] = c; } }
}
function stars(f, w, h, n, seed, cols = [C.pale, C.sky]) { for (let i = 0; i < n; i++) { const x = Math.floor(hash(i, seed) * w), y = Math.floor(hash(i, seed + 1) * h); f.px(x, y, cols[i % cols.length]); } }
function brickWall(f, x0, y0, w, h, a, b, line) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y, row = Math.floor(y / 4), off = row % 2 ? 3 : 0;
  f.px(X, Y, y % 4 === 3 || (x + off) % 7 === 6 ? line : (hash(Math.floor((x + off) / 7), row, 3) < .4 ? b : a)); } }
function stoneBlocks(f, x0, y0, w, h, cols, bw = 9, bh = 6, seed = 1) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const row = Math.floor(y / bh), off = row % 2 ? Math.floor(bw / 2) : 0, col = Math.floor((x + off) / bw);
  const edge = y % bh === bh - 1 || (x + off) % bw === bw - 1, top = y % bh === 0; f.px(x0 + x, y0 + y, edge ? cols[0] : top ? cols[3] : hash(col, row, seed) < .3 ? cols[1] : cols[2]); } }

// —— 1. Santuário de Aurin (interior) ——
export function sanctuary(fb) {
  const S = once('sanct', 180, 320, f => {
    f.gradV(0, 0, 180, 320, [C.night, C.dnavy, C.navy, C.dnavy, C.night]);
    // janela redonda ao fundo com céu e a lua cheia
    for (let y = 0; y < 320; y++) for (let x = 0; x < 180; x++) { const d = Math.hypot(x - 90, y - 70); if (d < 40) f.px(x, y, d > 37 ? C.stoneD : d > 34 ? C.stone : (bayer(x, y) < (70 - y + 40) / 120 ? C.navy : C.dnavy)); }
    stars(f, 180, 120, 26, 4); f.disc(112, 52, 9, C.pale); f.disc(110, 50, 7, C.white); f.px(114, 55, C.sky); f.px(108, 53, C.pale);
    for (let a = 0; a < 8; a++) { const ang = a / 8 * Math.PI * 2; f.line(90 + Math.cos(ang) * 6, 70 + Math.sin(ang) * 6, 90 + Math.cos(ang) * 34, 70 + Math.sin(ang) * 34, C.stoneD); }
    // paredes e colunas
    for (const cx of [14, 166]) { stoneBlocks(f, cx - 12, 0, 24, 320, [C.ink, C.stoneD, C.slate, C.stone], 8, 6, cx); f.rect(cx + (cx < 90 ? 11 : -12), 0, 1, 320, C.ink); }
    for (const cx of [40, 140]) { for (let y = 30; y < 236; y++) for (let x = -7; x <= 7; x++) { const u = x / 7; f.px(cx + x, y, Math.abs(x) === 7 ? C.ink : u < -.4 ? C.stoneL : u > .45 ? C.stoneD : C.stone); }
      for (let x = -9; x <= 9; x++) { f.px(cx + x, 30, C.ink); f.px(cx + x, 31, C.stoneL); f.px(cx + x, 32, C.stone); f.px(cx + x, 236, C.ink); f.px(cx + x, 235, C.stone); f.px(cx + x, 234, C.stoneL); } }
    // piso em perspectiva
    for (let y = 182; y < 320; y++) for (let x = 0; x < 180; x++) { const z = (y - 170) / 150, col = Math.floor((x - 90) / (10 + z * 30) + 100);
      f.px(x, y, (y - 182) % Math.round(4 + z * 10) === 0 ? C.ink : (col + Math.floor(y / 9)) % 2 ? C.slate : C.stoneD); }
    // degraus e braseiro de pedra branca
    for (let k = 0; k < 3; k++) { f.rect(52 - k * 6, 172 + k * 5, 76 + k * 12, 5, k % 2 ? C.stone : C.stoneL); f.rect(52 - k * 6, 176 + k * 5, 76 + k * 12, 1, C.ink); }
    for (let y = 120; y < 172; y++) { const w = y < 128 ? 22 - (y - 120) * .8 : y > 160 ? 12 + (y - 160) * .7 : 9; for (let x = -Math.round(w); x <= Math.round(w); x++) { const u = x / w;
      f.px(90 + x, y, Math.abs(x) === Math.round(w) ? C.ink : u < -.35 ? C.white : u > .5 ? C.stone : C.stoneL); } }
    for (let x = -22; x <= 22; x++) { f.px(90 + x, 119, C.ink); f.px(90 + x, 120, C.stoneD); }
    // runas em torno do braseiro
    for (let i = 0; i < 5; i++) { f.px(84 + i * 3, 140, C.steel); f.px(84 + i * 3, 142, C.steel); f.px(85 + i * 3, 141, C.steel); }
  });
  layer(fb, S, 0, 0);
}
// Chama protegida (ouro) — base em (90,104); intensidade 0..1; quadros a 15 fps
export const FLAME = { x: 90, y: 116 };
export function flame(fb, t, k = 1, cx = FLAME.x, cy = FLAME.y) {
  if (k <= 0) return; const fr = step(t, 15);
  for (let y = -26; y <= 0; y++) for (let x = -10; x <= 10; x++) {
    const v = -y / 26, w = (1 - v) * 8 * k * (.85 + .15 * Math.sin(fr * 1.7 + y * .5)), sway = Math.sin(fr * .9 + v * 4) * v * 2.4;
    const d = Math.abs(x - sway) / Math.max(.6, w); if (d > 1 || v > k * (.9 + .1 * hash(fr, 3))) continue;
    const hot = 1 - d * .8 - v * .6; fb.px(cx + x, cy + y, hot > .62 ? C.goldW : hot > .4 ? C.goldL : hot > .18 ? C.gold : C.goldD);
  }
  for (let i = 0; i < 4; i++) { const ph = ((t * 1.4 + i * .27) % 1); if (ph < k) fb.px(cx + Math.round(Math.sin(i * 7 + t * 3) * 5), cy - 26 - Math.round(ph * 22), ph < .5 ? C.goldL : C.gold); }
}

// —— 2. Vau-do-Ferro ao entardecer (parallax: céu fixo, colinas .25, casas .6, rua 1, frente 1.4) ——
export function duskStreet(fb, t, camX) {
  const sky = once('duskSky', 180, 220, f => { f.gradV(0, 0, 180, 220, [C.dnavy, C.plum, C.violet, C.rose, C.orange, C.sand]);
    f.disc(132, 138, 13, C.sand); f.disc(132, 138, 10, C.white);   // sol baixo (índices comuns; o ouro é só da Chama)
    for (let i = 0; i < 5; i++) { const y = 60 + i * 22, x0 = hash(i, 9) * 120; for (let x = 0; x < 50 + i * 6; x++) if (bayer(x0 + x, y) < .6) f.px(x0 + x, y + (x % 9 < 4 ? 0 : 1), i < 2 ? C.violet : C.rose); } });
  for (let y = 0; y < 220; y++) for (let x = 0; x < 180; x++) { fb.d[y * 180 + x] = sky.d[y * 180 + x]; }
  fb.rect(0, 176, 180, 144, C.dbrown);
  const hills = once('duskHills', 360, 320, f => { for (let x = 0; x < 360; x++) { const h1 = 172 - Math.round(vnoise(x / 40, 2) * 26 + Math.sin(x / 57) * 8); for (let y = h1; y < 230; y++) f.px(x, y, y < h1 + 2 ? C.green : bayer(x, y) < .3 ? C.green : C.dgreen); }
    // a colina com as ruínas (prenúncio)
    for (let x = 230; x < 300; x++) { const top = 140 + Math.round(((x - 265) / 35) ** 2 * 30); for (let y = top; y < 200; y++) f.px(x, y, y === top ? C.lgreen : C.dgreen); }
    for (const [x, h] of [[252, 10], [258, 14], [266, 8], [273, 13], [279, 6]]) f.rect(x, 140 - h + 2, 3, h, C.plum); f.rect(250, 140, 32, 2, C.plum); });
  layer(fb, hills, camX * .25, 30, true);
  const houses = once('duskHouses', 520, 320, f => { let x = 0, i = 0;
    while (x < 520) { const w = 34 + Math.floor(hash(i, 1) * 18), h = 30 + Math.floor(hash(i, 2) * 16), base = 206, top = base - h;
      brickWall(f, x, top, w, h, C.tan, C.sand, C.brown);
      for (let k = 0; k < Math.ceil(w / 2) + 3; k++) f.hline(x - 3 + k, x + w + 2 - k, top - 1 - k, k % 3 === 0 ? C.navy : C.blue);
      const cx = x + Math.floor(w * .7); f.rect(cx, top - 18, 5, 14, C.brown); f.rect(cx, top - 18, 5, 1, C.dbrown);
      for (let k = 0; k < 2; k++) { const wx = x + 6 + k * (w - 18); f.rect(wx, top + 8, 6, 7, C.ink); f.rect(wx + 1, top + 9, 4, 5, C.mustard); f.rect(wx + 3, top + 9, 1, 5, C.brown); }
      f.rect(x + Math.floor(w / 2) - 3, base - 12, 7, 12, C.dbrown); f.rect(x + Math.floor(w / 2) - 3, base - 12, 7, 1, C.ink);
      x += w + 8 + Math.floor(hash(i, 3) * 10); i++; } });
  layer(fb, houses, camX * .6, 30, true);
  // fumaça das chaminés (deriva para a esquerda)
  for (let i = 0; i < 6; i++) { const hx = mod(Math.round(30 + i * 87 - camX * .6), 520); if (hx > 200) continue; const sy0 = 120; for (let k = 0; k < 7; k++) { const ph = (t * .5 + k / 7) % 1; const X = Math.round(hx - ph * 14 + Math.sin(ph * 5 + i) * 2), Y = Math.round(sy0 - ph * 40);
    if (bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .4 ? C.silver : C.violet); } }
  // rua (1×): pedras e a forja
  const street = once('duskStreet', 480, 320, f => {
    for (let y = 206; y < 320; y++) for (let x = 0; x < 480; x++) { const row = Math.floor((y - 206) / 5), off = row % 2 ? 4 : 0, edge = (y - 206) % 5 === 4 || (x + off) % 9 === 8;
      f.px(x, y, edge ? C.dbrown : hash(Math.floor((x + off) / 9), row, 5) < .3 ? C.tan : C.brown); }
    // forja de Odrin (aberta para a rua), x 250–350
    const X = 250; brickWall(f, X, 118, 100, 88, C.red, C.dred, C.dbrown);
    for (let k = 0; k < 18; k++) f.hline(X - 6 + k, X + 106 - k, 117 - k, k % 3 === 0 ? C.navy : C.blue);
    f.rect(X + 70, 70, 10, 40, C.dred); f.rect(X + 70, 70, 10, 2, C.ink);
    f.rect(X + 10, 140, 80, 66, C.umber); f.rect(X + 10, 140, 80, 2, C.ink); f.rect(X + 8, 136, 84, 4, C.dbrown);
    // fornalha com brasa
    f.rect(X + 72, 160, 24, 22, C.stoneD); f.rect(X + 75, 168, 18, 10, C.orange); f.rect(X + 78, 171, 12, 5, C.mustard);
    // prateleira de martelos e placa
    f.rect(X + 16, 150, 30, 2, C.tan); for (let k = 0; k < 4; k++) { f.rect(X + 18 + k * 7, 152, 1, 8, C.brown); f.rect(X + 16 + k * 7, 160, 5, 3, C.steel); }
    f.rect(X + 30, 124, 40, 10, C.dbrown); f.rect(X + 31, 125, 38, 8, C.tan);
    for (let k = 0; k < 6; k++) f.px(X + 36 + k * 5, 129, C.dbrown);
  });
  layer(fb, street, camX, 30);
  return { forgeX: 250 - Math.round(camX) };
}
export function duskFront(fb, camX) {
  const fr = once('duskFront', 600, 320, f => { for (let i = 0; i < 12; i++) { const x = i * 52 + Math.floor(hash(i, 7) * 20); if (i % 3 === 2) { f.rect(x, 250, 14, 22, C.dbrown); f.rect(x, 250, 14, 2, C.tan); f.rect(x, 258, 14, 1, C.umber); f.rect(x, 266, 14, 1, C.umber); }
    else { f.rect(x, 236, 4, 50, C.umber); f.rect(x + 4, 236, 1, 50, C.ink); f.rect(x - 2, 236, 8, 2, C.dbrown); } } });
  layer(fb, fr, camX * 1.4, 0, true);
}

// —— 3. Rua à noite com a lua (mundo vertical de 640 px; câmera inclina para cima) ——
export function nightTall(fb, t, camY, bite) {
  const W2 = once('nightTall', 180, 760, f => {
    f.gradV(0, 0, 180, 470, [C.ink, C.night, C.dnavy, C.navy, C.dnavy]); stars(f, 180, 380, 70, 11);
    // telhados do outro lado da rua
    let x = -6, i = 0; while (x < 190) { const w = 38 + Math.floor(hash(i, 21) * 16), h = 46 + Math.floor(hash(i, 22) * 24), base = 560, top = base - h;
      brickWall(f, x, top, w, h, C.slate, C.steel, C.dnavy);
      for (let k = 0; k < Math.ceil(w / 2) + 3; k++) f.hline(x - 3 + k, x + w + 2 - k, top - 1 - k, k % 3 === 0 ? C.night : C.dnavy);
      f.rect(x + Math.floor(w * .25), top - 26, 5, 18, C.dnavy);
      f.rect(x + 7, top + 12, 6, 7, C.ink); f.rect(x + 8, top + 13, 4, 5, i % 2 ? C.mustard : C.dnavy);
      x += w + 4; i++; }
    for (let y = 560; y < 760; y++) for (let x2 = 0; x2 < 180; x2++) { const row = Math.floor((y - 560) / 5), off = row % 2 ? 4 : 0;
      f.px(x2, y, (y - 560) % 5 === 4 || (x2 + off) % 9 === 8 ? C.night : hash(Math.floor((x2 + off) / 9), row, 6) < .3 ? C.slate : C.dnavy); }
  });
  layer(fb, W2, 0, camY);
  // lua cheia com a sombra da Terra mordendo (umbra = disco escuro avermelhado, penumbra pontilhada)
  const mx = 92, my = 64 - camY, R = 22, sx = mx - 50 + bite * 50, sy = my - 4 + bite * 4;
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d > R + .3) continue;
    const X = mx + x, Y = my + y; const crater = hash(Math.floor((x + 30) / 5), Math.floor((y + 30) / 5), 2) < .22;
    let c = d > R - 1.2 ? C.pale : crater ? C.silver : (x + y < -10 ? C.white : C.pale);
    const ds = Math.hypot(X - sx, Y - sy); // sombra
    if (ds < R * 1.05) c = d > R - 1 ? C.violet : (crater ? C.dred : C.red);
    else if (ds < R * 1.38 && bayer(X, Y) < 1 - (ds - R * 1.05) / (R * .33)) c = crater ? C.steel : C.silver;
    fb.px(X, Y, c); }
}

// —— 4/9. Mapa de cima da vila (180 × 480): norte = colina com as ruínas; rio a leste; ponte; praça; forja ——
export const MAP = { sword: [90, 52], bridge: [132, 318], square: [72, 238], forge: [36, 196] };
export function villageMap() {
  return once('map', 180, 480, f => {
    // capim (pontilhado) com variação
    for (let y = 0; y < 480; y++) for (let x = 0; x < 180; x++) { const n = vnoise(x / 9 + y / 31, 4) * .6 + hash(x, y, 1) * .4; f.px(x, y, n > .7 ? C.lgreen : n > .35 ? C.green : C.dgreen); }
    // colina: anéis de nível mais claros em torno das ruínas
    for (let y = 0; y < 150; y++) for (let x = 0; x < 180; x++) { const d = Math.hypot((x - 90) / 1.3, y - 52); if (d < 70 && Math.abs(d % 14 - 7) < .6) f.px(x, y, C.moss); }
    // ruínas sem teto: piso de pedra, colunas quebradas em anel, altar
    for (let y = 30; y < 76; y++) for (let x = 64; x < 117; x++) f.px(x, y, (x + y) % 6 === 0 ? C.stoneD : ((Math.floor(x / 6) + Math.floor(y / 6)) % 2 ? C.stone : C.stoneL));
    for (let x = 64; x < 117; x++) { f.px(x, 30, C.ink); f.px(x, 75, C.ink); } for (let y = 30; y < 76; y++) { f.px(64, y, C.ink); f.px(116, y, C.ink); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, cx = 90 + Math.cos(a) * 30, cy = 52 + Math.sin(a) * 26; f.disc(cx, cy, 3, C.ink); f.disc(cx - .5, cy - .5, 2, i % 3 ? C.stoneL : C.stone); }
    f.rect(85, 48, 11, 8, C.ink); f.rect(86, 49, 9, 6, C.stoneL); f.rect(86, 54, 9, 1, C.stone);
    // caminho de terra das ruínas até a praça
    const path = y => 90 - (y - 76) * .18 + Math.sin(y / 25) * 6;
    for (let y = 76; y < 238; y++) for (let w = -3; w <= 3; w++) f.px(Math.round(path(y) + w), y, Math.abs(w) === 3 ? C.tan : C.sand);
    // rio (leste) com margens
    const rx = y => 136 + Math.sin(y / 46) * 10 + (y - 200) * .06;
    for (let y = 120; y < 480; y++) { const c = rx(y); for (let x = Math.round(c - 13); x <= Math.round(c + 13); x++) { const u = Math.abs(x - c); f.px(x, y, u > 12 ? C.tan : u > 10 ? C.navy : (bayer(x, y) < .25 ? C.sky : C.blue)); } }
    // ponte de pedra de três arcos (atravessa leste–oeste)
    const by = 318; for (let x = 112; x < 162; x++) { for (let y = by - 4; y <= by + 4; y++) f.px(x, y, y === by - 4 || y === by + 4 ? C.ink : y < by - 1 ? C.stoneL : C.stone);
      for (let y = by + 5; y <= by + 9; y++) { const k = (x - 112) % 16, arch = Math.hypot(k - 8, y - by - 10) < 6; f.px(x, y, arch ? C.ink : C.stoneD); } }
    // praça com poço
    for (let y = 220; y < 258; y++) for (let x = 46; x < 100; x++) { const row = Math.floor(y / 4), off = row % 2 ? 2 : 0; f.px(x, y, (x + off) % 5 === 0 || y % 4 === 0 ? C.tan : C.sand); }
    f.disc(72, 238, 6, C.ink); f.disc(72, 238, 5, C.stone); f.disc(72, 238, 3, C.night); f.px(70, 236, C.stoneL);
    // casas (telhados de ardósia azul, parede visível ao sul)
    const houses = [[20, 214, 22, 14], [104, 206, 18, 12], [24, 262, 24, 14], [92, 270, 20, 13], [52, 286, 22, 12], [14, 300, 18, 12], [70, 330, 20, 12], [30, 344, 22, 13], [96, 300, 14, 10]];
    for (const [x, y, w, h] of houses) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) f.px(x + i, y + j, j === 0 || i === 0 || i === w - 1 ? C.ink : j === Math.floor(h / 2) ? C.night : j < h / 2 ? C.blue : C.navy);
      for (let i = 0; i < w; i++) { f.px(x + i, y + h, C.ink); f.px(x + i, y + h + 1, C.tan); f.px(x + i, y + h + 2, C.tan); f.px(x + i, y + h + 3, C.ink); }
      f.px(x + 3, y + h + 1, C.mustard); f.px(x + w - 4, y + h + 1, C.mustard); f.rect(x + Math.floor(w / 2), y + h + 1, 2, 2, C.dbrown); }
    // forja (telhado + chaminé + brasa)
    const [fx, fy] = MAP.forge; for (let j = 0; j < 16; j++) for (let i = 0; i < 24; i++) f.px(fx - 12 + i, fy - 8 + j, j === 0 || i === 0 || i === 23 ? C.ink : j < 8 ? C.blue : C.navy);
    f.rect(fx + 4, fy - 12, 5, 7, C.dred); f.rect(fx - 12, fy + 8, 24, 3, C.red); f.rect(fx - 4, fy + 9, 8, 2, C.orange);
    // árvores
    for (let i = 0; i < 26; i++) { const x = Math.floor(hash(i, 40) * 180), y = Math.floor(80 + hash(i, 41) * 400), c = rx(y);
      if (Math.abs(x - c) < 18 || (y > 200 && y < 360 && x > 10 && x < 110) || (y > 20 && y < 90 && x > 55 && x < 125)) continue;
      f.disc(x + 1, y + 2, 5, C.ink); f.disc(x, y, 5, C.dgreen); f.disc(x - 1, y - 1, 3, C.green); f.px(x - 2, y - 2, C.lgreen); }
    // campos ao sul
    for (let y = 380; y < 480; y++) for (let x = 0; x < 110; x++) if (Math.floor(x / 22) % 2 === 0 && y % 4 < 2) f.px(x, y, C.moss);
  });
}
export function mapRiverAnim(fb, t, camY) { const fr = step(t, 4); for (let i = 0; i < 40; i++) { const y = Math.floor(hash(i, 50) * 480), X = Math.round(136 + Math.sin(y / 46) * 10 + (y - 200) * .06 + (hash(i, 51) - .5) * 16), Y = y - camY + (fr % 2);
  if (y > 120 && Y > 0 && Y < 320) fb.px(X, Y, C.pale); } }

// —— 5/6. Praça de batalha (fundo) ——
export function battleBG(fb, t, closer = 0) {
  const B = once('battle' + closer, 180, 320, f => {
    f.gradV(0, 0, 180, 140, [C.ink, C.night, C.dnavy, C.navy]); stars(f, 180, 70, 30, 31);
    f.disc(140, 30, 11, C.pale); f.disc(136, 28, 10, C.red);
    let x = -10, i = 0; while (x < 190) { const w = 30 + Math.floor(hash(i, 61) * 14), h = 34 + Math.floor(hash(i, 62) * 18) + closer * 8, base = 104, top = base - h;
      brickWall(f, x, top, w, h, C.slate, C.steel, C.night); for (let k = 0; k < Math.ceil(w / 2) + 3; k++) f.hline(x - 3 + k, x + w + 2 - k, top - 1 - k, k % 3 === 0 ? C.night : C.dnavy);
      f.rect(x + 6, top + 10, 5, 6, C.ink); f.rect(x + 7, top + 11, 3, 4, C.orange); x += w + 3; i++; }
    for (let y = 104; y < 320; y++) for (let x2 = 0; x2 < 180; x2++) { const z = (y - 100) / 60, row = Math.floor((y - 104) / (3 + z * 2)), off = row % 2 ? 4 : 0;
      f.px(x2, y, (x2 + off) % Math.round(8 + z * 4) === 0 ? C.night : hash(Math.floor((x2 + off) / 9), row, 7) < .3 ? C.steel : C.slate); }
    if (!closer) { f.disc(36, 102, 7, C.ink); f.ellipse(36, 100, 7, 4, C.stone); f.ellipse(36, 100, 4, 2, C.night); }
  });
  layer(fb, B, 0, 0);
  // brasas flutuando (casas em chamas ao fundo)
  for (let i = 0; i < 12; i++) { const ph = (t * .35 + hash(i, 70)) % 1, X = Math.round(hash(i, 71) * 180 + Math.sin(ph * 6 + i) * 4), Y = Math.round(104 - ph * 90); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .5 ? C.orange : C.red); }
}

// —— 7. Colina (parallax para a esquerda): lua vermelha fixa, colinas .3, encosta 1, capim da frente 1.5 ——
export const slopeY = wx => 150 + Math.round(wx * .22);
export function hillside(fb, t, camX) {
  fb.gradV(0, 0, 180, 320, [C.ink, C.night, C.dnavy, C.navy, C.dnavy], 0); stars(fb, 180, 150, 30, 81);
  fb.disc(60, 70, 24, C.dred); fb.disc(60, 70, 22, C.red); for (let i = 0; i < 9; i++) fb.px(48 + Math.floor(hash(i, 82) * 26), 58 + Math.floor(hash(i, 83) * 24), C.dred);
  const far = once('hillFar', 400, 320, f => { for (let x = 0; x < 400; x++) { const h = 180 - Math.round(vnoise(x / 34, 8) * 30); for (let y = h; y < 320; y++) f.px(x, y, y === h ? C.green : C.dgreen); } });
  layer(fb, far, camX * .3 + 100, 0, true);
  // encosta subindo para a esquerda (mundo: x cresce para a direita; ruínas em wx < 0)
  for (let x = 0; x < 180; x++) { const wx = x + camX, gy = slopeY(wx); for (let y = gy; y < 320; y++) fb.px(x, y, y < gy + 2 ? C.lgreen : y < gy + 6 ? C.green : (hash(wx, y, 9) < .15 ? C.green : C.dgreen));
    if (hash(Math.floor(wx / 3), 1, 84) < .2) { fb.px(x, gy - 1, C.lgreen); if (hash(wx, 2, 85) < .5) fb.px(x, gy - 2, C.moss); }
    if (hash(Math.floor(wx / 11), 3, 86) < .08 && wx % 11 < 5) { fb.rect(x, gy - 2, 4, 3, C.stone); fb.px(x, gy - 2, C.stoneL); } }
  // ruínas no alto, à esquerda (aparecem no fim)
  const rx = -camX - 120; if (rx > -60) { for (const [dx, h] of [[0, 34], [10, 50], [24, 22], [36, 44], [50, 28]]) { const gx = rx + dx, gy = slopeY(dx - 120) - h;
    for (let y = gy; y < gy + h; y++) for (let x = 0; x < 6; x++) fb.px(gx + x, y, x === 0 ? C.stoneL : x === 5 ? C.ink : C.stone); fb.rect(gx - 1, gy, 8, 2, C.stoneL); } }
}
export function hillFront(fb, t, camX) { for (let x = 0; x < 180; x++) { const wx = Math.round(x + camX * 1.5); if (mod(wx, 37) < 9) { const h = 10 + Math.round(hash(Math.floor(wx / 37), 0, 87) * 10), sway = Math.round(Math.sin(t * 2 + wx * .1));
  for (let k = 0; k < h; k++) fb.px(x + (k > h * .6 ? sway : 0), 319 - k, k > h - 3 ? C.green : C.dgreen); } } }

// —— 8. Fachada das ruínas (porta de pedra com painéis, chanfros, rebites de bronze) ——
export function facade(fb, t, open) {
  fb.gradV(0, 0, 180, 320, [C.ink, C.night, C.dnavy, C.navy], 0); stars(fb, 180, 40, 14, 91);
  stoneBlocks(fb, 6, 30, 168, 150, [C.ink, C.stoneD, C.stone, C.stoneL], 12, 8, 3);
  for (let k = 0; k < 12; k++) fb.hline(2 + k * 2, 178 - k * 2, 30 - k, k % 2 ? C.stone : C.stoneL);
  for (const cx of [22, 158]) { for (let y = 40; y < 180; y++) for (let x = -8; x <= 8; x++) fb.px(cx + x, y, Math.abs(x) === 8 ? C.ink : x < -3 ? C.stoneL : x > 4 ? C.stoneD : C.stone); }
  fb.rect(150, 22, 18, 30, C.night); fb.rect(150, 52, 18, 1, C.ink);   // coluna quebrada à direita
  for (let y = 180; y < 320; y++) for (let x = 0; x < 180; x++) fb.px(x, y, (y - 180) % 6 === 0 ? C.ink : (Math.floor(x / 10) + Math.floor(y / 6)) % 2 ? C.stoneD : C.slate);
  for (let k = 0; k < 3; k++) { fb.rect(46 - k * 6, 180 + k * 4, 88 + k * 12, 4, k % 2 ? C.stone : C.stoneL); fb.rect(46 - k * 6, 183 + k * 4, 88 + k * 12, 1, C.ink); }
  const DX = 52, DY = 62, DW = 76, DH = 118; fb.rect(DX, DY, DW, DH, C.ink);
  for (let y = 0; y < DH; y++) if (bayer(DX, DY + y) < .3) fb.px(DX + DW / 2, DY + y, C.night);
  for (let k = 0; k < 10; k++) fb.hline(DX - 6 + k, DX + DW + 5 - k, DY - 10 + k, k % 2 ? C.stoneD : C.stone);
  const off = Math.round(open * 36);
  for (const side of [0, 1]) { const x0 = side ? DX + DW / 2 + off : DX - off, w = DW / 2;
    for (let y = 0; y < DH; y++) for (let x = 0; x < w; x++) { const X = x0 + x; if (X < DX || X >= DX + DW) continue;
      const px = x % 19, py = y % 29, inPanel = px > 3 && px < 16 && py > 4 && py < 25, bevelL = inPanel && (px === 4 || py === 5), bevelD = inPanel && (px === 15 || py === 24);
      fb.px(X, DY + y, x === 0 || x === w - 1 ? C.ink : bevelL ? C.stoneL : bevelD ? C.ink : inPanel ? C.stoneD : C.stone);
      if (!inPanel && px === 1 && py % 14 === 2) fb.px(X, DY + y, C.bronze); }
    const hx = side ? x0 + 6 : x0 + w - 7; if (hx >= DX && hx < DX + DW) { fb.disc(hx, DY + 62, 3, C.bronze); fb.disc(hx, DY + 62, 1.5, C.ink); } }
  return { DX, DY, DW, DH };
}
// —— 8b. Interior: teto partido com fachos de luz vermelha (xadrez 50 % com borda de 25 %), parede alta, altar no fundo (mundo 180 × 560) ——
export function crypt(fb, t, camY) {
  const K = once('crypt', 180, 640, f => {
    f.gradV(0, 0, 180, 640, [C.ink, C.night, C.dnavy, C.night, C.ink]);
    stoneBlocks(f, 0, 0, 180, 640, [C.ink, C.night, C.stoneD, C.slate], 10, 7, 9);
    // buraco do teto (céu)
    for (let y = 0; y < 60; y++) for (let x = 0; x < 180; x++) { if (Math.abs(x - 96 - Math.sin(y / 9) * 6) < 26 - y * .3 + hash(Math.floor(x / 3), Math.floor(y / 3), 2) * 6) f.px(x, y, y < 20 ? C.dnavy : C.night); }
    // nichos com estátuas quebradas
    for (const cx of [26, 154]) for (const cy of [170, 300]) { f.rect(cx - 12, cy, 24, 46, C.ink); f.ellipse(cx, cy, 12, 6, C.ink); f.ellipse(cx, cy + 22, 5, 14, C.stoneD); f.disc(cx, cy + 6, 4, C.stoneD); }
    // piso e altar
    for (let y = 478; y < 640; y++) for (let x = 0; x < 180; x++) f.px(x, y, (y - 478) % 7 === 0 ? C.ink : (Math.floor(x / 12) + Math.floor((y - 478) / 7)) % 2 ? C.stoneD : C.slate);
    for (let y = 422; y < 478; y++) { const w = y < 428 ? 34 : 26; for (let x = -w; x <= w; x++) f.px(90 + x, y, Math.abs(x) === w || y === 422 || y === 427 ? C.ink : x < -w * .4 ? C.stoneL : x > w * .5 ? C.stoneD : C.stone); }
    for (let i = 0; i < 7; i++) f.rect(64 + i * 8, 440, 3, 3, C.slate);
  });
  layer(fb, K, 0, camY);
  // fachos de luz (vermelhos no eclipse) do buraco do teto: xadrez 50 % com borda de 25 %
  for (let y = 0; y < 320; y++) { const wy = y + camY; if (wy > 478) break; const cx = 96 + (wy - 30) * .12, half = 14 + wy * .04;
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { const e = Math.abs(x - cx) > half - 3; if (((x + y) & 1) === 0 && (!e || ((x >> 1) + (y >> 1)) % 2 === 0)) fb.d[y * 180 + x] = LIGHT[fb.d[y * 180 + x]]; } }
}
// —— 9. Vinhetas: Nara no bosque, Iros no observatório, Thessa na muralha (cada uma num retângulo) ——
export function vignette(fb, t, which, x0, y0, w, h) {
  fb.setClip(x0, y0, x0 + w, y0 + h);
  fb.gradV(x0, y0, w, h, [C.ink, C.night, C.dnavy]); stars(fb, 180, 320, 40, 100 + which);
  const gx = x0 + 18 + which * 30, gy = y0 + 8; fb.disc(gx, gy, 1.6, C.goldL); fb.px(gx, gy, C.goldW); for (let k = 2; k < 5; k++) if (step(t, 8) % 2) { fb.px(gx - k, gy, C.gold); fb.px(gx + k, gy, C.gold); fb.px(gx, gy - k, C.gold); fb.px(gx, gy + k, C.gold); }
  const floor = y0 + h - 5;
  if (which === 0) { for (let i = 0; i < 6; i++) { const tx = x0 + 10 + i * 27 + (i % 2) * 6; fb.rect(tx, y0, 5, h, C.dbrown); fb.rect(tx, y0, 1, h, C.brown); fb.disc(tx + 2, y0 + 4, 9, C.dgreen); }
    fb.rect(x0, floor, w, 5, C.dgreen); for (let i = 0; i < 5; i++) { const mx = x0 + 20 + i * 31; fb.rect(mx, floor - 3, 1, 3, C.pale); fb.rect(mx - 2, floor - 4, 5, 2, C.sky); }
    drawSide(fb, x0 + w - 40, floor, 'nara', POSE.lookUp, true); }
  else if (which === 1) { const bx = x0 + 30; fb.rect(bx, y0 + 14, 50, h, C.stoneD); fb.ellipse(bx + 25, y0 + 14, 25, 10, C.tealL); fb.ellipse(bx + 25, y0 + 15, 23, 8, C.teal);
    fb.line(bx + 25, y0 + 10, bx + 55, y0 + 2, C.bronze); fb.line(bx + 25, y0 + 11, bx + 55, y0 + 3, C.mustard); fb.rect(x0, floor, w, 5, C.stone); for (let i = 0; i < w; i += 6) fb.rect(x0 + i, floor - 4, 2, 4, C.stoneL);
    drawSide(fb, x0 + w - 44, floor, 'iros', POSE.lookUp, true); }
  else { fb.rect(x0, floor - 6, w, 11, C.sand); for (let i = 0; i < w; i += 12) fb.rect(x0 + i, floor - 12, 7, 6, C.sand); fb.rect(x0, floor - 6, w, 1, C.tan);
    for (let i = 0; i < 3; i++) { const fx = x0 + 18 + i * 52; fb.rect(fx, y0 + 6, 1, floor - y0 - 18, C.dbrown); fb.rect(fx + 1, y0 + 6, 8, 5, C.red); }
    drawSide(fb, x0 + w - 42, floor - 6, 'thessa', POSE.lookUp, true); }
  fb.noClip();
}
