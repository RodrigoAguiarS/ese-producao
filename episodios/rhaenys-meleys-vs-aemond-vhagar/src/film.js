// O filme: 10 cenas, 105 s. Um mundo, um rig, uma câmera; cada cena desce de altitude (estrutura A do tratamento).
// Cels (poses) a 12 fps, gestos a 8 fps; câmera, raízes, luz e fx contínuos a 30 fps. Estado sempre calculado de t.
import { W, H, TAU, camera, basis, track, add, sub, mul, norm, dot, cross, rot, lerp3, clamp, smooth, sstep, mixn, hashn, project } from './m3.js';
import { MELEYS, VHAGAR, dragonDraw, nodeWorld, mouthWorld, placeByMouth, skeleton, eyeWorld, toWorld } from './dragon.js';
import { makeWorld, CM, cloudField, cloudItems, castleItems, smokeItems, flameItem, speedLines, sunFlare, smearBG, windStreaks, embers, sunScreenDir } from './world.js';
import { portrait, RHAENYS, AEMOND } from './portrait.js';
import { canvas, cel as celShape, path, line, mix, rgba, airbrush, LWK } from '/styles/cel-anime-80s/demo/cel.js';

export const DUR = 105;
let WORLD = null;
export async function init() { WORLD = makeWorld(); }

// —— utilidades de cena ——
const C12 = t => Math.floor(t * 12 + 1e-6) / 12, C8 = t => Math.floor(t * 8 + 1e-6) / 8;
const orient = (pt, t, dt = .05) => norm(sub(pt(t + dt), pt(t - dt)));
const B3 = (F, upHint = [0, 1, 0], bank = 0) => { const Fn = norm(F); let R = norm(cross(Fn, upHint)); let U = cross(R, Fn); if (bank) { U = rot(U, Fn, bank); R = rot(R, Fn, bank); } return { F: Fn, U, R }; };
const flapV = (t, f = .42, a = .42) => { const ph = TAU * f * t; return { flap: a * Math.sin(ph) + .12, lag: -.55 * Math.cos(ph), fold: .18 + .14 * Math.max(0, -Math.sin(ph)), wavePh: t * 1.4 }; };
const flapM = (t, f = 2.3, a = .62) => { const ph = TAU * f * t; return { flap: a * Math.sin(ph) + .1, lag: -.7 * Math.cos(ph), fold: .12 + .25 * Math.max(0, -Math.sin(ph)), wavePh: t * 4 }; };
const Lsun = cm => norm(CM[cm].sun);
const RIPS = [{ side: -1, panel: 1, a: .25, b: .7, size: 1.8, rot: .5 }, { side: -1, panel: 2, a: .3, b: .75, size: 1.2, rot: 1.2 }];
const BACKLIT = { lit: [.42, .3, .52], shade: [.22, .15, .32], line: [.35, .25, .45] };
function dragon(def, root, pose, cam, cm, st = {}) {
  const sd = sunScreenDir(cam, cm), w = st.rimW ?? 3.2;
  return dragonDraw(def, { root, pose, tc: st.tc ?? 0, rider: st.rider, legs: st.legs, rips: st.rips, eyeOpen: st.eyeOpen }, cam, Lsun(cm), st.cmObj || CM[cm],
    { rimShift: [sd[0] * w, sd[1] * w], rimCol: st.rimCol || CM[cm].rim, ...(st.opt || {}) });
}
function compose(g, e, cam, cmName, items, o = {}) {
  WORLD.draw(g, e, cam, cmName, { t: o.t || 0, deckA: o.deckA ?? 1 });
  if (o.smear) smearBG(g, o.smear[0], o.smear[1]);
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.draw(g, e);
  if (o.flare) sunFlare(e, g, cam, cmName, o.flare);
  if (o.wind) windStreaks(g, o.t || 0, o.wind.ang, o.wind);
  if (o.embers) embers(g, e, o.t || 0, o.embers);
}
function impactFrame(g, e, items, cx, cy, t, dark) {   // 2 quadros: silhueta invertida sobre linhas radiais (STYLE §5)
  g.fillStyle = dark ? '#1b1030' : '#c8161e'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  speedLines(g, Math.floor(t * 30), { type: 'radial', cx, cy, n: 140, a: .9, col: dark ? '#ff3a6a' : '#1a0508' });
  items.sort((a, b) => b.z - a.z); for (const it of items) it.draw(g, null);
}
const SIL = { opt: { silhouette: '#fff6ee' }, rimW: 0 };
function trail(g, e, pts, col, w) {   // trilha de luz (透過光) atrás de Meleys
  for (const [ctx, ww, a] of [[e, w * 3, .6], [e, w, 1], [g, w * .45, .9]]) { if (!ctx) continue; ctx.save(); ctx.lineCap = 'round';
    for (let i = 1; i < pts.length; i++) { const f = 1 - i / pts.length; ctx.strokeStyle = rgba(ctx === g ? mix(col, '#ffffff', .55) : col, a * f); ctx.lineWidth = ww * (.35 + .65 * f); ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); }
    ctx.restore(); }
}

// —— campos de nuvem, fumaça ——
const CL_HIGH = cloudField(7, -40, -60, 800, 980, 1550, 90, 55);
const CL_WALL = cloudField(31, -20, 40, 40, 1360, 1400, 9, 26);       // parede que Meleys rompe na abertura
const CL_RISE = cloudField(41, -10, -120, 110, 880, 915, 16, 42);     // morro de nuvem de onde Vhagar sai
const CL_CEIL = cloudField(53, 0, 0, 700, 860, 930, 70, 70);          // teto visto de baixo
const CL_LOW = cloudField(19, 0, 0, 600, 180, 460, 30, 46);
const SMOKE = [{ p: [30, 20, -40], h: 320, r: 8, wind: [.55, .1], seed: 1, n: 50 }, { p: [-60, 4, -90], h: 260, r: 7, wind: [.6, .05], seed: 2, n: 40 }, { p: [80, 6, -140], h: 280, r: 7, wind: [.5, .12], seed: 3, n: 40 }, { p: [-20, 30, 10], h: 300, r: 9, wind: [.55, .08], seed: 5, n: 46 }];
const SMOKE_BIG = [{ p: [0, 30, 0], h: 900, r: 16, wind: [.5, .1], seed: 8, n: 80, life: 20 }, ...SMOKE];

// —— retratos (closes 2D, mesma cabeça em todos os planos) ——
const [PC, PG] = canvas(W, H);
function mulHex(c, m) { const n = parseInt(c.slice(1), 16), v = [n >> 16 & 255, n >> 8 & 255, n & 255]; return '#' + v.map((u, i) => Math.max(0, Math.min(255, Math.round(u * m[i]))).toString(16).padStart(2, '0')).join(''); }
function lightPal(P, cm) {   // modelo de cor por luz, aplicado em f/h (luz), s (sombra), l (linha) separadamente; pele com cor própria
  if (!cm) return P;
  const o = { ...P };
  for (const k of ['skin', 'hair', 'eye', 'metal', 'accent', 'trim']) { const s = P[k], q = {}; for (const kk in s) q[kk] = mulHex(s[kk], kk === 's' ? cm.shade : kk === 'l' ? cm.line : cm.lit); o[k] = q; }
  o.lash = mulHex(P.lash, cm.line); o.white = mulHex(P.white, cm.lit); return o;
}
const PL_DUSK = { lit: [1.04, .9, .86], shade: [.78, .62, .92], line: [.9, .75, 1] };
const PL_FIRE = { lit: [1.02, .78, .66], shade: [.6, .42, .62], line: [.75, .55, .8] };
function drawPortrait(g, e, P, o) {
  PG.setTransform(1, 0, 0, 1, 0, 0); PG.clearRect(0, 0, W, H);
  LWK.k = o.lw ?? 1;
  PG.save(); PG.translate(o.x, o.y); PG.scale(o.s * (o.flip ? -1 : 1), o.s); portrait(PG, lightPal(P, o.cm), o.opt); PG.restore();
  LWK.k = 1;
  if (o.band) {   // "move a luz, não o desenho": faixa colorida atravessando o cel parado (source-atop)
    const b = o.band; PG.save(); PG.globalCompositeOperation = 'source-atop';
    const x0 = mixn(-600, W + 600, b.k), gr = PG.createLinearGradient(x0 - 260, 0, x0 + 260, 300);
    gr.addColorStop(0, rgba(b.col, 0)); gr.addColorStop(.5, rgba(b.col, b.a ?? .42)); gr.addColorStop(1, rgba(b.col, 0)); PG.fillStyle = gr; PG.fillRect(0, 0, W, H); PG.restore();
  }
  g.drawImage(PC, 0, 0);
  if (e) { e.save(); e.globalCompositeOperation = 'destination-out'; e.drawImage(PC, 0, 0); e.restore(); }
}
const skyCam = (yaw, pitch, y = 1300, fov = 46, roll = 0) => camera([0, y, 0], [Math.cos(yaw) * Math.cos(pitch) * 100, y + Math.sin(pitch) * 100, -Math.sin(yaw) * Math.cos(pitch) * 100], fov, roll);

// ========================= CENA 1 — A chegada (0–10) =========================
const m1 = track([[0, -70, 1380, 0], [3.2, 80, 1386, 0]]);
function s1a(t, lt, g, e) {
  const cm = 'high', mp = m1(lt), mR = { p: mp, ...B3(orient(m1, lt), [0, 1, 0], -.15 + .1 * Math.sin(lt * 2.5)) };
  const cam = camera([mp[0] - 10, 1377, 48], [mp[0] + 3, 1384, 0], 46, -.04);
  const items = [...dragon(MELEYS, mR, { ...flapM(C12(lt)), neckLift: .25, headPitch: -.05, tailWave: .25 }, cam, cm, { rider: { who: 'rhaenys', lean: .5 } }).items,
    ...cloudItems(CL_WALL, cam, cm, t), ...cloudItems(CL_HIGH, cam, cm, t)];
  compose(g, e, cam, cm, items, { t, smear: [-14, 0], flare: .8, wind: { ang: Math.PI * 1.02, n: 80, len: 220, a: .28 } });
}
function s1b(t, lt, g, e) {   // busto com faixas de luz: Rhaenys olha para baixo, para o castelo
  const cm = 'high';
  WORLD.draw(g, e, skyCam(Math.PI * .95, .02, 1380, 40), cm, { t });
  smearBG(g, -18, 0); speedLines(g, Math.floor(t * 24), { ang: Math.PI, n: 40, a: .25, col: '#ffd8b0' });
  const ph = (Math.floor(t * 12) % 4) / 4;
  drawPortrait(g, e, RHAENYS, { x: 560, y: 1000, s: 3.3, cm: PL_DUSK, opt: { expr: lt > 1.6 ? 'resolve' : 'scan', E: lt > 1.6 ? { look: [.2, .35] } : {}, wind: .9, ph, rim: '#ffb46a', skinRim: '#ffc890' },
    band: { k: (lt / 2.8), col: '#ffcf90', a: .38 } });
  sunFlare(e, g, skyCam(Math.PI * .95, .02, 1380, 40), cm, .5);
}
function s1c(t, lt, g, e) {   // grua multiplano descendo: o buraco nas nuvens revela o castelo; título acende
  const cm = 'high', k = smooth(lt / 4);
  const cam = camera([mixn(-260, -220, k), mixn(1780, 1560, k), mixn(520, 470, k)], [mixn(-40, -10, k), mixn(700, 300, k), 0], 50);
  const mp = [mixn(-170, -60, lt / 4), 1470, 330], mR = { p: mp, ...B3([1, -.05, -.2], [0, 1, 0], .25) };
  const items = [...dragon(MELEYS, mR, { ...flapM(C12(lt)), neckLift: .2, tailWave: .3 }, cam, cm, { rider: { who: 'rhaenys' } }).items,
    ...castleItems(cam, cm, Lsun(cm)), ...cloudItems(CL_HIGH, cam, cm, t)];
  compose(g, e, cam, cm, items, { t, flare: .7, wind: { ang: Math.PI * .5, n: 40, len: 160, a: .18 } });
}
// ========================= CENA 2 — A ameaça (10–20) =========================
const v2a = track([[0, 10, 880, -150], [2.5, -12, 1000, -150]]);
function s2a(t, lt, g, e) {   // um morro de nuvem se move: Vhagar sobe do convés
  const cm = 'high', vp = v2a(lt), vR = { p: vp, ...B3([-1, mixn(.9, .35, lt / 2.5), 0], [0, 1, 0], .05) };
  const cam = camera([70, 930, 70], [-6, 985, -150], 54);
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .35, .25), neckLift: .3, headPitch: -.1, jaw: 0, reach: 0 }, cam, cm, { rider: { who: 'aemond' } }).items,
    ...cloudItems(CL_RISE, cam, cm, t), ...cloudItems(CL_HIGH, cam, cm, t)];
  compose(g, e, cam, cm, items, { t, flare: .6 });
}
const v2b = track([[0, -10, 960, -150], [5, -60, 1020, -150]]);
function s2b(t, lt, g, e) {   // assinatura 1: grua vertical contínua pelo corpo inteiro (cauda → asa → cabeça → Aemond)
  const cm = 'high', vp = v2b(lt), B = B3([-1, .95, 0], [0, 1, 0], 0), vR = { p: vp, ...B };
  const u = smooth(lt / 5), lx = mixn(-95, 62, u);
  const along = add(vp, mul(B.F, lx)), cp = add(add(along, [0, 0, 96]), mul(B.U, mixn(-8, 14, u)));
  const cam = camera(cp, add(along, mul(B.F, 8)), 54, 0, B.F);   // "cima" da câmera = frente do dragão: o corpo fica vertical no quadro
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .3, .5), neckLift: .25, neckCurve: -.1, headPitch: -.35, jaw: .05, reach: 0, tailWave: .15 }, cam, cm, { rider: { who: 'aemond' } }).items,
    ...cloudItems(CL_HIGH, cam, cm, t)];
  compose(g, e, cam, cm, items, { t, flare: .5 });
}
function s2c(t, lt, g, e) {   // Aemond em contraluz: silhueta com rim quente, sol atrás
  const cm = 'high', cam = skyCam(Math.PI * 1.0, .04, 1020, 38);
  WORLD.draw(g, e, cam, cm, { t });
  sunFlare(e, g, cam, cm, 1.1);
  drawPortrait(g, e, AEMOND, { x: 520, y: 1020, s: 3.3, flip: true, cm: { lit: [.42, .32, .52], shade: [.26, .18, .34], line: [.3, .22, .4] }, opt: { expr: 'cold', wind: .35, ph: (Math.floor(t * 8) % 4) / 4, rim: '#ffc070', skinRim: '#ffb060' } });
}
// ========================= CENA 3 — O confronto (20–30) =========================
function s3a(t, lt, g, e) {   // XCU dos olhos de Rhaenys; piscada de uma imagem a 8 fps
  const cm = 'high'; WORLD.draw(g, e, skyCam(Math.PI * .9, -.05, 1100, 30), cm, { t }); smearBG(g, -10, 0);
  const blink = C8(lt) === 1.25;
  drawPortrait(g, e, RHAENYS, { x: 520, y: 840, s: 9.5, lw: .55, cm: PL_DUSK, opt: { expr: 'resolve', open: blink ? 0 : undefined, E: blink ? { open: 0 } : { look: [.55, .05] }, wind: .5, ph: (Math.floor(t * 12) % 4) / 4, rim: '#ffb46a' },
    band: { k: lt / 2.5, col: '#ffe0b0', a: .3 } });
}
function s3b(t, lt, g, e) {   // XCU de Aemond: tapa-olho no lado próximo, sobrancelha baixa a 8 fps
  const cm = 'high'; WORLD.draw(g, e, skyCam(Math.PI * .05, -.02, 1100, 30), cm, { t });
  const k = C8(lt);
  drawPortrait(g, e, AEMOND, { x: 560, y: 860, s: 9.5, lw: .55, flip: true, cm: PL_DUSK, opt: { expr: k > 1.5 ? 'rage' : 'cold', wind: .2, ph: (Math.floor(t * 8) % 4) / 4, rim: '#ffb46a' },
    band: { k: 1 - lt / 2.5, col: '#ffcf90', a: .25 } });
}
function s3c(t, lt, g, e) {   // a decisão vista na dragão: o olho de Meleys estreita em três desenhos (8 fps), brasa na garganta
  const cm = 'high', mR = { p: [-40, 1120, 40], ...B3([1, .05, -.2], [0, 1, 0], -.08) };
  const pose = { ...flapM(C12(lt), 1.4, .25), neckLift: .25, headPitch: -.05, headYaw: -.1, jaw: .12, fire: 1, tailWave: .3 };
  const sk = skeleton(MELEYS, pose), ew = eyeWorld(MELEYS, sk, mR, [0, 0, 1]);
  const k = Math.min(2, Math.floor(Math.max(0, lt - .6) * 8));
  const cam = camera(add(ew.p, add(mul(ew.n, mixn(5.2, 4.4, lt / 2.5)), add(mul(ew.u, .4), mul(ew.d, -1.6)))), add(ew.p, mul(ew.d, .6)), 32, 0, ew.u);
  const items = [...dragon(MELEYS, mR, pose, cam, cm, { eyeOpen: [1, .82, .66][k] }).items];
  compose(g, e, cam, cm, items, { t, smear: [-6, 0], flare: .5 });
}
function s3d(t, lt, g, e) {   // a garganta de Vhagar acende devagar
  const cm = 'high', B = B3([-1, .1, .35], [0, 1, 0], 0), vR = { p: [0, 1040, -150], ...B };
  const pose = { ...flapV(C12(lt), .3, .2), neckLift: .3, headPitch: -.15, headYaw: .35, jaw: mixn(.05, .7, sstep(.2, 1.9, lt)), fire: 1, reach: 0 };
  const sk = skeleton(VHAGAR, pose), mw = mouthWorld(VHAGAR, sk, vR);
  const cam = camera(add(mw.p, [-16, -7, 38]), add(mw.p, [7, 2, -3]), 36, .05);
  compose(g, e, cam, cm, [...dragon(VHAGAR, vR, pose, cam, cm, { rider: { who: 'aemond' } }).items], { t, flare: .4 });
}
// ========================= CENA 4 — Primeiro ataque (30–37,5) =========================
const vA = track([[0, 70, 1222, -10], [4, -18, 1226, -10], [7.6, -97, 1232, -10], [11, -170, 1236, -10]]);
const mB = track([[0, 60, 1380, 30], [1.0, 30, 1440, 10], [1.6, -10, 1425, -6], [2.3, -50, 1335, -10], [3.0, -88, 1272, -14], [3.6, -132, 1262, -10]]);
const bankB = track([[0, 0], [1.0, .25], [1.6, Math.PI], [2.3, Math.PI * 1.5], [3.0, TAU], [3.6, TAU]]);
function s4a(t, lt, g, e) {   // contraluz: Meleys sobe contra o sol, silhueta com rim
  const cm = 'high', mp = [mixn(-20, 10, lt / 2), mixn(1300, 1380, lt / 2), 0], mR = { p: mp, ...B3([.3, 1, -.1], [0, 0, 1], .2) };
  const Ls = Lsun(cm), cam = camera(add(sub(mp, mul(Ls, 70)), [0, -14, 0]), add(mp, mul(Ls, 30)), 50);   // o sol fica atrás dela
  const items = [...dragon(MELEYS, mR, { ...flapM(C12(lt), 2.8, .75), neckLift: .3, headPitch: .2, tailWave: .4 }, cam, cm, { rider: { who: 'rhaenys', lean: .7 }, cmObj: BACKLIT, rimCol: '#ffd08a', rimW: 4.5 }).items, ...cloudItems(CL_HIGH, cam, cm, t)];
  compose(g, e, cam, cm, items, { t, flare: 1.2, wind: { ang: Math.PI * .5, n: 60, len: 200, a: .2 } });
}
function shotDive(t, sl, g, e) {   // sl = tempo da coreografia da amostra aprovada (0–3,6)
  const cm = 'high', vp = vA(4 + sl), vR = { p: vp, ...B3([-1, .05, 0], [0, 1, 0], .02) };
  const mp = mB(sl), mR = { p: mp, ...B3(orient(mB, sl, .06), [0, 1, 0], bankB(sl)) };
  let cam;
  if (sl < 1.6) { const U2 = norm(add([0, 1, 0], mul(mR.U, .9))); cam = camera(add(mp, [8, -10, 62]), add(mp, [-6, -2, 0]), 46, 0, U2); }
  else { const cp = add(vp, add(mul(vR.F, -26), add(mul(vR.U, 17.5), mul(vR.R, -4)))); cam = camera(cp, lerp3(add(vp, add(mul(vR.F, 70), mul(vR.U, 38))), mp, mixn(.62, .3, sstep(2.4, 3.0, sl))), 76, 0, norm([-.4, .1, -1])); }
  const fire = sl > 2.75, items = [];
  items.push(...dragon(VHAGAR, vR, { ...flapV(C12(t)), neckLift: .25, headPitch: -.15, tailWave: .12, headYaw: sl > 2.8 ? .4 : 0, jaw: sl > 3 ? .5 : 0 }, cam, cm, { rider: { who: 'aemond' } }).items);
  const dm = dragon(MELEYS, mR, { ...flapM(C12(sl), 2.6, sl > 1.6 && sl < 2.6 ? .15 : .55), fold: sl > 1.7 && sl < 2.6 ? .55 : .15, neckLift: .1, headPitch: -.15, jaw: fire ? .75 : .1, fire: sl > 2.5 ? 1 : 0, tailWave: .3 }, cam, cm, { rider: { who: 'rhaenys', lean: .7 } });
  items.push(...dm.items);
  if (fire) { const m = mouthWorld(MELEYS, dm.sk, mR); const fi = flameItem(cam, m.p, norm(add(m.d, [0, -.25, 0])), 34 * clamp((sl - 2.75) / .3), .6, 6, t); if (fi) items.push(fi); }
  items.push(...cloudItems(CL_HIGH, cam, cm, t));
  compose(g, e, cam, cm, items, { t, smear: sl < 1.6 ? [-12, 4] : null, flare: .9, wind: sl < 1.6 ? { ang: Math.PI * .96, n: 70, len: 200, a: .25 } : null });
  if (sl > 1.6 && sl < 2.9) { const q = project(cam, mp); if (q) speedLines(g, Math.floor(t * 12), { type: 'radial', cx: q[0], cy: q[1], n: 60, a: .3, col: '#fff6e0', r0: 260 }); }
}
const s4b = (t, lt, g, e) => shotDive(t, lt * .8, g, e);
const s4c = (t, lt, g, e) => shotDive(t, 1.6 + lt * (2 / 3.5), g, e);
// ========================= CENA 5 — Colisão (37,5–47,5), sob o convés =========================
const DY = -560;   // a colisão acontece 560 m abaixo do primeiro ataque
function s5a(t, lt, g, e) {   // as duas rompem o teto de nuvens, agarradas, com fogo
  const cm = 'under', k = lt / 2;
  const vp = [mixn(-60, -20, k), mixn(960, 760, k), -10], vR = { p: vp, ...B3([-.6, -1, 0], [0, 0, 1], .2) };
  const nk0 = skeleton(VHAGAR, { neckLift: .2 }).sp; const back = toWorld(vR, add(nk0[34].p, [0, 14, 0]));
  const mR = { p: back, ...B3([-.5, -1, .1], [0, 0, 1], .5) };
  const cam = camera([40, 690, 160], [-20, 860, -10], 58);
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .6, .5), neckLift: .2, headPitch: .1, jaw: .3, tailWave: .3 }, cam, cm, { rider: { who: 'aemond' } }).items];
  const dm = dragon(MELEYS, mR, { ...flapM(C12(lt), 3, .7), neckLift: .3, headPitch: -.4, jaw: .8, fire: 1, reach: 1, grip: 1, tailWave: .5 }, cam, cm, { rider: { who: 'rhaenys', lean: .6 } });
  items.push(...dm.items);
  const m = mouthWorld(MELEYS, dm.sk, mR), fi = flameItem(cam, m.p, norm(add(m.d, [0, -.5, 0])), 24, .5, 5, t); if (fi) items.push(fi);
  items.push(...cloudItems(CL_CEIL, cam, cm, t));
  compose(g, e, cam, cm, items, { t, embers: { n: 25, drift: -40, size: .8 } });
}
const vC = track([[0, 48, 1176 + DY, -10], [1.0, 10, 1186 + DY, -10], [1.4, 16, 1190 + DY, -10], [2.6, 8, 1184 + DY, -10], [4.2, 0, 1176 + DY, -12]]);
const mC = track([[0, -95, 1196 + DY, -6], [1.0, -16, 1190 + DY, -6], [1.3, -27, 1203 + DY, -6], [2.6, -18, 1196 + DY, -4], [3.15, -22, 1200 + DY, -4], [4.2, -70, 1150 + DY, 8]]);
function shotClash(t, sl, g, e) {   // coreografia da amostra aprovada; sl ∈ [0, 4,2]
  const cm = 'under', tc = C12(sl);
  const hit = sl >= 1.0 && sl < 1.0 + 1.1 / 30, slam = sl >= 3.15 && sl < 3.15 + .9 / 30;
  const vp = vC(sl), mp = mC(sl), rear = sstep(.2, 1.0, sl) * (1 - sstep(2.8, 3.6, sl) * .5);
  const vR = { p: vp, ...B3([-1, .1 + rear * .45, 0], [0, 1, 0], 0) };
  const spin = sstep(3.15, 4.2, sl) * TAU * .6;
  const mR = { p: mp, ...B3(sl < 3.2 ? [1, -.04 + .1 * Math.sin(sl * 3), 0] : orient(mC, sl), [0, 1, 0], sl < 1 ? .1 : sl < 3.2 ? .35 * Math.sin(sl * 5) : spin) };
  const close = sl >= 1.0 + 1.1 / 30 && sl < 2.6;
  const shake = (k, f) => [Math.sin(t * 61) * k * f, Math.sin(t * 47 + 1) * k * f, 0];
  let cam;
  if (close) { const k = Math.exp(-(sl - 1.04) * 3) * 1.6; const sv = skeleton(VHAGAR, { neckLift: .25 + rear * .25, neckCurve: -.2 * rear }); const nkW = toWorld(vR, sv.sp[sv.nl + sv.nt + 9].p); const tgt = lerp3(nkW, add(mp, [6, 2, 0]), .45); cam = camera(add(add(tgt, [-14, -6, 66]), shake(k, 1)), add(tgt, shake(k, .6)), 40, .06 * Math.sin(t * 23) * k); }
  else if (sl < 1.0) cam = camera([mixn(-30, -4, sl), 1168 + DY, 230], [mixn(-30, -2, sl), 1190 + DY, -8], 48);
  else { const k = Math.exp(-Math.max(0, sl - 3.15) * 3.5) * (sl > 3.15 ? 3 : 0); cam = camera(add([-12, 1170 + DY, mixn(200, 270, sstep(3.15, 3.8, sl))], shake(k, 1)), [-12, 1182 + DY, -8], 50); }
  const wr = Math.sin(tc * 7.3), wr2 = Math.sin(tc * 5.1 + 1);
  let vPose = { ...flapV(C12(sl), .5, .3), flapR: sl > 2.9 && sl < 3.35 ? mixn(.9, -.7, sstep(2.9, 3.3, sl)) : null, foldR: sl > 2.9 && sl < 3.35 ? .05 : null, neckLift: .25 + rear * .25, neckCurve: -.2 * rear, headPitch: -.1 - rear * .2, headYaw: close ? .25 : 0, jaw: sl > .6 && sl < 2.4 ? .45 + .3 * Math.sin(tc * 9) : .1, reach: .5 + rear * .5, grip: .4, tailWave: .2 };
  if (close) vPose = { ...vPose, headYaw: .25 + .35 * Math.max(0, Math.sin(tc * 4.2)), jaw: .3 + .55 * Math.max(0, Math.sin(tc * 4.2 + .8)), fire: sl > 2.0 && sl < 2.6 ? 1 : 0 };
  const mPose = { ...flapM(C12(sl), 3, sl > 1 && sl < 3 ? .8 : .5), neckLift: .2 + .25 * wr2, neckYaw: close ? .35 * wr : 0, headPitch: -.2 + .2 * wr, headYaw: -.2 - .25 * wr2, jaw: sl > 1.6 && sl < 2.5 ? .8 : .3 + .3 * Math.max(0, wr), fire: sl > 1.5 && sl < 2.5 ? 1 : 0, reach: 1, grip: sl > 1.1 && sl < 2.7 ? .9 : .3, tailWave: .7, tailYaw: -.4 * wr, arch: wr2 };
  const items = [], sx = hit || slam ? SIL : {};
  const dv = dragon(VHAGAR, vR, vPose, cam, cm, { rider: { who: 'aemond' }, ...sx });
  const nk = nodeWorld(dv.sk, vR, dv.sk.nl + dv.sk.nt + 5);
  const legT = sl > 1.0 && sl < 2.7 ? { [-1]: { target: add(nk.p, mul(nk.s, -nk.r * .9)), grip: 1 }, [1]: { target: add(nk.p, add(mul(nk.s, nk.r * .5), mul(nk.u, nk.r * .6))), grip: 1 } } : null;
  const dm = dragon(MELEYS, mR, mPose, cam, cm, { rider: { who: 'rhaenys', lean: .6 }, legs: legT, ...sx });
  items.push(...dv.items, ...dm.items);
  if (hit || slam) { const c = project(cam, nk.p) || [W / 2, H / 2]; impactFrame(g, e, items, c[0], c[1], t, slam); return; }
  if (sl > 1.6 && sl < 2.5) { const m = mouthWorld(MELEYS, dm.sk, mR); const fi = flameItem(cam, m.p, m.d, 14, .4, 4, t); if (fi) items.push(fi); }
  if (sl > 2.0 && sl < 2.6) { const m = mouthWorld(VHAGAR, dv.sk, vR); const fi = flameItem(cam, m.p, m.d, 40, 1.5, 14, t + 3); if (fi) items.push(fi); }
  items.push(...cloudItems(CL_CEIL, cam, cm, t));
  compose(g, e, cam, cm, items, { t, wind: { ang: Math.PI * 1.08, n: 40, len: 150, a: .18 }, embers: { n: 18, drift: -30, size: .7 } });
  if (sl >= 1.04 && sl < 1.5) speedLines(g, Math.floor(t * 12), { type: 'radial', cx: W / 2, cy: H * .48, n: 70, a: .35 * (1 - (sl - 1.04) / .46), col: '#fff8e8', r0: 380 });
}
const s5b = (t, lt, g, e) => shotClash(t, lt * .5, g, e);
const s5c = (t, lt, g, e) => shotClash(t, 1.0 + lt * (1.6 / 2.95), g, e);
const s5d = (t, lt, g, e) => shotClash(t, 2.6 + lt * (1.6 / 3.0), g, e);
// ========================= CENA 6 — Velocidade contra força (47,5–57,5) =========================
const V6 = lt => [-lt * 6, 560, 0];
const M6 = lt => { const a = .4 + lt * 1.15; return add(V6(lt), [Math.cos(a) * 85, 8 * Math.sin(lt * 2), Math.sin(a) * 85]); };
function s6a(t, lt, g, e) {   // câmera orbital em volta de Vhagar; Meleys em anéis com trilha vermelha
  const cm = 'under', vp = V6(lt), vR = { p: vp, ...B3([-1, .05, 0], [0, 1, 0], 0) };
  const mp = M6(lt), mR = { p: mp, ...B3(orient(M6, lt), [0, 1, 0], -.75) };
  const ph = -.35 * lt + 1.2, cam = camera(add(vp, [Math.cos(ph) * 175, 40, Math.sin(ph) * 175]), add(vp, [0, 4, 0]), 54);
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .32, .3), neckLift: .3, headPitch: -.1, headYaw: .5 * Math.sin(lt * .9), jaw: .1, tailWave: .1 }, cam, cm, { rider: { who: 'aemond' } }).items,
    ...dragon(MELEYS, mR, { ...flapM(C12(lt), 2.8, .6), neckLift: .15, headPitch: -.1, headYaw: -.3, tailWave: .4 }, cam, cm, { rider: { who: 'rhaenys', lean: .6 } }).items];
  items.push(...cloudItems(CL_LOW.map(c => ({ ...c, p: add(c.p, [0, 300, 0]) })), cam, cm, t));
  compose(g, e, cam, cm, items, { t, embers: { n: 16, drift: -20, size: .7 } });
  const pts = []; for (let k = 0; k < 18; k++) { const q = project(cam, M6(lt - k * .035)); if (q) pts.push(q); } trail(g, e, pts, '#ff4a3a', 7);
}
const M6b = track([[0, 70, 572, 60], [1.0, 20, 574, 30], [1.5, -10, 572, 18], [2.0, -60, 566, 30]]);
function s6b(t, lt, g, e) {   // Meleys passa rente à cabeça de Vhagar cuspindo fogo; o golpe de asa a acerta
  const cm = 'under', vp = V6(6 + lt), vR = { p: vp, ...B3([-1, .05, 0], [0, 1, 0], 0) }, mp = M6b(lt);
  const hit = lt >= 1.5 && lt < 1.5 + 1.1 / 30;
  const mR = { p: mp, ...B3(orient(M6b, lt), [0, 1, 0], lt < 1.5 ? -.3 : -.3 + (lt - 1.5) * 9) };
  const cam = camera(add(mp, [18, 6, 46]), add(mp, [-10, 0, -10]), 48, -.08);
  const vPose = { ...flapV(C12(lt), .5, .3), flapL: lt > 1.0 && lt < 1.7 ? mixn(.9, -.8, sstep(1.0, 1.55, lt)) : null, foldL: lt > 1.0 && lt < 1.7 ? .02 : null, neckLift: .3, headYaw: -.6 + lt * .4, jaw: lt > .5 && lt < 1.4 ? .7 : .2, tailWave: .2 };
  const mPose = { ...flapM(C12(lt), 3, .7), neckLift: .2, headPitch: -.1, headYaw: .35, jaw: lt > .4 && lt < 1.2 ? .8 : .2, fire: lt > .4 && lt < 1.2 ? 1 : 0, tailWave: .5 };
  const items = [], sx = hit ? SIL : {};
  const dv = dragon(VHAGAR, vR, vPose, cam, cm, { rider: { who: 'aemond' }, ...sx }), dm = dragon(MELEYS, mR, mPose, cam, cm, { rider: { who: 'rhaenys', lean: .6 }, rips: lt > 1.5 ? RIPS : null, ...sx });
  items.push(...dv.items, ...dm.items);
  if (hit) { const q = project(cam, mp) || [W / 2, H / 2]; impactFrame(g, e, items, q[0], q[1], t, false); return; }
  if (lt > .4 && lt < 1.2) { const m = mouthWorld(MELEYS, dm.sk, mR); const fi = flameItem(cam, m.p, norm(add(m.d, [-.2, 0, -.6])), 22, .5, 5, t); if (fi) items.push(fi); }
  compose(g, e, cam, cm, items, { t, smear: [16, 0], wind: { ang: 0, n: 70, len: 200, a: .22 }, embers: { n: 14, drift: -20, size: .7 } });
}
function s6c(t, lt, g, e) {   // Meleys rodopia; a membrana rasgada deixa passar a luz
  const cm = 'under', mp = [-70 - lt * 40, 560 - lt * 12, 30], spin = lt * 4.2;
  const mR = { p: mp, ...B3([-1, -.15, .2], [0, 1, 0], -.3 + spin) };
  const cam = camera(add(mp, [10, 4, 34]), add(mp, [-2, 2, 0]), 46, .1 * Math.sin(lt * 6));
  const items = [...dragon(MELEYS, mR, { ...flapM(C12(lt), 2, .5), flapL: .55, foldL: .05, neckLift: .3, headPitch: .2, jaw: .6, tailWave: .7 }, cam, cm, { rider: { who: 'rhaenys', lean: .3 }, rips: RIPS }).items];
  compose(g, e, cam, cm, items, { t, wind: { ang: Math.PI * .8, n: 50, len: 160, a: .2 }, embers: { n: 20, drift: -30, size: .8 } });
}
// ========================= CENA 7 — Combate aéreo (57,5–70) =========================
function s7a(t, lt, g, e) {   // Vhagar desce sobre Meleys e crava as garras; as duas embicam para baixo
  const cm = 'under', k = lt / 2.5, pitch = -sstep(.8, 2.5, lt) * .9;
  const mp = [-30 + lt * 10, 520 - lt * lt * 6, 0], mR = { p: mp, ...B3([Math.cos(pitch), Math.sin(pitch), 0], [0, 1, 0], .2 * Math.sin(lt * 4)) };
  const vp = add(mp, [mixn(-30, -12, sstep(0, 1, lt)), mixn(70, 26, sstep(0, 1, lt)), -6]), vR = { p: vp, ...B3([Math.cos(pitch * .8), Math.sin(pitch * .8) - .1, 0], [0, 1, 0], 0) };
  const cam = camera(add(mp, [-6, 0, 150]), add(mp, [-6, 14, 0]), 52);
  const skM = skeleton(MELEYS, {}), backM = toWorld(mR, skM.sp[skM.nl + 4].p), backM2 = toWorld(mR, skM.sp[skM.nl + 10].p);
  const grab = lt > 1.0 ? { [-1]: { target: add(backM, [0, 1.5, -2]), grip: 1 }, [1]: { target: add(backM2, [0, 1.5, 2]), grip: 1 } } : null;
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .6, .5), neckLift: .1, neckCurve: -.3, headPitch: -.5, jaw: .5, reach: 1, grip: lt > 1 ? 1 : .2, tailWave: .3 }, cam, cm, { rider: { who: 'aemond' }, legs: grab }).items,
    ...dragon(MELEYS, mR, { ...flapM(C12(lt), 3.2, .8), neckLift: .5, headPitch: .4, headYaw: .4, jaw: .9, tailWave: .8, arch: -.5 }, cam, cm, { rider: { who: 'rhaenys', lean: .2 }, rips: RIPS }).items];
  compose(g, e, cam, cm, items, { t, embers: { n: 20, drift: -30 } });
  if (lt > 1.0 && lt < 1.0 + 1.1 / 30) { g.save(); g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff2e0'; g.fillRect(0, 0, W, H); g.restore(); }
}
const C7 = t => [0, 500 - 430 * Math.pow(clamp((t - 60) / 8.6), 1.3), 0];   // termina a ~70 m, acima das torres
function pair7(t) {   // as duas presas uma à outra girando em torno do eixo vertical, de cabeça para baixo
  const psi = 1.6 * (t - 60) + .4 * (t - 60) ** 2 * .1, c = C7(t);
  const mp = add(c, [Math.cos(psi) * 10, 0, Math.sin(psi) * 10]), vp = add(c, [Math.cos(psi + Math.PI) * 24, 14, Math.sin(psi + Math.PI) * 24]);
  const tang = [-Math.sin(psi), 0, Math.cos(psi)];
  const mR = { p: mp, ...B3(add([0, -1.4, 0], mul(tang, .6)), [Math.cos(psi), 0, Math.sin(psi)], 0) };
  const vR = { p: vp, ...B3(add([0, -1.2, 0], mul(tang, -.4)), [-Math.cos(psi), 0, -Math.sin(psi)], 0) };
  return { mR, vR, psi, c };
}
function s7b(t, lt, g, e) {   // assinatura 2: espiral contínua; de cima o castelo gira; de lado o horizonte rola
  const tt = 60 + lt, { mR, vR, psi, c } = pair7(tt), cm = tt > 64 ? 'smoke' : 'under';
  let cam;
  if (lt < 4.5) cam = camera(add(c, [0, 95, .01]), sub(c, [0, 400, 0]), 62, 0, [Math.cos(psi * .7), 0, Math.sin(psi * .7)]);
  else { const k = (lt - 4.5) / 2.5, up = rot([0, 1, 0], [0, 0, 1], psi * .9); cam = camera(add(c, [0, -8, 170]), add(c, [0, -10, 0]), 54, 0, up); }
  const skM = skeleton(MELEYS, {}), b1 = toWorld(mR, skM.sp[skM.nl + 4].p), b2 = toWorld(mR, skM.sp[skM.nl + 10].p);
  const fire = (lt > 1.8 && lt < 2.6) || (lt > 4.6 && lt < 5.4);
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .7, .6), neckLift: .2, neckCurve: -.4, headPitch: -.3, headYaw: .4, jaw: .6, reach: 1, grip: 1, tailWave: .5 }, cam, cm, { rider: { who: 'aemond' }, legs: { [-1]: { target: b1, grip: 1 }, [1]: { target: b2, grip: 1 } } }).items];
  const dm = dragon(MELEYS, mR, { ...flapM(C12(lt), 3, .8), neckLift: .6, neckYaw: .6 * Math.sin(lt * 3), headPitch: .5, jaw: fire ? .85 : .5, fire: fire ? 1 : 0, tailWave: .9, arch: Math.sin(lt * 4) }, cam, cm, { rider: { who: 'rhaenys', lean: .1 }, rips: RIPS });
  items.push(...dm.items);
  if (fire) { const m = mouthWorld(MELEYS, dm.sk, mR); const fi = flameItem(cam, m.p, m.d, 26, .5, 6, t); if (fi) items.push(fi); }
  items.push(...castleItems(cam, cm, Lsun(cm)), ...smokeItems(SMOKE, cam, cm, t, { alpha: .8 }), ...cloudItems(CL_LOW, cam, cm, t, { alpha: .7 }));
  compose(g, e, cam, cm, items, { t, deckA: 0, wind: { ang: psi * .7 + Math.PI / 2, n: 60, len: 200, a: .22 }, embers: { n: 40, drift: -40 } });
}
function s7c(t, lt, g, e) {   // do alto da torre: o par despenca sobre a câmera e se separa no último instante
  const cm = 'smoke', split = 68.6, tt = 67 + lt;
  const cam = camera([150, 36, 170], [10, 150, 0], 58, .06);   // contra-plongée amplo ao pé das torres
  let mR, vR;
  if (tt < split) ({ mR, vR } = pair7(tt));
  else {
    const k = tt - split, p0 = pair7(split);
    mR = { p: add(p0.mR.p, [40 * k, 30 * k - 6 * k * k + 0, 30 * k]), ...B3([1, mixn(-1, .3, clamp(k / 1.2)), .6], [0, 1, 0], -.6) };
    vR = { p: add(p0.vR.p, [-50 * k, -60 * k, -70 * k]), ...B3([-.7, -1, -.8], [0, 1, 0], .3) };
  }
  const hit = tt >= split && tt < split + 1.1 / 30;
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .8, .6), neckLift: .2, jaw: .5, reach: tt < split ? 1 : .2, tailWave: .4 }, cam, cm, { rider: { who: 'aemond' }, ...(hit ? SIL : {}) }).items,
    ...dragon(MELEYS, mR, { ...flapM(C12(lt), 3.2, .85), neckLift: .3, headPitch: .3, jaw: .6, tailWave: .7 }, cam, cm, { rider: { who: 'rhaenys', lean: .3 }, rips: RIPS, ...(hit ? SIL : {}) }).items];
  if (hit) { impactFrame(g, e, items, W / 2, H * .35, t, true); return; }
  items.push(...castleItems(cam, cm, Lsun(cm)), ...smokeItems(SMOKE, cam, cm, t, { alpha: .85 }));
  compose(g, e, cam, cm, items, { t, deckA: 0, embers: { n: 50, drift: -30 } });
}
// ========================= CENA 8 — A falsa calmaria (70–80) =========================
const M8 = track([[0, -120, 92, 30], [4.5, -10, 96, 34], [10, 110, 98, 30]]);
function s8a(t, lt, g, e) {   // respiro: Meleys plana ferida entre as torres e a fumaça; pan lenta
  const cm = 'smoke', mp = M8(lt), mR = { p: mp, ...B3(orient(M8, lt), [0, 1, 0], -.1 + .08 * Math.sin(lt)) };
  const irregular = Math.max(0, Math.sin(lt * 2.2)) ** 3;
  const cam = camera([mixn(-70, -25, lt / 4.5), 74, 130], [mixn(-80, -15, lt / 4.5), 90, 10], 50);
  const items = [...dragon(MELEYS, mR, { flap: .15 + .45 * irregular, lag: -.3, fold: .2, flapL: .3 + .2 * irregular, neckLift: .2, headPitch: -.1, headYaw: .3 * Math.sin(lt * .8), tailWave: .2, wavePh: lt }, cam, cm, { rider: { who: 'rhaenys', lean: .3 }, rips: RIPS }).items,
    ...castleItems(cam, cm, Lsun(cm)), ...smokeItems(SMOKE, cam, cm, t, { alpha: .82 })];
  compose(g, e, cam, cm, items, { t, deckA: 0, embers: { n: 70, drift: 25 } });
}
function s8b(t, lt, g, e) {   // Rhaenys procura: olhar em três desenhos a 8 fps, luz de fogo por baixo
  const cm = 'smoke', cam = camera([0, 90, 120], [-100, 120, -200], 44);
  WORLD.draw(g, e, cam, cm, { t, deckA: 0 });
  const it = smokeItems(SMOKE, cam, cm, t, { alpha: .8 }); it.sort((a, b) => b.z - a.z); for (const x of it) x.draw(g, e);
  const k = C8(lt), look = k < 1 ? [-.6, .05] : k < 2 ? [0, .1] : [.6, -.05];
  drawPortrait(g, e, RHAENYS, { x: 540, y: 1020, s: 3.4, cm: PL_FIRE, opt: { expr: 'scan', E: { look }, wind: .3, ph: (Math.floor(t * 8) % 4) / 4, rim: '#ff8a3a', skinRim: '#ff9a50' } });
  embers(g, e, t, { n: 60, drift: 20 });
}
function s8c(t, lt, g, e) {   // uma sombra enorme atravessa a fumaça atrás da torre
  const cm = 'smoke', cam = camera([20, 40, 120], [-10, 90, -60], 52);
  const vp = [mixn(180, -200, lt / 2.5), 120, -170], vR = { p: vp, ...B3([-1, -.05, 0], [0, 1, 0], .1) };
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .4, .4), neckLift: .2, tailWave: .2 }, cam, cm, { opt: { silhouette: '#1a1018' }, rimW: 0 }).items,
    ...castleItems(cam, cm, Lsun(cm)), ...smokeItems(SMOKE_BIG, cam, cm, t, { alpha: .75 })];
  compose(g, e, cam, cm, items, { t, deckA: 0, embers: { n: 50, drift: 20 } });
}
// ========================= CENA 9 — O ataque fatal (80–90) =========================
function shotBite(t, lc, g, e, mode) {   // lc = tempo da coreografia aprovada (mordida em 1,45)
  const cm = 'smoke', tc = C12(lc);
  const mp = [mixn(-52, 18, lc / 2.6), 108 - lc * 2, 18], mR = { p: mp, ...B3([1, -.05, -.05], [0, 1, 0], -.18 + (lc > 1.45 ? .6 : 0)) };
  const bite = lc >= 1.45;
  const mPose0 = { ...flapM(tc, 1.1, .35), fold: .2, neckLift: .15, headPitch: -.05, tailWave: .25, reach: .2 };
  const mPose = bite ? { ...mPose0, flap: .7, lag: .8, neckYaw: .7, neckLift: .45, neckCurve: -.5, headPitch: .5, headYaw: .6, jaw: .9, reach: 1, grip: 0, tailWave: .8 } : mPose0;
  const skM = skeleton(MELEYS, mPose), nk = nodeWorld(skM, mR, skM.nl + skM.nt + 6);
  const rise = sstep(.5, 1.45, lc);
  const vPose = { ...flapV(tc, .6, .5), flap: mixn(.9, -.3, rise), neckLift: mixn(.9, .55, rise), neckCurve: -.3, headPitch: mixn(.2, -.25, rise), headYaw: -.1, jaw: bite ? .22 : mixn(.2, .85, rise), reach: 1, grip: .6 };
  const vR = placeByMouth(VHAGAR, vPose, B3([-.35, 1, mixn(.05, .3, rise)], [0, 0, 1], 0), add(nk.p, [0, mixn(-110, -1.5, rise), mixn(-70, -1, rise)]));
  let cam;
  if (mode.eye) { const ew = eyeWorld(MELEYS, skM, mR, [0, 0, 1]), k = mode.k; cam = camera(add(ew.p, add(mul(ew.n, mixn(4.6, 3.6, k)), add(mul(ew.u, .55), mul(ew.d, -.9)))), add(ew.p, mul(ew.u, .2)), 30, 0, ew.u); }
  else { const pan = mode.pan || 0; cam = camera([mixn(-14, -4, pan) + lc * 7, mixn(78, 84, pan), mixn(118, 106, pan)], [mixn(-12, -4, pan) + lc * 7, mixn(98, 102, pan), 0], 46); }
  const items = [...dragon(MELEYS, mR, mPose, cam, cm, { rider: { who: 'rhaenys', lean: .2 }, rips: RIPS, eyeOpen: mode.eyeOpen ?? 1 }).items,
    ...dragon(VHAGAR, vR, vPose, cam, cm, { rider: { who: 'aemond' } }).items, ...castleItems(cam, cm, Lsun(cm)), ...smokeItems(SMOKE, cam, cm, lc, { alpha: .82 }), ...cloudItems(CL_LOW, cam, cm, lc, { alpha: .8 })];
  compose(g, e, cam, cm, items, { t: mode.still ? lc : t, deckA: 0, embers: mode.still ? null : { n: 70, drift: 25 } });
  if (mode.still) {   // harmony: pintura parada, luz atravessando, só a câmera anda
    const k = mode.pan; g.save(); g.globalCompositeOperation = 'soft-light';
    const gr = g.createLinearGradient(0, H * (1.2 - k * 1.4), W, H * (.6 - k * 1.4)); gr.addColorStop(0, 'rgba(255,200,120,0)'); gr.addColorStop(.5, 'rgba(255,220,150,.75)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
    return { sat: .82, contrast: .35, tint: [1.06, .94, .86], halo: .4 };
  }
  if (lc >= 1.45 && lc < 1.45 + 1.1 / 30) { g.save(); g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff4e8'; g.fillRect(0, 0, W, H); g.restore(); }
  return {};
}
const s9a = (t, lt, g, e) => shotBite(t, Math.min(1.6, lt * .74), g, e, {});
const s9b = (t, lt, g, e) => shotBite(t, 1.6, g, e, { still: true, pan: lt / 4.4 });
const s9c = (t, lt, g, e) => shotBite(t, 1.6, g, e, { eye: true, k: lt / 3.5, eyeOpen: mixn(1, 0, sstep(1.4, 2.9, lt)) });
// ========================= CENA 10 — A queda (90–105) =========================
function s10a(t, lt, g, e) {   // assinatura 3: a câmera cai junto; as torres passam para cima
  const cm = 'smoke', y = 104 - 15 * lt - 3.2 * lt * lt;
  const mp = [70 + lt * 3, y, 60], mR = { p: mp, ...B3([.25, -1, .1], [1, 0, 0], .4 + lt * .25) };   // fora do castelo: as torres passam ao fundo
  const cam = camera([mp[0] + 24, y + 6, 104], [mp[0] - 6, y - 4, 50], 50, .05 * Math.sin(lt));
  const vp = [20, 150 + lt * 18, -30], vR = { p: vp, ...B3([-.4, .6, -.6], [0, 1, 0], 0) };
  const items = [...dragon(MELEYS, mR, { flap: .9, lag: .9, fold: .05, neckLift: -.4, neckYaw: .5, headPitch: -.6, jaw: .5, tailWave: .1, wavePh: lt, reach: .5 }, cam, cm, { rider: { who: 'rhaenys', lean: -.4 }, rips: RIPS, eyeOpen: 0 }).items,
    ...castleItems(cam, cm, Lsun(cm)), ...smokeItems(SMOKE, cam, cm, t, { alpha: .82 })];
  if (lt < 2) items.push(...dragon(VHAGAR, vR, { ...flapV(C12(lt), .5, .6), neckLift: .5, headPitch: .2, jaw: .2 }, cam, cm, { rider: { who: 'aemond' } }).items);
  compose(g, e, cam, cm, items, { t, deckA: 0, embers: { n: 80, drift: 10, size: 1.1 }, wind: { ang: -Math.PI / 2, n: 50, len: 220, a: .18, col: '#ffcaa0' } });
}
function s10b(t, lt, g, e) {   // Rhaenys solta as correias; os olhos fecham; o cabelo sobe
  const cm = 'smoke', cam = camera([0, 60, 100], [0, 200, -100], 44);
  WORLD.draw(g, e, cam, cm, { t, deckA: 0 });
  speedLines(g, Math.floor(t * 24), { ang: -Math.PI / 2, n: 50, a: .3, col: '#ffcaa0' });
  const op = mixn(.6, 0, sstep(.4, 1.6, lt));
  drawPortrait(g, e, RHAENYS, { x: 540, y: 1060, s: 3.6, cm: PL_FIRE, opt: { expr: 'peace', E: { open: op, look: [0, .3] }, wind: -.8, ph: (Math.floor(t * 8) % 4) / 4, rim: '#ff8a3a', skinRim: '#ff9a50' } });
  embers(g, e, t, { n: 70, drift: 10, size: 1.2 });
}
function s10c(t, lt, g, e) {   // a abertura repintada: céu vazio, a coluna de fumaça sobe do castelo, Vhagar vai embora
  const cm = 'smoke', k = smooth(Math.min(1, lt / 7.5));
  const cam = camera([mixn(-235, -220, k), mixn(1600, 1560, k), mixn(480, 470, k)], [mixn(-15, -10, k), mixn(330, 300, k), 0], 50);
  const vp = [mixn(220, 900, lt / 7.5), mixn(700, 820, lt / 7.5), mixn(60, -300, lt / 7.5)], vR = { p: vp, ...B3([1, .12, -.4], [0, 1, 0], .1) };
  const items = [...dragon(VHAGAR, vR, { ...flapV(C12(lt), .38, .45), neckLift: .3 }, cam, cm, { opt: { silhouette: '#1c1220' }, rimW: 0 }).items,
    ...castleItems(cam, cm, Lsun(cm)), ...smokeItems(SMOKE_BIG, cam, cm, t, { alpha: .8 }), ...cloudItems(CL_HIGH, cam, cm, t, { alpha: .9 })];
  compose(g, e, cam, cm, items, { t, embers: { n: 20, drift: 15, size: .8 } });
}

// —— lista de planos (cortes no compasso de 2,5 s ou no tempo) ——
export const SHOTS = [
  [0, 3.2, s1a], [3.2, 6.0, s1b], [6.0, 10, s1c],
  [10, 12.5, s2a], [12.5, 17.5, s2b], [17.5, 20, s2c],
  [20, 22.5, s3a], [22.5, 25, s3b], [25, 27.5, s3c], [27.5, 30, s3d],
  [30, 32, s4a], [32, 34, s4b], [34, 37.5, s4c],
  [37.5, 39.5, s5a], [39.5, 41.5, s5b], [41.5, 44.5, s5c], [44.5, 47.5, s5d],
  [47.5, 53.5, s6a], [53.5, 55.5, s6b], [55.5, 57.5, s6c],
  [57.5, 60, s7a], [60, 67, s7b], [67, 70, s7c],
  [70, 74.5, s8a], [74.5, 77.5, s8b], [77.5, 80, s8c],
  [80, 82.1, s9a], [82.1, 86.5, s9b], [86.5, 90, s9c],
  [90, 95, s10a], [95, 97.5, s10b], [97.5, 105, s10c],
];
export function draw(t, g, e) {
  const s = SHOTS.find(x => t >= x[0] && t < x[1]) || SHOTS[SHOTS.length - 1];
  return s[2](t, t - s[0], g, e) || {};
}
// Instantes importantes compartilhados com o som e o título
export const KEY = { title: 6.2, titleEnd: 10, vhagarRise: 10.2, roarV1: 15.5, scream3: 30.0, silence3: [29.4, 30], dive: 35.2, fireDive: 36.0, burst: 37.6, impact1: 41.5, slam1: 45.53, fire6: 53.9, strike6: 55.0, grab7: 58.5, split7: 68.6, tape: 79.9, silence9: [80, 80.6], bite: 82.0, eyeOut: 88.6, fallStart: 90, ground: 94.4 };
