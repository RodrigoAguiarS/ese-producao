// Cenas 3 e 4: "Satélites em risco" (travelling lateral com paralaxe) e "Navegação e bússolas" (rack focus entre camadas)
import { spaceStage, sunGlow, textsOf, horizon, sheet, tint, TEAL, AMBER, PAPER, THREE, glowK, particles, strip, reveal, satellite, cut, text, SERIF, DEG } from './kit.js';
import { clamp, lerp, seg, ss, eio, mulberry, TAU, vnoise } from './lib.js';

export function s3(E) {
  const S = spaceStage({ w: .42, seed: 7, stars: 600 }), U = S.U;
  sunGlow(S, -.09, .12, -.1);
  // limbo da Terra (lado noturno) com brilho de atmosfera: é a "faixa da frente" desta cena
  const rl = .22, cy = -.25;
  const atm = S.add(sheet({ U, w: .8, h: .5, x: 0, y: cy, z: -.025, trans: .2, shadow: false, recv: false, ppm: 5200, finish: { rim: 0, under: 0, grain: false },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, rl + .004, 0, TAU); c.fill(); },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.4, -.25, .8, .5); const g = c.createRadialGradient(0, 0, rl - .004, 0, 0, rl + .006); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.55, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rl + .007, 0, TAU); c.fill(); },
    glow: 1.6, glowCol: '#7fd0ff', glowRes: .6 }));
  tint(atm, '#9ad4ff');
  const limb = S.add(sheet({ U, w: .8, h: .5, x: 0, y: cy, z: -.02, trans: .03, shadow: false, recv: false, ppm: 5200, finish: { rim: .15, under: 0 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, rl, 0, TAU); c.fill(); },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.4, -.25, .8, .5); const Q = mulberry(5); c.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { const a = (.5 + (Q() - .5) * .9) * Math.PI, rr = rl - .0015 - Math.pow(Q(), 2.2) * .0072; c.beginPath(); c.arc(Math.cos(a) * rr, Math.sin(a) * rr, .00035 + Q() * .0004, 0, TAU); c.fill(); } },
    glow: 1.3, glowCol: '#ffc878', glowRes: 1 }));
  tint(limb, '#070b22');
  // satélites em três profundidades
  const defs = [[-.085, .075, -.092, .55, -.4], [.025, .082, -.09, .55, .3], [.105, .066, -.092, .55, -.2],
    [-.045, .052, -.062, 1, .5], [.036, .044, -.06, 1.35, -.25], [.098, .03, -.062, 1, .35], [-.12, .028, -.06, 1, 0], [.0, .0, -.034, 1.5, .2], [.14, .02, -.034, 1.5, -.3]];
  const sats = defs.map(d => satellite(S, { x: d[0], y: d[1], z: d[2], s: d[3], rot: d[4] }));
  const failIdx = 4;
  // energia: riscos âmbar diagonais atravessando o quadro
  const NP = 90, Rr = mulberry(33), pp = [...Array(NP)].map(() => ({ x: Rr() * .42 - .21, y: Rr() * .34 - .12, v: .035 + Rr() * .05 }));
  const parts = particles(S, { n: NP, z: -.058, size: .0011, gain: 2.8 });
  const sparks = particles(S, { n: 12, z: -.05, size: .0038, gain: 3.4 });
  const c2 = E.cue('s03_2'), tF = E.word('s03_2', /falhar/i) ?? c2.t0 + 1.5;
  const st = strip(S, 'Depende da proteção', { x: 0, y: .0745, w: .072, size: .0047 });
  const sc = E.scene(3), ca = Math.cos(-.6), sa = Math.sin(-.6);
  return {
    S,
    update(t) {
      const lt = t - sc.t0, prog = clamp(lt / (sc.t1 - sc.t0));
      S.sky.material.color.setScalar(.9);
      const cx = lerp(-.038, .048, eio(prog));
      S.cam.position.set(cx, .003, .42); S.cam.lookAt(cx * .93, 0, -.06);
      sats.forEach((m, i) => {
        const fl = 1 + .06 * Math.sin(t * 7.3 + i) * Math.sin(t * 3.1 + i * 2);
        let k = fl;
        if (i === failIdx) { const d = t - tF; k = d < 0 ? fl : d < .9 ? (.5 + .5 * Math.sin(d * 38)) * (1 - d / .9) * .9 + (d > .55 ? 0 : .1) : 0; }
        glowK(m, k);
      });
      parts.update(i => { const q = pp[i], d = (t * q.v) % .5; return [((q.x + d * ca + .21) % .42) - .21 + cx * .4, ((q.y - d * sa + .12) % .34) - .12, ss(seg(lt, .2, 1)), -.6, 2.6]; });
      const ft = t - tF, fs = sats[failIdx].position;
      sparks.update(i => { if (ft < 0 || ft > .8) return [0, 0, 0]; const k = 1 - ft / .8, ang = i * TAU / 12; return [fs.x + Math.cos(ang) * (.002 + ft * .012), fs.y + Math.sin(ang) * (.002 + ft * .012), k * (i % 3 ? .5 : 1)]; });
      st.position.x = cx * .99;
      const r0 = c2.t0 - .25, r1 = sc.t1 + .9;
      reveal(st, ss(seg(t, r0, r0 + .7)) * (1 - ss(seg(t, r1 - .5, r1)))); st.visible = t > r0 - .02 && t < r1;
    },
    post() { return { focus: .5, aper: 5, maxCoc: 6, bloom: { strength: .4, radius: .5, threshold: 1.05 } }; },
    grade() { return { vig: .5 }; },
    texts: textsOf(S, 's3-'),
  };
}

// ——— cena 4 ———
function compass(S, { x, y, z, r = .036 }) {
  const U = S.U, D = r * 2 + .01;
  const body = S.add(sheet({ U, w: D, h: D, x, y, z, trans: .08, shadow: true, recv: false, ppm: 12000, finish: { rim: .4, under: .35 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); cut(c, () => { c.beginPath(); c.arc(0, 0, r * .82, 0, TAU); c.fill(); });
      c.fillStyle = PAPER; for (let i = 0; i < 36; i++) { const L = i % 9 === 0 ? .1 : .05; c.save(); c.rotate(i * TAU / 36); c.fillRect(-.0003, r * (.94 - L * .5), .0006, r * L * .5); c.restore(); } } }));
  tint(body, '#13193f');
  const face = S.add(sheet({ U, w: D, h: D, x, y, z: z - .002, trans: .5, shadow: false, recv: false, ppm: 12000, finish: { rim: .2, under: 0 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, r * .84, 0, TAU); c.fill(); },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-D / 2, -D / 2, D, D); const g = c.createRadialGradient(0, 0, 0, 0, 0, r * .84); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,.1)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * .84, 0, TAU); c.fill(); }, glow: .6, glowCol: '#ffe2b0', glowRes: .6 }));
  tint(face, '#d8cba4');
  const lab = S.add(sheet({ U, w: D, h: D, x, y, z: z - .001, trans: .1, shadow: false, recv: false, ppm: 12000, finish: { rim: 0, under: 0, grain: false },
    draw: c => { for (const [s, a] of [['N', 90], ['L', 0], ['S', -90], ['O', 180]]) text(c, s, Math.cos(a * DEG) * r * .66, Math.sin(a * DEG) * r * .66, r * .17, SERIF, { fill: PAPER, weight: 400 }); } }));
  tint(lab, '#13193f');
  const L = r * .72;
  const nd = S.add(sheet({ U, w: .01, h: L * 2.1, x, y, z: z + .0014, trans: .1, shadow: true, recv: false, ppm: 22000, finish: { rim: .3, under: .2 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.moveTo(0, L); c.lineTo(.0032, 0); c.lineTo(-.0032, 0); c.closePath(); c.fill(); },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.01, -L * 1.2, .02, L * 2.4); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, L); c.lineTo(.0032, 0); c.lineTo(-.0032, 0); c.closePath(); c.fill(); }, glow: 2.2, glowCol: TEAL, glowRes: 1 }));
  tint(nd, '#e8493a');
  const nd2 = S.add(sheet({ U, w: .01, h: L * 2.1, x, y, z: z + .0014, trans: .1, shadow: false, recv: false, ppm: 22000, finish: { rim: .3, under: .2 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.moveTo(0, -L); c.lineTo(.0032, 0); c.lineTo(-.0032, 0); c.closePath(); c.fill(); } }));
  tint(nd2, '#d8d8e8');
  const pin = S.add(sheet({ U, w: .004, h: .004, x, y, z: z + .0028, trans: .1, shadow: false, recv: false, ppm: 22000, draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, .0013, 0, TAU); c.fill(); } }));
  tint(pin, '#0a0f2a');
  return { body, face, nd, nd2, pin, x, y };
}
function hiker(S, { x, y, z }) {   // silhueta articulada: corpo + braço com telefone aceso
  const U = S.U, g = {};
  g.body = S.add(sheet({ U, w: .03, h: .06, x, y, z, ax: 0, ay: -.03, trans: .04, shadow: false, recv: false, ppm: 22000, finish: { rim: .3, under: .15 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.arc(0, .0225, .0042, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-.0058, .0165); c.quadraticCurveTo(-.0075, 0, -.0045, -.009); c.lineTo(.0045, -.009); c.quadraticCurveTo(.0075, 0, .0058, .0165); c.closePath(); c.fill();
      c.fillRect(-.0042, -.028, .0033, .02); c.fillRect(.0009, -.028, .0033, .02); } }));
  tint(g.body, '#050818');
  g.arm = S.add(sheet({ U, w: .02, h: .02, x: x + .005, y: y + .0075, z: z + .0004, trans: .04, shadow: false, recv: false, ppm: 22000, finish: { rim: .3, under: .15 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.moveTo(0, .001); c.lineTo(.0105, .0105); c.lineTo(.0125, .0085); c.lineTo(.0022, -.0012); c.closePath(); c.fill(); } }));
  tint(g.arm, '#050818');
  g.phone = S.add(sheet({ U, w: .01, h: .012, x: x + .0155, y: y + .0192, z: z + .0006, trans: .04, shadow: false, recv: false, ppm: 30000, finish: { rim: 0, under: 0, grain: false },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.roundRect(-.0023, -.0034, .0046, .0068, .0005); c.fill(); },
    glowDraw: c => { c.fillStyle = '#000'; c.fillRect(-.01, -.01, .02, .02); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-.0019, -.003, .0038, .006, .0004); c.fill(); }, glow: 2.4, glowCol: '#8fd8ff', glowRes: 1 }));
  tint(g.phone, '#bfe6ff');
  return g;
}

export function s4(E) {
  const S = spaceStage({ w: .36, seed: 21, stars: 620, stops: [[0, '#3d58b5'], [.5, '#273a8e'], [1, '#101a52']] }), U = S.U;
  sunGlow(S, -.09, .125, -.1, .009);
  const hill = S.add(sheet({ U, w: .34, h: .2, x: 0, y: -.02, z: -.085, trans: .8, shadow: false, recv: false, ppm: 6500, finish: { rim: .4, under: .1 },
    draw: c => { c.fillStyle = PAPER; c.beginPath(); c.moveTo(-.17, -.1); for (let u = -.17; u <= .17; u += .004) c.lineTo(u, .014 * Math.sin(u * 30 + 1) + .01 * Math.sin(u * 71) - .002 * Math.abs(u) * 10 + (u > .02 ? .006 : 0)); c.lineTo(.17, -.1); c.closePath(); c.fill(); } }));
  tint(hill, '#4a68c8');
  const hk = hiker(S, { x: .043, y: .0105 + .03, z: -.082 });
  satellite(S, { x: -.012, y: .088, z: -.1, s: .8, rot: .4 });
  const NS = 14, sig = particles(S, { n: NS, z: -.081, size: .00115, gain: 2.6, color: '#fff2c4' });
  const c1 = E.cue('s04_1'), c2 = E.cue('s04_2'), sc = E.scene(4);
  const cp = compass(S, { x: -.016, y: .02, z: -.034, r: .034 });
  horizon(S, { seed: 31, y: -.04 });
  const t1 = strip(S, 'Bússola', { x: -.016, y: -.019, w: .034, size: .0047, z: -.01 });
  const t2 = strip(S, 'GPS', { x: .043, y: -.012, w: .028, size: .0052, z: -.0795 });
  const tFocus = c2.t0 + .1;            // rack focus: do primeiro plano (bússola) para o fundo (GPS)
  return {
    S,
    update(t) {
      S.sky.material.color.setScalar(.9);
      const tl = c1.t0 + .15, lost = ss(seg(t, tl, tl + 1.2));
      const wob = (vnoise(t * .9 + 4) - .5) * 2.4 + Math.sin(t * 1.7) * .9 + Math.sin(t * .45 + 1.3) * 1.5;
      const ang = lerp(.04 * Math.sin(t * 1.3), wob * lost + Math.sin(t * .9) * .1, lost);
      cp.nd.rotation.z = -ang; cp.nd2.rotation.z = -ang;
      glowK(cp.nd, 1 - lost * .95);
      const ph = (t * .55) % 1, ph2 = ss(seg(t, c2.t0 - .2, c2.t0 + .4));
      sig.update(i => { const u = ((i / NS) + ph) % 1; return [lerp(-.012, hk.phone.position.x, u), lerp(.088, hk.phone.position.y, u), ph2 * (.7 + .3 * Math.sin(i))]; });
      glowK(hk.phone, .85 + .15 * Math.sin(t * 3));
      const prog = clamp((t - sc.t0) / (sc.t1 - sc.t0));
      S.cam.position.set(lerp(-.004, .006, eio(prog)), .002, .42); S.cam.lookAt(0, 0, -.06);
      S.focusK = ss(seg(t, tFocus, tFocus + .9));
      reveal(t1, ss(seg(t, c1.t0 + .1, c1.t0 + .6))); t1.visible = t > c1.t0 + .08 && t < c2.t0 + .1;
      reveal(t2, ss(seg(t, c2.t0 + .2, c2.t0 + .7))); t2.visible = t > c2.t0 + .18;
    },
    post() { const fk = S.focusK ?? 0; return { focus: lerp(.42 + .034, .42 + .082, fk), aper: 28, maxCoc: 24, bloom: { strength: .38, radius: .5, threshold: 1.05 } }; },
    grade() { return { vig: .5 }; },
    texts: textsOf(S, 's4-'),
  };
}
