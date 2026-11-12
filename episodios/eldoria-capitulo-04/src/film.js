// film.js — direção do Capítulo 4: cenas, câmera, interface (ficha, marcadores de alvo, grupo com HP/MP), batalha em corte vertical,
// eventos de som (EV) e textos visíveis (TEXTS). As falas (narrador e personagens) vêm da timeline; a animação não depende do texto.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, RGB, PROTECT, lutFrom, whiten, makeOut, mosaic, swirl, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { frame, dialog, message, menu, slide, SKIN, cursor } from './serie/ui.js';
import { portrait, POSE, lerpPose } from './serie/chars.js';
import { hero, heroFront, POSE2, arrow } from './serie/grupo.js';
import { iros, irosFront, irosPortrait, EXPR3, POSE3, fenda } from './serie/ceu.js';
import { thessa, thessaFront, thessaPortrait, POSE4, EXPR4, shieldSprite, silverGlow, silverCurtain, vine, sapArrow, guard, tiny4, rasgadoClimb, partyWin4, statCard, emberClose } from './serie/muralha.js';
import { rasgado } from './serie/chars.js';
import * as Wd from './world.js';

const QS = new URLSearchParams(location.search), SB = QS.has('sb');   // ?sb=1: storyboard com a timeline provisória (antes das tomadas reais)
const T_ = await (await fetch(SB ? 'storyboard/timeline-provisoria.json' : 'timeline.json')).json();
const cfg = await (await fetch(SB ? 'storyboard/outro-provisorio.json' : 'outro.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c'));
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => { const k = SC.findIndex(([a, b]) => t >= a && t < b); return k < 0 ? SC.length - 1 : k; };
const shakeAt = (t, hits, amp = 1) => { for (const h of hits) { const k = Math.floor((t - h) * 30); if (k >= 0 && k < 8) return Math.round([3, -3, 2, -2, 1, -1, 0, 0][k] * amp); } return 0; };
function shiftFB(dx, dy) { if (!dx && !dy) return; const s = fb.d.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = clamp(x - dx, 0, W - 1), sy = clamp(y - dy, 0, H - 1); fb.d[y * W + x] = s[sy * W + sx]; } }
const tint = (q, rgb) => lutFrom(i => PROTECT.has(i) ? RGB[i] : RGB[i].map((v, k) => v + (rgb[k] - v) * q));
const NIGHT = [0, 1, 2, 3, 4].map(n => tint(n * .1, [12, 16, 48]));
const EMBERS = [0, 1, 2, 3, 4].map(n => tint(n * .05, [40, 20, 60]));   // o adarve escurece por degraus a cada braseiro apagado

// —— máscara de UI e textos visíveis (readcheck) ——
let UI = [], TX = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const inUI = (x, y) => { for (const r of UI) if (x >= r[0] && y >= r[1] && x < r[2] && y < r[3]) return true; return false; };
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 46) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }

// —— legendas = caixa de diálogo: narração sem retrato; personagens com retrato (Thessa na moldura de pedra; fora de quadro em silhueta) ——
const BOX = { x: 8, w: 164, bottom: 236 };
const EXPR_OF = { thessa1: 'ordem', thessa2: 'firme', kael1: 'decidido', thessa3: 'firme', thessa4: 'contida', kael2: 'preocupado', thessa5: 'desvia',
  iros1: EXPR3.agitado, iros2: EXPR3.agitado, thessa6: 'ordem', iros3: 'decidido', iros4: 'espanto', nara1: { brow: .6, eye: .5, mouth: 'flat' }, thessa7: 'decidida' };
function face(c) { const e = EXPR_OF[c.id] || 'neutro';
  if (c.speaker === 'thessa') return (f, x, y) => thessaPortrait(f, x, y, e, 32, { silhouette: c.offscreen });
  if (c.speaker === 'iros') return (f, x, y) => irosPortrait(f, x, y, e);
  return (f, x, y) => portrait(f, x, y, c.speaker, e); }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 14, 40);
  if (c.speaker === 'narrador') { const lines = wrap(c.text, BOX.w - 14).length, h = lines * LINE + 11, y = BOX.bottom - h;
    dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps }); mark(BOX.x, y, BOX.w, h); return; }
  const y = BOX.bottom - 44; dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: c.text, t0: c.t0, cps, portrait: face(c), skin: c.speaker === 'thessa' ? SKIN.stone : SKIN.blue }); mark(BOX.x, y, BOX.w, 44);
}
// —— eventos de som (consumidos por tools/make_audio.py) ——
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });
for (const c of T_.cues) if (c.speaker !== 'narrador') { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 14, 40); for (let i = 0; i < c.text.length; i += 2) if (c.text[i] !== ' ') ev('textblip', c.t0 + i / cps, { who: c.speaker }); }
const tmpP = new FB(70, 70);
function portraitMap(x, y, who, expr, size, map, flip) {   // retrato grande com tabela (o personagem que não fala fica um degrau mais escuro)
  if (who === 'thessa') return thessaPortrait(fb, x, y, expr, size, { flip, map });
  tmpP.d.fill(T); portrait(tmpP, 1, 1, who, expr, size); const Q = new FB(70, 70); Q.blit(tmpP, 0, 0, flip ? true : false);
  fb.blit(flip ? Q : tmpP, x - 1 - (flip ? 70 - size - 2 : 0), y - 1, false, map);
}

// ========== CENA 1: a estrada vermelha (0–9) — aproximação frontal pelo desfiladeiro ==========
const WALK1 = [.2, 7.5], LANES = { iros: -.15, nara: .55, kael: -.75 }, LAG = { iros: 0, nara: .08, kael: .15 }, POINT1 = [6.7, 8.6];
function s1(t) {
  Wd.canyon(fb, t);
  const q = lin(...WALK1, t), who = ['kael', 'nara', 'iros'].map(w => ({ w, z: clamp(Math.pow(q, 1.15) * 1.08 - LAG[w], 0, 1) })).sort((a, b) => a.z - b.z);
  for (const { w, z } of who) { const x = Wd.roadX(z, LANES[w]), y = Wd.roadY(z), bob = z < 1 && q < 1 ? step(t + LAG[w], 8) % 2 : 0;
    if (y < 167) { const r = tiny4(fb, x, y, w, step(t + LAG[w], 6), { ember: w === 'kael' }); continue; }
    const sw = z < 1 && q < 1 ? (step(t + LAG[w], 8) % 2 ? .35 : -.15) : .15;
    if (w === 'iros') { const pt = t >= POINT1[0] && t < POINT1[1]; irosFront(fb, x, y - bob, 'front', { arms: pt ? [.15, 2.5] : [.15 + sw, .15 - sw], el: pt ? [.15, .05] : [.15, .15], t }); }
    else heroFront(fb, x, y - bob, w, 'front', { arms: [.15 + sw, .15 - sw], bowOn: w === 'nara' ? 1 : 0 }); }
  Wd.dust(fb, t);
  return { lut: LUT.full };
}
ev('hotwind', 0, { d: 9 }); for (let x = .3; x < 7.5; x += .28) ev('step', +x.toFixed(3), { surf: 'gravel', v: .25 + lin(.3, 7.5, x) * .6 }); ev('astrolabe', POINT1[0]); ev('lock', POINT1[0] + .25, { n: 1 });

// ========== CENA 2: Pedrarrubra (9–19) — inclinação para baixo pela torre do portão; título ==========
const TILT2 = [9.2, 14.3], TITLE2 = [14.4, 18.75];
function s2(t) {
  const off = Math.round(lerp(0, 290, eio(lin(...TILT2, t)))); Wd.gateTower(fb, t, off);
  [['iros', 80], ['nara', 90], ['kael', 100]].forEach(([w, x], i) => tiny4(fb, x, 476 - off, w, 0, { ember: w === 'kael' }));
  const v = Math.min(lin(TITLE2[0], TITLE2[0] + .4, t), 1 - lin(TITLE2[1] - .4, TITLE2[1], t));
  if (v > 0) { const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
    const s = 'A MURALHA', w = measure(s) * 2; bigText(fb, s, Math.round(90 - w / 2), 50, 2, rows, C.ink, vis);
    const c = 'CAPÍTULO 4', x = Math.round(90 - measure(c) / 2), y = 76; const tmp = new FB(180, 320); text(tmp, c, x, y, C.pale, null);
    for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(c) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
    if (v >= 1) { say('titulo', 'A MURALHA', 10, 44, 160, 26); say('capitulo', 'CAPÍTULO 4', 10, 71, 160, 14); } }
  return { lut: LUT.full };
}
ev('highwind', 9, { d: 10 }); ev('banners', 9, { d: 10 }); ev('shimmer', TITLE2[0]); ev('bell', 18.2, { n: 2, every: .9 });

// ========== CENA 3: o alerta (19–27) — rolagem pelo adarve; os braseiros se apagam ==========
const OUT3 = [22.4, 23.6, 24.8, 26.0], SCROLL3 = [19.0, 25.4];
function s3(t) {
  const camX = Math.round(lerp(0, 200, eio(lin(...SCROLL3, t)))), lit = OUT3.map(o => t < o ? 1 : Math.max(0, 1 - (t - o) / .25));
  Wd.rampart(fb, t, camX, lit);
  Wd.RAMP3.braziers.forEach((bx, i) => { const o = OUT3[i], gx = Math.round(lerp(bx - 46, bx - 13, lin(o - 1.6, o - .45, t))) - camX;
    const p = t < o - .45 ? POSE.run(step(t, 12)) : t < o + .2 ? lerpPose(POSE.idle, POSE.reach, Math.sin(lin(o - .45, o + .2, t) * Math.PI)) : POSE.idle;
    guard(fb, gx, Wd.RAMP3.floor, p, false, { spear: 2.95 });
    if (t > o - .3 && t < o) { const q = lin(o - .3, o, t); for (let k = 0; k < 6; k++) fb.px(Math.round(lerp(gx + 6, bx - camX, q) + (hash(k, i) - .5) * 4), Math.round(Wd.RAMP3.floor - 20 + q * 6 - Math.sin(q * Math.PI) * 6 + hash(k, i + 9) * 3), C.sand); }
    Wd.steam(fb, bx - camX, Wd.RAMP3.floor - 12, lin(o, o + 1.3, t), i); });
  const n = OUT3.filter(o => t >= o).length;
  return { lut: EMBERS[n] };
}
for (let x = 19.0; x < 23.6; x += .9) ev('bell', +x.toFixed(3), { n: 1 }); ev('wallwind', 19, { d: 8 }); OUT3.forEach((o, i) => { ev('sand', o - .3); ev('hiss', o, { d: 1.2 }); ev('fireout', o, { n: i }); for (let x = o - 1.6; x < o - .45; x += .16) ev('step', +x.toFixed(3), { surf: 'stone', v: .45 }); });
ev('fire', 19, { d: OUT3[3] - 19 }); ev('silence', OUT3[3], { d: .5 });

// ========== CENA 4: Thessa (27–39) — escada, contra-plongée; a lança barra o caminho; ficha de personagem ==========
const BAR4 = 27.35, CARD4 = [27.5, 30.6], OPEN4 = 37.1, GLOVE4 = [33.3, 34.2];
function s4(t) {
  Wd.stairs(fb, t);
  const up = lin(27.0, 28.3, t), kk = lerp(5, 2, up), nk = lerp(7, 4, up), ik = lerp(9, 6, up);
  const at = k => { const a = Wd.STEP(Math.floor(k)), b = Wd.STEP(Math.ceil(k)), f = k - Math.floor(k); return [Math.round(lerp(a[0], b[0], f)), Math.round(lerp(a[1], b[1], f))]; };
  const moving = up < 1, wp = POSE3.climb(step(t, 10));
  const [ix, iy] = at(ik), [nx, ny] = at(nk), [kx, ky] = at(kk);
  iros(fb, ix, iy, moving ? wp : POSE.lookUp, false, { t });
  hero(fb, nx, ny, 'nara', moving ? wp : POSE2.bowIdle, false, { bowOn: 1 });
  const kp = moving ? wp : t > GLOVE4[0] && t < GLOVE4[1] ? lerpPose(POSE.lookUp, POSE2.gripGlove, Math.sin(lin(...GLOVE4, t) * Math.PI)) : POSE.lookUp;
  hero(fb, kx, ky, 'kael', kp, false, {});
  // Thessa no patamar, virada para a escada; a lança desce e barra o caminho; depois se ergue
  const la = t < BAR4 ? lerp(3.0, 1.57, 0) : t < BAR4 + .25 ? lerp(3.0, 1.57, eo(lin(BAR4, BAR4 + .25, t))) : t < OPEN4 ? 1.57 : lerp(1.57, 3.0, eo(lin(OPEN4, OPEN4 + .35, t)));
  const tp = t < BAR4 ? POSE.idle : t < OPEN4 + .35 ? POSE4.bar : POSE.idle;
  thessa(fb, 132, 130, tp, true, { shield: 'back', lance: t < BAR4 ? 3.0 : la, lanceHand: t < BAR4 ? 1 : 0, len: 22, glint: t > BAR4 && t < BAR4 + .6 });
  const cx = slide(t, CARD4[0], CARD4[1], -110, 8); if (cx !== null) { statCard(fb, t, cx, 44); mark(cx, 44, 104, 58); if (cx === 8 && t < CARD4[1]) say('ficha', 'THESSA ESCUDEIRA', 8, 44, 104, 58); }
  return { lut: LUT.full };
}
for (let x = 27.0; x < 28.3; x += .2) ev('step', +x.toFixed(3), { surf: 'stone', v: .5 }); ev('whoosh', BAR4); ev('clang', BAR4 + .25); ev('window', CARD4[0]); ev('glove', GLOVE4[0] + .3); ev('lancelift', OPEN4); ev('wallwind', 27, { d: 12, v: .6 });

// ========== CENA 5: ela reconhece Ignira (39–48) — close da brasa → mosaico → retratos frente a frente ==========
const MZ5 = [40.45, 40.95];
function s5(t) {
  const mid = (MZ5[0] + MZ5[1]) / 2;
  if (t < mid) { Wd.sky(fb, 0, H, 'poente'); const e = .2 + .8 * ss(39.3, 39.9, t) * (.75 + .25 * Math.sin(t * 9)); emberClose(fb, 104, 150, e, t);
    const mz = t > MZ5[0] ? Math.round(lin(MZ5[0], mid, t) * 12) : 0; return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 104, 150) : null }; }
  Wd.dusk5(fb, t);
  const c = T_.cues.find(c => t >= c.t0 && t < c.t1), sp = c ? c.speaker : null;
  const tExpr = t < 45.8 ? 'contida' : 'desvia', kExpr = t < 42.35 ? 'neutro' : t < 45.8 ? 'preocupado' : 'neutro';
  frame(fb, 6, 58, 76, 76); portraitMap(12, 64, 'kael', kExpr, 64, sp === 'kael' || !sp ? null : DARK, false);
  frame(fb, 98, 104, 76, 76); portraitMap(104, 110, 'thessa', EXPR4[tExpr], 64, sp === 'thessa' || !sp ? null : DARK, tExpr !== 'desvia');
  // a brasa de Ignira ainda brilha no canto do quadro de Kael (o ouro protegido, um ponto)
  if (step(t, 3) % 3) fb.px(70, 122, C.goldL);
  const mz = t < MZ5[1] ? Math.round((1 - lin(mid, MZ5[1], t)) * 12) : 0;
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 104, 150) : null };
}
ev('ember', 39.25); ev('ember', 39.75); ev('mosaic', MZ5[0]); ev('heartbeat', 40.9, { n: 2 }); ev('heartbeat', 45.9, { n: 2 }); ev('lowwind', 39, { d: 9 });

// ========== CENA 6: a luz vermelha (48–56) — plongée do alto das ameias; Iros marca os pontos ==========
const MARK6 = [52.2, 52.6, 53.0], RED6 = [48.4, 55.0], SIL6 = [55.0, 55.5], RIFT6 = 55.5;
function s6(t) {
  const red = ss(...RED6, t), len = lerp(26, 70, lin(48, 56, t));
  Wd.plain(fb, t, red, len);
  Wd.MARKS.forEach(([x, y], i) => { if (t >= MARK6[i]) Wd.target(fb, x, y, t, 1); if (t >= RIFT6 && i === 1) { const k = lin(RIFT6, RIFT6 + .5, t); fenda(fb, x, y + 2, 10, t, k, 3); } });
  const tgt = Wd.MARKS[clamp(MARK6.filter(m => t >= m - .2).length - 1, 0, 2)], ang = Math.atan2(tgt[1] - 176, tgt[0] - 28);
  Wd.irosArm(fb, 28, 178, t, ang);
  return { lut: LUT.full };
}
ev('drone', 48, { d: SIL6[0] - 48 }); [49.6, 51.0, 52.4, 53.8].forEach((x, i) => ev('bitdrop', x, { n: i + 1 })); ev('astrolabe', 51.7); MARK6.forEach(x => ev('marker', x)); ev('silence', SIL6[0], { d: SIL6[1] - SIL6[0] }); ev('riftcrack', RIFT6);

// ========== CENA 7: o ataque (56–64) — a face da muralha vista de baixo; fendas; Rasgados escalam; redemoinho ==========
const RIFT7 = [56.15, 56.45, 56.75], RISE7 = [56.9, 57.3, 57.7, 58.3], SW7 = [62.9, 64.0], SHIELD7 = 60.9;
const CL7 = [{ x: 40, s: 24, seed: 2 }, { x: 92, s: 14, seed: 3 }, { x: 140, s: 24, seed: 4 }, { x: 92, s: 24, seed: 5 }];
function s7(t) {
  Wd.faceDusk(fb, t, 1);
  // defensores no alto (figuras pequenas) e Thessa erguendo o escudo
  [12, 44, 128, 160].forEach((x, i) => tiny4(fb, x, Wd.FACE.top - 1, 'guarda', step(t + i * .3, 3) % 2));
  tiny4(fb, 88, Wd.FACE.top - 1, 'thessa', 0); if (t > SHIELD7) silverGlow(fb, 86, Wd.FACE.top - 8, 4, ss(SHIELD7, SHIELD7 + .3, t), t);
  RIFT7.forEach((r, i) => fenda(fb, [40, 92, 140][i], Wd.FACE.ground, 26, t, eo(lin(r, r + .5, t)), i));
  CL7.forEach((e, i) => { const r = lin(RISE7[i], RISE7[i] + .8, t); if (r <= 0) return;
    const climb = Math.max(0, t - RISE7[i] - .8), yb = Wd.FACE.ground - eo(r) * 6 - climb * (11 + i * 2);
    if (r < 1) { fb.setClip(0, 0, W, Wd.FACE.ground + 1); rasgado(fb, e.x, Math.round(Wd.FACE.ground + e.s * (1 - eo(r))), t, e.s, e.seed, { flip: i % 2 === 0 }); fb.noClip(); }
    else rasgadoClimb(fb, e.x - (i % 2 ? -6 : 6), Math.round(yb), t, e.s, e.seed, { side: i % 2 ? -1 : 1 }); });
  return { lut: LUT.full, post: t > SW7[0] ? u => swirl(u, lin(...SW7, t)) : null };
}
RIFT7.forEach(x => ev('riftopen', x)); RISE7.forEach(x => ev('rise', x)); for (let x = 58.6; x < 62.9; x += .37) ev('claw', +x.toFixed(3)); ev('shieldup', SHIELD7); ev('windfall', 56, { d: 7 }); ev('swirl', SW7[0]);

// ========== CENA 8: a batalha da muralha (64–80) — corte vertical ==========
const CUT = Wd.CUT, F = CUT.top;
const G1 = { thrust: 64.6, hit: 64.85, back: 66.6 };
const TH = { cur: 66.9, sel: 67.45, step: 67.55, raise: 67.9, curtain: [68.0, 68.7] };
const LEAP = { go: 69.35, land: 69.85, lunge: [70.0, 71.3] };
const NA = { cur: 69.7, sel: 70.15, aim: 70.2, loose: 70.45, hit: 70.7, grow: [70.7, 71.15], pull: [71.0, 71.35] };
const KA = { cur: 73.6, sel: 74.3, charge: 74.95, run: 75.15, leap: 75.4, cut: 75.52, slide: [75.6, 76.25], land: 76.25 };
const SUN8 = 77.5, NSTEP8 = [77.55, 77.7, 77.85, 78.0];
const VINE = [[128, CUT.ground], [99, F - 11]];
const EN8 = [{ s: 24, seed: 4, y0: 166, y1: 130, t0: 64.0 }, { s: 14, seed: 5, y0: 182, y1: 148, t0: 64.6 }, { s: 24, seed: 6, y0: 190, y1: 160, t0: 65.3 }];
const fallY = (e, t) => { const hitT = TH.curtain[0] + (e.y1 - F) / 86 * (TH.curtain[1] - TH.curtain[0]); if (t < hitT) return null; return lin(hitT, hitT + .5, t); };
function enemyPos(e, t) { let yb = lerp(e.y0, e.y1, eo(lin(e.t0, e.t0 + 2.2, t))) - Math.max(0, t - e.t0 - 2.2) * 2; const f = fallY(e, t); let off = 0, onGround = false;
  if (f !== null) { const ystart = yb; yb = lerp(ystart, CUT.ground, f * f); off = Math.round(f * 14); onGround = f >= 1; } return { yb, off, onGround }; }
function s8(t) {
  const night = t >= SUN8 ? 1 : 0, sunY = lerp(146, CUT.ground + 10, lin(64, SUN8, t));
  Wd.wallCut(fb, t, sunY, night);
  // fendas no chão de fora (fecham depois do ouro)
  [140, 166].forEach((x, i) => fenda(fb, x, CUT.ground, 22, t, 1 - lin(KA.land + .3 + i * .15, KA.land + 1.3 + i * .15, t), 7 + i));
  // Rasgados: escalam; a cortina de prata os derruba; o ouro os desfaz no chão
  for (const e of EN8) { if (t < e.t0) continue; const { yb, off, onGround } = enemyPos(e, t), dis = lin(KA.land + .05, KA.land + .9, t);
    if (dis >= 1) continue;
    if (onGround) { fb.setClip(0, 0, W, CUT.ground + 1); rasgado(fb, CUT.face + 10 + off + e.s * .3, CUT.ground, t, e.s, e.seed, { flip: true, dissolve: dis }); fb.noClip(); }
    else rasgadoClimb(fb, CUT.face + off, Math.round(yb), t, e.s, e.seed, { side: 1, dissolve: dis });
    if (e === EN8[0] && t > G1.hit && t < G1.hit + .4) { const q = lin(G1.hit, G1.hit + .4, t); for (let k = 0; k < 6; k++) fb.px(CUT.face + 6 + k * 2, Math.round(yb - 14 + Math.sin(q * 9 + k) * 2), C.violet); } }
  // o saltador: pula da planície até a ameia junto de Iros e ataca; o golpe dourado o desfaz no salto de Kael
  if (t >= LEAP.go) { const q = lin(LEAP.go, LEAP.land, t), x = lerp(150, 104, eo(q)), y = lerp(CUT.ground, F - 14, eo(q)) - Math.sin(q * Math.PI) * 22, dis = lin(KA.cut, KA.cut + .6, t);
    const lunge = t > LEAP.lunge[0] && t < LEAP.lunge[1] ? Math.sin(lin(...LEAP.lunge, t) * Math.PI * 2) * .5 + .5 : 0;
    if (dis < 1) rasgado(fb, Math.round(x), Math.round(y), t, 14, 7, { flip: true, lunge, dissolve: dis }); }
  // guarda: espeta a lança comum (atravessa), depois recua
  let gx = 90, gp = POSE.idle, ga = 2.95;
  if (t >= G1.thrust - .3 && t < G1.back) { const q = lin(G1.thrust - .3, G1.hit, t); gp = lerpPose(POSE.idle, { lean: .6, th: [.4, -.3], kn: [.3, .1], sh: [1.0, 1.9], el: [.1, .2] }, eo(q)); ga = lerp(2.95, .35, eo(q)); }
  if (t >= G1.back) { gx = Math.round(lerp(90, -12, lin(G1.back, G1.back + 1.2, t))); gp = POSE.run(step(t, 12)); }
  if (gx > -10) guard(fb, gx, F, gp, t >= G1.back, { spear: t >= G1.back ? 2.95 : ga });
  // Nara: dispara a flecha de seiva para o pé da muralha; o cipó cresce e puxa Iros
  let np = POSE2.bowIdle; if (t >= NA.aim - .3 && t < NA.loose) np = POSE2.aim; else if (t >= NA.loose && t < NA.loose + .4) np = POSE2.loose;
  hero(fb, 20, F, 'nara', np, false, { bowOn: 1 });
  if (t >= NA.loose && t < NA.hit) { const q = lin(NA.loose, NA.hit, t), x = lerp(34, VINE[0][0], q), y = lerp(F - 18, VINE[0][1], q) - Math.sin(q * Math.PI) * 30; sapArrow(fb, x - 6, y - 3, x, y); }
  const vk = eo(lin(...NA.grow, t)) * (1 - lin(KA.land + 1.4, KA.land + 2.6, t)); if (vk > 0 && t >= NA.grow[0]) vine(fb, VINE[0][0], VINE[0][1], VINE[1][0], VINE[1][1], vk, t, { taut: t > KA.leap, lit: t > KA.leap && t < KA.land + .2 });
  // Iros: na borda lendo o sol; puxado pelo cipó; aponta o sol
  let ix = 78, ip = POSE.lookUp; if (t >= NA.pull[0]) { const q = lin(...NA.pull, t); ix = Math.round(lerp(78, 66, eo(q))); ip = t < NA.pull[1] + .3 ? POSE3.fall : POSE.idle; }
  if (t >= 72.3 && t < 74.0) ip = POSE3.point;
  iros(fb, ix, F, ip, false, { t });
  if (t >= NA.pull[0] - .1 && t < NA.pull[1] + .1) { const tip = [lerp(VINE[1][0], ix + 2, lin(NA.grow[1] - .2, NA.pull[0], t)), F - 14]; for (let k = 0; k < 8; k++) fb.px(Math.round(tip[0] + Math.cos(k) * 3), Math.round(tip[1] + Math.sin(k) * 2), k % 2 ? C.lgreen : C.green); }
  // Thessa: vai à borda e ergue o escudo; cortina de prata desce a face
  let tx = 58, tp = POSE.idle, tsh = 'back', tg = 0;
  if (t >= TH.step) { tx = Math.round(lerp(58, 88, eo(lin(TH.step, TH.raise, t)))); tsh = 'hold'; tp = t < TH.raise ? POSE.walk(step(t, 10)) : POSE4.raise; tg = ss(TH.raise, TH.raise + .2, t) * (1 - lin(TH.curtain[1] + .6, TH.curtain[1] + 1.4, t)) + (t > 76 ? 0 : 0); }
  if (t >= TH.curtain[1] + 1.4) { tp = POSE4.brace; tx = 88; }
  if (t >= NA.pull[0] && t < KA.charge) tx = Math.max(tx, 88);
  thessa(fb, tx, F, tp, false, { shield: tsh, glow: tg, t });
  silverCurtain(fb, CUT.face + 2, F - 8, 86, 5, lin(...TH.curtain, t) * (1 - lin(TH.curtain[1] + .5, TH.curtain[1] + 1.0, t)), t);
  // Kael: carrega Ignira, corre, salta da ameia, desce pelo cipó: risco dourado vertical
  let kx = 40, ky = F, kp = POSE2.guard, lit = 0;
  if (t >= KA.charge) { lit = 1; kp = POSE2.slashUp; }
  if (t >= KA.run && t < KA.leap) { kx = Math.round(lerp(40, 82, lin(KA.run, KA.leap, t))); kp = POSE.run(step(t, 14)); }
  let path = null;
  if (t >= KA.leap && t < KA.slide[0]) { const q = lin(KA.leap, KA.slide[0], t); kx = Math.round(lerp(82, VINE[1][0], q)); ky = Math.round(F - Math.sin(q * Math.PI) * 14 - q * 11); kp = POSE2.slash; }
  if (t >= KA.slide[0]) { const q = eio(lin(...KA.slide, t)); kx = Math.round(lerp(VINE[1][0], VINE[0][0], q)); ky = Math.round(lerp(VINE[1][1] + 14, VINE[0][1], q)); kp = t < KA.land ? POSE2.slashUp : POSE2.slash; path = q; }
  hero(fb, kx, ky, 'kael', kp, false, { lit });
  if (t >= KA.slide[0]) { const fade = 1 - lin(KA.land + .3, KA.land + 1.4, t), q = path; for (let s = 0; s <= q; s += .006) { const X = Math.round(lerp(VINE[1][0], VINE[0][0], s)) + 4, Y = Math.round(lerp(VINE[1][1], VINE[0][1], s)); if (bayer(X, Y) < fade) { fb.px(X, Y, C.goldW); fb.px(X - 1, Y, C.goldL); fb.px(X + 1, Y, C.gold); } } }
  if (t >= KA.land && t < KA.land + .35) { const q = lin(KA.land, KA.land + .35, t); for (let a = 0; a < 6.28; a += .05) { const r = 8 + q * 26, X = Math.round(VINE[0][0] + Math.cos(a) * r), Y = Math.round(CUT.ground - 6 + Math.sin(a) * r * .5); if (bayer(X, Y) < 1 - q && Y <= CUT.ground) { fb.px(X, Y, C.goldW); fb.px(X, Y + 1, C.goldL); } } }
  if (t > KA.land) for (let i = 0; i < 26; i++) { const ph = lin(KA.land + i * .03, KA.land + 1.8 + i * .03, t), X = Math.round(108 + hash(i, 400) * 70 + Math.sin(ph * 5 + i) * 3), Y = Math.round(CUT.ground - 4 - hash(i, 401) * 30 - ph * 60); if (ph > 0 && ph < 1 && bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .4 ? C.goldW : ph < .7 ? C.goldL : C.gold); }
  // interface: grupo (HP/MP), menus, a janela de Thessa (aliada convidada, moldura de pedra), mensagens
  const mpK = t < KA.sel ? 20 : 12, mpN = t < NA.sel ? 20 : 14;
  const act = t >= KA.cur && t < KA.sel + .2 ? 0 : t >= NA.cur && t < NA.sel + .2 ? 1 : -1;
  const pw = slide(t, 64.4, undefined, -110, 2); if (pw !== null) { partyWin4(fb, t, pw, 148, [['KAEL', 40, 40, mpK, 20], ['NARA', 32, 32, mpN, 20], ['IROS', 28, 28, 24, 24]], { active: act }); mark(pw, 148, 104, 38); }
  const cmd = (items, t0, tSel, skin = SKIN.blue) => { const x = slide(t, t0, tSel + .2, 190, 58); if (x === null) return; const h = 8 + items.length * 11; frame(fb, x, 106, 48, h, skin); items.forEach((it, i) => text(fb, it, x + 14, 112 + i * 11, C.white, C.ink)); cursor(fb, x + 2 + (t < tSel ? step(t, 4) % 2 : 0), 112); mark(x, 106, 48, h); };
  cmd(['ESCUDO', 'LANÇA', 'ITEM'], TH.cur, TH.sel, SKIN.stone); cmd(['SEIVA', 'ARCO', 'ITEM'], NA.cur, NA.sel); cmd(['IGNIRA', 'DEFESA', 'ITEM'], KA.cur, KA.sel);
  msgWin(t, 'm1', 'SEM EFEITO!', 64.5, 67.2); msgWin(t, 'm2', 'REPELIDOS!', 68.15, 70.85); msgWin(t, 'm3', 'CIPÓ DE SEIVA!', 70.95, 73.65); msgWin(t, 'm4', 'DESFEITOS!', 76.35, 79.05);
  const sh = shakeAt(t, [G1.hit, TH.curtain[0], KA.cut, KA.land], 1); shiftFB(sh, 0);
  let L = night ? NIGHT[NSTEP8.filter(x => t >= x).length] : LUT.full;
  if (t < 64.35) L = whiten(LUT.full, 1 - lin(64, 64.35, t)); if ((t >= KA.cut && t < KA.cut + .07) || (t >= KA.land && t < KA.land + .07)) L = whiten(L, .5);
  return { lut: L, ui: t < 64.35 ? false : undefined };
}
ev('battle', 64, { d: SUN8 - 64 }); ev('appear', 64.4); for (let x = 64.2; x < 67.9; x += .41) ev('claw', +x.toFixed(3), { v: .5 });
ev('spear', G1.thrust); ev('whiff', G1.hit); for (let x = G1.back; x < G1.back + 1.2; x += .16) ev('step', +x.toFixed(3), { surf: 'stone', v: .4 });
[[TH.cur, TH.sel], [NA.cur, NA.sel], [KA.cur, KA.sel]].forEach(([c, s]) => { ev('cursor', c); ev('select', s); });
ev('shieldup', TH.raise); ev('silverwall', TH.curtain[0], { d: TH.curtain[1] - TH.curtain[0] }); EN8.forEach(e => { const h = TH.curtain[0] + (e.y1 - F) / 86 * (TH.curtain[1] - TH.curtain[0]); ev('knock', h); ev('thud', h + .5); });
ev('leap', LEAP.go); ev('land', LEAP.land, { v: .5 }); ev('claw', LEAP.lunge[0] + .2, { v: .8 }); ev('whoosh', LEAP.lunge[0] + .9);
ev('bowdraw', NA.aim - .3); ev('sapshot', NA.loose); ev('vine', NA.grow[0], { d: NA.grow[1] - NA.grow[0] }); ev('pull', NA.pull[0]);
ev('charge', KA.charge); for (let x = KA.run; x < KA.leap; x += .1) ev('step', +x.toFixed(3), { surf: 'stone', v: .6 }); ev('hop', KA.leap); ev('slash', KA.cut); ev('dissolve', KA.cut + .05, { d: .6 });
ev('slide', KA.slide[0], { d: KA.slide[1] - KA.slide[0] }); ev('goldburst', KA.land); ev('dissolve', KA.land + .05, { d: .9 }); ev('riftclose', KA.land + .3, { d: 1.2 }); ev('motes', KA.land + .4, { d: 1.8 });
ev('sunset', SUN8); NSTEP8.forEach((x, i) => ev('bitup', x, { n: i })); ev('dusk', SUN8, { d: 80 - SUN8 });

// ========== CENA 9: o símbolo (80–89) ==========
const FALL9 = [80.3, 80.8], WALK9 = [80.5, 81.5], KNEEL9 = [81.5, 82.1], INS9 = [82.15, 84.95], MZ9 = [84.95, 85.55], SH9 = [85.55, 86.3], PULSE9 = 87.7;
function s9(t) {
  if (t >= INS9[0] && t < (MZ9[0] + MZ9[1]) / 2) {
    Wd.stoneTop(fb, t, lin(82.3, 83.7, t), 1);
    const hx = Math.round(lerp(150, 60, eio(lin(82.3, 83.7, t)))), hy = Math.round(150 + Math.sin(t * 8) * 4);
    for (let k = 0; k <= 30; k++) { const q = k / 30, X = Math.round(lerp(hx + 70, hx + 6, q)), Y = Math.round(lerp(hy + 70, hy + 4, q)); fb.disc(X, Y, q < .45 ? 7 : q < .7 ? 6 : 4.6, q < .45 ? (k % 2 ? C.dred : C.plum) : q < .7 ? (q < .5 ? C.white : C.silver) : C.skinD); }
    fb.disc(hx, hy, 6, C.skinD); fb.disc(hx - 2, hy - 2, 3, C.skinS); for (let k = 0; k < 4; k++) { fb.rect(hx - 8 + k * 4, hy - 11, 3, 7, C.skinD); fb.px(hx - 8 + k * 4, hy - 11, C.skinS); }
    const mz = t > MZ9[0] ? Math.round(lin(MZ9[0], (MZ9[0] + MZ9[1]) / 2, t) * 12) : 0;
    return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 116) : null };
  }
  if (t >= (MZ9[0] + MZ9[1]) / 2 && t < SH9[1]) { Wd.shieldClose(fb, t); const mz = t < MZ9[1] ? Math.round((1 - lin((MZ9[0] + MZ9[1]) / 2, MZ9[1], t)) * 12) : 0; return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 116) : null }; }
  Wd.footDusk(fb, t);
  // o bloco: rachado, cai da face e fica no chão com a face gravada para cima (coberto de areia depois)
  const after = t >= SH9[1], q = lin(...FALL9, t), bx = Math.round(lerp(66, 74, q)), by = Math.round(lerp(140, 162, q * q));
  if (!after || true) { for (let y = 0; y < 12; y++) for (let x = 0; x < 22; x++) fb.px(bx + x, by + y, x === 0 || y === 0 ? C.brown : x === 21 || y === 11 ? C.ink : C.dbrown); if (q < 1) for (let y = 140; y < 152; y++) for (let x = 66; x < 88; x++) fb.px(x, y, C.ink); }
  if (after) for (let x = 0; x < 26; x++) for (let y = 0; y < 5; y++) if (hash(x, y, 4) < 1 - y * .18) fb.px(bx - 2 + x, by - 1 + y, bayer(x, y) < .5 ? C.tan : C.sand);
  if (q > 0 && q < 1.4) for (let i = 0; i < 16; i++) { const p = lin(FALL9[1], FALL9[1] + 1, t), X = Math.round(bx + hash(i, 5) * 24 + (hash(i, 6) - .5) * p * 20), Y = Math.round(172 - p * 10 - hash(i, 7) * 6); if (p > 0 && bayer(X, Y) < 1 - p) fb.px(X, Y, C.tan); }
  const ground = 174;
  if (!after) { const wx = Math.round(lerp(10, 66, eo(lin(...WALK9, t)))); const tp = t < WALK9[1] ? POSE.walk(step(t, 8)) : POSE4.kneelTouch; thessa(fb, wx, ground, t < KNEEL9[0] ? tp : lerpPose(POSE.idle, POSE4.kneelTouch, eo(lin(...KNEEL9, t))), false, {}); }
  else thessa(fb, 70, ground, t < 87 ? lerpPose(POSE4.kneelTouch, POSE4.turn, eo(lin(SH9[1], SH9[1] + .6, t))) : POSE4.turn, false, {});
  const kr = hero(fb, 128, ground, 'kael', t > PULSE9 && t < PULSE9 + .9 ? lerpPose(POSE.idle, POSE2.gripGlove, Math.sin(lin(PULSE9, PULSE9 + .9, t) * Math.PI)) : POSE.idle, true, {});
  hero(fb, after ? 110 : 148, ground, 'nara', after ? POSE.idle : POSE2.bowIdle, true, { bowOn: 1 });
  iros(fb, after ? 150 : 166, ground, after && t < 87.2 ? POSE3.point : POSE.lookUp, true, { t });
  if (kr.ember && t > PULSE9 && t < PULSE9 + .5) { const r = 1 + Math.sin(lin(PULSE9, PULSE9 + .5, t) * Math.PI) * 2.5; for (let a = 0; a < 6.28; a += .5) fb.px(Math.round(kr.ember[0] + Math.cos(a) * r), Math.round(kr.ember[1] + Math.sin(a) * r), C.goldL); }
  return { lut: LUT.full };
}
ev('crack', 80.1); ev('stonefall', FALL9[0], { d: .5 }); ev('thud', FALL9[1]); for (let x = WALK9[0]; x < WALK9[1]; x += .2) ev('step', +x.toFixed(3), { surf: 'sand', v: .5 }); ev('kneel', KNEEL9[0] + .3);
ev('sandbrush', 82.3, { d: 1.4 }); ev('mosaic', MZ9[0]); ev('lowbell', (MZ9[0] + MZ9[1]) / 2); ev('sandcover', SH9[1], { d: .6 }); ev('ember', PULSE9); ev('crickets', 80, { d: 9, v: .5 });

// ========== CENA 10: os quatro (89–105) ==========
const STRAP10 = [89.2, 90.2], PARTY10 = [92.7, 96.55], JOIN10 = 93.0, CUT10 = 96.5, DESC10 = [96.5, 98.1];
function s10(t) {
  if (t < CUT10) {
    Wd.rampart(fb, t, 120, [0, 0, 0, 0], 1);
    hero(fb, 40, Wd.RAMP3.floor, 'kael', POSE.idle, false, {});
    hero(fb, 62, Wd.RAMP3.floor, 'nara', POSE2.bowIdle, false, { bowOn: 1 });
    iros(fb, 84, Wd.RAMP3.floor, POSE.idle, false, { t });
    thessa(fb, 122, Wd.RAMP3.floor, t < STRAP10[1] ? lerpPose(POSE.idle, POSE3.strap, Math.sin(lin(...STRAP10, t) * Math.PI)) : POSE4.turn, true, { shield: t < STRAP10[0] + .5 ? 'hold' : 'back', lance: 3.0, lanceHand: 1 });
    const pw = slide(t, PARTY10[0], PARTY10[1], -110, 38); if (pw !== null) { partyWin4(fb, t, pw, 66, [['KAEL', 40, 40, 12, 20], ['NARA', 32, 32, 14, 20], ['IROS', 28, 28, 24, 24], ['THESSA', 44, 44, 18, 18]], { reveal: (t - JOIN10) * 2 }); mark(pw, 66, 104, 48); }
    msgWin(t, 'm5', 'THESSA ENTROU NO GRUPO!', JOIN10, PARTY10[1] - .05);
    return { lut: LUT.full };
  }
  const off = Math.round(lerp(-70, 0, eio(lin(...DESC10, t)))), base = Wd.nightWide(fb, t, off, ss(96.9, 99.4, t));
  [['kael', 76], ['nara', 88], ['iros', 100], ['thessa', 112]].forEach(([w, x], i) => { const r = tiny4(fb, x, base, w, 0, { ember: w === 'kael' }); if (r.ember) window.EMBER = r.ember; });
  return { lut: LUT.full };
}
ev('buckle', STRAP10[1]); ev('window', PARTY10[0]); ev('fanfare', JOIN10); ev('crickets', 89, { d: 16 }); ev('nightwind', 89, { d: 16 }); ev('darkpulse', 96.9, { d: 5.1, every: .67 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = []; window.EMBER = null;
  fb.clear(C.ink); fb.noClip();
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t);
  const pickUI = r.ui === false ? null : (UI.length ? inUI : null);
  out.present(fb, r.lut || LUT.full, pickUI ? LUT.full : null, pickUI);
  // pós-processamento (mosaico, redemoinho) só no mundo: caixas de diálogo, janelas e menus marcados em UI ficam legíveis
  if (r.post) out.post(u => { const keep = UI.length ? u.slice() : null; r.post(u);
    if (keep) for (const [x0, y0, x1, y1] of UI) for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) u[y * W + x] = keep[y * W + x]; });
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
