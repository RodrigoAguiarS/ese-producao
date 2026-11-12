// world.js — cenários do Capítulo 6 (composição própria do capítulo, não infraestrutura): a estrada da volta (arenito → capim), a crista do meio-dia,
// o vale ao longe com Vau-do-Ferro tingida de vermelho, Vau-do-Ferro em altura (chaminés de tijolo, telhados de ardósia azul, a rua e a forja de Odrin),
// o telhado sobre o rio, a ponte de pedra de três arcos (de perfil, em perspectiva e em plano geral), o céu do entardecer com reflexos vermelhos e a noite.
// A identidade de Vau-do-Ferro segue o Cap. 1 (cores e elementos); o desenho é novo. O ouro (38–41) nunca aparece aqui.
import { FB, W, H, T, C, LIGHT, DARK, RGB, lum, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step } from './serie/px.js';

const cache = {};
export function once(key, w, h, fn) { if (!cache[key]) { const f = new FB(w, h); fn(f); cache[key] = f; } return cache[key]; }
export function layer(fb, src, ox, oy, wrapX = false) {
  ox = Math.round(ox); oy = Math.round(oy); const [kx0, ky0, kx1, ky1] = fb.clip;
  for (let y = ky0; y < ky1; y++) { const sy = y + oy; if (sy < 0 || sy >= src.h) continue;
    for (let x = kx0; x < kx1; x++) { let sx = x + ox; if (wrapX) sx = mod(sx, src.w); else if (sx < 0 || sx >= src.w) continue; const c = src.d[sy * src.w + sx]; if (c !== T) fb.d[y * W + x] = c; } }
}
const dith = (ramp, v, X, Y) => { const q = clamp(v, 0, .999) * (ramp.length - 1), a = Math.floor(q); return ramp[bayer(X, Y) < q - a ? Math.min(ramp.length - 1, a + 1) : a]; };
export function stars(fb, y0, y1, n, seed = 1, t = 0) { for (let i = 0; i < n; i++) { const X = Math.floor(hash(i, seed) * W), Y = Math.floor(y0 + hash(i, seed + 1) * (y1 - y0)), tw = step(t + hash(i, seed + 2) * 3, 3) % 7 === 0; fb.px(X, Y, hash(i, seed + 3) < .25 && !tw ? C.white : tw ? C.navy : C.silver); } }
// tabela por índice para "luz vermelha" pintada numa região (só onde o vermelho toca): luminância → rampa de sangue
const RR = [C.ink, C.dred, C.dred, C.red, C.red, C.hot, C.rose, C.rose];
export const REDIDX = new Uint8Array(256).map((_, i) => i < 38 ? RR[clamp(Math.floor(lum(RGB[i]) / 256 * RR.length), 0, RR.length - 1)] : i);
for (let i = 38; i < 42; i++) REDIDX[i] = i;

// ================= céus =================
const NOON = [C.blue, C.sky, C.sky, C.pale, C.pale, C.white];
export function noonSky(fb, y0, y1, yoff = 0) { fb.gradV(0, y0, W, y1 - y0, NOON, yoff); }
// entardecer com reflexos vermelhos: céu azul-violeta e faixas de nuvem que pegam o vermelho (o reflexo que "sangra" no céu)
const DUSK = [C.night, C.dnavy, C.navy, C.violet, C.plum, C.dred];
// ruído de valor 2D (grade de hash, interpolação suave) e soma de duas oitavas
export const n2 = (x, y, sd = 0) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy, sd), b = hash(ix + 1, iy, sd), c = hash(ix, iy + 1, sd), d = hash(ix + 1, iy + 1, sd); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const fbm = (x, y, sd = 0) => n2(x, y, sd) * .65 + n2(x * 2.1, y * 2.1, sd + 7) * .35;
export function redDusk(fb, y0, y1, t, o = {}) {
  const wy0 = o.wy0 ?? 0, hz = o.hz ?? (y1 - y0), dx = o.dx ?? 0, dark = o.dark ?? 0, [kx0, ky0, kx1, ky1] = fb.clip, dd = Math.round(dark * 2.4);
  for (let y = Math.max(ky0, y0); y < Math.min(ky1, y1); y++) { const wy = wy0 + y - y0, v = clamp(wy / hz, 0, 1), q = Math.pow(v, .9) * (DUSK.length - 1) * (1 - dark * .55), a = Math.floor(q);
    for (let x = kx0; x < kx1; x++) { let c = DUSK[bayer8(x, wy) < q - a ? Math.min(DUSK.length - 1, a + 1) : a];
      const cl = fbm((x + dx) * .022 + t * .025, wy * .075, 5), under = fbm((x + dx) * .022 + t * .025, (wy + 3) * .075, 5);   // nuvens alongadas; a borda de baixo pega o reflexo vermelho
      if (cl > .6 && v > .04) { const lit = cl - under > .015 && v > .3; c = lit ? (dark > .5 ? C.dred : cl > .7 ? C.hot : C.red) : bayer(x, wy) < (cl - .6) * 6 ? C.plum : DARK[c]; }
      else if (cl > .54 && v > .04 && bayer(x, wy) < (cl - .54) * 10) c = v > .45 ? C.dred : C.plum;
      for (let k = 0; k < dd; k++) c = DARK[c];
      fb.px(x, y, c); } }
}
// água de rio: base pontilhada e reflexos curtos e esparsos (sem listras)
export function river(fb, y0, y1, t, o = {}) {
  const dx = o.dx ?? 0, cols = o.cols ?? [C.dnavy, C.navy], hi = o.hi ?? C.violet, [kx0, ky0, kx1, ky1] = fb.clip;
  for (let y = Math.max(ky0, y0); y < Math.min(ky1, y1); y++) { const v = (y - y0) / Math.max(1, y1 - y0), sx = 1 + v * 2.5;
    for (let x = kx0; x < kx1; x++) { const wx = x + dx, cell = Math.floor((wx + t * 9 * (1 + v)) / (6 * sx)), on = hash(cell, y, 3) < .1 && mod(wx + t * 9 * (1 + v), 6 * sx) < 2 * sx;
      fb.px(x, y, on ? hi : bayer(x, y) < .45 - v * .25 ? cols[1] : cols[0]); } }
}
export function nightSky(fb, y0, y1, t, seed = 7) { fb.gradV(0, y0, W, y1 - y0, [C.ink, C.night, C.night, C.dnavy, C.navy]); stars(fb, y0, y1 - 20, 60, seed, t); }

// ================= 1. A estrada da volta: arenito de Pedrarrubra que vira capim (parallax: céu, colinas .3, chão 1, capim da frente 1.6) =================
export const GY1 = 178;
const SAND = [C.umber, C.dbrown, C.brown, C.skinS, C.tan, C.sand];
const groundAt = wx => wx < 262 ? 'S' : 'G';
export function road(fb, t, camX) {
  noonSky(fb, 0, 150); fb.disc(132, 22, 8, C.white); fb.glow(132, 22, 9, 26, LIGHT, null, 1);
  const far = once('roadFar', 520, 200, f => { for (let x = 0; x < 520; x++) { const h1 = 132 - Math.round(vnoise(x / 46, 3) * 24 + Math.sin(x / 71) * 7); for (let y = h1; y < 200; y++) f.px(x, y, x < 200 ? (y === h1 ? C.tan : bayer(x, y) < .35 ? C.skinS : C.brown) : y === h1 ? C.moss : bayer(x, y) < .3 ? C.lgreen : C.green); }
    for (let x = 0; x < 200; x++) for (let j = 0; j < 6; j++) if (hash(x, j, 5) < .02) f.rect(x, 128 - j * 3, 2, 6, C.dbrown); });
  layer(fb, far, camX * .3, 0, true);
  const mid = once('roadMid', 520, 200, f => { for (let x = 0; x < 520; x++) { const h2 = 156 - Math.round(vnoise(x / 30, 7) * 14); for (let y = h2; y < 200; y++) f.px(x, y, x < 220 ? (y === h2 ? C.sand : bayer(x, y) < .4 ? C.tan : C.skinS) : y === h2 ? C.lgreen : bayer(x, y) < .25 ? C.green : C.dgreen); } });
  layer(fb, mid, camX * .6, 0, true);
  // chão (1×): estratos de arenito que se quebram e dão lugar ao capim (fronteira diagonal pontilhada)
  for (let x = 0; x < W; x++) { const wx = Math.round(x + camX);
    for (let y = GY1; y < H; y++) { const d = y - GY1, g = wx + d * .7 + (bayer(wx, y) - .5) * 18 > 262 ? 'G' : 'S'; let c;
      if (g === 'S') { const band = Math.floor((d + Math.sin(wx * .03) * 3) / 9), v = .7 - d / 220 + (hash(band, Math.floor(wx / 37), 3) - .5) * .18; c = d === 0 ? C.sand : d < 3 ? C.tan : mod(d + Math.round(Math.sin(wx * .03) * 3), 9) === 0 ? C.dbrown : dith(SAND, v, x, y); }
      else c = d === 0 ? C.lgreen : d < 3 ? C.green : hash(wx, y, 9) < .1 ? C.green : dith([C.dgreen, C.green], .32 - d / 300, x, y);
      fb.px(x, y, c); } }
  // capim da frente que se curva com o vento (só depois da transição)
  for (let x = 0; x < W; x++) { const wx = Math.round(x + camX * 1.6); if (wx < 360 || mod(wx, 7) > 1) continue; const h = 5 + Math.round(hash(Math.floor(wx / 7), 11) * 7), sway = Math.round(Math.sin(t * 3 + wx * .09) * 1.6);
    for (let k = 0; k < h; k++) fb.px(x + Math.round(sway * k / h), GY1 + 10 - k, k > h - 3 ? C.lgreen : C.green); }
  return { ground: groundAt };
}

// ================= 2. A crista do meio-dia (contra-plongée): céu grande, sol a pino, crista de capim baixa =================
export const GY2 = 182;
export function crest(fb, t) {
  noonSky(fb, 0, GY2);
  fb.disc(96, 66, 11, C.pale); fb.disc(96, 66, 9, C.white); fb.glow(96, 66, 12, 40, LIGHT, null, 1);
  for (let i = 0; i < 4; i++) { const y = 110 + i * 14, x0 = mod(Math.round(hash(i, 3) * 180 - t * (2 + i)), 220) - 30; for (let x = 0; x < 40 + i * 10; x++) if (bayer(x0 + x, y) < .55) fb.px(x0 + x, y + (x % 11 < 5 ? 0 : 1), C.white); }
  for (let x = 0; x < W; x++) { const top = GY2 - Math.round(Math.sin(x * .025 + .4) * 6 + vnoise(x * .08, 2) * 3);
    for (let y = top; y < H; y++) fb.px(x, y, y === top ? C.lgreen : y < top + 2 ? C.green : bayer(x, y) < .2 + (y - top) / 200 ? C.dgreen : C.green);
    if (mod(x, 3) === 0 && hash(x, 8) < .7) { const sw = Math.round(Math.sin(t * 2.6 + x * .2)); fb.px(x + sw, top - 1, C.lgreen); if (hash(x, 9) < .5) fb.px(x + sw, top - 2, C.moss); } }
}
export const crestY = x => GY2 - Math.round(Math.sin(x * .025 + .4) * 6 + vnoise(x * .08, 2) * 3);

// ================= 3. O vale ao longe, de costas na crista: campos em luz branca; Vau-do-Ferro tingida de vermelho =================
export const VALE = { x: 112, y: 136, rx: 30, ry: 11 };   // a região onde o vermelho desce (centro da vila no quadro)
export function valley(fb, t, push = 0, o = {}) {
  const red = o.red ?? 1, z = 1 + push * .12;   // avanço lento: a vila se aproxima por escala inteira das camadas (só deslocamento vertical)
  noonSky(fb, 0, 128); fb.glow(96, -10, 10, 50, LIGHT, null, 1);
  const L = [[118, [C.silver, C.pale], .08], [126, [C.moss, C.lgreen], .2], [140, [C.lgreen, C.green], .45], [158, [C.green, C.dgreen], .7]];
  for (const [base, [a, b], par] of L) for (let x = 0; x < W; x++) { const top = Math.round(base - vnoise(x / (22 + par * 30), base) * (8 + par * 14) + push * par * 8);
    for (let y = top; y < H; y++) fb.px(x, y, y === top ? b : bayer(x, y) < .35 ? b : a); }
  const vx = VALE.x, vy = VALE.y + Math.round(push * 3);
  // a luz vermelha só ali: remapeamento por índice numa elipse que pulsa devagar
  if (red > 0) { const k = red * (.85 + Math.sin(t * 2.2) * .15);
    for (let y = vy - 26; y < vy + 22; y++) for (let x = vx - 46; x < vx + 46; x++) { const d = Math.hypot((x - vx) / (VALE.rx * 1.5), (y - vy + 6) / (VALE.ry * 2.2)); if (d > 1) continue; const c = fb.get(x, y); if (c === T) continue;
      if (bayer(x, y) < (1 - d) * 1.6 * k) fb.px(x, y, REDIDX[c]); }
    for (let y = 0; y < vy - 10; y++) for (let x = vx - 6; x <= vx + 6; x++) { const a = Math.abs(x - vx) / 6, v = y / (vy - 10); if (bayer8(x, y) < (1 - a) * v * .5 * k) { const c = fb.get(x, y); fb.px(x, y, REDIDX[c] === C.rose ? C.rose : C.hot); } } }
  // o rio no fundo do vale e a vila: telhados de ardósia azul, chaminés de tijolo, ponte de três arcos (identidade do Cap. 1), com fumaça fina
  for (let x = 0; x < W; x++) { const ry = Math.round(vy + 4 + (x - vx) * .18 + Math.sin(x * .08) * 2); if (Math.abs(x - vx) < 70) { fb.px(x, ry, C.sky); fb.px(x, ry + 1, C.blue); } }
  const roofs = [[-22, 0], [-15, -2], [-9, 1], [-3, -1], [3, 1], [-18, 4], [-8, 5], [1, 4], [8, 3]];
  for (const [dx, dy] of roofs) { const X = vx + dx, Y = vy + dy; fb.rect(X, Y, 4, 2, C.blue); fb.px(X, Y - 1, C.navy); fb.px(X + 1, Y - 1, C.navy); fb.px(X + 2, Y + 2, C.tan); if (mod(dx, 2) === 0) { fb.px(X + 3, Y - 2, C.brown); fb.px(X + 3, Y - 3, C.brown); } }
  const bx = vx + 14, by = vy + 4; for (let i = 0; i < 13; i++) fb.px(bx + i, by, C.stoneL); for (const a of [1, 5, 9]) { fb.px(bx + a, by + 1, C.ink); fb.px(bx + a + 1, by + 1, C.ink); fb.px(bx + a + 2, by + 1, C.ink); fb.px(bx + a + 1, by + 2, C.ink); }
  for (let i = 0; i < 5; i++) { const ph = mod(t * .4 + i * .2, 1); fb.px(vx - 20 + i * 6 + Math.round(ph * 3), vy - 4 - Math.round(ph * 7), bayer(i, ph * 9) < 1 - ph ? C.silver : C.pale); }
  // a crista de primeiro plano onde estão os quatro
  for (let x = 0; x < W; x++) { const top = 176 - Math.round(Math.sin(x * .03) * 3); for (let y = top; y < H; y++) fb.px(x, y, y === top ? C.lgreen : y < top + 2 ? C.green : bayer(x, y) < .5 ? C.dgreen : C.green); }
}

// ================= 4. Fundo do close de Kael: o vale desfocado em faixas pontilhadas, com a mancha vermelha =================
export function closeBG(fb, t) {
  const bands = [[0, C.sky], [70, C.pale], [118, C.moss], [140, C.lgreen], [168, C.green], [210, C.dgreen]];
  for (let y = 0; y < H; y++) { let a = 0; for (let k = 0; k < bands.length; k++) if (y >= bands[k][0]) a = k; const nx = bands[Math.min(a + 1, bands.length - 1)], f = a + 1 < bands.length ? (y - bands[a][0]) / (nx[0] - bands[a][0]) : 0;
    for (let x = 0; x < W; x++) fb.px(x, y, bayer(x, y) < f ? nx[1] : bands[a][1]); }
  const cx = 128, cy = 132; for (let y = cy - 22; y < cy + 22; y++) for (let x = cx - 40; x < cx + 40; x++) { const d = Math.hypot((x - cx) / 40, (y - cy) / 20); if (d < 1 && bayer(x, y) < (1 - d) * (1.1 + Math.sin(t * 2.2) * .15)) fb.px(x, y, REDIDX[fb.get(x, y)]); }
}
// trilha de corrida (corte da cena 4): colina vista de lado ao entardecer, figuras pequenas
export function runPath(fb, t, camX) {
  fb.gradV(0, 0, W, 170, [C.sky, C.pale, C.sand, C.orange]);
  for (let x = 0; x < W; x++) { const wx = x + camX * .4, top = 150 - Math.round(vnoise(wx / 30, 5) * 18); for (let y = top; y < 200; y++) fb.px(x, y, y === top ? C.moss : bayer(x, y) < .4 ? C.green : C.dgreen); }
  for (let x = 0; x < W; x++) { const wx = x + camX, top = 182 + Math.round(Math.sin(wx * .02) * 3); for (let y = top; y < H; y++) fb.px(x, y, y === top ? C.lgreen : y < top + 3 ? C.green : bayer(x, y) < .3 ? C.green : C.dgreen); if (mod(Math.round(wx), 41) < 3) fb.px(x, top - 1, C.tan); }
}

// ================= 5. Vau-do-Ferro em altura (mundo 180 × 560; câmera desce das chaminés à rua) =================
export const TALL5 = { h: 660, street: 470 };
function brick(f, x0, y0, w, h, a, b, line) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y, row = Math.floor(y / 4), off = row % 2 ? 3 : 0;
  f.px(X, Y, y % 4 === 3 || (x + off) % 7 === 6 ? line : hash(Math.floor((x + off) / 7), row, x0) < .3 ? b : a); } }
function slate(f, x0, y0, w, h, peak = true) {   // telhado de ardósia azul em fiadas (identidade do Cap. 1: azul / azul-marinho)
  for (let j = 0; j < h; j++) { const inset = peak ? Math.round((h - j) * .55) : 0; for (let i = inset; i < w - inset; i++) { const row = Math.floor(j / 3), off = row % 2 ? 2 : 0; const X = x0 + i, Y = y0 + j;
    f.px(X, Y, j % 3 === 2 ? C.night : (i + off) % 5 === 0 ? C.dnavy : hash(Math.floor((i + off) / 5), row, x0) < .25 ? C.blue : C.navy); } }
  for (let i = 0; i < w; i++) f.px(x0 + i, y0 + h, C.ink);
}
export const FORGE = { x: 96, w: 74 };
export function villageTall(fb, t, camY) {
  const V = once('village5', 180, TALL5.h, f => {
    // casas de trás (menores, mais escuras)
    let x = -8, i = 0; while (x < 190) { const w = 30 + Math.floor(hash(i, 21) * 14), h = 60 + Math.floor(hash(i, 22) * 26), base = 404, top = base - h;
      brick(f, x, top, w, h, C.slate, C.steel, C.night); slate(f, x - 3, top - 16, w + 6, 16); f.rect(x + Math.floor(w * .7), top - 34, 5, 20, C.dred); f.rect(x + Math.floor(w * .7), top - 34, 5, 2, C.ink);
      f.rect(x + 6, top + 12, 5, 6, C.ink); x += w + 5; i++; }
    // casas da rua (frente): parede de tijolo areia, telhado de ardósia, chaminé de tijolo, janelas mostarda, porta
    const fronts = [[0, 62], [FORGE.x, FORGE.w]];
    for (const [hx, w] of [[-4, 54], [52, 40]]) { const base = TALL5.street, h = 88, top = base - h;
      brick(f, hx, top, w, h, C.tan, C.sand, C.brown); slate(f, hx - 4, top - 30, w + 8, 30); f.rect(hx + w - 14, top - 58, 7, 36, C.red); brick(f, hx + w - 14, top - 58, 7, 36, C.red, C.dred, C.dbrown); f.rect(hx + w - 15, top - 60, 9, 3, C.ink);
      for (let k = 0; k < 2; k++) { const wx = hx + 8 + k * (w - 22); f.rect(wx, top + 24, 8, 10, C.ink); f.rect(wx + 1, top + 25, 6, 8, C.mustard); f.rect(wx + 4, top + 25, 1, 8, C.brown); }
      f.rect(hx + Math.floor(w / 2) - 5, base - 22, 10, 22, C.dbrown); f.rect(hx + Math.floor(w / 2) - 5, base - 22, 10, 2, C.ink); }
    // forja de Odrin (aberta para a rua): tijolo vermelho, telhado de ardósia, chaminé alta, bigorna, fornalha, prateleira de martelos, placa
    { const X = FORGE.x, w = FORGE.w, base = TALL5.street, h = 96, top = base - h;
      brick(f, X, top, w, h, C.red, C.dred, C.dbrown); slate(f, X - 5, top - 34, w + 10, 34); brick(f, X + 48, top - 78, 12, 52, C.dred, C.red, C.ink); f.rect(X + 46, top - 81, 16, 4, C.ink);
      f.rect(X + 6, top + 26, w - 12, h - 26, C.umber); f.rect(X + 6, top + 26, w - 12, 2, C.ink); f.rect(X + 4, top + 22, w - 8, 4, C.dbrown);
      f.rect(X + 10, top + 34, 26, 2, C.tan); for (let k = 0; k < 4; k++) { f.rect(X + 12 + k * 6, top + 36, 1, 9, C.brown); f.rect(X + 10 + k * 6, top + 45, 5, 3, C.steel); }
      f.rect(X + 18, top + 4, 38, 12, C.dbrown); f.rect(X + 19, top + 5, 36, 10, C.tan); for (let k = 0; k < 6; k++) f.px(X + 24 + k * 5, top + 10, C.dbrown);   // placa (martelo gravado)
      f.rect(X + 14, base - 14, 18, 4, C.steel); f.rect(X + 18, base - 10, 10, 10, C.slate); f.rect(X + 12, base - 15, 6, 2, C.steel);   // bigorna
      f.rect(X + 44, base - 34, 24, 34, C.stoneD); f.rect(X + 44, base - 34, 24, 2, C.ink); }
    // rua de pedras redondas (vista do alto, escurecendo para perto): juntas irregulares, sem grade
    for (let y = TALL5.street; y < TALL5.h; y++) for (let x2 = 0; x2 < 180; x2++) { const d = y - TALL5.street, z = d / 90, rh = Math.round(4 + z * 3), row = Math.floor(d / rh), cw = Math.round(8 + z * 5), off = Math.floor(hash(row, 3) * cw);
      const col = Math.floor((x2 + off) / cw), u = (x2 + off) % cw / cw, v = (d % rh) / rh, edge = Math.hypot(u - .5, (v - .5) * 1.2) > .52;
      let c = edge ? C.dbrown : hash(col, row, 5) < .25 ? C.tan : hash(col, row, 6) < .5 ? C.brown : C.skinS; if (!edge && u < .3 && v < .35) c = c === C.tan ? C.sand : C.tan;
      if (d > 50 && bayer(x2, y) < (d - 50) / 140) c = DARK[c]; f.px(x2, y, c); }
  });
  redDusk(fb, 0, H, t, { wy0: camY, hz: 230 });
  layer(fb, V, 0, camY);
  // fumaça das chaminés de trás (deriva) — some quando as forjas apagam
  return { forgeFire: [FORGE.x + 56, TALL5.street - 18 - camY], streetY: TALL5.street - camY };
}
export function forgeFire(fb, t, x, y, k) {   // brasa laranja da fornalha (luz vermelha das brasas: índices comuns, nunca o ouro)
  if (k <= 0) return; const fr = step(t, 12);
  for (let j = 0; j < 12; j++) for (let i = -9; i <= 9; i++) { const v = j / 12, w = (1 - v) * 9 * k; if (Math.abs(i) > w) continue; const X = x + i + (j > 6 ? Math.round(Math.sin(j + fr) * 1) : 0), Y = y - j + 6;
    fb.px(X, Y, v < .3 ? C.mustard : v < .6 ? C.orange : (hash(X, Y, fr) < .5 ? C.red : C.orange)); }
  fb.glow(x, y, 4, 26 * k, LIGHT, null, 1);
}

// ================= 6. O telhado sobre o rio (plongée sobre o ombro): rio, ponte de três arcos em 3/4, margem leste com as fendas em fila =================
export const ROW6 = [[34, 104], [58, 100], [82, 96], [106, 92], [130, 88], [154, 84]];   // posições (mundo) das fendas em fila na margem leste
export function rooftop(fb, t, camX, o = {}) {
  redDusk(fb, 0, 74, t, { hz: 74, dx: camX * .2 });
  const far = once('roofFar', 300, 200, f => { for (let x = 0; x < 300; x++) { const top = 70 - Math.round(vnoise(x / 26, 4) * 12); for (let y = top; y < 200; y++) f.px(x, y, y === top ? C.plum : bayer(x, y) < .35 ? C.violet : C.plum); } });
  layer(fb, far, camX * .3, 0, true);
  // margem leste (capim escurecido pelo entardecer)
  for (let y = 78; y < 128; y++) for (let x = 0; x < W; x++) { const wx = x + camX * .7; fb.px(x, y, y < 80 ? C.green : bayer(wx, y) < .3 + (y - 78) / 200 ? C.green : C.dgreen); }
  // o rio
  river(fb, 116, 180, t, { dx: camX * .85 });
  for (let x = 0; x < W; x++) { fb.px(x, 116, C.tan); fb.px(x, 117, C.dbrown); }
  // a ponte de pedra de três arcos, em 3/4, cruzando o rio
  const bx = 96 - Math.round(camX * .85), dy = (x) => Math.round((x - bx) * -.22);
  for (let x = bx - 12; x < bx + 76; x++) { const y0 = 112 + dy(x); if (x < 0 || x >= W) continue; for (let y = y0; y < y0 + 3; y++) fb.px(x, y, y === y0 ? C.stoneL : C.stone);
    for (let y = y0 + 3; y < y0 + 16; y++) { const k = mod(x - bx + 12, 29), arch = Math.hypot(k - 14.5, (y - y0 - 17) * 1.4) < 11; fb.px(x, y, arch ? (y > y0 + 12 ? C.night : C.ink) : y === y0 + 3 ? C.stoneD : bayer(x, y) < .4 ? C.stone : C.stoneD); } }
  return { bx };
}
export function roofFront(fb, t) {   // o telhado de ardósia em primeiro plano (diagonal), onde Nara se ajoelha
  for (let y = 150; y < H; y++) for (let x = 0; x < W; x++) { const edge = 150 + x * .35; if (y < edge) continue; const j = y - edge, row = Math.floor(j / 6), off = row % 2 ? 5 : 0;
    fb.px(x, y, j < 2 ? C.ink : mod(j, 6) === 5 ? C.ink : mod(x + off, 10) === 0 ? C.night : hash(Math.floor((x + off) / 10), row, 7) < .3 ? C.navy : C.dnavy); }
  fb.rect(140, 128, 10, 40, C.red); for (let y = 128; y < 168; y += 4) fb.hline(140, 149, y, C.dred); fb.rect(138, 126, 14, 3, C.ink);   // chaminé de tijolo no telhado
}
export const roofY = x => Math.round(150 + x * .35);

// ================= 7. A ponte de perfil (batalha): três arcos de pedra sobre o rio; a vila à esquerda, a margem leste à direita =================
export const DECK = 170, PIERS = [16, 62, 108, 154], ARCH_R = 21;
export function bridgeSide(fb, t, o = {}) {
  redDusk(fb, 0, 150, t, { hz: 160, dark: o.dark ?? 0 });
  // colinas do leste (fundo) e a margem
  for (let x = 0; x < W; x++) { const top = 132 - Math.round(vnoise(x / 24, 9) * 14 + Math.sin(x / 40) * 4); for (let y = top; y < 170; y++) fb.px(x, y, y === top ? C.violet : bayer(x, y) < .3 ? C.plum : C.night); }
  // a vila à esquerda (empena de ardósia e tijolo)
  for (let y = 120; y < DECK + 2; y++) for (let x = 0; x < 14; x++) fb.px(x, y, y < 130 ? (x + y) % 3 ? C.navy : C.night : mod(y, 4) === 3 ? C.dbrown : C.tan);
  // o rio
  river(fb, DECK + 6, H, t, {});
  // a ponte: tabuleiro, guarda-corpo baixo, três arcos (e o reflexo no rio)
  const fill = (x, y) => { const row = Math.floor((y - DECK) / 5), off = row % 2 ? 4 : 0, jx = mod(x + off, 11); return mod(y - DECK, 5) === 4 || jx === 0 ? C.stoneD : hash(Math.floor((x + off) / 11), row, 7) < .3 ? C.stoneL : C.stone; };
  for (let x = 4; x < 176; x++) { for (let y = DECK - 4; y < DECK; y++) fb.px(x, y, y === DECK - 4 ? C.stoneL : mod(x, 9) === 0 ? C.stoneD : C.stone);
    for (let y = DECK; y < DECK + 30; y++) { let inArch = false; for (let k = 0; k < 3; k++) { const ax = (PIERS[k] + PIERS[k + 1]) / 2; if (Math.hypot((x - ax) / ARCH_R, (y - DECK - 30) / 24) < 1) inArch = true; }
      fb.px(x, y, inArch ? T : y === DECK ? C.stoneL : fill(x, y)); } }
  for (let k = 0; k < 3; k++) { const ax = (PIERS[k] + PIERS[k + 1]) / 2; for (let a = Math.PI; a <= 2 * Math.PI; a += .02) fb.px(Math.round(ax + Math.cos(a) * ARCH_R), Math.round(DECK + 30 + Math.sin(a) * 24), C.ink); }
  for (let j = 1; j < 26; j++) for (let x = 4; x < 176; x++) { const sy = DECK + 30 - j * 1.1, c = fb.get(x + Math.round(Math.sin(j * .8 + t * 2) * .8), Math.round(sy)); if (c === T || !(c === C.stone || c === C.stoneL || c === C.stoneD)) continue; const Y = DECK + 30 + j; if (bayer(x, Y) < (1 - j / 26) * .5) fb.px(x, Y, C.slate); }
}

// ================= 8. A ponte em perspectiva (da margem oeste para o leste) sob o céu enorme =================
export const VP = { x: 90, y: 150 };
export function bridgePersp(fb, t, o = {}) {
  redDusk(fb, 0, VP.y + 4, t, { hz: VP.y + 10, dark: o.dark ?? 0 });
  for (let x = 0; x < W; x++) { const top = VP.y - 4 - Math.round(vnoise(x / 18, 3) * 8); for (let y = top; y < VP.y + 6; y++) fb.px(x, y, y === top ? C.plum : C.night); }
  river(fb, VP.y + 4, H, t, {});
  // tabuleiro (trapézio) com juntas que convergem, guarda-corpos dos dois lados
  for (let y = VP.y + 2; y < H; y++) { const v = (y - VP.y) / (H - VP.y), hw = 4 + v * 300, z = 1 / (v + .03);
    for (let x = Math.round(VP.x - hw); x <= Math.round(VP.x + hw); x++) { if (x < 0 || x >= W) continue; const u = (x - VP.x) / hw, row = Math.floor(z * 3), seam = mod(z * 3, 1) < .08 * (1 + v * 3) || mod(u * 4 + (row % 2) * .5, 1) < .03 + v * .02;
      fb.px(x, y, Math.abs(u) > .9 ? (Math.abs(u) > .97 ? C.ink : C.stoneL) : seam ? C.stoneD : bayer(x, y) < .35 ? C.stoneL : C.stone); }
    for (const sgn of [-1, 1]) { const X = Math.round(VP.x + sgn * hw), hh = Math.round(2 + v * 30); for (let k = 0; k < hh; k++) { fb.px(X, y - k, k === hh - 1 ? C.stoneL : C.stone); fb.px(X + sgn, y - k, C.stoneD); } } }
}
export const deckY = v => Math.round(VP.y + v * (H - VP.y));   // v 0 (longe) → 1 (perto)

// ================= 10. Plano geral da ponte (extremo): a ponte pequena de perfil, o céu enorme =================
export function bridgeFar(fb, t, o = {}) {
  const night = o.night ?? 0;
  if (night >= 1) nightSky(fb, 0, 200, t, 17); else redDusk(fb, 0, 200, t, { hz: 210, dark: o.dark ?? .4 });
  if (night > 0 && night < 1) { stars(fb, 0, 150, Math.round(night * 50), 17, t); }
  for (let x = 0; x < W; x++) { const top = 186 - Math.round(vnoise(x / 30, 4) * 10); for (let y = top; y < 204; y++) fb.px(x, y, y === top ? (night > .5 ? C.dnavy : C.plum) : C.night); }
  river(fb, 204, H, t, { cols: [C.night, C.dnavy], hi: C.navy });
  const x0 = 44, x1 = 136, d = 196; for (let x = x0; x <= x1; x++) { fb.px(x, d - 1, C.stoneL); fb.px(x, d, C.stone); for (let y = d + 1; y < d + 9; y++) { const k = (x - x0) % 31, inA = Math.hypot((k - 15.5) / 12, (y - d - 9) / 7) < 1 && x < x1 - 1; fb.px(x, y, inA ? T : y === d + 1 ? C.stone : C.stoneD); } }
  for (let x = x0; x <= x1; x++) for (let j = 1; j < 9; j++) { const c = fb.get(x, d + 9 - j); if (c === C.stone || c === C.stoneD) if (bayer(x, d + 9 + j) < .4) fb.px(x, d + 9 + j, C.slate); }
  for (let x = 0; x < x0 - 4; x++) for (let y = 176; y < 204; y++) { const r = Math.floor(x / 9); const top = 180 - (r % 2) * 6; if (y < top) continue; fb.px(x, y, y < top + 4 ? (night > .5 ? C.night : C.navy) : C.ink); }
  return { deck: d - 2, x0, x1 };
}

// ================= 11. A noite na ponte: plano médio (perfil, guarda-corpo) e o geral noturno com o reflexo =================
export function nightMedium(fb, t) {
  nightSky(fb, 0, 176, t, 23);
  for (let x = 0; x < W; x++) { const top = 150 - Math.round(vnoise(x / 26, 8) * 10); for (let y = top; y < 176; y++) fb.px(x, y, y === top ? C.dnavy : C.night); }
  for (let y = 178; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, mod(y - 178, 5) === 4 || mod(x + (Math.floor((y - 178) / 5) % 2) * 4, 11) === 0 ? C.night : bayer(x, y) < .3 ? C.slate : C.dnavy);
  for (let x = 0; x < W; x++) { fb.px(x, 176, C.slate); fb.px(x, 177, C.steel); }
  for (let x = 0; x < W; x++) for (let y = 182; y < 196; y++) fb.px(x, y, y === 182 ? C.steel : mod(x, 12) === 0 ? C.night : C.slate);   // guarda-corpo da frente
}
export function nightWide(fb, t) {
  nightSky(fb, 0, 184, t, 29);
  for (let x = 0; x < W; x++) { const top = 172 - Math.round(vnoise(x / 32, 2) * 9 + Math.sin(x / 50) * 3); for (let y = top; y < 188; y++) fb.px(x, y, y === top ? C.dnavy : C.night); }
  // a vila escura à esquerda (telhados de ardósia, chaminés sem fumaça)
  for (let x = 0; x < 58; x++) { const r = Math.floor(x / 14), top = 168 - (r % 2) * 8 - Math.round(Math.abs(mod(x, 14) - 7) * .8); for (let y = top; y < 190; y++) fb.px(x, y, y < top + 2 ? C.dnavy : C.ink); if (mod(x, 14) === 10) for (let y = top - 8; y < top; y++) fb.px(x, y, C.ink); }
  // o rio com o reflexo da ponte e das estrelas
  river(fb, 196, H, t, { cols: [C.night, C.dnavy], hi: C.navy });
  const d = 186, x0 = 40, x1 = 150; for (let x = x0; x <= x1; x++) { fb.px(x, d - 1, C.steel); for (let y = d; y < d + 11; y++) { const k = (x - x0) % 37, inA = Math.hypot((k - 18.5) / 15, (y - d - 11) / 9) < 1 && x < x1 - 1; fb.px(x, y, inA ? T : y === d ? C.slate : C.dnavy); } }
  for (let x = x0; x <= x1; x++) for (let j = 0; j < 11; j++) { const c = fb.get(x + Math.round(Math.sin(j + t) * .6), d + 10 - j); if (c === C.slate || c === C.dnavy) if (bayer(x, d + 12 + j) < .45 - j * .03) fb.px(x, d + 12 + j, C.navy); }
  for (let i = 0; i < 26; i++) { const X = Math.floor(hash(i, 30) * W), Y = 200 + Math.floor(hash(i, 31) * 110); if (step(t + i * .3, 2) % 5) fb.px(X, Y, C.slate); }
  return { deck: d - 1 };
}
