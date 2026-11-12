// Cenas 1 e 2: "O escudo invisível" e "O desaparecimento". Mesmo cenário (uma só Terra de papel), duas leituras:
// S1 = o campo desvia partículas âmbar (a curva aparece antes das linhas; depois as cascas verde-água acendem);
// S2 = a lâmpada verde-água apaga (o silêncio) e o vento solar segue reto até a atmosfera.
import { screenBox, horizon, starHoles, starSheet, mk, sheet, skyPanel, tint, TEAL, AMBER, PAPER, THREE, setTrans, glowK, lampOn, particles, strip, reveal, earth, frontBand, cut, DEG } from './kit.js';
import { clamp, lerp, seg, ss, eio, eo, ei, mulberry, TAU, vnoise, env } from './lib.js';

const TH = -0.62;                          // eixo Sol→Terra: gira o diagrama (o vento vai para a direita e para baixo)
const EX = 0.004, EY = 0.046, R = 0.027;  // Terra
const cs = Math.cos(TH), sn = Math.sin(TH);
const L2W = (u, v) => [EX + u * cs - v * sn, EY + u * sn + v * cs];

// linha de campo dipolar L (em raios), comprimida do lado do Sol e esticada na cauda (representação esquemática)
function loop(L, side) {
  const lm = Math.acos(Math.sqrt(1 / L)), pts = [];
  const kd = lerp(1, .52, clamp((L - 1.7) / 2.7)), kn = 1 + (L - 1) * 1.15;
  for (let i = 0; i <= 48; i++) {
    const lat = -lm + (2 * lm) * i / 48, r = L * Math.cos(lat) ** 2, u = r * Math.cos(lat), v = r * Math.sin(lat);
    pts.push([side < 0 ? -u * kd * R : u * kn * R, v * R]);
  }
  return pts;
}
// contorno da magnetopausa (bala achatada): nariz do lado do Sol, abre para a cauda
function pause(k = 1) {
  const pts = [], nose = -.062 * k;
  for (let u = nose; u <= .2; u += .004) { const f = (u - nose); const v = u < 0 ? .052 * Math.sqrt((u - nose) / (-nose)) : .052 + .22 * Math.pow(u, .9) * .8; pts.push([u, v * k]); }
  return pts;
}
// linhas de corrente do vento solar em torno de um obstáculo circular (escoamento potencial), pré-calculadas
function streamPath(v0, Rm) {
  const pts = [[-.2, v0]]; let [x, y] = pts[0];
  const vel = (x, y) => { const r2 = x * x + y * y, a = Rm * Rm / (r2 * r2); return [1 - Rm * Rm * (x * x - y * y) / (r2 * r2), -2 * Rm * Rm * x * y / (r2 * r2)]; };
  for (let i = 0; i < 4000 && x < .2; i++) {
    const h = .0008; const k1 = vel(x, y), k2 = vel(x + h / 2 * k1[0], y + h / 2 * k1[1]), k3 = vel(x + h / 2 * k2[0], y + h / 2 * k2[1]), k4 = vel(x + h * k3[0], y + h * k3[1]);
    x += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    const last = pts[pts.length - 1]; if (Math.hypot(x - last[0], y - last[1]) > .0016) pts.push([x, y]);
  }
  // comprimento acumulado
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1] };
}
function atPath(p, s) {
  const c = p.cum; if (s <= 0) return p.pts[0]; if (s >= p.len) return p.pts[p.pts.length - 1];
  let lo = 0, hi = c.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; (c[m] <= s) ? lo = m : hi = m; }
  const f = (s - c[lo]) / (c[hi] - c[lo] || 1); return [lerp(p.pts[lo][0], p.pts[hi][0], f), lerp(p.pts[lo][1], p.pts[hi][1], f)];
}

const NP = 110;
function field() {
  const Rr = mulberry(21), P = [];
  for (let i = 0; i < NP; i++) {
    const side = i % 2 ? 1 : -1, v0 = side * (i % 3 === 0 ? .004 + Rr() * R * .95 : .004 + Math.pow(Rr(), .8) * .095);
    const defl = streamPath(v0, .056);
    const hit = Math.abs(v0) < R * 1.06 ? -Math.sqrt(R * R * 1.12 - v0 * v0) : null;   // ponto de impacto (sem campo) na atmosfera
    P.push({ v0, defl, hit, off: Rr(), spd: .1 + Rr() * .04 });
  }
  return P;
}

// cenário comum às cenas 1 e 2
export function set(E, { shields = true } = {}) {
  const S = mk({ light: [-.07, .12, -.1], lightR: .17, lightCol: AMBER, key: 1.1, keyPos: [-.05, .3, .32], amb: .3, ambCol: '#6f86c8', floor: .2, shadowR: 7 });
  const U = S.U;
  S.sky = S.add(skyPanel({ w: .3, h: .52, z: -.142, stops: [[0, '#4a62c0'], [.55, '#2b3f93'], [1, '#101a52']], stars: 0, seed: 9, gain: .9, ppm: 1600 }));
  // sol: furo de luz no fundo (cresce de um ponto até o disco)
  const [sx, sy] = [-.058, .118];
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(.4, .4), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color('#ffc46a') }, k: { value: 0 }, rr: { value: .004 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 col; uniform float k, rr; void main(){ float r = length(vUv - .5) * .4; float core = smoothstep(rr, rr * .55, r); float halo = pow(max(0., 1. - r / (rr * 16.)), 2.6) * .55; gl_FragColor = vec4(col * k * (core * 3. + halo), 1.); }',
  }));
  sun.position.set(sx, sy, -.1); sun.renderOrder = 3; S.scene.add(sun); S.sun = sun;
  starSheet(S, { z: -.125, seed: 3, n: 520, col: '#0d164a' });
  const E_ = earth(S, { x: EX, y: EY, r: R, z: -.082, seed: 11, rot: 0 });
  // cascas do campo (cada uma é uma folha própria: acendem em sequência)
  const Ls = [1.7, 2.3, 3.0, 3.8, 4.7], shells = [];
  Ls.forEach((L, i) => {
    const m = S.add(sheet({ U, w: .3, h: .4, z: -.068 - i * .0007, trans: .1, shadow: false, recv: false, ppm: 6500, finish: { rim: .15, under: .1, grain: false },
      draw: c => { c.translate(EX, EY); c.rotate(TH); c.strokeStyle = PAPER; c.lineWidth = .00085; c.lineCap = 'round'; for (const side of [-1, 1]) for (const sg of [-1, 1]) { c.beginPath(); loop(L, side).forEach(([u, v], j) => j ? c.lineTo(u, v * sg) : c.moveTo(u, v * sg)); c.stroke(); } },
      glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.2, -.3, .4, .6); c.translate(EX, EY); c.rotate(TH); c.strokeStyle = '#fff'; c.lineWidth = .00085; c.lineCap = 'round'; for (const side of [-1, 1]) for (const sg of [-1, 1]) { c.beginPath(); loop(L, side).forEach(([u, v], j) => j ? c.lineTo(u, v * sg) : c.moveTo(u, v * sg)); c.stroke(); } },
      glow: 1.25, glowCol: TEAL, glowRes: .8 }));
    tint(m, '#0a3a30'); glowK(m, 0); m.visible = false; shells.push(m);
  });
  const mp = S.add(sheet({ U, w: .3, h: .4, z: -.0645, trans: .1, shadow: false, recv: false, ppm: 6500, finish: { rim: .15, under: .1, grain: false },
    draw: c => { c.translate(EX, EY); c.rotate(TH); c.strokeStyle = PAPER; c.lineWidth = .0017; c.lineCap = 'round'; for (const sg of [-1, 1]) { c.beginPath(); pause().forEach(([u, v], j) => j ? c.lineTo(u, v * sg) : c.moveTo(u, v * sg)); c.stroke(); } },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.2, -.3, .4, .6); c.translate(EX, EY); c.rotate(TH); c.strokeStyle = '#fff'; c.lineWidth = .0017; c.lineCap = 'round'; for (const sg of [-1, 1]) { c.beginPath(); pause().forEach(([u, v], j) => j ? c.lineTo(u, v * sg) : c.moveTo(u, v * sg)); c.stroke(); } },
    glow: 1.5, glowCol: TEAL, glowRes: .8 }));
  tint(mp, '#0a3a30'); glowK(mp, 0); mp.visible = false; shells.push(mp);
  // vento solar
  const P = field();
  const wind = particles(S, { n: NP, z: -.0795, size: .0012, gain: 2.8 });
  const sparks = particles(S, { n: NP, z: -.0785, size: .0036, gain: 3.2 });
  const band = horizon(S, { seed: 5, y: -.04 });
  return { S, U, E_, shells, P, wind, sparks, sun, band, sx, sy };
}

// posição das partículas: f = 0 → desviadas pelo campo; f = 1 → retas até a atmosfera (sem campo)
export function windFrame(W, t, { f, show, t0 = 1.5 }) {
  const { P, wind, sparks } = W;
  wind.update(i => {
    const p = P[i], len = p.defl.len, s0 = ((t * p.spd + p.off) % 1) * (len + .01);
    const d = atPath(p.defl, s0), vis = ss(seg(t, t0 + p.off * 1.4, t0 + p.off * 1.4 + .5)) * show;
    let u = d[0], v = d[1];
    let su = -.2 + s0, sc = 1;
    if (p.hit !== null && su > p.hit) { su = p.hit; sc = 0; }
    u = lerp(u, su, f); v = lerp(v, p.v0, f);
    const w = L2W(u, v), ang = TH + lerp(Math.atan2(d[1] - atPath(p.defl, Math.max(0, s0 - .004))[1], d[0] - atPath(p.defl, Math.max(0, s0 - .004))[0]), 0, f); return [w[0], w[1], vis * sc, ang, 2.4];
  });
  sparks.update(i => {
    const p = P[i]; if (p.hit === null || f < .5) return [0, 0, 0];
    const len = p.defl.len, s0 = ((t * p.spd + p.off) % 1) * (len + .01), su = -.2 + s0, dt = su - p.hit;
    const k = dt > 0 && dt < .02 ? 1 - dt / .02 : 0, w = L2W(p.hit, p.v0); return [w[0], w[1], k * ss(f * 2 - 1) * show * (.5 + .5 * k), 0, 1];
  });
}

export function s1(E) {
  const W = set(E), { S, U, shells, E_ } = W;
  const T = E.T, c2 = E.cue('s01_2'), tShield = E.word('s01_2', /escudo/i) ?? c2.t0 + .3;
  const tOff = E.fieldOff;                                   // instante em que o campo apaga (fim da cena)
  const stripA = strip(S, 'Experimento mental', { x: 0, y: .074, w: .08, size: .0049 });
  return {
    S,
    update(t) {
      const lt = t;
      // 0–0,45 s: só um furo de luz; depois o Sol abre, a lâmpada acende camada por camada
      const open = ss(seg(lt, .0, 1.6)); W.sun.material.uniforms.k.value = .55 + .45 * open; W.sun.material.uniforms.rr.value = lerp(.0022, .011, ss(seg(lt, .25, 1.7)));
      S.sky.material.color.setScalar(.9 * (.6 + .4 * ss(seg(lt, .5, 1.8))));
      U.uLightR.value = lerp(.02, .17, ss(seg(lt, .3, 1.8)));
      lampOn(S, lt, .45, 1.3, .1);
      const kl = ss(seg(lt, .45, 1.9)); S.key.intensity = S.base.key * kl; S.amb.intensity = S.base.amb * kl; glowK(E_.land, kl); glowK(E_.atm, kl);
      shells.forEach((m, i) => { const on = ss(seg(lt, tShield + i * .16, tShield + i * .16 + .5)), off = 1 - ss(seg(lt, tOff + i * .015, tOff + i * .015 + .22)); glowK(m, on * off); m.visible = on * off > .004; });
      // faixa da frente e tira de texto
      reveal(stripA, ss(seg(lt, 2.3, 3.1)) * (1 - ss(seg(lt, 7.0, 7.3))));
      stripA.visible = lt > 2.25 && lt < 7.35;
      const f = ss(seg(lt, tOff + .1, tOff + 1.6));
      windFrame(W, lt, { f, show: 1 });
      // câmera: dolly in quase frontal
      const k = eio(clamp(lt / 8.3)), z = lerp(.5, .385, k);
      S.cam.position.set(lerp(.004, -.002, k) + (vnoise(lt * .35 + 3) - .5) * .0006, .004 + (vnoise(lt * .35 + 17) - .5) * .0006, z);
      S.cam.lookAt(0, .0, -.08);
      S.focusD = z + .082;
    },
    post() { return { focus: S.focusD, aper: 2.5, maxCoc: 4, bloom: { strength: .42, radius: .55, threshold: 1.05 } }; },
    grade() { return { vig: .45 }; },
    texts() { return S.strips.filter(m => m.visible && m.material.userData.u.uRev.value > .995).map(m => ({ id: 's1-' + m.userData.strip.text, text: m.userData.strip.text, ...screenBox(S, m, m.userData.strip.w, m.userData.strip.h) })); },
  };
}

export function s2(E) {
  const W = set(E), { S, U, shells, E_ } = W;
  const T = E.T, tOff = E.fieldOff;
  const cA = E.cue('s02_1'), cB = E.cue('s02_2');
  const stA = strip(S, ['Linhas de campo:', 'representação científica'], { x: 0, y: .0745, w: .082, size: .0046 });
  const stB = strip(S, ['Experimento mental:', 'não é inversão de polos'], { x: 0, y: -.011, w: .082, size: .0046 });
  // o sol já está aceso; a lâmpada verde-água já foi apagada na cena 1
  W.sun.material.uniforms.k.value = 1; W.sun.material.uniforms.rr.value = .011;
  return {
    S,
    update(t) {
      shells.forEach(m => { glowK(m, 0); m.visible = false; });
      // últimos tremores de luz: o campo apaga em E.fieldOff (cena anterior); aqui só o vento solar chega mais perto
      const f = 1;
      windFrame(W, t, { f, show: 1, t0: -9 });
      S.sky.material.color.setScalar(.9);
      // tiras de papel: 1ª sobre as linhas, 2ª sobre o aviso do experimento
      const a0 = cA.t0 + .05, a1 = E.scene(2).t1 + .6, b0 = cA.t0 + .85, b1 = E.scene(2).t1 + .6;
      reveal(stA, ss(seg(t, a0, a0 + .7)) * (1 - ss(seg(t, a1 - .25, a1)))); stA.visible = t > a0 - .02 && t < a1;
      reveal(stB, ss(seg(t, b0, b0 + .7)) * (1 - ss(seg(t, b1 - .3, b1)))); stB.visible = t > b0 - .02 && t < b1;
      // câmera: dolly out + deriva lateral
      const k = eio(clamp((t - E.scene(2).t0) / 7.4)), z = lerp(.385, .47, k);
      S.cam.position.set(lerp(-.002, .014, k) + (vnoise(t * .35 + 3) - .5) * .0006, .004 + (vnoise(t * .35 + 17) - .5) * .0006, z);
      S.cam.lookAt(.004, .0, -.08);
      S.focusD = z + .082;
    },
    post() { return { focus: S.focusD, aper: 2.5, maxCoc: 4, bloom: { strength: .45, radius: .55, threshold: 1.05 } }; },
    grade() { return { vig: .5 }; },
    texts() { return S.strips.filter(m => m.visible && m.material.userData.u.uRev.value > .995).map((m, i) => ({ id: 's2-' + m.userData.strip.text, text: m.userData.strip.text, ...screenBox(S, m, m.userData.strip.w, m.userData.strip.h) })); },
  };
}
