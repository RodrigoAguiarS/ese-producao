// Motor de prancha cianótipo: papel procedural ancorado em coordenadas da folha, tinta branco-azulada com larguras = folha × zoom^0.65,
// desenho em ordem (draw-on por comprimento de arco, ponta luminosa), texto letrado da esquerda para a direita, cotas, balões, hachuras,
// oclusão por "apagar" a tinta (ordem do pintor), carimbo e notas de desenho. Tudo é função pura de (t, câmera): determinístico.
import { clamp, lerp, mulberry, TAU } from '/core/lib.js';

export const W = 1080, H = 1920, INK = '#E7F0F9', TABLE = '#0D1116';
export const SHEET = { w: 3200, h: 5250 };
const FONT = 'Architects', TECH = 'B612';

function noise2(seed) {
  const r = mulberry(seed), N = 256, g = new Float32Array(N * N);
  for (let i = 0; i < g.length; i++) g[i] = r();
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = g[((yi & 255) << 8) | (xi & 255)], b = g[((yi & 255) << 8) | ((xi + 1) & 255)], c = g[(((yi + 1) & 255) << 8) | (xi & 255)], d = g[(((yi + 1) & 255) << 8) | ((xi + 1) & 255)];
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  };
}
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export class Engine {
  constructor(canvas) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.ink = mk(W, H); this.ictx = this.ink.getContext('2d');
    this.cam = { x: 0, y: 0, z: 1 }; this.texts = []; this.nibs = []; this.glows = []; this.lights = 1;
    this.buildPaper();
  }

  buildPaper() {
    // base: fbm entre dois azuis da Prússia, estrias de revestimento e bordas esbranquiçadas (1 px = 5 unidades da folha)
    const BW = 640, BH = 1050, base = mk(BW, BH), bx = base.getContext('2d'), img = bx.createImageData(BW, BH);
    const n1 = noise2(11), n2 = noise2(23), n3 = noise2(37);
    const c0 = [0x18, 0x33, 0x6B], c1 = [0x2A, 0x58, 0xA6], c2 = [0x3A, 0x6D, 0xA8];
    for (let j = 0; j < BH; j++) for (let i = 0; i < BW; i++) {
      const x = i * 5, y = j * 5;
      let f = .5 * n1(x / 700, y / 700) + .3 * n1(x / 260 + 9, y / 260 + 4) + .2 * n1(x / 90 + 3, y / 90 + 7);
      f += .22 * (n2(x / 38, y / 1900) - .5) + .12 * (n3(x / 1700, y / 52) - .5);      // estrias do pincel de revestimento
      f = clamp(f * 1.12 - .06, 0, 1);
      const ed = Math.min(x, y, SHEET.w - x, SHEET.h - y), bl = clamp(1 - ed / 70, 0, 1) ** 2 * .55;
      const o = (j * BW + i) * 4;
      for (let k = 0; k < 3; k++) { let v = lerp(c0[k], c1[k], f); v = lerp(v, c2[k], bl); img.data[o + k] = v; }
      img.data[o + 3] = 255;
    }
    bx.putImageData(img, 0, 0); this.base = base;
    // grão: pontos escuros e claros + fibras curtas (ladrilho de 512 px = 560 unidades)
    const g = mk(512, 512), gx = g.getContext('2d'), r = mulberry(5), gimg = gx.createImageData(512, 512);
    for (let i = 0; i < 512 * 512; i++) { const v = r(); const o = i * 4; if (v > .5) { gimg.data[o] = gimg.data[o + 1] = gimg.data[o + 2] = 255; gimg.data[o + 3] = (v - .5) * 26; } else { gimg.data[o] = 4; gimg.data[o + 1] = 14; gimg.data[o + 2] = 40; gimg.data[o + 3] = (.5 - v) * 34; } }
    gx.putImageData(gimg, 0, 0);
    gx.lineWidth = 1;
    for (let i = 0; i < 260; i++) {
      const x = r() * 512, y = r() * 512, a = r() * TAU, l = 6 + r() * 16, bright = r() > .45;
      gx.strokeStyle = bright ? 'rgba(220,235,255,.07)' : 'rgba(5,15,45,.10)';
      gx.beginPath(); gx.moveTo(x, y); gx.quadraticCurveTo(x + Math.cos(a + .6) * l * .5, y + Math.sin(a + .6) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); gx.stroke();
    }
    this.grainTile = g; this.grainPat = this.ctx.createPattern(g, 'repeat');
    this.inkPat = this.ictx.createPattern(g, 'repeat');
    // pano da mesa: trama discreta
    const t = mk(256, 256), tx = t.getContext('2d'), tr = mulberry(77);
    tx.fillStyle = '#12161c'; tx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4000; i++) { tx.fillStyle = tr() > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.12)'; tx.fillRect(tr() * 256, tr() * 256, 1 + tr() * 2, 1); }
    for (let i = 0; i < 256; i += 4) { tx.fillStyle = 'rgba(255,255,255,.012)'; tx.fillRect(0, i, 256, 1); tx.fillRect(i, 0, 1, 256); }
    this.tablePat = this.ctx.createPattern(t, 'repeat');
    // carimbo: moldura dupla + texto, com erosão de tinta (desenhado uma vez)
    this.stampImg = this.makeStamp('MITO');
  }

  makeStamp(word) {
    const w = 720, h = 360, c = mk(w, h), x = c.getContext('2d'), r = mulberry(404);
    x.strokeStyle = '#C8372D'; x.fillStyle = '#C8372D'; x.lineJoin = 'round';
    x.lineWidth = 16; x.strokeRect(20, 20, w - 40, h - 40); x.lineWidth = 5; x.strokeRect(46, 46, w - 92, h - 92);
    x.font = `700 230px ${TECH}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(word, w / 2, h / 2 + 8);
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(0,0,0,${.2 + r() * .8})`; const s = .8 + r() * 3.4; x.fillRect(r() * w, r() * h, s, s * (.5 + r())); }
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(0,0,0,.9)'; x.beginPath(); x.arc(r() * w, r() * h, 2 + r() * 7, 0, TAU); x.fill(); }
    return c;
  }

  // ------------------------------------------------------------------ quadro
  S(x, y) { const c = this.cam; return [(x - c.x) * c.z + W / 2, (y - c.y) * c.z + H / 2]; }
  wt(w) { return w * Math.pow(this.cam.z, .65); }
  visible(x0, y0, x1, y1, m = 60) { const [a, b] = this.S(x0, y0), [c, d] = this.S(x1, y1); return !(Math.max(a, c) < -m || Math.min(a, c) > W + m || Math.max(b, d) < -m || Math.min(b, d) > H + m); }

  begin(cam) {
    this.cam = cam; this.texts = []; this.nibs = []; this.glows = [];
    this.ictx.setTransform(1, 0, 0, 1, 0, 0); this.ictx.clearRect(0, 0, W, H);
    this.drawPaper(cam);
  }

  drawPaper(cam) {
    const c = this.ctx, z = cam.z, [x0, y0] = this.S(0, 0), w = SHEET.w * z, h = SHEET.h * z;
    c.save(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none';
    c.fillStyle = TABLE; c.fillRect(0, 0, W, H);
    this.tablePat.setTransform(new DOMMatrix([1.6 * z, 0, 0, 1.6 * z, x0, y0])); c.fillStyle = this.tablePat; c.fillRect(0, 0, W, H);
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 46 * z; c.shadowOffsetX = 10 * z; c.shadowOffsetY = 18 * z; c.fillStyle = '#071033'; c.fillRect(x0, y0, w, h); c.restore();
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(this.base, x0, y0, w, h);
    const k = z * 1.1; this.grainPat.setTransform(new DOMMatrix([k, 0, 0, k, x0, y0])); c.fillStyle = this.grainPat; c.fillRect(Math.max(0, x0), Math.max(0, y0), Math.min(W, x0 + w) - Math.max(0, x0), Math.min(H, y0 + h) - Math.max(0, y0));
    // vincos de dobra em 3 × 3 (borda clara, borda escura, esbranquiçado)
    c.lineCap = 'butt';
    const folds = [[1100, 'v'], [2100, 'v'], [330 + 1600, 'h'], [330 + 3200, 'h']];
    for (const [pos, dir] of folds) {
      const p = dir === 'v' ? this.S(pos, 0) : this.S(0, pos), q = dir === 'v' ? this.S(pos, SHEET.h) : this.S(SHEET.w, pos);
      const off = [[0, 'rgba(255,255,255,.07)', 7 * z], [2.2 * z, 'rgba(0,10,40,.28)', 3.2 * z], [-2.5 * z, 'rgba(210,230,255,.12)', 2.2 * z]];
      for (const [o, col, lw] of off) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); if (dir === 'v') { c.moveTo(p[0] + o, p[1]); c.lineTo(q[0] + o, q[1]); } else { c.moveTo(p[0], p[1] + o); c.lineTo(q[0], q[1] + o); } c.stroke(); }
    }
    c.restore();
  }

  // ------------------------------------------------------------------ primitivas de tinta
  line(pts, o = {}) {
    const { w = 2, p = 1, a = 1, dash = null, nib = false, col = INK, cap = 'round', dashOffset = 0 } = o;
    if (p <= 0 || a <= 0 || pts.length < 2) return;
    const sp = pts.map(q => this.S(q[0], q[1]));
    let mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
    for (const q of sp) { if (q[0] < mnx) mnx = q[0]; if (q[0] > mxx) mxx = q[0]; if (q[1] < mny) mny = q[1]; if (q[1] > mxy) mxy = q[1]; }
    if (mxx < -40 || mnx > W + 40 || mxy < -40 || mny > H + 40) return;
    let tot = 0; const cum = [0];
    for (let i = 1; i < sp.length; i++) { tot += Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]); cum.push(tot); }
    const target = tot * clamp(p, 0, 1), c = this.ictx;
    c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = this.wt(w); c.lineCap = cap; c.lineJoin = 'round';
    c.setLineDash(dash ? dash.map(d => d * this.cam.z) : []); c.lineDashOffset = dashOffset * this.cam.z;
    c.beginPath(); c.moveTo(sp[0][0], sp[0][1]);
    let head = sp[0];
    for (let i = 1; i < sp.length; i++) {
      if (cum[i] <= target) { c.lineTo(sp[i][0], sp[i][1]); head = sp[i]; }
      else { const u = (target - cum[i - 1]) / Math.max(1e-9, cum[i] - cum[i - 1]); head = [lerp(sp[i - 1][0], sp[i][0], u), lerp(sp[i - 1][1], sp[i][1], u)]; c.lineTo(head[0], head[1]); break; }
    }
    c.stroke(); c.restore();
    if (nib && p > 0 && p < 1) this.nibs.push(head);
  }

  arcPts(cx, cy, rx, ry, a0 = 0, a1 = TAU, rot = 0, nmin = 24) {
    const r = Math.max(rx, ry) * this.cam.z, n = clamp(Math.round(r * .55), nmin, 220), pts = [], cr = Math.cos(rot), sr = Math.sin(rot);
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), x = Math.cos(a) * rx, y = Math.sin(a) * ry; pts.push([cx + x * cr - y * sr, cy + x * sr + y * cr]); }
    return pts;
  }
  circle(cx, cy, r, o = {}) { this.line(this.arcPts(cx, cy, r, r, o.a0 ?? -Math.PI / 2, (o.a0 ?? -Math.PI / 2) + (o.sweep ?? TAU)), o); }
  ellipse(cx, cy, rx, ry, rot = 0, o = {}) { this.line(this.arcPts(cx, cy, rx, ry, o.a0 ?? 0, (o.a0 ?? 0) + (o.sweep ?? TAU), rot), o); }
  rect(x, y, w, h, o = {}) { this.line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], o); }
  dot(x, y, r, o = {}) {
    const { a = 1, col = INK } = o, [sx, sy] = this.S(x, y), c = this.ictx; if (sx < -30 || sx > W + 30 || sy < -30 || sy > H + 30) return;
    c.save(); c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(sx, sy, Math.max(.8, r * Math.pow(this.cam.z, .65)), 0, TAU); c.fill(); c.restore();
  }
  /** apaga a tinta dentro do polígono: oclusão pela ordem do pintor (o sólido é preenchido com "papel" antes do contorno) */
  erase(pts, a = 1) {
    const c = this.ictx; c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = a; c.beginPath();
    pts.forEach((q, i) => { const [x, y] = this.S(q[0], q[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill(); c.restore();
  }
  eraseCircle(cx, cy, r, a = 1) { this.erase(this.arcPts(cx, cy, r, r, 0, TAU), a); }
  /** hachura a 45° (ou ângulo dado) dentro de um polígono/círculo, com draw-on por faixas */
  hatch(clipPts, bbox, angle = Math.PI / 4, gap = 11, o = {}) {
    const { w = .9, p = 1, a = .85 } = o; if (p <= 0) return;
    const c = this.ictx; c.save(); c.beginPath();
    clipPts.forEach((q, i) => { const [x, y] = this.S(q[0], q[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.clip();
    const [x0, y0, x1, y1] = bbox, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, n = Math.ceil(2 * R / gap), ca = Math.cos(angle), sa = Math.sin(angle);
    const upto = Math.floor(n * clamp(p, 0, 1));
    c.globalAlpha = a; c.strokeStyle = INK; c.lineWidth = this.wt(w); c.setLineDash([]); c.beginPath();
    for (let i = 0; i < upto; i++) {
      const d = -R + i * gap, px = cx - sa * d, py = cy + ca * d, [ax, ay] = this.S(px - ca * R, py - sa * R), [bx, by] = this.S(px + ca * R, py + sa * R);
      c.moveTo(ax, ay); c.lineTo(bx, by);
    }
    c.stroke(); c.restore();
  }
  arrowHead(x, y, ang, len = 24, o = {}) {
    const { a = 1, w = 1.6 } = o, k = .36;
    this.line([[x - Math.cos(ang - k) * len, y - Math.sin(ang - k) * len], [x, y], [x - Math.cos(ang + k) * len, y - Math.sin(ang + k) * len]], { w, a });
  }
  arrow(x0, y0, x1, y1, o = {}) {
    const p = o.p ?? 1; this.line([[x0, y0], [x1, y1]], { ...o, w: o.w ?? 1.6 });
    if (p >= 1) this.arrowHead(x1, y1, Math.atan2(y1 - y0, x1 - x0), o.head ?? 24, { a: o.a ?? 1, w: o.w ?? 1.6 });
  }

  // ------------------------------------------------------------------ texto
  text(str, x, y, size, o = {}) {
    const { p = 1, a = 1, font = FONT, weight = 400, align = 'l', col = INK, id = null, report = true } = o;
    if (p <= 0 || a <= 0) return null;
    const c = this.ictx, px = size * this.cam.z; if (px < 3) return null;
    c.save(); c.font = `${weight} ${px}px ${font}`; c.textBaseline = 'alphabetic';
    const w = c.measureText(str).width; let [sx, sy] = this.S(x, y);
    if (align === 'c') sx -= w / 2; else if (align === 'r') sx -= w;
    const n = str.length, f = clamp(p, 0, 1) * n, k = Math.floor(f), part = str.slice(0, k);
    c.fillStyle = col; c.globalAlpha = a; c.fillText(part, sx, sy);
    if (k < n) { const pw = c.measureText(part).width; c.globalAlpha = a * (f - k); c.fillText(str[k], sx + pw, sy); this.nibs.push([sx + pw + c.measureText(str[k]).width, sy - px * .3]); }
    c.restore();
    const box = { x0: sx, y0: sy - px * .82, x1: sx + w, y1: sy + px * .28 };
    if (report && p >= 1 && a >= .6 && box.x0 >= 2 && box.x1 <= W - 2 && box.y0 >= 2 && box.y1 <= H - 2) this.texts.push({ id: id || str, text: str, x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 });
    return { ...box, w };
  }
  /** texto em várias linhas (cada linha letrada em sequência) */
  paragraph(lines, x, y, size, lh, o = {}) {
    const { p = 1 } = o, n = lines.length; lines.forEach((ln, i) => this.text(ln, x, y + i * lh, size, { ...o, p: clamp(p * n - i, 0, 1), id: (o.id || 'par') + ':' + i }));
  }

  /** cota: linha deslocada com setas, linhas de chamada e rótulo central */
  dim(p1, p2, off, label, o = {}) {
    const { p = 1, size = 30, w = 1.25 } = o, dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ang = Math.atan2(dy, dx);
    const a = [p1[0] + nx * off, p1[1] + ny * off], b = [p2[0] + nx * off, p2[1] + ny * off], e = Math.sign(off) * 14;
    this.line([[p1[0] + nx * 8 * Math.sign(off), p1[1] + ny * 8 * Math.sign(off)], [a[0] + nx * e, a[1] + ny * e]], { w: .9, p: clamp(p * 3, 0, 1) });
    this.line([[p2[0] + nx * 8 * Math.sign(off), p2[1] + ny * 8 * Math.sign(off)], [b[0] + nx * e, b[1] + ny * e]], { w: .9, p: clamp(p * 3, 0, 1) });
    this.line([a, b], { w, p: clamp((p - .1) * 1.2, 0, 1), nib: true });
    if (p >= .9) { this.arrowHead(a[0], a[1], ang + Math.PI, 18, { w }); this.arrowHead(b[0], b[1], ang, 18, { w }); }
    if (label && p > .55) {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, tw = label.length * size * .5;
      this.text(label, mx, my - 8, size, { p: clamp((p - .55) * 3, 0, 1), align: 'c', id: o.id || label, report: o.report ?? true });
    }
  }
  balloon(x, y, n, tx, ty, o = {}) {
    const { p = 1, r = 28 } = o; if (p <= 0) return;
    const ang = Math.atan2(ty - y, tx - x);
    this.line([[x + Math.cos(ang) * r, y + Math.sin(ang) * r], [tx, ty]], { w: 1.25, p: clamp(p * 2, 0, 1) });
    this.eraseCircle(x, y, r + 2);
    this.circle(x, y, r, { w: 1.6, p: clamp(p * 2.5, 0, 1) });
    this.text(String(n), x, y + r * .36, r * 1.15, { align: 'c', p: clamp(p * 2 - .6, 0, 1), id: o.id || 'b' + n, report: false });
  }

  // ------------------------------------------------------------------ camadas finais
  /** executa `fn` com a tinta recortada por um círculo (visor da carta celeste) */
  clipCircle(cx, cy, r, fn) {
    const c = this.ictx, [sx, sy] = this.S(cx, cy); c.save(); c.beginPath(); c.arc(sx, sy, r * this.cam.z, 0, TAU); c.clip(); fn(); c.restore();
  }
  composite() {
    const c = this.ctx, ic = this.ictx;
    if (this.lights < 1) { c.save(); c.fillStyle = `rgba(2,6,16,${(1 - this.lights) * .84})`; c.fillRect(0, 0, W, H); c.restore(); }
    // quebra de tinta pelo grão do papel
    ic.save(); ic.globalCompositeOperation = 'destination-out'; const [x0, y0] = this.S(0, 0), k = this.cam.z * 1.1;
    this.inkPat.setTransform(new DOMMatrix([k, 0, 0, k, x0 + 100, y0 + 40])); ic.fillStyle = this.inkPat; ic.globalAlpha = 1.9; ic.fillRect(0, 0, W, H); ic.restore();
    c.save(); c.globalCompositeOperation = 'source-over';
    c.filter = 'blur(1.1px)'; c.globalAlpha = .45; c.drawImage(this.ink, 0, 0);
    c.filter = 'none'; c.globalAlpha = .96; c.drawImage(this.ink, 0, 0); c.restore();
    // pontas luminosas
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const [x, y] of this.nibs) {
      const r = 20 * Math.pow(this.cam.z, .65), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(235,245,255,.95)'); g.addColorStop(.25, 'rgba(180,215,255,.35)'); g.addColorStop(1, 'rgba(120,170,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
    c.restore();
  }
  /** brilho suave com volume (a "coisa real"): halo + gradiente único através da forma, em composição 'lighter' */
  glowRing(cx, cy, r, amt, thick = 26) {
    if (amt <= 0) return;
    const c = this.ctx, [sx, sy] = this.S(cx, cy), R = r * this.cam.z, T = thick * this.cam.z;
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(sx, sy, Math.max(0, R - T * 2.2), sx, sy, R + T * 2.2);
    g.addColorStop(0, 'rgba(120,170,255,0)'); g.addColorStop(.38, `rgba(170,205,255,${.22 * amt})`); g.addColorStop(.5, `rgba(240,248,255,${.62 * amt})`); g.addColorStop(.62, `rgba(170,205,255,${.22 * amt})`); g.addColorStop(1, 'rgba(120,170,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(sx, sy, R + T * 2.2, 0, TAU); c.fill(); c.restore();
  }
  stamp(x, y, size, rot, p) {
    if (p <= 0) return;
    const c = this.ctx, [sx, sy] = this.S(x, y), k = size * this.cam.z / 720, s = lerp(1.55, 1, 1 - Math.pow(1 - clamp(p, 0, 1), 3)), al = clamp(p * 6, 0, 1);
    c.save(); c.translate(sx, sy); c.rotate(rot); c.scale(k * s, k * s); c.globalAlpha = al * .92; c.drawImage(this.stampImg, -360, -180);
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = al * .5; c.drawImage(this.stampImg, -360, -180); c.restore();
    return [sx - 360 * k, sy - 180 * k, sx + 360 * k, sy + 180 * k];
  }
  /** nota de desenho (legenda): caixa translúcida, regras duplas, célula NOTA n, texto letrado em ~0,35 s, tique de chamada */
  note(cue, n, x, y, t, o = {}) {
    const c = this.ctx, wmax = o.wmax ?? 880, size = 34, lh = 44, pad = 22, cell = 118;
    if (t < cue.t0 || t > cue.t1) return null;
    c.save(); c.font = `400 ${size}px ${FONT}`;
    const words = cue.text.split(' '), lines = []; let cur = '';
    for (const wd of words) { const tr = cur ? cur + ' ' + wd : wd; if (c.measureText(tr).width > wmax - cell - pad * 2 && cur) { lines.push(cur); cur = wd; } else cur = tr; }
    lines.push(cur);
    const tw = Math.max(...lines.map(l => c.measureText(l).width)), bw = Math.min(wmax, tw + cell + pad * 2 + 6), bh = lines.length * lh + pad * 1.6;
    const a = clamp((t - cue.t0) / .12, 0, 1) * clamp((cue.t1 - t) / .12, 0, 1), prog = clamp((t - cue.t0) / .35, 0, 1);
    c.globalAlpha = a; c.fillStyle = 'rgba(14,36,88,.86)'; c.fillRect(x, y, bw, bh); c.fillStyle = 'rgba(231,240,249,.12)'; c.fillRect(x, y, bw, bh);
    c.strokeStyle = INK; c.lineWidth = 2.4; c.strokeRect(x + 5, y + 5, bw - 10, bh - 10); c.lineWidth = 1.2; c.strokeRect(x, y, bw, bh);
    c.beginPath(); c.moveTo(x + cell, y + 5); c.lineTo(x + cell, y + bh - 5); c.stroke();
    c.fillStyle = INK; c.font = `700 22px ${TECH}`; c.textAlign = 'center'; c.fillText('NOTA', x + cell / 2, y + bh / 2 - 6); c.font = `700 34px ${TECH}`; c.fillText(String(n), x + cell / 2, y + bh / 2 + 30);
    c.textAlign = 'left'; c.font = `400 ${size}px ${FONT}`;
    const total = lines.join('').length; let shown = Math.floor(prog * total + .5), yy = y + pad + size * .85;
    lines.forEach(ln => { const part = ln.slice(0, Math.max(0, Math.min(ln.length, shown))); shown -= ln.length; c.fillText(part, x + cell + pad, yy); yy += lh; });
    // tique de chamada
    c.beginPath(); c.moveTo(x - 26, y + bh / 2); c.lineTo(x, y + bh / 2); c.lineWidth = 2; c.stroke();
    c.restore();
    const box = { id: 'nota-' + cue.id, text: cue.text, x0: x + cell + pad, y0: y + pad, x1: x + cell + pad + tw, y1: y + bh - pad * .6, lines: lines.slice(), bx0: x, by0: y, bx1: x + bw, by1: y + bh };
    return box;
  }
}
