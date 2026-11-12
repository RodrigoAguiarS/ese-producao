// Motor indexado da série (180x320, ampliado x6 até 1080x1920). Original: framebuffer de índices, LUTs de paleta, dither Bayer, mosaico.
export const W = 180, H = 320, SCALE = 6;

// ENDESGA-32 (paleta livre) + duplicatas protegidas (32..35). Protegidas: 18, 29, 32..35 — nenhuma tabela as altera.
export const HEX = ['#be4a2f', '#d77643', '#ead4aa', '#e4a672', '#b86f50', '#733e39', '#3e2731', '#a22633', '#e43b44', '#f77622', '#feae34', '#fee761',
  '#63c74d', '#3e8948', '#265c42', '#193c3e', '#124e89', '#0099db', '#2ce8f5', '#ffffff', '#c0cbdc', '#8b9bb4', '#5a6988', '#3a4466',
  '#262b44', '#181425', '#ff0044', '#68386c', '#b55088', '#f6757a', '#e8b796', '#c28569',
  '#c9475a', '#ffb0a8', '#1aa3c4', '#b4fbff'];
export const RGB = HEX.map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
export const C = { rust: 0, orange: 1, sand: 2, tan: 3, clay: 4, brown: 5, dbrown: 6, crimson: 7, red: 8, amber: 9, gold: 10, yellow: 11,
  green: 12, mgreen: 13, dgreen: 14, teal: 15, blue: 16, sky: 17, cyan: 18, white: 19, silver: 20, steel: 21, slate: 22, nslate: 23,
  night: 24, ink: 25, hotred: 26, plum: 27, magenta: 28, coral: 29, skin: 30, skin2: 31, coral2: 32, coral3: 33, cyan2: 34, cyan3: 35 };
export const PROTECTED = new Set([18, 29, 32, 33, 34, 35]);
export const T = 255;   // índice transparente de sprites

const dist = (a, b) => { const rm = (a[0] + b[0]) / 2, dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db; };
const lum = c => (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
const clamp8 = v => Math.max(0, Math.min(255, v));

// Tabelas índice -> índice. Protegidos mapeiam para si mesmos; o resto vai ao índice mais próximo da cor transformada.
function lutFrom(fn, allowed) {
  const pool = [...Array(32).keys()].filter(i => !allowed || allowed.includes(i));
  const out = new Uint8Array(36);
  for (let i = 0; i < 36; i++) {
    if (PROTECTED.has(i) || i >= 32) { out[i] = i; continue; }
    const c = fn(RGB[i], i); let best = pool[0], bd = 1e18;
    for (const j of pool) { const d = dist(c, RGB[j]); if (d < bd) { bd = d; best = j; } }
    out[i] = best;
  }
  return out;
}
const NOT_PROT = [...Array(32).keys()].filter(i => !PROTECTED.has(i));
export function makeLUTs() {
  const L = {};
  L.dia = Uint8Array.from({ length: 36 }, (_, i) => i);
  L.tarde = lutFrom(c => [clamp8(c[0] * 1.04 + 8), clamp8(c[1] * .97 + 3), clamp8(c[2] * .86)], NOT_PROT);
  L.poente = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * 1.08 + 26 * l), clamp8(c[1] * .78 + 10 * l), clamp8(c[2] * .66 + 22 * (1 - l) + 8)]; }, NOT_PROT);
  L.noite = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * .36 + 6), clamp8(c[1] * .45 + 8), clamp8(c[2] * .72 + 26 * (1 - l) + 10)]; }, NOT_PROT);
  L.luar = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * .62 + 8), clamp8(c[1] * .7 + 14), clamp8(c[2] * .9 + 22 * (1 - l) + 16)]; }, NOT_PROT);
  L.lit = lutFrom(c => [clamp8(c[0] * .9 + 8), clamp8(c[1] * .86 + 8), clamp8(c[2] * .94 + 14)], NOT_PROT);
  L.noiteQuarto = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * .52 + 14 * l), clamp8(c[1] * .5 + 7), clamp8(c[2] * .66 + 20 * (1 - l) + 8)]; }, NOT_PROT);
  // colapso por degraus: subconjuntos que mantêm tons quentes (laranja, rosa, ameixa), mapeados por luminância com gama
  const S16 = [25, 24, 23, 22, 21, 20, 19, 8, 9, 11, 2, 5, 16, 17, 13, 27];
  const S8 = [25, 23, 21, 19, 8, 11, 5, 17];
  const S4 = [25, 22, 21, 19];
  L.colapso1 = lutFrom(c => c, S16);
  L.colapso2 = lutFrom(c => c, S8);
  L.colapso3 = lutFrom(c => { const l = Math.pow(lum(c), .8); return [l * 255, l * 255, l * 255]; }, S4);
  L.faded = lutFrom(c => { const l = Math.pow(lum(c), .8); const q = Math.round(l * 6) / 6; return [q * 195 + 14, q * 200 + 13, q * 214 + 23]; }, [25, 24, 23, 22, 21, 20, 19]);
  L.glitch = lutFrom(c => [255 - c[0], 255 - c[1], 255 - c[2]], NOT_PROT);
  // Parte 2: chuva no quarto (dois degraus, mais frios e escuros) e pré-alvorada (lilás/rosado frio)
  L.chuva1 = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * .52 + 6), clamp8(c[1] * .56 + 9), clamp8(c[2] * .78 + 22 * (1 - l) + 10)]; }, NOT_PROT);
  L.chuva2 = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * .44 + 4), clamp8(c[1] * .48 + 8), clamp8(c[2] * .72 + 20 * (1 - l) + 10)]; }, NOT_PROT);
  L.alvorada1 = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * .55 + 22 * l + 8), clamp8(c[1] * .58 + 14 * l + 10), clamp8(c[2] * .82 + 30 * (1 - l) + 22)]; }, NOT_PROT);
  L.alvorada2 = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * .72 + 34 * l + 14), clamp8(c[1] * .66 + 16 * l + 10), clamp8(c[2] * .80 + 26 * (1 - l) + 20)]; }, NOT_PROT);
  // Parte 3: manhã no quarto e luz suave de rua (protegidas intactas)
  L.manhaQuarto = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * 1.2 + 38 * (1 - l) + 16), clamp8(c[1] * 1.14 + 30 * (1 - l) + 8), clamp8(c[2] * .95 + 12 * (1 - l) + 4)]; }, NOT_PROT);
  L.manhaSuave = lutFrom(c => { const l = lum(c); return [clamp8(c[0] * 1.04 + 10 * l + 4), clamp8(c[1] * 1.0 + 6 * l + 3), clamp8(c[2] * .92 + 4)]; }, NOT_PROT);
  return L;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];

export class FB {
  constructor(w = W, h = H, fill = 0) { this.w = w; this.h = h; this.d = new Uint8Array(w * h).fill(fill); }
  clear(c) { this.d.fill(c); }
  px(x, y, c) { x |= 0; y |= 0; if (c === T || x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.d[y * this.w + x] = c; }
  get(x, y) { return (x < 0 || y < 0 || x >= this.w || y >= this.h) ? T : this.d[y * this.w + x]; }
  rect(x, y, w, h, c) { x |= 0; y |= 0; w |= 0; h |= 0; const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
    if (x1 <= x0) return;   // retângulo inteiramente fora (à esquerda): sem isso, fill() com índice final negativo pinta o quadro todo
    for (let j = y0; j < y1; j++) this.d.fill(c, j * this.w + x0, j * this.w + x1); }
  hl(x, y, w, c) { this.rect(x, y, w, 1, c); }
  vl(x, y, h, c) { this.rect(x, y, 1, h, c); }
  frame(x, y, w, h, c) { this.hl(x, y, w, c); this.hl(x, y + h - 1, w, c); this.vl(x, y, h, c); this.vl(x + w - 1, y, h, c); }
  line(x0, y0, x1, y1, c) { x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
    for (;;) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  disc(cx, cy, r, c) { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .6) this.px(cx + x, cy + y, c); }
  ell(cx, cy, rx, ry, c) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + .5) + (y * y) / (ry * ry + .5) <= 1) this.px(cx + x, cy + y, c); }
  tri(x0, y0, x1, y1, x2, y2, c) { const ys = [y0, y1, y2], mn = Math.min(...ys) | 0, mx = Math.max(...ys) | 0;
    for (let y = mn; y <= mx; y++) { const xs = []; const E = [[x0, y0, x1, y1], [x1, y1, x2, y2], [x2, y2, x0, y0]];
      for (const [ax, ay, bx, by] of E) if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      if (xs.length >= 2) { const a = Math.round(Math.min(...xs)), b = Math.round(Math.max(...xs)); this.hl(a, y, b - a + 1, c); } } }
  // dither Bayer entre duas cores; level 0..16 (16 = só a)
  dith(x, y, w, h, a, b, level) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, bayer(x + i, y + j) < level ? a : b); }
  // gradiente vertical por faixas com dither entre faixas vizinhas
  vgrad(x, y, w, h, cols) { const n = cols.length;
    for (let j = 0; j < h; j++) { const f = j / Math.max(1, h - 1) * (n - 1), k = Math.min(n - 2, Math.floor(f)), fr = f - k;
      for (let i = 0; i < w; i++) this.px(x + i, y + j, bayer(x + i, y + j) < (1 - fr) * 16 ? cols[k] : cols[k + 1]); } }
  blit(s, x, y, flip = false, lut = null) { x |= 0; y |= 0;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.d[j * s.w + (flip ? s.w - 1 - i : i)]; if (c !== T) this.px(x + i, y + j, lut ? lut[c] : c); } }
  // copia uma região do próprio quadro (para mosaico/zoom)
  copy() { const f = new FB(this.w, this.h); f.d.set(this.d); return f; }
}

export function sprite(w, h, fn) { const s = new FB(w, h, T); fn(s); return s; }
export function outlined(s, ink = 25) {
  const o = new FB(s.w + 2, s.h + 2, T);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[y * s.w + x] !== T)
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (o.get(x + 1 + dx, y + 1 + dy) === T) o.px(x + 1 + dx, y + 1 + dy, ink); }
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.d[y * s.w + x]; if (c !== T) o.px(x + 1, y + 1, c); }
  return o;
}

// mosaico: cada bloco recebe o índice do pixel central (sem misturar cores)
export function mosaic(fb, b) { if (b <= 1) return; const src = fb.copy();
  for (let y = 0; y < fb.h; y += b) for (let x = 0; x < fb.w; x += b) { const c = src.get(Math.min(fb.w - 1, x + (b >> 1)), Math.min(fb.h - 1, y + (b >> 1))); fb.rect(x, y, b, b, c); } }

// dissolução Bayer para uma cor (0..1)
export function dissolve(fb, k, color) { const lv = Math.round(k * 16); if (lv <= 0) return;
  for (let y = 0; y < fb.h; y++) for (let x = 0; x < fb.w; x++) if (bayer(x, y) < lv) fb.d[y * fb.w + x] = color; }

// zoom inteiro de uma região do quadro para o quadro todo (nearest)
export function zoomRegion(fb, x0, y0, w, h) { const src = fb.copy();
  for (let y = 0; y < fb.h; y++) for (let x = 0; x < fb.w; x++) fb.d[y * fb.w + x] = src.get(x0 + Math.floor(x * w / fb.w), y0 + Math.floor(y * h / fb.h)); }

// apresenta o framebuffer em um canvas 1080x1920 (x6 exato) passando pela LUT índice->índice->RGB
const off = typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: W, height: H }) : null;
const offCtx = off && off.getContext('2d');
const imgData = offCtx && offCtx.createImageData(W, H);
export function present(fb, lut, ctx) {
  const d = imgData.data;
  for (let i = 0; i < W * H; i++) { const c = RGB[lut[fb.d[i]]]; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; }
  offCtx.putImageData(imgData, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(off, 0, 0, W * SCALE, H * SCALE);
}
export function applyLUT(fb, x, y, w, h, lut) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const c = fb.get(i, j); if (c !== T) fb.px(i, j, lut[c]); } }
// expande uma miniatura do quadro `content` (retângulo `from`) até o quadro todo, com mosaico decrescente; k 0..1
export function expandInto(fb, content, from, k) {
  const e = k * k * (3 - 2 * k);
  const to = { x: 0, y: 0, w: fb.w, h: fb.h };
  const r = { x: Math.round(from.x + (to.x - from.x) * e), y: Math.round(from.y + (to.y - from.y) * e), w: Math.round(from.w + (to.w - from.w) * e), h: Math.round(from.h + (to.h - from.h) * e) };
  const tmp = new FB(r.w, r.h);
  for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) tmp.d[j * r.w + i] = content.get(Math.floor(i * content.w / r.w), Math.floor(j * content.h / r.h));
  const b = Math.max(1, Math.round(10 * (1 - k)) + 1);
  if (b > 1) mosaic(tmp, b);
  for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) fb.px(r.x + i, r.y + j, tmp.d[j * r.w + i]);
  return r;
}
export const ease = { o: t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), io: t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); } };
export const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const mod = (n, m) => ((n % m) + m) % m;

// redemoinho de encontro (STYLE §5): torção polar crescente + mosaico + dissolução Bayer para branco; k 0..1 (determinístico, nearest)
export function swirl(fb, k, cx = 90, cy = 150) {
  if (k <= 0) return;
  const src = fb.copy(), twist = k * 6.2, R = 210;
  for (let y = 0; y < fb.h; y++) for (let x = 0; x < fb.w; x++) {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + twist * Math.pow(Math.max(0, 1 - r / R), 1.6);
    const g = src.get(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r));
    fb.d[y * fb.w + x] = g === T ? 25 : g;
  }
  mosaic(fb, [1, 2, 2, 4, 4, 8, 8][Math.min(6, Math.floor(k * 7))]);
  dissolve(fb, Math.max(0, (k - .5) / .5), 19);
}


// varredura de dither (inundação de paleta): k 0..1; pixels cobertos pela frente de onda vêm de `b`, os demais ficam em `a` (nearest, sem mistura)
export function wave(a, b, k, cx, cy, R = 240) {
  const out = a.copy(), front = k * (R + 40);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
    const d = Math.hypot(x - cx, (y - cy) * .8), edge = front - d;      // edge > 0: já inundado; faixa de 28 px com dither
    if (edge >= 28 || (edge > 0 && bayer(x, y) < Math.floor(edge / 28 * 16))) out.d[y * out.w + x] = b.d[y * b.w + x];
  }
  return out;
}
