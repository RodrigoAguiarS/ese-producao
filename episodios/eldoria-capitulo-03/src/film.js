// film.js — direção do Capítulo 3: cenas, câmera, paleta por tabela (a hora do dia), RELÓGIO DO CÉU como narração, batalha contra o pôr do sol,
// eventos de som (EV) e textos (TEXTS). As falas só de texto vêm de falas-texto.json (editáveis sem tocar na animação).
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, RGB, PROTECT, lutFrom, eclipseStep, whiten, makeOut, mosaic, swirl, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { frame, dialog, message, menu, hpbar, slide, SKIN, cursor } from './serie/ui.js';
import { portrait, POSE, lerpPose, capsule, rasgado } from './serie/chars.js';
import { hero, heroFront, POSE2, runeCircle, arrow, emberAt } from './serie/grupo.js';
import { iros, irosFront, irosPortrait, starGlow, EXPR3, POSE3, astrolabe, telescope, skyClock, CLOCK_W, tiny, fenda } from './serie/ceu.js';
import * as Wd from './world.js';

const QS = new URLSearchParams(location.search), SB = QS.has('sb');   // ?sb=1: storyboard com a timeline provisória (antes das tomadas reais)
const T_ = await (await fetch(SB ? 'storyboard/timeline-provisoria.json' : 'timeline.json')).json();
const cfg = await (await fetch(SB ? 'storyboard/outro-provisorio.json' : 'outro.json')).json();
const FALAS = await (await fetch('falas-texto.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c'));
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => { const k = SC.findIndex(([a, b]) => t >= a && t < b); return k < 0 ? SC.length - 1 : k; };
const shakeAt = (t, hits, amp = 1) => { for (const h of hits) { const k = Math.floor((t - h) * 30); if (k >= 0 && k < 8) return Math.round([3, -3, 2, -2, 1, -1, 0, 0][k] * amp); } return 0; };
function shiftFB(dx, dy) { if (!dx && !dy) return; const s = fb.d.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = clamp(x - dx, 0, W - 1), sy = clamp(y - dy, 0, H - 1); fb.d[y * W + x] = s[sy * W + sx]; } }

// —— a hora do dia como tabela (o ouro protegido nunca muda) ——
const tint = (q, rgb) => lutFrom(i => PROTECT.has(i) ? RGB[i] : RGB[i].map((v, k) => v + (rgb[k] - v) * q));
const MORNING = tint(.12, [205, 225, 245]), GOLDEN = tint(.2, [245, 165, 85]);
const NIGHT = [0, 1, 2, 3, 4].map(n => tint(n * .12, [12, 16, 48]));
const RED = [0, 1, 2, 3, 4].map(n => eclipseStep(n));

// —— máscara de UI e textos visíveis (readcheck) ——
let UI = [], TX = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const inUI = (x, y) => { for (const r of UI) if (x >= r[0] && y >= r[1] && x < r[2] && y < r[3]) return true; return false; };
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 46) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }
function clock(t, t0, t1, ph, o = {}, x0 = 132, y = 34) { const x = slide(t, t0, t1, 190, x0); if (x === null) return; skyClock(fb, t, x, y, ph, o); mark(x, y, CLOCK_W, 26); }

// —— legendas = caixa de diálogo (narração sem retrato); falas só de texto com retrato (falas-texto.json) ——
const BOX = { x: 8, w: 164, bottom: 236 };
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  const lines = wrap(c.text, BOX.w - 14).length, h = lines * LINE + 11, y = BOX.bottom - h;
  dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps: 39 }); mark(BOX.x, y, BOX.w, h);
}
const face = (who, expr) => (f, x, y) => who === 'iros' ? irosPortrait(f, x, y, EXPR3[expr] || expr) : portrait(f, x, y, who, EXPR3[expr] || expr);
function talk(t) {
  for (const k of FALAS) { if (t < k.t0 - .3 || t >= k.t1 + .2) continue; const y = slide(t, k.t0 - .3, k.t1, 330, 192); if (y === null) continue;
    dialog(fb, t, { x: 8, y, w: 164, h: 44, msg: k.text, t0: k.t0, cps: k.cps, portrait: face(k.who, k.expr) });
    mark(8, y, 164, 44); if (y === 192 && t < k.t1) say(k.id, k.text, 8, 192, 164, 44); }
}
// —— eventos de som (consumidos por tools/make_audio.py) ——
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });
for (const k of FALAS) for (let i = 0; i < k.text.length; i++) if (k.text[i] !== ' ') ev('textblip', k.t0 + i / k.cps, { who: k.who });

// ========== CENA 1: saindo do bosque (0–9) — close do astrolábio → borda do Bosque de Velin ==========
const LOCK = [.5, 1.2, 1.9], MZ1 = [2.25, 2.65];
function s1(t) {
  if (t < MZ1[0] + .2) {
    fb.gradV(0, 0, W, H, [C.night, C.dnavy, C.night]);
    for (let i = 0; i < 40; i++) { const X = Math.floor(hash(i, 5) * W), Y = Math.floor(hash(i, 6) * H); if (mod(X * 3 + Y * 7, 13) === 0 || i % 3 === 0) fb.px(X, Y, C.silver); }   // o manto bordado atrás
    const ease = k => (a, b) => lerp(a, b, eo(lin(LOCK[k] - .35, LOCK[k], t)));
    const rings = [ease(0)(-1.6, .35), ease(1)(2.2, -.5), ease(2)(-2.4, .9)];
    astrolabe(fb, 90, 118, 70, t, { rings, glow: ss(1.95, 2.2, t) });
    const mz = t > MZ1[0] ? Math.round(lin(MZ1[0], MZ1[0] + .2, t) * 10) : 0;
    return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 112) : null };
  }
  const camX = Math.round(lerp(0, 112, eio(lin(2.6, 9, t))));
  Wd.forestEdge(fb, t, camX);
  // Iros à frente, Nara, Kael por último; Kael olha para trás e aperta a luva
  const walk = (x0, sp, t0 = 2.45) => x0 + Math.max(0, t - t0) * sp;
  const ix = walk(96, 21), nx = walk(70, 21), kx = t < 6.9 ? walk(42, 21) : walk(42, 21, 2.45) - Math.max(0, Math.min(t, 8.1) - 6.9) * 21 + Math.max(0, t - 8.1) * 30;
  let kp = POSE.walk(step(t, 8)), kflip = false;
  if (t >= 6.9 && t < 8.1) { kflip = t < 7.6; kp = t < 7.4 ? POSE.idle : lerpPose(POSE.idle, POSE2.gripGlove, Math.sin(lin(7.4, 8.1, t) * Math.PI)); }
  hero(fb, Math.round(kx - camX), Wd.FLOOR1, 'kael', kp, kflip, {});
  hero(fb, Math.round(nx - camX), Wd.FLOOR1, 'nara', POSE.walk(step(t + .25, 8)), false, { bowOn: 1 });
  iros(fb, Math.round(ix - camX), Wd.FLOOR1, POSE.walk(step(t + .12, 8)), false, { t });
  Wd.canopyShade(fb, camX); Wd.ferns(fb, camX);
  clock(t, 4.0, 8.75, .14);
  const mz = t < MZ1[1] ? Math.round((1 - lin(MZ1[0] + .2, MZ1[1], t)) * 10) : 0;
  return { lut: MORNING, post: mz > 1 ? u => mosaic(u, mz, 90, 112) : null };
}
LOCK.forEach((x, i) => ev('lock', x, { n: i })); ev('tick', 0, { d: 2.6, every: .5 }); ev('needle', 1.95); ev('mosaic', MZ1[0]);
ev('birds', 2.6, { d: 6.4 }); ev('forestwind', 2.6, { d: 6.4 }); for (let x = 2.6; x < 9; x += .25) ev('step', +x.toFixed(3), { surf: x < 5 ? 'moss' : 'grass' }); ev('glove', 7.5); ev('window', 4.0);

// ========== CENA 2: as colinas (9–18) — lapso de tempo com câmera parada ==========
const TL2 = [9.3, 17.3], LUT2 = [[9, MORNING], [11.6, LUT.full], [14.6, GOLDEN]];
function s2(t) {
  const ph = lerp(.2, .64, lin(9, 18, t)); Wd.ridge(fb, t, ph, lin(16.4, 16.6, t));
  const order = [['iros', 0], ['nara', .045], ['kael', .09]];
  for (const [who, lag] of order) { const s = lin(TL2[0], TL2[1], t) * .96 - lag + .09; if (s < 0) continue; const [x, y, left] = Wd.ridgePos(s); tiny(fb, Math.round(x), Math.round(y), who, step(t, 6), { flip: left, ember: who === 'kael' }); }
  clock(t, 9.0, 17.7, ph);
  const L = [...LUT2].reverse().find(([a]) => t >= a)[1];
  return { lut: L };
}
ev('wind', 9, { d: 9 }); LUT2.slice(1).forEach(([x]) => ev('timestep', x)); for (let x = 9.3; x < 17.3; x += .35) ev('step', +x.toFixed(3), { surf: 'grass', v: .35 }); ev('glint', 16.45); ev('highwind', 17.0, { d: 10 });

// ========== CENA 3: Céu-Alto (18–27) — grua por cima da crista; título ==========
const TITLE3 = [22.9, 26.95];
function s3(t) {
  Wd.towerDay(fb, t, eio(lin(18.2, 22.6, t)));
  const v = Math.min(lin(TITLE3[0], TITLE3[0] + .4, t), 1 - lin(TITLE3[1] - .4, TITLE3[1], t));
  if (v > 0) { const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
    for (const [s, y] of [['O CÉU-ALTO', 44]]) { const w = measure(s) * 2; bigText(fb, s, Math.round(90 - w / 2), y, 2, rows, C.ink, vis); }
    const c = 'CAPÍTULO 3', x = Math.round(90 - measure(c) / 2), y = 70; const tmp = new FB(180, 320); text(tmp, c, x, y, C.pale, null);
    for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(c) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
    if (v >= 1) { say('titulo', 'O CÉU-ALTO', 10, 38, 160, 26); say('capitulo', 'CAPÍTULO 3', 10, 65, 160, 14); } }
  return { lut: GOLDEN };
}
ev('highwind', 18, { d: 9 }); ev('windchime', 19.5, { d: 7 }); ev('glint', 23.0); ev('shimmer', TITLE3[0]);

// ========== CENA 4: Iros em casa (27–38) — a torre em corte ==========
const { F0, F1, F2 } = Wd.CUT;
const IROS4 = [[27.3, 22, F0], [28.9, 118, F0], [29.8, 148, F1 + 2], [30.6, 102, F1], [31.0, 102, F1], [31.6, 146, F1], [32.4, 118, F2 + 2], [33.0, 98, F2]];
function along(path, t) { if (t <= path[0][0]) return { x: path[0][1], y: path[0][2], moving: false, dir: 1 };
  for (let i = 0; i < path.length - 1; i++) { const [a, x0, y0] = path[i], [b, x1, y1] = path[i + 1]; if (t < b) { const q = (t - a) / (b - a); return { x: lerp(x0, x1, q), y: lerp(y0, y1, q), moving: x0 !== x1, dir: x1 >= x0 ? 1 : -1, climb: y0 !== y1 }; } }
  const l = path[path.length - 1]; return { x: l[1], y: l[2], moving: false, dir: -1 }; }
function s4(t) {
  const globe = t > 30.75 ? Math.sin((t - 30.75) * 9) * Math.exp(-(t - 30.75) * 1.6) : 0;
  Wd.cutaway(fb, t, { globe });
  const ip = along(IROS4, t);
  const ipose = ip.moving ? (ip.climb ? POSE3.climb(step(t, 12)) : POSE.run(step(t, 12))) : (t > 33.0 ? lerpPose(POSE.idle, POSE2.wave, Math.abs(Math.sin((t - 33) * 5))) : POSE.idle);
  iros(fb, Math.round(ip.x), Math.round(ip.y), ipose, ip.dir < 0 || t > 33.0, { t });
  const kx = Math.round(lerp(18, 50, lin(28.0, 29.6, t))), nx = Math.round(lerp(14, 72, lin(28.2, 30.2, t)));
  const kp = t < 29.6 ? POSE.walk(step(t, 8)) : (t > 34.6 && t < 35.6 ? lerpPose(POSE.lookUp, POSE2.gripGlove, Math.sin(lin(34.6, 35.6, t) * Math.PI)) : POSE.lookUp);
  hero(fb, kx, F0, 'kael', kp, false, {});
  hero(fb, nx, F0, 'nara', t < 30.2 ? POSE.walk(step(t + .3, 8)) : POSE.lookUp, false, { bowOn: 1 });
  return { lut: LUT.full };
}
ev('door', 27.2); ev('room', 27, { d: 11 }); for (let x = 27.3; x < 33; x += .16) ev('step', +x.toFixed(3), { surf: 'wood', v: .7 }); ev('creak', 29.0); ev('creak', 31.7); ev('globe', 30.75); ev('armillary', 27, { d: 11 });
for (let x = 28.0; x < 30.2; x += .25) ev('step', +x.toFixed(3), { surf: 'stone', v: .5 }); ev('glove', 34.8);

// ========== CENA 5: os registros (38–46) — inserto de cima com pan ao longo do pergaminho ==========
function s5(t) {
  const camX = Math.round(lerp(0, 250, eio(lin(38.3, 45.4, t))));
  Wd.scrollTable(fb, t, camX);
  const hx = Math.round(78 + Math.sin(t * 2.2) * 4), hy = Wd.SCROLL.y0 + 20 + Math.round(Math.abs(Math.sin(t * 4.4)) * -2);
  Wd.irosHand(fb, hx, hy);
  if (t > 40.6) Wd.lens(fb, Math.round(lerp(150, 110, eo(lin(40.6, 42, t)))), Wd.SCROLL.y0 + 14, 11);
  msgWin(t, 'reg', 'REGISTRO DO CÉU', 42.7, 45.75);
  clock(t, 38.0, 45.7, .74, {}, 132, 252);
  const mz = t > 45.6 ? Math.round(lin(45.6, 46, t) * 12) : 0;
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 116) : null };
}
ev('unroll', 38.1, { d: 1.2 }); ev('paper', 39.5); ev('paper', 42.2); ev('lensdown', 40.7); ev('candle', 38, { d: 8 }); ev('tick', 38, { d: 8, every: 2 }); ev('window', 42.7); ev('mosaic', 45.6);

// ========== CENA 6: fora de hora (46–56) — a ocular ==========
const RED6 = 48.8, SIL6 = [48.8, 49.3], MZ6 = [51.75, 52.1];
function s6(t) {
  if (t < MZ6[1]) {
    Wd.eyepiece(fb, t, { rot: lerp(-1.3, 0, eio(lin(46.3, 48.6, t))), red: lin(RED6, RED6 + .25, t), blink: t > SIL6[1] });
    msgWin(t, 'fora', 'FORA DE HORA!', 49.3, 51.95);
    const mzIn = t < 46.4 ? Math.round((1 - lin(46, 46.4, t)) * 12) : 0, mzOut = t > MZ6[0] ? Math.round(lin(MZ6[0], MZ6[1], t) * 12) : 0, mz = Math.max(mzIn, mzOut);
    return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 116) : null };
  }
  // Iros, em espanto, num quadro grande; o eclipse vermelho refletido nos óculos
  fb.gradV(0, 0, W, H, [C.night, C.dnavy, C.night]); Wd.stars(fb, t, 0, 320, 50, 66);
  frame(fb, 50, 66, 80, 80); irosPortrait(fb, 58, 74, 'espanto', 64);
  if (step(t, 4) % 2) { fb.px(84, 94, C.hot); fb.px(105, 94, C.hot); }
  const mz = t < MZ6[1] + .4 ? Math.round((1 - lin(MZ6[1], MZ6[1] + .4, t)) * 12) : 0;
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 106) : null };
}
ev('mosaic', 46); ev('gears', 46.3, { d: 2.3 }); ev('tick', 46, { d: 2.8, every: .5 }); ev('silence', SIL6[0], { d: SIL6[1] - SIL6[0] }); ev('redmark', SIL6[1]); ev('breath', 49.4, { d: 2.2 }); ev('window', 49.3); ev('mosaic', MZ6[0]); ev('riftcrack', 55.3);

// ========== CENA 7: o poente vermelho (56–63) — segurar o quadro enquanto a paleta muda ==========
const RSTEP = [56.4, 57.2, 58.0, 58.8], RIFT7 = [59.0, 59.35, 59.7], RISE7 = [59.6, 60.0, 60.4], SW7 = [61.9, 63.0];
function s7(t) {
  Wd.duskScene(fb, t, lerp(146, 158, lin(56, 63, t)));
  const sizes = [24, 40, 14];
  Wd.DUSK.fendas.forEach(([x, y, h], i) => { const k = eo(lin(RIFT7[i], RIFT7[i] + .5, t)); fenda(fb, x, y, h, t, k, i);
    const r = lin(RISE7[i], RISE7[i] + 1.2, t); if (r > 0) { fb.setClip(0, 0, W, y + 1); rasgado(fb, x + (i === 2 ? -10 : 12), Math.round(y + sizes[i] * (1 - eo(r))), t, sizes[i], i + 2, { flip: i !== 0 }); fb.noClip(); } });
  clock(t, 56.2, 61.8, .9);
  const n = RSTEP.filter(x => t >= x).length;
  return { lut: RED[n], post: t > SW7[0] ? u => swirl(u, lin(...SW7, t)) : null };
}
RSTEP.forEach((x, i) => ev('bitdrop', x, { n: i + 1 })); RIFT7.forEach(x => ev('riftopen', x)); RISE7.forEach((x, i) => ev('rise', x, { big: i === 1 })); ev('windfall', 56, { d: 5.9 }); ev('tick', 56, { d: 6, every: .25 }); ev('swirl', SW7[0]);

// ========== CENA 8: a batalha na torre (63–78) ==========
const F8 = Wd.F8, PX = { iros: [30, F8], nara: [54, F8], kael: [78, F8] };
const K1 = { cur: 63.8, sel: 64.5, hop: 64.6, hit: 65.0, home: 65.4 }, I1 = { cur: 66.3, sel: 67.0, use: 67.1 }, BIG = { raise: 68.9, lunge: 69.35, miss: 69.5 }, NP = { leap: 69.2, land: 69.6 };
const SUNSET = 71.2, NSTEP = [71.25, 71.4, 71.55, 71.7], STAR = 71.8, I2 = { cur: 72.0, sel: 72.5, crank: 72.55, aim: 73.2, beam: 73.25, ring: 73.45 }, SHOTS = [[74.2, 74.4, '-12'], [74.6, 74.8, '-15']];
const K2 = { cur: 75.0, sel: 75.5, up: 75.55, leap: 75.75, hit: 76.05, home: 77.1 };
const EN = [{ x: 116, size: 24, seed: 4, die: K1.hit }, { x: 140, size: 40, seed: 5, die: K2.hit, big: 1 }, { x: 160, size: 14, seed: 6, die: K2.hit + .25 }, { x: 116, size: 24, seed: 7, die: K2.hit + .15, born: 66.0 }];
const ANG0 = 1.1, ANG1 = Math.atan2(Wd.PIVOT8[1] - Wd.STAR8[1], Wd.STAR8[0] - Wd.PIVOT8[0]);
function cmdWin(t, items, t0, tSel, t1) { const x = slide(t, t0, t1, 190, 102); if (x === null) return; const h = menu(fb, t, x, 143, 70, items, 0, t < tSel); mark(x, 143, 70, h); }
const PARTY = [['KAEL', 40], ['NARA', 32], ['IROS', 28]];
function partyWin(t, x, y, active) { frame(fb, x, y, 92, 38); mark(x, y, 92, 38);
  PARTY.forEach(([n, max], i) => { const yy = y + 5 + i * 10; text(fb, n, x + 14, yy, C.white, C.ink); hpbar(fb, t, x + 42, yy + 2, 30, max, max); text(fb, String(max), x + 75, yy, C.white, C.ink); });
  if (active >= 0) cursor(fb, x + 3 + step(t, 4) % 2, y + 5 + active * 10); }
function s8(t) {
  const night = t >= SUNSET, sunY = lerp(104, 128, lin(63, SUNSET, t));
  const scope = t < I2.crank ? ANG0 : lerp(ANG0, ANG1, eio(lin(I2.crank, I2.aim, t)));
  Wd.terrace(fb, t, { night: night ? 1 : 0, sunY, scope, lens: lin(I2.beam, I2.beam + .3, t) * (1 - lin(K2.hit, K2.hit + 1, t)), star: ss(STAR, STAR + .4, t), crank: t > I2.crank && t < I2.aim ? (t - I2.crank) * 14 : 0 });
  // feixe da estrela até a objetiva do telescópio
  if (t > I2.beam && t < K2.hit + .3) { const q = lin(I2.beam, I2.beam + .2, t); const L0 = Wd.STAR8, L1 = [Wd.PIVOT8[0] + Math.cos(ANG1) * 28, Wd.PIVOT8[1] - Math.sin(ANG1) * 28];
    for (let s = 0; s < q; s += .01) { const X = Math.round(lerp(L0[0], L1[0], s)), Y = Math.round(lerp(L0[1], L1[1], s)); fb.px(X, Y, C.white); fb.px(X, Y + 1, C.sky); } }
  // fenda atrás dos inimigos (fecha depois do golpe dourado)
  fenda(fb, 166, F8 - 2, 34, t, 1 - lin(K2.hit + .3, K2.hit + 1.4, t), 9);
  // inimigos
  const pinned = t >= I2.ring && t < K2.hit + .1;
  for (const e of EN) { if (e.born && t < e.born) continue; const dis = lin(e.die, e.die + (e.big ? 1.5 : .8), t); if (dis >= 1) continue;
    let ex = e.x; if (e.born) ex = Math.round(lerp(166, e.x, eo(lin(e.born, e.born + 1.2, t))));
    const rise = e.born ? lin(e.born, e.born + .5, t) : 1;
    let lunge = 0; if (e.big && t > BIG.raise && t < BIG.miss + .4) { lunge = Math.sin(lin(BIG.raise, BIG.miss + .4, t) * Math.PI); ex -= Math.round(lunge * 34); }
    const rec = SHOTS.reduce((a, [, h]) => a + (e.big && t > h && t < h + .3 ? Math.sin(lin(h, h + .3, t) * Math.PI) * 3 : 0), 0);
    if (e.big && pinned) Wd && runeCircle(fb, ex, F8 + 1, 26, 5, t, lin(I2.ring, I2.ring + .4, t) * (1 - lin(K2.hit, K2.hit + .4, t)));
    fb.setClip(0, 0, W, F8 + 1); rasgado(fb, Math.round(ex + rec), Math.round(F8 + e.size * (1 - rise) * (e.born ? 1 : 0)), e.big && pinned ? 0 : t, e.size, e.seed, { flip: true, lunge, dissolve: dis }); fb.noClip(); }
  for (const [, h, dmg] of SHOTS) { const q = t - h; if (q > 0 && q < 1.0) text(fb, dmg, 136, Math.round(F8 - 52 - q * 14), C.white, C.ink); }
  // Iros: astrolábio, cai empurrado por Nara, gira a manivela, conjura
  let ix = PX.iros[0], ip = POSE.idle, iflip = false;
  if (t >= I1.use && t < I1.use + .9) ip = POSE3.strap;
  if (t >= NP.land && t < NP.land + .9) { ip = lerpPose(POSE3.fall, POSE.idle, lin(NP.land + .4, NP.land + .9, t)); ix = PX.iros[0] - Math.round(6 * (1 - lin(NP.land + .4, NP.land + .9, t))); }
  if (t >= I2.crank && t < I2.aim) { ip = POSE3.crank(step(t, 8)); iflip = true; ix = 22; }
  if (t >= I2.aim && t < K2.hit + .4) { ip = POSE2.cast; ix = 26; }
  const ih = iros(fb, ix, PX.iros[1], ip, iflip, { t, glow: t >= I2.aim && t < K2.hit + .4 ? 1 : 0 });
  if (t >= I1.use && t < I1.use + .9) starGlow(fb, ix - 3, PX.iros[1] - 22, t, .5);
  if (t > I2.ring - .2 && t < I2.ring + .3) { const q = lin(I2.ring - .2, I2.ring + .2, t); for (let s = 0; s < q; s += .03) fb.px(Math.round(lerp(ih.front[0], 140, s)), Math.round(lerp(ih.front[1], F8, s) - Math.sin(s * Math.PI) * 10), C.pale); }
  // Nara: salta e tira Iros do golpe; depois as flechas tocadas pela luz azul
  let nx = PX.nara[0], ny = PX.nara[1], np = POSE2.bowIdle;
  if (t >= NP.leap && t < NP.land + .6) { const q = lin(NP.leap, NP.land, t); nx = Math.round(lerp(PX.nara[0], 38, eo(q))); ny = PX.nara[1] - Math.round(Math.sin(q * Math.PI) * 9); np = t < NP.land ? POSE3.leap : POSE3.shield;
    if (t > NP.land + .3) { nx = Math.round(lerp(38, PX.nara[0], lin(NP.land + .3, NP.land + .6, t))); } }
  for (const [a] of SHOTS) if (t >= a - .35 && t < a + .3) np = t < a ? POSE2.aim : POSE2.loose;
  const nh = hero(fb, nx, ny, 'nara', np, false, { litArrow: t > 73.6 });
  for (const [a, h] of SHOTS) { const q = (t - a) / (h - a); if (q >= 0 && q <= 1) { const x = lerp(nx + 12, 134, q), y = lerp(F8 - 17, F8 - 22, q); arrow(fb, x - 9, y, x, y, 1); } }
  if (t > 73.6 && t < 74.1) { const q = lin(73.6, 74.0, t); for (let s = 0; s < q; s += .04) fb.px(Math.round(lerp(ih.front[0], nh.front[0], s)), Math.round(lerp(ih.front[1], nh.front[1], s) - Math.sin(s * Math.PI) * 6), C.pale); }
  // Kael: dois golpes dourados
  let kx = PX.kael[0], ky = PX.kael[1], kp = POSE2.guard;
  const atk = (A, tx) => { if (t >= A.up && t < A.leap) kp = lerpPose(POSE2.guard, POSE2.slashUp, eo(lin(A.up, A.up + .25, t)));
    if (t >= A.leap && t < A.home + .5) { const q = lin(A.leap, A.hit, t), b = lin(A.home, A.home + .5, t); kx = Math.round(lerp(PX.kael[0], tx, eo(q)) + (PX.kael[0] - tx) * eo(b)); ky = PX.kael[1] - Math.round(Math.sin(q * Math.PI) * 10 + Math.sin(b * Math.PI) * 5);
      kp = t < A.hit ? POSE2.slashUp : t < A.home ? POSE2.slash : lerpPose(POSE2.slash, POSE2.guard, b); } };
  atk({ up: K1.sel + .05, leap: K1.hop, hit: K1.hit, home: K1.home }, 104); atk(K2, 126);
  const kh = hero(fb, kx, ky, 'kael', kp, false, { lit: 1 });
  for (const A of [K1, K2]) if (t >= A.hit && t < A.hit + .25) { const q = lin(A.hit, A.hit + .25, t); for (let a = -1.2; a < 1.0; a += .03) { const r = 24 + q * 6, X = Math.round(kx + 6 + Math.cos(a) * r), Y = Math.round(ky - 20 + Math.sin(a) * r); if (bayer(X, Y) < 1 - q) { fb.px(X, Y, C.goldW); fb.px(X - 1, Y, C.goldL); } } }
  if (t > K2.hit) for (let i = 0; i < 30; i++) { const ph = lin(K2.hit + i * .03, K2.hit + 2 + i * .03, t), X = Math.round(100 + hash(i, 400) * 76 + Math.sin(ph * 5 + i) * 3), Y = Math.round(F8 - 6 - hash(i, 401) * 40 - ph * 70); if (ph > 0 && ph < 1 && bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .4 ? C.goldW : ph < .7 ? C.goldL : C.gold); }
  // interface
  msgWin(t, 'm1', 'TRÊS RASGADOS!', 63.35, 66.1); msgWin(t, 'm2', 'SOL: 2 TURNOS', 67.2, 69.85); msgWin(t, 'm3', 'NARA PROTEGE!', 69.95, 72.7);
  msgWin(t, 'm4', 'SOMBRA PRESA!', 73.45, 76.3);
  const act = t >= K2.cur && t < K2.sel + .2 ? 0 : t >= I2.cur && t < I2.sel + .2 ? 2 : t >= I1.cur && t < I1.sel + .2 ? 2 : t >= K1.cur && t < K1.sel + .2 ? 0 : -1;
  const pxw = slide(t, 63.4, undefined, -100, 8); if (pxw !== null) partyWin(t, pxw, 146, act);
  cmdWin(t, ['IGNIRA', 'DEFENDER', 'ITEM'], K1.cur, K1.sel, K1.sel + .2); cmdWin(t, ['ASTROLÁBIO', 'RUNA', 'ITEM'], I1.cur, I1.sel, I1.sel + .2);
  cmdWin(t, ['RUNA', 'ASTROLÁBIO', 'ITEM'], I2.cur, I2.sel, I2.sel + .2); cmdWin(t, ['IGNIRA', 'DEFENDER', 'ITEM'], K2.cur, K2.sel, K2.sel + .2);
  clock(t, 63.4, undefined, night ? 1.02 : lerp(.9, .995, lin(63, SUNSET, t)), { pips: t < I1.use + .4 ? 3 : t < SUNSET ? 2 : 0 }, 8, 68);
  const sh = shakeAt(t, [K1.hit, ...SHOTS.map(s => s[1]), K2.hit], 1); shiftFB(sh, 0);
  let L = night ? NIGHT[NSTEP.filter(x => t >= x).length] : RED[3];
  if (t < 63.35) L = whiten(RED[3], 1 - lin(63, 63.35, t)); if ((t >= K1.hit && t < K1.hit + .07) || (t >= K2.hit && t < K2.hit + .07)) L = whiten(L, .5);
  return { lut: L, ui: t < 63.35 ? false : undefined };
}
ev('battle', 63, { d: SUNSET - 63 }); ev('appear', 63.4); [[K1.cur, K1.sel], [I1.cur, I1.sel], [I2.cur, I2.sel], [K2.cur, K2.sel]].forEach(([c, s]) => { ev('cursor', c); ev('select', s); });
ev('hop', K1.hop); ev('slash', K1.hit); ev('dissolve', K1.hit + .05, { d: .8 }); ev('rise', 66.0); ev('astrolabe', I1.use); ev('lock', I1.use + .3, { n: 1 });
ev('claw', BIG.raise); ev('hop', NP.leap); ev('whoosh', BIG.miss); ev('land', NP.land); ev('silence', SUNSET, { d: STAR - SUNSET }); NSTEP.forEach((x, i) => ev('bitup', x, { n: i }));
ev('star', STAR); ev('battle2', STAR, { d: 78 - STAR }); ev('crank', I2.crank, { d: I2.aim - I2.crank }); ev('beam', I2.beam); ev('runecircle', I2.ring); ev('pin', I2.ring + .2);
SHOTS.forEach(([a, h]) => { ev('bowdraw', a - .35); ev('whiz', a); ev('hit', h); }); ev('charge', K2.up); ev('hop', K2.leap); ev('slash', K2.hit); ev('dissolve', K2.hit + .05, { d: 1.6 }); ev('riftclose', K2.hit + .3, { d: 1.1 }); ev('motes', K2.hit + .5, { d: 1.8 }); ev('hop', K2.home);

// ========== CENA 9: a anomalia (78–88) — o mapa de Eldoria; as linhas se cruzam; mosaico para o ponto ==========
const LA = [79.0, 80.8], LB = [81.0, 82.8], PT = 83.0, MZ9 = [83.5, 84.1];
function s9(t) {
  const zoom = t >= (MZ9[0] + MZ9[1]) / 2, P = Wd.MAPP.ponto;
  const pp = Wd.mapTable(fb, t, { s: zoom ? 3.2 : 1, c: zoom ? [P[0] - 4, P[1] - 14] : [90, 112], lineA: eo(lin(...LA, t)), lineB: eo(lin(...LB, t)), point: t >= PT ? 1 : 0 });
  if (!zoom) { // régua de latão e a mão de Iros acompanhando o traço
    const seg = t < LB[0] ? [Wd.MAPP.ceu, LA] : [Wd.MAPP.vau, LB], [a, [t0, t1]] = seg, q = eo(lin(t0, t1, t)), [ax, ay] = pp(a), [bx, by] = pp(P);
    if (t > 78.6 && t < 83.0) { Wd.ruler(fb, ax, ay, lerp(ax, bx, 1.15), lerp(ay, by, 1.15)); Wd.irosHand(fb, Math.round(lerp(ax, bx, q)), Math.round(lerp(ay, by, q)) - 1); } }
  const mz = Math.round((t < MZ9[0] ? 0 : t < (MZ9[0] + MZ9[1]) / 2 ? lin(MZ9[0], (MZ9[0] + MZ9[1]) / 2, t) : 1 - lin((MZ9[0] + MZ9[1]) / 2, MZ9[1], t)) * 12);
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 112) : null };
}
ev('night', 78, { d: 10 }); ev('ruler', 78.7); ev('pen', LA[0], { d: LA[1] - LA[0] }); ev('pen', LB[0], { d: LB[1] - LB[0] }); ev('cross', PT); ev('mosaic', MZ9[0]); ev('pulse', 84.1, { d: 3.6, every: .67 });

// ========== CENA 10: Iros deixa a torre (88–105) ==========
const STRAP = [88.3, 89.0], CL10 = [91.6, 93.4], TILT10 = [96.8, 97.6];
function s10(t) {
  if (t < CL10[0]) {
    Wd.domeNight(fb, t);
    hero(fb, 40, 178, 'kael', t > 90.2 && t < 91.2 ? lerpPose(POSE.idle, POSE2.gripGlove, Math.sin(lin(90.2, 91.2, t) * Math.PI)) : POSE.idle, false, {});
    hero(fb, 142, 178, 'nara', POSE2.bowIdle, true, {});
    iros(fb, 86, 178, t < STRAP[1] ? lerpPose(POSE.idle, POSE3.strap, Math.sin(lin(...STRAP, t) * Math.PI)) : POSE.idle, t > 89.6, { t });
    return { lut: NIGHT[1] };
  }
  if (t < CL10[1]) { Wd.domeClose(fb, t, 1 - eio(lin(CL10[0] + .2, CL10[1] - .3, t))); return { lut: NIGHT[3] }; }
  const off = Math.round(eio(lin(...TILT10, t)) * 102), hz = Wd.nightWide(fb, t, off);
  const sAt = lin(CL10[1], 105, t) * .55 + .08;
  [['iros', .1], ['nara', .05], ['kael', 0]].forEach(([w, lag]) => { const [x, y] = Wd.pathNight(sAt - lag, hz); const r = tiny(fb, Math.round(x), Math.round(y), w, step(t, 5), { flip: true, ember: w === 'kael' }); if (r.ember) window.EMBER = r.ember; });
  clock(t, 93.6, 101.6, 1.3);
  return { lut: NIGHT[2] };
}
ev('astrolabe', STRAP[0]); ev('buckle', STRAP[1]); ev('crickets', 88, { d: 17 }); ev('lamp', 88, { d: 3.6 }); ev('glove', 90.4); ev('shutter', CL10[0] + .2, { d: CL10[1] - CL10[0] - .5 }); ev('shutclose', CL10[1] - .3);
for (let x = 93.6; x < 101; x += .4) ev('step', +x.toFixed(3), { surf: 'grass', v: .3 }); ev('redpulse', 93.8, { d: 7, every: .67 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = []; window.EMBER = null;
  fb.clear(C.ink); fb.noClip();
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t); talk(t);
  const pickUI = r.ui === false ? null : (UI.length ? inUI : null);
  out.present(fb, r.lut || LUT.full, pickUI ? LUT.full : null, pickUI);
  if (r.post) out.post(r.post);
  out.show();
  outro.render(t);
}
for (const o of outro.events()) EV.push(o);
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.SUBS = T_.cues.filter(c => c.display !== 'question').map(c => ({ t0: c.t0, t1: c.t1, text: c.text }));
let lastT = null;
window.TEXTS = t => { if (lastT !== t) render(t); return [...TX, ...outro.texts(t)]; };
window.render = render; window.DUR = T_.duration;
// inspeção da cor protegida: posições do framebuffer com os índices do ouro (38–41) no último quadro desenhado
window.GOLDPX = () => { const o = []; for (let i = 0; i < fb.d.length; i++) if (fb.d[i] >= 38 && fb.d[i] <= 41) o.push([i % W, Math.floor(i / W), fb.d[i]]); return o; };
render(parseFloat(QS.get('t') ?? '0'));
window.READY = true;
