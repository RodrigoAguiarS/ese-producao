// Cenas 5 e 6: "A radiação espacial" (tilt down pela pilha da atmosfera) e "As auroras" (vista de cima sobre o polo)
import { spaceStage, sunGlow, textsOf, horizon, mk, sheet, skyPanel, starSheet, tint, TEAL, AMBER, PAPER, THREE, glowK, particles, strip, reveal, cut, text, SERIF, DEG, frontBand } from './kit.js';
import { clamp, lerp, seg, ss, eio, mulberry, TAU, vnoise } from './lib.js';

export function s5(E) {
  const S = mk({ light: [-.06, .02, -.1], lightR: .22, lightCol: '#ffcf90', key: .9, keyPos: [-.05, .3, .32], amb: .32, ambCol: '#6f86c8', floor: .25, shadowR: 7 }), U = S.U;
  S.sky = S.add(skyPanel({ w: .34, h: .62, z: -.142, y: 0, gain: .95, ppm: 1500, stars: 0,
    stops: [[0, '#03061a'], [.3, '#070d34'], [.4, '#1b2f86'], [.49, '#3b73c6'], [.55, '#8fc6f0'], [.595, '#ffd7a0'], [.64, '#1a2a5e'], [1, '#080d26']] }));
  starSheet(S, { z: -.125, w: .38, h: .62, seed: 51, n: 460, col: '#0b1240' });
  // faixas da atmosfera: folhas translúcidas com bordas de nuvem, do mais alto ao mais baixo
  const bands = [[.074, '#5f86e0', .6, -.118], [.05, '#6fa0e6', .65, -.11], [.026, '#8fb4ea', .7, -.1], [.004, '#a0c4f0', .72, -.092]].map(([y, col, tr, z], i) => {
    const m = S.add(sheet({ U, w: .36, h: .05, x: 0, y, z, trans: tr, shadow: false, recv: false, ppm: 4200, finish: { rim: .25, under: .1 },
      draw: c => { const R = mulberry(60 + i); c.fillStyle = PAPER; for (let k = 0; k < 22; k++) { c.beginPath(); c.ellipse((R() - .5) * .34, (R() - .5) * .02, .018 + R() * .03, .002 + R() * .004, 0, 0, TAU); c.fill(); } } }));
    return tint(m, col);
  });
  // ionosfera: faixa de brilho verde-água (luz aditiva, bordas suaves) onde as partículas colidem
  const iono = new THREE.Mesh(new THREE.PlaneGeometry(.5, .2), new THREE.ShaderMaterial({
    uniforms: { col: { value: new THREE.Color(TEAL) }, k: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 col; uniform float k; void main(){ float y = (vUv.y - .5) * .2; float a = exp(-y * y / (.011 * .011)) * (.75 + .25 * sin(vUv.x * 70. + y * 90.)); gl_FragColor = vec4(col * k * a * 1.3, 1.); }' }));
  iono.position.set(0, .062, -.095); iono.renderOrder = 2; S.scene.add(iono);
  // aldeia sobre a crista média: janelas acesas
  const village = S.add(sheet({ U, w: .3, h: .05, x: 0, y: -.02, z: -.027, trans: .04, shadow: false, recv: false, ppm: 9000, finish: { rim: .2, under: .1 },
    draw: c => { c.fillStyle = PAPER; const R = mulberry(77); let u = -.14; while (u < .14) { const w = .008 + R() * .008, h = .007 + R() * .009; c.fillRect(u, -.02, w, h + .002); c.beginPath(); c.moveTo(u - .0008, -.02 + h + .002); c.lineTo(u + w / 2, -.02 + h + .007 + R() * .002); c.lineTo(u + w + .0008, -.02 + h + .002); c.fill(); u += w + .004 + R() * .01; } },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.16, -.03, .32, .06); const R = mulberry(77); c.fillStyle = '#fff'; let u = -.14; while (u < .14) { const w = .008 + R() * .008, h = .007 + R() * .009; R(); R(); if (R() > .2) c.fillRect(u + w * .3, -.02 + h * .35, .0017, .0024); if (R() > .4) c.fillRect(u + w * .62, -.02 + h * .55, .0017, .0024); u += w + .004 + R() * .01; } },
    glow: 2.0, glowCol: '#ffc878', glowRes: 1 }));
  tint(village, '#0d1438');
  horizon(S, { seed: 71, y: -.045, holes: false });
  // partículas energéticas: descem pela alta atmosfera; quase todas morrem em colisões entre y=.09 e .035
  const NP = 90, Rr = mulberry(81), pp = [...Array(NP)].map(() => ({ x: (Rr() - .5) * .3, v: .045 + Rr() * .03, off: Rr(), yk: Rr() < .88 ? lerp(.092, .036, Math.pow(Rr(), .8)) : lerp(.03, .008, Rr()) }));
  const parts = particles(S, { n: NP, z: -.09, size: .0012, gain: 2.8 });
  const sparks = particles(S, { n: NP, z: -.088, size: .0026, gain: 3.2 });
  const sc = E.scene(5), SL = .45;
  let flash = 0;
  return {
    S,
    update(t) {
      const lt = t - sc.t0;
      S.sky.material.color.setScalar(.95);
      let fl = 0;
      parts.update(i => {
        const q = pp[i], ph = (t * q.v * .9 + q.off) % 1, y = lerp(.19, q.yk, ph), x = q.x + (.19 - y) * .35;
        return [x, y, ss(seg(lt, .1, .8)), -1.2, 2.4];
      });
      sparks.update(i => {
        const q = pp[i], ph = (t * q.v * .9 + q.off) % 1; if (ph > .16) return [0, 0, 0];
        const k = 1 - ph / .16, x = q.x + (.19 - q.yk) * .35; fl += k * (q.yk > .03 ? .08 : 0); return [x, q.yk, k * ss(seg(lt, .1, .8))];
      });
      iono.material.uniforms.k.value = .4 + clamp(fl, 0, 1.2);
      glowK(village, .85 + .12 * Math.sin(t * 2.3));
      // tilt down: o céu desce pelo quadro
      const k = eio(clamp(lt / (sc.t1 - sc.t0)));
      const cy = lerp(.058, -.012, k);
      S.cam.position.set(0, cy + .004, .42 - .02 * k); S.cam.lookAt(0, cy, -.08);
    },
    post() { return { focus: .5, aper: 3, maxCoc: 5, bloom: { strength: .42, radius: .55, threshold: 1.05 } }; },
    grade() { return { vig: .45 }; },
    texts: textsOf(S, 's5-'),
  };
}

// ——— cena 6: aurora vista de cima ———
function rays(c, { cx, cy, r0, amp, seed, ang0 = 0, ang1 = TAU, n = 150, len = .007, night = 0 }) {
  const R = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const a = lerp(ang0, ang1, i / n) + (R() - .5) * .02;
    const w = vnoise(a * 3.1 + seed) * 1 + vnoise(a * 7 + seed * 2) * .5, rr = r0 + amp * (w - .5) * 2;
    const nf = .35 + .65 * (.5 + .5 * Math.cos(a - night));
    const L = len * (.5 + R()) * nf, th = .0006 + R() * .0008;
    c.save(); c.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); c.rotate(a);
    const g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-.0003, -th / 2, L, th); c.restore();
  }
}
export function s6(E) {
  const S = spaceStage({ w: .34, seed: 61, stars: 500, light: [-.06, .1, -.1] }), U = S.U;
  sunGlow(S, -.085, .12, -.1);
  const X = 0, Y = .028, R = .052, D = R * 2 + .02;
  const ocean = S.add(sheet({ U, w: D, h: D, x: X, y: Y, z: -.08, trans: .5, shadow: false, recv: false, ppm: 8500, finish: { rim: .25, under: .15 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); } }));
  tint(ocean, '#17406e');
  const land = S.add(sheet({ U, w: D, h: D, x: X, y: Y, z: -.0785, trans: .25, shadow: false, recv: false, ppm: 8500, finish: { rim: .3, under: .15 },
    draw: c => { c.save(); c.beginPath(); c.arc(0, 0, R * .99, 0, TAU); c.clip(); c.fillStyle = PAPER; const Q = mulberry(14);
      for (let i = 0; i < 9; i++) { const a = Q() * TAU, rr = (.25 + Q() * .6) * R, bx = Math.cos(a) * rr, by = Math.sin(a) * rr, br = (.1 + Q() * .16) * R; c.beginPath(); for (let j = 0; j <= 22; j++) { const th = j / 22 * TAU, q = br * (.6 + .6 * vnoise(Math.cos(th) * 2 + i) * vnoise(Math.sin(th) * 2 + i * 3)); j ? c.lineTo(bx + Math.cos(th) * q, by + Math.sin(th) * q) : c.moveTo(bx + Math.cos(th) * q, by + Math.sin(th) * q); } c.fill(); }
      c.restore(); },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-D / 2, -D / 2, D, D); c.save(); c.beginPath(); c.arc(0, 0, R * .98, 0, TAU); c.clip(); const Q = mulberry(30); c.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { const a = Q() * TAU, rr = (.3 + Math.sqrt(Q()) * .68) * R; if (Math.cos(a - .6) > -.3 || Q() > .5) { c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, .0003 + Q() * .0004, 0, TAU); c.fill(); } } c.restore(); },
    glow: 1.0, glowCol: '#ffc878', glowRes: 1 }));
  tint(land, '#1f5a63');
  const rim = S.add(sheet({ U, w: D, h: D, x: X, y: Y, z: -.0825, trans: .5, shadow: false, recv: false, ppm: 5000, finish: { rim: 0, under: 0, grain: false },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, R * 1.04, 0, TAU); c.fill(); },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-D / 2, -D / 2, D, D); const g = c.createRadialGradient(0, 0, R * .97, 0, 0, R * 1.06); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.4, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 1.07, 0, TAU); c.fill(); }, glow: .8, glowCol: '#7fd6ff', glowRes: .8 }));
  tint(rim, '#8fc4e4');
  // estados da aurora: A (oval usual, em torno do polo) → B1 (alarga e desloca para o lado noturno) → B2 (fragmentos localizados)
  const shade = S.add(sheet({ U, w: D, h: D, x: X, y: Y, z: -.0775, trans: .03, shadow: false, recv: false, ppm: 3000, finish: { rim: 0, under: 0, grain: false },
    draw: c => { c.save(); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); const g = c.createLinearGradient(-R * .9, R * .7, R * .6, -R * .5); g.addColorStop(0, 'rgba(154,154,154,0)'); g.addColorStop(1, 'rgba(154,154,154,.7)'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); c.restore(); } }));
  tint(shade, '#040818');
  const states = [
    { cx: 0, cy: 0, r0: .0145, amp: .0022, seed: 5, n: 170, len: .0075 },
    { cx: .004, cy: -.003, r0: .021, amp: .004, seed: 9, n: 190, len: .01 },
    { cx: .006, cy: -.006, r0: .025, amp: .006, seed: 13, n: 120, len: .012, ang0: -.9, ang1: 3.4 },
  ];
  const au = states.map(o => {
    const m = S.add(sheet({ U, w: D, h: D, x: X, y: Y, z: -.07, trans: .1, shadow: false, recv: false, ppm: 8500, finish: { rim: 0, under: 0, grain: false },
      draw: c => { c.fillStyle = PAPER; rays(c, { ...o, night: -.6 + 3.14 }); },
      glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-D / 2, -D / 2, D, D); rays(c, { ...o, night: -.6 + 3.14 }); },
      glow: 2.6, glowCol: '#58ffb4', glowRes: 1 }));
    return tint(m, '#1b8a64');
  });
  horizon(S, { seed: 81, y: -.04, holes: true });
  const c1 = E.cue('s06_1'), sc = E.scene(6);
  const st = strip(S, 'Depende de mecanismos físicos', { x: 0, y: .0745, w: .09, size: .0047 });
  return {
    S,
    update(t) {
      const lt = t - sc.t0;
      S.sky.material.color.setScalar(.9);
      const wB1 = ss(seg(t, c1.t0 + .5, c1.t0 + 1.5)), wB2 = ss(seg(t, c1.t0 + 2.2, c1.t0 + 3.0));
      const flick = 1 + .12 * Math.sin(t * 5.3) * Math.sin(t * 2.7);
      glowK(au[0], (1 - wB1) * flick); glowK(au[1], wB1 * (1 - wB2) * flick); glowK(au[2], wB2 * flick);
      glowK(land, .9);
      const prog = clamp(lt / (sc.t1 - sc.t0));
      S.cam.position.set(0, .004, lerp(.46, .4, eio(prog))); S.cam.lookAt(0, .0, -.08);
      ocean.rotation.z = land.rotation.z = lerp(-.25, .25, prog);
      const r0 = c1.t0 + .05, r1 = sc.t1 + 1.2;
      reveal(st, ss(seg(t, r0, r0 + .8)) * (1 - ss(seg(t, r1 - .5, r1)))); st.visible = t > r0 - .02 && t < r1;
    },
    post() { return { focus: .5, aper: 3, maxCoc: 5, bloom: { strength: .5, radius: .6, threshold: 1.0 } }; },
    grade() { return { vig: .5 }; },
    texts: textsOf(S, 's6-'),
  };
}
