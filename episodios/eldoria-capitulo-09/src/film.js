// film.js — direção do Capítulo 9: 11 cenas, câmera, interface (título, janela de GRUPO, mensagens, menu da escolha) e textos visíveis.
// As falas vêm da timeline (voz); a animação não depende do texto. Estrutura: o pulso da janela.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, PROTECT, ECLIPSE_STEPS, whiten, makeOut, swirl, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { dialog, message, slide, SKIN } from './serie/ui.js';
import { portrait, POSE, lerpPose, rasgado } from './serie/chars.js';
import { hero, heroFront, POSE2, runeCircle } from './serie/grupo.js';
import { iros, irosPortrait, EXPR3, POSE3, astrolabe } from './serie/ceu.js';
import { thessa, thessaPortrait, POSE4, EXPR4, silverCurtain, vine, sapArrow } from './serie/muralha.js';
import { tinyFront, rasgadoRise } from './serie/avesso.js';
import { emberPortrait, arauto, applyReveal } from './serie/coroa.js';
import { fenda } from './serie/ceu.js';
import { igniraBig } from './serie/chars.js';
import { markerStone, partyWin8, EXPR8 } from './serie/registros.js';
import { duskSky, bloodSky, redShaft, goldBeam, goldFan, goldSparks, choiceMenu, EXPR9, snow } from './serie/santuario.js';
import * as Wd from './world.js';

const QS = new URLSearchParams(location.search), SB = QS.has('sb');   // ?sb=1: storyboard com a timeline provisória (antes das tomadas reais)
const T_ = await (await fetch(SB ? 'storyboard/timeline-provisoria.json' : 'timeline.json')).json();
const cfg = await (await fetch(SB ? 'storyboard/outro-provisorio.json' : 'outro.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c'));
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => { const k = SC.findIndex(([a, b]) => t >= a && t < b); return k < 0 ? SC.length - 1 : k; };
const cue = id => T_.cues.find(c => c.id === id);

// —— máscara de UI e textos visíveis (readcheck) ——
let UI = [], TX = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 98) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }

// —— luz por índice: cada pixel escurece por degraus conforme a distância das luzes (o ouro é isento) ——
function darkness(lights, n = 1) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, c = fb.d[i]; if (c === T || PROTECT.has(c)) continue;
    let k = n; for (const [lx, ly, r0, r1] of lights) { const d = Math.hypot(x - lx, (y - ly) * 1.1); const s = d < r0 ? 0 : d < r1 ? (bayer(x, y) < (d - r0) / (r1 - r0) ? n : Math.max(0, n - 1)) : n; if (s < k) k = s; }
    let cc = c; for (let j = 0; j < k; j++) cc = DARK[cc]; fb.d[i] = cc; }
}

// —— o pulso da janela: intervalos em que ela mostra o Avesso (luz vermelha); nível 0..3 de tabela, em degraus de 0,05 s ——
const REDS = [[47.2, 48.4], [49.4, 50.2], [50.8, 67.2], [72.6, 80.2]];
function redLevel(t) { let L = 0; for (const [a, b] of REDS) { if (t >= a && t < b) L = Math.max(L, Math.min(3, Math.floor((t - a) / .05) + 1)); else if (t >= b && t < b + .15) L = Math.max(L, 3 - Math.floor((t - b) / .05) - 1); } return clamp(L, 0, 3); }
const skyAt = t => redLevel(t) >= 2 ? bloodSky : duskSky;

// —— legendas = caixa de diálogo: narração sem retrato; personagens com retrato (Thessa em pedra; Ignira, a brasa, em ouro) ——
const BOX = { x: 8, w: 164, bottom: 236 };
const EXPR_OF = { kael1: EXPR8.magoado, thessa1: 'firme', nara1: EXPR3.ironico, iros1: EXPR3.agitado, thessa2: 'contida', iros2: 'espanto', thessa3: EXPR8.resoluta,
  kael2: EXPR9.duvida, nara2: 'espanto', iros3: EXPR3.agitado, thessa4: 'ordem', kael3: 'decidido', thessa5: 'ordem', nara3: 'decidido', iros4: EXPR3.agitado,
  kael4: 'decidido', thessa6: EXPR9.dor, kael5: 'decidido', nara4: EXPR9.espanto, thessa7: EXPR9.espanto, kael6: EXPR9.duvida };
function face(c) { const e = EXPR_OF[c.id] || 'neutro';
  if (c.speaker === 'ignira') return (f, x, y) => emberPortrait(f, x, y, lastT || 0);
  if (c.speaker === 'thessa') return (f, x, y) => thessaPortrait(f, x, y, typeof e === 'string' ? (EXPR4[e] ? e : 'firme') : e, 32);
  if (c.speaker === 'iros') return (f, x, y) => irosPortrait(f, x, y, e);
  return (f, x, y) => portrait(f, x, y, c.speaker, e); }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 12, 40);
  if (c.speaker === 'narrador') { const lines = wrap(c.text, BOX.w - 14).length, h = lines * LINE + 11, y = BOX.bottom - h;
    dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps }); mark(BOX.x, y, BOX.w, h); return; }
  const y = BOX.bottom - 44, skin = c.speaker === 'thessa' ? SKIN.stone : c.speaker === 'ignira' ? SKIN.gold : SKIN.blue;
  dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: c.text, t0: c.t0, cps, portrait: face(c), skin }); mark(BOX.x, y, BOX.w, 44);
}
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });
const lanternPose = (f, flip) => { const p = POSE.walk(f); return { ...p, sh: [1.25, p.sh[1]], el: [-.35, p.el[1]], item: { k: 'sword', a: 2.05 } }; };
function title(t, a, b, l1, l2, cap, y0 = 52) {
  const v = Math.min(lin(a, a + .4, t), 1 - lin(b - .4, b, t)); if (v <= 0) return;
  const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
  [l1, l2].forEach((s, i) => bigText(fb, s, Math.round(90 - measure(s)), y0 + i * 17, 2, rows, C.ink, vis));
  const x = Math.round(90 - measure(cap) / 2), y = y0 + 38; const tmp = new FB(180, 320); text(tmp, cap, x, y, C.pale, null);
  for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(cap) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
  if (v >= 1) { say('titulo', `${l1} ${l2}`, 10, y0, 160, 34); say('capitulo', cap, 10, y0 + 34, 160, 14); }
}

// ========== CENA 1: a trilha gelada (0–9) — subida em diagonal na nevasca; Thessa à frente, Kael por último ==========
const GRIP1 = [7.2, 8.7];
function s1(t) {
  const camX = Math.round(t * 13); Wd.trailSlope(fb, t, camX);
  const mx = 196 - camX; if (mx > -20 && mx < 200) markerStone(fb, mx, Wd.SLOPE(mx) + 1, { w: 9, h: 14, r: 2.6 });
  const f = step(t, 8), grip = t > GRIP1[0] && t < GRIP1[1];
  const P = (x, who, o = {}, ph = 0) => { const y = Wd.SLOPE(x) + 1; if (who === 'iros') return iros(fb, x, y, { ...POSE.walk(f + ph), lean: .2 }, false, { t });
    if (who === 'thessa') return thessa(fb, x, y, { ...POSE.walk(f + ph), lean: .18 }, false, { shield: 'back' }); return hero(fb, x, y, who, { ...POSE.walk(f + ph), lean: .2 }, false, o); };
  P(146, 'thessa', {}, 1); P(116, 'nara', { bowOn: 1 }, 3); P(96, 'iros', {}, 2);
  const kx = 46 + Math.round(Math.sin(t * .9) * 1); if (grip) hero(fb, kx, Wd.SLOPE(kx) + 1, 'kael', POSE2.gripGlove, false, { sheathed: true }); else P(kx, 'kael', { sheathed: true }, 0);
  Wd.slopeSnow(fb, t);
  return {};
}

// ========== CENA 2: a subida (9–18) — de cima; zigue-zague; as pedras-marco acendem; as sombras se alongam ==========
const LEAD2 = [9.0, 17.7], GAP2 = .028, ORDER2 = ['thessa', 'nara', 'iros', 'kael'];
function s2(t) {
  const s = lerp(.02, .985, lin(...LEAD2, t)), [, ly] = Wd.pathAt(s), camY = Math.round(clamp(ly - 140, 0, Wd.TOP.h - H));
  Wd.topTrail(fb, t, camY, lin(9, 18, t));
  for (const m of Wd.MARKS) { const [x, y] = Wd.pathAt(m); markerStone(fb, x + 9, y - camY + 3, { w: 6, h: 9, sign: false }); if (s > m) fb.remap(x + 5, y - camY - 7, 9, 11, LIGHT); }
  ORDER2.forEach((who, i) => { const ss_ = s - i * GAP2 - (who === 'kael' ? .012 : 0); if (ss_ < 0) return; const [x, y] = Wd.pathAt(ss_); const r = tinyFront(fb, Math.round(x), Math.round(y - camY), who, step(t, 8) + i, { back: true }); if (r.ember) fb.px(r.ember[0], r.ember[1], C.goldL); });
  snow(fb, t, 26, -30, 14, 21, { col: C.white });
  return {};
}

// ========== CENA 3: o Santuário de Aurin (18–27) — de costas no patamar; a câmera sobe até a fachada e a janela; título ==========
const TILT3 = [18.6, 24.2], TITLE3 = [22.4, 26.8];
function s3(t) {
  const camY = Math.round(lerp(Wd.FAC.h - H, 34, eio(lin(...TILT3, t)))); Wd.facade(fb, t, camY);
  const gy = Wd.FAC.ledge - camY + 6; if (gy < H + 20) [['nara', 70], ['kael', 82], ['iros', 96], ['thessa', 110]].forEach(([w, x]) => { const r = tinyFront(fb, x, gy, w, 0, { back: true }); if (r.ember) fb.px(r.ember[0], r.ember[1], C.goldL); });
  Wd.facadeSnow(fb, t);
  title(t, ...TITLE3, 'O SANTUÁRIO', 'FRIO', 'CAPÍTULO 9');
  return {};
}

// ========== CENA 4: as estruturas antigas (27–36) — rolagem para a esquerda pela colunata; os sinais; Thessa toca um ==========
const PAN4 = [27.0, 33.6], POINT4 = [30.6, 32.6], TOUCH4 = [34.0, 35.6];
function s4(t) {
  const camX = Math.round(lerp(240, 40, eio(lin(...PAN4, t)))); Wd.colonnade(fb, t, camX);
  const walking = t < PAN4[1] - .1, f = step(t, 8), F = Wd.COL.floor;
  const ip = t > POINT4[0] && t < POINT4[1] ? { ...POSE3.point, sh: [2.1, .2] } : walking ? POSE.walk(f + 2) : POSE.idle;
  iros(fb, 136, F, ip, true, { t }); hero(fb, 110, F, 'nara', walking ? POSE.walk(f + 3) : POSE.idle, true, { bowOn: 1 });
  const kp = walking ? lanternPose(f + 1) : { ...POSE.idle, sh: [1.25, -.1], el: [-.35, .2], item: { k: 'sword', a: 2.05 } }; const k = hero(fb, 82, F, 'kael', kp, true, { lit: 1 });
  thessa(fb, 54, F, t > TOUCH4[0] && t < TOUCH4[1] ? { ...POSE.reach, sh: [2.0, .2] } : walking ? POSE.walk(f) : POSE.idle, true, { shield: 'back' });
  if (t > TOUCH4[0] + .3) for (let i = 0; i < 14; i++) { const e = t - TOUCH4[0] - .3 - hash(i, 3) * .5; if (e < 0 || e > 1.6) continue; fb.px(Math.round(40 + (hash(i, 4) - .5) * 14), Math.round(Wd.COL.sign + 6 + e * e * 30 + e * 6), e < .8 ? C.white : C.pale); }
  darkness([[k.front[0] - 6, F - 24, 36, 120]], 1);
  Wd.colonnadeFront(fb, t, camX);
  return {};
}

// ========== CENA 5: o braseiro apagado (36–45) — silêncio; perfil do salão; os quatro entram; Kael sobe um degrau; a brasa pulsa ==========
const PAN5 = [36.4, 43.4], WALK5 = [36.4, 42.4], CLIMB5 = [42.5, 42.9], PULSE5 = [43.3, 45.0];
function s5(t) {
  const camX = Math.round(lerp(0, 110, eio(lin(...PAN5, t)))); Wd.hallSide(fb, t, camX);
  const F = Wd.HALL.floor, q = eio(lin(...WALK5, t)), f = step(t, 8), walking = t < WALK5[1];
  iros(fb, Math.round(lerp(-10, 132, q)) - camX, F, walking ? POSE.walk(f + 2) : { ...POSE.lookUp }, false, { t });
  hero(fb, Math.round(lerp(4, 150, q)) - camX, F, 'nara', walking ? POSE.walk(f + 3) : POSE.idle, false, { bowOn: 1 });
  thessa(fb, Math.round(lerp(18, 170, q)) - camX, F, walking ? POSE.walk(f + 1) : POSE.idle, false, { shield: 'back' });
  const cq = eo(lin(...CLIMB5, t)), kx = Math.round(lerp(34, 190, q) + cq * 8) - camX, ky = F - Math.round(cq * 5);
  const k = hero(fb, kx, ky, 'kael', walking || (t < CLIMB5[1]) ? POSE.walk(f) : POSE.idle, false, { sheathed: true });
  if (k.ember && t > PULSE5[0]) { const p = Math.sin(Math.PI * clamp((t - PULSE5[0]) / .7, 0, 1)) + Math.sin(Math.PI * clamp((t - PULSE5[0] - .9) / .7, 0, 1)); fb.glow(k.ember[0], k.ember[1], 1 + p * 2, 4 + p * 12, LIGHT); }
  if (k.ember) window.EMBER = k.ember;
  return {};
}

// ========== CENA 6: a parede cede (45–54) — contra-plongée travado; a janela pulsa entre os céus; o facho vermelho; as fendas ==========
const FENDA6 = [[26, 51.2], [154, 51.7], [42, 52.3], [138, 52.9]];
function s6(t) {
  const lv = redLevel(t); Wd.hallUp(fb, t, skyAt(t));
  if (lv >= 2) for (const [x] of FENDA6) redShaft(fb, 90 + (x - 90) * .25, 140, 6, x, Wd.UP.floor, 9, clamp((t - 47.2) * 4, 0, 1));
  for (const [x, a] of FENDA6) { const k = eo(lin(a, a + .5, t)); if (k > 0) fenda(fb, x, Wd.UP.floor + 1, 24, t, k, x); }
  [['nara', 56], ['kael', 72], ['iros', 110], ['thessa', 124]].forEach(([w, x]) => { const r = tinyFront(fb, x, Wd.UP.floor + 2, w, 0, { back: true, crouch: t > 51.2 && w !== 'thessa' }); if (r.ember) { fb.px(r.ember[0], r.ember[1], C.goldL); window.EMBER = r.ember; } });
  return { red: lv };
}

// ========== CENA 7: preparação (54–61) — os Rasgados sobem; o grupo forma; Kael desembainha Ignira; redemoinho de encontro ==========
const RISE7 = [[30, 14, 54.2], [56, 24, 54.7], [78, 40, 55.2]], IN7 = [54.0, 55.8], SHIELD7 = 56.6, DRAW7 = 57.5, AIM7 = 58.1, CAST7 = 58.5, PARTY7 = 56.4, SWIRL7 = [59.8, 61.0];
const SPOT = { thessa: 112, kael: 134, nara: 152, iros: 168 };
function party(t, hpT, y = 46, active = null) {
  const rows = [['THESSA', hpT, 44], ['KAEL', 40, 40], ['NARA', 32, 32], ['IROS', 28, 28]].map(([name, hp, max], i) => ({ name, hp, max, y: i }));
  const x = slide(t, PARTY7, undefined, 190, 72); if (x === null) return; const h = partyWin8(fb, t, x, y, rows, { active }); mark(x, y, 104, h);
  if (x === 72) say('grupo', 'THESSA KAEL NARA IROS', 72, y, 104, h);
}
function s7(t) {
  Wd.battleBg(fb, t, bloodSky); const F = Wd.BAT.floor;
  for (const [x] of RISE7) fenda(fb, x - 6, F + 1, 26, t, 1, x);
  for (const [x, s, a] of RISE7) rasgadoRise(fb, x, F, t, lin(a, a + 1.6, t), s, x);
  const q = eo(lin(...IN7, t)), off = Math.round((1 - q) * 46), f = step(t, 8), walk = q < 1;
  thessa(fb, SPOT.thessa + off, F, walk ? POSE.walk(f) : t > SHIELD7 ? POSE4.brace : POSE.idle, true, { shield: t > SHIELD7 ? 'hold' : 'back', glow: t > SHIELD7 ? .6 : 0, t });
  hero(fb, SPOT.kael + off, F, 'kael', walk ? POSE.walk(f + 1) : t > DRAW7 ? POSE2.guard : POSE.idle, true, { sheathed: t <= DRAW7, lit: t > DRAW7 ? 1 : 0 });
  hero(fb, SPOT.nara + off, F, 'nara', walk ? POSE.walk(f + 2) : t > AIM7 ? POSE2.aim : POSE.idle, true, { bowOn: 1 });
  iros(fb, SPOT.iros + off, F, walk ? POSE.walk(f + 3) : t > CAST7 ? POSE2.castLow : POSE.idle, true, { t, glow: 0 });
  if (t > DRAW7 && t < DRAW7 + .6) fb.glow(SPOT.kael - 8, F - 18, 2, 6 + 30 * (t - DRAW7), LIGHT);
  if (t < SWIRL7[0]) party(t, 44);   // durante o redemoinho a janela sai (girada, ela duplicaria por baixo da máscara)
  return { red: 3, swirl: ss(...SWIRL7, t) };
}

// ========== CENA 8: a batalha do Santuário (61–82) ==========
const REPEL8 = [62.2, 63.6], AIM8 = [64.2, 65.0], ARROW8 = [65.0, 65.3], VINE8 = [65.3, 66.8], COVER8 = [66.0, 67.2], BEAMB8 = [67.6, 68.4], RUNE8 = [68.4, 69.0],
  HOP8 = [70.4, 70.9], SLASH8 = [70.9, 71.3], BACK8 = [71.9, 72.4], WAVE8 = [72.8, 74.2], HITS8 = [74.0, 74.6, 75.2], RAISE8 = [76.6, 77.2], KRAISE8 = [78.6, 79.0],
  BEAM8 = [79.0, 79.25], FAN8 = [79.2, 80.3];
const FEN2 = [16, 40, 64];
const MSG8 = [['m1', 'REPELIDOS!', 63.2, 66.1], ['m2', 'FENDAS COBERTAS!', 66.4, 69.3], ['m3', 'SOMBRA PRESA!', 69.6, 72.5], ['m4', 'DESFEITOS!', 79.2, 81.95]];
function hpThessa(t) { let hp = 44; for (const [a, d] of [[HITS8[0], 6], [HITS8[1], 6], [HITS8[2], 5]]) hp -= d * clamp((t - a) / .3, 0, 1); return Math.round(hp); }
function s8(t) {
  const lv = redLevel(t); Wd.battleBg(fb, t, skyAt(t)); const F = Wd.BAT.floor, f = step(t, 8);
  // fendas da primeira onda (cobertas pelos cipós) e da segunda (abertas no vermelho de novo; fecham com o leque)
  const cover = 1 - eo(lin(...COVER8, t));
  for (const [x] of RISE7) fenda(fb, x - 6, F + 1, 26, t, cover, x);
  const k2 = eo(lin(72.7, 73.3, t)) * (1 - eo(lin(80.0, 80.6, t)));
  for (const x of FEN2) fenda(fb, x, F + 1, 24, t, k2, x + 5);
  // cipós de seiva por cima das fendas da primeira onda (a folhagem faz sombra)
  const vq = lin(...VINE8, t); if (vq > 0) for (const [x] of RISE7) { const X = x - 6; vine(fb, X - 10, F, X - 1, F - 24, clamp(vq * 1.6, 0, 1), t, { seed: X }); vine(fb, X + 10, F, X + 1, F - 24, clamp(vq * 1.6 - .3, 0, 1), t, { seed: X + 3 });
    if (vq > .6) for (let i = 0; i < 18; i++) { const a = hash(i, X) * Math.PI, r = 5 + hash(i, X + 1) * 4; fb.px(Math.round(X + Math.cos(a) * r), Math.round(F - 22 - Math.sin(a) * r * .6), i % 3 ? C.green : C.lgreen); } }
  // os Rasgados: primeira onda (empurrados pela prata; o grande preso pela runa e desfeito pelo ouro), segunda onda; todos desfeitos pelo leque
  const push = eo(lin(...REPEL8, t)) * 14, freeze = t > RUNE8[1] && t < SLASH8[1] ? RUNE8[1] : t;
  const fanDis = x => clamp((t - FAN8[0] - (90 - x) * .006) / .6, 0, 1);
  rasgado(fb, Math.round(30 - push), F, t, 14, 30, { dissolve: fanDis(30) });
  rasgado(fb, Math.round(56 - push), F, t, 24, 56, { dissolve: fanDis(56), lunge: t > HITS8[0] - .2 && t < HITS8[2] + .4 ? .8 : 0 });
  if (t < SLASH8[1] + 1) rasgado(fb, Math.round(78 - push), F, freeze, 40, 78, { dissolve: clamp((t - SLASH8[1] + .1) / .8, 0, 1) });
  if (t > RUNE8[0] && t < SLASH8[1] + .3) runeCircle(fb, Math.round(78 - push + 4), F + 1, 18, 4, t, eo(lin(...RUNE8, t)));
  for (const [x, s, sd] of [[30, 24, 3], [52, 40, 7], [74, 14, 9]]) { const k = lin(WAVE8[0] + sd * .05, WAVE8[0] + sd * .05 + 1.2, t); if (k > 0) rasgadoRise(fb, x - 8 + FEN2.indexOf(FEN2[0]), F, t, k, s, sd, { lunge: t > HITS8[0] - .3 && t < HITS8[2] + .5 ? .9 : 0, dissolve: fanDis(x) }); }
  // o grupo
  const hit = HITS8.some(a => t > a && t < a + .12);
  const tp = t > RAISE8[0] ? POSE4.raise : POSE4.brace, tsx = SPOT.thessa - (t > HITS8[0] - .3 && t < 76 ? 6 : 0);
  if (!hit || step(t, 24) % 2) thessa(fb, tsx, F, tp, true, { shield: 'hold', glow: t > REPEL8[0] && t < REPEL8[1] + .3 ? 1 : t > RAISE8[0] ? .4 : .25, t });
  if (t > REPEL8[0]) silverCurtain(fb, 98, 118, 64, 4, eo(lin(...REPEL8, t)) * (1 - lin(REPEL8[1], REPEL8[1] + .5, t)), t);
  const kq = eo(lin(...HOP8, t)) * (1 - eo(lin(...BACK8, t))), kx = Math.round(lerp(SPOT.kael, 100, kq));
  const kp = t > KRAISE8[0] ? lerpPose(POSE2.guard, { ...POSE.raise, sh: [2.4, 2.1], item: { k: 'sword', a: 2.5 } }, eo(lin(...KRAISE8, t))) : t > SLASH8[0] && t < SLASH8[1] + .3 ? lerpPose(POSE2.slashUp, POSE2.slash, eo(lin(...SLASH8, t))) : kq > 0 && kq < 1 ? POSE.run(f) : POSE2.guard;
  const k = hero(fb, kx, F, 'kael', kp, true, { lit: 1 });
  if (t > SLASH8[0] && t < SLASH8[1] + .25) { const q = lin(...SLASH8, t); for (let i = 0; i < 26; i++) { const a = lerp(-1.2, 1.1, i / 25); if (i / 25 > q + .1) continue; const X = Math.round(kx - 8 - Math.cos(a) * 18), Y = Math.round(F - 16 + Math.sin(a) * 16); fb.px(X, Y, C.goldL); fb.px(X - 1, Y, C.gold); } }
  const nq = t > AIM8[0] && t < ARROW8[1] ? POSE2.aim : t >= ARROW8[1] && t < ARROW8[1] + .5 ? POSE2.loose : POSE.idle;
  hero(fb, SPOT.nara, F, 'nara', nq, true, { bowOn: 1 });
  if (t > ARROW8[0] && t < ARROW8[1] + .05) { const q = eo(lin(...ARROW8, t)), x0 = SPOT.nara - 12, y0 = F - 18, x1 = lerp(x0, 52, q), y1 = lerp(y0, F - 2, q) - Math.sin(q * Math.PI) * 10; sapArrow(fb, x1 + 6, y1 - 2, x1, y1); }
  const ip = t > BEAMB8[0] && t < SLASH8[1] ? POSE2.cast : POSE2.castLow;
  const ir = iros(fb, SPOT.iros, F, ip, true, { t, glow: t > BEAMB8[0] && t < SLASH8[1] ? 1 : 0 });
  if (t > BEAMB8[0] && t < SLASH8[0]) { const q = eo(lin(...BEAMB8, t)), [hx, hy] = ir.front, [wx, wy] = [Wd.BAT.win[0] + 10, Wd.BAT.win[1] + 18];
    for (let i = 0; i < 120; i++) { const s_ = i / 120; if (s_ > q) break; const X = Math.round(lerp(wx, hx, s_)), Y = Math.round(lerp(wy, hy, s_)); fb.px(X, Y, (i + step(t, 15)) % 4 ? C.white : C.sky); fb.px(X, Y + 1, C.blue); fb.px(X + 1, Y, C.sky); }
    fb.glow(hx, hy, 2, 9, LIGHT, LIGHT); }
  // o reflexo: o raio de Ignira no escudo de Thessa e o leque dourado varrendo o salão
  if (t > BEAM8[0] && t < FAN8[1] + .2) { const [bx, by] = [kx - 10, F - 30], [sx, sy] = [tsx - 8, F - 20]; goldBeam(fb, bx, by, sx, sy, 1.6, t, eo(lin(...BEAM8, t)));
    goldFan(fb, sx, sy, Math.PI - .55, Math.PI + .3, 120, eo(lin(...FAN8, t)) * (1 - lin(FAN8[1] - .1, FAN8[1] + .2, t)), t, 9); }
  goldSparks(fb, 66, F - 20, t, SLASH8[1], 18, 34); goldSparks(fb, 40, F - 16, t, FAN8[0] + .3, 26, 60);
  party(t, hpThessa(t), 46, null);
  for (const [id, s, a, b] of MSG8) msgWin(t, id, s, a, b);
  const shake = HITS8.some(a => t > a && t < a + .27) ? [3, 2, 1][Math.min(2, Math.floor((t - HITS8.find(a => t > a && t < a + .27)) / .09))] * (step(t, 30) % 2 ? 1 : -1) : 0;
  const intro = 1 - lin(61.0, 61.45, t);
  return { red: lv, shake, white: intro };
}

// ========== CENA 9: os quatro no braseiro (82–89) — silêncio; de cima; o grande sinal no piso; convergem e sobem ==========
const WALK9 = [82.8, 87.8];
function s9(t) {
  Wd.hallTop(fb, t); const q = eio(lin(...WALK9, t)), f = step(t, 8);
  // restos do ouro caindo (as faíscas do desfazer)
  for (let i = 0; i < 30; i++) { const e = t - 82 - hash(i, 9) * .8; if (e < 0 || e > 1.8) continue; if (hash(i, Math.floor(e * 8)) < e / 1.9) continue; fb.px(Math.round(20 + hash(i, 10) * 140), Math.round(150 + hash(i, 11) * 30 + e * 10), e < .9 ? C.goldL : C.gold); }
  [['nara', 58, 72], ['kael', 78, 84], ['thessa', 102, 96], ['iros', 122, 108]].forEach(([w, x0, x1], i) => { const y = Math.round(lerp(232 + i % 2 * 4, 156, q)), x = Math.round(lerp(x0, x1, q));
    const r = tinyFront(fb, x, y, w, q < 1 ? f + i : 0, { back: true }); if (r.ember) { const c4 = cue('nara4'), p = c4 && t > c4.t0 ? Math.sin(Math.PI * clamp((t - c4.t0) / 1.2, 0, 1)) : 0; fb.px(r.ember[0], r.ember[1], C.goldL); if (p > 0) fb.glow(r.ember[0], r.ember[1], 1 + p * 2, 4 + p * 10, LIGHT); window.EMBER = r.ember; } });
  return {};
}

// ========== CENA 10: o sacrifício (89–102) — close: Ignira sobre a boca do braseiro; a brasa pulsa a cada fala de Ignira ==========
const TILT10 = [89.3, 101.2];
function s10(t) {
  const camY = Math.round(lerp(0, 96, eio(lin(...TILT10, t)))); Wd.brazierClose(fb, t, camY);
  const gy = Wd.CLOSE.guard - camY; igniraBig(fb, 90, gy, t, { len: 150, lit: 1 });
  // as mãos de Kael no cabo: a luva grande de couro (esquerda) e a mão direita
  for (let j = -15; j <= -4; j++) for (let i = -6; i <= 6; i++) { const left = j > -10; if (Math.abs(i) === 6 || j === -15 || j === -4) fb.px(90 + i, gy + j, C.ink); else fb.px(90 + i, gy + j, left ? (i < -2 ? C.tan : i < 3 ? C.brown : C.dbrown) : (i < -2 ? C.skin : i < 3 ? C.skinS : C.skinD)); }
  let p = 0; for (const id of ['ignira1', 'ignira2']) { const c = cue(id); if (c && t > c.t0 - .1 && t < c.speech_end + .4) p = Math.max(p, .5 + .5 * Math.sin((t - c.t0) * 7)); }
  fb.glow(90, gy, 3 + p * 3, 10 + p * 18, LIGHT, p > .6 ? LIGHT : null); fb.disc(90, gy, 2, C.goldW);
  window.EMBER = [90, gy];
  return {};
}

// ========== CENA 11: a escolha (102–115) — perfil; a janela dividida; o menu REACENDER · LIBERTAR; o cursor para no meio; desce ==========
const MENU11 = [104.2, 107.15], CUR11 = [[104.6, 0], [105.1, 1], [105.65, 0], [106.05, .78], [106.4, .5]], TILT11 = [107.0, 107.9];
const curAt = t => { if (t <= CUR11[0][0]) return 0; for (let i = 1; i < CUR11.length; i++) { const [a, pa] = CUR11[i - 1], [b, pb] = CUR11[i]; if (t < b) return lerp(pa, pb, eio((t - a) / (b - a))); } return CUR11[CUR11.length - 1][1]; };
const HOLD11 = { lean: -.04, th: [.15, -.12], kn: [.05, 0], sh: [1.85, 1.65], el: [.75, .8], item: { k: 'sword', a: 2.95 } };
// o Arauto Rubro (decisão do usuário no storyboard): aparição muda na metade vermelha da janela, enquanto o cursor hesita; não fala, não ataca
const ARAUTO11 = [105.2, 105.8, 106.5, 107.0], MASK = new Uint8Array(W * H);
function arautoInWindow(t, camY) {
  const n = t < ARAUTO11[0] || t > ARAUTO11[3] ? 0 : t < ARAUTO11[1] ? Math.floor(lin(ARAUTO11[0], ARAUTO11[1], t) * 4.99) : t < ARAUTO11[2] ? 4 : Math.floor((1 - lin(ARAUTO11[2], ARAUTO11[3], t)) * 4.99);
  const fade = t > ARAUTO11[2] && t < ARAUTO11[3] + .4 && n === 0 ? 1 - lin(ARAUTO11[3], ARAUTO11[3] + .4, t) : 0;
  if (n <= 0 && fade <= 0) return 0;
  const [wx, wy0, wr] = Wd.FIN.win, wy = wy0 - camY, keep = [];
  for (let y = wy - wr; y <= wy + wr; y++) for (let x = wx; x <= wx + wr; x++) { const c = fb.get(x, y); if (c === C.stone || c === C.stoneD || c === C.stoneL || c === C.ink || c === C.rose || c === C.pale) keep.push([x, y, c]); }   // raios, aro, cubo e costura ficam na frente
  MASK.fill(0); fb.setClip(wx + 1, Math.max(0, wy - wr), wx + wr, Math.min(H, wy + wr));
  arauto(fb, wx + 18, wy - 1, 15, t, { n, mask: MASK, bottom: wy + wr, fade: 10, crownOnly: n === 0 ? fade : 0 }); fb.noClip();
  for (let i = 0; i < MASK.length; i++) if (MASK[i]) { const x = i % W, y = (i / W) | 0; if (x <= wx || Math.hypot(x - wx, y - wy) > wr - 4) MASK[i] = 0; }
  for (const [x, y, c] of keep) { fb.px(x, y, c); MASK[y * W + x] = 0; }
  return n;
}
function s11(t) {
  const camY = Math.round(lerp(0, 90, eio(lin(...TILT11, t)))); Wd.finalHall(fb, t, camY, .5);
  const an = arautoInWindow(t, camY);
  const fy = Wd.FIN.step - 15 - camY, k = hero(fb, Wd.FIN.kael, fy, 'kael', HOLD11, false, { lit: 1 });
  const hb = (t - 102) % .9 < .12 ? 1 : 0; fb.glow(k.front[0] + 1, k.front[1] - 9, 2 + hb, 8 + hb * 4, LIGHT);
  if (t > MENU11[0] - .1 && t < MENU11[1] + .25) { const y = slide(t, MENU11[0], MENU11[1], 330, 108); if (y !== null) { const p = curAt(t), h = choiceMenu(fb, t, 20, y, 140, ['REACENDER', 'LIBERTAR'], p, { bob: t < CUR11[CUR11.length - 1][0] }); mark(20, y, 140, h);
    if (y === 108 && t < MENU11[1]) say('menu', 'REACENDER LIBERTAR', 20, y, 140, h); } }
  window.SPLIT = Wd.FIN.win[0]; window.EMBER = k.front;
  return { split: Wd.FIN.win[0], reveal: an > 0 ? { n: an, L: ECLIPSE_STEPS[3] } : null };
}

// ========== eventos de som (consumidos por tools/make_audio.py) ==========
for (const c of T_.cues) if (c.speaker !== 'narrador') { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 12, 40); for (let i = 0; i < c.text.length; i += 2) if (c.text[i] !== ' ') ev('textblip', c.t0 + i / cps, { who: c.speaker }); }
const steps = (a, b, every, surf, v) => { for (let x = a; x < b; x += every) ev('step', x, { surf, v }); };
ev('blizzard', 0, { d: 18.3 }); steps(.1, 8.9, .25, 'snow', .3); ev('leather', GRIP1[0] + .2, { v: .5 }); ev('leather', GRIP1[0] + 1.0, { v: .5 });
steps(9.1, 17.6, .3, 'snow', .16); Wd.MARKS.forEach(m => ev('markblip', LEAD2[0] + (LEAD2[1] - LEAD2[0]) * (m - .02) / (.985 - .02))); ev('coldhum', 17.2, { d: 18.8 });
ev('snowfall', 20.2); ev('snowfall', 23.0); ev('shimmer', TITLE3[0]);
ev('hall', 27, { d: 9 }); steps(27.1, 33.5, .27, 'echo', .26); ev('icecrack', 29.4); ev('icecrack', 32.1); ev('frostfall', TOUCH4[0] + .3);
ev('silence', 36.0, { d: .7 }); ev('hall', 36.7, { d: 8.3, v: .7 }); steps(36.8, 42.4, .3, 'echo', .24); ev('stepstone', CLIMB5[1] - .05); ev('emberpulse', PULSE5[0] + .3); ev('emberpulse', PULSE5[0] + 1.2);
for (const [a, b] of REDS.filter(([a]) => a < 54)) { ev('flip', a, { up: 1 }); ev('flip', b, { up: 0 }); } FENDA6.forEach(([, a]) => ev('fendarip', a)); ev('glassbell', 47.3); ev('glassbell', 50.9); ev('avesso', 50.8, { d: 16.6 });
RISE7.forEach(([, , a]) => ev('rise', a + .1)); steps(54.0, 55.8, .22, 'echo', .25); ev('silverup', SHIELD7); ev('ignite', DRAW7); ev('bowdraw', AIM7); ev('astro', CAST7); ev('window', PARTY7); ev('swirl', SWIRL7[0], { d: SWIRL7[1] - SWIRL7[0] });
ev('silverup', REPEL8[0]); ev('repel', REPEL8[0] + .2); ev('bowdraw', AIM8[0]); ev('arrow', ARROW8[0]); ev('vinegrow', VINE8[0], { d: 1.5 }); ev('fendaclose', COVER8[0] + .4);
ev('flip', 67.2, { up: 0 }); ev('starbeam', BEAMB8[0]); ev('rune', RUNE8[0]); ev('dash', HOP8[0]); ev('slash', SLASH8[0]); ev('dissolve', SLASH8[1], { d: .8 });
ev('flip', 72.6, { up: 1 }); [0, 1, 2].forEach(i => ev('rise', WAVE8[0] + i * .2)); HITS8.forEach(a => { ev('hit', a); ev('hptick', a + .05, { d: .3 }); }); ev('armor', RAISE8[0]);
ev('ignite', KRAISE8[0]); ev('beam', BEAM8[0]); ev('fan', FAN8[0], { d: FAN8[1] - FAN8[0] }); ev('dissolve', FAN8[0] + .3, { d: 1.0 }); ev('flip', 80.2, { up: 0 }); MSG8.forEach(([, , a]) => ev('msg', a));
ev('silence', 82.0, { d: .7 }); ev('hall', 82.7, { d: 6.3, v: .6 }); steps(82.8, 87.8, .3, 'echo', .2); ev('sparkfall', 82.0, { d: 1.8 });
for (let x = 87.4; x < 107.3; x += .9) ev('heartbeat', x, { v: x < 89 ? .5 : .8 });
ev('hall', 89, { d: 26, v: .5 }); for (const id of ['ignira1', 'ignira2', 'ignira3']) if (cue(id)) ev('emberpulse', cue(id).t0 + .1);
ev('window', MENU11[0]); CUR11.forEach(([a]) => ev('cursor', a)); ev('araut', ARAUTO11[0]); ev('glint', ARAUTO11[3]); ev('pad', 104.8, { d: 115 - 104.8 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11];
const uiMask = new Uint8Array(W * H);
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = []; window.EMBER = null; window.SPLIT = null;
  fb.clear(C.ink); fb.noClip();
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t);
  uiMask.fill(0); for (const [x0, y0, x1, y1] of UI) for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) uiMask[y * W + x] = 1;
  let base = r.red ? ECLIPSE_STEPS[r.red] : LUT.full; if (r.white > 0) base = whiten(base, r.white);
  if (r.split !== undefined) out.present(fb, LUT.full, ECLIPSE_STEPS[3], (x, y) => !uiMask[y * W + x] && x > r.split);
  else if (base !== LUT.full) out.present(fb, base, LUT.full, (x, y) => uiMask[y * W + x] === 1);
  else out.present(fb, LUT.full);
  if (r.reveal) out.post(u32 => applyReveal(u32, fb.d, MASK, r.reveal.L, r.reveal.n, (x, y) => uiMask[y * W + x] === 1));
  if (r.swirl > 0 || r.shake) out.post(u32 => { const keep = u32.slice();
    if (r.swirl > 0) swirl(u32, r.swirl);
    if (r.shake) { const s = u32.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) u32[y * W + x] = s[y * W + clamp(x - r.shake, 0, W - 1)]; }
    for (let i = 0; i < u32.length; i++) if (uiMask[i]) u32[i] = keep[i]; });   // a interface não gira nem treme (memória do Cap. 4)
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
window.GOLDPX = () => { const o = []; for (let i = 0; i < fb.d.length; i++) if (fb.d[i] >= 38 && fb.d[i] <= 41) o.push([i % W, Math.floor(i / W), fb.d[i]]); return o; };
render(parseFloat(QS.get('t') ?? '0'));
window.READY = true;
