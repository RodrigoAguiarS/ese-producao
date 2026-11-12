// E se o Brasil nunca tivesse sido colonizado? Composição própria deste episódio.
// Base real (placas graduadas em tools/make_plates.py) + camada hipotética desenhada, sempre etiquetada.
export const W = 1080, H = 1920;
const FPS = 30, BEAT = .5, BAR = 2;
const SOD = '#D9772F', WHITE = '#EDE8DF', GRAY = '#B0AAA0';
let T, MAP, SITES, EDGES, IM, S, texts = [];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const eo = u => 1 - (1 - clamp(u)) ** 3;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export function setup(t, map, sites, im) { T = t; MAP = map; SITES = sites.sites; EDGES = sites.edges; IM = im; S = T.scenes; }

// ——— Tempo —————————————————————————————————————————————
const sc = n => S[n - 1];
function yearAt(t) {
  const k = [[sc(4).t0, 1500], [sc(5).t0, 1700], [sc(6).t0, 1850], [sc(7).t0, 1850], [sc(8).t0, 1950], [sc(8).t0 + 6.5, 2026], [T.duration, 2026]];
  if (t <= k[0][0]) return 1500;
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], seg(t, k[i - 1][0], k[i][0]));
  return 2026;
}

// ——— Primitivas ————————————————————————————————————————
function cover(g, im, sc = 1, ox = 0, oy = 0, al = 1) {
  g.save(); g.globalAlpha = al; g.translate(W / 2 + ox, H / 2 + oy); g.scale(sc, sc); g.drawImage(im, -W / 2, -H / 2, W, H); g.restore();
}
function softDark(g, cx, cy, rx, ry, a = .55) {
  g.save(); g.translate(cx, cy); g.scale(rx, ry);
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(0,0,0,${a})`); r.addColorStop(.6, `rgba(0,0,0,${a * .6})`); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
}
function glow(g, x, y, r, col, a) {
  const c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, col); c.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
}
function text(g, id, str, x, y, size, col = WHITE, track = .08) {
  g.save(); g.font = `${size}px BC`; g.letterSpacing = `${size * track}px`; g.fillStyle = col; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  g.fillText(str, x, y); const w = g.measureText(str).width; g.restore();
  texts.push({ id, text: str, x0: x, y0: y - size * .86, x1: x + w, y1: y + size * .22 });
  return w;
}

// ——— Etiqueta, anel de séculos e cartões ———————————————————
function tag(g, id, str, col = WHITE) { softDark(g, 400, 284, 500, 80, .68); text(g, id, str, 76, 300, 40, col, .09); }
function ring(g, t, opts = {}) {
  const y = opts.year ?? yearAt(t), cx = 128, cy = 382, r = 42, a = opts.dim ? .4 : 1;
  const u = (y - 1500) / 526, spin = opts.back ? -t * 9 : -Math.PI / 2 + u * 2 * Math.PI;
  softDark(g, 220, 382, 230, 86, .5);
  g.save(); g.globalAlpha = a; g.strokeStyle = GRAY; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  g.strokeStyle = SOD; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + u * 2 * Math.PI); g.stroke();
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(spin) * r, cy + Math.sin(spin) * r); g.stroke(); g.restore();
  if (!opts.dim) { g.save(); g.font = '74px BC'; g.letterSpacing = '2px'; g.fillStyle = WHITE; g.fillText(String(Math.round(y)), 196, 408); g.restore(); } // contador em movimento: gráfico, não texto de leitura
}
function lockText(final, t, t0, step = BEAT / 4) {
  const n = final.length, lockAt = i => t0 + i * step;
  let out = '';
  for (let i = 0; i < n; i++) {
    const c = final[i];
    if (!/\d/.test(c) || t >= lockAt(i)) { out += c; continue; }
    const f = Math.floor(t * 30); out += String(Math.floor(hash(i, f) * 10));
  }
  return out;
}
function card(g, id, t, t0, t1, big, small, src, ybase = 1040) {
  if (t < t0 || t > t1) return;
  const x = 90, u = eo(seg(t, t0, t0 + .6));
  softDark(g, 430, ybase - 30, 560, 250, .84);
  g.save(); g.font = '118px BC'; g.letterSpacing = '4px'; const fullW = g.measureText(big).width; g.restore();
  texts.push({ id: id + '-num', text: big, x0: x, y0: ybase - 102, x1: x + fullW, y1: ybase + 22 });
  g.save(); g.font = '118px BC'; g.letterSpacing = '4px'; g.fillStyle = WHITE; g.fillText(lockText(big, t, t0), x, ybase); g.restore();
  g.fillStyle = SOD; g.fillRect(x, ybase + 22, lerp(0, Math.min(fullW, 760), u), 4);
  text(g, id + '-d', small, x, ybase + 82, 42, WHITE, .05);
  text(g, id + '-s', src, x, ybase + 124, 26, SOD, .1);
}

// ——— Sítios sobre o relógio ——————————————————————————————
function kindMarks(g, s, r) {
  const k = s.kind, R = rng(s.seed);
  g.lineWidth = 2; g.strokeStyle = WHITE;
  if (k === 0) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r * .45, 0, 7); g.stroke(); }
  else if (k === 1) { for (let i = -3; i <= 3; i++) g.strokeRect(i * r * .5 - r * .14, -r * .7 + R() * r * .5, r * .28, r * .9); }
  else if (k === 2) { g.fillStyle = 'rgba(217,119,47,.55)'; g.fillRect(-r * .8, -r * .55, r * 1.6, r * 1.1); g.strokeRect(-r * .8, -r * .55, r * 1.6, r * 1.1); }
  else { g.beginPath(); g.arc(0, 0, r, .3, 6); g.stroke(); g.beginPath(); g.arc(0, 0, r * .72, .3, 6); g.stroke(); }
}
function drawSites(g, t, year, night = 0, darkEarth = 0) {
  g.save();
  if (darkEarth > 0) for (const s of SITES) {
    if (s.born > year) continue;
    const gr = ss((year - s.born) / 90), rr = s.r * lerp(1, 3.8, gr) * darkEarth;
    const c = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, rr * 2.4); c.addColorStop(0, 'rgba(18,13,9,.95)'); c.addColorStop(.6, 'rgba(26,18,12,.55)'); c.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = c; g.beginPath(); g.arc(s.x, s.y, rr * 2.4, 0, 7); g.fill();
  }
  // Ligações: rios de luz
  for (const [a, b] of EDGES) {
    const A = SITES[a], B = SITES[b];
    if (A.born > year || B.born > year) continue;
    const u = ss((year - Math.max(A.born, B.born)) / 40);
    const nv = lerp(.3, .62, night);
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = SOD;
    g.globalAlpha = nv * u * .8; g.lineWidth = 1.5 + 1.3 * night;
    g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
    if (night > .2) {
      g.globalAlpha = night * u * .8; g.lineWidth = 2.2; g.setLineDash([16, 92]); g.lineDashOffset = -t * 180 - (a * 37) % 96;
      g.strokeStyle = '#FFD9A8'; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
    }
    g.restore();
  }
  for (const s of SITES) {
    if (s.born > year) continue;
    const u = ss((year - s.born) / 55), r = s.r * lerp(.55, 1.2, u);
    if (night > .02) {
      glow(g, s.x, s.y, r * (1.05 + 1.25 * u), 'rgba(255,165,84,.85)', night * lerp(.26, .46, u));
      g.fillStyle = `rgba(255,236,204,${night})`; g.beginPath(); g.arc(s.x, s.y, 1.6 + r * .14, 0, 7); g.fill();
    }
    if (night < .98) { g.save(); g.globalAlpha = (1 - night) * lerp(.5, .95, u); g.translate(s.x, s.y); g.rotate(s.seed % 6.28); kindMarks(g, s, r); g.restore(); }
  }
  g.restore();
}
function drawClock(g, t, lt, opts = {}) {
  const year = opts.year ?? yearAt(t), n = opts.night ?? 0, zoom = opts.zoom ?? 1;
  const dayIm = IM[opts.plate ?? 'relogio_2023'];
  g.save(); g.translate(W / 2, H / 2); g.scale(zoom, zoom); g.translate(-W / 2, -H / 2);
  g.drawImage(dayIm, 0, 0, W, H);
  if (n > 0) { g.save(); g.globalAlpha = n; g.drawImage(IM.relogio_noite, 0, 0, W, H); g.restore(); }
  if (opts.sites !== false) drawSites(g, t, year, n, opts.earth ?? 0);
  if (opts.clouds) {
    const y = (t * 340) % H; g.save(); g.globalAlpha = opts.clouds * (1 - n * .6);
    g.drawImage(IM.nuvens, 0, y - H, W, H); g.drawImage(IM.nuvens, 0, y, W, H); g.restore();
  }
  g.restore();
}

// ——— Tipologias desenhadas (ilustração esquemática) ———————————
function drawTyp(g, cx, cy, s, kind, grow = 1, seed = 1) {
  const R = rng(seed * 7919 + kind);
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.lineCap = 'round'; g.strokeStyle = WHITE; g.fillStyle = WHITE; g.lineWidth = 2.4;
  if (kind === 0) { // aldeia circular: casas em anel, praça, caminhos
    const N = 26; for (let i = 0; i < N * grow; i++) { const a = i / N * 6.283; g.save(); g.rotate(a); g.fillStyle = WHITE; g.globalAlpha = .9; g.fillRect(72, -6, 22, 12); g.restore(); }
    g.beginPath(); g.arc(0, 0, 54, 0, 6.283 * grow); g.stroke();
    g.strokeStyle = SOD; for (let i = 0; i < 6 * grow; i++) { const a = i / 6 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * 54, Math.sin(a) * 54); g.lineTo(Math.cos(a) * 118, Math.sin(a) * 118); g.stroke(); }
  } else if (kind === 1) { // casas ao longo do rio
    g.strokeStyle = 'rgba(180,210,230,.9)'; g.lineWidth = 16; g.beginPath(); g.moveTo(-130, -96); g.quadraticCurveTo(0, -20, 130, 96); g.stroke();
    g.strokeStyle = WHITE; g.lineWidth = 2.2; const N = 12;
    for (let i = 0; i < N * grow; i++) { const u = i / (N - 1) * 2 - 1, x = u * 112, y = u * 80 + Math.sin(u * 2.6) * 12; g.save(); g.translate(x + 40, y - 34); g.rotate(.62); g.strokeRect(-16, -8, 32, 16); g.restore(); }
    g.strokeStyle = SOD; g.lineWidth = 2; g.beginPath(); g.moveTo(-110, -44); g.lineTo(70, 84); g.stroke();
  } else if (kind === 2) { // plataformas elevadas, canais
    g.fillStyle = 'rgba(217,119,47,.5)'; g.fillRect(-92, -70, 184, 140); g.strokeRect(-92, -70, 184, 140);
    g.fillStyle = WHITE; const N = 14; for (let i = 0; i < N * grow; i++) { const u = (i % 5) / 4, v = Math.floor(i / 5) / 2; g.fillRect(-72 + u * 130, -50 + v * 88, 16, 12); }
    g.strokeStyle = 'rgba(180,210,230,.9)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-130, 104); g.lineTo(130, 104); g.moveTo(-130, -104); g.lineTo(130, -104); g.stroke();
  } else { // recinto de valetas, entrada
    g.lineWidth = 4; const n = grow * 6.28;
    g.beginPath(); g.arc(0, 0, 112, .35, Math.max(.36, n)); g.stroke();
    g.strokeStyle = SOD; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 90, .35, Math.max(.36, n)); g.stroke();
    g.strokeStyle = WHITE; g.lineWidth = 2; for (let i = 0; i < 44 * grow; i++) { const a = i / 44 * 6.28 + .35; g.beginPath(); g.moveTo(Math.cos(a) * 118, Math.sin(a) * 118); g.lineTo(Math.cos(a) * 130, Math.sin(a) * 130); g.stroke(); }
    g.beginPath(); g.moveTo(115, 25); g.lineTo(190, 36); g.stroke();
    g.fillStyle = WHITE; for (let i = 0; i < 12 * grow; i++) { const a = R() * 6.28, r = R() * 56; g.fillRect(Math.cos(a) * r - 6, Math.sin(a) * r - 4, 12, 8); }
  }
  g.restore();
}
function typCell(g, x, y, w, h, kind, seed, t, grow) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const sx = (seed * 311) % 440, sy = (seed * 197) % 1100;
  g.globalAlpha = 1; g.drawImage(IM.floresta, sx, sy, Math.min(640, w * 1.05), Math.min(1138, h * 1.05), x, y, w, h);
  g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(x, y, w, h);
  drawTyp(g, x + w / 2, y + h / 2, Math.min(w, h) / 320, kind, grow, seed);
  g.restore();
}
function grid(g, t, lt, n, ns, kindFn, under = null) {
  const gut = 6, cols = n, rows = n;
  const cw = (W - gut * (cols + 1)) / cols, ch = (H - gut * (rows + 1)) / rows;
  if (under) under(); else { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, lit = hash(i, n) * .3;
    if (lt < lit) continue;
    const x = gut + c * (cw + gut), y = gut + r * (ch + gut);
    typCell(g, x, y, cw, ch, kindFn(i, ns), (i * 13 + ns * 7) % 97 + 1, t, ss((lt - lit) / .55));
  }
}

// ——— Mapa ————————————————————————————————————————————————
const pj = (lon, lat) => [20 + (lon + 75) * 22, 330 + (12 - lat) * 26];
function mapBase(g, alpha = 1) {
  g.fillStyle = '#080B0C'; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = .22 * alpha; g.drawImage(IM.relogio_noite, 0, 0, W, H); g.restore();
  const main = MAP.rings.reduce((a, b) => b.length > a.length ? b : a);
  g.save(); g.beginPath(); main.forEach((p, i) => { const [x, y] = pj(p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.clip();
  g.globalAlpha = .62 * alpha; g.drawImage(IM.floresta, 0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.lineWidth = 3; g.strokeStyle = `rgba(237,232,223,${.62 * alpha})`; g.lineJoin = 'round';
  for (const rg of MAP.rings) { g.beginPath(); rg.forEach((p, i) => { const [x, y] = pj(p[0], p[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  g.restore();
}
function trail(g, x0, y0, cx, cy, x1, y1, u, col = SOD, w = 4) {
  const n = 40, last = Math.floor(n * clamp(u));
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.lineCap = 'round';
  const pt = k => { const q = k / n, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c = q * q; return [a * x0 + b * cx + c * x1, a * y0 + b * cy + c * y1]; };
  for (const [lw, al] of [[w * 3.4, .12], [w * 1.8, .32], [w, .9]]) {
    g.lineWidth = lw; g.globalAlpha = al; g.beginPath(); for (let k = 0; k <= last; k++) { const [x, y] = pt(k); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  }
  g.restore();
  return pt(last);
}
const NODES = [[-46.5, -24], [-48.5, -26], [-51, -25], [-55, -21], [-60, -17], [-65, -12], [-49, -14], [-53, -10], [-60, -6], [-56, -3], [-50, -2], [-44, -5], [-40, -9], [-39, -15]].map(p => pj(p[0], p[1]));
const ROUTES = [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 6], [7, 9], [6, 12]];

// ——— Cenas ———————————————————————————————————————————————
function drawS1(g, t, lt) {
  if (lt < 4.5) {
    const k = Math.min(7, Math.max(0, Math.floor((lt - .5) / BEAT)));
    cover(g, IM['orbita_' + k]); tag(g, 'tag1a', 'IMAGEM REAL · ESTAÇÃO ESPACIAL');
  } else {
    mapBase(g);
    const o = pj(-38, -14.5), u = seg(lt, 4.6, 6.8);
    const end = trail(g, 1095, 690, 1000, 770, o[0] + 40, o[1] + 20, u, SOD, 5);
    if (lt > 6.8) { g.save(); g.fillStyle = `rgba(8,11,12,${.92 * seg(lt, 6.8, 7.8)})`; g.fillRect(o[0] + 8, o[1] - 340, 560, 620); g.restore(); }
    glow(g, end[0], end[1], 34, 'rgba(255,170,90,.9)', 1 - seg(lt, 6.8, 7.7));
    tag(g, 'tag1b', 'HIPÓTESE · ROTA INTERROMPIDA', SOD);
  }
}
function drawS2(g, t, lt, dur) {
  if (lt < 3.5) {
    cover(g, IM.rio_iss, 1.1, lerp(14, -14, ss(lt / 3.5)), lerp(40, -40, ss(lt / 3.5)));
    tag(g, 'tag2a', 'IMAGEM REAL · RIO NEGRO · ISS');
  } else {
    const lg = lt - 3.5, first = lg < 2.75;
    const kf = (i, s) => ((i + s * 2) % 4);
    const u1 = () => cover(g, IM.rio_iss, 1.1, -14, -40);
    const u2 = () => grid(g, t, 9, 2, 0, kf, u1);
    grid(g, t, first ? lg : lg - 2.75, 2, first ? 0 : 1, kf, first ? u1 : u2);
    tag(g, 'tag2b', 'ILUSTRAÇÃO · FORMAS ATESTADAS');
  }
  card(g, 'c1', t, sc(2).t0 + .8, sc(2).t0 + 5.8, '500 MIL – 1 MILHÃO', 'PESSOAS NO SUL DA AMAZÔNIA, c. 1250–1500', 'ESTIMATIVA · DE SOUZA ET AL., 2018');
}
function drawS3(g, t, lt, dur) {
  if (lt < 5) {
    mapBase(g);
    ROUTES.forEach(([a, b], i) => {
      const u = seg(lt, .15 + i * .2, .8 + i * .2), [ax, ay] = NODES[a], [bx, by] = NODES[b], R = hash(i, 3) - .5;
      if (u > 0) trail(g, ax, ay, (ax + bx) / 2 + R * 90, (ay + by) / 2 + R * 90, bx, by, u, SOD, 4);
    });
    NODES.forEach((p, i) => { if (lt > .1 + i * .15) { g.fillStyle = WHITE; g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill(); } });
    tag(g, 'tag3a', 'ROTAS ILUSTRATIVAS · SEM TRAÇADO REAL', SOD);
  } else {
    const z = lerp(1, 1.5, ss((lt - 5) / 4));
    g.save(); g.translate(W / 2, H * .46); g.scale(z, z); g.translate(-W / 2, -H * .46);
    g.drawImage(IM.floresta, 0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
    drawTyp(g, W / 2, H * .46, 2.05, 3, ss((lt - 5.2) / 2.2), 11);
    g.restore();
    tag(g, 'tag3b', 'ILUSTRAÇÃO · ALDEIA FORTIFICADA');
  }
}
function drawS4(g, t, lt, dur) {
  if (lt < 4.5) {
    const night = (Math.sin(lt * Math.PI - 1.2) + 1) / 2 * .78;
    drawClock(g, t, lt, { night, clouds: .4 });
    tag(g, 'tag4a', 'REAL · RIO NEGRO · CAMADA HIPOTÉTICA', SOD); ring(g, t);
  } else {
    const q = seg(lt, 4.5, dur), z = lerp(2.5, 1, eo(q));
    g.save(); g.translate(W / 2, H * .5); g.scale(z, z); g.translate(-W / 2, -H * .5);
    g.drawImage(IM.floresta, 0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, W, H);
    const R = rng(4);
    g.strokeStyle = '#E9B173'; g.lineWidth = 3;
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .4, x = W / 2 + Math.cos(a) * 230, y = H * .5 + Math.sin(a) * 230; g.beginPath(); g.moveTo(W / 2, H * .5); g.lineTo(x, y); g.stroke(); }
    g.beginPath(); g.moveTo(W / 2 - 40, H * .5 + 40); g.lineTo(W / 2 + 640, H * .5 - 640); g.stroke();
    g.beginPath(); g.arc(W / 2, H * .5, 54, 0, 7); g.stroke();
    for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = 90 + R() * 150; g.fillStyle = 'rgba(237,232,223,.9)'; g.fillRect(W / 2 + Math.cos(a) * r, H * .5 + Math.sin(a) * r, 12 + R() * 8, 7 + R() * 5); }
    for (let i = 0; i < 12; i++) { const a = R() * 6.28, r = 240 + R() * 230; g.fillStyle = `rgba(217,119,47,${.35 + R() * .4})`; g.fillRect(W / 2 + Math.cos(a) * r - 26, H * .5 + Math.sin(a) * r - 20, 52, 40); }
    g.restore();
    tag(g, 'tag4b', 'ILUSTRAÇÃO · REDE DE ASSENTAMENTOS');
  }
}
function drawS5(g, t, lt, dur) {
  if (lt < 7) {
    drawClock(g, t, lt, { night: .08, earth: seg(lt, 0, 4.6), clouds: .12 });
    tag(g, 'tag5a', 'REAL · RIO NEGRO · TERRA ESCURA ILUSTRADA', SOD); ring(g, t);
  } else {
    const u = lt - 7;
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#15233F'); sky.addColorStop(.7, '#1E3148'); sky.addColorStop(1, '#2C4052');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = .28; g.drawImage(IM.relogio_noite, 0, 0, W, H); g.restore();
    const px = W * .35, py = H * 1.08, R = rng(1612);
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    for (let i = 0; i < 180; i++) {
      const r = 140 + R() * 1700, a0 = R() * 6.283, b = R();
      g.strokeStyle = `rgba(237,232,223,${.42 + b * .58})`; g.lineWidth = 1.1 + b * 2.1;
      g.beginPath(); g.arc(px, py, r, a0, a0 + .02 + u * .05); g.stroke();
    }
    g.restore();
    for (let i = 0; i < 8; i++) {
      if (u <= i * BEAT * .75) continue;
      const x = 160 + i * 112, y = 1120, ph = i / 7;
      g.fillStyle = '#0d0f12'; g.beginPath(); g.arc(x, y, 38, 0, 7); g.fill();
      g.fillStyle = WHITE; g.beginPath(); g.arc(x, y, 38, -Math.PI / 2, Math.PI / 2); g.ellipse(x, y, Math.abs(Math.cos(ph * Math.PI)) * 38 + .01, 38, 0, Math.PI / 2, -Math.PI / 2, ph < .5); g.fill();
    }
    g.save(); g.strokeStyle = '#7fb4cf'; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x <= W; x += 20) { const y = 1252 + Math.sin(x * .016 + u * 1.8) * 16 - Math.sin(u * .9) * 18; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
    tag(g, 'tag5b', 'ILUSTRAÇÃO · CÉU E MARÉS');
  }
}
function drawS6(g, t, lt, dur) {
  if (lt < 5) {
    mapBase(g);
    for (let i = 0; i < 26; i++) {
      const s = i * .16 + hash(i, 6) * .5, u = seg(lt, s, s + 1), y = 620 + hash(i, 1) * 820, tx = 850 - hash(i, 2) * 60;
      if (u > 0) trail(g, 1100, y, 960, y - 30, tx, y + (hash(i, 3) - .5) * 200, u, SOD, 3);
    }
    tag(g, 'tag6a', 'HIPÓTESE · CONTATO TARDIO', SOD);
  } else {
    const z = lerp(1, 1.05, ss((lt - 5) / (dur - 5)));
    cover(g, IM.urna, z); tag(g, 'tag6b', 'REAL · URNA MARAJOARA · 1000–1250');
    ring(g, t, { dim: true });
    card(g, 'c2', t, sc(6).t0 + 5.8, sc(6).t0 + 10.8, '≈ 90 %', 'POPULAÇÃO PERDIDA NAS AMÉRICAS, SÉCULO SEGUINTE', 'ESTIMATIVA · KOCH ET AL., 2019', 1020);
  }
}
const POLI = [[-64, -8, 'rgba(120,176,132,'], [-53, -6, 'rgba(204,158,88,'], [-45, -8, 'rgba(180,120,92,'], [-59, -16, 'rgba(120,150,190,'], [-49, -16, 'rgba(180,170,120,'], [-52, -25, 'rgba(160,120,160,'], [-66, -14, 'rgba(120,160,160,'], [-56, -24, 'rgba(180,140,100,']];
function drawS7Map(g, lt) {
  mapBase(g, .9);
  g.save(); g.globalCompositeOperation = 'screen';
  POLI.forEach(([lon, lat, c], i) => {
    const [x, y] = pj(lon + Math.sin(lt * 1.3 + i) * 1.8, lat + Math.cos(lt * 1.1 + i * 2) * 1.4), r = 190 + Math.sin(lt * 1.7 + i * 3) * 38;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c + '.62)'); gr.addColorStop(1, c + '0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  });
  g.restore();
}
function drawS7(g, t, lt, dur) {
  if (lt < 4) {
    drawS7Map(g, lt);
    tag(g, 'tag7a', 'HIPÓTESE · NAÇÕES IMAGINADAS, SEM LIMITES', SOD);
  } else {
    const lg = lt - 4, n = lg < 1 ? 2 : lg < 2 ? 3 : 4;
    const six = lg >= 3 ? Math.floor((lg - 3) / (BEAT / 4)) : 0;
    const kf = (i, s) => (i + s) % 4;
    const u1 = () => drawS7Map(g, 4);
    const stage = (m, l, c) => grid(g, t, l, m, m * 3 + c, kf, m === 2 ? u1 : () => stage(m - 1, 9, 0));
    stage(n, n === 2 ? lg : n === 3 ? lg - 1 : lg - 2, six);
    tag(g, 'tag7b', 'HIPÓTESE · SÉCULOS DIFERENTES', SOD);
  }
}
function drawS8(g, t, lt, dur) {
  if (lt < 8) {
    let night = 1;
    if (lt > 5.2 && lt < 6.4) night = Math.floor(lt * FPS / 8) % 2 ? 1 : 0;
    drawClock(g, t, lt, { night, zoom: lerp(1, 1.06, ss(lt / 8)), clouds: .08 });
    tag(g, 'tag8', 'HIPÓTESE · RIO NEGRO · 2026 IMAGINADO', SOD); ring(g, t);
  } else {
    const b = lt - 8, f = Math.floor(b * FPS);
    const list = [[8, 7.4], [8, 3], [7, 6.4], [7, 1.5], [6, 9], [6, 2], [5, 9], [5, 3], [4, 7], [4, 2], [3, 6.5], [3, 3], [2, 7], [2, 1.6], [1, 6.5], [1, 3]];
    const idx = Math.min(list.length - 1, f < 36 ? Math.floor(f / 6) : 6 + Math.floor((f - 36) / 4));
    const [n, at] = list[idx];
    drawScene(g, n, S[n - 1].t0 + at, true);
    ring(g, t, { back: true, year: lerp(2026, 1500, seg(lt, 8, dur)) });
  }
}
function drawS9(g, t, lt, dur) {
  if (lt < .05) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; } // parada seca: 2 quadros de preto (decisão do usuário, 2026-11-09)
  if (lt < 5) {
    cover(g, IM.relogio_2023, lerp(1, 1.025, ss((lt - .5) / 4.5)));
    g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, 0, W, H);
    tag(g, 'tag9q', 'IMAGEM REAL · RIO NEGRO · LANDSAT');
    if (t >= T.quote.t0 && t <= T.quote.t1) {
      softDark(g, 430, 1012, 470, 180, .55);
      text(g, 'q1', '“QUERENDO-A APROVEITAR,', 90, 980, 60, WHITE, .08); text(g, 'q2', 'DAR-SE-Á NELA TUDO”', 90, 1054, 60, WHITE, .08); text(g, 'q3', 'PERO VAZ DE CAMINHA, 1500', 90, 1104, 28, SOD, .16);
    }
  } else {
    const gutter = lerp(0, 6, seg(lt, 5, 5.27)), half = (H - gutter) / 2, im = Math.floor((lt - 5) / BAR) % 2 ? IM.rio : IM.brasilia;
    g.drawImage(im, 0, 0, 1080, 960, 0, 0, W, half);
    g.save(); g.beginPath(); g.rect(0, half + gutter, W, half); g.clip(); g.translate(0, half + gutter); g.scale(1, .5);
    g.drawImage(IM.relogio_noite, 0, 0, W, H); drawSites(g, t, 2026, 1, 0); g.restore();
    g.fillStyle = '#000'; g.fillRect(0, half, W, gutter);
    tag(g, 'tag9a', 'REAL · CIDADES À NOITE');
    softDark(g, 290, half + 92, 300, 60, .55); text(g, 'tag9h', 'HIPÓTESE · 2026 IMAGINADO', 76, half + 108, 32, SOD, .14);
    card(g, 'c3', t, sc(9).t0 + 9.3, sc(9).t0 + 13.8, '1.694.836', 'INDÍGENAS NO CENSO · 391 POVOS · 295 LÍNGUAS', 'IBGE, CENSO 2022', 860);
  }
}
function drawS10(g, t, lt, dur) {
  if (lt < 4) {
    const a = Math.floor(lt * FPS / 8) % 2;
    cover(g, a ? IM.relogio_2022 : IM.relogio_2023, 1.02);
    tag(g, 'tag10a', 'REAL · MESMO PONTO · 2022 E SECA DE 2023');
  } else {
    cover(g, IM.relogio_2023, lerp(1, 1.05, ss((lt - 4) / (dur - 4))));
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, H);
    tag(g, 'tag10', 'IMAGEM REAL · RIO NEGRO · LANDSAT');
  }
}
const SCENES = [drawS1, drawS2, drawS3, drawS4, drawS5, drawS6, drawS7, drawS8, drawS9, drawS10];

function drawScene(g, n, t, flash = false) {
  const s = S[n - 1], lt = t - s.t0, dur = s.t1 - s.t0, keep = texts.length;
  SCENES[n - 1](g, t, lt, dur);
  if (flash) texts.length = keep;
}

// ——— Legenda ——————————————————————————————————————————————
function wrap(g, str, maxW) {
  const words = str.split(' '); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  lines.push(cur); return lines;
}
function subtitle(g, t) {
  const c = T.cues.find(c => c.display === 'subtitle' && t >= c.t0 && t < c.t1);
  if (!c) return;
  g.save(); g.font = '54px BC'; g.letterSpacing = '1.5px'; const lines = wrap(g, c.text, 860); g.restore();
  const baseY = 1432 - (lines.length - 1) * 64;
  softDark(g, 500, baseY + (lines.length - 1) * 32 - 14, 620, 118 + (lines.length - 1) * 40, .82);
  g.save(); g.font = '54px BC'; g.letterSpacing = '1.5px'; g.fillStyle = WHITE; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  lines.forEach((l, i) => g.fillText(l, 90, baseY + i * 64));
  g.restore();
}

// ——— Quadro ———————————————————————————————————————————————
export function drawFilm(g, t) {
  texts = [];
  const n = S.findIndex(s => t >= s.t0 && t < s.t1) + 1 || S.length;
  drawScene(g, n, t);
  // Vinheta e grão de cópia sobre a imagem (sem cobrir o texto seguinte)
  const f = Math.floor(t * FPS);
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .34; g.drawImage(IM['grain' + (f % 6)], 0, 0, W, H); g.restore();
  const v = g.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.46)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  subtitle(g, t);
}
export const frameTexts = () => texts;

export function makeEvents() {
  const ev = [];
  const lock = (str, t0, id) => { let i = 0; for (const c of str) { if (/\d/.test(c)) ev.push({ t: +(t0 + i * BEAT / 4).toFixed(4), type: 'lock', id }); i++; } };
  lock('500 MIL – 1 MILHÃO', sc(2).t0 + .8, 'c1'); lock('≈ 90 %', sc(6).t0 + 5.8, 'c2'); lock('1.694.836', sc(9).t0 + 9.3, 'c3');
  return ev;
}
