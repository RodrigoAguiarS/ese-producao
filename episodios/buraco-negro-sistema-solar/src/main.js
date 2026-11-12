// E SE...? — E se um buraco negro atravessasse o Sistema Solar? Estilo Blueprint: uma prancha cianótipo em que o corpo escuro só existe como
// linha fantasma e é inferido pelos seus efeitos. Tudo é função do tempo: render(t) calcula câmera, tinta e notas sem estado de quadros anteriores.
import { clamp, lerp, seg, ss, eio, eo, ei, track, mulberry, TAU } from '/core/lib.js';
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { Engine, W, H, INK } from './engine.js';
import { runScenario, PLANETS, NCOM } from './sim.js';
import { images, warpLine } from './lens.js';

const T = await (await fetch('timeline.json')).json(), cfg = await (await fetch('outro.json')).json();
const CURVE = await (await fetch('src/earth_curve.json')).json(), RESID = await (await fetch('src/resid_a.json')).json();
await Promise.all([document.fonts.load('400 30px "Architects"'), document.fonts.load('400 22px "B612"'), document.fonts.load('700 22px "B612"')]);
await document.fonts.ready;

const E = new Engine(document.querySelector('#c'));
const outro = await EseOutro.mount({ total: T.duration, config: cfg, voiceEnd: Math.max(...T.cues.map(c => c.speech_end)) });
const S = T.scenes.map(s => s.t0), SE = T.scenes.map(s => s.t1), Y = T.sync;
const CUE = Object.fromEntries(T.cues.map(c => [c.id, c]));
const ramp = (x, a, d) => clamp((x - a) / d, 0, 1);
const sg = (x, a, d) => ss(ramp(x, a, d));
const CL = [64, 12, 10, 12], HID = [16, 11], PH = [70, 10, 14, 10, 14, 10];      // centro, oculta, fantasma
const C = (c, r) => ({ x0: 100 + c * 1000, y0: 330 + r * 1000 * 1.6, cx: 600 + c * 1000, cy: 1130 + r * 1600 });

// ---------------------------------------------------------------- integrações (plano único; esquema ilustrativo)
const SA = runScenario({ b: 300, mass: 10, v: 50, dir: -Math.PI / 2, D0: 1500, tMax: 320, ds: 0.5, seed: 11, dt: 0.002 });
const SB = runScenario({ b: 65, mass: 10, v: 50, dir: -Math.PI / 2, D0: 300, tMax: 70, ds: 0.01, seed: 11, dt: 0.002 });
const SC = runScenario({ b: 4, mass: 10, v: 50, dir: -Math.PI / 2, D0: 60, tMax: 14, ds: 0.005, seed: 11, dt: 0.001 });
const PERI = { A: SA.peri(), B: SB.peri(), C: SC.peri() };
const heliocomet = (run, c, s) => run.helio(run.N + c, s);
const comClass = SB && (() => { const out = []; const sEnd = (SB.nf - 1) * SB.ds; for (let c = 0; c < NCOM; c++) { const e = SB.elements(SB.N + c, sEnd); out.push(e.e >= 1 || e.a < 0 ? 'out' : (e.a * (1 - e.e) < 30 ? 'in' : 'keep')); } return out; })();

// ---------------------------------------------------------------- câmeras por cena: [τ, x, y, zoom]; movimento contínuo dentro da cena, cortes duros nas batidas
const CAMK = [
  [[0, 600, 960, 1.08], [3.6, 600, 975, 1.1], [6.3, 600, 990, 1.12], [7.82, 600, 1000, 1.1]],
  [[0, 1600, 930, 1.1], [3.4, 1600, 965, 1.13], [4.4, 1600, 1649, 1.12], [8.6, 1600, 1649, 1.14], [10.2, 1600, 1600, 1.2]],
  [[0, 2570, 1040, 1.08], [6.8, 2570, 1060, 1.1]],
  [[0, 600, 2660, 1.08], [6.0, 600, 2680, 1.1]],
  [[0, 1600, 2780, 1.0], [6.3, 1600, 2780, 1.04]],
  [[0, 2480, 2540, 1.2], [4.6, 2480, 2540, 1.28], [5.3, 2540, 3398, 1.14], [9.9, 2540, 3398, 1.2]],
  [[0, 600, 4180, 1.0], [6.9, 600, 4180, 1.05]],
  [[0, 1600, 2640, .325], [10.4, 1600, 2640, .335]]];
const CAMT = CAMK.map(k => track(k.map(a => [a[0], [a[1], a[2], a[3]]])));
const sceneAt = t => { let i = 0; for (let k = 0; k < S.length; k++) if (t >= S[k] - 1e-9) i = k; return i; };
const STAMP_T = Y.aspirador + .22;
const BUMPS = [...S.slice(1).map(s => [s, 3.5]), [STAMP_T, 11]];
function camera(t) {
  const i = sceneAt(t), tau = Math.min(t - S[i], SE[i] - S[i] - 1e-6), [x, y, z] = CAMT[i](Math.max(0, tau));
  let dx = 0, dy = 0;
  for (const [tb, amp] of BUMPS) { const u = t - tb; if (u >= 0 && u < .5) { dy += amp * Math.exp(-u * 11) * Math.sin(u * 62); dx += amp * .4 * Math.exp(-u * 11) * Math.sin(u * 47 + 1); } }
  return { x: x + dx / z, y: y + dy / z, z };
}

// ---------------------------------------------------------------- utilidades de cena
const FIGS = ['O MITO', 'MESMA MASSA', 'DISTANTE', 'COMETAS', 'CÉU E EQUILÍBRIO', 'MARÉ E ESCALA', 'O INVISÍVEL', 'NOTAS GERAIS'];
function frame(cl, tau) {
  const p = sg(tau, 0, .9);
  E.rect(cl.x0 + 36, cl.y0 + 36, 928, 1528, { w: .9, p, a: .65 });
  for (const [x, y, sx, sy] of [[cl.x0 + 36, cl.y0 + 36, 1, 1], [cl.x0 + 964, cl.y0 + 36, -1, 1], [cl.x0 + 36, cl.y0 + 1564, 1, -1], [cl.x0 + 964, cl.y0 + 1564, -1, -1]])
    E.line([[x + sx * 34, y + sy * 12], [x + sx * 12, y + sy * 12], [x + sx * 12, y + sy * 34]], { w: 1.25, p });
}
function figTag(cl, n, tau, rev) {
  const x = cl.x0 + 90, y = cl.y0 + 90;
  if (n > 1) {
    E.text('FIG. ' + (n - 1), x, y - 36, 24, { font: 'B612', a: .55, p: 1, id: 'oldfig' + n, report: false });
    E.line([[x - 6, y - 44], [x + 96, y - 44]], { w: 1.6, p: sg(tau, .2, .3), a: .8 });
  }
  E.text('FIG. ' + n + ' · ' + FIGS[n - 1], x, y, 36, { font: 'B612', weight: 700, p: ramp(tau, n > 1 ? .25 : 1.2, n > 1 ? .45 : .8), id: 'fig' + n });
  if (rev) E.text(rev, x + 560, y, 24, { font: 'B612', p: ramp(tau, .7, .4), a: .85, id: 'rev' + n });
}
const label = (str, x, y, size, tau, a, opt = {}) => E.text(str, x, y, size, { p: ramp(tau, a, Math.max(.3, str.length * .014)), ...opt });
const wrapCache = new Map(), meas = document.createElement('canvas').getContext('2d');
function wrap(str, size, maxW) {
  const key = str + size + maxW; if (wrapCache.has(key)) return wrapCache.get(key);
  meas.font = `400 ${size}px Architects`; const out = []; let cur = '';
  for (const w of str.split(' ')) { const tr = cur ? cur + ' ' + w : w; if (meas.measureText(tr).width > maxW && cur) { out.push(cur); cur = w; } else cur = tr; }
  out.push(cur); wrapCache.set(key, out); return out;
}

// ---------------------------------------------------------------- CENA 1 · o mito
const BH1 = { x: 600, y: 1030 };
function scene1(t, tau) {
  const cl = C(0, 0); frame(cl, tau);
  E.line([[600, 70], [600, 1720]], { w: 1.25, dash: CL, p: sg(tau, 0, 1.25), nib: true, a: .9 });
  E.line([[135, BH1.y], [1065, BH1.y]], { w: 1.25, dash: CL, p: sg(tau, .35, .85), nib: true, a: .9 });
  E.text('PRANCHA 01 / 01 · E SE...?', 176, 172, 30, { font: 'B612', p: ramp(tau, .6, .7) });
  E.text('PASSAGEM DE UM CORPO ESCURO', 176, 240, 46, { p: ramp(tau, .9, 1.1) });
  E.text('PELO SISTEMA SOLAR (HIPOTÉTICO)', 176, 292, 32, { p: ramp(tau, 1.7, .9) });
  figTag(cl, 1, tau);
  // o buraco negro: linha fantasma, nunca um disco
  E.circle(BH1.x, BH1.y, 64, { w: 2.0, dash: PH, p: sg(tau, .75, 1.2), nib: true });
  label('BURACO NEGRO · 10 MASSAS SOLARES', BH1.x, BH1.y + 130, 29, tau, 1.9, { align: 'c', id: 'bh-label' });
  label('(INVISÍVEL: LINHA FANTASMA)', BH1.x, BH1.y + 166, 25, tau, 2.5, { align: 'c', id: 'bh-label2' });
  // as setas do mito
  const fade = 1 - .72 * sg(tau, STAMP_T - S[0] + .2, .5);
  for (let k = 0; k < 14; k++) {
    const a = k * TAU / 14 + .11, r0 = 470, r1 = 128, q = sg(tau, 3.85 + k * .06, .4);
    E.line([[BH1.x + Math.cos(a) * r0, BH1.y + Math.sin(a) * r0 * .98], [BH1.x + Math.cos(a) * lerp(r0, r1, q), BH1.y + Math.sin(a) * lerp(r0, r1, q) * .98]], { w: 1.6, a: fade * .95 });
    if (q >= 1) E.arrowHead(BH1.x + Math.cos(a) * r1, BH1.y + Math.sin(a) * r1 * .98, a + Math.PI, 22, { a: fade });
  }
  E.text('"ASPIRADOR CÓSMICO"', 600, 560, 34, { align: 'c', p: ramp(tau, 3.9, .5), id: 'myth' });
  // carimbo (a única cor fora do azul, usada uma vez)
  E.stampP = ramp(t, STAMP_T, .22);
}

// ---------------------------------------------------------------- CENA 2 · mesma massa, mesma gravidade
const STEP = .3125;
function orbitAngle(tau) { const n = Math.floor(Math.max(0, tau - 1.1) / STEP), f = ((tau - 1.1) % STEP + STEP) % STEP / STEP; return -Math.PI / 2 + .5 * (n + (tau > 1.1 ? eo(Math.min(1, f * 3)) : 0)); }
function scene2(t, tau) {
  const cl = C(1, 0), cx = 1600, R = 250, A = 810, B = 1470, phi = orbitAngle(tau); frame(cl, tau); figTag(cl, 2, tau);
  const panel = (y, tp, kind) => {
    E.line([[cx, y - R - 50], [cx, y + R + 50]], { w: 1.25, dash: CL, p: sg(tau, tp, .5), nib: true, a: .85 });
    E.line([[cx - R - 50, y], [cx + R + 50, y]], { w: 1.25, dash: CL, p: sg(tau, tp + .1, .5), nib: true, a: .85 });
    E.circle(cx, y, R, { w: 2.0, p: sg(tau, tp + .3, 1.2), nib: true });
    if (kind === 'star') {
      E.circle(cx, y, 58, { w: 3.2, p: sg(tau, tp + .9, .6) });
      const pts = E.arcPts(cx, y, 58, 58, 0, TAU); E.hatch(pts, [cx - 58, y - 58, cx + 58, y + 58], Math.PI / 4, 10, { p: sg(tau, tp + 1.3, .7) });
      for (let k = 0; k < 12; k++) { const a = k * TAU / 12 + .1; E.line([[cx + Math.cos(a) * 76, y + Math.sin(a) * 76], [cx + Math.cos(a) * 104, y + Math.sin(a) * 104]], { w: 1.6, p: sg(tau, tp + 1.7 + k * .03, .3) }); }
    } else E.circle(cx, y, 58, { w: 2.0, dash: PH, p: sg(tau, tp + .9, .8), nib: true });
    const px = cx + Math.cos(phi) * R, py = y + Math.sin(phi) * R;
    if (tau > tp + 1.3) { E.eraseCircle(px, py, 15); E.circle(px, py, 13, { w: 2.2 }); }
  };
  panel(A, .5, 'star'); panel(B, 3.45, 'bh');
  label('A · ESTRELA', cx, A - R - 74, 30, tau, 1.0, { align: 'c', id: 'lab-a' });
  label('B · BURACO NEGRO', cx, B - R - 74, 30, tau, 3.6, { align: 'c', id: 'lab-b' });
  label('horizonte, fora de escala', cx, B + 110, 24, tau, 4.5, { align: 'c', id: 'lab-hor' });
  E.text('=', cx + 350, (A + B) / 2 + 40, 120, { p: ramp(tau, Y.mesma - S[1], .25), id: 'eq', align: 'c' });
  E.text('MESMA', cx + 350, (A + B) / 2 + 80, 22, { p: ramp(tau, Y.mesma - S[1] + .25, .4), id: 'eq2', align: 'c' }); E.text('ÓRBITA', cx + 350, (A + B) / 2 + 108, 22, { p: ramp(tau, Y.mesma - S[1] + .4, .4), id: 'eq3', align: 'c' });
  // parâmetros: balões que seguem as palavras da fala
  const tm = Y.massa - S[1], tv = Y.velocidade - S[1], tt = Y.trajetoria - S[1], td = Y.distancia - S[1];
  E.balloon(cx - 300, B - 90, 1, cx - 60, B - 22, { p: sg(tau, tm, .35) }); label('MASSA', cx - 300, B - 148, 28, tau, 4.9, { align: 'c', id: 'p1' });
  E.balloon(cx + 300, B + 170, 2, cx + R, B + 42, { p: sg(tau, tv, .35) }); label('VELOCIDADE', cx + 300, B + 232, 28, tau, 5.2, { align: 'c', id: 'p2' });
  E.arrow(cx + R, B, cx + R, B + 92, { w: 1.6, p: sg(tau, tv + .2, .3) });
  const ta = 2.55; E.balloon(cx - 300, B + 190, 3, cx + Math.cos(ta) * R, B + Math.sin(ta) * R, { p: sg(tau, tt, .35) }); label('TRAJETÓRIA', cx - 300, B + 252, 28, tau, 5.5, { align: 'c', id: 'p3' });
  E.balloon(cx - 300, B - 330, 4, cx - 150, B - 150, { p: sg(tau, td, .35) }); label('DISTÂNCIA', cx - 300, B - 388, 28, tau, 5.8, { align: 'c', id: 'p4' });
  const da = -2.5; E.dim([cx, B], [cx + Math.cos(da) * R, B + Math.sin(da) * R], -26, '', { p: sg(tau, td + .1, .6), w: 1.1 });
  E.text('b', cx + Math.cos(da) * R * .45 - 36, B + Math.sin(da) * R * .45, 34, { p: ramp(tau, td + .5, .2), id: 'b-label', report: false });
}

// ---------------------------------------------------------------- CENA 3 · passagem distante (q ~ 300 UA) e o resíduo
const P3 = { sx: 2380, sy: 930, k: 1.3, vx: 2560, vy: 920, vr: 390 };
const plan3 = (x, y) => [P3.sx + x * P3.k, P3.sy - y * P3.k];
const sim3 = tau => 100 + 25 * Math.max(0, tau - .8);
const CH3 = { x0: 2200, x1: 3000, y0: 1470, y1: 1810 };
function scene3(t, tau) {
  const cl = C(2, 0); frame(cl, tau); figTag(cl, 3, tau, 'REV. A');
  const s = sim3(tau), p0 = sg(tau, .3, 1.1);
  E.circle(P3.vx, P3.vy, P3.vr, { w: 1.6, p: p0, nib: true });
  if (p0 > .3) E.clipCircle(P3.vx, P3.vy, P3.vr, () => {
    for (const [nm, a] of [['Júpiter', 5.2], ['Saturno', 9.5], ['Urano', 19.2], ['Netuno', 30.1]]) E.circle(P3.sx, P3.sy, a * P3.k, { w: .9, a: .9, p: sg(tau, .9, 1.0) });
    E.eraseCircle(P3.sx, P3.sy, 9); E.circle(P3.sx, P3.sy, 7, { w: 2.2 });
    // trajetória (fantasma) completa, esmaecida; o intruso na posição atual
    const trk = []; for (let u = 100; u <= 230; u += 2) { const b = SA.helio(SA.bh, u); trk.push(plan3(b[0], b[1])); }
    E.line(trk, { w: 1.1, dash: PH, a: .55, p: sg(tau, .7, 1.0) });
    const bh = SA.helio(SA.bh, s), [bx, by] = plan3(bh[0], bh[1]);
    if (tau > .75) { E.eraseCircle(bx, by, 24); E.circle(bx, by, 22, { w: 2.4, dash: PH, p: 1 }); }
    // a aceleração residual aponta para ele
    if (tau > 3.0 - 0) { const q = sg(tau, 3.0, .8), dx = bx - P3.sx, dy = by - P3.sy, L = Math.hypot(dx, dy); E.arrow(P3.sx + dx / L * 22, P3.sy + dy / L * 22, P3.sx + dx / L * 150, P3.sy + dy / L * 150, { w: 1.4, dash: HID, p: q, a: .95 }); }
  });
  // cota de aproximação mínima
  const q0 = plan3(0, 0), q1 = plan3(PERI.A.q, 0);
  E.dim([P3.sx, P3.sy + 8], [P3.sx + PERI.A.q * P3.k, P3.sy + 8], 54, 'q = 300 UA', { p: sg(tau, .8, .9), size: 28, id: 'dim-q3' });
  label('ESCALA REAL (UA)', P3.vx, P3.vy - P3.vr - 22, 24, tau, .8, { align: 'c', id: 'sc3' });
  // gráfico de resíduo (O − C)
  const bx0 = CH3.x0, bx1 = CH3.x1, by0 = CH3.y0, by1 = CH3.y1;
  E.rect(bx0, by0, bx1 - bx0, by1 - by0, { w: 1.25, p: sg(tau, 1.2, .9) });
  const X = u => lerp(bx0, bx1, (u - 100) / 220), Yv = v => lerp(by1, by0, clamp(Math.abs(v) / 150, 0, 1));
  for (let k = 0; k <= 4; k++) E.line([[bx0, lerp(by1, by0, k / 3)], [bx1, lerp(by1, by0, k / 3)]], { w: .6, a: .35, dash: [4, 10], p: sg(tau, 1.5, .8) });
  label('DESVIO DE NETUNO (arcmin)', bx0 + 16, by0 + 30, 22, tau, 1.2, { id: 'ch3t' });
  label('0', bx0 - 12, by1 + 6, 22, tau, 1.4, { align: 'r', id: 'ch3y0' }); label('150', bx0 - 12, by0 + 8, 22, tau, 1.8, { align: 'r', id: 'ch3y1' });
  label('tempo (anos)', (bx0 + bx1) / 2, by1 + 44, 22, tau, 1.6, { align: 'c', id: 'ch3x' });
  const row = RESID.rows.filter(r => r[0] >= 100 && r[0] <= s);
  if (row.length > 1) {
    E.line(row.map(r => [X(r[0]), Yv(r[2])]), { w: 2.2, nib: true, p: 1 });
    E.line(row.map(r => [X(r[0]), Yv(r[1])]), { w: 1.4, dash: HID, p: 1 });
    const l = row[row.length - 1]; E.dot(X(l[0]), Yv(l[2]), 5);
  }
  label('Netuno (linha cheia)', bx0 + 16, by0 + 60, 22, tau, 1.9, { id: 'l-net' }); label('Urano (tracejado)', bx0 + 16, by0 + 88, 22, tau, 2.1, { id: 'l-ura' });
  label('esquema ilustrativo', P3.vx, 1885, 20, tau, 2.3, { align: 'c', id: 'ill3', font: 'B612' });
}

// ---------------------------------------------------------------- CENA 4 · passagem intermediária: cometas e Terra
const P4 = { sx: 560, sy: 2480, k: 2.6, vx: 640, vy: 2480, vr: 360 };
const plan4 = (x, y) => [P4.sx + x * P4.k, P4.sy - y * P4.k];
const sim4 = tau => 16.1 + 4.7 * tau;
function scene4(t, tau) {
  const cl = C(0, 1); frame(cl, tau); figTag(cl, 4, tau, 'REV. B');
  const s = sim4(tau);
  E.circle(P4.vx, P4.vy, P4.vr, { w: 1.6, p: sg(tau, .3, .8), nib: true });
  if (tau > .5) E.clipCircle(P4.vx, P4.vy, P4.vr, () => {
    for (const a of [5.2, 9.5, 19.2, 30.1]) E.circle(P4.sx, P4.sy, a * P4.k, { w: .8, a: .8, p: sg(tau, .5, .8) });
    for (let c = 0; c < NCOM; c++) {
      const pts = []; for (let u = 16.1; u <= s; u += .2) { const h = heliocomet(SB, c, u); pts.push(plan4(h[0], h[1])); }
      const h = heliocomet(SB, c, s); pts.push(plan4(h[0], h[1]));
      const cls = comClass[c], dev = s > PERI.B.t - 4;
      E.line(pts, { w: dev && cls === 'in' ? 1.5 : .8, a: dev && cls === 'in' ? 1 : .75 });
      E.dot(pts[pts.length - 1][0], pts[pts.length - 1][1], dev && cls === 'in' ? 4 : 2.4);
    }
    const trk = []; for (let u = 16.1; u <= 62; u += .4) { const b = SB.helio(SB.bh, u); trk.push(plan4(b[0], b[1])); }
    E.line(trk, { w: 1.1, dash: PH, a: .55, p: sg(tau, .1, .8) });
    for (const i of [5, 6, 7, 8]) { const h = SB.helio(i, s); const [x, y] = plan4(h[0], h[1]); E.dot(x, y, i > 6 ? 5 : 4); }
    E.eraseCircle(P4.sx, P4.sy, 9); E.circle(P4.sx, P4.sy, 7, { w: 2.2 });
    const bh = SB.helio(SB.bh, s), [bx, by] = plan4(bh[0], bh[1]);
    E.eraseCircle(bx, by, 24); E.circle(bx, by, 22, { w: 2.4, dash: PH });
  });
  label('COMETAS (TRAJETÓRIAS)', P4.vx, P4.vy - P4.vr - 24, 22, tau, .5, { align: 'c', id: 'sc4' });
  // gráfico: excentricidade da órbita da Terra em função da maior aproximação q (log × log)
  const bx0 = 220, bx1 = 960, by0 = 3090, by1 = 3440;
  const X = q => lerp(bx0, bx1, Math.log10(q / .8) / Math.log10(80 / .8) ), Yv = e => lerp(by1, by0, clamp((Math.log10(Math.max(e, 1e-4)) + 4) / 4, 0, 1));
  E.rect(bx0, by0, bx1 - bx0, by1 - by0, { w: 1.25, p: sg(tau, 1.6, .8) });
  label('ÓRBITA DA TERRA: e × q', bx1 - 16, by0 + 30, 22, tau, 1.0, { id: 'ch4t', align: 'r' });
  label('q (UA)', bx1, by1 + 36, 22, tau, 1.2, { align: 'r', id: 'ch4x' }); label('1', X(1), by1 + 26, 20, tau, 1.3, { align: 'c', id: 'x1' }); label('10', X(10), by1 + 26, 20, tau, 1.3, { align: 'c', id: 'x10' });
  
  const pts = CURVE.rows.filter(r => !r.open).map(r => [X(r.q), Yv(r.e)]).sort((a, b) => a[0] - b[0]);
  const pe = sg(tau, Y.terra - S[3] - .6, 1.8); E.line(pts, { w: 2.2, p: pe, nib: true });
  for (const r of CURVE.rows.filter(r => !r.open)) if (pe > .01) E.dot(X(r.q), Yv(r.e), 4.2, { a: clamp(pe * 3, 0, 1) });
  label('longe: órbita intacta', X(1.0), Yv(.00025) , 22, tau, 1.6, { id: 'far4' });
  label('perto: muda muito', bx0 + 16, Yv(.03), 22, tau, 1.8, { id: 'near4', align: 'l' });
  label('esquema ilustrativo', P4.vx, 3492, 20, tau, 1.9, { align: 'c', id: 'ill4', font: 'B612' });
}

// ---------------------------------------------------------------- CENA 5 · céu deslocado e equilíbrio perdido
const SKY = { x: 1600, y: 2400, r: 260 }, IN = { x: 1600, y: 3200, r: 260, k: 55 };
const sim5 = tau => 3.0 + .77 * Math.max(0, tau - 2.0);
const STARS = (() => { const r = mulberry(901), a = []; for (let i = 0; i < 90; i++) { const rr = Math.sqrt(r()) * 520, th = r() * TAU; a.push([Math.cos(th) * rr, Math.sin(th) * rr, 1.5 + r() * 2.6]); } return a; })();
function skyScene(cx, cy, R, te, L, tau, p, nameCell) {
  E.circle(cx, cy, R, { w: 1.6, p, nib: true });
  if (p > .35) E.clipCircle(cx, cy, R, () => {
    const g = 100;
    for (let k = -6; k <= 6; k++) {
      for (const dir of [0, 1]) {
        const raw = []; for (let u = -560; u <= 560; u += 28) raw.push(dir ? [u - L[0], k * g - L[1]] : [k * g - L[0], u - L[1]]);
        const [A, B] = warpLine(raw, te), off = pt => [cx + L[0] + pt[0], cy + L[1] + pt[1]];
        E.line(A.map(off), { w: .75, a: .62, p: sg(tau, 0, 1.0) }); E.line(B.map(off), { w: .6, a: .35, p: sg(tau, 0, 1.0) });
      }
    }
    for (const [sx, sy, sz] of STARS) {
      const im = images(sx - L[0], sy - L[1], te);
      for (let m = 0; m < 2; m++) { const q = [cx + L[0] + im[m][0], cy + L[1] + im[m][1]]; E.dot(q[0], q[1], sz * (m ? .7 : 1), { a: m ? .6 : 1 }); }
    }
    E.circle(cx + L[0], cy + L[1], te, { w: 1.1, dash: HID, a: .8 });
    E.eraseCircle(cx + L[0], cy + L[1], 12); E.circle(cx + L[0], cy + L[1], 11, { w: 2.0, dash: PH });
  });
}
function scene5(t, tau) {
  const cl = C(1, 1); frame(cl, tau); figTag(cl, 5, tau, 'REV. C · b = 4 UA');
  // (a) carta celeste: a lente desloca a grade e as estrelas
  const te = 60, Lx = lerp(-200, 90, ss(ramp(tau, .1, 2.4))), Ly = lerp(40, -30, ss(ramp(tau, .1, 2.4)));
  skyScene(SKY.x, SKY.y, SKY.r, te, [Lx, Ly], tau, sg(tau, .2, .8));
  label('CARTA CELESTE', SKY.x, SKY.y - SKY.r - 24, 22, tau, .5, { align: 'c', id: 'sky5' });
  label('anel tracejado = raio de Einstein', SKY.x, SKY.y + SKY.r + 36, 22, tau, 1.0, { align: 'c', id: 'sky5b' });
  // (b) região interna em desordem (plano único)
  const s = sim5(tau), p1 = sg(tau, 1.8, .7);
  E.circle(IN.x, IN.y, IN.r, { w: 1.6, p: p1, nib: true });
  const pl = (x, y) => [IN.x + x * IN.k, IN.y - y * IN.k];
  if (p1 > .5) E.clipCircle(IN.x, IN.y, IN.r, () => {
    for (const a of [.387, .723, 1, 1.524, 5.2]) E.circle(IN.x, IN.y, a * IN.k, { w: .7, dash: [3, 9], a: .65 });
    for (let i = 1; i <= 5; i++) {
      const pts = []; for (let u = 3.0; u <= s; u += .012) { const h = SC.helio(i, u); pts.push(pl(h[0], h[1])); }
      const h = SC.helio(i, s); pts.push(pl(h[0], h[1]));
      E.line(pts, { w: i === 3 ? 1.8 : 1.0, a: i === 3 ? 1 : .8 }); E.dot(pts[pts.length - 1][0], pts[pts.length - 1][1], i === 3 ? 6 : 4);
    }
    const trk = []; for (let u = 3.0; u <= 8; u += .02) { const b = SC.helio(SC.bh, u); trk.push(pl(b[0], b[1])); }
    E.line(trk, { w: 1.0, dash: PH, a: .5 });
    E.eraseCircle(IN.x, IN.y, 10); E.circle(IN.x, IN.y, 8, { w: 2.4 });
    const bh = SC.helio(SC.bh, s), [bx, by] = pl(bh[0], bh[1]);
    E.eraseCircle(bx, by, 26); E.circle(bx, by, 24, { w: 2.4, dash: PH });
  });
  label('SISTEMA INTERNO', IN.x, IN.y - IN.r - 24, 22, tau, 1.9, { align: 'c', id: 'in5' }); label('Terra = linha grossa', IN.x, IN.y + IN.r + 30, 22, tau, 2.0, { align: 'c', id: 'in5b' });
  label('esquema ilustrativo · um caso', IN.x, IN.y + IN.r + 62, 20, tau, 2.2, { align: 'c', id: 'ill5', font: 'B612' });
}

// ---------------------------------------------------------------- CENA 6 · marés e escala
const TIDE = { bx: 2340, by: 2420, rt: 200 };
function scene6(t, tau) {
  const cl = C(2, 1); frame(cl, tau); figTag(cl, 6, tau);
  const { bx, by, rt } = TIDE;
  E.circle(bx, by, 40, { w: 2.0, dash: PH, p: sg(tau, .3, .8), nib: true });
  E.circle(bx, by, rt, { w: 1.1, dash: HID, p: sg(tau, .8, 1.0), a: .85 });
  label('RAIO DE MARÉ', bx, by - rt - 20, 24, tau, .9, { align: 'c', id: 'rt' });
  // um corpo rochoso se aproxima ao longo da linha; sua forma se alonga (maré) e se parte ao entrar
  const d = lerp(560, 120, ss(ramp(tau, .9, 3.4))), ang = -.42, cx = bx + Math.cos(ang) * d, cy = by + Math.sin(ang) * d;
  const k = clamp(1.7 * Math.pow(rt / d, 3), 0, 3.6), rx = 46 * (1 + k), ry = 46 / Math.sqrt(1 + k);
  const nrm = [Math.cos(ang), Math.sin(ang)];
  if (tau > .9) {
    E.line([[bx + nrm[0] * 60, by + nrm[1] * 60], [bx + nrm[0] * 640, by + nrm[1] * 640]], { w: .9, dash: CL, a: .6 });
    if (d > rt * .8) {
      const pts = E.arcPts(cx, cy, rx, ry, 0, TAU, ang); E.erase(pts); E.line(pts, { w: 2.4 }); E.hatch(pts, [cx - rx, cy - rx, cx + rx, cy + rx], Math.PI / 4 + ang * .2, 9, { w: .9 });
    } else {
      const sp = ss(ramp(d, rt * .8, -rt * .5)); // fragmentos se afastando ao longo da linha
      for (let m = -2; m <= 2; m++) { const o = m * (rx * .55 + 24 * sp), x = cx + nrm[0] * o, y = cy + nrm[1] * o, pts = E.arcPts(x, y, rx * .26, ry, 0, TAU, ang); E.erase(pts); E.line(pts, { w: 2.0 }); }
    }
    E.dim([bx + nrm[0] * 44, by + nrm[1] * 44], [cx - nrm[0] * rx, cy - nrm[1] * rx], 62, 'd', { p: sg(tau, 1.1, .8), size: 30, id: 'd6', report: false });
  }
  label('forma esticada pela maré', 2190, 2700, 22, tau, 1.3, { id: 't61', font: 'B612' });
  label('Terra: ~1 milhão de km', 2190, 2736, 22, tau, 1.6, { id: 't63', font: 'B612' });
  // parte b: o Sol e o horizonte (escala)
  const SUN = { x: 2400, y: 3170, r: 210 }, tb = 5.6;
  E.line([[2160, SUN.y], [3040, SUN.y]], { w: 1.0, dash: CL, p: sg(tau, tb - .3, .8), a: .7 });
  E.circle(SUN.x, SUN.y, SUN.r, { w: 3.2, p: sg(tau, tb, 1.1), nib: true });
  const pts = E.arcPts(SUN.x, SUN.y, SUN.r, SUN.r, 0, TAU); E.hatch(pts, [SUN.x - SUN.r, SUN.y - SUN.r, SUN.x + SUN.r, SUN.y + SUN.r], Math.PI / 4, 13, { p: sg(tau, tb + 1.0, 1.2), a: .6 });
  label('SOL · 696 000 km', SUN.x, SUN.y - SUN.r - 24, 24, tau, tb + .5, { align: 'c', id: 'sun6' });
  E.dot(2780, SUN.y, 2.2, { a: sg(tau, Y.engolido - S[5], .3) });
  E.line([[2780, SUN.y - 4], [2780, SUN.y - 130]], { w: 1.0, p: sg(tau, Y.engolido - S[5], .5) });
  label('horizonte ~ 30 km', 2780, SUN.y - 150, 22, tau, Y.engolido - S[5] - .2, { align: 'c', id: 'hor6' });
  label('pequeno demais', 2780, SUN.y - 118, 20, tau, Y.engolido - S[5] + .1, { align: 'c', id: 'hor6b' });
  label('razão ~ 1 : 24 000', 2780, SUN.y + 60, 22, tau, 6.1, { align: 'c', id: 'ratio6' });
  // oito planetas continuam como órbitas (alteradas, não apagadas)
  const tp = Y.planetas - S[5] - .1;
  for (let k = 0; k < 8; k++) { const x = 2230 + k * 100, y = 3440, q = sg(tau, tp + k * .06, .3); if (q > 0) { E.circle(x, y, 8 + k * 1.5, { w: 1.5, p: q }); } }
  label('8 planetas continuam', 2650, 3506, 20, tau, 6.1, { align: 'c', id: 'pl6', font: 'B612' });
}

// ---------------------------------------------------------------- CENA 7 · o invisível: lente e o anel
const SK7 = { x: 600, y: 4120, r: 300 };
const RING_T = 6.1;
function scene7(t, tau) {
  const cl = C(0, 2); frame(cl, tau); figTag(cl, 7, tau);
  const te = 72, u = ss(ramp(tau, .1, 6.2)), L = [lerp(-170, 60, u), lerp(60, -30, u)];
  skyScene(SK7.x, SK7.y, SK7.r, te, L, tau, sg(tau, .2, .8));
  const g = ss(ramp(tau, RING_T, 1.1));
  E.ringG = [SK7.x + L[0], SK7.y + L[1], te, g];
  label('ESTRELAS AO FUNDO, CURVADAS', SK7.x, SK7.y + SK7.r + 36, 22, tau, .6, { align: 'c', id: 'sk7' });
  label('O corpo não aparece: só a luz curvada.', SK7.x, SK7.y + SK7.r + 68, 22, tau, 1.0, { align: 'c', id: 'sk7b' });
  label('BN ISOLADO REAL: OGLE-2011-BLG-0462', 150, 3684, 24, tau, .4, { id: 'prec1', font: 'B612', weight: 700 });
  label('~7 massas solares · ~5 000 anos-luz', 150, 3716, 22, tau, .8, { id: 'prec2', font: 'B612' });
  label('NENHUM conhecido está perto:', 150, 3752, 24, tau, 1.2, { id: 'near1', font: 'B612', weight: 700 });
  label('Gaia BH1, o mais próximo: ~1 560 anos-luz', 150, 3784, 22, tau, 1.6, { id: 'near2', font: 'B612' });
}

// ---------------------------------------------------------------- CENA 8 · notas gerais, bloco de título e luzes que se apagam
function scene8(t, tau) {
  const cl = C(1, 2), cl2 = C(2, 2); frame(cl, tau); frame(cl2, tau);
  E.text('GENERAL NOTES', cl.x0 + 76, cl.y0 + 112, 40, { font: 'B612', weight: 700, p: ramp(tau, .1, .6), id: 'gn' });
  let y = cl.y0 + 190;
  T.cues.forEach((c, i) => {
    const lines = wrap(`${i + 1}. ${c.text}`, 33, 830), t0 = .35 + i * .28;
    lines.forEach((ln, j) => E.text(ln, cl.x0 + 80, y + j * 42, 33, { p: ramp(tau, t0 + j * .12, .5), id: 'gn' + i + ':' + j, report: false }));
    y += lines.length * 42 + 24;
  });
  // bloco de título: o veredito
  const x = cl2.x0 + 70, y0 = cl2.y0 + 110, f = (txt, yy, sz, a, o = {}) => E.text(txt, x, yy, sz, { p: ramp(tau, a, .6), font: 'B612', id: 'tb' + yy, ...o });
  f('BLOCO DE TÍTULO', y0, 36, .3, { weight: 700 });
  E.rect(cl2.x0 + 50, cl2.y0 + 160, 900, 1280, { w: 1.6, p: sg(tau, .3, 1.0) });
  const rows = [['TÍTULO', 'PASSAGEM DE UM CORPO ESCURO'], ['ESCALA', 'ESQUEMÁTICA · NÃO É PREVISÃO'], ['MASSA', '10 MASSAS SOLARES (ILUSTRAÇÃO)'], ['VELOCIDADE', '50 KM/S (ILUSTRAÇÃO)']];
  rows.forEach(([a, b], i) => { const yy = cl2.y0 + 240 + i * 120; E.line([[cl2.x0 + 50, yy - 54], [cl2.x0 + 950, yy - 54]], { w: .9, p: sg(tau, .6 + i * .25, .6) }); f(a, yy - 18, 22, .8 + i * .25, { a: .8 }); f(b, yy + 24, 28, 1.0 + i * .25); });
  const ry = cl2.y0 + 770; E.line([[cl2.x0 + 50, ry - 56], [cl2.x0 + 950, ry - 56]], { w: .9, p: sg(tau, 1.6, .6) });
  f('REVISÕES', ry - 14, 22, 1.7, { a: .8 });
  [['A', 'q ~ 300 UA', 'resíduo mínimo'], ['B', 'q ~ 60 UA', 'cometas desviados'], ['C', 'q ~ 2 UA', 'sistema desfeito']].forEach(([a, q, d], i) => { const yy = ry + 50 + i * 74; f(a, yy, 32, 1.9 + i * .2, { weight: 700 }); f(q, yy, 26, 2.0 + i * .2); E.text(d, x + 330, yy, 26, { font: 'B612', p: ramp(tau, 2.1 + i * .2, .6), id: 'rv' + i }); });
  const sy = cl2.y0 + 1120; E.line([[cl2.x0 + 50, sy - 56], [cl2.x0 + 950, sy - 56]], { w: .9, p: sg(tau, 3.0, .6) });
  f('STATUS', sy - 14, 22, 3.1, { a: .8 });
  f('INVISÍVEL', sy + 50, 44, 3.3, { weight: 700 }); f('DETECTADO PELOS EFEITOS', sy + 100, 28, 3.7);
  f('Esquema ilustrativo (E SE...?)', cl2.y0 + 1500, 20, 4.2, { a: .8 });
}

// ---------------------------------------------------------------- posições das notas (legendas) por plano, em px de tela, dentro da zona segura
const NOTE_POS = Object.fromEntries(T.cues.map(c => [c.id, [90, c.id === 's05' ? 905 : c.id === 's07' ? 1305 : 1290]]));
const NOTE_IDX = Object.fromEntries(T.cues.map((c, i) => [c.id, i + 1]));

// ---------------------------------------------------------------- eventos de som (tempo absoluto), declarados junto da animação
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
S.forEach((s, i) => { if (i) ev(s, 'cut'); });
ev(.05, 'roll', { dur: 1.3 }); ev(.0, 'pen', { dur: 1.25, len: 1650, pitch: 1.0 }); ev(.35, 'pen', { dur: .85, len: 930, pitch: 1.1 });
ev(.6, 'letters', { n: 26 }); ev(.9, 'letters', { n: 27 }); ev(1.7, 'letters', { n: 31 }); ev(.75, 'compass', { dur: 1.2 });
for (let k = 0; k < 14; k++) ev(3.85 + k * .06, 'hatch', { dur: .22 });
ev(4.3, 'letters', { n: 19 }); ev(STAMP_T, 'stamp'); ev(STAMP_T, 'slap', { gain: 1.2 });
{ const s = S[1]; ev(s + .2, 'tslide', { dur: .35 }); ev(s + .5, 'pen', { dur: .5, len: 600, pitch: 1.0 }); ev(s + .8, 'compass', { dur: 1.4 }); ev(s + 1.4, 'hatch', { dur: .9 });
  ev(s + 3.45, 'pen', { dur: .5, len: 600, pitch: 1.05 }); ev(s + 3.75, 'compass', { dur: 1.4 }); ev(Y.mesma, 'letters', { n: 1 });
  [Y.massa, Y.velocidade, Y.trajetoria, Y.distancia].forEach((tt, k) => { ev(tt, 'tick'); ev(tt + .04, 'click', { p: 1 + k * .12 }); ev(tt + .2, 'letters', { n: 9 }); }); }
{ const s = S[2]; ev(s + .5, 'compass', { dur: 1.1 }); ev(s + .9, 'pen', { dur: 1.0, len: 700, pitch: .95 }); ev(s + .75, 'tslide', { dur: .4 }); ev(s + 2.2, 'pen', { dur: 1.3, len: 650, pitch: 1.0 });
  ev(s + 1.2, 'pen', { dur: 1.8, len: 900, pitch: 1.1 }); ev(s + 3.0, 'pen', { dur: .8, len: 400, pitch: 1.0 }); ev(s + 3.4, 'letters', { n: 32 });
  ev(Y.invisivel, 'phantom'); }
{ const s = S[3]; ev(s + .3, 'compass', { dur: .9 }); ev(s + .5, 'pen', { dur: 1.0, len: 700, pitch: 1.0 }); ev(s + 1.6, 'pen', { dur: .7, len: 400, pitch: 1.0 }); ev(s + PERI.B.t / 4.7 - 16.1 / 4.7 - .05, 'sweep', { dur: .5 });
  ev(Y.terra - .3, 'pen', { dur: 1.8, len: 800, pitch: 1.05 }); ev(Y.cometas, 'tick'); ev(Y.cometas + .35, 'click', { p: 1 }); ev(Y.cometas + .7, 'click', { p: 1.15 }); ev(Y.cometas + 1.05, 'click', { p: 1.3 }); }
{ const s = S[4]; ev(s + .3, 'pen', { dur: .8, len: 700, pitch: 1.0 }); ev(Y.ceu, 'sweep', { dur: 1.1 }); ev(s + 2.0, 'compass', { dur: .8 }); ev(s + 2.3, 'tslide', { dur: .4 }); ev(s + 2.9, 'sweep', { dur: .7 });
  const pt = s + 2.1 + (PERI.C.t - 3.0) / .77; ev(pt, 'slap', { gain: .7 }); for (let k = 0; k < 6; k++) ev(pt + .12 * k, 'click', { p: .8 + .1 * k }); }
{ const s = S[5]; ev(s + .3, 'compass', { dur: .9 }); ev(s + .8, 'pen', { dur: 1.0, len: 400, pitch: 1.0 }); ev(Y.mare, 'tideSlide', { dur: 2.0 }); ev(s + 3.3, 'tear'); ev(s + 5.3, 'tslide', { dur: .5 }); ev(s + 5.6, 'compass', { dur: 1.3 }); ev(s + 6.6, 'hatch', { dur: 1.1 });
  ev(Y.engolido, 'tick'); ev(Y.planetas, 'click', { p: 1 }); for (let k = 0; k < 7; k++) ev(Y.planetas - .1 + k * .06, 'click', { p: .9 + .06 * k }); }
{ const s = S[6]; ev(s + .3, 'compass', { dur: 1.0 }); ev(s + .6, 'pen', { dur: 1.2, len: 800, pitch: 1.0 }); ev(s + RING_T, 'ring'); ev(s + 2.4, 'letters', { n: 36 }); ev(s + 3.7, 'letters', { n: 40 }); }
{ const s = S[7]; ev(s + .2, 'roll', { dur: .5 }); for (let i = 0; i < T.cues.length; i++) ev(s + .35 + i * .28, 'letters', { n: 16 }); ev(s + 3.3, 'tick'); ev(s + 3.7, 'letters', { n: 12 }); ev(s + 4.4, 'lights', { dur: 2.4 }); ev(s + 3.2, 'tslide', { dur: 1.2 }); }
EV.push(...outro.events());
EV.sort((a, b) => a.t - b.t);

// ---------------------------------------------------------------- quadro
let SUBS = [];
const SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
function render(t) {
  t = Math.max(0, Math.min(T.duration, t));
  const cam = camera(t), i = sceneAt(t);
  E.begin(cam); E.stampP = 0; E.ringG = null;
  const lastS = SCENES.length - 1;
  E.lights = i === lastS ? 1 - .9 * ss(ramp(t - S[lastS], 4.4, 2.4)) : 1;
  for (let k = 0; k <= i; k++) SCENES[k](t, Math.min(Math.max(0, t - S[k]), (k === i ? t - S[k] : (SE[k] - S[k]))));
  E.composite();
  if (E.ringG) E.glowRing(...E.ringG);
  if (E.stampP > 0) E.stamp(BH1.x, 880, 600, -.15, E.stampP);
  // notas de desenho (legendas), sobre uma camada própria
  SUBS = [];
  for (const c of T.cues) if (c.display === 'subtitle' && t >= c.t0 && t <= c.t1) { const pos = NOTE_POS[c.id] || [90, 1150]; const b = E.note(c, NOTE_IDX[c.id], pos[0], pos[1], t); if (b) SUBS.push(b); }
  outro.render(t);
}
window.DUR = T.duration; window.EV = EV; window.OUTRO_LAYOUT = outro.layout(); window.OUTRO_INFO = outro.info();
window.render = render;
window.TEXTS = t => { render(t); return [...E.texts, ...outro.texts(t)]; };
window.SUBTITLE_METRICS = (() => { const out = []; for (const c of T.cues.filter(c => c.display === 'subtitle')) { E.begin({ x: 0, y: 0, z: 1 }); const pos = NOTE_POS[c.id] || [90, 1150], b = E.note(c, NOTE_IDX[c.id], pos[0], pos[1], c.t0 + .5); out.push({ id: c.id, lines: b.lines, x0: b.bx0, x1: b.bx1, y0: b.by0, y1: b.by1 }); } return out; })();
window.SCIENCE = { phantom_bh: true, stamp_once: true, not_swallowed: true, no_all_planets_sucked: true, depends_on_params: true, lensing_point_mass: true, schematic_labelled: true };
window.SIMINFO = { A: PERI.A, B: PERI.B, C: PERI.C };
window.READY = true;
