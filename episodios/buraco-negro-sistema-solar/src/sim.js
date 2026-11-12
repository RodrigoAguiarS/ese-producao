// Integração N-corpos newtoniana plana (leapfrog KDK, passo fixo) do Sol, dos oito planetas, de um buraco negro e de cometas de teste.
// Unidades: UA, ano, massa solar (G = 4π²). Esquema ilustrativo: plano único, planetas em órbitas circulares iniciais, fases por seed.
// Determinístico: a mesma entrada produz exatamente a mesma saída (sem aleatoriedade fora do mulberry com seed).
import { mulberry } from '/core/lib.js';

export const G = 4 * Math.PI * Math.PI;
export const KMS = 0.21094502;            // 1 km/s em UA/ano
export const PLANETS = [
  { name: 'Mercúrio', a: 0.387, m: 1.66e-7 }, { name: 'Vênus', a: 0.723, m: 2.45e-6 }, { name: 'Terra', a: 1.0, m: 3.0e-6 }, { name: 'Marte', a: 1.524, m: 3.23e-7 },
  { name: 'Júpiter', a: 5.203, m: 9.55e-4 }, { name: 'Saturno', a: 9.537, m: 2.86e-4 }, { name: 'Urano', a: 19.19, m: 4.37e-5 }, { name: 'Netuno', a: 30.07, m: 5.15e-5 }];
export const NCOM = 36;

/** sc: {b (UA, parâmetro de impacto assintótico), mass (M☉), v (km/s), dir (rad: direção do movimento), D0 (UA, distância inicial), tMax (anos de integração), ds (amostragem em anos), seed, phase0} */
export function runScenario(sc) {
  const rnd = mulberry(sc.seed);
  const N = 1 + PLANETS.length + 1, NC = NCOM;                 // 0 Sol, 1..8 planetas, 9 buraco negro
  const m = new Float64Array(N), x = new Float64Array(N), y = new Float64Array(N), vx = new Float64Array(N), vy = new Float64Array(N);
  m[0] = 1;
  PLANETS.forEach((p, i) => {
    const k = i + 1, ph = rnd() * Math.PI * 2, v = Math.sqrt(G / p.a);
    m[k] = p.m; x[k] = p.a * Math.cos(ph); y[k] = p.a * Math.sin(ph); vx[k] = -v * Math.sin(ph); vy[k] = v * Math.cos(ph);
  });
  // cometas de teste: elipses de baixa excentricidade entre 42 e 110 UA, progrados, no periélio/afélio sorteado
  const cx = new Float64Array(NC), cy = new Float64Array(NC), cvx = new Float64Array(NC), cvy = new Float64Array(NC);
  for (let i = 0; i < NC; i++) {
    const a = 42 + rnd() * 68, e = rnd() * .22, ph = rnd() * Math.PI * 2, r = a * (1 - e * e) / (1 + e * Math.cos(rnd() * Math.PI * 2));
    const v = Math.sqrt(G * (2 / r - 1 / a));
    cx[i] = r * Math.cos(ph); cy[i] = r * Math.sin(ph); cvx[i] = -v * Math.sin(ph); cvy[i] = v * Math.cos(ph);
  }
  // buraco negro: parte de D0, na direção oposta ao movimento, deslocado lateralmente por b
  const bh = N - 1, vb = sc.v * KMS, ux = Math.cos(sc.dir), uy = Math.sin(sc.dir), px = -uy, py = ux;
  m[bh] = sc.mass; x[bh] = -ux * sc.D0 + px * sc.b; y[bh] = -uy * sc.D0 + py * sc.b; vx[bh] = ux * vb; vy[bh] = uy * vb;
  // barycentro do sistema Sol+planetas em repouso
  let mx = 0, my = 0, mt = 0;
  for (let i = 0; i < bh; i++) { mx += m[i] * vx[i]; my += m[i] * vy[i]; mt += m[i]; }
  for (let i = 0; i < bh; i++) { vx[i] -= mx / mt; vy[i] -= my / mt; }

  const dt = sc.dt || 0.002, nsteps = Math.round(sc.tMax / dt), every = Math.max(1, Math.round(sc.ds / dt));
  const nf = Math.floor(nsteps / every) + 1, stride = (N + NC) * 4;
  const out = new Float32Array(nf * stride);
  const ax = new Float64Array(N), ay = new Float64Array(N), cax = new Float64Array(NC), cay = new Float64Array(NC);
  const eps2 = 1e-6;
  const acc = () => {
    ax.fill(0); ay.fill(0);
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const dx = x[j] - x[i], dy = y[j] - y[i], r2 = dx * dx + dy * dy + eps2, inv = G / (r2 * Math.sqrt(r2));
      ax[i] += inv * m[j] * dx; ay[i] += inv * m[j] * dy; ax[j] -= inv * m[i] * dx; ay[j] -= inv * m[i] * dy;
    }
    for (let c = 0; c < NC; c++) {
      let axc = 0, ayc = 0;
      for (let j = 0; j < N; j++) {
        const dx = x[j] - cx[c], dy = y[j] - cy[c], r2 = dx * dx + dy * dy + eps2, inv = G * m[j] / (r2 * Math.sqrt(r2));
        axc += inv * dx; ayc += inv * dy;
      }
      cax[c] = axc; cay[c] = ayc;
    }
  };
  const store = f => {
    let o = f * stride;
    for (let i = 0; i < N; i++) { out[o++] = x[i]; out[o++] = y[i]; out[o++] = vx[i]; out[o++] = vy[i]; }
    for (let c = 0; c < NC; c++) { out[o++] = cx[c]; out[o++] = cy[c]; out[o++] = cvx[c]; out[o++] = cvy[c]; }
  };
  acc(); store(0);
  for (let s = 1; s <= nsteps; s++) {
    for (let i = 0; i < N; i++) { vx[i] += .5 * dt * ax[i]; vy[i] += .5 * dt * ay[i]; x[i] += dt * vx[i]; y[i] += dt * vy[i]; }
    for (let c = 0; c < NC; c++) { cvx[c] += .5 * dt * cax[c]; cvy[c] += .5 * dt * cay[c]; cx[c] += dt * cvx[c]; cy[c] += dt * cvy[c]; }
    acc();
    for (let i = 0; i < N; i++) { vx[i] += .5 * dt * ax[i]; vy[i] += .5 * dt * ay[i]; }
    for (let c = 0; c < NC; c++) { cvx[c] += .5 * dt * cax[c]; cvy[c] += .5 * dt * cay[c]; }
    if (s % every === 0) store(s / every);
  }
  return new Run(out, nf, N, NC, sc.ds, sc);
}

export class Run {
  constructor(data, nf, N, NC, ds, sc) { this.d = data; this.nf = nf; this.N = N; this.NC = NC; this.ds = ds; this.sc = sc; this.stride = (N + NC) * 4; this.bh = N - 1; }
  /** estado interpolado (Hermite cúbico por posição e velocidade) do corpo `i` (0..N-1) ou do cometa `N + c` no instante s (anos) */
  at(i, s) {
    const f = Math.min(this.nf - 1.0001, Math.max(0, s / this.ds)), k = Math.floor(f), u = f - k;
    const o0 = k * this.stride + i * 4, o1 = o0 + this.stride, d = this.d, h = this.ds;
    const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return [h00 * d[o0] + h10 * h * d[o0 + 2] + h01 * d[o1] + h11 * h * d[o1 + 2], h00 * d[o0 + 1] + h10 * h * d[o0 + 3] + h01 * d[o1 + 1] + h11 * h * d[o1 + 3],
      d[o0 + 2] * (1 - u) + d[o1 + 2] * u, d[o0 + 3] * (1 - u) + d[o1 + 3] * u];
  }
  /** posição heliocêntrica (relativa ao Sol no mesmo instante) */
  helio(i, s) { const a = this.at(i, s), b = this.at(0, s); return [a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]]; }
  /** elementos osculantes heliocêntricos: a (UA), e, ω (rad); e ≥ 1 ou a ≤ 0 significa trajetória aberta */
  elements(i, s) {
    const [x, y, vx, vy] = this.helio(i, s), r = Math.hypot(x, y), v2 = vx * vx + vy * vy, mu = G * (1 + (i < this.N ? 0 : 0));
    const E = v2 / 2 - mu / r, a = -mu / (2 * E), h = x * vy - y * vx;
    const ex = (v2 - mu / r) * x / mu - (x * vx + y * vy) * vx / mu, ey = (v2 - mu / r) * y / mu - (x * vx + y * vy) * vy / mu;
    return { a, e: Math.hypot(ex, ey), w: Math.atan2(ey, ex), h, r, E };
  }
  bhState(s) { return this.at(this.bh, s); }
  /** periélio do buraco negro em relação ao Sol (UA) e instante (anos) pela amostragem fina */
  peri() {
    let best = 1e9, bs = 0;
    for (let k = 0; k < this.nf; k++) {
      const o = k * this.stride, dx = this.d[o + this.bh * 4] - this.d[o], dy = this.d[o + this.bh * 4 + 1] - this.d[o + 1], r = Math.hypot(dx, dy);
      if (r < best) { best = r; bs = k * this.ds; }
    }
    return { q: best, t: bs };
  }
}
