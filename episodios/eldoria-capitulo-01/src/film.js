// film.js — direção do Capítulo 1: cenas, câmera, paleta por tabela, UI como narração, eventos de som (EV) e textos (TEXTS).
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, ECLIPSE_STEPS, darken, whiten, makeOut, mosaic, swirl, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK, WARM } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { frame, dialog, message, menu, status, slide, SKIN } from './serie/ui.js';
import { drawSide, drawFront, portrait, rasgado, igniraBig, swordSmall, POSE, lerpPose, capsule } from './serie/chars.js';
import * as Wd from './world.js';

const T_ = await (await fetch('timeline.json')).json();
const cfg = await (await fetch('outro.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c'));
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => Math.max(0, SC.findIndex(([a, b]) => t >= a && t < b)) + (t >= T_.duration ? 9 : 0);
const shakeAt = (t, hits) => { for (const h of hits) { const k = Math.floor((t - h) * 30); if (k >= 0 && k < 8) return [3, -3, 2, -2, 1, -1, 0, 0][k]; } return 0; };
function shiftFB(dx, dy) { if (!dx && !dy) return; const s = fb.d.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = clamp(x - dx, 0, W - 1), sy = clamp(y - dy, 0, H - 1); fb.d[y * W + x] = s[sy * W + sx]; } }

// —— máscara de UI: janelas ficam na paleta normal enquanto o mundo sangra (o sistema do jogo não muda de cor) ——
let UI = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const inUI = (x, y) => { for (const r of UI) if (x >= r[0] && y >= r[1] && x < r[2] && y < r[3]) return true; return false; };
let TX = [];   // textos visíveis (readcheck), em px de tela
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 46) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }

// —— legenda = caixa de diálogo (narração sem retrato; Ignira em ouro com ícone de brasa) ——
const BOX = { x: 8, w: 164, bottom: 236 };
function emberIcon(f, x, y) { f.gradV(x, y, 32, 32, [C.umber, C.dbrown, C.ink]); f.glow(x + 16, y + 17, 3, 12, LIGHT); for (let j = 0; j < 14; j++) for (let i = -5; i <= 5; i++) { const v = j / 14, w = (1 - v) * 5; if (Math.abs(i) <= w) f.px(x + 16 + i, y + 24 - j, v < .3 ? C.goldW : v < .6 ? C.goldL : C.gold); } }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  const ign = c.speaker === 'ignira', tw = BOX.w - 14 - (ign ? 39 : 0), lines = wrap(c.text, tw).length, h = Math.max(ign ? 42 : 0, lines * LINE + 11), y = BOX.bottom - h;
  dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps: ign ? 15 : 39, skin: ign ? SKIN.gold : SKIN.blue, portrait: ign ? emberIcon : null, pauses: ign ? [[5, .5]] : [] });
  mark(BOX.x, y, BOX.w, h);
}

// —— eventos de som (consumidos por tools/make_audio.py) ——
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });

// ========== CENA 1: a Chama apaga (0–12) ==========
const OUT = 5.95;
function flameK(t) { if (t >= OUT) return 0; if (t > 5.0 && t < 5.15) return .45; if (t > 5.4 && t < 5.56) return .32; if (t > 5.72 && t < 5.9) return .18; return 1; }
function s1(t) {
  Wd.sanctuary(fb); const k = flameK(t);
  if (k > 0) { fb.glow(90, 100, 10 + 16 * k, 30 + 26 * k, LIGHT, LIGHT); Wd.flame(fb, t, k); }
  if (t >= OUT && t < OUT + 2.6) for (let i = 0; i < 14; i++) { const ph = (t - OUT) / 2.6 + i / 14 * .25; if (ph > 1) continue; const X = Math.round(90 + Math.sin(ph * 7 + i) * (2 + ph * 9)), Y = Math.round(110 - ph * 70 - i * 2); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .4 ? C.silver : C.steel); }
  // título (2×) dissolvido por Bayer
  const vin = lin(6.6, 7.2, t), vout = 1 - lin(11.4, 11.95, t), v = Math.min(vin, vout);
  if (v > 0) { const vis = (x, y) => bayer8(x, y) < v; const rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
    for (const [s, y] of [['A ÚLTIMA', 34], ['CHAMA DE', 56], ['ELDORIA', 78]]) { const w = measure(s) * 2; bigText(fb, s, Math.round(90 - w / 2), y, 2, rows, C.ink, vis); }
    const c1 = 'CAPÍTULO 1', c2 = 'A NOITE EM QUE O CÉU SANGROU';
    for (const [s, y] of [[c1, 108], [c2, 121]]) { const x = Math.round(90 - measure(s) / 2); for (let j = -4; j <= 8; j++) for (let i = -1; i <= measure(s); i++) if (vis(x + i, y + j)) fb.px(x + i, y + j, C.ink); const tmp = new FB(180, 320); text(tmp, s, x, y, s === c1 ? C.pale : C.white, null); for (let yy = y - 3; yy < y + 9; yy++) for (let xx = x; xx < x + measure(s) + 1; xx++) { const c = tmp.get(xx, yy); if (c !== T && vis(xx, yy)) fb.px(xx, yy, c); } }
    mark(0, 28, 180, 104);
    if (v >= 1) { say('titulo', 'A ÚLTIMA CHAMA DE ELDORIA', 10, 30, 160, 66); say('capitulo', 'CAPÍTULO 1 · A NOITE EM QUE O CÉU SANGROU', 10, 104, 160, 28); }
  }
  let L = LUT.full; if (t >= OUT + .15) L = darken(LUT.full, t < OUT + .4 ? .25 : .5);
  return { lut: L };
}
ev('motif', 0, { part: 'flame' }); ev('fire', 0, { d: OUT }); ev('wind', 0, { d: 12, v: .5 });
[5.0, 5.4, 5.72].forEach(x => ev('falter', x)); ev('blowout', OUT); ev('bitdrop', OUT + .15, { n: 1 }); ev('bitdrop', OUT + .4, { n: 2 }); ev('shimmer', 6.6, { v: .35 });

// ========== CENA 2: Vau-do-Ferro (12–20) ==========
const STRIKES = [13, 14, 15, 16, 17, 18];
function kaelForge(t) {
  if (t < 12.6) return POSE.hammerHold;
  if (t >= 18.6) return lerpPose(POSE.hammerDown, POSE.hammerHold, lin(18.6, 19.0, t));
  const f = mod(t, 1);
  if (f < .12) return POSE.hammerDown; if (f < .55) return lerpPose(POSE.hammerDown, POSE.hammerUp, eo((f - .12) / .43)); if (f < .88) return POSE.hammerUp;
  return lerpPose(POSE.hammerUp, POSE.hammerDown, (f - .88) / .12);
}
function s2(t) {
  const camX = lerp(20, 210, eio(lin(12, 15.2, t)));
  Wd.duskStreet(fb, t, camX);
  const sx = wx => Math.round(wx - camX), floor = 176;
  // bigorna
  const ax = sx(310); fb.rect(ax - 7, floor - 9, 14, 3, C.slate); fb.rect(ax - 7, floor - 9, 14, 1, C.silver); fb.rect(ax - 3, floor - 6, 6, 4, C.steel); fb.rect(ax - 5, floor - 2, 10, 2, C.slate);
  if (t >= 13) fb.rect(ax - 4, floor - 10, 9, 1, C.orange);   // lâmina em brasa sobre a bigorna
  fb.glow(sx(336), floor - 10, 6, 26, WARM);   // calor da fornalha
  const fr = step(t, 4); drawSide(fb, sx(348), floor, 'odrin', POSE.bellows(fr), true);
  const fb2 = sx(334); fb.rect(fb2 - 4, floor - 12 + (fr % 2), 8, 5, C.brown); fb.rect(fb2 - 4, floor - 12 + (fr % 2), 8, 1, C.tan);
  drawSide(fb, sx(296), floor, 'kael', kaelForge(t));
  // faíscas a cada golpe (15 fps)
  for (const s of STRIKES) { const dt = t - s; if (dt < 0 || dt > .4) continue; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (hash(i, s) - .5) * 2.4, sp = 30 + hash(i, s + 1) * 40, q = Math.floor(dt * 15) / 15;
    const X = Math.round(ax + Math.cos(a) * sp * q), Y = Math.round(floor - 11 + Math.sin(a) * sp * q + 60 * q * q); fb.px(X, Y, q < .2 ? C.white : q < .3 ? C.sand : C.orange); } }
  Wd.duskFront(fb, camX);
  return { lut: LUT.full };
}
ev('river', 12, { d: 8, v: .5 }); ev('bellows', 12, { d: 8 }); STRIKES.forEach(s => ev('hammer', s)); ev('motif', 12, { part: 'village' });

// ========== CENA 3: o céu sangra (20–32) ==========
const ECL = [25, 26.5, 28, 29.5];
function s3(t) {
  const camY = Math.round(lerp(440, 0, eio(lin(21, 24.6, t)))), bite = eio(lin(23, 27.5, t));
  Wd.nightTall(fb, t, camY, bite);
  // Kael de costas no meio da rua, olhando para cima
  const ky = 600 - camY; if (ky < 360) { drawFront(fb, 90, ky, 'kael', 'back', { arms: [.25, .25] }); fb.glow(90, ky + 2, 3, 10, LIGHT); }
  // o vermelho escorre da lua (prenúncio da cena 4)
  if (t > 30.4) { const q = lin(30.4, 32, t); for (let i = 0; i < 9; i++) { const X = 74 + Math.round(hash(i, 3) * 36), L0 = Math.round(q * (40 + hash(i, 4) * 120)); for (let y = 0; y < L0; y++) { const Y = 80 - camY + y; if (bayer(X, Y) < .7) fb.px(X, Y, y > L0 - 3 ? C.rose : C.red); } } }
  const n = ECL.filter(x => t >= x).length;
  return { lut: ECLIPSE_STEPS[n] };
}
ev('crickets', 20, { d: 10.5 }); ev('hum', 23, { d: 9 }); ECL.forEach((x, i) => ev('bitdrop', x, { n: i + 1 })); ev('drip', 30.4, { d: 1.6 }); ev('bell', 31.4, { d: 9 });

// ========== CENA 4: fendas (32–42) — mapa de cima ==========
const RIFTS = [[60, 196, 33.8], [106, 252, 35.0], [38, 296, 36.4], [118, 184, 37.2]];
const VILL = Array.from({ length: 12 }, (_, i) => ({ x: 20 + hash(i, 201) * 90, y: 210 + hash(i, 202) * 130, d: hash(i, 203) * 1.6, c: [C.red, C.teal, C.mustard, C.violet, C.tan][i % 5] }));
const RMAP = Array.from({ length: 7 }, (_, i) => ({ r: RIFTS[i % 4], dx: (hash(i, 210) - .5) * 30, dy: 6 + hash(i, 211) * 30, t0: RIFTS[i % 4][2] + .3 + i * .15 }));
function villager(x, y, t, c, k) { const f = step(t + k, 10) % 2; fb.px(x, y - 5, C.skin); fb.px(x, y - 4, C.skinS); fb.rect(x - 1, y - 3, 3, 2, c); fb.px(x - 1 + f * 2, y - 1, C.ink); fb.px(x + 1 - f * 2, y - 1, C.ink); }
function mapBase(t, camY) { Wd.layer(fb, Wd.villageMap(), 0, camY); Wd.mapRiverAnim(fb, t, camY);
  // fumaça da forja
  const [fx, fy] = Wd.MAP.forge; for (let i = 0; i < 8; i++) { const ph = (t * .4 + i / 8) % 1, X = Math.round(fx + 6 + ph * 10 + Math.sin(ph * 6) * 2), Y = Math.round(fy - 12 - ph * 26 - camY); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, C.silver); } }
function s4(t) {
  const camY = Math.round(lerp(0, 170, eio(lin(32.2, 38.6, t))));
  mapBase(t, camY);
  // vermelho escorrendo do céu sobre o mapa
  if (t < 34) { const q = lin(32, 34, t); for (let i = 0; i < 16; i++) { const X = Math.round(hash(i, 220) * 180), L0 = Math.round(q * 320); for (let y = Math.max(0, L0 - 60); y < L0; y++) if (bayer(X, y) < (y - L0 + 60) / 60) fb.px(X, y, C.hot); } }
  for (const [rx, ry, r0] of RIFTS) { const o = lin(r0, r0 + .4, t); if (o <= 0) continue; const len = Math.round(26 * o), Y0 = ry - camY;
    for (let j = -len; j <= len; j++) { const X = rx + Math.round(Math.sin(j * 1.3 + rx) * 2 + (hash(j, rx) - .5) * 2), w = Math.max(0, Math.round((1 - Math.abs(j) / (len + 1)) * 3 * o)); for (let i = -w - 1; i <= w + 1; i++) fb.px(X + i, Y0 + j, Math.abs(i) > w ? C.rose : i === 0 ? C.white : C.hot); } }
  for (const v of VILL) { const q = clamp((t - 33.4 - v.d) / 4.5, 0, 1), [bx, by] = Wd.MAP.bridge; const x = Math.round(lerp(v.x, bx - 6 + hash(v.x, 1) * 18, eio(q))), y = Math.round(lerp(v.y, by - 2 + hash(v.y, 2) * 6, eio(q))) - camY; villager(x, y, t, v.c, v.d); }
  for (const m of RMAP) { const q = clamp((t - m.t0) / .5, 0, 1); if (q <= 0) continue; const walk = Math.max(0, t - m.t0 - .5) * 6, [sqx, sqy] = Wd.MAP.square;
    const x = Math.round(m.r[0] + m.dx * q + (sqx - m.r[0]) * Math.min(1, walk / 60)), y = Math.round(m.r[1] + m.dy * q + (sqy - m.r[1]) * Math.min(1, walk / 60)) - camY; rasgado(fb, x, y, t, 12, m.t0 * 3); }
  return { lut: LUT.eclipse, post: t > 40.6 ? u => swirl(u, lin(40.6, 41.7, t)) : null };
}
ev('wind', 32, { d: 10, v: 1.1 }); ev('drip', 32, { d: 2 }); RIFTS.forEach(([, , r0]) => ev('rip', r0)); ev('panic', 33.4, { d: 7 }); ev('swirl', 40.6);

// ========== CENAS 5–6: batalha (42–62) ==========
const MENU = ['ATACAR', 'PROTEGER', 'ITEM', 'FUGIR'];
const HITS5 = [44.85, 48.45], COUNTER = 50.7, STR6 = [58.7, 59.0, 59.3];
function hpAt(t) { let hp = 40; if (t > COUNTER + .05) hp -= Math.min(9, (t - COUNTER - .05) / .6 * 9); if (t > 58.7) hp = 31 - Math.min(25, (t - 58.7) / 1.4 * 25); return Math.round(hp); }
function kaelBattle(t) {   // salta para agir, golpeia, volta; recua no contra-ataque
  for (const h of HITS5) { const a = h - .4; if (t >= a && t < h + .55) { const q = t - a;
    if (q < .3) return { x: lerp(140, 100, eo(q / .3)) , y: -Math.round(Math.sin(q / .3 * Math.PI) * 6), p: lerpPose(POSE.hammerHold, POSE.hammerUp, q / .3) };
    if (q < .5) return { x: 100, y: 0, p: lerpPose(POSE.hammerUp, POSE.swing, (q - .3) / .2) };
    return { x: lerp(100, 140, eo((q - .5) / .45)), y: -Math.round(Math.sin((q - .5) / .45 * Math.PI) * 5), p: lerpPose(POSE.swing, POSE.hammerHold, (q - .5) / .45) }; } }
  if (t >= COUNTER && t < COUNTER + .7) { const q = (t - COUNTER) / .7; return { x: 140 + Math.round(Math.sin(Math.min(1, q * 2) * Math.PI / 2) * 7 * (1 - q)), y: 0, p: q < .6 ? POSE.hurt : lerpPose(POSE.hurt, POSE.hammerHold, (q - .6) / .4) }; }
  const br = step(t, 1.6) % 2; return { x: 140, y: 0, p: { ...POSE.hammerHold, bob: br ? -1 : 0 } };
}
function battleUI(t, sel, bob, t0menu, hp, showStatus = true) {
  const mx = slide(t, t0menu, undefined, 190, 92); if (mx !== null) { const h = menu(fb, t, mx, 128, 66, MENU, sel, bob); mark(mx, 128, 66, h); if (mx === 92) say('menu', MENU.join(' '), 92, 128, 66, h); }
  if (showStatus) { const sx = slide(t, t0menu, undefined, -90, 10); if (sx !== null) { status(fb, t, sx, 155, 76, 'KAEL', hp, 40); mark(sx, 155, 76, 25); if (sx === 10) say('status', 'KAEL', 10, 155, 76, 25); } }
}
function s5(t) {
  Wd.battleBG(fb, t, 0); const floor = 118;
  const flashE = HITS5.some(h => t >= h && t < h + .1);
  rasgado(fb, 30, floor, t, 22, 1, { lunge: t >= COUNTER - .2 && t < COUNTER + .3 ? Math.sin(lin(COUNTER - .2, COUNTER + .3, t) * Math.PI) : 0 });
  rasgado(fb, 54, floor - 4, t, 24, 2, { dissolve: t > 45.0 && t < 46.7 ? Math.sin(lin(45.0, 46.7, t) * Math.PI) * .7 : (t > 48.6 && t < 50.0 ? Math.sin(lin(48.6, 50.0, t) * Math.PI) * .6 : 0), spark: false });
  rasgado(fb, 76, floor, t, 22, 3);
  if (flashE) for (let y = 80; y < floor + 2; y++) for (let x = 40; x < 72; x++) if (fb.get(x, y) === C.ink || fb.get(x, y) === C.night) fb.px(x, y, C.white);
  const k = kaelBattle(t); drawSide(fb, Math.round(k.x), floor + k.y, 'kael', k.p, true);
  for (const h of HITS5) { const q = t - h; if (q > 0 && q < .9) { const y = Math.round(floor - 34 - q * 14); text(fb, '0', 56, y, C.white, C.ink); } }
  const sh = shakeAt(t, [COUNTER + .02]); shiftFB(sh, 0);
  msgWin(t, 'm5a', 'Rasgados surgiram!', 42.2, 45.2); msgWin(t, 'm5b', 'SEM EFEITO!', 45.3, 47.9); msgWin(t, 'm5c', 'O ferro atravessa!', 49.0, 51.95);
  const sel = 0; battleUI(t, sel, !(t > 44.3 && t < 44.5) && !(t > 47.9 && t < 48.1), 42.7, hpAt(t));
  const L = t < 42.4 ? whiten(LUT.eclipse, 1 - lin(42, 42.4, t)) : LUT.eclipse;
  return { lut: L, ui: t < 42.4 ? null : undefined };
}
ev('battle', 42, { d: 14.6 }); ev('appear', 42.4); [44.4, 48.0].forEach(x => ev('select', x)); HITS5.forEach(h => { ev('hop', h - .4); ev('clang', h); ev('nodmg', h + .45); ev('hop', h + .5); });
ev('recompose', 45.1, { d: 1.5 }); ev('lunge', COUNTER - .2); ev('hurt', COUNTER); ev('tick', COUNTER + .05, { d: .6 });
function s6(t) {
  Wd.battleBG(fb, t, 1); const floor = 122;
  const lungeK = t2 => { for (const s of STR6) { const q = (t2 - s + .15) / .4; if (q > 0 && q < 1) return Math.sin(q * Math.PI); } return 0; };
  rasgado(fb, 26, floor, t, 26, 4, { lunge: lungeK(t) }); rasgado(fb, 52, floor - 3, t, 28, 5, { lunge: lungeK(t - .3) }); rasgado(fb, 76, floor, t, 26, 6, { lunge: lungeK(t - .15) });
  // Lia atrás de Kael, encolhida
  drawSide(fb, 152, floor, 'lia', POSE.cower, true);
  let p, flip = true, kx = 122;
  if (t < 58.25) p = { ...POSE.hammerHold, bob: step(t, 1.6) % 2 ? -1 : 0 };
  else { flip = false; kx = 130; p = lerpPose(POSE.hammerHold, POSE.protect, eo(lin(58.25, 58.5, t))); }
  const hurtF = STR6.some(s => t >= s && t < s + .1);
  drawSide(fb, kx, floor, 'kael', p, flip, hurtF ? { map: Array.from({ length: 256 }, (_, i) => i === C.ink ? C.ink : C.hot) } : {});
  const sh = shakeAt(t, STR6); shiftFB(sh, 0);
  // fala de Kael (texto do jogo, com blips)
  if (t >= 52.1 && t < 55.4) { const y = slide(t, 52.1, 55.25, 330, 186); if (y !== null) { dialog(fb, t, { x: 8, y, w: 164, h: 44, msg: 'Lia! Atrás de mim!', t0: 52.4, cps: 22, portrait: (f, x, yy) => portrait(f, x, yy, 'kael', 'decidido') });
    mark(8, y, 164, 44); if (y === 186 && t < 55.25) say('kael', 'Lia! Atrás de mim!', 8, 186, 164, 44); } }
  // menu: o cursor balança, PARA na hesitação, desce para PROTEGER
  const sel = t < 57.8 ? 0 : 1, bob = t < 56.6 || t > 58.5;
  battleUI(t, sel, bob, 55.6, hpAt(t), true);
  if (t < 55.6) { status(fb, t, 10, 155, 76, 25 > 0 ? 'KAEL' : '', hpAt(t), 40); mark(10, 155, 76, 25); say('status', 'KAEL', 10, 155, 76, 25); }
  msgWin(t, 'm6', 'Kael protege Lia!', 58.4, 61.3);
  const py = slide(t, 58.65, 61.0, -40, 66); if (py !== null) { frame(fb, 10, py, 40, 40); portrait(fb, 14, py + 4, 'kael', t < 60.2 ? 'dor' : 'decidido'); mark(10, py, 40, 40); }
  return { lut: LUT.eclipse };
}
for (let i = 0; i < 'Lia! Atrás de mim!'.length; i++) if ('Lia! Atrás de mim!'[i] !== ' ') ev('textblip', 52.4 + i / 22, { who: 'kael' });
ev('cursor', 55.6); ev('musicstop', 56.6); ev('breath', 56.9); ev('cursor', 57.8); ev('select', 58.2); ev('cloth', 58.3);
STR6.forEach(s => { ev('lunge', s - .15); ev('hurt', s); }); ev('tick', 58.72, { d: 1.4 }); ev('musicback', 59.6);

// ========== CENA 7: a colina (62–70) ==========
function s7(t) {
  const camX = lerp(40, -110, lin(62, 70, t)); Wd.hillside(fb, t, camX);
  const kx = 104, wx = kx + camX, ky = Wd.slopeY(wx) - Math.round(camX * 0) ;
  for (let i = 0; i < 3; i++) { const appear = 63.5 + i * 1.6; if (t < appear) continue; const ex = 168 - i * 8 + Math.round((t - appear) * 2), ewx = ex + camX; rasgado(fb, ex, Wd.slopeY(ewx) + 1, t, 11, 20 + i, { flip: true }); }
  drawSide(fb, kx, ky, 'kael', POSE.limp(step(t, 8)), true);
  Wd.hillFront(fb, t, camX);
  const sx = slide(t, 62.3, undefined, 190, 94); if (sx !== null) { status(fb, t, sx, 46, 76, 'KAEL', 6, 40); mark(sx, 46, 76, 25); if (sx === 94) say('status7', 'KAEL 6/40', 94, 46, 76, 25); }
  msgWin(t, 'm7', 'Moradores salvos: 12/12', 66.6, 69.98, 76);
  return { lut: LUT.eclipse };
}
for (let x = 62.0; x < 70; x += .125 * 2) ev('step', +x.toFixed(3), { limp: 1 }); ev('heart', 62, { d: 8, bpm: 54, v: .5 }); ev('wind', 62, { d: 8, v: .8 }); ev('jingle', 67.0, { kind: 'ok' });

// ========== CENA 8: a espada morna (70–80) ==========
const EMBER = 75.8;
function s8(t) {
  if (t < 72.4) {
    const open = eio(lin(70.3, 71.8, t)); Wd.facade(fb, t, open);
    const ky = Math.round(186 - lin(71.9, 72.4, t) * 8); drawFront(fb, 90, ky, 'kael', 'back', { arms: [.35, .35] });
    return { lut: LUT.eclipse, post: t > 72.15 ? u => mosaic(u, 1 + Math.round(lin(72.15, 72.4, t) * 8)) : null };
  }
  const camY = Math.round(lerp(0, 302, eio(lin(72.4, 75.6, t)))); Wd.crypt(fb, t, camY);
  const gy = 406 - camY, e = lin(EMBER, EMBER + .5, t);
  igniraBig(fb, 90, gy, t, { len: 16, ember: e });
  if (e > 0) fb.glow(90, gy, 4 + e * 6, 14 + e * 18, LIGHT);
  if (t > 75.6) { const q = eo(lin(75.6, 77.2, t)), ky = Math.round(lerp(214, 174, q)); drawFront(fb, 90, ky, 'kael', 'back', { arms: [.2, .2] }); }
  msgWin(t, 'm8', 'ITEM: ???', 77.5, 79.95);
  return { lut: LUT.eclipse, post: t < 72.65 ? u => mosaic(u, 1 + Math.round((1 - lin(72.4, 72.65, t)) * 8)) : null };
}
ev('grind', 70.3, { d: 1.5 }); ev('drips', 72.4, { d: 7.6 }); ev('ember', EMBER); ev('motif', 75.8, { part: 'partial' }); ev('jingle', 77.5, { kind: 'item' });
for (let x = 75.8; x < 77.2; x += .3) ev('step', +x.toFixed(3), {});

// ========== CENA 9: o despertar (80–90) ==========
const GRIP = 80.6, MAPT = 81.25, FRONT0 = 81.3;
const RAS9 = [[60, 200], [104, 246], [40, 290], [118, 186], [72, 238], [90, 262], [52, 226]];
function frontR(t) { return Math.max(0, (t - FRONT0) * 96); }
function s9(t) {
  if (t < MAPT) {   // close na mão e no cabo
    Wd.crypt(fb, t, 302); fb.remap(0, 0, 180, 320, DARK);
    const cx = 90, gy = 172;
    for (let j = 0; j < 80; j++) for (let i = -9; i <= 9; i++) fb.px(cx + i, gy - 8 - j, (j + i * 2) % 9 < 2 ? C.ink : i < -4 ? C.umber : i > 4 ? C.dbrown : C.brown);
    fb.disc(cx, gy - 96, 12, C.ink); fb.disc(cx, gy - 96, 11, C.bronze); fb.disc(cx - 3, gy - 99, 4, C.mustard);
    for (let i = -60; i <= 60; i++) for (let j = -4; j <= 4; j++) fb.px(cx + i, gy + j, Math.abs(j) === 4 || Math.abs(i) === 60 ? C.ink : j < -1 ? C.mustard : j > 1 ? C.dbrown : C.bronze);
    for (let j = 5; j < 70; j++) for (let i = -14; i <= 14; i++) { if (Math.abs(i) > 14 - j * .05) continue; fb.px(cx + i, gy + j, Math.abs(i) > 12 ? C.ink : i < -6 ? C.silver : i < 4 ? C.white : C.steel); }
    const e = t < GRIP ? .4 : 1; fb.disc(cx, gy, 3 + e * 3, e > .6 ? C.goldL : C.gold); fb.disc(cx, gy, 2, C.goldW);
    if (t >= GRIP) { fb.glow(cx, gy, 8, 60, LIGHT, LIGHT); for (let a = 0; a < 12; a++) { const ang = a / 12 * Math.PI * 2 + t * .3, L0 = 30 + 50 * lin(GRIP, MAPT, t); for (let r = 10; r < L0; r += 2) if (bayer(Math.round(cx + Math.cos(ang) * r), 1) < .8) fb.px(cx + Math.cos(ang) * r, gy + Math.sin(ang) * r, r < 24 ? C.goldL : C.gold); } }
    // a mão de Kael (direita, sem luva) fecha no cabo
    const q = eo(lin(80.0, GRIP, t)), hx = Math.round(lerp(150, cx + 2, q)), hy = Math.round(lerp(150, gy - 40, q)), closed = t >= GRIP;
    capsule(fb, hx + 40, hy + 60, hx + 14, hy + 10, 9, [C.dnavy, C.teal, C.tealL]);
    capsule(fb, hx + 10, hy + 6, hx + 2, hy - 2, 12, [C.skinS, C.skin, C.skinL]);
    for (let k = 0; k < 4; k++) capsule(fb, hx - 2, hy - 12 + k * 7, closed ? hx - 16 : hx - 20, hy - 10 + k * 7 + (closed ? 0 : -3), 3.2, [C.skinS, C.skin, C.skinL]);
    capsule(fb, hx + 4, hy - 16, closed ? hx - 6 : hx - 12, hy - 22, 3.2, [C.skinS, C.skin, C.skinL]);
    const flash = t >= GRIP && t < GRIP + .07;
    return { lut: flash ? whiten(LUT.eclipse, .5) : LUT.eclipse };
  }
  const camY = Math.round(lerp(0, 160, eio(lin(81.3, 85.0, t)))), R = frontR(t), [sx0, sy0] = Wd.MAP.sword;
  mapBase(t, camY);
  for (let i = 0; i < 12; i++) { const [bx, by] = Wd.MAP.bridge; villager(bx - 8 + Math.round(hash(i, 300) * 20), by - 2 + Math.round(hash(i, 301) * 6) - camY, t, [C.red, C.teal, C.mustard, C.violet, C.tan][i % 5], i); }
  for (let i = 0; i < RAS9.length; i++) { const [x, y] = RAS9[i], d = Math.hypot(x - sx0, y - sy0), dis = clamp((R - d) / 40, 0, 1); if (dis >= 1) continue; rasgado(fb, x, y - camY, t, 12, 40 + i, { dissolve: dis }); }
  // ponto de ouro da espada e anel da frente (índices protegidos)
  fb.disc(sx0, sy0 - camY, 2, C.goldW); fb.glow(sx0, sy0 - camY, 4, 12, LIGHT);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot(x - sx0, y + camY - sy0), b = (bayer8(x, y) - .5) * 14; if (d + b > R - 4 && d + b < R) fb.d[y * W + x] = d + b > R - 1.5 ? C.goldL : C.gold; }
  // três vinhetas: Nara, Iros, Thessa
  const P = [];
  for (let i = 0; i < 3; i++) { const t0 = 85.0 + i * .4, x = slide(t, t0, undefined, i % 2 ? 190 : -170, 12); if (x === null) continue; const y = 50 + i * 46;
    frame(fb, x - 3, y - 3, 162, 48); Wd.vignette(fb, t, i, x, y, 156, 42); mark(x - 3, y - 3, 162, 3); mark(x - 3, y + 42, 162, 3); mark(x - 3, y - 3, 3, 48); mark(x + 156, y - 3, 3, 48); P.push([x, y, 156, 42]); }
  const inP = (x, y) => P.some(([px, py, w, h]) => x >= px && y >= py && x < px + w && y < py + h);
  const pick = (x, y) => !inP(x, y) && Math.hypot(x - sx0, y + camY - sy0) + (bayer8(x, y) - .5) * 14 < R;
  return { lut: LUT.eclipse, pick };
}
ev('silence', 80.0, { d: GRIP - 80.0 }); ev('heart', GRIP, { d: .01, single: 1, v: 1.2 }); ev('flare', GRIP); ev('flood', FRONT0, { d: 4 }); ev('motif', FRONT0, { part: 'full' });
for (let i = 0; i < 7; i++) ev('dissolve', +(FRONT0 + Math.hypot(RAS9[i][0] - 90, RAS9[i][1] - 52) / 96).toFixed(3));
[85.0, 85.4, 85.8].forEach(x => ev('window', x));

// ========== CENA 10: o nome (90–102) — Ignira completa a profecia, diz o nome; pergunta ==========
function s10(t) {
  Wd.crypt(fb, t, 302); fb.remap(0, 0, 180, 320, WARM); fb.glow(90, 120, 30, 120, LIGHT);
  for (let a = 0; a < 9; a++) { const ang = -Math.PI / 2 + (a - 4) * .32; for (let r = 30; r < 170; r++) { const X = Math.round(54 + Math.cos(ang) * r), Y = Math.round(88 + Math.sin(ang) * r * -1 * -1); if (((X + Y) & 1) === 0 && Y >= 0 && Y < 320) fb.d[Y * 180 + X] = LIGHT[fb.d[Y * 180 + X]]; } }
  const close = t >= 95.45;
  if (!close) {
    const ex = t < 92.9 ? 'decidido' : 'espanto';
    portrait(fb, 64, 92, 'kael', ex, 72, false);
    igniraBig(fb, 52, 152, t, { up: true, len: 64, lit: 1, ember: 1 });
    capsule(fb, 46, 160, 58, 160, 4, [C.skinS, C.skin, C.skinL]); capsule(fb, 45, 166, 58, 166, 4.6, [C.brown, C.tan, C.sand]);
  } else {   // quadro final: busto de Kael abaixo da pergunta da vinheta, olhando a espada erguida em ouro
    portrait(fb, 60, 165, 'kael', 'espanto', 72, false);
    igniraBig(fb, 46, 226, t, { up: true, len: 50, lit: 1, ember: 1 }); fb.glow(46, 200, 6, 40, LIGHT);
    capsule(fb, 40, 232, 52, 232, 4, [C.skinS, C.skin, C.skinL]);
  }
  const mz = t > 95.15 && t < 95.75 ? Math.round(Math.sin(lin(95.15, 95.75, t) * Math.PI) * 10) : 0;
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 130) : null };
}
ev('motif', 90, { part: 'end' }); ev('emberhum', 90, { d: 9 }); ev('mosaic', 95.15); ev('pad', 95.15, { d: 6.85 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = [];
  fb.clear(C.ink); fb.noClip();
  const k = sceneAt(t), r = SCN[k](t) || {};
  subtitle(t);
  const pickUI = r.pick ? (x, y) => inUI(x, y) || r.pick(x, y) : (UI.length ? inUI : null);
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
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '0'));
window.READY = true;
