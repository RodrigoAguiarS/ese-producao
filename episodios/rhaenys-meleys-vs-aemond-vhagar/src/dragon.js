// Rig 3D único dos dois dragões. Anatomia de serpe (asa = membro anterior, duas patas traseiras).
// Quadro local: +X frente, +Y cima, +Z direita. Metros de mundo: a escala nunca muda entre planos.
import { add, sub, mul, dot, cross, norm, rot, len, madd, lerp3, clamp, smooth, RAD, TAU, hashn, project, mixn } from './m3.js';
import { gridQuads, drawQuads, tint, polyPath } from './toon.js';

const D = RAD;
export const MELEYS = {
  name: 'meleys', torso: 8, neck: 11, tail: 17, ribs: { chest: 2.05, belly: 1.8, pelvis: 1.25 }, neckR: [1.3, .52], tailR: 1.15,
  head: 3.4, headShape: [[0, .38, .42, .38], [.14, .45, .5, .4], [.3, .5, .56, .32], [.42, .42, .5, .26], [.58, .3, .3, .2], [.78, .22, .2, .15], [.93, .18, .15, .1], [1, .06, .05, .05]],
  jawShape: [[.1, .32, .08, .3], [.3, .36, .08, .32], [.5, .26, .07, .22], [.72, .18, .06, .15], [.95, .1, .04, .08], [.98, .03, .02, .03]],
  horns: [[.3, .28, .38, [-1, .32, .28], 2.2, .13, -.2], [.42, .34, .3, [-1, .52, .3], 2.7, .15, -.24], [.28, .2, .5, [-1, .25, .08], 1.5, .1, -.15]],
  hornsMirror: true, chinSpikes: 0, brow: .05, eyeAt: [.38, .22, .39], eyeR: [.17, .08],
  wing: { hum: 4, fore: 6.2, fing: [13, 12.6, 11.2, 8.2], thick: .42 },
  leg: { thigh: 3.0, shin: 2.8, foot: 1.5, r: .55, toe: 1.3 },
  crest: { h: .7, every: 2, jag: .15, col: 'horn' },
  pal: {
    back: { f: '#e0202e', s: '#6a1240', h: '#ff8a64', l: '#3a0820' },
    belly: { f: '#f39a74', s: '#9a3e56', h: '#ffd2a8', l: '#4a1726' },
    horn: { f: '#dd8f3e', s: '#8c4a22', h: '#ffd993', l: '#3f2010' },
    arm: { f: '#c21e2c', s: '#6e1030', h: '#ff705a', l: '#3f0a1e' },
    mouth: { f: '#7a1a2c', s: '#3e0d1c', l: '#250712' },
    memTop: '#b43a54', memUnder: '#e8788e', memLit: '#ff7484', memLine: '#5a1230', mem2: '#8c2a48',
    eye: '#d8e23c', eyeGlow: '#e8ff60', scale: '#a01530', fire: 0,
  },
};
export const VHAGAR = {
  name: 'vhagar', torso: 31, neck: 25, tail: 58, ribs: { chest: 12.0, belly: 11.6, pelvis: 8.2 }, neckR: [8.4, 3.7], tailR: 7.2,
  head: 14.5, headShape: [[0, 2.5, 3.4, 2.9], [.14, 3.3, 4.0, 3.0], [.3, 3.5, 4.4, 2.6], [.42, 3.2, 4.0, 2.2], [.58, 2.5, 2.6, 1.9], [.78, 2.1, 2.0, 1.5], [.93, 1.8, 1.5, 1.05], [1, .55, .4, .4]],
  jawShape: [[.08, 2.5, .6, 2.9], [.3, 2.9, .65, 2.9], [.5, 2.2, .55, 2.1], [.72, 1.8, .5, 1.55], [.95, 1.1, .4, .9], [.98, .4, .15, .3]],
  horns: [[.22, 2.2, 3.0, [-1, .25, .4], 9.5, 1.15, -.34], [.34, 2.8, 2.4, [-1, .34, .55], 7, .95, -.28], [.16, 1.4, 3.3, [-1, .4, .1], 5, .7, -.2]],
  hornsMirror: true, chinSpikes: 5, brow: .6, eyeAt: [.4, 1.55, 3.05], eyeR: [.55, .22],
  wing: { hum: 15, fore: 21, fing: [44, 43, 37, 28], thick: 2.7 },
  leg: { thigh: 14, shin: 12.5, foot: 6.5, r: 3.3, toe: 6 },
  crest: { h: 3.3, every: 2, jag: .7, col: 'horn' },
  pal: {
    back: { f: '#9a7238', s: '#2c3f48', h: '#62b3a2', l: '#1a1410' },
    belly: { f: '#c9a560', s: '#4e5052', h: '#ecd492', l: '#26201a' },
    horn: { f: '#cdbf90', s: '#6f6349', h: '#f3ead0', l: '#25201a' },
    arm: { f: '#7a5e33', s: '#2f3f3a', h: '#58a092', l: '#1e1711' },
    mouth: { f: '#6a2a22', s: '#2c130f', l: '#160807' },
    memTop: '#5b4a35', memUnder: '#7f6c49', memLit: '#b89a5e', memLine: '#1e1711', mem2: '#4a3c2a',
    eye: '#7cff6a', eyeGlow: '#a4ff80', scale: '#2d3a34', fire: 1,
  },
};

function scaleHead(d, k, L) {
  d.head = L; d.headShape = d.headShape.map(s => [s[0], s[1] * k, s[2] * k, s[3] * k]); d.jawShape = d.jawShape.map(s => [s[0], s[1] * k, s[2] * k, s[3] * k]);
  d.horns = d.horns.map(h => [h[0], h[1] * k, h[2] * k, h[3], h[4] * k, h[5] * k, h[6]]);
  d.eyeAt = [d.eyeAt[0], d.eyeAt[1] * k, d.eyeAt[2] * k]; d.eyeR = [d.eyeR[0] * k, d.eyeR[1] * k];
}
scaleHead(MELEYS, 1.32, 4.7);
scaleHead(VHAGAR, 1.6, 24);
Object.assign(VHAGAR, { neck: 33, neckR: [9.6, 5.8], deep: 1.24 });
Object.assign(MELEYS, { ribs: { chest: 2.35, belly: 2.1, pelvis: 1.45 }, neckR: [1.5, .78], tailR: 1.3, deep: 1.12, leg: { thigh: 2.8, shin: 2.6, foot: 1.4, r: .34, toe: 1.1 } });

const NEUTRAL = { flap: 0, sweep: 0, fold: .15, lag: 0, neckLift: .32, neckCurve: -.12, neckYaw: 0, headPitch: -.1, headYaw: 0, jaw: 0, tailLift: 0, tailYaw: 0, tailWave: 0.1, wavePh: 0, arch: 0, flapL: null, flapR: null, foldL: null, foldR: null, reach: 0, grip: .2 };

function chain(p0, d0, u0, n, L, bend) {
  let p = p0, d = d0, u = u0; const o = [];
  for (let i = 0; i <= n; i++) {
    const s = norm(cross(d, u)); o.push({ p, d, u, s });
    if (i === n) break;
    const [pa, ya] = bend(i / n, i);
    d = rot(d, s, pa); u = rot(u, s, pa); d = rot(d, u, ya); u = norm(sub(u, mul(d, dot(u, d))));
    p = madd(p, d, L / n);
  }
  return o;
}
const prof = (A, u) => { for (let i = 0; i < A.length - 1; i++) if (u <= A[i + 1][0]) { const k = (u - A[i][0]) / (A[i + 1][0] - A[i][0]); return mixn(A[i][1], A[i + 1][1], k); } return A[A.length - 1][1]; };

// Esqueleto local completo para uma pose (usado também para colocar fogo, cavaleiro e alvos).
export function skeleton(def, P0, wt = 0) {
  const P = { ...NEUTRAL, ...P0 };
  const tl = def.torso, nt = 8, nn = 14, nl = 24;
  const torso = chain([-tl / 2, 0, 0], [1, 0, 0], [0, 1, 0], nt, tl, () => [P.arch * .05, 0]);
  const n0 = torso[nt];
  const neck = chain(n0.p, n0.d, n0.u, nn, def.neck, (u, i) => {
    const w = P.neckLift * (1 - u) * 1.15 + P.neckCurve * u;
    return [w / nn * 2.6, (P.neckYaw * (.6 + u) / nn * 2.4 + Math.sin(P.wavePh * .8 - i * .5) * .006)];
  });
  const t0 = torso[0];
  const tail = chain(t0.p, mul(t0.d, -1), t0.u, nl, def.tail, (u, i) => {
    const w = Math.sin(P.wavePh - i * .38) * P.tailWave * (.2 + u);
    return [(P.tailLift + w * .35) / nl * 6, (P.tailYaw + w) / nl * 4];
  }).map(n => ({ p: n.p, d: mul(n.d, -1), u: n.u, s: mul(n.s, -1) }));
  const sp = [...tail.slice().reverse().slice(0, -1), ...torso, ...neck.slice(1)];
  const cnt = [nl, nt, nn];
  const R = (k, rtype) => {
    const r = def.ribs, u = k;
    if (k < nl) { const v = k / nl; return def.tailR * (.05 + .95 * Math.pow(v, 1.55)); }
    if (k <= nl + nt) { const v = (k - nl) / nt; return prof([[0, r.pelvis], [.4, r.belly], [.8, r.chest], [1, r.chest * .9]], v); }
    const v = (k - nl - nt) / nn; return prof([[0, r.chest * .9], [.2, def.neckR[0]], [.65, mixn(def.neckR[0], def.neckR[1], .7)], [1, def.neckR[1]]], v);
  };
  for (let k = 0; k < sp.length; k++) { sp[k].r = R(k); sp[k].k = k; }
  // cabeça
  const last = sp[sp.length - 1];
  let hd = rot(last.d, last.s, P.headPitch), hu = rot(last.u, last.s, P.headPitch);
  hd = rot(hd, hu, P.headYaw);
  const hs = norm(cross(hd, hu));
  const head = { p: last.p, d: hd, u: hu, s: hs };
  return { P, sp, cnt, tail, torso, neck, head, nl, nt, nn };
}
export const toWorld = (root, q) => add(root.p, add(add(mul(root.F, q[0]), mul(root.U, q[1])), mul(root.R, q[2])));
export const dirWorld = (root, v) => add(add(mul(root.F, v[0]), mul(root.U, v[1])), mul(root.R, v[2]));
export function toLocal(root, q) { const d = sub(q, root.p); return [dot(d, root.F), dot(d, root.U), dot(d, root.R)]; }
const headPt = (h, x, y, z) => add(h.p, add(add(mul(h.d, x), mul(h.u, y)), mul(h.s, z)));

export function eyeWorld(def, sk, root, sideHint) {   // posição e normal do olho do lado escolhido (para closes)
  const h = sk.head, [xk, y, z] = def.eyeAt; const s = Math.sign(dot(dirWorld(root, h.s), sideHint)) || 1;
  return { p: toWorld(root, headPt(h, xk * def.head, y, z * s)), n: norm(dirWorld(root, mul(h.s, s))), u: norm(dirWorld(root, h.u)), d: norm(dirWorld(root, h.d)) };
}
export function mouthWorld(def, sk, root) { const h = sk.head; return { p: toWorld(root, headPt(h, def.head * .92, -def.headShape[1][3] * .15, 0)), d: norm(dirWorld(root, rot(h.d, h.s, -.08))) }; }
export function nodeWorld(sk, root, k) { const n = sk.sp[k]; return { p: toWorld(root, n.p), d: dirWorld(root, n.d), u: dirWorld(root, n.u), s: dirWorld(root, n.s), r: n.r }; }
export const NECK_MID = def => null;

// Monta os "drawables" do dragão: {z, draw(g,e)}; ordenados junto com nuvens e castelo.
export function dragonDraw(def, state, cam, L, cm, opt = {}) {
  const sk = skeleton(def, state.pose, state.tc || 0), P = sk.P, { sp } = sk;
  const root = state.root, sil = opt.silhouette;
  const pal = {}; for (const k of ['back', 'belly', 'horn', 'arm', 'mouth']) pal[k] = tint(def.pal[k], cm);
  const line = pal.back.l;
  const out = [];
  const size = cam.focal / Math.max(1, Math.abs(dot(sub(root.p, cam.p), cam.f)));
  const LW = clamp(size * (def.name === 'vhagar' ? .16 : .55), 1.4, 3.6);
  const rim = sil || !opt.rimShift ? {} : { rimShift: opt.rimShift, rimCol: opt.rimCol || (def.name === 'vhagar' ? '#ffb46a' : '#ffd08a'), rimGlow: opt.rimGlow || '#ff9a50' };

  // —— corpo: tubo único, três grupos; espinha reamostrada (Catmull-Rom) para silhueta lisa de perto ——
  const sp2 = [];
  for (let k = 0; k < sp.length; k++) {
    sp2.push(sp[k]);
    if (k < sp.length - 1) {
      const a = sp[Math.max(0, k - 1)], b = sp[k], c = sp[k + 1], d = sp[Math.min(sp.length - 1, k + 2)];
      const p = [0, 1, 2].map(i => .5 * (2 * b.p[i] + (-a.p[i] + c.p[i]) * .5 + (2 * a.p[i] - 5 * b.p[i] + 4 * c.p[i] - d.p[i]) * .25 + (-a.p[i] + 3 * b.p[i] - 3 * c.p[i] + d.p[i]) * .125));
      sp2.push({ p, d: norm(add(b.d, c.d)), u: norm(add(b.u, c.u)), s: norm(add(b.s, c.s)), r: (b.r + c.r) / 2, k: k + .5 });
    }
  }
  const deep = def.deep || 1.1, nl0 = sk.nl, nt0 = sk.nt;
  const nj = 26, V = [], N = [];
  for (const n of sp2) {
    const rv = [], rn = [];
    const inT = clamp(1 - Math.abs((n.k - nl0 - nt0 * .55) / (nt0 * .9)));   // tronco mais fundo e barriga caída
    for (let j = 0; j < nj; j++) {
      const a = j / nj * TAU, ca = Math.cos(a), sa = Math.sin(a);
      const rx = n.r, ry = n.r * (sa > 0 ? 1.02 : .95 + (deep - 1) * 1.4 * inT) * (1 + (deep - 1) * inT * .5);
      const v = add(add(n.p, mul(n.u, -n.r * .08 * inT)), add(mul(n.s, ca * rx), mul(n.u, sa * ry)));
      const nl = norm(add(mul(n.s, ca / rx), mul(n.u, sa / ry)));
      rv.push(toWorld(root, v)); rn.push(dirWorld(root, nl));
    }
    V.push(rv); N.push(rn);
  }
  const belly = j => { const a = j / nj * 360; return a > 215 && a < 325; };
  const nl = sk.nl * 2, nt = sk.nt * 2, nA = nl + nt;   // índices na espinha reamostrada
  const mesh = { V, N, mat: (i, j) => belly(j) ? pal.belly : pal.back };
  const groups = [[0, nl + 1], [nl - 1, nA + 2], [nA - 1, V.length - 1]];
  const center = (a, b) => dot(sub(V[Math.min(V.length - 1, (a + b) >> 1)][0], cam.p), cam.f);
  const gs = groups.map(([a, b], i) => ({ a, b, z: center(a, b), i })).sort((x, y) => y.z - x.z);
  const allQ = gridQuads(cam, mesh, L);
  const dorsal = []; // crista
  out.push({ z: center(nl, nA), draw: (g, e) => {
    for (const G of gs) {
      const Q = allQ.filter(q => q.i >= G.a && q.i < G.b);
      if (sil) drawQuads(g, e, Q, { silhouette: sil, lw: LW }); else drawQuads(g, e, Q, { line, lw: LW, ...rim });
    }
    if (!sil) {   // remenda as junções entre grupos (apaga linha interna do tubo)
      for (const [a, b] of [[nl - 2, nl + 2], [nA - 2, nA + 2]]) {
        const Q = allQ.filter(q => q.i >= a && q.i < b); drawQuads(g, null, Q, { noLine: true, ...rim, rimNoFill: true, lw: LW });
      }
    }
  } });

  // —— crista dorsal ——
  const cr = def.crest, crest = [];
  for (let k = 4; k < sp.length - 1; k += cr.every) {
    const n = sp[k], u = k / sp.length; if (n.r < .06 * (def.ribs.chest)) continue;
    const j = 1 + hashn(k * 3.1) * cr.jag, f = clamp(Math.sin(u * Math.PI) * 1.4, .25, 1) * (k > sk.nl + sk.nt + 4 ? .55 : 1);
    const hh = cr.h * j * f * (def.name === 'vhagar' && hashn(k * 7.7) < .18 ? .55 : 1);   // placas gastas em Vhagar
    const base = add(n.p, mul(n.u, n.r * 1.0)), bb = cr.h * (.7 + .5 * hashn(k));
    const a = add(base, mul(n.d, -bb)), b = add(base, mul(n.d, bb)), tip = add(add(base, mul(n.u, hh)), mul(n.d, -bb * .9));
    const A = project(cam, toWorld(root, a)), B = project(cam, toWorld(root, b)), T = project(cam, toWorld(root, tip));
    if (A && B && T) crest.push([A, T, B, k]);
  }
  const hornP = tint(def.pal[cr.col], cm);
  const drawCrest = (g, e, front) => {
    const up = dirWorld(root, sk.sp[Math.floor(sp.length / 2)].u), side = dot(up, sub(cam.p, root.p)) >= 0;
    if (side !== front) return;
    for (const [A, T, B] of crest) {
      const pp = polyPath([A, T, B]);
      if (sil) { g.fillStyle = sil; g.fill(pp); continue; }
      g.fillStyle = hornP.f; g.strokeStyle = hornP.l; g.lineWidth = LW * .8; g.lineJoin = 'round'; g.fill(pp); g.stroke(pp);
      g.fillStyle = hornP.s; g.fill(polyPath([T, B, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]]));
      if (e) { e.fillStyle = '#000'; e.fill(pp); }
    }
  };
  out.push({ z: center(nl, nA) + .5, draw: (g, e) => drawCrest(g, e, false) });
  out.push({ z: center(nl, nA) - .5, draw: (g, e) => drawCrest(g, e, true) });

  // —— cabeça ——
  out.push(...headDraw(def, sk, root, cam, L, pal, { line, LW, rim, sil, cm, jaw: P.jaw, fire: P.fire, eyeOpen: opt.eyeOpen ?? state.eyeOpen ?? 1 }));

  // —— asas ——
  for (const side of [-1, 1]) out.push(...wingDraw(def, sk, root, cam, L, pal, side, { sil, cm, LW, rim, rips: state.rips }));
  // —— patas ——
  for (const side of [-1, 1]) out.push(...legDraw(def, sk, root, cam, L, pal, side, { sil, LW, rim, leg: (state.legs && state.legs[side]) || {} }));
  if (state.rider) out.push(...riderDraw(state.rider, sk, root, cam, L, cm, { sil, t: state.tc || 0 }));
  return { items: out, sk };
}

// —— cavaleiro em escala humana (1,8 m), sentado na base do pescoço ——
const RIDERS = {
  rhaenys: { body: { f: '#4a4560', s: '#26223a', h: '#8f89b0', l: '#100d18' }, accent: { f: '#c8232e', s: '#7a1230', h: '#ff7a64', l: '#3f0a1e' }, hair: { f: '#e0e2ec', s: '#9199b4', h: '#ffffff', l: '#3c4164' }, skin: { f: '#f0c6ae', s: '#b98076', l: '#5a2e2e' }, cape: true },
  aemond: { body: { f: '#25232e', s: '#111018', h: '#6c6680', l: '#06050a' }, accent: { f: '#d4aa52', s: '#7c5a22', h: '#fff0b0', l: '#3a2610' }, hair: { f: '#e5e0d2', s: '#8e8796', h: '#fffdf2', l: '#3a3546' }, skin: { f: '#efcfbd', s: '#a98489', l: '#4e2c34' }, cape: false },
};
function riderDraw(r, sk, root, cam, L, cm, o) {
  const R0 = RIDERS[r.who], k = sk.nl + sk.nt + (r.k ?? 2), n = sk.sp[k];
  const pal = {}; for (const key of ['body', 'accent', 'hair', 'skin']) pal[key] = tint(R0[key], cm);
  const lean = r.lean ?? .35, d = n.d, u = n.u, s = n.s;
  const seat = add(n.p, mul(u, n.r * .98));
  const at = (x, y, z) => add(seat, add(add(mul(d, x), mul(u, y)), mul(s, z)));
  const sh = at(.25 * lean + .12, .62, 0), hip = at(-.05, .06, 0), headC = at(.3 * lean + .16, .88, 0);
  const torso = limb([hip, lerp3(hip, sh, .5), sh], [.2, .23, .21], root, cam, L, pal.body, 8);
  const head = limb([madd(headC, d, -.11), madd(headC, d, .11)], [.12, .12], root, cam, L, pal.skin, 8);
  const legs = [-1, 1].map(sg => limb([at(0, .05, sg * .12), at(.32, -.2, sg * (n.r * .55 + .1)), at(.18, -.62, sg * (n.r * .6 + .05))], [.11, .09, .07], root, cam, L, pal.body, 6));
  const reinA = at(.62 + lean * .2, .38, 0);
  const arms = [-1, 1].map(sg => limb([at(.22 * lean + .1, .56, sg * .2), at(.42 + lean * .1, .32, sg * .22), reinA], [.07, .06, .05], root, cam, L, pal.body, 6));
  const ph = o.t * 9;
  const trail = (base, len, wid, amp, col) => { const pts = []; for (let i = 0; i <= 8; i++) { const u2 = i / 8; const p = add(base, add(mul(d, -len * u2), add(mul(u, Math.sin(ph - i * .9) * amp * u2 - u2 * u2 * .15), mul(s, Math.cos(ph * .7 - i) * amp * .6 * u2)))); const q = project(cam, toWorld(root, p)); if (q) pts.push([q[0], q[1], wid * q[3] * (1 - u2 * .7)]); } return { pts, col }; };
  const hair = trail(madd(headC, d, -.08), r.who === 'aemond' ? 1.1 : .9, .12, .12, pal.hair);
  const cape = R0.cape ? trail(madd(sh, d, -.12), 1.5, .26, .2, pal.accent) : null;
  const z = dot(sub(toWorld(root, seat), cam.p), cam.f) - .5;
  const ribbonFill = (g, T) => { if (!T || T.pts.length < 3) return; const A = [], B = []; for (let i = 0; i < T.pts.length; i++) { const a = T.pts[Math.max(0, i - 1)], b = T.pts[Math.min(T.pts.length - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const w = T.pts[i][2]; A.push([T.pts[i][0] - dy * w, T.pts[i][1] + dx * w]); B.push([T.pts[i][0] + dy * w, T.pts[i][1] - dx * w]); } const P = polyPath([...A, ...B.reverse()]); g.fillStyle = o.sil || T.col.f; g.fill(P); if (!o.sil) { g.strokeStyle = T.col.l; g.lineWidth = 1; g.stroke(P); } };
  return [{ z, draw: (g, e) => {
    const lw = 1.1, sil = o.sil;
    ribbonFill(g, cape);
    for (const q of legs) drawQuads(g, e, q, sil ? { silhouette: sil, lw } : { line: pal.body.l, lw });
    drawQuads(g, e, torso, sil ? { silhouette: sil, lw } : { line: pal.body.l, lw, rim: '#ffd29a' });
    ribbonFill(g, hair);
    drawQuads(g, e, head, sil ? { silhouette: sil, lw } : { line: pal.skin.l, lw });
    for (const q of arms) drawQuads(g, e, q, sil ? { silhouette: sil, lw } : { line: pal.body.l, lw });
  } }];
}
// coloca a raiz de modo que a boca caia exatamente num ponto do mundo (mordida no pescoço)
export function placeByMouth(def, pose, B, target) {
  const sk = skeleton(def, pose), h = sk.head, m = headPt(h, def.head * .8, -def.headShape[1][3] * .25, 0);
  return { ...B, p: sub(target, add(add(mul(B.F, m[0]), mul(B.U, m[1])), mul(B.R, m[2]))) };
}

function bodyDecals(g, def, sp, Q, size, belly, pal, nj) {
  // linhas de placa ventral e fileiras de escamas: traço duro, somente onde a tela tem resolução para isso
  g.save(); g.lineCap = 'round';
  for (const q of Q) {
    const dx = q.pts[1][0] - q.pts[0][0], dy = q.pts[1][1] - q.pts[0][1];
    const px = Math.hypot(dx, dy); if (px < 9) continue;
    if (q.pal === pal.belly && q.i % 2 === 0) { g.strokeStyle = pal.belly.l; g.lineWidth = 1.5; g.globalAlpha = .55; g.beginPath(); g.moveTo(q.pts[0][0], q.pts[0][1]); g.lineTo(q.pts[3][0], q.pts[3][1]); g.stroke(); g.globalAlpha = 1; }
    else if (q.pal === pal.back && (q.i + q.j) % 2 === 0) {
      const cx = (q.pts[0][0] + q.pts[2][0]) / 2, cy = (q.pts[0][1] + q.pts[2][1]) / 2;
      const nx = (q.pts[3][0] - q.pts[0][0]) * .28, ny = (q.pts[3][1] - q.pts[0][1]) * .28, tx = dx * .3, ty = dy * .3;
      g.strokeStyle = (q.lv[0] > 0 ? def.pal.scale : pal.back.l); g.globalAlpha = q.lv[0] > 0 ? .5 : .28; g.lineWidth = Math.min(2.2, px * .08 + .8);
      g.beginPath(); g.moveTo(cx - nx, cy - ny); g.lineTo(cx + tx, cy + ty); g.lineTo(cx + nx, cy + ny); g.stroke(); g.globalAlpha = 1;
    }
  }
  g.restore();
}

function headDraw(def, sk, root, cam, L, pal, o) {
  const h = sk.head, out = [], Hd = def.head, S = def.headShape, J = def.jawShape, nj = 14;
  const station = (shape, x, up, dn, w) => { const R = []; const Nn = []; for (let j = 0; j < nj; j++) { const a = j / nj * TAU, ca = Math.cos(a), sa = Math.sin(a); R.push([x, sa > 0 ? sa * up : sa * dn, ca * w]); Nn.push(norm([0, sa, ca])); } return [R, Nn]; };
  const buildLocal = (tbl, H, offX = 0, offY = 0, tilt = 0) => {
    const V = [], N = [];
    for (const [u, w, up, dn] of tbl) {
      const [R, Nn] = station(0, u * Hd, up, dn, w);
      V.push(R.map(r => { let v = [r[0] - offX, r[1] - offY, r[2]]; if (tilt) { const c = Math.cos(tilt), s = Math.sin(tilt); v = [v[0] * c + v[1] * s, -v[0] * s + v[1] * c, v[2]]; } return toWorld(root, headPt(h, v[0] + offX, v[1] + offY, v[2])); }));
      N.push(Nn.map(n => { let v = n; if (tilt) { const c = Math.cos(tilt), s = Math.sin(tilt); v = [v[0] * c + v[1] * s, -v[0] * s + v[1] * c, v[2]]; } return dirWorld(root, add(add(mul(h.d, v[0]), mul(h.u, v[1])), mul(h.s, v[2]))); }));
    }
    return { V, N };
  };
  const up = buildLocal(S, Hd);
  const hinge = J[0][0] * Hd, hy = -S[1][3] * .35;
  const dn = buildLocal(J, Hd, hinge, hy, o.jaw * .85);
  const upMat = (i, j) => { const a = j / nj * 360; return a > 195 && a < 345 ? pal.mouth : pal.back; };
  const dnMat = (i, j) => { const a = j / nj * 360; return a > 15 && a < 165 ? pal.mouth : pal.belly; };
  const Mu = { V: up.V, N: up.N, mat: upMat }, Md = { V: dn.V, N: dn.N, mat: dnMat };
  const Qu = gridQuads(cam, Mu, L), Qd = gridQuads(cam, Md, L);
  const zc = dot(sub(toWorld(root, headPt(h, Hd * .5, 0, 0)), cam.p), cam.f);
  // chifres
  const horn = (hdef, sgn) => {
    const [u, w, y, d, ln, r, curl] = hdef;
    const dir0 = norm([d[0], d[1], d[2] * sgn]);
    let p = headPt(h, u * Hd, y, w * sgn), n = 8; const pts = [];
    let cur = add(add(mul(h.d, dir0[0]), mul(h.u, dir0[1])), mul(h.s, dir0[2]));
    for (let i = 0; i <= n; i++) { pts.push({ p, r: r * (1 - i / n) + .02 }); cur = rot(cur, h.s, curl / n * 2.2); p = madd(p, cur, ln / n); }
    const V = [], N = []; const sides = 6;
    for (let i = 0; i <= n; i++) { const a0 = pts[i]; const dd = i < n ? norm(sub(pts[i + 1].p, a0.p)) : norm(sub(a0.p, pts[i - 1].p)); let sA = norm(cross(dd, h.u)); let uA = cross(sA, dd); const rv = [], rn = [];
      for (let j = 0; j < sides; j++) { const a = j / sides * TAU; const nn = add(mul(sA, Math.cos(a)), mul(uA, Math.sin(a))); rv.push(toWorld(root, madd(a0.p, nn, a0.r))); rn.push(dirWorld(root, nn)); } V.push(rv); N.push(rn); }
    const M = { V, N, mat: () => pal.horn };
    return gridQuads(cam, M, L);
  };
  const horns = [];
  for (const hd of def.horns) { horns.push(horn(hd, 1)); if (def.hornsMirror) horns.push(horn(hd, -1)); }
  // espinhos do queixo (Vhagar)
  const chins = [];
  for (let k = 0; k < def.chinSpikes; k++) {
    const u = .28 + k * .13, ww = mixn(J[1][1], J[3][1], k / def.chinSpikes);
    for (const sgn of [-1, 1]) { const b = headPt(h, u * Hd, hy - J[1][3] * .4 * (1 - k * .1), ww * sgn * .95); chins.push(b); }
  }
  // dentes
  const teeth = (open) => {
    if (open < .05) return [];
    const t = []; const n = def.name === 'vhagar' ? 10 : 12;
    for (let i = 0; i < n; i++) {
      const u = .35 + i / n * .6, w = prof(S.map(s => [s[0], s[1]]), u) * .96, dn0 = prof(S.map(s => [s[0], s[3]]), u);
      const ln = Hd * (def.name === 'vhagar' ? .05 : .045) * (.75 + .5 * hashn(i));
      for (const sgn of [-1, 1]) {
        const a = headPt(h, (u - .012) * Hd, -dn0 * .2, w * sgn), b = headPt(h, (u + .012) * Hd, -dn0 * .2, w * sgn), c = headPt(h, u * Hd, -dn0 * .2 - ln, w * sgn * .98);
        t.push([a, b, c]);
      }
    }
    return t;
  };
  const tH = teeth(o.jaw);
  const draw = (g, e) => {
    const eye = eyeDecal(def, h, root, cam, o, pal);
    const LW = o.LW;
    if (o.sil) { drawQuads(g, e, [...Qd, ...Qu, ...horns.flat()], { silhouette: o.sil, lw: LW }); return; }
    drawQuads(g, e, Qd, { line: o.line, lw: LW, ...o.rim });
    if (o.jaw > .08 && o.fire) {   // garganta e brasa: só quando vai cuspir fogo
      const gl = project(cam, toWorld(root, headPt(h, Hd * .2, -S[1][3] * .4, 0))); const glr = gl ? gl[3] * Hd * .22 : 0;
      if (gl) { const col = o.jaw > .5 ? '#ff8a2a' : '#c23a1a'; g.fillStyle = col; g.beginPath(); g.arc(gl[0], gl[1], glr * .55, 0, TAU); g.fill(); if (e) { e.fillStyle = 'rgba(255,120,40,.85)'; e.beginPath(); e.arc(gl[0], gl[1], glr * .9, 0, TAU); e.fill(); } }
    }
    drawQuads(g, e, Qu, { line: o.line, lw: LW, ...o.rim });
    for (const t of tH) {
      const A = project(cam, toWorld(root, t[0])), B = project(cam, toWorld(root, t[1])), C = project(cam, toWorld(root, t[2])); if (!A || !B || !C) continue;
      const pp = polyPath([A, B, C]); g.fillStyle = '#f3ecdc'; g.fill(pp); g.strokeStyle = o.line; g.lineWidth = LW * .55; g.stroke(pp);
    }
    for (const q of horns) drawQuads(g, e, q, { line: pal.horn.l, lw: LW * .8, ...o.rim });
    for (const c of chins) {
      const B = project(cam, toWorld(root, c)), T = project(cam, toWorld(root, add(c, add(mul(h.u, -Hd * .05), mul(h.d, -Hd * .04))))), B2 = project(cam, toWorld(root, add(c, mul(h.d, Hd * .03)))); if (!B || !T || !B2) continue;
      const pp = polyPath([B, T, B2]); g.fillStyle = pal.horn.f; g.strokeStyle = pal.horn.l; g.lineWidth = LW * .7; g.fill(pp); g.stroke(pp);
    }
    if (eye) eye(g, e);
  };
  out.push({ z: zc, draw });
  return out;
}

function eyeDecal(def, h, root, cam, o, pal) {
  const [xk, y, z] = def.eyeAt, [rx, ry] = def.eyeR, Hd = def.head;
  const nv = dirWorld(root, h.s);
  const facing = dot(nv, sub(cam.p, toWorld(root, h.p)));
  const sgn = facing > 0 ? 1 : -1;
  const point = (dx, dy) => project(cam, toWorld(root, headPt(h, xk * Hd + dx, y + dy, z * sgn)));
  const C = point(0, 0); if (!C) return null;
  const pts = [point(rx, -ry * .15), point(rx * .4, ry * .9), point(-rx * .5, ry * .75), point(-rx, ry * .05), point(-rx * .3, -ry * .65), point(rx * .5, -ry * .7)];
  if (pts.some(p => !p)) return null;
  const open = o.eyeOpen;
  return (g, e) => {
    const sz = C[3] * Hd * .1;
    const scale = (i, k) => [C[0] + (pts[i][0] - C[0]) * k, C[1] + (pts[i][1] - C[1]) * k];
    if (open < .08) {   // pálpebra caída (olho apagado): linha simples, sem brilho
      g.strokeStyle = o.line; g.lineWidth = Math.max(1.6, sz * .18); g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[3][0], pts[3][1]); g.lineTo(pts[0][0], pts[0][1]); g.stroke(); return;
    }
    const col = open < .6 ? '#5f6a2a' : def.pal.eye;
    const body = polyPath(pts.map(p => [C[0] + (p[0] - C[0]), C[1] + (p[1] - C[1]) * open]));
    g.fillStyle = col; g.fill(body); g.strokeStyle = o.line; g.lineWidth = Math.max(1.1, o.LW * .75); g.stroke(body);
    g.fillStyle = '#121008'; g.beginPath(); g.ellipse(C[0], C[1], Math.max(.8, sz * .07), Math.max(1.5, sz * .25 * open), 0, 0, TAU); g.fill();
    if (e && open > .6) { e.fillStyle = def.pal.eyeGlow; e.globalAlpha = .75; e.beginPath(); e.arc(C[0], C[1], Math.min(40, Math.max(3, sz * .16)), 0, TAU); e.fill(); e.globalAlpha = 1; }
    // arcada: sombra dura sobre o olho (peso em Vhagar)
    const lid = polyPath([pts[3], pts[2], pts[1], pts[0], scale(1, 1.55), scale(2, 1.6)]);
    g.fillStyle = pal.back.s; g.fill(lid);
    g.strokeStyle = o.line; g.lineWidth = Math.max(1.1, o.LW * (def.name === 'vhagar' ? 1.05 : .8)); g.beginPath(); g.moveTo(pts[3][0], pts[3][1]); g.lineTo(pts[2][0], pts[2][1]); g.lineTo(pts[1][0], pts[1][1]); g.lineTo(pts[0][0], pts[0][1]); g.stroke();
  };
}

// asa: braço em tubo, dedos afinados e painéis de membrana com bordas recortadas.
export function wingPoints(def, sk, side) {
  const P = sk.P, W = def.wing;
  const flap = (side < 0 ? P.flapL : P.flapR) ?? P.flap, fold = (side < 0 ? P.foldL : P.foldR) ?? P.fold, sweep = P.sweep, lag = P.lag;
  const chest = sk.sp[sk.nl + Math.floor(sk.nt * .72)];
  const S0 = [chest.p[0], chest.p[1] + chest.r * .55, side * chest.r * .72];
  const dir = (th, y = 0) => { const c = Math.cos(th), s = Math.sin(th); return norm([s, y, side * c]); };
  const th1 = (-22 - 42 * fold + sweep * 30) * D, th2 = (34 + 12 * fold + sweep * 18) * D;
  const elb = madd(S0, dir(th1, .2), W.hum);
  const wr = madd(elb, dir(th2 - 90 * fold * D, .05), W.fore * (1 - .18 * fold));
  const fan0 = [12, -18, -48, -84].map(a => (a + sweep * 22) * D);
  const fanF = [-112, -128, -142, -150].map(a => a * D);
  const fingers = W.fing.map((L, i) => {
    const th = fan0[i] + (fanF[i] - fan0[i]) * fold; let p = wr, d = dir(th, .02); const pts = [p];
    const segs = 4;
    for (let s = 0; s < segs; s++) { d = norm([d[0], d[1] - (lag * .09 + fold * .06), d[2]]); p = madd(p, d, L * (1 - .25 * fold) / segs); pts.push(p); }
    return pts;
  });
  const hipN = sk.sp[sk.nl + 1];
  const B = [hipN.p[0], hipN.p[1] + hipN.r * .55, side * hipN.r * .75];
  const flapRot = v => {   // batida em torno do eixo longitudinal, com defasagem nas pontas
    const d = sub(v, S0), r = Math.hypot(d[1], d[2]); const ang = side * (flap + lag * clamp(Math.hypot(d[0], d[2]) / (W.hum + W.fore + W.fing[1]))) ;
    const c = Math.cos(ang), s = Math.sin(ang);
    return [v[0], S0[1] + d[1] * c + d[2] * s, S0[2] - d[1] * s + d[2] * c];
  };
  return { S: S0, E: flapRot(elb), Wr: flapRot(wr), F: fingers.map(f => f.map(flapRot)), B, side };
}
function wingDraw(def, sk, root, cam, L, pal, side, o) {
  const w = wingPoints(def, sk, side), W = (q) => project(cam, toWorld(root, q));
  const zc = dot(sub(toWorld(root, w.Wr), cam.p), cam.f);
  const Pm = def.pal, tp = c => tintCol(c, o.cm);
  const panels = [];
  const fin = i => w.F[i];
  const scal = (a, b, depth, n = 8) => { const m = lerp3(a, b, .5); const inner = lerp3(m, w.Wr, depth); const o = []; for (let i = 0; i <= n; i++) { const t = i / n, it = 1 - t; o.push([it * it * a[0] + 2 * it * t * inner[0] + t * t * b[0], it * it * a[1] + 2 * it * t * inner[1] + t * t * b[1], it * it * a[2] + 2 * it * t * inner[2] + t * t * b[2]]); } return o; };
  const tip = i => fin(i)[fin(i).length - 1];
  panels.push({ c: [w.Wr], pts: [...fin(0), ...scal(tip(0), tip(1), .1), ...fin(1).slice().reverse()], id: 0 });
  panels.push({ pts: [...fin(1), ...scal(tip(1), tip(2), .12), ...fin(2).slice().reverse()], id: 1 });
  panels.push({ pts: [...fin(2), ...scal(tip(2), tip(3), .14), ...fin(3).slice().reverse()], id: 2 });
  panels.push({ pts: [w.E, w.Wr, ...fin(3).slice(1), ...scal(tip(3), w.B, .18), w.S].filter(Boolean), id: 3 });
  const proj = panels.map(p => p.pts.map(W));
  const edgeBone = (arr, wid, col, g) => { for (let i = 0; i < arr.length - 1; i++) { const A = W(arr[i]), B = W(arr[i + 1]); if (!A || !B) continue; g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = Math.max(1, wid * A[3] * (1 - i / arr.length * .75)); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); } };
  const n3 = (P) => { const a = toWorld(root, P[0]), b = toWorld(root, P[3]), c = toWorld(root, P[6]); return norm(cross(sub(b, a), sub(c, a))); };
  // braço como tubo
  const arm = limb([w.S, w.E, w.Wr], [def.wing.thick * 1.15, def.wing.thick * .8, def.wing.thick * .55], root, cam, L, pal.arm);
  const out = [];
  const rip = (o.rips || []).filter(r => r.side === side);
  out.push({ z: zc, draw: (g, e) => {
    if (o.sil) { for (const pp of proj) { if (pp.some(p => !p)) continue; g.fillStyle = o.sil; g.fill(polyPath(pp)); } drawQuads(g, e, arm, { silhouette: o.sil, lw: o.LW }); for (let i = 0; i < 4; i++) edgeBone(fin(i), def.wing.thick * .55, o.sil, g); return; }
    panels.forEach((p, idx) => {
      const pp = proj[idx]; if (pp.some(q => !q)) return;
      const n = n3(p.pts), lit = dot(n, L), fc = dot(n, sub(cam.p, toWorld(root, w.Wr)));
      const under = fc * (side > 0 ? -1 : 1) > 0;   // convenção do desenho: face inferior = rosa/clara
      const backlit = lit * fc < 0;
      let col = backlit ? Pm.memLit : (under ? Pm.memUnder : Pm.memTop);
      if (!backlit && Math.abs(lit) < .25) col = Pm.mem2;
      g.fillStyle = tp(col);
      const P2 = polyPath(pp);
      if (rip.length) { for (const r of rip) if (r.panel === idx) { const c = W(lerp3(p.pts[Math.floor(p.pts.length * r.a)], p.pts[Math.floor(p.pts.length * r.b)], .5)); if (c) { const R = r.size * c[3], m = []; for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; const q = R * (j % 2 ? .35 : 1); m.push([c[0] + Math.cos(a + r.rot) * q, c[1] + Math.sin(a + r.rot) * q]); } const Rr = polyPath(m); P2.addPath(Rr); } } }
      const rsw = o.rim && o.rim.rimShift;
      if (rsw) { const fc0 = g.fillStyle; g.save(); g.clip(P2, 'evenodd'); g.fillStyle = backlit ? '#ffe2b0' : o.rim.rimCol; g.fill(P2, 'evenodd'); g.translate(-rsw[0] * .8, -rsw[1] * .8); g.fillStyle = fc0; g.fill(P2, 'evenodd'); g.restore(); }
      else g.fill(P2, 'evenodd');
      if (e) { e.fillStyle = backlit ? rgbaHex(Pm.memLit, .28) : '#000'; e.fill(polyPath(pp)); }
      g.strokeStyle = tp(Pm.memLine); g.lineWidth = Math.max(1, o.LW * .7); g.lineJoin = 'round'; g.stroke(P2);
      // dobras da membrana: traços curtos que partem da borda de fuga em direção ao punho
      if (idx < 3) { const wr = W(w.Wr), m0 = fin(idx).length, sc = 9; g.strokeStyle = tp(Pm.mem2); g.lineWidth = Math.max(1, o.LW * .45); g.lineCap = 'round';
        if (wr) for (let k = 2; k < sc - 1; k += 2) { const q = pp[m0 + k]; if (!q) continue; const fx = q[0] + (wr[0] - q[0]) * .34, fy = q[1] + (wr[1] - q[1]) * .34; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(fx, fy); g.stroke(); } }
    });
    drawQuads(g, e, arm, { line: pal.arm.l, lw: o.LW, ...o.rim });
    for (let i = 0; i < 4; i++) { edgeBone(fin(i), def.wing.thick * .6, pal.arm.l, g); edgeBone(fin(i), def.wing.thick * .36, pal.arm.f, g); }
    // garra do punho
    const a = W(w.Wr), b = W(add(w.Wr, [def.wing.thick * 1.8, def.wing.thick * 1.2, 0])); if (a && b) { const pp = polyPath([[a[0] - 3, a[1] - 3], b, [a[0] + 3, a[1] + 3]]); g.fillStyle = pal.horn.f; g.strokeStyle = pal.horn.l; g.lineWidth = o.LW * .7; g.fill(pp); g.stroke(pp); }
  } });
  return out;
}
const rgbaHex = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
function tintCol(c, cm) { if (!cm) return c; const n = parseInt(c.slice(1), 16), v = [n >> 16 & 255, n >> 8 & 255, n & 255]; const m = cm.lit; return '#' + v.map((u, i) => Math.max(0, Math.min(255, Math.round(u * m[i]))).toString(16).padStart(2, '0')).join(''); }

// Membro contínuo: curva Catmull-Rom pelos pontos de controle, raio interpolado, quadro transportado e pontas fechadas.
function limb(ctrl, radii, root, cam, L, pal, sides = 12, taper = false) {
  const res = 7, pts = [], rr = [], n = ctrl.length - 1;
  for (let i = 0; i < n; i++) for (let k = 0; k < res; k++) {
    const u = k / res, p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(n, i + 2)];
    const u2 = u * u, u3 = u2 * u, cr = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
    pts.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1]), cr(p0[2], p1[2], p2[2], p3[2])]);
    rr.push(mixn(radii[i], radii[i + 1], u));
  }
  pts.push(ctrl[n]); rr.push(radii[n]);
  const V = [], N = [];
  let s = null;
  const m = pts.length;
  for (let i = 0; i <= m + 1; i++) {   // anéis extras de capa nas duas pontas
    const ii = clamp(i - 1, 0, m - 1), capR = (i === 0 || i === m + 1) ? .15 : 1;
    const a = pts[Math.max(0, ii - 1)], b = pts[Math.min(m - 1, ii + 1)], d = norm(sub(b, a));
    if (!s) { s = cross(d, [.2, 1, .1]); if (len(s) < .05) s = cross(d, [1, 0, 0]); s = norm(s); }
    s = norm(sub(s, mul(d, dot(s, d)))); const u = cross(s, d);
    const rv = [], rn = [];
    for (let j = 0; j < sides; j++) { const an = j / sides * TAU, nn = add(mul(s, Math.cos(an)), mul(u, Math.sin(an))); rv.push(toWorld(root, madd(pts[ii], nn, rr[ii] * capR))); rn.push(dirWorld(root, nn)); }
    V.push(rv); N.push(rn);
  }
  return gridQuads(cam, { V, N, mat: () => pal }, L);
}

function legDraw(def, sk, root, cam, L, pal, side, o) {
  const Lg = def.leg, P = sk.P, n = sk.sp[sk.nl + 1];
  const hip = [n.p[0], n.p[1] - n.r * .45, side * n.r * .8];
  const reach = o.leg.reach ?? P.reach, grip = o.leg.grip ?? P.grip;
  let foot;
  const tgt = o.leg.target ? toLocal(root, o.leg.target) : null;
  const L1 = Lg.thigh, L2 = Lg.shin;
  // recolhida em voo (pé junto à barriga, para trás) → estendida para agarrar
  const down = norm([mixn(-.96, .55, reach), mixn(-.2, -.95, reach), side * mixn(-.08, 0, reach)]);
  if (tgt) { const d = sub(tgt, hip), dl = Math.min(len(d), (L1 + L2) * .98); foot = madd(hip, norm(d), dl); }
  else foot = madd(hip, down, (L1 + L2) * mixn(.5, .95, reach));
  const tod = sub(foot, hip), dl = len(tod), a = (L1 * L1 - L2 * L2 + dl * dl) / (2 * dl), hg = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const fw = norm(cross(cross(norm(tod), [1, 0, 0]), norm(tod)));   // joelho sempre para a frente
  const knee = add(madd(hip, norm(tod), a), mul(fw[0] > 0 ? fw : mul(fw, -1), hg));
  const toe0 = madd(foot, norm([mixn(-1, .6, clamp(reach + grip * .3)), mixn(-.15, -.55, reach), 0]), Lg.foot);
  const tubeQ = (pts, rA, rB, palK) => limb(pts, [rA, (rA + rB) / 2, rB], root, cam, L, pal[palK], 8, true);
  // coxa musculosa → canela fina → pé: um único membro contínuo, sem juntas de caixa
  const thigh = limb([hip, knee, foot, toe0], [Lg.r * 1.9, Lg.r * 1.05, Lg.r * .62, Lg.r * .48], root, cam, L, pal.back, 12);
  const shin = [], fq = [];
  const toes = [];
  for (const dz of [-.7, 0, .7]) {
    let d = norm([.65, -.55 - grip * .3, dz * .6]), p = toe0; const pts = [p];
    for (let i = 0; i < 4; i++) { d = norm(add(d, [-.15 * grip, -.35 * grip, 0])); p = madd(p, d, Lg.toe / 4); pts.push(p); }
    toes.push(pts);
  }
  const tq = toes.map(tt => tubeQ(tt, Lg.r * .32, .03, 'horn'));
  const z = dot(sub(toWorld(root, knee), cam.p), cam.f);
  return [{ z, draw: (g, e) => {
    if (o.sil) { drawQuads(g, e, [...thigh, ...shin, ...fq, ...tq.flat()], { silhouette: o.sil, lw: o.LW }); return; }
    drawQuads(g, e, thigh, { line: pal.back.l, lw: o.LW, ...o.rim });
    drawQuads(g, e, shin, { line: pal.back.l, lw: o.LW, ...o.rim });
    drawQuads(g, e, fq, { line: pal.back.l, lw: o.LW * .9 });
    for (const q of tq) drawQuads(g, e, q, { line: pal.horn.l, lw: o.LW * .7 });
  } }];
}
