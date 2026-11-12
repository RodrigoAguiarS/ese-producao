// Amostra de viabilidade do confronto (16,2 s): escala no mesmo plano → mergulho com roll → colisão com quadro de impacto → mordida + harmony.
// Os mesmos rigs, mundo e câmera serão usados no filme; as tomadas finais serão recompostas pela timeline real.
import { W, H, TAU, camera, basis, track, ptrack, add, sub, mul, norm, dot, cross, rot, lerp3, madd, clamp, smooth, sstep, mixn, hashn, project, len } from './m3.js';
import { MELEYS, VHAGAR, dragonDraw, nodeWorld, mouthWorld, placeByMouth, skeleton, eyeWorld } from './dragon.js';
import { makeWorld, CM, cloudField, cloudItems, castleItems, smokeItems, flameItem, speedLines, sunFlare, smearBG, windStreaks, embers, sunScreenDir } from './world.js';
export const DUR = 16.2;
let WORLD = null;
export async function init() { WORLD = makeWorld(); }

const CLOUDS = cloudField(7, -40, -60, 700, 980, 1500, 90, 55);
const CLOUDS_LOW = cloudField(19, 0, 0, 500, 160, 420, 26, 40);
const SMOKE = [{ p: [30, 20, -40], h: 300, r: 8, wind: [.55, .1], seed: 1, n: 50 }, { p: [-60, 4, -90], h: 240, r: 7, wind: [.6, .05], seed: 2, n: 40 }, { p: [80, 6, -140], h: 260, r: 7, wind: [.5, .12], seed: 3, n: 40 }];

const flapV = (t, f = .42, a = .42) => { const ph = TAU * f * t; return { flap: a * Math.sin(ph) + .12, lag: -.55 * Math.cos(ph), fold: .18 + .14 * Math.max(0, -Math.sin(ph)), wavePh: t * 1.4 }; };
const flapM = (t, f = 2.3, a = .62) => { const ph = TAU * f * t; return { flap: a * Math.sin(ph) + .1, lag: -.7 * Math.cos(ph), fold: .12 + .25 * Math.max(0, -Math.sin(ph)), wavePh: t * 4 }; };
const cel = t => Math.floor(t * 12 + 1e-6) / 12;      // poses a 12 fps; raiz e câmera contínuas
const orient = (pt, t, dt = .05) => { const a = pt(t - dt), b = pt(t + dt); return norm(sub(b, a)); };
const B3 = (F, upHint = [0, 1, 0], bank = 0) => { const Fn = norm(F); let R = norm(cross(Fn, upHint)); let U = cross(R, Fn); if (bank) { U = rot(U, Fn, bank); R = rot(R, Fn, bank); } return { F: Fn, U, R }; };

// —— A: escala no mesmo plano de profundidade ——
const vA = track([[0, 70, 1222, -10], [4, -18, 1226, -10], [7.6, -97, 1232, -10], [11, -170, 1236, -10]]);
const mA = track([[0, -110, 1176, -6], [4, 85, 1186, -6]]);
// —— B: Meleys sobe, vira de dorso e mergulha; a câmera vai montada no dorso de Vhagar olhando para cima ——
const mB = track([[0, 60, 1380, 30], [1.0, 30, 1440, 10], [1.6, -10, 1425, -6], [2.3, -50, 1335, -10], [3.0, -88, 1272, -14], [3.6, -132, 1262, -10]]);
const bankB = track([[0, 0], [1.0, .25], [1.6, Math.PI], [2.3, Math.PI * 1.5], [3.0, TAU], [3.6, TAU]]);
export function draw(t, g, e) {
  const shots = [[0, 4, A], [4, 7.6, B], [7.6, 11.8, C], [11.8, 16.2, D]];
  const s = shots.find(x => t >= x[0] && t < x[1]) || shots[3];
  return s[2](t, t - s[0], g, e);
}
// Camadas na ordem do estilo: plate (com smear) → cels ordenados por profundidade → luz (flare) → atmosfera (vento, brasas)
function compose(g, e, cam, cmName, items, o = {}) {
  WORLD.draw(g, e, cam, cmName, { t: o.t || 0, deckA: o.deckA ?? 1 });
  if (o.smear) smearBG(g, o.smear[0], o.smear[1]);
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.draw(g, e);
  if (o.flare) sunFlare(e, g, cam, cmName, o.flare);
  if (o.wind) windStreaks(g, o.t || 0, o.wind.ang, o.wind);
  if (o.embers) embers(g, e, o.t || 0, o.embers);
}
const Lsun = cm => norm(CM[cm].sun);
const dragon = (def, root, pose, cam, cm, st = {}) => { const sd = sunScreenDir(cam, cm); return dragonDraw(def, { root, pose, tc: st.tc ?? 0, rider: st.rider, legs: st.legs, rips: st.rips, eyeOpen: st.eyeOpen }, cam, Lsun(cm), CM[cm], { rimShift: [sd[0] * 3.2, sd[1] * 3.2], rimCol: CM[cm].rim, ...(st.opt || {}) }); };

function A(t, lt, g, e) {
  const cm = 'high', tc = cel(t);
  const vp = vA(t), mp = mA(lt);
  const vR = { p: vp, ...B3([-1, .08, 0], [0, 1, 0], -.04) };
  const mR = { p: mp, ...B3(orient(mA, lt), [0, 1, 0], -.22 + .1 * Math.sin(lt * 2)) };
  const cam = camera([mixn(28, 6, smooth(lt / 4)), 1168, mixn(300, 262, smooth(lt / 4))], [mixn(22, -6, lt / 4), 1196, -10], 50);
  const items = [];
  items.push(...dragon(VHAGAR, vR, { ...flapV(cel(lt)), neckLift: .28, neckCurve: -.06, headPitch: -.2, headYaw: -.12, tailWave: .1, reach: .1, jaw: 0 }, cam, cm, { rider: { who: 'aemond' } }).items);
  items.push(...dragon(MELEYS, mR, { ...flapM(cel(lt)), neckLift: .22, headPitch: -.06, tailWave: .2, reach: 0 }, cam, cm, { rider: { who: 'rhaenys' } }).items);
  items.push(...cloudItems(CLOUDS, cam, cm, t));
  compose(g, e, cam, cm, items, { t, smear: [-9, 0], flare: 1, wind: { ang: Math.PI * 1.03, n: 60, len: 160, a: .22 } });
  return {};
}
function B(t, lt, g, e) {
  const cm = 'high';
  const vp = vA(t), vR = { p: vp, ...B3([-1, .05, 0], [0, 1, 0], .02) };
  const mp = mB(lt), F = orient(mB, lt, .06), bank = bankB(lt);
  const mR = { p: mp, ...B3(F, [0, 1, 0], bank) };
  let cam;
  if (lt < 1.6) {   // B1: travelling lateral que rola junto (horizonte gira até ela ficar de dorso)
    const U2 = norm(add([0, 1, 0], mul(mR.U, .9)));
    cam = camera(add(mp, [8, -10, 62]), add(mp, [-6, -2, 0]), 46, 0, U2);
  } else {          // B2: câmera presa ao dorso de Vhagar, olhando para o mergulho; ela passa por cima e cospe fogo
    const cp = add(vp, add(mul(vR.F, -26), add(mul(vR.U, 17.5), mul(vR.R, -4))));
    const look = lerp3(add(vp, add(mul(vR.F, 70), mul(vR.U, 38))), mp, mixn(.62, .3, sstep(2.4, 3.0, lt)));   // segue o mergulho; o dorso de Vhagar fica no primeiro plano
    cam = camera(cp, look, 76, 0, norm([-.4, .1, -1]));
  }
  const fire = lt > 2.75;
  const items = [];
  items.push(...dragon(VHAGAR, vR, { ...flapV(cel(t)), neckLift: .25, headPitch: -.15, tailWave: .12, reach: .1, headYaw: lt > 2.8 ? .4 : 0, jaw: lt > 3 ? .5 : 0 }, cam, cm, { rider: { who: 'aemond' } }).items);
  const dm = dragon(MELEYS, mR, { ...flapM(cel(lt), 2.6, lt > 1.6 && lt < 2.6 ? .15 : .55), fold: lt > 1.7 && lt < 2.6 ? .55 : .15, neckLift: .1, headPitch: -.15, jaw: fire ? .75 : .1, fire: lt > 2.5 ? 1 : 0, tailWave: .3 }, cam, cm, { rider: { who: 'rhaenys', lean: .7 } });
  items.push(...dm.items);
  if (fire) { const m = mouthWorld(MELEYS, dm.sk, mR); const fi = flameItem(cam, m.p, norm(add(m.d, [0, -.25, 0])), 34 * clamp((lt - 2.75) / .3), .6, 6, t); if (fi) items.push(fi); }
  items.push(...cloudItems(CLOUDS, cam, cm, t));
  compose(g, e, cam, cm, items, { t, smear: lt < 1.6 ? [-12, 4] : null, flare: .9, wind: lt < 1.6 ? { ang: Math.PI * .96, n: 70, len: 200, a: .25 } : null });
  if (lt > 1.6 && lt < 2.9) { const q = project(cam, mp); if (q) speedLines(g, Math.floor(t * 12), { type: 'radial', cx: q[0], cy: q[1], n: 60, a: .3, col: '#fff6e0', r0: 260 }); }
  return {};
}
// —— C: colisão ——
const vC = track([[0, 48, 1176, -10], [1.0, 10, 1186, -10], [1.4, 16, 1190, -10], [2.6, 8, 1184, -10], [4.2, 0, 1176, -12]]);
const mC = track([[0, -95, 1196, -6], [1.0, -16, 1190, -6], [1.3, -27, 1203, -6], [2.6, -18, 1196, -4], [3.15, -22, 1200, -4], [4.2, -70, 1150, 8]]);
function C(t, lt, g, e) {
  const cm = 'high', tc = cel(lt);
  const hit = lt >= 1.0 && lt < 1.0 + 2 / 30;           // 2 quadros de impacto
  const slam = lt >= 3.15 && lt < 3.15 + 2 / 30;
  const vp = vC(lt), mp = mC(lt);
  const rear = sstep(.2, 1.0, lt) * (1 - sstep(2.8, 3.6, lt) * .5);
  const vR = { p: vp, ...B3([-1, .1 + rear * .45, 0], [0, 1, 0], 0) };
  const spin = sstep(3.15, 4.2, lt) * TAU * .6;
  const mR = { p: mp, ...B3(lt < 3.2 ? [1, -.04 + .1 * Math.sin(lt * 3), 0] : orient(mC, lt), [0, 1, 0], lt < 1 ? .1 : lt < 3.2 ? .35 * Math.sin(lt * 5) : spin) };
  let cam, close = lt >= 1.0 + 2 / 30 && lt < 2.6;
  const shake = (k, f) => [Math.sin(t * 61) * k * f, Math.sin(t * 47 + 1) * k * f, 0];
  if (close) {   // enquadrado pelo ponto de contato real: cabeça de Meleys × pescoço de Vhagar
    const k = Math.exp(-(lt - 1.07) * 3) * 1.6;
    const sv = skeleton(VHAGAR, { neckLift: .25 + rear * .25, neckCurve: -.2 * rear });
    const nkL = sv.sp[sv.nl + sv.nt + 9].p, nkW = add(vR.p, add(add(mul(vR.F, nkL[0]), mul(vR.U, nkL[1])), mul(vR.R, nkL[2])));
    const tgt = lerp3(nkW, add(mp, [6, 2, 0]), .45);
    cam = camera(add(add(tgt, [-14, -6, 66]), shake(k, 1)), add(tgt, shake(k, .6)), 40, .06 * Math.sin(t * 23) * k);
  } else if (lt < 1.0) cam = camera([mixn(-30, -4, lt), 1168, 230], [mixn(-30, -2, lt), 1190, -8], 48);
  else {   // golpe de asa: a câmera é empurrada para trás pela onda
    const k = Math.exp(-Math.max(0, lt - 3.15) * 3.5) * (lt > 3.15 ? 3 : 0);
    cam = camera(add([-12, 1170, mixn(200, 270, sstep(3.15, 3.8, lt))], shake(k, 1)), [-12, 1182, -8], 50);
  }
  // patas de Meleys arranhando o pescoço de Vhagar; patas de Vhagar abertas
  const skV = skeleton(VHAGAR, { neckLift: .25 + rear * .25 });
  let vPose = { ...flapV(cel(lt), .5, .3), flapR: lt > 2.9 && lt < 3.35 ? mixn(.9, -.7, sstep(2.9, 3.3, lt)) : null, foldR: lt > 2.9 && lt < 3.35 ? .05 : null, neckLift: .25 + rear * .25, neckCurve: -.2 * rear, headPitch: -.1 - rear * .2, headYaw: close ? .25 : 0, jaw: lt > .6 && lt < 2.4 ? .45 + .3 * Math.sin(tc * 9) : .1, reach: .5 + rear * .5, grip: .4, tailWave: .2 };
  const items = [];
  const wr = Math.sin(tc * 7.3), wr2 = Math.sin(tc * 5.1 + 1);
  const mPose = { ...flapM(cel(lt), 3, lt > 1 && lt < 3 ? .8 : .5), neckLift: .2 + .25 * wr2, neckYaw: close ? .35 * wr : 0, headPitch: -.2 + .2 * wr, headYaw: -.2 - .25 * wr2, jaw: lt > 1.6 && lt < 2.5 ? .8 : .3 + .3 * Math.max(0, wr), fire: lt > 1.5 && lt < 2.5 ? 1 : 0, reach: 1, grip: lt > 1.1 && lt < 2.7 ? .9 : .3, tailWave: .7, tailYaw: -.4 * wr, arch: wr2 };
  if (close) { vPose = { ...vPose, headYaw: .25 + .35 * Math.max(0, Math.sin(tc * 4.2)), jaw: .3 + .55 * Math.max(0, Math.sin(tc * 4.2 + .8)), fire: lt > 2.0 && lt < 2.6 ? 1 : 0 }; }
  const dv = dragon(VHAGAR, vR, vPose, cam, cm, { rider: { who: 'aemond' }, opt: hit || slam ? { silhouette: '#ffffff' } : {} });
  const nk = nodeWorld(dv.sk, vR, dv.sk.nl + dv.sk.nt + 5);
  const legT = lt > 1.0 && lt < 2.7 ? { [-1]: { target: add(nk.p, mul(nk.s, -nk.r * .9)), grip: 1 }, [1]: { target: add(nk.p, add(mul(nk.s, nk.r * .5), mul(nk.u, nk.r * .6))), grip: 1 } } : null;
  const dm = dragon(MELEYS, mR, mPose, cam, cm, { rider: { who: 'rhaenys', lean: .6 }, legs: legT, opt: hit || slam ? { silhouette: '#ffffff' } : {} });
  items.push(...dv.items, ...dm.items);
  if (lt > 1.6 && lt < 2.5 && !hit) { const m = mouthWorld(MELEYS, dm.sk, mR); const fi = flameItem(cam, m.p, m.d, 14, .4, 4, t); if (fi) items.push(fi); }
  if (lt > 2.0 && lt < 2.6 && !hit) { const m = mouthWorld(VHAGAR, dv.sk, vR); const fi = flameItem(cam, m.p, m.d, 40, 1.5, 14, t + 3); if (fi) items.push(fi); }
  if (hit || slam) {   // quadro de impacto: silhueta branca sobre vermelho, linhas radiais
    g.fillStyle = slam ? '#1b1030' : '#c8161e'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
    const c = project(cam, nk.p) || [W / 2, H / 2];
    speedLines(g, Math.floor(t * 30), { type: 'radial', cx: c[0], cy: c[1], n: 140, a: .9, col: slam ? '#ff3a6a' : '#1a0508' });
    items.sort((a, b) => b.z - a.z); for (const it of items) it.draw(g, null);
    return { bloom: .2 };
  }
  items.push(...cloudItems(CLOUDS, cam, cm, t));
  compose(g, e, cam, cm, items, { t, flare: close ? .5 : .8, wind: { ang: Math.PI * 1.08, n: 50, len: 150, a: .2 } });
  if (lt >= 1.07 && lt < 1.5) speedLines(g, Math.floor(t * 12), { type: 'radial', cx: W / 2, cy: H * .48, n: 70, a: .35 * (1 - (lt - 1.07) / .43), col: '#fff8e8', r0: 380 });
  return {};
}
// —— D: mordida no pescoço, saindo de trás da torre de menagem ——
function D(t, lt, g, e) {
  const cm = 'smoke';
  const freeze = 1.62, still = lt >= freeze && lt < 3.25;
  const lc = still ? freeze : lt, tc = cel(lc);
  const mp = [mixn(-52, 18, lc / 2.6), 108 - lc * 2, 18], mR = { p: mp, ...B3([1, -.05, -.05], [0, 1, 0], -.18 + (lc > 1.45 ? .6 : 0)) };
  const rips = [{ side: -1, panel: 1, a: .25, b: .7, size: 1.8, rot: .5 }, { side: -1, panel: 2, a: .3, b: .75, size: 1.2, rot: 1.2 }];
  let cam;
  if (lt < 3.25) {   // perfil: Meleys atravessa da esquerda; a torre de menagem fica à frente de Vhagar
    const pan = still ? (lt - freeze) / (3.25 - freeze) : 0;
    cam = camera([mixn(-14, -4, pan) + lc * 7, mixn(78, 84, pan), mixn(118, 106, pan)], [mixn(-12, -4, pan) + lc * 7, mixn(98, 102, pan), 0], 46);
  }
  const mPose0 = { ...flapM(tc, 1.1, .35), fold: .2, neckLift: .15, headPitch: -.05, tailWave: .25, reach: .2 };
  const items = [];
  const bite = lc >= 1.45;
  const mPose = bite ? { ...mPose0, flap: .7, lag: .8, neckYaw: .7, neckLift: .45, neckCurve: -.5, headPitch: .5, headYaw: .6, jaw: .9, reach: 1, grip: 0, tailWave: .8 } : mPose0;
  const eyeOpen = lt < 3.25 ? 1 : mixn(1, 0, sstep(3.5, 4.2, lt));
  const dm = dragon(MELEYS, mR, mPose, cam || camera([0, 0, 1], [0, 0, 0]), cm, { rider: { who: 'rhaenys', lean: .2 }, rips, eyeOpen });
  // Vhagar sobe de trás do castelo e a boca encontra o pescoço de Meleys
  const nk = nodeWorld(dm.sk, mR, dm.sk.nl + dm.sk.nt + 6);
  const rise = sstep(.5, 1.45, lc);
  const vPose = { ...flapV(tc, .6, .5), flap: mixn(.9, -.3, rise), neckLift: mixn(.9, .55, rise), neckCurve: -.3, headPitch: mixn(.2, -.25, rise), headYaw: -.1, jaw: bite ? .22 : mixn(.2, .85, rise), reach: 1, grip: .6 };
  const vB = B3([-.35, 1, mixn(.05, .3, rise)], [0, 0, 1], 0);   // sobe de trás e de baixo, cabeça apontada para a garganta
  let vR = placeByMouth(VHAGAR, vPose, vB, add(nk.p, [0, mixn(-110, -1.5, rise), mixn(-70, -1, rise)]));
  if (lt >= 3.25) {   // XCU do olho apagando
    const ew = eyeWorld(MELEYS, dm.sk, mR, [0, 0, 1]);   // olho do lado oposto ao de Vhagar
    const k = (lt - 3.25) / 1.15;
    cam = camera(add(ew.p, add(mul(ew.n, mixn(4.6, 3.6, k)), add(mul(ew.u, .55), mul(ew.d, -.9)))), add(ew.p, mul(ew.u, .2)), 30, 0, ew.u);
  }
  const dmv = dragon(MELEYS, mR, mPose, cam, cm, { rider: { who: 'rhaenys', lean: .2 }, rips, eyeOpen });
  items.push(...dmv.items);
  items.push(...dragon(VHAGAR, vR, vPose, cam, cm, { rider: { who: 'aemond' } }).items);
  items.push(...castleItems(cam, cm, Lsun(cm)));
  items.push(...smokeItems(SMOKE, cam, cm, lc, { alpha: .82 }));
  items.push(...cloudItems(CLOUDS_LOW, cam, cm, lc, { alpha: .8 }));
  compose(g, e, cam, cm, items, { t: lc, deckA: 0, embers: { n: 70, drift: 25 } });
  if (still) {   // harmony: luz pintada atravessando o cel parado + linhas de tensão
    const k = (lt - freeze) / (3.25 - freeze);
    g.save(); g.globalCompositeOperation = 'soft-light';
    const gr = g.createLinearGradient(0, H * (1.2 - k * 1.4), W, H * (.6 - k * 1.4)); gr.addColorStop(0, 'rgba(255,200,120,0)'); gr.addColorStop(.5, 'rgba(255,220,150,.75)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
    return { sat: .82, contrast: .35, tint: [1.06, .94, .86], halo: .4 };
  }
  if (lt >= 1.45 && lt < 1.45 + 2 / 30) { g.fillStyle = '#fff4e8'; g.globalCompositeOperation = 'difference'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  return {};
}
