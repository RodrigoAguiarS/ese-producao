// film.js — direção do Capítulo 7: 11 cenas, câmera, interface (título, mensagem, nome gravado, caixas de Ignira e de Aurin) e textos visíveis.
// As falas vêm da timeline (voz) e de falas-texto.json (Aurin, só texto); a animação não depende do texto.
// Estrutura: a descida como viagem no tempo (superfície → pedra → memória em meia resolução → volta).
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, PROTECT, whiten, makeOut, mosaic, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { frame, dialog, message, slide, SKIN } from './serie/ui.js';
import { portrait, POSE, lerpPose, igniraBig } from './serie/chars.js';
import { hero, heroFront, POSE2 } from './serie/grupo.js';
import { iros, irosFront, irosPortrait, EXPR3, POSE3 } from './serie/ceu.js';
import { thessa, thessaFront, thessaPortrait, POSE4, EXPR4 } from './serie/muralha.js';
import { tinyFront } from './serie/avesso.js';
import { emberPortrait } from './serie/coroa.js';
import { aurinFront, aurinTiny, aurinPortrait, VIGIL, RAISE_BACK, oldSword, statue, pedestal, MEM, LUT_MEM, half, frontier, firstFlame, lantern } from './serie/aurin.js';
import * as Wd from './world.js';

const QS = new URLSearchParams(location.search), SB = QS.has('sb');   // ?sb=1: storyboard com a timeline provisória (antes das tomadas reais)
const T_ = await (await fetch(SB ? 'storyboard/timeline-provisoria.json' : 'timeline.json')).json();
const cfg = await (await fetch(SB ? 'storyboard/outro-provisorio.json' : 'outro.json')).json();
const FALAS = await (await fetch('falas-texto.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c')), M = new FB(90, 160);
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => { const k = SC.findIndex(([a, b]) => t >= a && t < b); return k < 0 ? SC.length - 1 : k; };

// —— máscara de UI e textos visíveis (readcheck) ——
let UI = [], TX = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const inUI = (x, y) => { for (const r of UI) if (x >= r[0] && y >= r[1] && x < r[2] && y < r[3]) return true; return false; };
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 46) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }

// —— escuridão da pedra: cada pixel escurece por degraus conforme a distância das luzes (o ouro é isento) ——
function darkness(lights, n = 2) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, c = fb.d[i]; if (c === T || PROTECT.has(c)) continue;
    let k = n; for (const [lx, ly, r0, r1] of lights) { const d = Math.hypot(x - lx, (y - ly) * 1.1); const s = d < r0 ? 0 : d < r1 ? (bayer(x, y) < (d - r0) / (r1 - r0) ? n : Math.max(0, n - 1)) : n; if (s < k) k = s; }
    let cc = c; for (let j = 0; j < k; j++) cc = DARK[cc]; fb.d[i] = cc; }
}

// —— legendas = caixa de diálogo: narração sem retrato; personagens com retrato; Ignira com o retrato de brasa (moldura dourada) ——
const BOX = { x: 8, w: 164, bottom: 236 };
const EXPR_OF = { iros1: 'preocupado', thessa1: 'firme', kael1: 'preocupado', kael2: 'preocupado', iros2: EXPR3.agitado, iros3: 'preocupado', nara1: 'decidido',
  kael3: 'espanto', nara2: 'neutro', thessa2: 'desvia', iros4: 'espanto', kael4: 'espanto', kael5: 'preocupado', kael6: 'espanto', kael7: 'dor', iros5: 'preocupado', nara3: 'preocupado' };
function face(c) { const e = EXPR_OF[c.id] || 'neutro';
  if (c.speaker === 'thessa') return (f, x, y) => thessaPortrait(f, x, y, EXPR4[e] ? e : 'firme', 32);
  if (c.speaker === 'iros') return (f, x, y) => irosPortrait(f, x, y, e);
  if (c.speaker === 'ignira') return (f, x, y) => emberPortrait(f, x, y, c.t0, { still: true });
  return (f, x, y) => portrait(f, x, y, c.speaker, e); }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1);
  if (c) { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 14, 40);
    if (c.speaker === 'narrador') { const lines = wrap(c.text, BOX.w - 14).length, h = lines * LINE + 11, y = BOX.bottom - h;
      dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps }); mark(BOX.x, y, BOX.w, h); return; }
    const y = BOX.bottom - 44; dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: c.text, t0: c.t0, cps, portrait: face(c), skin: c.speaker === 'thessa' ? SKIN.stone : c.speaker === 'ignira' ? SKIN.gold : SKIN.blue }); mark(BOX.x, y, BOX.w, 44); return; }
  // falas só de texto (Aurin, na memória): retrato na paleta da memória, moldura de pedra clara, digitação com blips
  const f = FALAS.find(f => t >= f.t0 && t < f.t1); if (!f) return;
  const y = BOX.bottom - 44, r = dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: f.text, t0: f.t0, cps: f.cps, portrait: (g, x, yy) => aurinPortrait(g, x, yy, f.id === 'aurin2' ? 'decidida' : 'serena', 32, { map: MEM }), skin: SKIN.stone });
  mark(BOX.x, y, BOX.w, 44); if (r.done) say(f.id, f.text, BOX.x + 45, y, BOX.w - 45, 44);
}
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });
const SIT = { lean: .05, crouch: 4.4, th: [1.45, 1.35], kn: [1.45, 1.3], sh: [.55, .35], el: [.75, .6] };
const SIT_SW = { ...SIT, sh: [1.05, .9], el: [1.3, 1.45], item: { k: 'sword', a: 3.05 } };
const KNEEL_SW = { lean: .12, crouch: 5, th: [1.4, -.2], kn: [1.5, 2.6], sh: [.95, .35], el: [-.15, .3], item: { k: 'sword', a: .04 } };
const lanternPose = f => { const p = POSE.walk(f); return { ...p, sh: [1.25, p.sh[1]], el: [-.35, p.el[1]], item: { k: 'sword', a: 2.05 } }; };

// ========== CENA 1: a manhã fria (0–9) — panorâmica para a esquerda: da vila sem fumaça até o templo; título ==========
const TITLE1 = [1.2, 5.6];
const camX1 = t => Math.round(lerp(160, 0, eio(lin(0, 5.6, t))));
function s1(t) {
  const camX = camX1(t); Wd.dawnHill(fb, t, camX);
  const breath = t => (step(t, 2) % 2 ? -0 : 0);
  for (const [w, x, y] of [['nara', 30, 173], ['kael', 58, 173], ['iros', 96, 180], ['thessa', 124, 180]]) { const X = x - camX, p = { ...SIT, bob: step(t + x * .1, 1.2) % 2 ? -1 : 0 };
    if (w === 'thessa') thessa(fb, X, y, p, true, { shield: 'back' }); else if (w === 'iros') iros(fb, X, y, t > 4.4 && t < 6.8 ? { ...p, sh: [1.1, .3], el: [.5, .6] } : p, true, { t }); else hero(fb, X, y, w, p, false, { bowOn: 1 }); }
  Wd.dawnFront(fb, t, camX);
  const v = Math.min(lin(TITLE1[0], TITLE1[0] + .4, t), 1 - lin(TITLE1[1] - .4, TITLE1[1], t));
  if (v > 0) { const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
    ['O NOME', 'DE AURIN'].forEach((s, i) => bigText(fb, s, Math.round(90 - measure(s)), 52 + i * 17, 2, rows, C.ink, vis));
    const c = 'CAPÍTULO 7', x = Math.round(90 - measure(c) / 2), y = 90; const tmp = new FB(180, 320); text(tmp, c, x, y, C.pale, null);
    for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(c) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
    if (v >= 1) { say('titulo', 'O NOME DE AURIN', 10, 52, 160, 34); say('capitulo', 'CAPÍTULO 7', 10, 86, 160, 14); } }
  return { lut: LUT.full };
}

// ========== CENA 2: a pergunta sem resposta (9–17) — médio no degrau; inserto da brasa que esmorece por degraus ==========
const INS2 = 10.6, DIM2 = [[11.7, 3], [12.1, 2], [15.7, 1], [16.2, 0]];
const emberStep = t => { let n = 4; for (const [a, k] of DIM2) if (t >= a) n = k; return n; };
function emberBig(cx, cy, n, t) {   // a brasa em close, por degraus de índice (4 = acesa … 0 = quase apagada)
  if (n >= 2) fb.glow(cx, cy, 3 + n * 2, 10 + n * 6, LIGHT, n >= 4 ? LIGHT : null);
  const cols = [[C.goldD], [C.gold, C.goldD], [C.goldL, C.gold, C.goldD], [C.goldW, C.goldL, C.gold, C.goldD], [C.goldW, C.goldW, C.goldL, C.gold, C.goldD]][n];
  for (let k = cols.length - 1; k >= 0; k--) fb.disc(cx, cy, 1.2 + k * 1.3, cols[cols.length - 1 - k]);
  if (n >= 3) { const fr = step(t, 12); for (let i = 0; i < 5; i++) { const ph = mod(t * .7 + i / 5, 1), X = Math.round(cx + Math.sin(i * 2.3 + fr * .3) * 3), Y = Math.round(cy - 4 - ph * 14); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .4 ? C.goldL : C.gold); } }
}
function s2(t) {
  if (t < INS2) { const r = Wd.stepMedium(fb, t); hero(fb, 34, 194, 'nara', { ...SIT, sh: [.3, .2] }, false, { bowOn: 1 });
    const draw = lin(9.0, 9.9, t), p = draw < 1 ? lerpPose(SIT, SIT_SW, eo(draw)) : SIT_SW; hero(fb, 92, 194, 'kael', p, false, { sheathed: draw < .5 });
    iros(fb, 150, 185, POSE.idle, true, { t }); return { lut: LUT.full }; }
  Wd.emberInsertBG(fb, t);
  const cx = 90, cy = 150;
  // Ignira em pé (ponta para cima) diante do rosto de Kael: lâmina, guarda, cabo; as duas mãos no cabo (a luva grande de couro em cima)
  igniraBig(fb, cx, cy, t, { len: 96, up: true, lit: 0 });
  for (let i = -11; i <= 11; i++) for (let j = -2; j <= 2; j++) fb.px(cx + i, cy + j, Math.abs(j) === 2 || Math.abs(i) === 11 ? C.ink : j < 0 ? C.mustard : C.bronze);
  fb.ellipse(cx, cy + 12, 9, 6, C.ink); fb.ellipse(cx, cy + 12, 8, 5, C.brown); fb.ellipse(cx - 2, cy + 10, 5, 2, C.tan); fb.px(cx - 3, cy + 9, C.sand);   // luva de forja (mão esquerda)
  fb.ellipse(cx, cy + 23, 7, 5, C.ink); fb.ellipse(cx, cy + 23, 6, 4, C.skin); fb.ellipse(cx - 2, cy + 21, 3, 1, C.skinL); fb.hline(cx - 4, cx + 4, cy + 26, C.skinS);
  emberBig(cx, cy, emberStep(t), t);
  return { lut: LUT.full };
}

// ========== CENA 3: o friso (17–27) — rolagem lateral para a direita com parallax; para no painel arrancado ==========
const PAN3 = [17.2, 24.4], PT3 = [[21.5, 22.9, -1], [22.9, 25.0, 1], [25.1, 27, 0]];
function s3(t) {
  const camX = Math.round(lerp(0, 160, eio(lin(...PAN3, t)))); Wd.friezeWall(fb, t, camX);
  const walking = t < PAN3[1], f = step(t, 8);
  hero(fb, 34, 190, 'nara', walking ? POSE.walk(f + 2) : POSE.idle, false, { bowOn: 1 }); hero(fb, 56, 190, 'kael', walking ? POSE.walk(f + 1) : POSE.idle, false, {});
  let ip = walking && t < 21.8 ? POSE.walk(f) : POSE.idle, flip = false; for (const [a, b, d] of PT3) if (t >= a && t < b) { ip = d === 0 ? POSE3.point : POSE3.point; flip = d < 0; }
  iros(fb, 88, 190, ip, flip, { t });
  Wd.friezeFront(fb, t, camX);
  return { lut: LUT.full };
}

// ========== CENA 4: a passagem (27–36) — mapa visto de cima; a poeira corre para a fresta; a laje desliza ==========
const DRAFT4 = [27.6, 31.2], PUSH4 = [30.9, 32.2], MSG4 = [31.9, 34.9];
function s4(t) {
  const slide4 = eio(lin(...PUSH4, t)); const r = Wd.templeTop(fb, t, { slide: slide4 }); const A = Wd.ALTAR4;
  Wd.draft(fb, t, ss(DRAFT4[0], DRAFT4[0] + .6, t) * (1 - lin(DRAFT4[1], DRAFT4[1] + .6, t)));
  const f = step(t, 8), walk = q => q > 0 && q < 1;
  const kq = lin(29.9, 30.8, t), tq = lin(29.7, 30.8, t);
  const kx = Math.round(lerp(58, A.x - A.w / 2 - 6, eo(kq))), ky = Math.round(lerp(176, A.y + A.h + 8, eo(kq))), tx = Math.round(lerp(126, A.x + A.w / 2 + 6, eo(tq))), ty = Math.round(lerp(180, A.y + A.h + 8, eo(tq)));
  tinyFront(fb, 132, 104, 'iros', 0, { point: t > 32.3 ? [-.6, .3] : null });
  tinyFront(fb, A.x - 2, A.y + A.h + 14, 'nara', f, { crouch: t > 27.3 && t < 31.6 });
  tinyFront(fb, kx, ky + (t > PUSH4[0] && t < PUSH4[1] ? -1 : 0), 'kael', walk(kq) ? f : 0, { back: true });
  tinyFront(fb, tx, ty + (t > PUSH4[0] && t < PUSH4[1] ? -1 : 0), 'thessa', walk(tq) ? f + 1 : 0, { back: true });
  msgWin(t, 'm1', 'PASSAGEM ANTIGA!', ...MSG4);
  return { lut: LUT.full };
}

// ========== CENA 5: o sinal (36–45) — a escada em corte; Kael desce com Ignira como lanterna; a câmera desce até a porta dos guardiões ==========
const DESC5 = [36.0, 41.6], WALK5 = [41.6, 42.6], TOUCH5 = [42.3, 44.6];
function pathPos(s) { const fi = clamp(Math.floor(s), 0, 3), q = clamp(s - fi, 0, 1), [x0, x1, y0, y1] = Wd.STAIR5.flights[fi]; return [lerp(x0, x1, q), lerp(y0, y1, q), x1 < x0]; }
function s5(t) {
  const sK = 4 * lin(...DESC5, t), [kx0, ky0] = pathPos(sK);
  const camY = Math.round(clamp(lerp(0, 400, ss(DESC5[0] + .3, DESC5[1] + .6, t)), 0, 400)); Wd.stairsSection(fb, t, camY);
  const f = step(t, 9), atFloor = t >= DESC5[1], fl = Wd.STAIR5.floor;
  const who = [['kael', 0], ['iros', .35], ['nara', .7], ['thessa', 1.05]]; let light = null;
  who.forEach(([w, lag], i) => {
    let x, y, flip; if (!atFloor) { const s = Math.max(0, sK - lag); [x, y, flip] = pathPos(s); if (sK - lag < 0) return; }
    else { const q = eo(lin(WALK5[0] + i * .1, WALK5[1] + i * .1, t)); x = lerp(40 + 0, [80, 58, 38, 104][i], q) - (i === 3 ? 0 : 0); y = fl; flip = false; if (i === 3) x = lerp(40, 98, eo(lin(WALK5[0], WALK5[1] + .3, t))); }
    const X = Math.round(x), Y = Math.round(y - camY), moving = !atFloor || t < WALK5[1] + .4;
    if (w === 'kael') { const p = moving ? lanternPose(f) : { ...POSE.idle, sh: [1.25, -.1], el: [-.35, .2], item: { k: 'sword', a: 2.05 } }; const o = hero(fb, X, Y, 'kael', p, flip, { lit: 1 }); light = [X + (flip ? -8 : 8), Y - 20]; }
    else if (w === 'iros') iros(fb, X, Y, moving ? POSE.walk(f + 1) : POSE.idle, flip, { t });
    else if (w === 'thessa') thessa(fb, X, Y, atFloor && t > TOUCH5[0] && t < TOUCH5[1] ? POSE.reach : moving ? POSE.walk(f + 3) : t > TOUCH5[1] ? POSE4.turn : POSE.idle, atFloor ? t > 44.2 : flip, { shield: 'back' });
    else hero(fb, X, Y, w, moving ? POSE.walk(f + 2) : POSE.idle, flip, { bowOn: 1 });
  });
  if (light) { darkness([[light[0], light[1], 26, 54], [70, 30 - camY, 10, 40]], 2); lantern(fb, light[0], light[1], 22, 1); }
  // glifo sob a mão de Thessa acende (ela reconhece)
  if (atFloor && t > TOUCH5[0] + .3 && t < TOUCH5[1] + .6) { const gx = 120 - 30 + 5 * 3, gy = 482 + Math.round(78 * .7) - camY; for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) if (bayer(gx + i, gy + j) < .5) fb.px(gx + i, gy + j, LIGHT[fb.get(gx + i, gy + j)]); }
  return { lut: LUT.full };
}

// ========== CENA 6: o monumento (45–54) — a luz de Ignira sobe pela estátua (inclinação para cima); o nome gravado ==========
const RISE6 = [46.6, 50.2], NAME6 = 50.4, FLARE6 = 48.0;
function s6(t) {
  if (t >= NAME6) {   // inserto: o pedestal e o nome, a luz passando da esquerda para a direita
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, y < 96 ? (bayer(x, y) < .3 ? C.night : C.ink) : y > 196 ? ((y - 196) % 9 === 0 ? C.ink : C.night) : C.ink);
    pedestal(fb, 90, 96, 172, 100, 'AURIN', { k: 4 });
    const lx = lerp(-20, 200, ss(NAME6 + .1, 53.4, t)); darkness([[lx, 146, 34, 86]], 2); fb.glow(lx, 150, 10, 30, LIGHT);
    if (t > 51.0) say('nome', 'AURIN', 10, 96, 160, 100);
    return { lut: LUT.full };
  }
  const rise = eio(lin(...RISE6, t)), camY = Math.round(lerp(150, 100, rise));
  Wd.crypt(fb, t, camY);
  pedestal(fb, 90, 300 - camY, 64, 18, 'AURIN'); statue(fb, 90, 300 - camY, t);
  // os quatro de costas diante do pedestal; Kael ergue Ignira acesa (a lâmina é a lanterna)
  const gy = 336 - camY; heroFront(fb, 38, gy, 'nara', 'back', { bowOn: 1 }); irosFront(fb, 116, gy, 'back', { t }); thessaFront(fb, 146, gy + 2, 'back', { shield: 'back' });
  const arm = lerp(1.1, 2.6, rise), kr = heroFront(fb, 72, gy, 'kael', 'back', { arms: [arm, .15], sheathed: false, t });
  const [hx, hy] = kr.hands[0], len = 15, flare = ss(FLARE6, FLARE6 + .4, t), ang = lerp(.2, .05, rise);
  for (let k = 0; k < len; k++) { const X = hx + Math.round(k * ang), Y = hy - 2 - k; fb.px(X, Y, k > len - 3 ? C.goldW : k % 2 ? C.goldL : C.gold); fb.px(X + 1, Y, C.goldD); }
  fb.line(hx - 3, hy - 1, hx + 3, hy - 1, C.bronze); fb.px(hx, hy - 1, C.goldW);
  const lx = hx + Math.round(len * ang * .6), ly = hy - 10;
  darkness([[lx, ly, 18 + 22 * rise + flare * 10, 52 + 30 * rise + flare * 14], [26, 10, 6, 30]], 2); lantern(fb, lx, ly, 20 + flare * 8, 1);
  if (flare > 0 && t < 50) { const fr = step(t, 12); for (let i = 0; i < 6; i++) { const a = fr * .5 + i * 1.05, R = 7 + flare * 3; fb.px(Math.round(lx + Math.cos(a) * R), Math.round(ly + Math.sin(a) * R), i % 2 ? C.goldL : C.gold); } }
  return { lut: LUT.full };
}

// ========== CENA 7: mil anos (54–62) — quadro fixo; ondas de luz dourada; mosaico até a memória (a estátua vira Aurin) ==========
const RAISE7 = [54.2, 55.2], WAVE7 = [56.4, 60.6], MZ7 = [59.6, 61.0, 62.0];
function memPeakFrame(t) {   // o pico da memória onde Aurin está em vigília (meia resolução), usado no fim da cena 7
  Wd.memSky(M, 40, 0, t); Wd.memMountains(M, 40, t);
  for (let y = 85; y < 160; y++) { const hw = 14 + (y - 85) * 1.2; for (let x = 0; x < 90; x++) if (Math.abs(x - 45) <= hw) M.px(x, y, y === 85 ? C.stoneL : Math.abs(x - 45) > hw - 1.5 ? C.ink : (x + y * 2) % 9 === 0 ? C.stoneD : C.stone); }
  aurinFront(M, 45, 85, 'front', { ...VIGIL, t });
}
function s7(t) {
  const mzN = t < MZ7[1] ? Math.round(1 + 11 * ss(MZ7[0], MZ7[1], t)) : Math.round(1 + 11 * (1 - ss(MZ7[1], MZ7[2], t)));
  if (t >= MZ7[1]) { memPeakFrame(t); half(fb, M); return { lut: LUT_MEM, post: mzN > 1 ? u => mosaic(u, mzN, 90, 140) : null }; }
  Wd.crypt(fb, t, 130);
  pedestal(fb, 90, 170, 64, 18, 'AURIN'); statue(fb, 90, 170, t);
  const rq = eo(lin(...RAISE7, t)), p = lerpPose(POSE.idle, POSE.raise, rq);
  heroFront(fb, 20, 184, 'nara', 'front', { bowOn: 1 }); iros(fb, 150, 184, POSE.idle, true, { t }); thessa(fb, 168, 186, POSE.idle, true, { shield: 'back' });
  hero(fb, 44, 184, 'kael', { ...p, item: { k: 'sword', a: lerp(2.05, 3.1, rq) } }, false, { lit: 1 });
  const lx = 52, ly = 150, w = lin(...WAVE7, t);
  darkness([[lx, ly, 20 + w * 140, 50 + w * 170], [90, 120, 10 + w * 60, 40 + w * 90]], 2);
  lantern(fb, lx, ly, 24 + w * 10, 1);
  for (let k = 0; k < 3; k++) { const R = mod(t * 26 + k * 30, 90) * w; if (R < 4) continue; for (let a = 0; a < 6.283; a += .02) { const X = Math.round(lx + Math.cos(a) * R), Y = Math.round(ly + Math.sin(a) * R * .8); if (X >= 0 && X < W && Y >= 0 && Y < H && bayer(X, Y) < .5 * (1 - R / 90)) fb.d[Y * W + X] = LIGHT[fb.d[Y * W + X]]; } }
  return { lut: LUT.full, post: mzN > 1 ? u => mosaic(u, mzN, 90, 140) : null };
}

// ========== CENA 8: Aurin e o Avesso (62–74) — memória em meia resolução; inclinação para baixo do Avesso invertido até Aurin no pico ==========
const TILT8 = [63.0, 70.0], GAP8 = [62, 74, 70, 166];
function s8(t) {
  const cam = Math.round(lerp(0, 136, eio(lin(...TILT8, t)))), gap = lerp(GAP8[2], GAP8[3], lin(GAP8[0], GAP8[1], t));
  Wd.memSky(M, cam, gap, t); Wd.memMountains(M, cam, t);
  aurinTiny(M, 45, 228 - cam, t);
  half(fb, M); return { lut: LUT_MEM };
}

// ========== CENA 9: o sacrifício (74–87) — Aurin de costas; a luz sobe pelo corpo; a cor volta dentro da luz; ela vira a fronteira; a primeira Chama; a espada fica ==========
const RAISE9 = [75.6, 77.0], LIT9 = 77.2, GOLD9 = [77.6, 80.2], COLV9 = [80.2, 81.4], LINE9 = [81.2, 82.6], PUSH9 = [82.6, 84.6], SHRINK9 = [84.2, 85.4], DROP9 = [80.3, 80.8], EMB9 = 85.3;
const GAP9 = 44, FY9 = Wd.PEAK9.y, SWX = 45;
let SWORD9 = null;
function s9(t) {
  const night = ss(PUSH9[0], PUSH9[1], t), gap = GAP9 - 80 * ss(PUSH9[0], PUSH9[1], t);
  Wd.memSky(M, 0, gap, t, { night, dark: true }); Wd.memPeakClose(M, t);
  const raise = eo(lin(...RAISE9, t)), gold = lin(...GOLD9, t), col = lin(...COLV9, t), lineK = lin(...LINE9, t);
  // Aurin de costas (até virar coluna de luz)
  if (col < 1) {
    const A = new FB(90, 160), arms = [lerp(.18, RAISE_BACK.arms[0], raise), lerp(.18, RAISE_BACK.arms[1], raise)], el = [lerp(.1, RAISE_BACK.el[0], raise), lerp(.1, RAISE_BACK.el[1], raise)];
    const r = aurinFront(A, 45, FY9, 'back', { arms, el, inward: false, sword: raise > .5 ? RAISE_BACK.sword : null, t, lit: t > LIT9 ? 1 : 0, wind: 1.3 });
    if (raise <= .5) { const [hx, hy] = r.hands[1]; oldSword(A, hx, hy + 1, .25, { len: 13 }); }
    // a luz sobe (dos pés e da espada ao mesmo tempo) e depois a figura se estreita numa coluna
    let x0 = 90, x1 = 0, y0 = 160, y1 = 0; for (let y = 0; y < 160; y++) for (let x = 0; x < 90; x++) if (A.d[y * 90 + x] !== T) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const hgt = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = A.d[y * 90 + x]; if (c === T) continue; const v = (y - y0) / hgt;
      const lit = gold > 0 && (bayer(x, y) < clamp((gold * 1.25 - (1 - v)) * 3, 0, 1) || bayer(x + 1, y) < clamp((gold * 1.25 - v) * 3, 0, 1));
      const sq = col > 0 ? Math.abs(x - 45) / Math.max(.6, (1 - col) * 12) : 0; if (sq > 1) continue;
      M.px(x, y, lit || col > 0 ? (col > .5 || (x + y) % 3 === 0 ? C.goldW : C.goldL) : c); }
    if (gold > 0 && col < 1) { const cx = 45, cy = (y0 + y1) / 2; M.glow(cx, cy, 4 + gold * 6, 10 + gold * 12, LIGHT); }
  }
  // a coluna se abre na linha horizontal (a fronteira) entre os dois mundos
  let LY = null, HW = 0;
  if (col > 0 && t < SHRINK9[1]) { const ly = Math.round(lerp(FY9 - 24, Math.max(10, gap + 4), ss(LINE9[0], LINE9[1], t)));
    const vy0 = Math.round(lerp(FY9 - 34, ly, lineK)); if (lineK < 1) for (let y = vy0; y <= FY9 - 1; y++) for (let x = 44; x <= 46; x++) M.px(x, y, x === 45 ? C.goldW : C.goldL);
    const hw = lerp(0, 50, ss(LINE9[0], LINE9[1], t)) * (1 - ss(SHRINK9[0], SHRINK9[1], t)); LY = ly; HW = hw; frontier(M, 45, ly, hw, 1 - ss(SHRINK9[0] + .6, SHRINK9[1], t) * .5, t);
    if (t > SHRINK9[0]) { const q = ss(SHRINK9[0], SHRINK9[1], t), Y = Math.round(lerp(ly, FY9 - 8, q)); for (let k = 0; k < 3; k++) M.px(45, Y + k, C.goldW); } }
  // a espada cai e fica cravada na rocha; a brasa nasce no engaste quando a Chama acende
  if (t >= DROP9[0]) { const q = eo(lin(...DROP9, t)), gy = Math.round(lerp(FY9 - 40, FY9 - 13, q)); SWORD9 = oldSword(M, SWX + 6, gy, 0, { len: 13, ember: ss(EMB9, EMB9 + .5, t) }); }
  if (t > SHRINK9[1] - .2) firstFlame(M, 45, FY9, t, ss(SHRINK9[1] - .2, SHRINK9[1] + .8, t));
  half(fb, M);
  // a cor verdadeira existe só onde está a luz de Aurin (corpo → coluna → linha → Chama) e vai embora com ela
  const fy = FY9 * 2, dith = (x, y) => bayer(x, y) * 5;
  let pick = null;
  if (t >= SHRINK9[0]) { const R = t < SHRINK9[1] ? 10 : lerp(18, 0, ss(85.9, 86.9, t)); const yy = t < SHRINK9[1] ? lerp((LY ?? 20) * 2, fy - 12, ss(SHRINK9[0], SHRINK9[1], t)) : fy - 10;
    if (R > 1) pick = (x, y) => Math.hypot(x - 90, y - yy) < R - dith(x, y) * .6; }
  else if (gold > 0 && col <= 0) { const R = 8 + gold * 24; pick = (x, y) => Math.hypot(x - 90, (y - (fy - 30)) * .75) < R - dith(x, y); }
  else if (col > 0 && LY === null) { const w = lerp(28, 6, col); pick = (x, y) => Math.abs(x - 90) < w - dith(x, y) && y > fy - 80 && y < fy; }
  else if (LY !== null && t < SHRINK9[0]) { const ly2 = LY * 2, w2 = HW * 2 + 8; pick = (x, y) => (Math.abs(y - ly2) < 9 - dith(x, y) && Math.abs(x - 90) < w2) || (Math.abs(x - 90) < 5 && y > ly2 && y < fy && lineK < 1); }
  return { lut: LUT_MEM, pickFull: pick };
}

// ========== CENA 10: a confirmação (87–98) — match cut na brasa (inserto de Ignira cravada); Kael ajoelhado; silêncio; a resposta ==========
const INS10 = 88.6, SIL10 = [90.8, 92.2];
function s10(t) {
  const [ex, ey] = SWORD9 ? [SWORD9[0] * 2, SWORD9[1] * 2] : [102, 158];
  if (t < INS10) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = (y - ey - 26) / 80; fb.px(x, y, y > ey + 24 ? (mod(Math.round((x - 90) / (0.5 + Math.max(0, d)) / 9), 3) === 0 ? C.ink : C.night) : bayer(x, y) < .2 ? C.night : C.ink); }
    igniraBig(fb, ex, ey, t, { len: 26, lit: 1 - lin(87.0, 88.4, t), ember: 1 }); lantern(fb, ex, ey, 18 * (1 - lin(87.0, 88.4, t) * .5), 1);
    return { lut: LUT.full };
  }
  Wd.crypt(fb, t, 172);
  pedestal(fb, 128, 170, 52, 16, 'AURIN'); statue(fb, 128, 170, t);
  heroFront(fb, 16, 184, 'nara', 'front', { bowOn: 1 }); irosFront(fb, 34, 182, 'front', { t }); thessaFront(fb, 172, 184, 'front', { shield: 'back' });
  const r = hero(fb, 70, 184, 'kael', KNEEL_SW, false, {});
  const pulse = t > SIL10[0] - .2 && t < 95.4 ? .5 + .5 * Math.sin((t - SIL10[0]) * Math.PI * 1.6) : .2;
  darkness([[78, 166, 16 + pulse * 10, 44 + pulse * 18], [26, -10, 6, 30], [128, 130, 6, 40]], 2);
  return { lut: LUT.full };
}

// ========== CENA 11: ela ainda espera (98–115) — geral fixo; a dúvida; Thessa desvia o olhar; o geral do alto; pergunta ==========
const TURN11 = 104.3, CUT11 = 107.0;
function s11(t) {
  if (t >= CUT11) {   // geral do alto da escada: tudo abaixo de y 176 (a pergunta ocupa o centro)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = y / H; fb.px(x, y, y < 180 ? (bayer(x >> 1, y >> 1) < .12 + v * .2 ? C.night : C.ink) : (mod(Math.round((x - 90) / (0.6 + (y - 180) / 120) / 10), 3) === 0 || (y - 180) % 11 === 0 ? C.ink : C.night)); }
    for (let y = 0; y < 200; y++) { const cx = 20 + y * .3, half = 4 + y * .05; for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) if (x >= 0 && x < W && ((x + y) & 1) === 0) fb.d[y * W + x] = LIGHT[fb.d[y * W + x]]; }
    const St = new FB(W, H); statue(St, 90, 228, t, { scale: 1 }); fb.blit(St, 0, 0); pedestal(fb, 90, 228, 34, 9, null);
    for (const [w, x, y, back] of [['nara', 66, 246, true], ['kael', 84, 246, true], ['iros', 108, 248, true], ['thessa', 136, 252, false]]) { const res = tinyFront(fb, x, y, w, 0, { back }); if (res.ember) { fb.px(res.ember[0], res.ember[1], C.goldL); window.EMBER = res.ember; } }
    darkness([[86, 238, 6, 26], [30, 40, 8, 60]], 1);
    return { lut: LUT.full };
  }
  Wd.crypt(fb, t, 130);
  pedestal(fb, 90, 170, 60, 17, 'AURIN'); statue(fb, 90, 170, t);
  hero(fb, 28, 184, 'nara', t > 101.0 && t < 103.4 ? POSE3.point : POSE.idle, false, { bowOn: 1 });
  const kr = hero(fb, 56, 184, 'kael', KNEEL_SW, false, {});
  iros(fb, 128, 184, POSE.idle, true, { t });
  const turned = t >= TURN11; thessa(fb, 156, 186, turned ? POSE4.turn : POSE.idle, !turned, { shield: turned ? 'hold' : 'back' });
  if (turned) { const q = ss(TURN11, TURN11 + .5, t); fb.px(166, 175, C.skinD); if (q > .5) { fb.px(165, 176, C.skinD); fb.px(166, 176, C.skinS); } }   // a mão cobre o centro vazio do sol do escudo
  darkness([[62, 168, 14, 40], [26, -10, 6, 30], [90, 120, 4, 30]], 2);
  return { lut: LUT.full };
}

// ========== eventos de som (consumidos por tools/make_audio.py) ==========
for (const c of T_.cues) if (c.speaker !== 'narrador') { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 14, 40); for (let i = 0; i < c.text.length; i += 2) if (c.text[i] !== ' ') ev('textblip', c.t0 + i / cps, { who: c.speaker }); }
for (const f of FALAS) for (let i = 0; i < f.text.length; i += 1) if (f.text[i] !== ' ') ev('textblip', f.t0 + i / f.cps, { who: 'aurin' });
const steps = (a, b, every, surf, v) => { for (let x = a; x < b; x += every) ev('step', x, { surf, v }); };
// 1
ev('coldwind', 0, { d: 9 }); ev('rooster', 2.6); ev('cloth', 5.0); ev('shimmer', TITLE1[0]);
// 2
ev('lowwind', 9, { d: 8 }); ev('leather', 9.1); ev('unsheathe', 9.3); ev('emberhum', INS2, { d: 6.4 }); DIM2.forEach(([a, n]) => ev('emberdim', a, { n }));
// 3
ev('interior', 17, { d: 10 }); steps(17.3, 24.4, .3, 'echo', .3); ev('fingerstone', 22.0); ev('fingerstone', 23.2); ev('pebble', 24.8); ev('draftwhistle', 26.2, { d: 1.0, v: .5 });
// 4
ev('draftwhistle', 27, { d: 4.4, v: .6 }); ev('interior', 27, { d: 9, v: .7 }); ev('kneel', 27.3); ev('dust', DRAFT4[0], { d: 3.4 }); steps(29.8, 30.8, .2, 'stone', .3); ev('slab', PUSH4[0], { d: PUSH4[1] - PUSH4[0] }); ev('discover', MSG4[0]); ev('window', MSG4[0]);
// 5
ev('cave', 36, { d: 9 }); steps(36.1, 41.6, .26, 'echo', .35); steps(41.6, 42.8, .22, 'echo', .25); ev('bladehum', 36, { d: 9, v: .6 }); [37.2, 39.0, 40.6, 42.9, 44.1].forEach(x => ev('drip', x)); ev('stonehand', TOUCH5[0] + .3); ev('glyph', TOUCH5[0] + .4);
// 6
ev('crypt', 45, { d: 9 }); steps(45.0, 46.2, .25, 'echo', .25); ev('bladehum', 45, { d: 5.4, v: .7 }); ev('flare', FLARE6); [48.0, 48.6, 49.2, 49.8].forEach(x => ev('emberbeat', x)); ev('sweep', NAME6 + .1, { d: 3 });
// 7
ev('crypt', 54, { d: 6 }); ev('charge', RAISE7[0]); ev('goldrise', WAVE7[0], { d: 4.2 }); ev('mosaic', MZ7[0]); ev('mosaic', MZ7[1]);
// 8
ev('rumble', 62, { d: 12 }); ev('mutedwind', 62, { d: 12 }); ev('cape', 63, { d: 11 }); ev('glasscrack', 64.5); ev('glasscrack', 68.2); ev('glasscrack', 71.9);
// 9
ev('rumble', 74, { d: .1 }); ev('silence', 74.0, { d: 1.0 }); ev('breath', 75.05); ev('cape', 75.0, { d: 5 }); ev('mutedwind', 75.0, { d: 9.6 }); ev('charge', RAISE9[0]); ev('goldrise', GOLD9[0], { d: GOLD9[1] - GOLD9[0] });
ev('column', COLV9[0], { d: 1.2 }); ev('swordfall', DROP9[1]); ev('frontier', LINE9[0], { d: 1.4 }); ev('recede', PUSH9[0], { d: 2.0 }); ev('flameborn', SHRINK9[1] - .2); ev('emberpop', EMB9); ev('nightwind', PUSH9[1], { d: 2.4 });
// 10
ev('crypt', 87, { d: 11 }); ev('kneel', 88.7); ev('silence', SIL10[0], { d: SIL10[1] - SIL10[0] }); ev('emberbeat', 92.3); ev('emberbeat', 93.2); ev('emberbeat', 94.1);
// 11
ev('crypt', 98, { d: 9 }); ev('shield', TURN11); ev('pad', 105.2, { d: 115 - 105.2 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11];
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = []; window.EMBER = null;
  fb.clear(C.ink); fb.noClip(); M.clear(C.ink);
  if (sceneAt(t) >= 9 || !SWORD9) { const k = sceneAt(t); if (k >= 9 && !SWORD9) s9(86.5); }   // posição do match cut calculada mesmo ao renderizar fora de ordem
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t);
  const lut = r.lut || LUT.full, pk = r.pickFull, pick = (UI.length || pk) ? (x, y) => inUI(x, y) || (pk ? pk(x, y) : false) : null;
  out.present(fb, lut, pick ? LUT.full : null, pick);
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
window.GOLDPX = () => { const o = []; for (let i = 0; i < fb.d.length; i++) if (fb.d[i] >= 38 && fb.d[i] <= 41) o.push([i % W, Math.floor(i / W), fb.d[i]]); return o; };
render(parseFloat(QS.get('t') ?? '0'));
window.READY = true;
