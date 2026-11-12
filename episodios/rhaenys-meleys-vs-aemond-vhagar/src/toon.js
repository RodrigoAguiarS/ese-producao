// Malhas com sombreamento de duas tintas e terminador duro: a borda sombra/luz é uma iso-linha interpolada, não um degrau de faceta.
import { project, dot, sub, norm, cross, clamp } from './m3.js';

export function isoClip(pts, vals, thr) {
  const o = [];
  for (let i = 0, n = pts.length; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n], va = vals[i], vb = vals[(i + 1) % n];
    if (va >= thr) o.push(a);
    if ((va >= thr) !== (vb >= thr)) { const k = (thr - va) / (vb - va); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return o;
}
const addPoly = (P, pts) => { P.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) P.lineTo(pts[i][0], pts[i][1]); P.closePath(); };

// Grade (i ao longo, j ao redor): mesh = {V:[[p...]...], N:[[n...]...], mat:(i,j)->paleta, closeJ:true}
export function gridQuads(cam, M, L, opts = {}) {
  const ni = M.V.length, nj = M.V[0].length, S = M.V.map(r => r.map(p => project(cam, p)));
  const out = [], { i0 = 0, i1 = ni - 1 } = opts;
  for (let i = i0; i < i1; i++) for (let j = 0; j < (M.closeJ === false ? nj - 1 : nj); j++) {
    const j2 = (j + 1) % nj;
    const A = M.V[i][j], B = M.V[i + 1][j], C = M.V[i + 1][j2], D = M.V[i][j2];
    const sa = S[i][j], sb = S[i + 1][j], sc = S[i + 1][j2], sd = S[i][j2];
    if (!sa || !sb || !sc || !sd) continue;
    const n = cross(sub(B, A), sub(D, A));
    const c = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2];
    if (dot(n, sub(cam.p, c)) <= 0) continue;           // face de trás
    const nv = [M.N[i][j], M.N[i + 1][j], M.N[i + 1][j2], M.N[i][j2]];
    out.push({ pts: [sa, sb, sc, sd], lv: nv.map((v, k) => dot(v, L) + (M.bias ? M.bias(k < 2 ? i + (k ? 1 : 0) : i + (k === 2 ? 1 : 0), j) : 0)),
      fv: nv.map((v, k) => { const p = k === 0 ? A : k === 1 ? B : k === 2 ? C : D; return 1 - Math.abs(dot(v, norm(sub(cam.p, p)))); }),
      pal: M.mat(i, j), z: dot(sub(c, cam.p), cam.f), i, j });
  }
  return out;
}

// Desenha um conjunto de quads como um único cel: contorno, base de sombra, luz, realce e rim.
export function drawQuads(g, e, Q, o = {}) {
  if (!Q.length) return;
  const lw = o.lw ?? 2.4, lineCol = o.line;
  const edge = new Path2D();
  for (const q of Q) addPoly(edge, q.pts);
  if (lineCol && !o.noLine) { g.strokeStyle = lineCol; g.lineWidth = lw * 2; g.lineJoin = 'round'; g.stroke(edge); }
  if (e) { e.fillStyle = '#000'; e.fill(edge); e.strokeStyle = '#000'; e.lineWidth = lw * 2; e.stroke(edge); }
  if (o.silhouette) { g.fillStyle = o.silhouette; g.fill(edge); g.strokeStyle = o.silhouette; g.lineWidth = lw * 2; g.stroke(edge); return; }
  // rim neon de borda dura (STYLE §2): pinta a forma toda com a cor do rim e desloca o sombreamento para longe da luz;
  // sobra um crescente de 2–4 px no lado iluminado. Recortado pela própria silhueta.
  const rs = o.rimShift;
  g.save(); g.clip(edge);
  if (rs && o.rimCol && !o.rimNoFill) { g.fillStyle = o.rimCol; g.fill(edge); if (e) { e.save(); e.clip(edge); e.fillStyle = o.rimGlow || o.rimCol; e.globalAlpha = .55; e.fill(edge); e.translate(-rs[0], -rs[1]); e.globalAlpha = 1; e.fillStyle = '#000'; e.fill(edge); e.restore(); } }
  if (rs) g.translate(-rs[0], -rs[1]);
  const by = new Map();
  for (const q of Q) { if (!by.has(q.pal)) by.set(q.pal, []); by.get(q.pal).push(q); }
  const t0 = o.t0 ?? -.04, t1 = o.t1 ?? .9, tr = o.tr ?? .86;
  for (const [p, list] of by) {
    const S = new Path2D(); for (const q of list) addPoly(S, q.pts);
    g.fillStyle = p.s; g.strokeStyle = p.s; g.lineWidth = .9; g.fill(S); g.stroke(S);
    const Lp = new Path2D(); for (const q of list) { const c = isoClip(q.pts, q.lv, t0); if (c.length > 2) addPoly(Lp, c); }
    g.fillStyle = p.f; g.strokeStyle = p.f; g.lineWidth = .7; g.fill(Lp); g.stroke(Lp);
    if (o.core !== false && p.s2) {   // segunda sombra (núcleo) no lado oposto à luz
      const C = new Path2D(); for (const q of list) { const c = isoClip(q.pts, q.lv.map(v => -v), .5); if (c.length > 2) addPoly(C, c); }
      g.fillStyle = p.s2; g.fill(C);
    }
    if (p.h) {
      const H = new Path2D(); for (const q of list) { const c = isoClip(q.pts, q.lv, t1); if (c.length > 2) addPoly(H, c); }
      g.fillStyle = p.h; g.fill(H);
    }
    if (o.rim) {
      const R = new Path2D(); for (const q of list) { const v = q.fv.map((f, i) => f + clamp(q.lv[i] * .35, -.3, .1)); const c = isoClip(q.pts, v, tr); if (c.length > 2) addPoly(R, c); }
      g.fillStyle = o.rim; g.fill(R);
    }
  }
  g.restore();
}
export function tint(pal, cm) {   // modelo de cor por altitude: lit/shade/line multiplicados separadamente (STYLE §2)
  if (!cm) return pal;
  const c = (x, m) => { const n = parseInt(x.slice(1), 16), v = [n >> 16 & 255, n >> 8 & 255, n & 255].map((u, i) => Math.max(0, Math.min(255, Math.round(u * m[i])))); return '#' + v.map(u => u.toString(16).padStart(2, '0')).join(''); };
  const s = c(pal.s, cm.shade);
  return { f: c(pal.f, cm.lit), s, s2: c(s, [.68, .62, .82]), h: pal.h ? c(pal.h, cm.lit) : null, l: c(pal.l, cm.line) };
}
export function polyPath(pts) { const P = new Path2D(); addPoly(P, pts); return P; }
