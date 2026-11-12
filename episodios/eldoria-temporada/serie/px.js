// px.js — motor indexado da série "A Última Chama de Eldoria" (autoral; técnica descrita no STYLE pixel-rpg §2).
// Framebuffer vertical 180×320 de índices de paleta, apresentado por tabela (índice → RGB) e escalado ×6 por vizinho mais próximo.
export const W = 180, H = 320, SCALE = 6;
export const T = 255;   // transparente

// —— Paleta da série (38 cores próprias + 4 índices protegidos do ouro da Chama) ——
const HEX = [
  '#120e1c', '#1d1a33', '#262b4d', '#2f3f73', '#3e6aa8', '#6fa3d6', '#b8d4ea', '#f4f1e6',   // 0 ink … 7 white
  '#a9adbf', '#6e7391', '#464a66',                                                          // 8 silver 9 steel 10 slate
  '#1e3b2c', '#2f6b3c', '#5ea04a', '#a3c95e',                                               // 11 dgreen 12 green 13 lgreen 14 moss
  '#3b2420', '#6b3e2a', '#a8693f', '#d9a86c',                                               // 15 dbrown 16 brown 17 tan 18 sand
  '#a8644e', '#de9d7c', '#f3cba6',                                                          // 19 skinS 20 skin 21 skinL
  '#5a1424', '#9c1f2e', '#d93a3a', '#f07a6a',                                               // 22 dred 23 red 24 hot 25 rose
  '#4a1f45', '#7a3b6e', '#1f4d57', '#3f8a8a',                                               // 26 plum 27 violet 28 teal 29 tealL
  '#e0742a', '#d9b03a', '#8c8a86', '#c4bfb4', '#4f4b4f', '#9b6a2a',                         // 30 orange 31 mustard 32 stone 33 stoneL 34 stoneD 35 bronze
  '#7d5640', '#3a2a3a',                                                                     // 36 skinD (sombras de pele escura) 37 umber
  '#b5651d', '#f2a81e', '#ffe066', '#fffbe0',                                               // 38–41 OURO DA CHAMA (protegido)
];
export const C = {
  ink: 0, night: 1, dnavy: 2, navy: 3, blue: 4, sky: 5, pale: 6, white: 7, silver: 8, steel: 9, slate: 10,
  dgreen: 11, green: 12, lgreen: 13, moss: 14, dbrown: 15, brown: 16, tan: 17, sand: 18, skinS: 19, skin: 20, skinL: 21,
  dred: 22, red: 23, hot: 24, rose: 25, plum: 26, violet: 27, teal: 28, tealL: 29, orange: 30, mustard: 31,
  stone: 32, stoneL: 33, stoneD: 34, bronze: 35, skinD: 36, umber: 37, goldD: 38, gold: 39, goldL: 40, goldW: 41,
};
export const NPAL = HEX.length;
export const PROTECT = new Set([38, 39, 40, 41]);
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const RGB = HEX.map(rgb);
export const lum = ([r, g, b]) => .299 * r + .587 * g + .114 * b;
const pack = ([r, g, b]) => (255 << 24) | (b << 16) | (g << 8) | r;
export const unpack = v => [v & 255, v >> 8 & 255, v >> 16 & 255];
export function lutFrom(fn) { const L = new Uint32Array(256); for (let i = 0; i < NPAL; i++) L[i] = pack(fn(i).map(v => Math.max(0, Math.min(255, Math.round(v))))); return L; }

// —— Tabelas (mudam a paleta inteira de uma vez; nunca alfa sobre pixels) ——
export const LUT = {};
LUT.full = lutFrom(i => RGB[i]);
// Eclipse: cada índice é levado por luminância (com gama) a uma rampa vermelha; preserva 30 % do matiz original para a leitura. O ouro não muda.
export const RED_RAMP = ['#1a070d', '#2e0b15', '#4c111d', '#701824', '#97242a', '#bd3d31', '#de6a45', '#f2a07c', '#fbd2b8'].map(rgb);
const redOf = i => { const q = Math.pow(lum(RGB[i]) / 255, .85) * (RED_RAMP.length - 1); const a = Math.floor(q), f = q - a, b = Math.min(RED_RAMP.length - 1, a + 1);
  return RED_RAMP[a].map((v, k) => v + (RED_RAMP[b][k] - v) * f); };
const ECL = RGB.map((c, i) => PROTECT.has(i) ? c : redOf(i).map((v, k) => v * .72 + c[k] * .28));
LUT.eclipse = lutFrom(i => ECL[i]);
// Degraus intermediários (4) entre a noite normal e o eclipse: troca de tabela por passos
export function eclipseStep(n) { const q = Math.max(0, Math.min(4, n)) / 4; return lutFrom(i => RGB[i].map((v, k) => v + (ECL[i][k] - v) * q)); }
export const ECLIPSE_STEPS = [0, 1, 2, 3, 4].map(eclipseStep);
// Escurecer / clarear por degraus (4 níveis), aplicados à tabela
export function darken(L, f) { const q = Math.round(Math.max(0, Math.min(1, f)) * 4) / 4, O = new Uint32Array(256);
  for (let i = 0; i < 256; i++) { const v = L[i]; if (!v) continue; O[i] = pack(unpack(v).map(x => x * (1 - q) | 0)); } return O; }
export function whiten(L, f) { const q = Math.round(Math.max(0, Math.min(1, f)) * 4) / 4, O = new Uint32Array(256);
  for (let i = 0; i < 256; i++) { const v = L[i]; if (!v) continue; O[i] = pack(unpack(v).map(x => x + (255 - x) * q | 0)); } return O; }
// Escurecer só o que não é protegido (a Chama continua brilhando quando o resto apaga)
export function darkenKeep(L, f) { const O = darken(L, f); for (const i of PROTECT) O[i] = L[i]; return O; }

// —— Luz por índice: cada índice sobe/desce um degrau da própria rampa ——
const RAMPS = [
  [0, 1, 2, 3, 4, 5, 6, 7], [0, 10, 9, 8, 7], [0, 11, 12, 13, 14], [37, 15, 16, 17, 18], [36, 19, 20, 21],
  [22, 23, 24, 25], [26, 27, 25], [28, 29, 6], [16, 35, 31, 18], [34, 32, 33, 7], [17, 30, 31], [38, 39, 40, 41],
];
export const LIGHT = new Uint8Array(256).map((_, i) => i), DARK = new Uint8Array(256).map((_, i) => i);
for (const r of RAMPS) for (let k = 0; k < r.length; k++) { if (k + 1 < r.length && LIGHT[r[k]] === r[k]) LIGHT[r[k]] = r[k + 1]; if (k > 0 && DARK[r[k]] === r[k]) DARK[r[k]] = r[k - 1]; }
// Calor da forja/brasa: verdes → marrons → ferrugem (remapeamento quente, STYLE §2), azuis → violetas
export const WARM = new Uint8Array(256).map((_, i) => i);
[[11, 15], [12, 16], [13, 17], [14, 18], [2, 26], [3, 27], [4, 27], [10, 37], [9, 36], [28, 37], [29, 19], [1, 37]].forEach(([a, b]) => WARM[a] = b);

// —— Bayer 4×4 / 8×8 ——
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + .5) / 16;
// Bayer 8×8 por recursão: M(2n) = [4M, 4M+2; 4M+3, 4M+1]
const B8 = (() => { let m = [[0]];
  for (let n = 1; n < 8; n *= 2) { const o = []; for (let y = 0; y < 2 * n; y++) { o.push([]); for (let x = 0; x < 2 * n; x++) { const v = m[y % n][x % n] * 4; o[y].push(v + [[0, 2], [3, 1]][y >= n ? 1 : 0][x >= n ? 1 : 0]); } } m = o; }
  return Float32Array.from(m.flat(), v => (v + .5) / 64); })();
export const bayer8 = (x, y) => B8[(y & 7) * 8 + (x & 7)];

// —— Utilidades determinísticas ——
export function hash(x, y = 0, z = 0) { let h = (x * 374761393 + y * 668265263 + z * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function vnoise(x, s = 0) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i, s) * (1 - u) + hash(i + 1, s) * u; }
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const lin = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
export const eo = t => 1 - (1 - t) * (1 - t);
export const eio = t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
export const mod = (n, m) => ((n % m) + m) % m;
export const step = (t, fps) => Math.floor(t * fps + 1e-6);   // quadro de sprite a N fps

// —— Framebuffer ——
export class FB {
  constructor(w = W, h = H) { this.w = w; this.h = h; this.d = new Uint8Array(w * h).fill(T); this.clip = [0, 0, w, h]; this.map = null; }
  clear(c = 0) { this.d.fill(c); }
  setClip(x0, y0, x1, y1) { this.clip = [Math.max(0, x0), Math.max(0, y0), Math.min(this.w, x1), Math.min(this.h, y1)]; }
  noClip() { this.clip = [0, 0, this.w, this.h]; }
  px(x, y, c) { x = Math.round(x); y = Math.round(y); const [cx, cy, cw, ch] = this.clip; if (x < cx || y < cy || x >= cw || y >= ch || c === T || c === undefined) return; this.d[y * this.w + x] = this.map ? this.map[c] : c; }
  get(x, y) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return T; return this.d[y * this.w + x]; }
  rect(x, y, w, h, c) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
  hline(x0, x1, y, c) { for (let x = Math.round(Math.min(x0, x1)); x <= Math.round(Math.max(x0, x1)); x++) this.px(x, y, c); }
  vline(x, y0, y1, c) { for (let y = Math.round(Math.min(y0, y1)); y <= Math.round(Math.max(y0, y1)); y++) this.px(x, y, c); }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (let n = 0; n < 2000; n++) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }
  disc(cx, cy, r, c) { for (let y = Math.floor(-r); y <= Math.ceil(r); y++) for (let x = Math.floor(-r); x <= Math.ceil(r); x++) if (x * x + y * y <= r * r + r * .6) this.px(cx + x, cy + y, c); }
  ellipse(cx, cy, rx, ry, c) { for (let y = Math.floor(-ry); y <= Math.ceil(ry); y++) for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) if ((x * x) / (rx * rx + .3) + (y * y) / (ry * ry + .3) <= 1) this.px(cx + x, cy + y, c); }
  // preenchimento pontilhado: f(x,y) 0..1 escolhe entre a/b pelo Bayer
  dither(x0, y0, w, h, f, a, b) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y, v = f(X, Y); if (v === null) continue; this.px(X, Y, bayer(X, Y) < v ? b : a); } }
  gradV(x0, y0, w, h, cols, yoff = 0) {
    const n = cols.length - 1;
    for (let y = 0; y < h; y++) { const v = y / Math.max(1, h - 1) * n, b = Math.min(n - 1, Math.floor(v)), f = v - b;
      for (let x = 0; x < w; x++) this.px(x0 + x, y0 + y, cols[bayer(x0 + x, y0 + y + yoff) < f ? b + 1 : b]); }
  }
  blit(src, dx, dy, flip = false, map = null) {
    dx = Math.round(dx); dy = Math.round(dy);
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      let c = src.d[y * src.w + (flip ? src.w - 1 - x : x)]; if (c === T) continue;
      if (map) { c = map[c]; if (c === undefined || c === T) continue; }
      this.px(dx + x, dy + y, c);
    }
  }
  // remapeia por tabela os pixels dentro de uma máscara (luz por índice)
  remap(x0, y0, w, h, table, f = null) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) continue; if (f && !f(x, y)) continue; const i = y * this.w + x, c = this.d[i]; if (c !== T) this.d[i] = table[c]; } }
  // anel de luz pontilhado: dentro de r0 → LIGHT², até r1 → LIGHT por Bayer
  glow(cx, cy, r0, r1, L1 = LIGHT, L2 = null, sy = 1) {
    const R = Math.ceil(r1); for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const X = Math.round(cx + x), Y = Math.round(cy + y); if (X < 0 || Y < 0 || X >= this.w || Y >= this.h) continue;
      const d = Math.hypot(x, y / sy); if (d > r1) continue; const i = Y * this.w + X, c = this.d[i]; if (c === T) continue;
      const v = 1 - (d - r0) / (r1 - r0);
      if (d <= r0) this.d[i] = (L2 || L1)[L1[c]]; else if (bayer(X, Y) < v) this.d[i] = L1[c];
    }
  }
}
export function sprFromRows(rows, map) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length)), d = new Uint8Array(w * h).fill(T);
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch === '.' || ch === ' ') continue; const c = map[ch]; if (c === undefined) throw new Error('caractere de sprite ' + ch); d[y * w + x] = c; } });
  return { w, h, d };
}
// contorno de 1 px em tinta ao redor dos pixels opacos (4 vizinhos)
export function outline(s, c = C.ink) {
  const o = { w: s.w + 2, h: s.h + 2, d: new Uint8Array((s.w + 2) * (s.h + 2)).fill(T) };
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) o.d[(y + 1) * o.w + x + 1] = s.d[y * s.w + x];
  const src = o.d.slice();
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { if (src[y * o.w + x] !== T) continue;
    const n = (xx, yy) => xx >= 0 && yy >= 0 && xx < o.w && yy < o.h && src[yy * o.w + xx] !== T && src[yy * o.w + xx] !== c;
    if (n(x - 1, y) || n(x + 1, y) || n(x, y - 1) || n(x, y + 1)) o.d[y * o.w + x] = c; }
  return o;
}

// —— Saída: índice → RGB (uma tabela, ou duas com escolha por pixel) → ×6 ——
export function makeOut(canvas) {
  const lo = document.createElement('canvas'); lo.width = W; lo.height = H;
  const g = lo.getContext('2d'); const img = g.createImageData(W, H); const u32 = new Uint32Array(img.data.buffer);
  const o = canvas.getContext('2d'); o.imageSmoothingEnabled = false;
  return {
    lo, u32,
    present(fb, lut, lutB = null, pick = null) {
      const d = fb.d;
      if (!lutB) for (let i = 0; i < d.length; i++) u32[i] = lut[d[i] === T ? 0 : d[i]];
      else for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) u32[i] = (pick(x, y) ? lutB : lut)[d[i] === T ? 0 : d[i]];
      g.putImageData(img, 0, 0);
    },
    post(fn) { fn(u32); g.putImageData(img, 0, 0); },
    show() { o.imageSmoothingEnabled = false; o.drawImage(lo, 0, 0, W * SCALE, H * SCALE); },
  };
}
// mosaico em RGB: blocos de n px alinhados ao centro (cx, cy)
export function mosaic(u32, n, cx = W / 2, cy = H / 2) {
  n = Math.round(n); if (n <= 1) return; const src = u32.slice(); const ox = mod(Math.round(cx), n), oy = mod(Math.round(cy), n);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const bx = clamp(Math.floor((x - ox) / n) * n + ox, 0, W - 1), by = clamp(Math.floor((y - oy) / n) * n + oy, 0, H - 1); u32[y * W + x] = src[by * W + bx]; }
}
// redemoinho de encontro: torção polar crescente + mosaico + dissolução Bayer para branco
export function swirl(u32, s) {
  if (s <= 0) return; const src = u32.slice(), cx = W / 2, cy = H / 2, R = Math.hypot(cx, cy);
  const tw = Math.pow(s, 1.6) * 9, white = pack([255, 255, 255]), wv = ss(.45, 1, s);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + tw * (1 - r / R);
    const sx = clamp(Math.round(cx + Math.cos(a) * r), 0, W - 1), sy = clamp(Math.round(cy + Math.sin(a) * r), 0, H - 1);
    u32[y * W + x] = bayer(x, y) < wv ? white : src[sy * W + sx];
  }
  mosaic(u32, 1 + Math.floor(s * 6));
}
