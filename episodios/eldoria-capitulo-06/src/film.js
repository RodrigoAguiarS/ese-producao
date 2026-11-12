// film.js — direção do Capítulo 6: 11 cenas, câmera, interface (relógio do céu, menu sem hesitação, mensagens, contador de moradores, janela de inimigo,
// a caixa muda de Ignira) e textos visíveis. As falas vêm da timeline; a animação não depende do texto. Estrutura em escala crescente: estrada → vila → céu.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, RGB, PROTECT, ECLIPSE_STEPS, lutFrom, whiten, darkenKeep, makeOut, mosaic, swirl, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { frame, dialog, message, slide, SKIN, cursor } from './serie/ui.js';
import { portrait, POSE, lerpPose, rasgado } from './serie/chars.js';
import { hero, heroFront, POSE2 } from './serie/grupo.js';
import { iros, irosFront, irosPortrait, EXPR3, POSE3, skyClock, tiny, fenda } from './serie/ceu.js';
import { thessa, thessaFront, thessaPortrait, POSE4, EXPR4, silverCurtain, vine, sapArrow, tiny4, rasgadoClimb } from './serie/muralha.js';
import { tinyFront } from './serie/avesso.js';
import { arauto, applyReveal, rasgadoLook, odrin2, ODRIN, lia2, villager, steam, bucket, bossWin, silentBox, goldColumn, glint } from './serie/coroa.js';
import * as Wd from './world.js';

const QS = new URLSearchParams(location.search), SB = QS.has('sb');   // ?sb=1: storyboard com a timeline provisória (antes das tomadas reais)
const T_ = await (await fetch(SB ? 'storyboard/timeline-provisoria.json' : 'timeline.json')).json();
const cfg = await (await fetch(SB ? 'storyboard/outro-provisorio.json' : 'outro.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c')), MASK = new Uint8Array(W * H);
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => { const k = SC.findIndex(([a, b]) => t >= a && t < b); return k < 0 ? SC.length - 1 : k; };
const shakeAt = (t, hits, amp = 1) => { for (const h of hits) { const k = Math.floor((t - h) * 30); if (k >= 0 && k < 8) return Math.round([3, -3, 2, -2, 1, -1, 0, 0][k] * amp); } return 0; };
function shiftFB(dx, dy) { if (!dx && !dy) return; const s = fb.d.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = clamp(x - dx, 0, W - 1), sy = clamp(y - dy, 0, H - 1); fb.d[y * W + x] = s[sy * W + sx]; } }
const DK = [0, 1, 2, 3, 4].map(n => darkenKeep(LUT.full, n * .08));   // o céu escurece em degraus (o ouro fica)
const SILENT = T_.silent_box || [99.6, 101.7];

// —— máscara de UI e textos visíveis (readcheck) ——
let UI = [], TX = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const inUI = (x, y) => { for (const r of UI) if (x >= r[0] && y >= r[1] && x < r[2] && y < r[3]) return true; return false; };
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 46) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }

// —— legendas = caixa de diálogo: narração sem retrato; personagens com retrato ——
const BOX = { x: 8, w: 164, bottom: 236 };
const EXPR_OF = { nara1: EXPR3.ironico, iros1: EXPR3.agitado, iros2: 'preocupado', kael1: 'preocupado', kael2: 'decidido', nara2: 'decidido', thessa1: 'firme', kael3: 'espanto',
  thessa2: 'ordem', nara3: 'espanto', iros3: 'preocupado', thessa3: 'ordem', kael4: 'decidido', iros4: 'espanto', nara4: 'espanto', kael5: 'decidido', kael6: 'preocupado',
  iros5: 'preocupado', thessa4: 'decidida', kael7: 'preocupado' };
function face(c) { const e = EXPR_OF[c.id] || 'neutro';
  if (c.speaker === 'thessa') return (f, x, y) => thessaPortrait(f, x, y, EXPR4[e] ? e : 'firme', 32, { silhouette: c.offscreen });
  if (c.speaker === 'iros') return (f, x, y) => irosPortrait(f, x, y, e);
  return (f, x, y) => portrait(f, x, y, c.speaker, e); }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 14, 40);
  if (c.speaker === 'narrador') { const lines = wrap(c.text, BOX.w - 14).length, h = lines * LINE + 11, y = BOX.bottom - h;
    dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps }); mark(BOX.x, y, BOX.w, h); return; }
  const y = BOX.bottom - 44; dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: c.text, t0: c.t0, cps, portrait: face(c), skin: c.speaker === 'thessa' ? SKIN.stone : SKIN.blue }); mark(BOX.x, y, BOX.w, 44);
}
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });
const ground = (x, y, w = 7, c = C.umber) => { for (let i = -w; i <= w; i++) fb.px(x + i, y + 1, bayer(x + i, y) < .55 ? c : T); };

// ========== CENA 1: o retorno (0–9) — travelling para a direita; o arenito vira capim; o primeiro pulso vermelho; título ==========
const TITLE1 = [4.4, 8.6], FLICK1 = [3.4, 3.5];
const camX1 = t => lerp(0, 300, lin(0, 9, t)) + Math.sin(t * .9) * 2;
function s1(t) {
  const camX = camX1(t); Wd.road(fb, t, camX);
  const f = step(t, 8), red = t >= FLICK1[0] && t < FLICK1[1];
  for (const [w, x] of [['kael', 50], ['nara', 76], ['iros', 102], ['thessa', 128]]) { const p = POSE.walk(f + x);
    for (let i = -7; i <= 7; i++) fb.px(x + i, Wd.GY1 + 1, red ? (bayer(x + i, 0) < .7 ? C.hot : C.red) : bayer(x + i, Wd.GY1) < .6 ? C.umber : T);
    if (w === 'thessa') thessa(fb, x, Wd.GY1, p, false, { shield: 'back', lance: 3.0, lanceHand: 1 }); else if (w === 'iros') iros(fb, x, Wd.GY1, p, false, { t }); else hero(fb, x, Wd.GY1, w, p, false, { bowOn: 1 }); }
  const v = Math.min(lin(TITLE1[0], TITLE1[0] + .4, t), 1 - lin(TITLE1[1] - .4, TITLE1[1], t));
  if (v > 0) { const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
    ['A COROA', 'DE VIDRO'].forEach((s, i) => bigText(fb, s, Math.round(90 - measure(s)), 52 + i * 17, 2, rows, C.ink, vis));
    const c = 'CAPÍTULO 6', x = Math.round(90 - measure(c) / 2), y = 90; const tmp = new FB(180, 320); text(tmp, c, x, y, C.pale, null);
    for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(c) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
    if (v >= 1) { say('titulo', 'A COROA DE VIDRO', 10, 52, 160, 34); say('capitulo', 'CAPÍTULO 6', 10, 86, 160, 14); } }
  return { lut: LUT.full };
}

// ========== CENA 2: a hora vermelha (9–18) — contra-plongée fixo; a paleta passa ao vermelho em 4 degraus e volta ==========
const RED2 = [[11.4, 1], [11.6, 2], [11.8, 3], [12.0, 4], [13.1, 3], [13.3, 2], [13.5, 1], [13.7, 0], [16.3, 2], [16.5, 1], [16.7, 0]], CLOCK2 = [12.6, 17.7];
const redStep = t => { let n = 0; for (const [a, k] of RED2) if (t >= a) n = k; return n; };
function s2(t) {
  const n = redStep(t); Wd.crest(fb, n >= 3 ? 11.7 : t);   // no degrau vermelho o vento para (o capim congela)
  const look = ss(11.5, 12.0, t) * (1 - ss(14.0, 14.8, t));
  for (const [w, x] of [['nara', 38], ['kael', 66], ['iros', 104], ['thessa', 138]]) { const y = Wd.crestY(x);
    const p = w === 'nara' && t < 11.4 ? lerpPose(POSE.idle, POSE.lookUp, ss(9.4, 10.0, t)) : lerpPose(POSE.idle, POSE.lookUp, look);
    if (w === 'thessa') thessa(fb, x, y, look > .5 ? POSE.lookUp : POSE.idle, true, { shield: 'back', lance: 3.0, lanceHand: 1 });
    else if (w === 'iros') iros(fb, x, y, t > 12.3 && t < 17 ? POSE3.point : p, true, { t });
    else hero(fb, x, y, w, p, w === 'kael' ? false : false, { bowOn: 1 }); }
  const cw = slide(t, ...CLOCK2, -60, 8); if (cw !== null) { skyClock(fb, t, cw, 46, .5, { mark: .5 }); if (n > 0 || step(t, 3) % 2) { fb.disc(cw + 20, 46 + 7, 2.6, C.hot); fb.px(cw + 20, 46 + 7, C.rose); } mark(cw, 46, 40, 26); if (cw === 8 && t < CLOCK2[1]) say('relogio', 'RELÓGIO DO CÉU', 8, 46, 40, 26); }
  return { lut: ECLIPSE_STEPS[n] };
}

// ========== CENA 3: o vale vermelho (18–26) — de costas na crista; avanço lento; a leitura desce até Vau-do-Ferro ==========
const LINE3 = [19.2, 20.6];
function s3(t) {
  const push = lin(18, 26, t); Wd.valley(fb, t, push);
  const off = Math.round(push * 4);
  heroFront(fb, 44, 190 + off, 'nara', 'back', { bowOn: 1 }); heroFront(fb, 76, 192 + off, 'kael', 'back', {});
  const ir = irosFront(fb, 108, 190 + off, 'back', { t, arms: [.15, t > 18.6 ? 2.15 : .15] }); thessaFront(fb, 138, 192 + off, 'back', { shield: 'back', lance: 3.0 });
  const q = lin(...LINE3, t); if (q > 0) { const [hx, hy] = ir.hands[1], ex = Wd.VALE.x, ey = Wd.VALE.y + 2;
    for (let s = 0; s < q; s += .025) { const X = Math.round(lerp(hx, ex, s)), Y = Math.round(lerp(hy - 2, ey, s) - Math.sin(s * Math.PI) * 16); if (mod(Math.round(s * 40) - step(t, 10), 3) === 0) { fb.px(X, Y, C.white); fb.px(X + 1, Y, C.sky); } } }
  return { lut: LUT.full };
}

// ========== CENA 4: a decisão (26–34) — close do retrato grande de Kael; menu sem hesitação; corte para a corrida ==========
const MENU4 = [28.3, 31.15], SEL4 = 28.9, RUN4 = 31.2;
function s4(t) {
  if (t >= RUN4) {
    const camX = (t - RUN4) * 64; Wd.runPath(fb, t, camX); const f = step(t, 12);
    for (const [w, x] of [['thessa', 120], ['kael', 104], ['nara', 90], ['iros', 76]]) { const y = 182 + Math.round(Math.sin((x + camX) * .02) * 3) + (f % 2 ? -1 : 0);
      if (w === 'thessa') tiny4(fb, x, y, 'thessa', f); else tiny(fb, x, y, w, f, { ember: w === 'kael' }); }
    for (let i = 0; i < 10; i++) { const ph = mod(t * 3 + i * .1, 1), X = Math.round(70 - ph * 30 + hash(i, 4) * 50), Y = Math.round(183 - ph * 5); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, C.tan); }
    return { lut: LUT.full };
  }
  Wd.closeBG(fb, t);
  const e = t < 27.6 ? 'preocupado' : 'decidido', blink = mod(t, 3.1) < .1;
  portrait(fb, 4, 66, 'kael', blink ? { brow: .8, eye: .1, mouth: 'grit' } : e, 84);
  const mx = slide(t, MENU4[0], MENU4[1], 190, 104); if (mx !== null) { frame(fb, mx, 112, 70, 30); text(fb, 'IR AGORA', mx + 16, 118, C.white, C.ink); text(fb, 'ESPERAR', mx + 16, 129, C.steel, C.ink);
    const flash = t > SEL4 && step(t, 12) % 2; if (!flash) cursor(fb, mx + 3, 118); if (t > SEL4) fb.hline(mx + 16, mx + 16 + measure('IR AGORA'), 126, C.sky); mark(mx, 112, 70, 30); }
  if (mx === 104 && t < MENU4[1]) say('menu4', 'IR AGORA ESPERAR', 104, 112, 70, 30);
  return { lut: LUT.full };
}

// ========== CENA 5: Vau-do-Ferro (34–45) — a câmera desce das chaminés à rua; Odrin apaga a forja; Lia corre para Kael ==========
const TILT5 = [34.2, 38.4], CAM5 = [0, 290], POUR5 = [39.5, 40.3], LIA5 = [39.7, 41.2], VILL5 = 41.6;
function s5(t) {
  const camY = Math.round(lerp(...CAM5, eio(lin(...TILT5, t)))), r = Wd.villageTall(fb, t, camY), gy = r.streetY;
  // fumaça das chaminés de trás: corre enquanto há brasa; vira vapor quando as forjas apagam
  for (let i = 0; i < 5; i++) { const cxw = [22, 58, 96, 134, 170][i], cyw = 248 - (i % 2) * 14 - camY, doused = t > 41.4 + i * .35;
    if (doused) steam(fb, cxw, cyw, t, 41.4 + i * .35, { d: 2.6, n: 10, h: 26, k: .6 });
    else for (let k = 0; k < 6; k++) { const ph = mod(t * .45 + k / 6 + i * .17, 1), X = Math.round(cxw - ph * 10 + Math.sin(ph * 5 + i) * 2), Y = Math.round(cyw - ph * 34); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .4 ? C.silver : C.steel); } }
  const fireK = 1 - lin(POUR5[0] + .5, POUR5[1] + .5, t); Wd.forgeFire(fb, t, r.forgeFire[0], r.forgeFire[1], fireK);
  if (t > POUR5[0] + .4) steam(fb, r.forgeFire[0], r.forgeFire[1], t, POUR5[0] + .4, { d: 4, n: 22, h: 54 });
  if (gy < 330) {
    // Odrin: de costas para a rua, joga o balde na fornalha; depois vira para Kael
    const op = t < POUR5[0] ? ODRIN.sling : t < POUR5[1] + .3 ? lerpPose(ODRIN.sling, ODRIN.pour, Math.sin(lin(POUR5[0], POUR5[1] + .3, t) * Math.PI)) : t > 42.2 ? ODRIN.lead : ODRIN.sling;
    const ob = odrin2(fb, 132, gy, op, t > 41.0); if (t < POUR5[1] + .2) bucket(fb, ob.back[0], ob.back[1], ss(POUR5[0], POUR5[1], t));
    // os quatro entram correndo pela esquerda
    const enter = eo(lin(37.6, 39.4, t)), f = step(t, 10), run = t < 39.4;
    const P = [['iros', -30, 16], ['nara', -22, 40], ['kael', -12, 64], ['thessa', -40, 92]];
    for (const [w, x0, x1] of P) { const x = Math.round(lerp(x0, x1, enter)), p = run ? POSE.run(f + x0) : w === 'thessa' && t > 40.6 ? POSE4.point : POSE.idle;
      ground(x, gy, 6, C.dbrown);
      if (w === 'thessa') thessa(fb, x, gy, p, false, { shield: 'back', lance: 3.0, lanceHand: 1 }); else if (w === 'iros') iros(fb, x, gy, p, false, { t }); else hero(fb, x, gy, w, p, false, { bowOn: 1 }); }
    // Lia corre da forja e se agarra a Kael
    const lq = eio(lin(...LIA5, t)); if (t > LIA5[0] - .3) lia2(fb, Math.round(lerp(150, 72, lq)), gy, lq < 1 ? POSE.run(step(t, 12)) : POSE.cower, true);
    // moradores cruzam a rua para a esquerda (para a colina)
    for (let i = 0; i < 6; i++) { const q = lin(VILL5 + i * .35, VILL5 + i * .35 + 3, t); if (q <= 0 || q >= 1) continue; villager(fb, Math.round(lerp(190, -12, q)), gy + 6 + (i % 2) * 3, i, step(t, 10) + i, { flip: true }); }
  }
  return { lut: LUT.full };
}

// ========== CENA 6: além da ponte (45–54) — plongée sobre o ombro, panorâmica para a direita; as fendas abrem em fila ==========
const ROW6T = [47.0, 48.0, 49.0, 50.0, 51.0, 52.0], SW6 = [53.0, 54.0];
function s6(t) {
  const camX = lerp(0, 36, eio(lin(45, 52.5, t))), r = Wd.rooftop(fb, t, camX);
  Wd.ROW6.forEach(([wx, wy], i) => { const x = Math.round(wx - camX * .7), k = ss(ROW6T[i], ROW6T[i] + .45, t); if (k > 0) fenda(fb, x, wy, 18, t, k, i * 3);
    if (t > ROW6T[i] + .6) { const q = mod((t - ROW6T[i] - .6) * .18 + i * .13, 1), sx = Math.round(x - 6 - q * 22), sy = Math.round(wy + 2 + q * 18); if (sy < 118) rasgado(fb, sx, sy, t, 10, i + 2, { flip: true }); } });
  Wd.roofFront(fb, t);
  const nx = 38, ny = Wd.roofY(nx); hero(fb, nx, ny, 'nara', t < 46.8 ? POSE2.crouchAim : POSE.kneel, false, { bowOn: 1 });
  const ix = 104, iy = Wd.roofY(ix) - 1; iros(fb, ix, iy, t > 48.4 && t < 52.6 ? POSE3.point : POSE.idle, false, { t });
  return { lut: LUT.full, post: t > SW6[0] ? u => swirl(u, lin(...SW6, t)) : null };
}

// ========== CENA 7: a ponte (54–66) — batalha de perfil; prata, cipó, o golpe dourado; os moradores a salvo ==========
const CUR7 = [56.6, 59.6], LIAR = [58.4, 60.4], VINE7 = [59.3, 60.3], JUMP7 = [60.1, 60.6], SLASH7 = 61.0, WAVE7 = [61.0, 62.2];
const RAS7 = [[200, 24, 54.3, 2], [222, 24, 54.9, 3], [244, 14, 55.5, 4]];
function s7(t) {
  Wd.bridgeSide(fb, t, {}); const dy = Wd.DECK - 4, f = step(t, 10);
  // moradores subindo a colina ao longe (à esquerda, no alto), guiados por Odrin
  for (let i = 0; i < 12; i++) { const q = lin(55 + i * .4, 64 + i * .4, t); if (q <= 0 || q >= 1) continue; const X = Math.round(30 - q * 30 + i * 2), Y = Math.round(132 - q * 10); fb.px(X, Y, C.ink); fb.px(X, Y - 1, i === 0 ? C.silver : C.skinS); }
  // Rasgados: atravessam pela direita; a parede de prata os empurra; o golpe dourado os desfaz
  const front = t > SLASH7 ? (t - SLASH7) * 160 + 40 : -999;
  RAS7.forEach(([x0, s, t0, seed], i) => { const adv = Math.max(0, t - t0) * 26, wall = 128 + i * 12, knock = t > CUR7[0] + .2 ? Math.min(18, (t - CUR7[0] - .2) * 60) * (1 - lin(CUR7[1], CUR7[1] + 1.5, t)) : 0;
    const x = Math.round(Math.max(wall, x0 - adv) + knock), dis = front > -999 ? clamp((front - (x - 40)) / 30, 0, 1) : 0;
    if (t < t0 || dis >= 1) return; rasgado(fb, x, dy, t + i, s, seed, { flip: true, lunge: Math.sin(t * 3 + i) * .3, dissolve: dis }); });
  // um Rasgado sobe pelo pilar e escapa por baixo até perto de Lia
  const rc = lin(56.0, 58.6, t), rl = lin(58.6, 60.2, t), disL = clamp((t - SLASH7) / .5, 0, 1);
  if (t > 56 && disL < 1) { if (rc < 1) rasgadoClimb(fb, Wd.PIERS[1] + 2, Math.round(lerp(dy + 40, dy, rc)), t, 14, 9, { side: -1 }); else rasgado(fb, Math.round(lerp(Wd.PIERS[1] - 4, 42, eo(rl))), dy, t, 14, 9, { flip: true, lunge: .6, dissolve: disL }); }
  // Thessa: no meio da ponte, escudo; a parede de prata
  thessa(fb, 112, dy, t > CUR7[0] - .4 && t < CUR7[1] + .5 ? POSE4.brace : POSE.idle, false, { shield: 'hold', glow: ss(CUR7[0] - .3, CUR7[0], t) * (1 - lin(CUR7[1], CUR7[1] + .6, t)), t });
  silverCurtain(fb, 124, 104, 62, 5, ss(CUR7[0], CUR7[0] + .4, t) * (1 - lin(CUR7[1], CUR7[1] + .5, t)), t);
  // Iros atrás de Thessa
  iros(fb, 88, dy, t > 55 && t < 57 ? POSE3.point : POSE.idle, false, { t });
  // Lia (perto da cabeceira oeste) e o cipó de Nara que a puxa
  const lx = t < VINE7[0] ? 30 : Math.round(lerp(30, 12, eo(lin(...VINE7, t)))); lia2(fb, lx, dy, t > LIAR[0] ? POSE.cower : POSE.idle, false);
  const np = t >= 58.8 && t < 59.25 ? POSE2.aim : t >= 59.25 && t < 59.7 ? POSE2.loose : POSE2.bowIdle; hero(fb, 60, dy, 'nara', np, true, { bowOn: 1 });
  if (t >= 59.25 && t < VINE7[0]) { const q = lin(59.25, VINE7[0], t); sapArrow(fb, lerp(54, 30, q), dy - 12, lerp(50, 26, q), dy - 11); }
  const vk = eo(lin(...VINE7, t)) * (1 - lin(62.5, 63.2, t)); if (vk > 0) vine(fb, 4, dy - 8, lx + 1, dy - 10, vk, t, { taut: true });
  // Kael: pula na frente de Lia e golpeia (o ouro corre pela ponte)
  const kx = t < JUMP7[0] ? 76 : Math.round(lerp(76, 46, eo(lin(...JUMP7, t)))), hop = t > JUMP7[0] && t < JUMP7[1] ? Math.round(Math.sin(lin(...JUMP7, t) * Math.PI) * 8) : 0;
  const kp = t < JUMP7[0] ? POSE2.guard : t < SLASH7 ? POSE2.slashUp : t < SLASH7 + .5 ? POSE2.slash : POSE2.guard;
  hero(fb, kx, dy - hop, 'kael', kp, false, { lit: 1 });
  if (t > SLASH7 && t < WAVE7[1]) { const q = lin(...WAVE7, t), X = Math.round(lerp(kx + 10, 190, q)); for (let y = dy - 30; y < dy + 2; y++) for (let x = X - 10; x <= X; x++) if (bayer(x, y) < (1 - (X - x) / 10) * (1 - q * .5)) fb.px(x, y, (X - x) < 3 ? C.goldW : C.goldL); fb.glow(kx + 8, dy - 14, 4, 26 * (1 - q), LIGHT, null, 1); }
  msgWin(t, 'm1', 'RASGADOS NA PONTE!', 54.3, 57.2); msgWin(t, 'm2', 'REPELIDOS!', 57.4, 60.2); msgWin(t, 'm3', 'DESFEITOS!', 61.3, 64.1); msgWin(t, 'm4', 'MORADORES A SALVO! 12/12', 62.6, 65.95, 66);
  const sh = shakeAt(t, [CUR7[0], SLASH7], 1); shiftFB(sh, 0);
  let L = LUT.full; if (t < 54.3) L = whiten(L, 1 - lin(54, 54.3, t)); if (t > SLASH7 && t < SLASH7 + .07) L = whiten(L, .5);
  return { lut: L, ui: t < 54.3 ? false : undefined };
}

// ========== CENA 8: o céu escurece (66–77) — da ponte para o leste; a figura aparece nas nuvens por troca de tabela; os Rasgados param e olham ==========
const DARK8 = [[66.9, 1], [67.5, 2], [68.1, 3], [68.6, 4]], REV8 = [[69.8, 1], [70.4, 2], [71.0, 3], [71.6, 4]], LOOK8 = [69.9, 70.8], APP8 = [73.6, 77];
const stepOf = (t, tab) => { let n = 0; for (const [a, k] of tab) if (t >= a) n = k; return n; };
function s8(t) {
  const dk = stepOf(t, DARK8); Wd.bridgePersp(fb, t, { dark: dk / 4 * .6 }); MASK.fill(0);
  const n = stepOf(t, REV8), app = eio(lin(...APP8, t));
  arauto(fb, 90, Math.round(98 + app * 3), 34 + app * 4, t, { n, mask: MASK, bottom: Wd.VP.y - 4 });
  // Rasgados no meio da ponte: avançam, param e viram a cabeça para o céu
  const look = ss(...LOOK8, t);
  [[66, 160, 16, 3], [112, 158, 14, 4], [90, 156, 12, 5], [134, 166, 20, 6], [48, 168, 20, 7]].forEach(([x0, y, s, seed], i) => { const adv = Math.min(t, LOOK8[0]) - 66, yy = Math.round(y + adv * 1.1), x = Math.round(x0 + (x0 - 90) * adv * .03);
    rasgadoLook(fb, x, yy, t + i, s, seed, look, { flip: x0 < 90 }); });
  // os quatro de costas no primeiro trecho da ponte
  heroFront(fb, 52, 188, 'nara', 'back', { bowOn: 1 }); heroFront(fb, 78, 190, 'kael', 'back', { arms: [.15, .15] }); irosFront(fb, 104, 188, 'back', { t }); thessaFront(fb, 130, 190, 'back', { shield: 'back', lance: 3.0 });
  return { lut: DK[dk], reveal: n };
}

// ========== CENA 9: Ignira contra a coroa (77–87) — vista de chefe; as fendas se agitam; a coluna dourada; "NÃO SE DESFEZ!" ==========
const BOSS9 = [78.0, 81.6], RAISE9 = 80.5, MENU9 = [81.0, 81.75], SEL9 = 81.5, COL9 = [81.9, 83.1], HIT9 = [82.9, 84.4], NO9 = [84.0, 86.9];
function s9(t) {
  Wd.redDusk(fb, 0, 176, t, { hz: 190, dark: .8 }); MASK.fill(0);
  for (let x = 0; x < W; x++) { const top = 160 - Math.round(vnoise(x / 20, 6) * 10); for (let y = top; y < 178; y++) fb.px(x, y, y === top ? C.plum : C.night); }
  // fendas nas colinas: tremem mais rápido e alargam na presença dele
  const ag = ss(77.2, 78.4, t);
  [[18, 166, 1], [52, 170, 2], [134, 168, 3], [164, 164, 4]].forEach(([x, y, s]) => fenda(fb, x + Math.round(Math.sin(t * (8 + ag * 30) + s) * ag * 1.5), y, 14 + ag * 8, t * (1 + ag * 2), .7 + ag * .45, s));
  const gh = ss(HIT9[0], HIT9[0] + .3, t) * (1 - ss(HIT9[1] - .6, HIT9[1], t));
  arauto(fb, 90, 124, 44, t, { n: 4, mask: MASK, bottom: 176, goldHit: gh });
  // o tabuleiro da ponte e os quatro de costas
  for (let y = 178; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, mod(y - 178, 5) === 4 || mod(x + (Math.floor((y - 178) / 5) % 2) * 4, 11) === 0 ? C.stoneD : bayer(x, y) < .3 ? C.stoneL : C.stone);
  for (let x = 0; x < W; x++) fb.px(x, 178, C.stoneL);
  const raise = ss(RAISE9, RAISE9 + .6, t);
  heroFront(fb, 38, 190, 'nara', 'back', { bowOn: 1 }); irosFront(fb, 112, 190, 'back', { t }); thessaFront(fb, 144, 190, 'back', { shield: 'back', lance: 3.0 });
  const kr = heroFront(fb, 74, 188, 'kael', 'back', { arms: [lerp(.15, 2.75, raise), .15], sheathed: raise < .5, t });
  let tip = null; if (raise > .05) { const [hx, hy] = kr.hands[0], len = 15 * Math.min(1, raise * 1.4); for (let k = 0; k < len; k++) { fb.px(hx - Math.round(k * .12), hy - 2 - k, k > len - 3 ? C.goldW : k % 2 ? C.goldL : C.gold); fb.px(hx - Math.round(k * .12) + 1, hy - 2 - k, C.goldD); } fb.line(hx - 3, hy - 1, hx + 3, hy - 1, C.mustard); tip = [hx - 2, hy - 2 - len]; }
  // anel de luz sobre os quatro e a coluna que sobe até a coroa
  const ring = ss(COL9[0], COL9[0] + .4, t) * (1 - lin(85.5, 86.8, t)); if (ring > 0) for (let a = 0; a < 6.283; a += .03) { const X = Math.round(90 + Math.cos(a) * 70 * ring), Y = Math.round(190 + Math.sin(a) * 9 * ring); if (bayer(X, Y) < ring) { fb.px(X, Y, C.goldL); fb.px(X, Y + 1, C.gold); } }
  if (tip) goldColumn(fb, tip[0], tip[1], 66, 5, lin(...COL9, t), t, { fade: 1 - lin(85.0, 86.4, t) });
  if (t > HIT9[0] && t < HIT9[1] + .8) for (let i = 0; i < 14; i++) { const q = lin(HIT9[0], HIT9[1] + .8, t), a = hash(i, 71) * Math.PI - Math.PI, r = q * (20 + hash(i, 72) * 26); const X = Math.round(90 + Math.cos(a) * r), Y = Math.round(82 + Math.sin(a) * r * .6 + q * q * 30); if (bayer(X, Y) < 1 - q) fb.px(X, Y, q < .5 ? C.goldL : C.gold); }   // o ouro escorre do vidro e cai
  // interface: janela de inimigo, menu de Kael, mensagem
  const bw = slide(t, ...BOSS9, -80, 6); if (bw !== null) { bossWin(fb, t, bw, 44, 72, 'ARAUTO RUBRO', { flash: true }); mark(bw, 44, 72, 27); if (bw === 6 && t < BOSS9[1]) say('boss', 'ARAUTO RUBRO HP ?????', 6, 44, 72, 27); }
  const mx = slide(t, MENU9[0], MENU9[1], 190, 122); if (mx !== null) { frame(fb, mx, 118, 54, 41); ['IGNIRA', 'DEFESA', 'ITEM'].forEach((s, i) => text(fb, s, mx + 14, 124 + i * 11, C.white, C.ink)); if (!(t > SEL9 && step(t, 12) % 2)) cursor(fb, mx + 2, 124); mark(mx, 118, 54, 41); }
  msgWin(t, 'm5', 'NÃO SE DESFEZ!', ...NO9);
  const sh = shakeAt(t, [COL9[0], HIT9[0]], 1); shiftFB(sh, 0);
  return { lut: t > HIT9[0] && t < HIT9[0] + .07 ? whiten(LUT.full, .5) : LUT.full, reveal: 4 };
}

// ========== CENA 10: entre as sombras (87–97) — plano geral; a figura volta a ser nuvem; a coroa por último; a noite ==========
const BACK10 = [[87.9, 3], [88.6, 2], [89.3, 1], [90.0, 0]], CROWN10 = [90.0, 91.6], MZ10 = [90.0, 90.6], NIGHT10 = [91.0, 95.0];
function s10(t) {
  const night = lin(...NIGHT10, t); const r = Wd.bridgeFar(fb, t, { dark: .5, night }); MASK.fill(0);
  let n = 4; for (const [a, k] of BACK10) if (t >= a) n = k;
  const cr = 1 - lin(...CROWN10, t);
  if (night < 1) arauto(fb, 90, 92, 30, t, { n, mask: MASK, bottom: 186, fade: 14, crownOnly: n === 0 ? cr : 0 });
  [[20, 186, 1], [62, 184, 2], [118, 185, 3], [160, 183, 4]].forEach(([x, y, s]) => fenda(fb, x, y, 10, t, 1 - lin(90.5, 94.5 + s * .3, t), s));
  for (let i = 0; i < 3; i++) { const q = lin(91.2 + i * .5, 94.4 + i * .5, t); if (q > 0 && q < 1) glint(fb, Math.round(78 + i * 12 + Math.sin(q * 6 + i) * 3), Math.round(52 + q * 120), t, 1 - q); }
  for (const [w, x, i] of [['nara', 80, 0], ['kael', 88, 1], ['iros', 96, 2], ['thessa', 104, 3]]) { const res = tinyFront(fb, x, r.deck, w, 0, { back: true }); if (res.ember && night > .5) window.EMBER = res.ember; }
  const mz = t > MZ10[0] && t < MZ10[1] ? Math.round(Math.sin(lin(...MZ10, t) * Math.PI) * 6) : 0;
  return { lut: LUT.full, reveal: n, post: mz > 1 ? u => mosaic(u, mz, 90, 92) : null };
}

// ========== CENA 11: o rosto da ameaça (97–110) — Kael pergunta a Ignira; a caixa dela abre e se cala; o geral noturno; pergunta ==========
const CUT11 = 102.2;
function s11(t) {
  if (t >= CUT11) {
    const r = Wd.nightWide(fb, t);
    for (let i = 0; i < 3; i++) { const q = lin(102.6 + i * .9, 106.2 + i * .9, t); if (q > 0 && q < 1) glint(fb, Math.round(126 + i * 14 + Math.sin(q * 5 + i) * 2), Math.round(48 + q * 44), t, 1 - q); }
    for (const [w, x] of [['nara', 82], ['kael', 92], ['iros', 102], ['thessa', 112]]) { const res = tinyFront(fb, x, r.deck, w, 0, { back: true }); if (res.ember) { fb.px(res.ember[0], res.ember[1], C.goldL); window.EMBER = res.ember; } }
    return { lut: LUT.full };
  }
  Wd.nightMedium(fb, t);
  const turn = ss(97.2, 97.8, t);
  hero(fb, 34, 176, 'nara', POSE.idle, false, { bowOn: 1 });
  const kr = hero(fb, 76, 176, 'kael', lerpPose(POSE.idle, POSE.lookUp, turn * .4), turn > .5, {});
  if (kr.ember) window.EMBER = kr.ember;
  iros(fb, 116, 176, POSE.idle, true, { t }); thessa(fb, 148, 176, POSE.idle, true, { shield: 'back', lance: 3.0, lanceHand: 1 });
  if (t >= SILENT[0] && t < SILENT[1]) { const s = silentBox(fb, t, BOX.x, BOX.bottom - 44, BOX.w, SILENT[0]); mark(BOX.x, BOX.bottom - 44, BOX.w, 44); if (s === '…') say('ignira-silencio', '…', BOX.x + 40, BOX.bottom - 44, BOX.w - 40, 44); }
  return { lut: LUT.full };
}

// ========== eventos de som (consumidos por tools/make_audio.py) ==========
for (const c of T_.cues) if (c.speaker !== 'narrador') { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 14, 40); for (let i = 0; i < c.text.length; i += 2) if (c.text[i] !== ' ') ev('textblip', c.t0 + i / cps, { who: c.speaker }); }
const steps = (a, b, every, surf, v) => { for (let x = a; x < b; x += every) ev('step', x, { surf, v }); };
// 1
ev('grasswind', 0, { d: 9 }); steps(.2, 4.6, .25, 'stone', .3); steps(4.6, 9, .25, 'grass', .3); ev('redpulse', FLICK1[0]); ev('shimmer', TITLE1[0]);
// 2
ev('grasswind', 9, { d: 2.4 }); ev('grasswind', 13.7, { d: 4.3 }); [1, 2, 3, 4].forEach((n, i) => ev('bitdrop', RED2[i][0], { n })); ev('redhum', 11.8, { d: 1.8 }); ev('window', CLOCK2[0]); ev('clockbell', 13.0); ev('bitdrop', 16.3, { n: 2 });
// 3
ev('highwind', 18, { d: 8 }); ev('point', 18.7); ev('reading', LINE3[0], { d: LINE3[1] - LINE3[0] });
// 4
ev('lowwind', 26, { d: 5.2 }); ev('grasswind', 31.2, { d: 2.8 }); ev('leather', 27.4); ev('window', MENU4[0]); ev('cursor', MENU4[0] + .3); ev('select', SEL4); steps(30.9, 34, .16, 'grass', .5);
// 5
ev('alarmbell', 34.3, { d: 12, every: 1.0 }); ev('lowwind', 34, { d: 11 }); steps(37.6, 39.4, .16, 'cobble', .5); ev('bucket', POUR5[0] + .3); ev('hiss', POUR5[0] + .4, { d: 3.5 }); [0, 1, 2, 3, 4].forEach(i => ev('hiss', 41.4 + i * .35, { d: 1.6, v: .35 })); steps(39.7, 41.2, .14, 'cobble', .35); steps(41.6, 45, .2, 'cobble', .3);
// 6
ev('river', 45, { d: 9 }); ev('tile', 45.6); ROW6T.forEach((x, i) => ev('rift', x, { note: i })); ev('growl', 49.5, { d: 3, v: .5, f: 70 }); ev('swirl', SW6[0]);
// 7
ev('river', 54, { d: 12 }); ev('battle', 54, { d: 12 }); ev('appear', 54.3); RAS7.forEach(([x, s, t0]) => ev('growl', t0 + .2, { d: 1.4, v: .8, f: s > 20 ? 50 : 70 })); for (let x = 55; x < 58; x += .5) ev('claw', x, { v: .5 });
ev('shieldup', CUR7[0] - .3); ev('silverwall', CUR7[0], { d: CUR7[1] - CUR7[0] }); ev('knock', CUR7[0] + .3); ev('climb', 56.0, { d: 2.6 }); ev('bowdraw', 58.8); ev('sapshot', 59.25); ev('vine', VINE7[0], { d: 1 });
ev('jump', JUMP7[0]); ev('charge', 60.4); ev('slash', SLASH7); ev('goldwave', SLASH7, { d: 1.2 }); ev('dissolve', 61.2, { d: .8 }); ev('dissolve', 61.6, { d: .9 }); ev('fanfare', 63.0); steps(55, 64, .3, 'far', .15);
// 8
[1, 2, 3, 4].forEach((n, i) => ev('bitdrop', DARK8[i][0], { n })); ev('windfall', 66.4, { d: 2.4 }); ev('silence', 68.8, { d: .8 }); ev('glasspulse', 69.6); REV8.forEach(([x], i) => ev('reveal', x, { n: i + 1 })); ev('crownchime', 71.6, { d: 5.4 }); ev('stop', LOOK8[0]); ev('lowwind', 69.6, { d: 7.4 });
// 9
ev('riftshake', 77.2, { d: 9.6 }); ev('window', BOSS9[0]); ev('charge', RAISE9); ev('window', MENU9[0]); ev('cursor', MENU9[0] + .3); ev('select', SEL9); ev('goldrise', COL9[0], { d: COL9[1] - COL9[0] }); ev('glassgold', HIT9[0], { d: 1.4 }); ev('cutdry', NO9[0]);
// 10
[3, 2, 1, 0].forEach((n, i) => ev('reveal', BACK10[i][0], { n, back: true })); ev('mosaic', MZ10[0]); ev('glint', 91.2); ev('glint', 91.7); ev('glint', 92.2); ev('crickets', 92.0, { d: 18, v: .5 }); ev('nightwind', 91.0, { d: 19 }); ev('river', 87, { d: 23, v: .6 }); ev('riftclose', 90.5, { d: 4 });
// 11
ev('leather', 97.3); ev('window', SILENT[0]); ev('silence', SILENT[0] + .1, { d: SILENT[1] - SILENT[0] - .2 }); ev('pad', SILENT[1], { d: 110 - SILENT[1] }); ev('glint', 102.6); ev('glint', 103.5); ev('glint', 104.4);

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11];
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = []; window.EMBER = null;
  fb.clear(C.ink); fb.noClip();
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t);
  const lut = r.lut || LUT.full, pickUI = r.ui === false ? null : (UI.length ? inUI : null);
  out.present(fb, lut, pickUI ? LUT.full : null, pickUI);
  if (r.post || r.reveal) out.post(u => { const keep = UI.length ? u.slice() : null; if (r.reveal) applyReveal(u, fb.d, MASK, lut, r.reveal); if (r.post) r.post(u);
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
