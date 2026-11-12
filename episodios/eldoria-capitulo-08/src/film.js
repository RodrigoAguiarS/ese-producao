// film.js — direção do Capítulo 8: 11 cenas, câmera, interface (título, janela de GRUPO, mensagem) e textos visíveis.
// As falas vêm da timeline (voz); a animação não depende do texto. Estrutura: a folha rasgada e o grupo partido.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, PROTECT, makeOut, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { dialog, message, slide, SKIN, cursor } from './serie/ui.js';
import { portrait, POSE, lerpPose, swordSmall } from './serie/chars.js';
import { hero, heroFront, POSE2 } from './serie/grupo.js';
import { iros, irosFront, irosPortrait, EXPR3, POSE3 } from './serie/ceu.js';
import { thessa, thessaFront, thessaPortrait, POSE4, EXPR4, shieldSprite, lance } from './serie/muralha.js';
import { tinyFront } from './serie/avesso.js';
import { statue, pedestal, lantern } from './serie/aurin.js';
import { EXPR8, partyWin8, scroll, markerStone } from './serie/registros.js';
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
function msgWin(t, id, txt, t0, t1, y = 46) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }

// —— escuridão da pedra: cada pixel escurece por degraus conforme a distância das luzes (o ouro é isento) ——
function darkness(lights, n = 2) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, c = fb.d[i]; if (c === T || PROTECT.has(c)) continue;
    let k = n; for (const [lx, ly, r0, r1] of lights) { const d = Math.hypot(x - lx, (y - ly) * 1.1); const s = d < r0 ? 0 : d < r1 ? (bayer(x, y) < (d - r0) / (r1 - r0) ? n : Math.max(0, n - 1)) : n; if (s < k) k = s; }
    let cc = c; for (let j = 0; j < k; j++) cc = DARK[cc]; fb.d[i] = cc; }
}
function dimAll(n = 1) { for (let i = 0; i < fb.d.length; i++) { const c = fb.d[i]; if (c === T || PROTECT.has(c)) continue; let cc = c; for (let j = 0; j < n; j++) cc = DARK[cc]; fb.d[i] = cc; } }
// Ignira cravada no chão (ponta para baixo), a lâmina acesa: a luz da cripta neste capítulo
function igniraFloor(x, yFloor, lit = .8) { swordSmall(fb, x, yFloor - 13, 0, lit > .3 ? 1 : 0); return [x, yFloor - 12]; }

// —— legendas = caixa de diálogo: narração sem retrato; personagens com retrato (Thessa em moldura de pedra) ——
const BOX = { x: 8, w: 164, bottom: 236 };
const EXPR_OF = { kael1: 'preocupado', iros1: 'espanto', iros2: EXPR3.agitado, iros3: 'preocupado', nara1: 'neutro', kael2: 'decidido', thessa1: 'desvia',
  kael3: 'decidido', thessa2: EXPR8.vergonha, thessa3: 'contida', thessa4: EXPR8.vergonha, thessa5: 'contida', kael4: 'espanto', thessa6: 'desvia', thessa7: 'firme',
  kael5: EXPR8.raiva, thessa8: 'alerta', kael6: EXPR8.magoado, nara2: 'decidido', nara3: 'neutro', iros4: EXPR3.agitado, iros5: 'espanto', kael7: 'decidido',
  thessa9: EXPR8.resoluta, kael8: 'neutro' };
function face(c) { const e = EXPR_OF[c.id] || 'neutro';
  if (c.speaker === 'thessa') return (f, x, y) => thessaPortrait(f, x, y, typeof e === 'string' ? (EXPR4[e] ? e : 'firme') : e, 32);
  if (c.speaker === 'iros') return (f, x, y) => irosPortrait(f, x, y, e);
  return (f, x, y) => portrait(f, x, y, c.speaker, e); }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 12, 40);
  if (c.speaker === 'narrador') { const lines = wrap(c.text, BOX.w - 14).length, h = lines * LINE + 11, y = BOX.bottom - h;
    dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps }); mark(BOX.x, y, BOX.w, h); return; }
  const y = BOX.bottom - 44; dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: c.text, t0: c.t0, cps, portrait: face(c), skin: c.speaker === 'thessa' ? SKIN.stone : SKIN.blue }); mark(BOX.x, y, BOX.w, 44);
}
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });
const SEAT = { lean: .05, crouch: 4.4, th: [1.45, 1.35], kn: [1.45, 1.3], sh: [.55, .35], el: [.75, .6] };
const SEAT_GRIP = { ...SEAT, sh: [.62, .55], el: [1.2, 1.35] };
const lanternPose = f => { const p = POSE.walk(f); return { ...p, sh: [1.25, p.sh[1]], el: [-.35, p.el[1]], item: { k: 'sword', a: 2.05 } }; };
const PAGEHOLD = { lean: 0, th: [.05, -.05], kn: [0, 0], sh: [.95, -.1], el: [.6, .2] };
const PAGERAISE = { lean: .05, th: [.15, -.1], kn: [.05, 0], sh: [1.7, -.1], el: [.25, .2] };
function pageInHand(x, y, s = 1) { const w = 5 * s, h = 6 * s; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fb.px(x - 2 + i, y - h + 2 + j, i === 0 || j === 0 || i === w - 1 || j === h - 1 ? C.dbrown : (i + j) % 3 === 0 ? C.brown : C.sand); }
// a janela de GRUPO: linhas na ordem da série; THESSA apaga por degraus (cena 7), para no prata (8) e volta ao topo (10)
const PARTY = [['KAEL', 40, 40], ['NARA', 32, 32], ['IROS', 28, 28], ['THESSA', 44, 44]];
const GREY = [[66.0, 1], [67.3, 2], [69.6, 3], [78.9, 2], [92.2, 1], [93.0, 0]];
const greyAt = t => { let g = 0; for (const [a, k] of GREY) if (t >= a) g = k; return g; };
const REORDER = [96.3, 97.1];
function party(t, y = 48) {
  const q = eio(lin(...REORDER, t)), rows = PARTY.map(([name, hp, max], i) => ({ name, hp, max, grey: name === 'THESSA' ? greyAt(t) : 0, y: name === 'THESSA' ? lerp(3, 0, q) : i + q }));
  const h = partyWin8(fb, t, 38, y, rows, { active: t >= REORDER[1] ? 0 : null }); mark(38, y, 104, h);
  if (t > 66.5) say('grupo', 'KAEL NARA IROS THESSA', 38, y, 104, h);
}

// ========== CENA 1: o que estamos salvando (0–9) — da abóbada escura, desce pelo rosto liso da estátua até Kael sentado ==========
const TITLE1 = [1.2, 5.6], TILT1 = [0.4, 6.4], GRIP1 = [4.2, 8.8];
function s1(t) {
  const camY = Math.round(lerp(56, 132, eio(lin(...TILT1, t)))), camX = 106; Wd.cryptRoom(fb, camX, camY);
  const sy = 300 - camY; pedestal(fb, 90, sy, 64, 18, 'AURIN'); statue(fb, 90, sy, t);
  const fy = 316 - camY;
  hero(fb, 22, fy - 2, 'nara', POSE.idle, false, { bowOn: 1 }); iros(fb, 150, fy - 3, { ...POSE.idle, sh: [.9, .2], el: [.9, .3] }, true, { t });
  thessa(fb, 170, fy - 2, POSE4.turn, false, { shield: 'back' });
  const grip = t > GRIP1[0] && t < GRIP1[1] && step(t, 2) % 2 === 0; hero(fb, 50, fy, 'kael', grip ? SEAT_GRIP : SEAT, false, { sheathed: true });
  const [lx, ly] = igniraFloor(74, fy, 1);
  darkness([[lx, ly - 4, 14, 52], [90, sy - 70, 4, 40]], 2); lantern(fb, lx, ly - 4, 14, .8);
  const v = Math.min(lin(TITLE1[0], TITLE1[0] + .4, t), 1 - lin(TITLE1[1] - .4, TITLE1[1], t));
  if (v > 0) { const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
    ['A MENTIRA', 'DE THESSA'].forEach((s, i) => bigText(fb, s, Math.round(90 - measure(s)), 52 + i * 17, 2, rows, C.ink, vis));
    const c = 'CAPÍTULO 8', x = Math.round(90 - measure(c) / 2), y = 90; const tmp = new FB(180, 320); text(tmp, c, x, y, C.pale, null);
    for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(c) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
    if (v >= 1) { say('titulo', 'A MENTIRA DE THESSA', 10, 52, 160, 34); say('capitulo', 'CAPÍTULO 8', 10, 86, 160, 14); } }
  return { lut: LUT.full };
}

// ========== CENA 2: os registros (9–19) — rolagem para a direita pela parede de nichos; os glifos; o fundo do nicho desce; a folha ==========
const PAN2 = [9.0, 12.4], GLYPH2 = [11.3, 12.3], DROP2 = [12.2, 13.4], TAKE2 = [13.7, 14.6], PAGE2 = 14.9;
function s2(t) {
  if (t >= PAGE2) { Wd.recordPage(fb, 0, t); return { lut: LUT.full }; }
  const camX = Math.round(lerp(0, 240, eio(lin(...PAN2, t)))); Wd.nicheWall(fb, t, camX);
  const walking = t < PAN2[1] - .2, f = step(t, 8), ix = Math.round(lerp(70, 312, eio(lin(PAN2[0], PAN2[1] - .2, t))));
  // o nicho com os glifos: a fileira acende por índice da esquerda para a direita; o fundo desce; o estojo com os rolos
  const gq = lin(...GLYPH2, t), nx = Wd.S2.niche - camX;
  if (gq > 0) fb.remap(nx - 30, Wd.S2.nicheTop + 54, Math.round(60 * gq), 7, LIGHT);
  if (t > DROP2[0]) Wd.openNiche(fb, nx, Wd.S2.nicheTop, eo(lin(...DROP2, t)));
  const F = Wd.S2.floor;
  hero(fb, ix - 64 - camX, F, 'nara', walking ? POSE.walk(f + 2) : POSE.idle, false, { bowOn: 1 });
  thessa(fb, ix - 86 - camX, F, walking ? POSE.walk(f + 3) : POSE.idle, false, { shield: 'back' });
  const kx = ix - 34 - camX; hero(fb, kx, F, 'kael', walking ? lanternPose(f + 1) : { ...POSE.idle, sh: [1.25, -.1], el: [-.35, .2], item: { k: 'sword', a: 2.05 } }, false, { lit: 1 });
  const ip = t > GLYPH2[0] - .2 && t < DROP2[1] ? POSE.reach : t > TAKE2[0] && t < TAKE2[1] ? POSE.reach : walking ? POSE.walk(f) : POSE.idle;
  iros(fb, ix - camX, F, ip, false, { t });
  darkness([[kx + 8, F - 22, 22, 58], [nx, Wd.S2.nicheTop + 30, 4, 30 * gq]], 1); lantern(fb, kx + 8, F - 22, 18, 1);
  Wd.nicheFront(fb, t, camX);
  return { lut: LUT.full };
}

// ========== CENA 3: os sinais (19–29) — desce pela folha até as assinaturas; o último sinal (centro vazio) vira o sol do escudo ==========
const TILT3 = [19.5, 24.8], MATCH3 = 25.9, COVER3 = [27.3, 27.9];
function s3(t) {
  const s = Wd.PAGE.sign, sy = 120;
  if (t < MATCH3) { const camY = Math.round(lerp(0, s.y - sy, eio(lin(...TILT3, t)))); Wd.recordPage(fb, camY, t);
    if (t > 24.9) { const q = ss(24.9, 25.5, t); fb.glow(s.x, sy, 6, 6 + q * 10, LIGHT); }   // o olhar de Iros parado no sinal (luz por índice, sem ouro)
    return { lut: LUT.full }; }
  Wd.shieldClose(fb, t, s.x, sy, s.r);
  shieldSprite(fb, s.x, sy + 21, 104, 210, { sun: s.r }); Wd.shieldWear(fb, s.x, sy + 21, 104, 210);
  // a manopla de Thessa entra pela direita e cobre o sol (aço articulado sobre a manga vinho)
  const q = eo(lin(...COVER3, t)); if (q > 0) Wd.gauntlet(fb, Math.round(lerp(210, s.x - 6, q)), sy + 1);
  return { lut: LUT.full };
}

// ========== CENA 4: o confronto (29–38) — perfil travado; "Não." escurece o quadro um degrau; Kael ergue a folha ao lado do escudo ==========
const WALK4 = [29.0, 29.8], TURN4 = 31.7, LIE4 = 31.9, RAISE4 = [36.5, 37.1];
function s4(t) {
  Wd.nicheWall(fb, t, 240); const nx = Wd.S2.niche - 240; Wd.openNiche(fb, nx, Wd.S2.nicheTop, 1, 3);
  const F = Wd.S2.floor, [lx, ly] = igniraFloor(88, F + 1, 1);
  const kq = lin(...WALK4, t), kx = Math.round(lerp(44, 56, eo(kq))), turned = t >= TURN4;
  thessa(fb, 124, F, turned ? POSE4.turn : POSE.idle, !turned, { shield: 'back' });
  const rq = eo(lin(...RAISE4, t)), p = kq < 1 ? POSE.walk(step(t, 8)) : rq > 0 ? lerpPose(PAGEHOLD, PAGERAISE, rq) : PAGEHOLD;
  const r = hero(fb, kx, F, 'kael', p, false, { sheathed: true }); pageInHand(r.front[0] + 1, r.front[1], 1);
  hero(fb, 22, F, 'nara', POSE.idle, false, { bowOn: 1 }); iros(fb, 160, F, POSE.idle, true, { t });
  // a mentira: a luz de Ignira encolhe em degraus e o quadro inteiro perde um degrau (a interface fica na tabela normal)
  const lie = t >= LIE4 ? Math.min(1, Math.floor((t - LIE4) / .12 + 1) / 3) : 0;
  darkness([[lx, ly, 22 - 7 * lie, 74 - 18 * lie], [nx, Wd.S2.nicheTop + 26, 3, 22]], 1);
  if (t >= LIE4) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (Math.hypot(x - lx, (y - ly) * 1.1) < 34) continue; const i = y * W + x, c = fb.d[i]; if (c !== T && !PROTECT.has(c)) fb.d[i] = DARK[c]; }
  return { lut: LUT.full };
}

// ========== CENA 5: a linhagem (38–48) — frontal de Thessa sobre os ombros dos outros; ela solta a lança, ajoelha e pousa o escudo ==========
const LANCE5 = 40.3, KNEEL5 = [42.4, 43.5];
function s5(t) {
  Wd.nicheWall(fb, t, 196); const nx = Wd.S2.niche - 196; Wd.openNiche(fb, nx, Wd.S2.nicheTop, 1, 3);
  const kq = eo(lin(...KNEEL5, t)), crouch = Math.round(5 * kq), ty = 168;
  const [lx, ly] = igniraFloor(132, 176, 1);
  if (t < LANCE5) thessaFront(fb, 90, ty, 'front', { shield: 'hold', lance: 2.9 });
  else { thessaFront(fb, 90, ty, 'front', { crouch }); for (let k = 0; k < 18; k++) fb.px(108 + Math.round(k * .9), ty + 1 - Math.round(k * .05), k < 2 ? C.silver : C.dbrown); }
  if (t >= LANCE5) { const shy = Math.round(lerp(ty - 14, ty + 3, kq)); shieldSprite(fb, 90, shy, 13, 21, { sun: 3 }); }
  heroFront(fb, 22, 186, 'nara', 'back', { bowOn: 1 }); heroFront(fb, 46, 186, 'kael', 'back', {}); irosFront(fb, 160, 186, 'back', { t });
  darkness([[lx, ly - 4, 26, 76], [nx, Wd.S2.nicheTop + 26, 3, 22]], 1);
  return { lut: LUT.full };
}

// ========== CENA 6: pedaços daquela noite (48–62) — o escudo no chão, visto de cima; a câmera desce para a pedra; os pedaços chegam; o rasgo ==========
const PAN6 = [51.6, 52.4], ARR6 = [52.3, 53.7, 55.1, 56.5], FLAME6 = [57.0, 58.7], SMOKE6 = [57.8, 59.6];
function s6(t) {
  const camY = Math.round(lerp(0, 200, eio(lin(...PAN6, t))));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const Y = y + camY, bx = Math.floor((x + (Math.floor(Y / 26) % 2) * 17) / 34), by = Math.floor(Y / 26);
    const e = mod(x + (Math.floor(Y / 26) % 2) * 17, 34) === 0 || mod(Y, 26) === 0; fb.px(x, y, e ? C.ink : hash(bx, by, 71) < .5 ? (bayer(x, Y) < .2 ? C.slate : C.night) : C.night); }
  // o escudo deitado com o sol para cima e as mãos de Thessa sobre a borda (escorregam na fala)
  const shy = 116 - camY; if (shy > -120) { shieldSprite(fb, 90, shy, 70, 128, { sun: 7 });
    const slip = ss(50.6, 51.4, t); for (const sx of [-1, 1]) { const hx = 90 + sx * 30, hy = Math.round(shy + 62 + slip * 16); for (let j = -5; j <= 9; j++) for (let i = -6; i <= 6; i++) if ((i * i) / 36 + (j * j) / 50 < 1) fb.px(hx + i, hy + j, j > 5 ? C.plum : Math.abs(i) > 4 ? C.umber : C.skinD); } }
  if (camY > 0 || t > PAN6[1]) { const arrive = ARR6.map(a => lin(a, a + .5, t)); Wd.nightPieces(fb, t, arrive, { flame: 1 - ss(...FLAME6, t), smoke: ss(...SMOKE6, t) }); }
  // a pista: em "Queriam salvar alguém.", a luz de Ignira (fora de quadro, alto à esquerda) pulsa uma vez por degraus de índice
  const c5 = cue('thessa5'), pulse = c5 ? Math.sin(Math.PI * clamp((t - c5.t0 - .15) / .9, 0, 1)) : 0;
  darkness([[20, -40, 40 + pulse * 46, 160 + pulse * 50]], 1);
  return { lut: LUT.full };
}

// ========== CENA 7: o conflito (62–72) — Kael se afasta até o feixe da escada; a câmera corre para a esquerda; THESSA apaga na janela ==========
const PAN7 = [62.8, 68.6], KW7 = [63.0, 68.2];
function s7(t) {
  const camX = Math.round(lerp(110, 0, eio(lin(...PAN7, t)))), camY = 130; Wd.cryptRoom(fb, camX, camY);
  const sy = 300 - camY; Wd.openNiche(fb, 112 - camX, 226 - camY, 1, 3); pedestal(fb, 196 - camX, sy, 64, 18, 'AURIN'); statue(fb, 196 - camX, sy, t);
  const F = 184, X = w => w - camX, [lx, ly] = igniraFloor(X(122), F + 2, 1);
  shieldSprite(fb, X(226), F - 3, 21, 7, { sun: 1.6 });   // o escudo ainda no chão
  thessa(fb, X(244), F, t > 69.2 && t < 71.4 ? POSE4.brace : POSE.idle, true, { shield: 'none' });
  hero(fb, X(112), F, 'nara', POSE.idle, true, { bowOn: 1 }); iros(fb, X(140), F, POSE.idle, true, { t });
  const kq = lin(...KW7, t), kx = Math.round(lerp(158, 72, eio(kq))), stopped = kq >= 1;
  hero(fb, X(kx), F, 'kael', stopped ? (t > 65.8 && t < 68.9 ? { ...POSE.idle, sh: [.3, 1.6], el: [.2, .3] } : POSE.idle) : POSE.walk(step(t, 8)), stopped && t > 65.8 && t < 69.0 ? false : true, { sheathed: true });
  darkness([[lx, ly, 18, 62], [X(80), 150, 10, 60]], 1);
  party(t);
  return { lut: LUT.full };
}

// ========== CENA 8: Nara entre os dois (72–81) — médio fixo; Nara entra no meio de braços abertos; Kael aperta a luva e olha para trás ==========
const NW8 = [72.3, 73.6], OPEN8 = [73.6, 74.2], LOOK8 = 79.3;
function s8(t) {
  Wd.cryptRoom(fb, 30, 124); Wd.openNiche(fb, 112 - 30, 226 - 124, 1, 3); const F = 184;
  const [lx, ly] = igniraFloor(122 - 30, F + 2, 1);
  thessa(fb, 168, F, POSE.idle, true, { shield: 'none' });
  iros(fb, 134, F, POSE2.study, true, { t, glow: 0 }); scroll(fb, 126, F - 1, 10, { open: 1 });
  const gripK = t > 76.8 && t < LOOK8 + .6 && step(t, 2) % 2 === 0;
  hero(fb, 40, F, 'kael', t >= LOOK8 ? POSE2.gripGlove : gripK ? POSE2.gripGlove : POSE.idle, t < LOOK8, { sheathed: true });
  return null;
}
function s8b(t) {   // Nara: entra andando de lado e abre os braços de frente, entre Kael e Thessa
  const F = 184, q = lin(...NW8, t);
  if (t < OPEN8[0]) hero(fb, Math.round(lerp(150, 110, eo(q))), F, 'nara', POSE.walk(step(t, 8)), true, { bowOn: 1 });
  else { const a = eo(lin(...OPEN8, t)); heroFront(fb, 110, F, 'nara', 'front', { arms: [lerp(.15, 1.25, a), lerp(.15, 1.25, a)], el: [.2, .2] }); }
}

// ========== CENA 9: o mapa (81–91) — sobe pelo mapa; a mão-cursor segue a trilha de marca em marca até o Santuário ==========
const TILT9 = [81.6, 88.4], TRACE9 = [82.0, 88.1];
function s9(t) {
  const camY = Math.round(lerp(Wd.MAP.h - H, 0, eio(lin(...TILT9, t)))), N = Wd.MAP.marks.length, s = lin(...TRACE9, t) * (N - 1 + .999);
  const lit = Math.min(N, Math.floor(s) + 1); Wd.routeMap(fb, camY, lit);
  const pts = [...Wd.MAP.marks, [Wd.MAP.shrine[0], Wd.MAP.shrine[1] - 26]], k = Math.min(N, Math.floor(s)), f = clamp(s - k, 0, 1);
  const [ax, ay] = pts[k], [bx, by] = pts[Math.min(pts.length - 1, k + 1)], hx = Math.round(lerp(ax, bx, eo(f))), hy = Math.round(lerp(ay, by, eo(f)) - camY);
  if (t >= TRACE9[0] - .3) { cursor(fb, hx - 10 + step(t, 4) % 2, hy - 3); mark(hx - 10, hy - 3, 9, 8); }
  if (t > TRACE9[1]) { const [sx, sy] = Wd.MAP.shrine; fb.glow(sx, sy - 26 - camY, 9, 16 + 4 * Math.sin(t * 3), LIGHT); }
  return { lut: LUT.full };
}

// ========== CENA 10: Thessa guia (91–100) — ela prende o escudo e pega o mapa; Kael cede; THESSA sobe ao topo; Kael recolhe Ignira ==========
const STRAP10 = [91.3, 92.4], KIN10 = [92.0, 93.4], GRIP10 = [94.6, 95.6], DRAW10 = [97.6, 98.4], MSG10 = [96.85, 99.95];
function s10(t) {
  Wd.cryptRoom(fb, 90, 118); Wd.openNiche(fb, 112 - 90, 226 - 118, 1, 3); const sy = 300 - 118, F = 184; pedestal(fb, 106, sy, 64, 18, 'AURIN'); statue(fb, 106, sy, t);
  const drawn = t >= DRAW10[0] + .4, [lx, ly] = drawn ? [0, 0] : igniraFloor(122 - 90, F + 2, 1);
  const sq = lin(...STRAP10, t), strapped = sq >= 1;
  if (!strapped) shieldSprite(fb, 132, F - 3 - Math.round(sq * 10), 21, 7, { sun: 1.6 });
  const th = thessa(fb, 118, F, sq > 0 && sq < 1 ? POSE3.strap : PAGEHOLD, true, { shield: strapped ? 'back' : 'none' }); if (strapped) scroll(fb, th.front[0] - 1, th.front[1], 6, {}); 
  const kq = lin(...KIN10, t), kx = Math.round(lerp(-12, 54, eo(kq)));
  const kp = kq < 1 ? POSE.walk(step(t, 8)) : t > GRIP10[0] && t < GRIP10[1] ? POSE2.gripGlove : t > DRAW10[0] && t < DRAW10[1] ? POSE.reach : POSE.idle;
  hero(fb, kx, F, 'kael', kp, false, { sheathed: true, lit: 0 });
  hero(fb, 156, F, 'nara', POSE.idle, true, { bowOn: 1 }); iros(fb, 172, F, POSE.idle, true, { t });
  const dk = ss(DRAW10[1], DRAW10[1] + 1.2, t);
  darkness(drawn ? [[kx + 4, F - 22, 2 + 10 * (1 - dk), 30 + 30 * (1 - dk)]] : [[lx, ly, 18, 64]], drawn ? 2 : 1);
  party(t);
  msgWin(t, 'm1', 'THESSA GUIA O GRUPO', ...MSG10, 102);
  return { lut: LUT.full };
}

// ========== CENA 11: rumo ao norte (100–115) — de costas no limiar; a câmera sobe até as montanhas do norte; pergunta; vinheta ==========
const CUT11 = 104.6, TILT11 = [104.7, 107.6];
function s11(t) {
  if (t < CUT11) { Wd.crestClose(fb, t);
    markerStone(fb, 154, 188, { w: 17, h: 26, r: 4.6 });
    heroFront(fb, 34, 197, 'nara', 'back', { bowOn: 1 }); const k = heroFront(fb, 62, 198, 'kael', 'back', {}); irosFront(fb, 92, 197, 'back', { t });
    thessaFront(fb, 128, 186, 'back', {});
    return { lut: LUT.full }; }
  const camY = Math.round(lerp(120, 0, eio(lin(...TILT11, t)))); Wd.nightHill(fb, t, camY);
  const gy = Wd.NH.group - camY; markerStone(fb, 118, gy - 2, { w: 7, h: 11, sign: false });
  for (const [w, x, y] of [['nara', 62, gy + 6], ['kael', 76, gy + 7], ['iros', 90, gy + 6], ['thessa', 102, gy]]) { const r = tinyFront(fb, x, y, w, 0, { back: true }); if (r.ember) { fb.px(r.ember[0], r.ember[1], C.goldL); window.EMBER = r.ember; } }
  // as estrelas cintilam (dois quadros, determinístico)
  for (let i = 0; i < 14; i++) { const X = Math.round(hash(i, 431) * W), Y = Math.round(100 + hash(i, 432) * 70); if (step(t + i * .3, 2) % 3 === 0) fb.px(X, Y, C.white); }
  return { lut: LUT.full };
}

// ========== eventos de som (consumidos por tools/make_audio.py) ==========
for (const c of T_.cues) if (c.speaker !== 'narrador') { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 12, 40); for (let i = 0; i < c.text.length; i += 2) if (c.text[i] !== ' ') ev('textblip', c.t0 + i / cps, { who: c.speaker }); }
const steps = (a, b, every, surf, v) => { for (let x = a; x < b; x += every) ev('step', x, { surf, v }); };
ev('crypt', 0, { d: 9 }); [1.6, 4.9, 7.7].forEach(x => ev('drip', x)); for (let x = GRIP1[0]; x < GRIP1[1]; x += 1) ev('leather', x, { v: .5 }); ev('shimmer', TITLE1[0]);
ev('crypt', 9, { d: 10 }); steps(9.1, 12.2, .27, 'echo', .3); ev('bladehum', 9, { d: 5.6, v: .5 }); ev('fingerstone', GLYPH2[0]); ev('glyph', GLYPH2[0] + .1, { d: 1 }); ev('stonegrind', DROP2[0], { d: DROP2[1] - DROP2[0] }); ev('paper', TAKE2[0] + .3); ev('unroll', PAGE2, { d: .8 });
ev('crypt', 19, { d: 10 }); ev('paper', 19.4); ev('paper', 22.3); ev('steelting', MATCH3); ev('leather', COVER3[0] + .2, { v: .6 });
ev('crypt', 29, { d: 10 }); steps(29.0, 29.8, .2, 'echo', .25); ev('armor', TURN4 - .1); ev('dim', LIE4); ev('silence', 32.65, { d: 1.0 }); ev('paper', RAISE4[0] + .1);
ev('crypt', 39, { d: 9 }); ev('lancedown', LANCE5); ev('kneel', KNEEL5[0] + .4); ev('shielddown', KNEEL5[1] - .1);
ev('crypt', 48, { d: 14, v: .6 }); ev('tear', 51.7); ARR6.forEach(a => ev('paperslide', a, { d: .5 })); ev('smoke', SMOKE6[0], { d: 1.6 }); if (cue('thessa5')) ev('emberbeat', cue('thessa5').t0 + .5); ev('silence', 58.95, { d: 1.1 });
ev('crypt', 62, { d: 10 }); steps(KW7[0], KW7[1], .32, 'echo', .32); ev('window', 65.6); GREY.filter(([a]) => a >= 62 && a < 72).forEach(([a]) => ev('greystep', a));
ev('crypt', 72, { d: 9 }); steps(NW8[0], NW8[1], .22, 'echo', .25); ev('bow', OPEN8[0]); ev('leather', 77.2, { v: .5 }); ev('leather', 78.2, { v: .5 }); ev('greystep', 78.9, { up: 1 });
ev('crypt', 81, { d: 10, v: .6 }); ev('unroll', 81.1, { d: .9 }); Wd.MAP.marks.forEach((_, i) => ev('cursor', TRACE9[0] + (TRACE9[1] - TRACE9[0]) * i / Wd.MAP.marks.length)); ev('discover', TRACE9[1] + .1);
ev('crypt', 91, { d: 8 }); ev('buckle', STRAP10[1] - .2); steps(KIN10[0], KIN10[1], .25, 'echo', .3); ev('leather', GRIP10[0] + .2, { v: .6 }); ev('greystep', 92.2, { up: 1 }); ev('greystep', 93.0, { up: 1 }); ev('window', REORDER[0]); ev('select', MSG10[0]); ev('sheathe', DRAW10[1] - .1); ev('coldwind', 99.0, { d: 16 });
steps(100.2, 104.4, .45, 'grass', .2); ev('pad', 105.2, { d: 115 - 105.2 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, t => { s8(t); s8b(t); darkness([[92, 172, 20, 70], [30, 160, 10, 60]], 1); party(t); return { lut: LUT.full }; }, s9, s10, s11];
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = []; window.EMBER = null;
  fb.clear(C.ink); fb.noClip();
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t);
  out.present(fb, r.lut || LUT.full);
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
