// Geometria própria deste episódio: peças wireframe {v,e,q} montadas por quadro e passadas ao engine (prepModel).
// Unidades de palco (pad do projetor com raio ~1,05 em y = 0), y para cima. Tudo determinístico.
import { prepModel } from './engine/holo.js';

export const TAU = Math.PI * 2;
export const D2R = Math.PI / 180;

export function piece(id, o = {}) { return { id, v: [], e: [], q: [], explode: o.explode || [0, 0, 0], ...(o.hot ? { hot: true } : {}), ...(o.internal ? { internal: true } : {}), ...(o.box === false ? { box: false } : {}) }; }
const vtx = (p, x, y, z) => { p.v.push(x, y, z); return p.v.length / 3 - 1; };

// Linha poligonal (pontos 3D)
export function poly(p, pts, closed = false) {
  const ids = pts.map(q => vtx(p, q[0], q[1], q[2]));
  for (let i = 0; i < ids.length - (closed ? 0 : 1); i++) p.e.push(ids[i], ids[(i + 1) % ids.length]);
  return ids;
}
// Círculo no plano definido por u, w (vetores unitários) com centro c
export function circ(p, c, r, seg, u = [1, 0, 0], w = [0, 0, 1], a0 = 0, a1 = TAU, closed = true) {
  const n = closed ? seg : seg + 1, pts = [];
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / seg; pts.push([c[0] + (u[0] * Math.cos(a) + w[0] * Math.sin(a)) * r, c[1] + (u[1] * Math.cos(a) + w[1] * Math.sin(a)) * r, c[2] + (u[2] * Math.cos(a) + w[2] * Math.sin(a)) * r]); }
  return poly(p, pts, closed);
}
// Esfera: paralelos + meridianos (rot = giro em torno de y), com faces quad para o Fresnel
export function sphere(p, c, r, o = {}) {
  const lat = o.lat ?? 7, lon = o.lon ?? 12, seg = o.seg ?? 40, rot = o.rot || 0, sy = o.sy ?? 1, sx = o.sx ?? 1;
  for (let i = 1; i < lat; i++) {
    const ph = -Math.PI / 2 + Math.PI * i / lat, y = Math.sin(ph) * r * sy, rr = Math.cos(ph) * r;
    circ(p, [c[0], c[1] + y, c[2]], rr, seg, [sx, 0, 0], [0, 0, 1]);
  }
  for (let j = 0; j < lon; j++) {
    const th = rot + TAU * j / lon, pts = [];
    for (let i = 0; i <= seg / 2; i++) { const ph = -Math.PI / 2 + Math.PI * i / (seg / 2); pts.push([c[0] + Math.cos(ph) * Math.sin(th) * r * sx, c[1] + Math.sin(ph) * r * sy, c[2] + Math.cos(ph) * Math.cos(th) * r]); }
    poly(p, pts);
  }
}
// ponto da superfície por lon/lat (graus); rot (rad) gira a Terra em torno de y
export function ll(c, r, lon, lat, rot = 0) {
  const a = lon * D2R + rot, b = lat * D2R;
  return [c[0] + r * Math.cos(b) * Math.sin(a), c[1] + r * Math.sin(b), c[2] + r * Math.cos(b) * Math.cos(a)];
}
export function coast(p, c, r, lines, rot) { for (const L of lines) poly(p, L.map(([lo, la]) => ll(c, r * 1.004, lo, la, rot))); }

// Lua com crateras: anéis sobre a superfície (silhueta característica)
const CRATERS = [[20, 30, .22], [-40, -10, .3], [70, -35, .18], [-10, 55, .16], [120, 15, .26], [-120, -40, .2], [180, 40, .22], [-80, 30, .14]];
export function moonBody(p, c, r, rot = 0) {
  sphere(p, c, r, { lat: 6, lon: 10, seg: 32, rot });
  for (const [lo, la, s] of CRATERS) {
    const n = ll([0, 0, 0], 1, lo, la, rot), ref = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
    const u = norm(cross(n, ref)), w = cross(n, u), cc = [c[0] + n[0] * r * 1.005, c[1] + n[1] * r * 1.005, c[2] + n[2] * r * 1.005];
    circ(p, cc, r * s, 14, u, w);
  }
}
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

// Órbita: elipse no plano xz (e = excentricidade, w0 = argumento do pericentro) com marcas
export function orbit(p, c, a, e = 0, w0 = 0, seg = 120, ticks = 0) {
  const pts = [];
  for (let i = 0; i < seg; i++) { const f = TAU * i / seg, r = a * (1 - e * e) / (1 + e * Math.cos(f)); pts.push([c[0] + r * Math.cos(f + w0), c[1], c[2] + r * Math.sin(f + w0)]); }
  poly(p, pts, true);
  for (let k = 0; k < ticks; k++) {
    const f = TAU * k / ticks, r = a * (1 - e * e) / (1 + e * Math.cos(f)), d = [Math.cos(f + w0), 0, Math.sin(f + w0)];
    poly(p, [add(c, mul(d, r * .975)), add(c, mul(d, r * 1.025))]);
  }
}
export function orbitPos(c, a, e, w0, f) { const r = a * (1 - e * e) / (1 + e * Math.cos(f)); return [c[0] + r * Math.cos(f + w0), c[1], c[2] + r * Math.sin(f + w0)]; }

// Placa de terreno extrudada em z (perfil x→y), com cortes transversais
export function profileSlab(p, prof, z0, z1, slices = 5) {
  const rows = [];
  for (let k = 0; k < slices; k++) { const z = z0 + (z1 - z0) * k / (slices - 1); rows.push(poly(p, prof.map(([x, y]) => [x, y, z]))); }
  for (let i = 0; i < prof.length; i += 2) for (let k = 0; k < slices - 1; k++) p.e.push(rows[k][i], rows[k + 1][i]);
  // base e laterais da placa
  const xa = prof[0][0], xb = prof[prof.length - 1][0];
  for (const z of [z0, z1]) poly(p, [[xa, prof[0][1], z], [xa, 0, z], [xb, 0, z], [xb, prof[prof.length - 1][1], z]]);
  for (const x of [xa, xb]) poly(p, [[x, 0, z0], [x, 0, z1]]);
}
// Superfície de água: grade horizontal em altura h entre x0..x1 (cortada pelo terreno fora)
export function waterSheet(p, x0, x1, h, z0, z1, nx = 14, nz = 4, wav = 0, ph = 0) {
  for (let k = 0; k < nz; k++) { const z = z0 + (z1 - z0) * k / (nz - 1), pts = []; for (let i = 0; i <= nx * 2; i++) { const x = x0 + (x1 - x0) * i / (nx * 2); pts.push([x, h + Math.sin(x * 9 + ph + k) * wav, z]); } poly(p, pts); }
  for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx; poly(p, [[x, h, z0], [x, h, z1]]); }
}
// Silhueta 2D extrudada (como modelFromPath, mas como peça montável), em plano xy, profundidade d
export function extrude(p, pts2, at, s, d = .04, ribs = 2) {
  const n = pts2.length, ids = [];
  for (const z of [-d / 2, d / 2]) ids.push(poly(p, pts2.map(([x, y]) => [at[0] + x * s, at[1] + y * s, at[2] + z]), true));
  for (let i = 0; i < n; i += ribs) p.e.push(ids[0][i], ids[1][i]);
  for (let i = 0; i < n; i++) p.q.push(ids[0][i], ids[0][(i + 1) % n], ids[1][(i + 1) % n], ids[1][i]);
}
// Monta um modelo do engine a partir de partes {id, anchor, center?, pieces:[...]}
export function model(parts) { return prepModel({ name: 'm', parts: parts.map(P => ({ ...P, pieces: P.pieces.map(c => ({ ...c, v: c.v.slice(), e: c.e.slice(), q: c.q.slice() })) })) }); }

// Silhuetas (contornos próprios, desenhados para este episódio)
export const OWL = [[0, 0], [.18, .02], [.3, .12], [.34, .3], [.32, .5], [.36, .66], [.3, .74], [.24, .68], [.16, .76], [.06, .8], [-.04, .78], [-.12, .72], [-.2, .76], [-.24, .66], [-.22, .5], [-.26, .32], [-.22, .14], [-.1, .02]];
export const OWL_EYES = [[-.06, .62, .06], [.13, .62, .06]];
export const RODENT = [[-.4, 0], [-.3, .08], [-.12, .14], [.06, .15], [.2, .12], [.3, .16], [.34, .22], [.4, .2], [.44, .12], [.48, .08], [.42, .04], [.3, 0], [.14, -.02], [-.1, -.02], [-.3, -.02], [-.55, .04], [-.7, .02], [-.56, -.01]];
export const PERSON = [[-.06, 0], [-.05, .45], [-.12, .9], [-.1, 1.0], [-.04, .98], [-.05, 1.08], [0, 1.16], [.05, 1.08], [.04, .98], [.1, 1.0], [.12, .9], [.05, .45], [.06, 0], [.01, 0], [0, .42], [-.01, 0]];
