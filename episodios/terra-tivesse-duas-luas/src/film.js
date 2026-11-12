// E se a Terra tivesse 2 luas? — composição própria deste episódio (hologram-hud).
// Engine do estilo (engine/holo.js, engine/hud.js) sem alteração; modelos, câmera, timeline e HUD são deste filme.
import { Holo, drawPad, drawScanPlane, makeCamera } from './engine/holo.js';
import * as U from './engine/hud.js';
import * as G from './geo.js';

export const W = 1080, H = 1920;
const FPS = 30, TAU = Math.PI * 2;
const TH = U.theme(262, 86);                 // violeta-lunar + acento lima (só valores travados)
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = u => 1 - (1 - clamp(u)) ** 3;
const eio = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; };
const lerpA = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };

let T, COAST, HOLO, LOUPE, LG, PADS, texts = [];
const FONT_UI = 'Rajdhani', MONO = 'ShareTechMono';

export function setup(t, coast) {
  T = t; COAST = coast.lines;
  HOLO = new Holo(W, H);
  LOUPE = document.createElement('canvas'); LOUPE.width = 380; LOUPE.height = 380; LG = LOUPE.getContext('2d');
  PADS = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = 610; c.height = 250; return { c, g: c.getContext('2d'), h: new Holo(610, 250) }; });
  PADS.loupe = new Holo(380, 380);
}
const S = n => T.scenes[n - 1];
const cue = id => T.cues.find(c => c.id === id);
// instante absoluto de uma palavra (início) dentro de uma fala
const wordT = (id, i) => { const c = cue(id); return c.speech_start + (c.words[i]?.start ?? 0); };

// ——— Registro de texto para o readcheck ————————————————————————
function rec(id, text, x0, y0, x1, y1) { texts.push({ id, text, x0, y0, x1, y1 }); }
function lab(g, id, s, x, y, o = {}) {
  const size = o.size ?? 26, wt = o.wt ?? 600, fam = o.mono ? MONO : FONT_UI, a = o.a ?? 1;
  if (a <= 0.02) return 0;
  g.save(); g.font = `${o.mono ? '' : wt + ' '}${size}px ${fam}`; g.letterSpacing = (o.track ?? (o.mono ? 1 : 3)) + 'px';
  const w = g.measureText(s).width, al = o.align || 'left', x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
  if (!o.noplate) U.plate(g, TH, x0 - 14, y - size - 8, w + 28, size + 22, a, { op: .78 });
  g.globalCompositeOperation = 'lighter'; g.fillStyle = (o.col || TH.hi)(a * .96); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText(s, x0, y); g.restore();
  if (a > .5 && id) rec(id, s, x0, y - size, x0 + w, y + size * .25);
  return w;
}

// ——— Câmera e helpers de projeção ————————————————————————————
const cam = (o) => ({ target: o.target, yaw: o.yaw, pitch: o.pitch, dist: o.dist, fov: o.fov ?? .7, cx: o.cx ?? 540, cy: o.cy ?? 760, roll: o.roll || 0 });
const proj = (c, p, w = W, h = H) => { const C = makeCamera(c, w, h), o = new Float32Array(3); C.project(p[0], p[1], p[2], o); return [o[0], o[1], o[2]]; };
const logLerp = (a, b, u) => Math.exp(lerp(Math.log(a), Math.log(b), u));

// ——— Sistema Terra + Lua + Lua II (esquema: raios ampliados; razão das órbitas real, 384 400 / 180 000 = 2,14) ———
const SYS = { c: [0, .78, 0], rE: .19, rM: .058, a1: 1.0, a2: 1.0 / 2.1356, i1: 5.1 * G.D2R, n1: .6, i2: 4 * G.D2R, n2: 2.3 };
function inclined(c, rel, i, node) {   // gira rel em torno do eixo dos nodos (no plano xz) pelo ângulo i
  const k = [Math.cos(node), 0, Math.sin(node)], ci = Math.cos(i), si = Math.sin(i), kv = G.cross(k, rel), kd = k[0] * rel[0] + k[2] * rel[2];
  return [c[0] + rel[0] * ci + kv[0] * si + k[0] * kd * (1 - ci), c[1] + rel[1] * ci + kv[1] * si, c[2] + rel[2] * ci + kv[2] * si + k[2] * kd * (1 - ci)];
}
function sysState(t, o = {}) {
  const c = o.c || SYS.c, P2 = o.P2 ?? 14, P1 = P2 * 3.1208, a2 = o.a2 ?? SYS.a2, a1 = o.a1 ?? SYS.a1, e2 = o.e2 || 0, e1 = o.e1 || 0, w2 = o.w2 ?? 0, w1 = o.w1 ?? Math.PI;
  const f2 = (o.f2 ?? 0) + TAU * t / P2, f1 = (o.f1 ?? 0) + TAU * t / P1;
  const rel = (a, e, w, f) => { const r = a * (1 - e * e) / (1 + e * Math.cos(f)); return [r * Math.cos(f + w), 0, r * Math.sin(f + w)]; };
  return { c, a1, a2, e1, e2, w1, w2, f1, f2, m2: inclined(c, rel(a2, e2, w2, f2), SYS.i2, SYS.n2), m1: inclined(c, rel(a1, e1, w1, f1), SYS.i1, SYS.n1), rel };
}
function sysModel(st, o = {}) {
  const c = st.c, rot = o.rot ?? .52;
  const grid = G.piece('earth-grid', { hot: !!o.hotCore }), cst = G.piece('earth-coast');
  G.sphere(grid, c, SYS.rE, { lat: 7, lon: 12, seg: 40, rot }); G.coast(cst, c, SYS.rE, COAST, rot);
  const earth = { id: 'earth', anchor: c, pieces: [grid, cst] };
  if (o.bulge != null) {   // oceano: elipsoide ao longo do eixo Terra → Lua II, aberto em duas calotas (explode ao longo do próprio eixo)
    const d = G.norm([st.m2[0] - c[0], 0, st.m2[2] - c[2]]), u = [-d[2], 0, d[0]], w = [0, 1, 0];
    for (const [id, sg] of [['bulge-a', 1], ['bulge-b', -1]]) {
      const p = G.piece(id, { explode: G.mul(d, sg * .16) });
      for (let k = 0; k <= 5; k++) {
        const s = k / 5, x = sg * s * SYS.rE * 1.42, rr = Math.sqrt(Math.max(0, 1 - s * s)) * SYS.rE * 1.06;
        G.circ(p, G.add(c, G.mul(d, x)), rr, 32, u, w);
      }
      for (let j = 0; j < 12; j++) { const a = TAU * j / 12, pts = []; for (let k = 0; k <= 10; k++) { const s = k / 10, x = sg * s * SYS.rE * 1.42, rr = Math.sqrt(Math.max(0, 1 - s * s)) * SYS.rE * 1.06; pts.push(G.add(G.add(c, G.mul(d, x)), G.add(G.mul(u, Math.cos(a) * rr), G.mul(w, Math.sin(a) * rr)))); } G.poly(p, pts); }
      earth.pieces.push(p);
    }
  }
  const m2 = G.piece('m2b'), m1 = G.piece('m1b');
  G.moonBody(m2, st.m2, o.r2 ?? SYS.rM, .4); G.moonBody(m1, st.m1, SYS.rM, 1.7);
  const parts = [earth, { id: 'm2', anchor: st.m2, pieces: [m2] }, { id: 'm1', anchor: st.m1, pieces: [m1] }];
  if (o.orbits !== false) {
    const o1 = G.piece('orb1', { box: false }), o2 = G.piece('orb2', { box: false });
    const ring = (p, a, e, w, i, n, ticks) => { const pts = []; for (let k = 0; k < 160; k++) { const f = TAU * k / 160; pts.push(inclined(c, st.rel(a, e, w, f), i, n)); } G.poly(p, pts, true); for (let k = 0; k < ticks; k++) { const f = TAU * k / ticks, q = st.rel(a, e, w, f); G.poly(p, [inclined(c, G.mul(q, .97), i, n), inclined(c, G.mul(q, 1.03), i, n)]); } };
    ring(o1, st.a1, st.e1, st.w1, SYS.i1, SYS.n1, 36); ring(o2, st.a2, st.e2, st.w2, SYS.i2, SYS.n2, 24);
    parts.push({ id: 'orb', anchor: c, pieces: [o1, o2] });
  }
  return G.model(parts);
}

// ——— Cartões, chips e eventos travados (valores = único uso do acento) ————————
const CARDS = [];
function cards() {
  if (CARDS.length) return CARDS;
  const L = (t, label, value, unit, detail) => CARDS.push({ n: CARDS.length + 1, t, label, value, unit, detail });
  L(6.0, 'LUA II · DISTÂNCIA', '180 000', 'KM', 'MESMA MASSA DA LUA');
  L(15.5, 'FORÇA DE MARÉ · LUA II', '9,7', '× LUA', 'CRESCE COM 1 / DISTÂNCIA³');
  L(22.0, 'CICLO DE MARÉ · LUA II', '13,5', 'H', 'DUAS MARÉS ALTAS POR 27 H');
  L(28.0, 'DIÂMETRO NO CÉU · LUA II', '1,1', '°', 'LUA HOJE: 0,5°');
  L(40.0, 'LUZ DA LUA II CHEIA', '4,6', '× LUA', 'ÁREA APARENTE 4,6 VEZES MAIOR');
  L(55.0, 'VOLTAS DA LUA II POR VOLTA DA LUA', '3,12', ': 1', 'PERTO DE UMA RESSONÂNCIA');
  L(62.5, 'TORQUE DE MARÉ · LUA II', '~95', '×', 'ESTIMATIVA · MESMA DISSIPAÇÃO');
  L(71.5, 'RESSONÂNCIA ORBITAL', '3:1', '', 'PUXÕES REPETIDOS NO MESMO PONTO');
  return CARDS;
}
const CHIP_X = 76, CHIP_W = 318, CHIP_Y0 = 470, CHIP_STEP = 54;
const CHIP_LAB = ['DISTÂNCIA', 'FORÇA DE MARÉ', 'CICLO DE MARÉ', 'DIÂMETRO', 'LUZ CHEIA', 'VOLTAS', 'TORQUE', 'RESSONÂNCIA'];
function chip(g, x, y, C, a) {
  U.plate(g, TH, x, y, CHIP_W, 42, a, { op: .8 });
  g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'alphabetic';
  g.font = '16px ' + MONO; g.fillStyle = TH.dim(.9 * a); g.fillText(String(C.n).padStart(2, '0'), x + 10, y + 28);
  g.font = '600 18px ' + FONT_UI; g.letterSpacing = '2px'; g.fillStyle = TH.line(.95 * a); g.fillText(CHIP_LAB[C.n - 1], x + 40, y + 28); g.letterSpacing = '0px';
  g.textAlign = 'right'; g.font = '600 16px ' + FONT_UI; g.fillStyle = TH.acc(.95 * a); const uw = g.measureText(C.unit).width; g.fillText(C.unit, x + CHIP_W - 10, y + 29);
  g.font = '400 30px ' + FONT_UI; g.fillText(C.value, x + CHIP_W - 16 - uw, y + 31); g.restore();
}
function drawCards(g, t, off) {
  const frame = Math.floor(t * FPS);
  for (const C of cards()) {
    const t0 = C.t - 1.25, tDock = C.t + 3.7;
    if (t >= t0 && t < tDock + .35) {
      const reveal = seg(t, t0, t0 + .35), roll = seg(t, C.t - 1.0, C.t), fade = 1 - seg(t, tDock, tDock + .35);
      const flash = t >= C.t && t < C.t + 3 / FPS;
      U.specCard(g, TH, 404, 1066, { label: C.label, value: C.value, unit: C.unit, detail: C.detail }, { reveal, roll, detail: seg(t, C.t - .4, C.t + .3), frame, flash }, { w: 516, big: 92, alpha: fade, index: String(C.n).padStart(2, '0') });
      if (fade > .5) {
        rec('card-lab-' + C.n, C.label, 456, 1076, 920, 1106);
        if (roll >= 1) rec('card-val-' + C.n, `${C.value} ${C.unit}`, 400, 1120, 860, 1200);
        if (C.detail && t > C.t + .3) rec('card-det-' + C.n, C.detail, 404, 1215, 920, 1245);
      }
    }
    if (t >= tDock && !(off && off(C.n) <= 0)) {
      const k = eo(seg(t, tDock, tDock + .4)), a = k * (off ? off(C.n) : 1);
      const y = CHIP_Y0 + (C.n - 1) * CHIP_STEP, x = lerp(CHIP_X + 30, CHIP_X, k);
      chip(g, x, y, C, a);
      if (a > .5) rec('chip-' + C.n, `${CHIP_LAB[C.n - 1]} ${C.value} ${C.unit}`, x, y, x + CHIP_W, y + 42);
    }
  }
}
const chipsOn = t => cards().filter(C => t >= C.t + 3.7).length;

// ——— Legendas HUD (placa, colchetes, barras de voz) ————————————————
function subtitle(g, t) {
  const c = T.cues.find(c => c.display === 'subtitle' && t >= c.t0 && t < c.t1);
  if (!c) return;
  const a = clamp((t - c.t0) / .1) * clamp((c.t1 - t) / .12);
  g.save(); g.font = `600 46px ${FONT_UI}`; g.letterSpacing = '0.5px';
  const lines = U.wrap(g, c.text, 820), lh = 56, tw = Math.max(...lines.map(l => g.measureText(l).width));
  const yb = 1420, h = lines.length * lh, x = 540 - tw / 2 + 18;
  g.fillStyle = `rgba(2,1,10,${.74 * a})`; g.fillRect(x - 66, yb - h - 22, tw + 96, h + 34);
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = TH.line(.6 * a); g.lineWidth = 1.3;
  U.corners(g, x - 66, yb - h - 22, x + tw + 30, yb + 12, 14);
  const speaking = t >= c.speech_start && t <= c.speech_end;
  g.fillStyle = TH.line(.9 * a);
  for (let i = 0; i < 4; i++) { const hh = speaking ? 6 + 18 * Math.abs(Math.sin(t * 9 + i * 1.7)) : 4; g.fillRect(x - 48 + i * 7, yb - h / 2 - 5 - hh / 2, 3, hh); }
  g.fillStyle = TH.hi(.97 * a); g.textBaseline = 'alphabetic';
  lines.forEach((l, i) => g.fillText(l, x, yb - h + (i + 1) * lh - 12));
  g.restore();
}

// ——— Moldura HUD ————————————————————————————————————————
const STATUS = ['VARREDURA · SISTEMA TERRA', 'FORÇAS · EIXO TERRA–LUA II', 'MARÉS · PERFIL DE COSTA', 'CÉU · VISTO DO CHÃO', 'NOITE · LUAR',
  'ÓRBITAS · CONJUNÇÕES', 'COSTAS · ROTAÇÃO', 'ESTABILIDADE · ALERTA', 'DESTINOS · 3 CENÁRIOS', 'SISTEMA · VISTA EXTERNA'];
function frameHud(g, t, n, a = 1) {
  U.chrome(g, W, H, TH, { alpha: .9 * a, px: t * 14 });
  lab(g, 'hud-tl', 'TERRA // LUA + LUA II', 76, 292, { mono: true, size: 22, a: a * clamp(t / .4), col: TH.line });
  lab(g, 'hud-tr-' + n, STATUS[n - 1], 1004, 292, { mono: true, size: 22, align: 'right', a: a * clamp((t - S(n).t0) / .3 + (n > 1 ? 1 : 0)), col: TH.line });
  lab(g, 'hud-hip', 'CENÁRIO HIPOTÉTICO', 76, 348, { size: 24, a: a * clamp((t - .6) / .3) });
}

// ——— Fundo comum —————————————————————————————————————————
function stage(g, t, o = {}) {
  U.background(g, W, H, TH, { px: (o.px ?? 0) + t * -6, py: (o.py ?? 0) + t * 3, cx: o.cx ?? 540, cy: o.cy ?? 800, alpha: o.grid ?? 1 });
}

// ================================ CENAS ================================
// S1 — Uma parte primeiro: a LUA II já travada em close; o scan sai dela e revela a Terra e a Lua num pull-back.
function s1(g, t) {
  const st = sysState(t, { P2: 30, f2: -.55, f1: 2.3 });
  const u = eio(seg(t, 1.0, 6.6)), sysC = SYS.c;
  const C = cam({ target: lerpA(st.m2, sysC, eio(seg(t, 1.6, 6.6))), dist: logLerp(.62, 6.4, u), yaw: lerp(1.25, .62, u), pitch: lerp(.18, .5, u), roll: lerp(.12, 0, u), cx: lerp(540, 610, eio(seg(t, 5.6, 8))), cy: lerp(780, 770, u), fov: .7 });
  stage(g, t, { cx: C.cx, cy: C.cy });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12, alpha: clamp((t - 1.2) / 1.5), y: 0 });
  const m = sysModel(st);
  const sy = lerp(.55, 1.05, eio(seg(t, 1.2, 4.2)));
  const others = HOLO.draw(g, m, C, { hue: TH.hue, only: ['earth', 'm1', 'orb'], scan: t < 4.2 ? { y: sy, band: .05 } : null, gain: clamp((t - 1.0) / .3) });
  if (t > 1.0 && t < 4.4) drawScanPlane(g, C, W, H, sy, { hue: TH.hue, r: 1.25, alpha: clamp((4.4 - t) / .4) * clamp((t - 1) / .3), rot: t * .4 });
  const info = HOLO.draw(g, m, C, { hue: TH.hue, only: ['m2'], flash: { m2: t > .5 && t < .6 ? 1 : 0 } });
  U.vignette(g, W, H, .5);
  // trava na Lua II desde o primeiro quadro (lock no tempo forte de 0,5 s)
  const lk = seg(t, 0, .5);
  U.targetBox(g, TH, info.bbox.m2, Math.max(.02, lk), { flash: t > .5 && t < .6, tag: 'TGT 01 · LUA II', lockK: eo(lk) });
  if (lk >= 1 && t < 7.8) { const b = info.bbox.m2; if (b) rec('tgt1', 'TGT 01 · LUA II', b[0] - 26, b[1] - 60, b[0] + 160, b[1] - 34); }
  if (t > 3.2) { const a = others.anchor; lab(g, 'tag-terra', 'TERRA', a.earth[0] + 96, a.earth[1] - 84, { size: 24, a: clamp((t - 3.4) / .3) * clamp((7.9 - t) / .3) }); lab(g, 'tag-lua', 'LUA', a.m1[0] + 30, a.m1[1] - 26, { size: 24, a: clamp((t - 3.8) / .3) * clamp((7.9 - t) / .3) }); }
  // título rola como um valor
  const tk = seg(t, .3, 1.7), title = 'E SE A TERRA TIVESSE 2 LUAS?', ta = clamp((t - .25) / .2) * clamp((7.7 - t) / .3);
  if (ta > 0) {
    g.save(); g.font = `400 58px ${FONT_UI}`; g.letterSpacing = '5px'; const w = g.measureText(title).width; g.restore();
    U.plate(g, TH, 540 - w / 2 - 26, 384, w + 52, 84, ta);
    g.save(); g.font = `400 58px ${FONT_UI}`; g.letterSpacing = '5px'; g.globalCompositeOperation = 'lighter'; g.fillStyle = TH.hi(ta); g.fillText(U.rollText(title, tk, Math.floor(t * FPS), 5), 540 - w / 2, 446); g.restore();
    if (tk >= 1 && ta > .5) rec('title', title, 540 - w / 2, 396, 540 + w / 2, 456);
  }
}

// S2 — Forças: plano superior, setas de atração; explode do oceano ao longo do eixo Terra–Lua II.
function s2(g, t) {
  const lt = t - S(2).t0, st = sysState(t, { P2: 30, f2: -.55, f1: 2.3 });
  const u = eio(seg(lt, 0, 2.6)), pu = eio(seg(lt, 4.6, 6.4));
  const mid = lerpA(st.c, G.add(st.c, G.mul(sub3(st.m2, st.c), .35)), pu);
  const C = cam({ target: mid, dist: lerp(6.4, 3.3, pu), yaw: lerp(.62, .9, u) + lt * .01, pitch: lerp(.5, 1.32, u), cx: 650, cy: lerp(770, 780, u), fov: .7 });
  stage(g, t, { cx: C.cx, cy: C.cy });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12 });
  const ex = eio(seg(lt, 5.0, 6.0)) * (1 - seg(lt, 8.2, 8.6));
  const erase = lt > 8.4 ? { y: lerp(1.2, .64, eio(seg(lt, 8.4, 9))) } : null;
  const m = sysModel(st, { bulge: 1, hotCore: ex > .02 });
  const info = HOLO.draw(g, m, C, { hue: TH.hue, explode: { earth: ex }, scanDown: erase });
  if (erase) drawScanPlane(g, C, W, H, erase.y, { hue: TH.hue, r: 1.25, alpha: .8 });
  U.vignette(g, W, H, .5);
  // setas de força (esquema): espessura ∝ força gravitacional (1/d²): Lua II 4,6× a Lua
  const fa = clamp((lt - 1.2) / .6) * (1 - seg(lt, 8.2, 8.5));
  if (fa > 0) {
    for (const [key, k, lbl] of [['m2', 1, 'LUA II'], ['m1', .22, 'LUA']]) {
      const a = proj(C, st.c), b = proj(C, st[key]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const r0 = 70, r1 = L - 44, grow = eo(seg(lt, key === 'm2' ? 1.2 : 2.0, (key === 'm2' ? 1.2 : 2.0) + .6));
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = TH.hi(.8 * fa); g.lineWidth = 2 + 6 * k; g.setLineDash([14, 10]); g.lineDashOffset = -t * 40;
      g.beginPath(); g.moveTo(a[0] + ux * r0, a[1] + uy * r0); g.lineTo(a[0] + ux * lerp(r0, r1, grow), a[1] + uy * lerp(r0, r1, grow)); g.stroke(); g.setLineDash([]);
      const hx = a[0] + ux * lerp(r0, r1, grow), hy = a[1] + uy * lerp(r0, r1, grow), s = 12 + 10 * k;
      g.fillStyle = TH.hi(.9 * fa); g.beginPath(); g.moveTo(hx + ux * s, hy + uy * s); g.lineTo(hx - uy * s * .6, hy + ux * s * .6); g.lineTo(hx + uy * s * .6, hy - ux * s * .6); g.fill(); g.restore();
      if (lt < 4.6) lab(g, 'f-' + key, lbl, b[0] + 30, b[1] - 24, { size: 24, a: fa * clamp((lt - 1.6) / .3) * clamp((4.6 - lt) / .3) });
    }
  }
  lab(g, 'formula', 'MARÉ ∝ MASSA ÷ DISTÂNCIA³', 1000, 470, { size: 26, align: 'right', a: clamp((lt - 2.8) / .3) * clamp((8.4 - lt) / .3) });
  lab(g, 'esq-escala', 'ESQUEMA · TAMANHOS FORA DE ESCALA', 1000, 410, { mono: true, size: 20, align: 'right', a: clamp((lt - .2) / .3) * clamp((8.5 - lt) / .3), col: TH.line });
  if (ex > .3) lab(g, 'bojos', 'BOJOS EXAGERADOS', 1000, 530, { size: 22, align: 'right', a: clamp((ex - .3) / .3) * clamp((8.3 - lt) / .3) });
}
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// S3 — Marés: perfil de costa ao nível do olho, linha d'água = soma das três marés; gráfico e loupe do alinhamento.
const TIDE = { A2: 9.74, A1: 1, AS: .46, P2: 3.0, P1: 3.0 * 12.42 / 13.506, PS: 3.0 * 12.0 / 13.506, tA: 24.0 };
const tideParts = t => { const d = t - TIDE.tA; return [TIDE.A2 * Math.cos(TAU * d / TIDE.P2), TIDE.A1 * Math.cos(TAU * d / TIDE.P1), TIDE.AS * Math.cos(TAU * d / TIDE.PS)]; };
const tideH = t => { const p = tideParts(t); return (p[0] + p[1] + p[2]) / (TIDE.A2 + TIDE.A1 + TIDE.AS); };
const COAST_PROF = (() => { const pts = []; for (let i = 0; i <= 40; i++) { const x = -1.1 + 2.2 * i / 40, y = x < -.25 ? .16 + .03 * Math.sin(x * 7) : x < .55 ? lerp(.16, .5, ((x + .25) / .8) ** 1.3) : .5 + .1 * Math.sin((x - .55) * 4); pts.push([x, y]); } return pts; })();
const terrainY = x => { const P = COAST_PROF; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
function s3(g, t) {
  const lt = t - S(3).t0;
  const C = cam({ target: [lerp(-.1, .1, eio(seg(lt, 0, 9))), .3, 0], dist: 5.4, yaw: lerp(.5, .36, eio(seg(lt, 0, 9))), pitch: .3, cx: 600, cy: 940, fov: .7 });
  stage(g, t, { cx: 540, cy: 860 });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12 });
  const land = G.piece('land'), sea = G.piece('sea'), marks = G.piece('marks', { box: false }), shore = G.piece('shore', { hot: true });
  G.profileSlab(land, COAST_PROF, -.32, .32, 5);
  const h = .36 + .15 * tideH(t), xs = (() => { let x = -1.1; while (x < 1.1 && terrainY(x) < h) x += .01; return x; })();
  G.waterSheet(sea, -1.1, xs, h, -.32, .32, 22, 7, .006, t * 3); G.poly(shore, [[xs, h + .004, -.32], [xs, h + .004, .32]]); G.poly(shore, [[-1.1, h, .32], [xs, h, .32]]);
  for (const hh of [.36 + .15, .36 - .15]) G.poly(marks, [[-1.1, hh, .33], [1.1, hh, .33]]);
  const m = G.model([{ id: 'land', anchor: [.3, .45, 0], pieces: [land] }, { id: 'sea', anchor: [xs, h, .32], pieces: [sea, shore] }, { id: 'marks', anchor: [0, .4, 0], pieces: [marks] }]);
  const sc = lt < .9 ? { y: lerp(.22, .75, eio(seg(lt, 0, .9))) } : null, er = lt > 8.4 ? { y: lerp(.8, .2, eio(seg(lt, 8.4, 9))) } : null;
  const info = HOLO.draw(g, m, C, { hue: TH.hue, scan: sc, scanDown: er, explode: { shore: 1 } });
  if (sc) drawScanPlane(g, C, W, H, sc.y, { hue: TH.hue, r: 1.3, alpha: .8 });
  if (er) drawScanPlane(g, C, W, H, er.y, { hue: TH.hue, r: 1.3, alpha: .8 });
  U.vignette(g, W, H, .5);
  const ga = clamp((lt - .6) / .4) * clamp((8.6 - lt) / .3);
  // marcador da linha d'água
  const wp = info.anchor.sea; if (wp && ga > 0) { lab(g, 'nivel', 'NÍVEL DO MAR', clamp(wp[0] - 60, 430, 450), wp[1] + 70, { size: 22, a: ga }); }
  // gráfico de maré (rolando no tempo); playhead no centro
  if (ga > 0) {
    const gx = 430, gy = 478, gw = 570, gh = 190;
    U.plate(g, TH, gx - 16, gy - 16, gw + 32, gh + 32, ga);
    g.save(); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.rect(gx, gy, gw, gh); g.clip();
    const yOf = (v, amp) => gy + gh * .55 - v * amp, span = 6;
    const curve = (fn, col, lw, dash) => { g.strokeStyle = col; g.lineWidth = lw; g.setLineDash(dash || []); g.beginPath(); for (let i = 0; i <= 200; i++) { const tt = t - span / 2 + span * i / 200, x = gx + gw * i / 200, y = fn(tt); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]); };
    const norm = TIDE.A2 + TIDE.A1 + TIDE.AS;
    curve(tt => yOf(tideParts(tt)[2] / norm, 80), TH.dim(.7 * ga), 1.4, [6, 6]);
    curve(tt => yOf(tideParts(tt)[1] / norm, 80), TH.dim(.9 * ga), 1.6);
    curve(tt => yOf(tideParts(tt)[0] / norm, 80), TH.line(.75 * ga), 2);
    curve(tt => yOf(tideH(tt), 80), TH.hi(.95 * ga), 3.2);
    g.strokeStyle = TH.hi(.5 * ga); g.lineWidth = 1; g.beginPath(); g.moveTo(gx + gw / 2, gy); g.lineTo(gx + gw / 2, gy + gh); g.stroke();
    g.restore();
    lab(g, 'g-soma', 'SOMA', gx + 10, gy + 30, { size: 20, noplate: true, a: ga });
    lab(g, 'g-lua2', 'LUA II', gx + 100, gy + 30, { size: 20, noplate: true, a: ga, col: TH.line });
    lab(g, 'g-lua', 'LUA', gx + 200, gy + 30, { size: 20, noplate: true, a: ga, col: TH.dim });
    lab(g, 'g-sol', 'SOL', gx + 262, gy + 30, { size: 20, noplate: true, a: ga, col: TH.dim });
    lab(g, 'g-esq', 'TEMPO ACELERADO', gx + gw - 6, gy + gh - 10, { mono: true, size: 20, noplate: true, align: 'right', a: ga, col: TH.dim });
  }
  // loupe do alinhamento (S03B): Sol, Terra e luas vistos de cima
  const la = clamp((t - (cue('S03B').speech_start - .5)) / .3) * clamp((S(3).t1 - .4 - t) / .3);
  if (la > 0) {
    const al = eio(seg(t, cue('S03B').speech_start, wordT('S03B', 4) + .3));
    loupe(g, 640, 712, 360, 300, la, lg => {
      const cx = 190, cy = 150; lg.save(); lg.globalCompositeOperation = 'lighter';
      const sun = [cx - 150, cy], ang2 = lerp(.9, 0, al), ang1 = lerp(-1.4, 0, al);
      lg.strokeStyle = TH.hi(.9); lg.lineWidth = 2; lg.beginPath(); lg.arc(sun[0], sun[1], 16, 0, TAU); lg.stroke();
      for (let i = 0; i < 12; i++) { const a = TAU * i / 12; lg.beginPath(); lg.moveTo(sun[0] + Math.cos(a) * 20, sun[1] + Math.sin(a) * 20); lg.lineTo(sun[0] + Math.cos(a) * 28, sun[1] + Math.sin(a) * 28); lg.stroke(); }
      lg.strokeStyle = TH.line(.9); lg.beginPath(); lg.arc(cx, cy, 14, 0, TAU); lg.stroke();
      lg.strokeStyle = TH.dim(.6); lg.beginPath(); lg.arc(cx, cy, 52, 0, TAU); lg.stroke(); lg.beginPath(); lg.arc(cx, cy, 110, 0, TAU); lg.stroke();
      for (const [r, a, s] of [[52, ang2, 9], [110, ang1, 9]]) { lg.strokeStyle = TH.hi(.95); lg.beginPath(); lg.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s, 0, TAU); lg.stroke(); }
      if (al > .95) { lg.strokeStyle = TH.hi(.7); lg.setLineDash([8, 6]); lg.beginPath(); lg.moveTo(sun[0] + 30, cy); lg.lineTo(cx + 130, cy); lg.stroke(); lg.setLineDash([]); }
      lg.restore();
    });
    lab(g, 'alinh', 'ALINHAMENTO · MARÉS SE SOMAM', 820, 1050, { size: 22, align: 'center', a: la });
  }
}
function loupe(g, x, y, w, h, a, draw) {
  const iris = eo(clamp(a * 1.4));
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.clearRect(0, 0, 380, 380);
  LG.fillStyle = TH.bg0; LG.fillRect(0, 0, 380, 380);
  draw(LG);
  g.save(); g.globalAlpha = a; U.plate(g, TH, x, y, w, h, 1, { op: .9 });
  g.beginPath(); g.rect(x + w / 2 - w / 2 * iris, y + h / 2 - h / 2 * iris, w * iris, h * iris); g.clip();
  g.globalCompositeOperation = 'lighter'; g.drawImage(LOUPE, 0, 0, w, h, x, y, w, h); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = TH.line(.8 * a); g.lineWidth = 1.5; U.corners(g, x - 6, y - 6, x + w + 6, y + h + 6, 22); g.restore();
}

// S4 — Céu visto do chão (contra-plongée sob a cúpula) → eclipse total → íris para o cone de sombra (plano-assinatura).
const SKY_X = 16;   // tamanhos angulares ×8 (esquema)
function skyDisc(p, dir, angR, phase, lit) {   // disco no plano tangente da cúpula, com hachura da parte iluminada
  const n = G.norm(dir), ref = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], u = G.norm(G.cross(n, ref)), w = G.cross(n, u), c = G.mul(n, .97), r = angR;
  G.circ(p, c, r, 36, u, w);
  if (lit > 0) for (let i = -6; i <= 6; i++) { const x = i / 7; if (x < phase) continue; const hw = Math.sqrt(1 - x * x); G.poly(p, [G.add(c, G.add(G.mul(u, x * r), G.mul(w, -hw * r))), G.add(c, G.add(G.mul(u, x * r), G.mul(w, hw * r)))]); }
}
const azalt = (az, alt) => [Math.cos(alt) * Math.sin(az), Math.sin(alt) + .02, Math.cos(alt) * Math.cos(az)];
function s4(g, t) {
  const lt = t - S(4).t0, tIris = 34.5;
  if (t >= 34.0) lab(g, 'eclipse', 'ECLIPSE TOTAL', 1000, 590, { size: 28, align: 'right', a: clamp((t - 34.0) / .08) * clamp((36.6 - t) / .2) });
  if (t < tIris + .7) s4sky(g, t, lt);
  if (t >= tIris) {
    const k = eo(seg(t, tIris, tIris + .7));
    if (k < 1) { g.save(); g.beginPath(); const cx = 700, cy = 600; g.arc(cx, cy, 40 + 1500 * k, 0, TAU); g.clip(); s4cone(g, t); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = TH.hi(.8 * (1 - k)); g.lineWidth = 3; g.beginPath(); g.arc(700, 600, 40 + 1500 * k, 0, TAU); g.stroke(); g.restore(); }
    else s4cone(g, t);
  }
}
function s4sky(g, t, lt) {
  const C = cam({ target: [0, .55, 0], dist: 2.2, yaw: .12 + lt * .02, pitch: -.06, cx: 620, cy: 900, fov: .95 });
  stage(g, t, { cx: 560, cy: 820 });
  const dome = G.piece('dome', { box: false }), ground = G.piece('ground', { box: false }), person = G.piece('person');
  for (let i = 1; i <= 5; i++) { const al = i / 6 * Math.PI / 2; G.circ(dome, [0, .05 + Math.sin(al), 0], Math.cos(al), 64); }
  for (let j = 0; j < 16; j++) { const az = TAU * j / 16, pts = []; for (let i = 0; i <= 16; i++) { const al = i / 16 * Math.PI / 2; pts.push([Math.cos(al) * Math.sin(az), .05 + Math.sin(al), Math.cos(al) * Math.cos(az)]); } G.poly(dome, pts); }
  for (const r of [.3, .6, 1]) G.circ(ground, [0, .05, 0], r, 64);
  G.extrude(person, G.PERSON, [0, .05, 0], .2, .03);
  // objetos no céu (direções em azimute/altura); diâmetros ×8
  const PI = Math.PI, sun = azalt(PI + .12, .62), m1 = azalt(PI - .62, .42);
  const tS = 34.0, pre = cue('S04B').speech_start - .4;
  const az2 = lt < 5.2 ? lerp(-.2, .35, seg(t, S(4).t0, pre)) : 0;
  const m2dir = t < pre ? azalt(PI + lerp(.95, .6, seg(t, S(4).t0, pre)), lerp(.3, .55, seg(t, S(4).t0, pre))) : G.norm(lerpA(azalt(PI + .6, .55), sun, eio(seg(t, pre, tS))));
  const r2 = 1.106 * G.D2R / 2 * SKY_X, r1 = .518 * G.D2R / 2 * SKY_X, rs = .533 * G.D2R / 2 * SKY_X;
  const ph2 = Math.cos(TAU * seg(t, S(4).t0 + .4, S(4).t0 + 4.6)), sk = G.piece('sky', { box: false, hot: true }), m2p = G.piece('m2sky', { hot: true }), sunp = G.piece('sun', { hot: true });
  skyDisc(m2p, m2dir, r2, t < pre ? ph2 : 2, t < pre ? 1 : 0);
  skyDisc(sk, m1, r1, -.3, 1);
  const tot = t >= tS;
  G.circ(sunp, G.mul(G.norm(sun), .975), rs, 36, ...(() => { const n = G.norm(sun), u = G.norm(G.cross(n, [0, 1, 0])); return [u, G.cross(n, u)]; })());
  if (tot) { const n = G.norm(sun), u = G.norm(G.cross(n, [0, 1, 0])), w = G.cross(n, u), c = G.mul(n, .975); for (let i = 0; i < 24; i++) { const a = TAU * i / 24, L = rs * (1.25 + .5 * hash(i)); G.poly(sunp, [G.add(c, G.add(G.mul(u, Math.cos(a) * rs * 1.1), G.mul(w, Math.sin(a) * rs * 1.1))), G.add(c, G.add(G.mul(u, Math.cos(a) * L), G.mul(w, Math.sin(a) * L)))]); } }
  const m = G.model([{ id: 'dome', anchor: [0, 1, 0], pieces: [dome, ground] }, { id: 'person', anchor: [0, .25, 0], pieces: [person] }, { id: 'm2', anchor: G.mul(m2dir, .97), pieces: [m2p] }, { id: 'm1', anchor: G.mul(m1, .97), pieces: [sk] }, { id: 'sun', anchor: G.mul(sun, .97), pieces: [sunp] }]);
  const sc = lt < .9 ? { y: lerp(.32, 1.1, eio(seg(lt, 0, .9))) } : null;
  const info = HOLO.draw(g, m, C, { hue: TH.hue, scan: sc, focus: tot ? 'sun' : null, dim: .55, explode: { m2sky: 1, sky: 1, sun: 1 }, flash: { sun: tot && t < tS + 3 / FPS ? 1 : 0, m2: t > 27.9 && t < 28.0 ? 1 : 0 } });
  if (sc) drawScanPlane(g, C, W, H, sc.y, { hue: TH.hue, r: 1.15, alpha: .8 });
  U.vignette(g, W, H, .45);
  const A = info.anchor, la = clamp((lt - 1) / .3) * clamp((tS - .1 - t) / .3);
  lab(g, 'sky-lua2', 'LUA II', A.m2[0] + 46, A.m2[1] - 30, { size: 24, a: la });
  lab(g, 'sky-lua', 'LUA', A.m1[0] - 30, A.m1[1] - 30, { size: 24, align: 'right', a: la });
  lab(g, 'sky-sol', 'SOL', A.sun[0] + 30, A.sun[1] - 28, { size: 24, a: clamp((t - pre) / .3) * clamp((tS - .1 - t) / .3) });
  lab(g, 'sky-esq', 'DIÂMETROS NO CÉU ×16 · ESQUEMA', 1000, 410, { mono: true, size: 20, align: 'right', a: clamp((lt - .5) / .3) * clamp((34.4 - t) / .3), col: TH.line });
  
  // fases da Lua II: tira de 8 ícones
  const fa = clamp((t - (S(4).t0 + .8)) / .3) * clamp((pre - .1 - t) / .3);
  if (fa > 0) {
    U.plate(g, TH, 360, 470, 640, 92, fa);
    const k = Math.floor(seg(t, S(4).t0 + 1.0, pre - .4) * 8.99);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) { const x = 400 + i * 52, y = 516, on = i <= k; g.strokeStyle = TH.line((on ? .95 : .35) * fa); g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 15, 0, TAU); g.stroke(); if (on) { g.fillStyle = TH.hi(.85 * fa); g.beginPath(); const p = i / 8; g.ellipse(x, y, 15 * Math.abs(Math.cos(p * Math.PI)), 15, 0, 0, TAU); g.fill(); } }
    g.restore();
    lab(g, 'fases', 'FASES · 9 DIAS', 980, 532, { size: 24, align: 'right', noplate: true, a: fa });
  }
}
function s4cone(g, t) {
  const lt = t - 34.5;
  const xs = [-.75, .85], y = .8, r = .085, dist = xs[1] - xs[0], L = dist * 374375 / 204400;
  const C = cam({ target: [lerp(-.45, .8, eio(seg(lt, 0, 3.3))), y, 0], dist: lerp(2.3, 2.0, eio(seg(lt, 0, 3.4))), yaw: lerp(.3, .12, eio(seg(lt, 0, 3.4))), pitch: .12, cx: 640, cy: 960, fov: .7 });
  stage(g, t, { cx: 560, cy: 820, px: -lt * 60 });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12 });
  const a2 = G.piece('m2c'), a1 = G.piece('m1c'), cone = G.piece('cone', { box: false }), pen = G.piece('pen', { box: false }), spot = G.piece('spot', { hot: true }), rays = G.piece('rays', { box: false });
  G.moonBody(a2, [xs[0], y, 0], r, .3); G.moonBody(a1, [xs[1], y, 0], r, 1.2);
  const apex = [xs[0] + L, y, 0];
  for (let j = 0; j < 12; j++) { const a = TAU * j / 12, p0 = [xs[0], y + Math.cos(a) * r, Math.sin(a) * r]; G.poly(cone, [p0, apex]); }
  for (let k = 1; k <= 6; k++) { const x = xs[0] + L * k / 7, rr = r * (1 - k / 7); G.circ(cone, [x, y, 0], rr, 24, [0, 1, 0], [0, 0, 1]); }
  for (let j = 0; j < 8; j++) { const a = TAU * j / 8; G.poly(pen, [[xs[0], y + Math.cos(a) * r, Math.sin(a) * r], [xs[1] + .2, y + Math.cos(a) * r * 2.4, Math.sin(a) * r * 2.4]]); }
  const rs = r * (1 - dist / L); G.circ(spot, [xs[1] - Math.sqrt(r * r - rs * rs) - .002, y, 0], rs, 24, [0, 1, 0], [0, 0, 1]);
  for (let i = -2; i <= 2; i++) G.poly(rays, [[xs[0] - .75, y + i * .08, 0], [xs[0] - .2, y + i * .08, 0], [xs[0] - .25, y + i * .08 + .02, 0], [xs[0] - .2, y + i * .08, 0], [xs[0] - .25, y + i * .08 - .02, 0]]);
  const sh = eo(seg(t, 35.0, 35.7));
  const m = G.model([{ id: 'm2', anchor: [xs[0], y, 0], pieces: [a2] }, { id: 'm1', anchor: [xs[1], y, 0], pieces: [a1, ...(sh > .05 ? [spot] : [])] }, { id: 'cone', anchor: apex, pieces: [cone, pen, rays] }]);
  const er = t > 37.4 ? { y: lerp(1.05, .76, eio(seg(t, 37.4, 38))) } : null;
  const info = HOLO.draw(g, m, C, { hue: TH.hue, explode: { m1: sh }, scanDown: er, flash: { m1: sh > .05 && sh < .25 ? 1 : 0 } });
  if (er) drawScanPlane(g, C, W, H, er.y, { hue: TH.hue, r: 1.2, alpha: .8 });
  U.vignette(g, W, H, .45);
  const A = info.anchor, la = clamp((lt - .25) / .2) * clamp((37.95 - t) / .2);
  lab(g, 'cone-sol', 'LUZ DO SOL →', 1000, 530, { size: 24, align: 'right', a: la });
  lab(g, 'cone-umbra', 'CONE DE SOMBRA', 1000, 470, { size: 24, align: 'right', a: la });
  if (sh > .3) { const pu = seg(t, wordT('S04C', 5), wordT('S04C', 5) + .6), q = [A.m1[0] - 40, A.m1[1]]; g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = TH.hi(.9); g.lineWidth = 2; g.beginPath(); g.arc(q[0], q[1], 17, 0, TAU); g.stroke(); if (pu > 0 && pu < 1) { g.strokeStyle = TH.line(.8 * (1 - pu)); g.beginPath(); g.arc(q[0], q[1], 17 + 36 * pu, 0, TAU); g.stroke(); } g.restore(); }
  lab(g, 'cone-spot', 'SOMBRA DA LUA II', 1000, 650, { size: 24, align: 'right', a: clamp((t - 35.3) / .2) * clamp((38 - t) / .15) });
  lab(g, 'cone-esq', 'ALINHAMENTO RARO', 1000, 410, { mono: true, size: 20, align: 'right', a: la, col: TH.line });
}

// S5 — Noite: paisagem wireframe, luar cresce; coruja e roedor (silhuetas próprias); medidor de luz.
function s5(g, t) {
  const lt = t - S(5).t0, lum = eo(seg(t, S(5).t0 + .6, 40.0));
  const C = cam({ target: [0, .45, 0], dist: lerp(4.2, 3.9, eio(seg(lt, 0, 10))), yaw: lerp(.32, .22, eio(seg(lt, 0, 10))), pitch: .18, cx: 520, cy: 900, fov: .7 });
  stage(g, t, { cx: 600, cy: 880, grid: .6 + .4 * lum });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12, alpha: .6 + .4 * lum });
  const terr = G.piece('terr', { box: false }), tree = G.piece('tree'), owl = G.piece('owl'), eyes = G.piece('eyes', { hot: true }), rod = G.piece('rod'), hole = G.piece('hole', { box: false }), moon = G.piece('moonS');
  const hgt = (x, z) => .06 + .05 * Math.sin(x * 3.1 + 1) * Math.cos(z * 2.3) + .03 * Math.sin(x * 7 + z * 4);
  for (let k = 0; k <= 8; k++) { const z = -.7 + 1.4 * k / 8, pts = []; for (let i = 0; i <= 30; i++) { const x = -1.1 + 2.2 * i / 30; pts.push([x, hgt(x, z), z]); } G.poly(terr, pts); }
  for (let i = 0; i <= 14; i++) { const x = -1.1 + 2.2 * i / 14, pts = []; for (let k = 0; k <= 12; k++) { const z = -.7 + 1.4 * k / 12; pts.push([x, hgt(x, z), z]); } G.poly(terr, pts); }
  const tx = .42, tz = -.15, ty = hgt(tx, tz);
  G.poly(tree, [[tx, ty, tz], [tx + .01, ty + .5, tz], [tx - .02, ty + .78, tz]]);
  for (const [dx, dy, h] of [[.22, .5, .08], [-.18, .58, .1], [.16, .7, .06], [-.1, .72, .05]]) G.poly(tree, [[tx, ty + dy - .1, tz], [tx + dx, ty + dy + h, tz]]);
  G.poly(tree, [[tx + .01, ty + .5, tz], [tx + .3, ty + .52, tz]]);   // galho da coruja
  G.extrude(owl, G.OWL, [tx + .2, ty + .52, tz], .3, .06);
  for (const [ex, ey, er] of G.OWL_EYES) G.circ(eyes, [tx + .2 + ex * .3, ty + .52 + ey * .3, tz + .035], er * .3, 12, [1, 0, 0], [0, 1, 0]);
  const hx = -.6, hz = .15, hy = hgt(hx, hz), run = eo(seg(t, wordT('S05B', 5) - .2, wordT('S05B', 5) + 1.0)), rx = lerp(-.25, hx + .03, run), rs = lerp(.24, .02, eo(seg(run, .8, 1)));
  G.circ(hole, [hx, hy + .003, hz], .06, 20, [1, 0, 0], [0, 0, 1]);
  if (rs > .025) G.extrude(rod, G.RODENT.map(([x, y]) => [-x, y]), [rx, hgt(rx, hz) + .005, hz], rs, .04);
  G.moonBody(moon, [.9, 1.42, -.9], .11, .5);
  const lit = G.piece('moonLit', { hot: true }); for (let i = -6; i <= 6; i++) { const x = i / 7 * .11; const hw = Math.sqrt(.11 * .11 - x * x); if (i / 7 > lerp(1, -1, lum)) G.poly(lit, [[.9 + x, 1.42 - hw, -.9 + .112], [.9 + x, 1.42 + hw, -.9 + .112]]); }
  const m = G.model([{ id: 'terr', anchor: [0, .1, 0], pieces: [terr, hole] }, { id: 'tree', anchor: [tx, ty + .5, tz], pieces: [tree] }, { id: 'owl', anchor: [tx + .2, ty + .62, tz], pieces: [owl, eyes] }, { id: 'rod', anchor: [rx, hgt(rx, hz) + .03, hz], pieces: rs > .025 ? [rod] : [] }, { id: 'moon', anchor: [.9, 1.42, -.9], pieces: [moon, lit] }]);
  const sc = lt < .9 ? { y: lerp(.2, 1.6, eio(seg(lt, 0, .9))) } : null, er = lt > 9.4 ? { y: lerp(1.6, .14, eio(seg(lt, 9.4, 10))) } : null;
  const info = HOLO.draw(g, m, C, { hue: TH.hue, gain: .55 + .45 * lum, scan: sc, scanDown: er, explode: { owl: t > wordT('S05B', 2) ? 1 : 0 } });
  if (sc) drawScanPlane(g, C, W, H, sc.y, { hue: TH.hue, r: 1.3, alpha: .8 });
  if (er) drawScanPlane(g, C, W, H, er.y, { hue: TH.hue, r: 1.3, alpha: .8 });
  U.vignette(g, W, H, .55 - .15 * lum);
  const A = info.anchor, la = clamp((t - wordT('S05B', 0)) / .3) * clamp((S(5).t1 - .6 - t) / .3);
  if (info.bbox.owl) { const b = info.bbox.owl; U.targetBox(g, TH, b, seg(t, wordT('S05B', 1), wordT('S05B', 1) + .25), { flash: false, alpha: la }); lab(g, 'tag-owl', 'CAÇADOR VISUAL', b[0] - 40, (b[1] + b[3]) / 2 + 10, { size: 22, align: 'right', a: la * clamp((t - wordT('S05B', 1) - .25) / .2) }); }
  if (la > 0) lab(g, 'tag-rod', 'PRESA · RECUA COM LUAR', 90, 1066, { size: 24, a: la });
  // medidor de luz (barras); valores relativos à Lua cheia de hoje
  const ma = clamp((lt - .5) / .3) * clamp((S(5).t1 - .6 - t) / .3);
  if (ma > 0) {
    const x = 360, y = 470, w = 640; U.plate(g, TH, x, y, w, 150, ma);
    lab(g, 'm-hoje', 'LUA CHEIA HOJE', x + 20, y + 44, { size: 22, noplate: true, a: ma, col: TH.line });
    lab(g, 'm-nova', 'LUA II CHEIA', x + 20, y + 114, { size: 22, noplate: true, a: ma, col: TH.line });
    g.save(); g.globalCompositeOperation = 'lighter'; const bx = x + 250, bw = 360;
    g.fillStyle = TH.dim(.35 * ma); g.fillRect(bx, y + 28, bw, 18); g.fillRect(bx, y + 98, bw, 18);
    g.fillStyle = TH.line(.9 * ma); g.fillRect(bx, y + 28, bw / 4.6, 18);
    g.fillStyle = lum >= 1 ? TH.acc(.95 * ma) : TH.hi(.9 * ma); g.fillRect(bx, y + 98, bw * lum, 18);
    g.restore();
  }
  lab(g, 'meta', '59 ESPÉCIES: ATIVIDADE MÉDIA ↓ COM LUAR', 1000, 690, { size: 22, align: 'right', a: clamp((t - wordT('S05B', 0)) / .3) * clamp((S(5).t1 - .6 - t) / .3) });
}

// S6 — Dança orbital: vista de topo com rastros; pings nas conjunções; câmera orbita o eixo do sistema.
function s6(g, t) {
  const lt = t - S(6).t0, P2 = 2.3;
  const st = sysState(lt, { P2, f2: 0, f1: .8 });
  const C = cam({ target: SYS.c, dist: 6.2, yaw: lerp(.2, 1.1, eio(seg(lt, 0, 9))), pitch: lerp(1.3, .62, eio(seg(lt, 1.5, 8))), cx: 650, cy: 800, fov: .7 });
  stage(g, t, { cx: 650, cy: 800 });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12 });
  // conjunções: f2 - f1 = 2πk
  const rel = (st.f2 - st.f1) / TAU, kc = Math.floor(rel), tc = (k) => (k * TAU - (0 - .8)) / (TAU / P2 - TAU / (P2 * 3.1208));
  const tLast = tc(kc), since = lt - tLast;
  const pert = Math.exp(-Math.max(0, since) * 1.4) * (lt > .5 ? 1 : 0);
  const m = sysModel(st);
  const sc = lt < 1 ? { y: lerp(.64, 1.1, eio(seg(lt, 0, 1))) } : null, er = lt > 8.4 ? { y: lerp(1.1, .64, eio(seg(lt, 8.4, 9))) } : null;
  const info = HOLO.draw(g, m, C, { hue: TH.hue, scan: sc, scanDown: er, flash: { m2: since >= 0 && since < 3 / FPS ? 1 : 0, m1: since >= 0 && since < 3 / FPS ? 1 : 0 } });
  if (sc) drawScanPlane(g, C, W, H, sc.y, { hue: TH.hue, r: 1.25, alpha: .8 });
  if (er) drawScanPlane(g, C, W, H, er.y, { hue: TH.hue, r: 1.25, alpha: .8 });
  // rastros (2D): Lua II deixa traço deformado após cada conjunção (desvio exagerado)
  const ta = clamp((lt - 1) / .4) * clamp((8.5 - lt) / .3);
  if (ta > 0) {
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineWidth = 2.4;
    for (const [key, a, P, f0] of [['m2', st.a2, P2, 0], ['m1', st.a1, P2 * 3.1208, .8]]) {
      const N = 60;
      for (let i = 0; i < N; i++) {
        const t0 = lt - (i + 1) * P * .6 / N, t1 = lt - i * P * .6 / N;
        const pos = tt => { const f = f0 + TAU * tt / P, bump = key === 'm2' ? .06 * Math.exp(-Math.max(0, tt - tLast) * 1.4) * Math.sin(TAU * (tt - tLast) / P) * (tt > tLast ? 1 : 0) : 0, r = a * (1 + bump); return inclined(SYS.c, [r * Math.cos(f), 0, r * Math.sin(f)], key === 'm2' ? SYS.i2 : SYS.i1, key === 'm2' ? SYS.n2 : SYS.n1); };
        const p0 = proj(C, pos(t0)), p1 = proj(C, pos(t1));
        g.strokeStyle = TH.hi(ta * (1 - i / N) * .8); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke();
      }
    }
    if (pert > .05) { const a = info.anchor.m2, b = info.anchor.m1; g.strokeStyle = TH.hi(.6 * pert * ta); g.setLineDash([6, 8]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); g.strokeStyle = TH.line(.9 * pert * ta); g.beginPath(); g.arc(a[0], a[1], 30 + 60 * (1 - pert), 0, TAU); g.stroke(); }
    g.restore();
  }
  U.vignette(g, W, H, .5);
  lab(g, 'conj', 'CONJUNÇÃO · PUXÃO MÚTUO', 1000, 470, { size: 24, align: 'right', a: ta * clamp((lt - 1.4) / .3) });
  lab(g, 'desvio', 'DESVIO EXAGERADO · ESQUEMA', 1000, 410, { mono: true, size: 20, align: 'right', a: ta, col: TH.line });
  // contador de voltas (gesto de instrumento, atualiza a cada volta)
  if (ta > 0) {
    const n2 = Math.max(0, Math.floor(lt / P2)), n1 = Math.max(0, Math.floor((lt + .8 / TAU * P2 * 3.1208) / (P2 * 3.1208)));
    U.plate(g, TH, 664, 980, 336, 60, ta);
    g.save(); g.globalCompositeOperation = 'lighter'; g.font = `22px ${MONO}`; g.fillStyle = TH.line(.9 * ta); g.fillText(`VOLTAS  LUA II ${String(n2).padStart(2, '0')} · LUA ${String(n1).padStart(2, '0')}`, 680, 1018); g.restore();
  }
}

// S7 — Costas e dias: manguezal em corte, explode em faixas; loupe com a Terra freando.
function s7(g, t) {
  const lt = t - S(7).t0, wide = eio(seg(t, S(7).t0 + .8, wordT('S07A', 4) + .4));
  const C = cam({ target: [lerp(.1, -.02, eio(seg(lt, 0, 8))), .34, 0], dist: lerp(3.3, 2.8, eio(seg(lt, 0, 6))), yaw: lerp(.6, .38, eio(seg(lt, 0, 8))), pitch: lerp(.34, .2, eio(seg(lt, 0, 8))), cx: 640, cy: 980, fov: .7 });
  stage(g, t, { cx: 560, cy: 860 });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12 });
  const xa = lerp(-.25, -.42, wide), xb = lerp(.2, .48, wide);
  const prof = x => .16 + .34 * clamp((x + .7) / 1.5) ** 1.2;
  const band = (id, x0, x1, ex, hot) => { const p = G.piece(id, { explode: [ex, 0, 0], hot }); const pts = []; for (let i = 0; i <= 12; i++) { const x = x0 + (x1 - x0) * i / 12; pts.push([x, prof(x)]); } G.profileSlab(p, pts, -.22, .22, 4); return p; };
  const sub = band('sub', -1.0, xa, -.14), mid = band('mid', xa, xb, 0, true), firm = band('firm', xb, 1.0, .14);
  const trees = G.piece('mangue');
  for (let i = 0; i < 5; i++) { const x = lerp(xa + .06, xb - .06, i / 4), z = (hash(i) - .5) * .3, y0 = prof(x), h = .22 + .06 * hash(i + 4); G.poly(trees, [[x, y0 + .05, z], [x, y0 + h, z]]); for (let r = -2; r <= 2; r++) if (r) { const pts = []; for (let k = 0; k <= 6; k++) { const s = k / 6; pts.push([x + r * .025 * s * 1.6, y0 + .05 + Math.sin(s * Math.PI) * .05 + (1 - s) * .02, z]); } G.poly(trees, pts); } for (const [dx, dy] of [[-.04, .03], [.04, .035], [0, .05]]) G.poly(trees, [[x, y0 + h - .03, z], [x + dx, y0 + h + dy, z]]); { const cp = []; for (let k = 0; k < 28; k++) { const th = TAU * k / 28, rr = .075 * (1 + .16 * Math.sin(th * 6 + i)); cp.push([Math.cos(th) * rr * 1.25, Math.sin(th) * rr * .62]); } G.extrude(trees, cp, [x, y0 + h + .045, z], 1, .05, 4); } }
  const ex = eo(seg(t, S(7).t0 + .9, S(7).t0 + 1.8)) * (1 - seg(t, S(7).t1 - .9, S(7).t1 - .6));
  const lv = G.piece('levels', { box: false }), wat = G.piece('wat', { box: false });
  const tl = .5 + .5 * Math.sin(TAU * (t - S(7).t0) / 3.2), wl = lerp(prof(lerp(-.25, -.42, wide)) + .01, prof(lerp(.2, .48, wide)) - .01, tl);
  { let x = -1.0; while (x < 1 && prof(x) < wl) x += .01; G.waterSheet(wat, -1.0, x, wl, -.22, .22, 18, 5, .004, t * 3); }
  const lo = prof(xa) , hiY = prof(xb);
  G.poly(lv, [[-1.05, hiY, .31], [1.05, hiY, .31]]); G.poly(lv, [[-1.05, lo, .31], [1.05, lo, .31]]);
  const m = G.model([{ id: 'man', anchor: [(xa + xb) / 2, .4, 0], pieces: [sub, mid, firm, trees] }, { id: 'lv', anchor: [-1, hiY, .31], pieces: [lv, wat] }]);
  const sc = lt < .9 ? { y: lerp(.2, .8, eio(seg(lt, 0, .9))) } : null, er = lt > 7.4 ? { y: lerp(.8, .2, eio(seg(lt, 7.4, 8))) } : null;
  const info = HOLO.draw(g, m, C, { hue: TH.hue, explode: { man: ex }, scan: sc, scanDown: er });
  if (sc) drawScanPlane(g, C, W, H, sc.y, { hue: TH.hue, r: 1.3, alpha: .8 });
  if (er) drawScanPlane(g, C, W, H, er.y, { hue: TH.hue, r: 1.3, alpha: .8 });
  U.vignette(g, W, H, .5);
  const la = clamp((lt - .9) / .3) * clamp((S(7).t1 - .5 - t) / .2);
  const pc = proj(C, [(xa + xb) / 2, prof((xa + xb) / 2) + .36, .22]);
  lab(g, 'faixa', 'FAIXA ENTREMARÉS', 1000, 872, { size: 24, align: 'right', a: la });
  lab(g, 'faixa2', 'MAIS LARGA COM LUA II', 1000, 924, { size: 22, align: 'right', a: la * clamp((wide - .9) / .1) });
  lab(g, 'm-esq', 'ESQUEMA · SEM ESCALA', 1000, 410, { mono: true, size: 20, align: 'right', a: la, col: TH.line });
  // loupe: a Terra gira, o bojo de maré adiantado freia a rotação (S07B)
  const lp = clamp((t - (cue('S07B').speech_start - .3)) / .4) * clamp((S(7).t1 - .6 - t) / .3);
  if (lp > 0) {
    loupe(g, 640, 470, 360, 300, lp, lg => {
      const st = { c: [0, 0, 0] }, rot = t * lerp(2.2, 1.2, seg(t, cue('S07B').speech_start, cue('S07B').speech_end));
      const e = G.piece('e'), b = G.piece('b', { hot: true }), cs = G.piece('cs');
      G.sphere(e, [0, 0, 0], .5, { lat: 7, lon: 12, rot }); G.coast(cs, [0, 0, 0], .5, COAST, rot);
      const d = [Math.cos(.35), 0, Math.sin(.35)], u = [-d[2], 0, d[0]];
      for (let k = -4; k <= 4; k++) { const x = k / 4 * .7, rr = Math.sqrt(Math.max(0, 1 - (x / .72) ** 2)) * .54; if (rr > .02) G.circ(b, G.mul(d, x), rr, 32, u, [0, 1, 0]); }
      const mm = G.model([{ id: 'e', anchor: [0, 0, 0], pieces: [e, cs, b] }]);
      PADS.loupe.draw(lg, mm, { target: [0, 0, 0], yaw: 0, pitch: 1.2, dist: 3.2, fov: .7, cx: 190, cy: 150 }, { hue: TH.hue });
      lg.save(); lg.globalCompositeOperation = 'lighter'; lg.strokeStyle = TH.hi(.8); lg.lineWidth = 2; lg.beginPath(); lg.arc(190, 150, 128, -.3, .9); lg.stroke(); lg.restore();
    });
    lab(g, 'freio', 'BOJO ADIANTADO FREIA A ROTAÇÃO', 820, 812, { size: 22, align: 'center', a: lp });
  }
}

// S8 — Instabilidade: perfil baixo; Lua II migra; silêncio; trava na ressonância; órbitas esticam; encontro próximo.
function s8(g, t) {
  const lt = t - S(8).t0, tLock = 71.5;
  const mig = eio(seg(t, S(8).t0 + .6, 69.9)), ecc = eio(seg(t, wordT('S08B', 4) - .4, wordT('S08B', 4) + .8));
  const st = sysState(t - S(8).t0, { P2: 7, f2: 1.0, f1: 3.6, a2: lerp(SYS.a2, SYS.a2 * 1.12, mig), e2: .34 * ecc, e1: .3 * ecc, w2: -2.2, w1: -2.2 + Math.PI });
  const push = eio(seg(t, 74.2, 76.2));
  const enc = G.add(SYS.c, inclined([0, 0, 0], [Math.cos(-2.2) * lerp(.6, .63, ecc), 0, Math.sin(-2.2) * .63], 0, 0));
  const C = cam({ target: lerpA(SYS.c, enc, push * .55), dist: lerp(5.6, 4.0, push), yaw: lerp(.25, .4, eio(seg(lt, 0, 11))), pitch: lerp(.2, .42, eio(seg(lt, 0, 11))), cx: 640, cy: 820, fov: .7 });
  stage(g, t, { cx: 640, cy: 820 });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12 });
  const m = sysModel(st);
  const sc = lt < 1 ? { y: lerp(.64, 1.1, eio(seg(lt, 0, 1))) } : null;
  const info = HOLO.draw(g, m, C, { hue: TH.hue, scan: sc, flash: { orb: t >= tLock && t < tLock + 3 / FPS ? 1 : 0 } });
  if (sc) drawScanPlane(g, C, W, H, sc.y, { hue: TH.hue, r: 1.25, alpha: .8 });
  U.vignette(g, W, H, .5);
  const la = clamp((lt - .8) / .3) * clamp((S(8).t1 - .6 - t) / .3);
  // seta de migração (esquema)
  if (t < tLock && la > 0) { const a = proj(C, G.add(SYS.c, [st.a2 * .7, 0, 0])), b = proj(C, G.add(SYS.c, [st.a2 * 1.25, 0, 0])); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = TH.hi(.8 * la); g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - 14, b[1] - 9); g.moveTo(b[0], b[1]); g.lineTo(b[0] - 14, b[1] + 9); g.stroke(); g.restore(); lab(g, 'migra', 'LUA II SE AFASTA · ESTIMATIVA', 1000, 470, { size: 24, align: 'right', a: la }); }
  // razão de períodos rolando 3,12 → 3,00 (instrumento) + relógio geológico
  const lc = la * clamp((70.25 - t) / .25);
  if (lc > 0) {
    const r = lerp(3.12, 3.0, mig), my = lerp(0, 2, mig), la = lc;
    U.plate(g, TH, 404, 1066, 560, 150, la);
    g.save(); g.globalCompositeOperation = 'lighter'; g.font = `400 84px ${FONT_UI}`; g.fillStyle = TH.line(.9 * la); U.monoText(g, r.toFixed(2).replace('.', ','), 426, 1170, 46); g.font = `22px ${MONO}`; g.fillStyle = TH.dim(.9 * la); g.fillText(`T + ${my.toFixed(1).replace('.', ',')} MILHÕES DE ANOS`, 660, 1110); g.restore();
    lab(g, 'razao', 'RAZÃO DE PERÍODOS', 660, 1170, { size: 22, noplate: true, a: la, col: TH.line });
  }
  if (t >= tLock) {
    { const bs = ['earth', 'm1', 'm2'].map(k => info.bbox[k]).filter(Boolean), bb = [Math.min(...bs.map(b => b[0])), Math.min(...bs.map(b => b[1])), Math.max(...bs.map(b => b[2])), Math.max(...bs.map(b => b[3]))]; U.targetBox(g, TH, bb, seg(t, tLock - .2, tLock), { flash: t < tLock + 3 / FPS }); }
    lab(g, 'exc', 'EXCENTRICIDADE EXAGERADA', 1000, 410, { mono: true, size: 20, align: 'right', a: clamp((t - tLock - .2) / .3) * clamp((S(8).t1 - .2 - t) / .2), col: TH.line });
  }
  if (ecc > .6) { const p = proj(C, enc), pu = seg(t, wordT('S08B', 8), wordT('S08B', 8) + .8); U.marker(g, TH, [p[0], p[1]], 'ENCONTRO PRÓXIMO', clamp((ecc - .6) / .3) * clamp((S(8).t1 - .05 - t) / .15), pu, 1); if (ecc > .9) rec('enc', 'ENCONTRO PRÓXIMO', p[0] + 29, p[1] - 15, p[0] + 260, p[1] + 15); }
  // glitch: uma única vez, 3 quadros, na maior mudança
  if (t >= tLock && t < tLock + 3 / FPS) U.glitch(g, W, H, 1, Math.floor(t * FPS));
}

// S9 — Destinos: três pads empilhados (frame in frame), ilustração de três desfechos.
function s9(g, t) {
  const lt = t - S(9).t0;
  stage(g, t, { cx: 540, cy: 800, grid: .7 });
  const tCol = wordT('S09B', 2) + .1, tEj = wordT('S09B', 5);
  const focus = t < cue('S09B').speech_start ? 0 : t < tEj - .2 ? 1 : t < wordT('S09B', 9) ? 2 : -1;
  const lbl = ['A · ESTÁVEL EM RESSONÂNCIA', 'B · COLISÃO ENTRE AS LUAS', 'C · LUA II EJETADA'];
  for (let i = 0; i < 3; i++) {
    const F = PADS[i], x = 400, y = 470 + i * 272, w = 610, h = 250, open = Math.max(.3, eo(seg(lt, i * .12, .4 + i * .12))) * (1 - .7 * eo(seg(t, S(9).t1 - .5 + i * .05, S(9).t1 - .1)));
    if (open <= 0) continue;
    const g2 = F.g; g2.setTransform(1, 0, 0, 1, 0, 0); g2.fillStyle = TH.bg0; g2.fillRect(0, 0, w, h);
    const C = { target: SYS.c, yaw: .3 + i * .5 + lt * .04, pitch: .95, dist: 3.3, fov: .7, cx: 305, cy: 140 };
    drawPad(g2, C, w, h, { hue: TH.hue, rot: t * .12, alpha: .7 });
    let o = { P2: 2.0, f2: i, f1: 2 + i }, extra = null, r2 = SYS.rM;
    if (i === 1) { const k = eo(seg(t, S(9).t0 + .5, tCol - .9)); o = { ...o, e2: .36 * k, e1: .3 * k, w2: 0, w1: Math.PI }; }
    let st = sysState(lt, o);
    if (i === 1 && t >= tCol) {   // após a colisão: uma lua maior em órbita intermediária + anel de detritos
      st = sysState(lt, { P2: 4.2, f2: 0, f1: 0, a2: .72 }); st.m1 = st.m2; r2 = SYS.rM * 1.26;
      const d = G.piece('debris', { box: false }); for (let k = 0; k < 90; k++) { const a = TAU * k / 90 + lt * .6, rr = .72 + (hash(k) - .5) * .12; G.poly(d, [G.add(SYS.c, [Math.cos(a) * rr, (hash(k + 9) - .5) * .02, Math.sin(a) * rr]), G.add(SYS.c, [Math.cos(a + .02) * rr, 0, Math.sin(a + .02) * rr])]); } extra = d;
    }
    if (i === 2 && t >= tEj - 1.2) {   // ejeção: a Lua II sai numa trajetória aberta (ilustrativa)
      const u = Math.max(0, t - (tEj - 1.2)), f = TAU * lt / 2.0 + 2, r = SYS.a2 * (1 + .9 * u * u), ang = f - u * .9;
      st.m2 = inclined(SYS.c, [r * Math.cos(ang), 0, r * Math.sin(ang)], SYS.i2, SYS.n2);
    }
    const m = sysModel(st, { r2, orbits: !(i === 1 && t >= tCol) });
    if (extra) m.parts.push(G.model([{ id: 'deb', anchor: SYS.c, pieces: [extra] }]).parts[0]);
    if (i === 1 && t >= tCol) m.parts = m.parts.filter(p => p.id !== 'm1');
    const fo = focus === -1 || focus === i ? 1 : .45;
    F.h.draw(g2, m, C, { hue: TH.hue, gain: fo, flash: { m2: (i === 1 && t >= tCol && t < tCol + 3 / FPS) ? 1 : 0 } });
    if (i === 1 && t >= tCol && t < tCol + .8) { const p = proj(C, st.m2, w, h), k = seg(t, tCol, tCol + .8); g2.save(); g2.globalCompositeOperation = 'lighter'; g2.strokeStyle = TH.hi(1 - k); g2.lineWidth = 3; g2.beginPath(); g2.arc(p[0], p[1], 10 + 70 * k, 0, TAU); g2.stroke(); g2.restore(); }
    g.save(); U.plate(g, TH, x, y, w, h, open, { op: .92 }); g.beginPath(); g.rect(x, y + h / 2 * (1 - open), w, h * open); g.clip(); g.globalCompositeOperation = 'lighter'; g.drawImage(F.c, x, y); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = TH.line((fo > .9 ? .95 : .4) * open); g.lineWidth = fo > .9 ? 2 : 1; U.corners(g, x - 6, y - 6, x + w + 6, y + h + 6, 22); g.restore();
    lab(g, 'fut-' + i, lbl[i], x + 20, y + 40, { size: 22, a: open * (fo > .9 ? 1 : .7) });
  }
  lab(g, 'fut-ilu', 'ILUSTRAÇÃO · NÃO É SIMULAÇÃO NUMÉRICA', 1004, 410, { mono: true, size: 20, align: 'right', a: clamp((lt - .4) / .3) * clamp((S(9).t1 - .4 - t) / .3), col: TH.line });
}

// S10 — Vista externa: crane para trás; power-down dos painéis até restar o pad e as órbitas.
function s10(g, t) {
  const lt = t - S(10).t0, st = sysState(t, { P2: 9, f2: .8, f1: 2.9 });
  const u = eio(seg(lt, 0, 4.2)), pd = seg(t, 91.6, 96.4);
  const C = cam({ target: SYS.c, dist: lerp(4.2, 7.6, u), yaw: lerp(-.3, .45, eio(seg(lt, 0, 9))), pitch: lerp(.26, .78, u), cx: 540, cy: lerp(800, 1120, eio(seg(t, 90.2, 91.4))), fov: .7 });
  stage(g, t, { cx: 540, cy: C.cy, grid: 1 - .7 * pd });
  drawPad(g, C, W, H, { hue: TH.hue, rot: t * .12 * (1 - .8 * pd), alpha: 1 });
  const m = sysModel(st);
  const sc = lt < 1 ? { y: lerp(.64, 1.1, eio(seg(lt, 0, 1))) } : null;
  HOLO.draw(g, m, C, { hue: TH.hue, scan: sc, gain: 1 - .55 * pd, glow: 1 - .5 * pd });
  if (pd > 0) HOLO.draw(g, m, C, { hue: TH.hue, only: ['orb'], gain: .5 * pd, glow: .6 });
  if (sc) drawScanPlane(g, C, W, H, sc.y, { hue: TH.hue, r: 1.25, alpha: .8 });
  U.vignette(g, W, H, .5 + .2 * pd);
}

// ================================ QUADRO ================================
const SCENES = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
export function drawFilm(g, t) {
  texts = [];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const n = T.scenes.findIndex(s => t >= s.t0 && t < s.t1) + 1 || T.scenes.length;
  SCENES[n - 1](g, t);
  // power-down: painéis se apagam um a um no fim
  const off = k => 1 - seg(t, 88.8 + (8 - k) * .25, 88.8 + (8 - k) * .25 + .2);   // trilho apaga antes da pergunta (90,8 s)
  const hudA = 1 - seg(t, 95.2, 96.2);
  drawCards(g, t, off);
  frameHud(g, t, n, hudA);
  subtitle(g, t);
}
export const frameTexts = () => texts;

// ——— Eventos sonoros exportados para a mix (events.json) ———————————————
export function makeEvents() {
  const ev = [], E = (t, type, extra = {}) => ev.push({ t: +t.toFixed(4), type, ...extra });
  E(0, 'hum-in'); E(.5, 'lock'); E(1.2, 'scan', { dur: 3.0 });
  E(.3, 'roll', { dur: 1.4 });
  for (const C of cards()) { E(C.t - 1.0, 'roll', { dur: 1.0 }); E(C.t, 'lock', { accent: true }); E(C.t + 3.7, 'dock'); }
  E(S(2).t0 + 1.2, 'force'); E(S(2).t0 + 2.0, 'force'); E(S(2).t0 + 5.0, 'explode', { dur: 1.0 }); E(S(2).t0 + 8.2, 'close');
  for (const s of [2, 3, 4, 5, 6, 7]) E(S(s).t1 - .6, 'erase', { dur: .6 });
  for (const s of [3, 4, 5, 6, 7, 8, 10]) E(S(s).t0, 'scan', { dur: .9 });
  for (let tt = S(3).t0; tt < S(3).t1; tt += 1 / 60) if (Math.abs(tideH(tt)) > .995 && tideH(tt) > 0 && !ev.some(e => e.type === 'tide' && tt - e.t < 1)) E(tt - .4, 'tide');
  E(34.0, 'silence', { dur: .5 }); E(34.5, 'iris'); E(wordT('S04C', 5), 'ping');
  E(wordT('S05B', 5), 'scurry');
  const P2 = 2.3, rate = TAU / P2 - TAU / (P2 * 3.1208);
  for (let k = 1; k < 6; k++) { const tt = S(6).t0 + (k * TAU + .8) / rate; if (tt < S(6).t1 - .7 && tt > S(6).t0 + .5) E(tt, 'ping'); }
  E(S(7).t0 + .9, 'explode', { dur: .9 }); E(cue('S07B').speech_start - .3, 'iris');
  E(71.0, 'silence', { dur: .5 }); E(71.5, 'drop'); E(71.5, 'glitch'); E(wordT('S08B', 8), 'ping');
  E(S(9).t0 + .1, 'iris'); E(wordT('S09B', 2) + .1, 'impact'); E(wordT('S09B', 5) - 1.2, 'whoosh', { dur: 1.6 });
  for (let k = 0; k < 8; k++) E(88.8 + (8 - (k + 1)) * .25, 'power');
  E(95.2, 'power');
  return ev.sort((a, b) => a.t - b.t);
}
