// Matemática 3D mínima e trilhas de chaves determinísticas (estado sempre calculado a partir do tempo).
export const W = 1080, H = 1920, TAU = Math.PI * 2, RAD = Math.PI / 180;
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = a => Math.hypot(a[0], a[1], a[2]);
export const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const madd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const rot = (v, ax, an) => { const c = Math.cos(an), s = Math.sin(an), d = dot(v, ax), x = cross(ax, v); return [v[0] * c + x[0] * s + ax[0] * d * (1 - c), v[1] * c + x[1] * s + ax[1] * d * (1 - c), v[2] * c + x[2] * s + ax[2] * d * (1 - c)]; };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const mixn = (a, b, k) => a + (b - a) * k;
export const sstep = (a, b, x) => smooth((x - a) / (b - a));
export const pow2in = x => clamp(x) ** 2, pow2out = x => 1 - (1 - clamp(x)) ** 2;

// Câmera de furo: base direita/cima calculada do alvo; roll em radianos.
export function camera(p, target, fov = 46, roll = 0, up = [0, 1, 0]) {
  const f = norm(sub(target, p));
  let r = cross(f, up); if (len(r) < 1e-4) r = cross(f, [0, 0, 1]); r = norm(r);
  let u = cross(r, f);
  if (roll) { r = rot(r, f, roll); u = rot(u, f, roll); }
  const focal = (H / 2) / Math.tan(fov * RAD / 2);
  return { p, f, r, u, focal, fov, roll, near: 1.5 };
}
export function project(c, q) {
  const d = sub(q, c.p), z = dot(d, c.f);
  if (z < c.near) return null;                       // nunca projetar pontos atrás do plano próximo
  const k = c.focal / z;
  return [W / 2 + dot(d, c.r) * k, H / 2 - dot(d, c.u) * k, z, k];
}

// Trilha: [[t, v...], ...]; valores numéricos ou vetores. Catmull-Rom em tempo não uniforme simplificado.
export function track(keys) {
  const T = keys.map(k => k[0]);
  const dim = keys[0].length - 1, last = keys.length - 1;
  return t => {
    if (t <= T[0]) return dim === 1 ? keys[0][1] : keys[0].slice(1);
    if (t >= T[last]) return dim === 1 ? keys[last][1] : keys[last].slice(1);
    let i = 0; while (t > T[i + 1]) i++;
    const u = (t - T[i]) / (T[i + 1] - T[i]);
    const P0 = keys[Math.max(0, i - 1)], P1 = keys[i], P2 = keys[i + 1], P3 = keys[Math.min(last, i + 2)];
    const dt = T[i + 1] - T[i], out = [];
    const m = (a, b, ta, tb) => (b - a) / Math.max(1e-6, tb - ta) * dt;
    for (let d = 1; d <= dim; d++) {
      const m1 = m(P0[d], P2[d], P0[0], P2[0]), m2 = m(P1[d], P3[d], P1[0], P3[0]);
      const u2 = u * u, u3 = u2 * u;
      out.push((2 * u3 - 3 * u2 + 1) * P1[d] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * P2[d] + (u3 - u2) * m2);
    }
    return dim === 1 ? out[0] : out;
  };
}
// Interpolação de poses por chaves, com ease por segmento (sem overshoot).
export function ptrack(keys) {
  return t => {
    if (t <= keys[0][0]) return keys[0][1];
    const n = keys.length - 1;
    if (t >= keys[n][0]) return keys[n][1];
    let i = 0; while (t > keys[i + 1][0]) i++;
    const u = smooth((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    const A = keys[i][1], B = keys[i + 1][1], O = {};
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const a = A[k] ?? B[k], b = B[k] ?? A[k];
      O[k] = typeof a === 'number' ? a + (b - a) * u : (u < .5 ? a : b);
    }
    return O;
  };
}
// Base de orientação (F frente, U cima, R direita) a partir de rumo/inclinação/rolagem.
export function basis(hd, pt, bk) {
  const F = [Math.cos(pt) * Math.cos(hd), Math.sin(pt), -Math.cos(pt) * Math.sin(hd)];
  let R = norm(cross(F, [0, 1, 0]));
  let U = cross(R, F);
  if (bk) { U = rot(U, F, bk); R = rot(R, F, bk); }
  return { F, U, R };
}
export function hashn(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
