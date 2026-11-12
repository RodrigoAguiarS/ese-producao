// film.js — direção do Capítulo 2: cenas, câmera, paleta por tabela, UI como narração (janela de GRUPO, turnos), eventos de som (EV) e textos (TEXTS).
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, RGB, lutFrom, whiten, makeOut, mosaic, swirl, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { frame, dialog, message, menu, hpbar, slide, SKIN, cursor } from './serie/ui.js';
import { drawSide, portrait, POSE, lerpPose, capsule } from './serie/chars.js';
import { hero, heroFront, POSE2, emberAt, rigSide, sideXY, wolfSide, wolfFront, runeCircle, arrow, pawPrint } from './serie/grupo.js';
import * as Wd from './world.js';

const T_ = await (await fetch('timeline.json')).json();
const cfg = await (await fetch('outro.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c'));
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => { const k = SC.findIndex(([a, b]) => t >= a && t < b); return k < 0 ? SC.length - 1 : k; };
const shakeAt = (t, hits, amp = 1) => { for (const h of hits) { const k = Math.floor((t - h) * 30); if (k >= 0 && k < 8) return Math.round([3, -3, 2, -2, 1, -1, 0, 0][k] * amp); } return 0; };
function shiftFB(dx, dy) { if (!dx && !dy) return; const s = fb.d.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = clamp(x - dx, 0, W - 1), sy = clamp(y - dy, 0, H - 1); fb.d[y * W + x] = s[sy * W + sx]; } }

// —— máscara de UI (janelas ficam na tabela normal quando o mundo muda de paleta) e textos visíveis para o readcheck ——
let UI = [], TX = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const inUI = (x, y) => { for (const r of UI) if (x >= r[0] && y >= r[1] && x < r[2] && y < r[3]) return true; return false; };
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 46) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }
function nameWin(t, id, txt, t0, t1, x0, y = 46) { const w = measure(txt) + 14; const x = slide(t, t0, t1, x0 < 90 ? -w - 4 : 184, x0); if (x === null) return; message(fb, x, y, w, txt); mark(x, y, w, 17); if (x === x0 && t < t1) say(id, txt, x0, y, w, 17); }

// —— legendas = caixa de diálogo (narração sem retrato; Ignira em ouro com ícone de brasa); falas só de texto com retrato ——
const BOX = { x: 8, w: 164, bottom: 236 };
function emberIcon(f, x, y) { f.gradV(x, y, 32, 32, [C.umber, C.dbrown, C.ink]); f.glow(x + 16, y + 17, 3, 12, LIGHT); for (let j = 0; j < 14; j++) for (let i = -5; i <= 5; i++) { const v = j / 14, w = (1 - v) * 5; if (Math.abs(i) <= w) f.px(x + 16 + i, y + 24 - j, v < .3 ? C.goldW : v < .6 ? C.goldL : C.gold); } }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  const ign = c.speaker === 'ignira', tw = BOX.w - 14 - (ign ? 39 : 0), lines = wrap(c.text, tw).length, h = Math.max(ign ? 42 : 0, lines * LINE + 11), y = BOX.bottom - h;
  dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps: ign ? 15 : 39, skin: ign ? SKIN.gold : SKIN.blue, portrait: ign ? emberIcon : null, pauses: ign ? [[12, .45]] : [] });
  mark(BOX.x, y, BOX.w, h);
}
const TALK = [   // falas só de texto (blips, sem voz)
  { id: 'iros', who: 'iros', expr: t => t < 35.2 ? 'preocupado' : 'decidido', msg: 'Não toque nas runas!', t0: 33.65, t1: 37.95 },
  { id: 'nara', who: 'nara', expr: () => 'decidido', msg: 'Nem mais um passo.', t0: 43.95, t1: 47.95 },
];
function talk(t) {
  for (const k of TALK) { if (t < k.t0 - .3 || t >= k.t1 + .2) continue; const y = slide(t, k.t0 - .3, k.t1, 330, 192); if (y === null) continue;
    dialog(fb, t, { x: 8, y, w: 164, h: 44, msg: k.msg, t0: k.t0, cps: 22, portrait: (f, x, yy) => portrait(f, x, yy, k.who, k.expr(t)) });
    mark(8, y, 164, 44); if (y === 192 && t < k.t1) say(k.id, k.msg, 8, 192, 164, 44); }
}
// —— eventos de som (consumidos por tools/make_audio.py) ——
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });
for (const k of TALK) for (let i = 0; i < k.msg.length; i++) if (k.msg[i] !== ' ') ev('textblip', k.t0 + i / 22, { who: k.who });

// —— janela de GRUPO: um nome e dois espaços vazios; enche na batalha ——
const PARTY = [['KAEL', 40], ['NARA', 32], ['IROS', 28]];
function partyWin(t, x, y, filled, active = -1, hp = null) {
  const w = 92, h = 38; frame(fb, x, y, w, h); mark(x, y, w, h);
  PARTY.forEach(([n, max], i) => { const yy = y + 5 + i * 10, on = filled[i];
    if (!on) { text(fb, '- - -', x + 14, yy, C.steel, C.ink); return; }
    const flash = typeof on === 'number' && on < 1 && step(t, 8) % 2;
    text(fb, n, x + 14, yy, flash ? C.pale : C.white, C.ink);
    hpbar(fb, t, x + 42, yy + 2, 30, hp ? hp[i] : max, max); text(fb, String(hp ? hp[i] : max), x + 75, yy, C.white, C.ink); });
  if (active >= 0) cursor(fb, x + 3 + step(t, 4) % 2, y + 5 + active * 10);
  return filled.map((f, i) => f ? PARTY[i][0] : '- - -').join(' ');
}

// ========== CENA 1: a partida (0–10) — teaser dos olhos, ponte ao amanhecer ==========
const KX1 = 96, E1 = emberAt(KX1, Wd.BRIDGE_Y, POSE.idle, false);   // brasa de Ignira no ombro (match cut com a sexta chama)
const DC = [E1[0], E1[1] - Wd.DISK.rg];                            // centro do disco rúnico (a chama 0 cai em E1)
function eyes(cx, cy, s, open) {   // só os olhos no escuro, abrindo de cima para baixo
  if (open <= 0) return; for (const sg of [-1, 1]) { const ex = cx + sg * 9 * s; fb.glow(ex, cy, 1, 6 * s, LIGHT);
    for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) { const v = j + i * sg * .22; if ((i / 5) ** 2 + (v / 2.2) ** 2 > 1 || Math.abs(v) > 2.2 * open) continue; fb.rect(Math.round(ex + i * s * .9), Math.round(cy + v * s * .9), Math.max(1, Math.round(s * .9)), Math.max(1, Math.round(s * .9)), Math.abs(i) < 2 && Math.abs(j) < 1 ? C.white : C.rose); }
    if (open > .6) fb.rect(Math.round(ex), Math.round(cy - s), Math.max(1, Math.round(s * .9)), Math.max(1, Math.round(s * 2.2)), C.ink); }
}
const ODRIN_SLING = { lean: .05, th: [.05, -.05], kn: [0, 0], sh: [.55, .1], el: [1.95, .2] };
const ODRIN_GIVE = { lean: .12, th: [.1, -.05], kn: [.05, 0], sh: [.55, 1.45], el: [1.95, .15] };
const ODRIN_WAVE = { lean: 0, th: [.05, -.05], kn: [0, 0], sh: [.55, 2.75], el: [1.95, .35] };
function odrin(t, x, y) {
  let p = ODRIN_SLING; if (t >= 2.9 && t < 4.6) p = lerpPose(ODRIN_SLING, ODRIN_GIVE, eo(lin(2.9, 3.4, t))); if (t >= 4.6 && t < 5.0) p = lerpPose(ODRIN_GIVE, ODRIN_SLING, lin(4.6, 5.0, t));
  if (t >= 7.2) { const w = Math.sin((t - 7.2) * 9) * .25; p = lerpPose(ODRIN_SLING, { ...ODRIN_WAVE, el: [1.95, .35 + w] }, eo(lin(7.2, 7.5, t))); }
  hero(fb, x, y, 'odrin', p, false);
  const r = rigSide('odrin', p), [fx, fy] = sideXY(...r.hands[0], x, y, false), [sx, sy] = sideXY(...r.sh, x, y, false);
  capsule(fb, fx - 3, fy + 1, fx + 2, fy, 1.6, [C.silver, C.white, C.white]); fb.line(fx + 1, fy - 1, sx + 1, sy - 2, C.white);   // tipoia de pano
  return sideXY(...r.hands[1], x, y, false);
}
function s1(t) {
  if (t < 2.4) {
    Wd.darkForest(fb, t, 0); eyes(92, 118, 2.4, ss(.55, 1.05, t));
    const mz = t > 1.95 ? Math.round(lin(1.95, 2.4, t) * 10) : 0;
    return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 92, 118) : null };
  }
  Wd.dawnBridge(fb, t);
  const gh = odrin(t, 66, Wd.BRIDGE_Y);
  // Kael: de frente para Odrin (virado à esquerda), estende a mão, recebe a bainha, prende nas costas, vira, segura o quadro, parte
  let kp = POSE.idle, kx = KX1, flip = true, sheathed = false;
  if (t >= 3.7 && t < 4.7) kp = lerpPose(POSE.idle, POSE.reach, eo(lin(3.7, 4.2, t)));
  if (t >= 4.7 && t < 5.1) kp = lerpPose(POSE.reach, POSE.idle, lin(4.7, 5.1, t));
  if (t >= 5.1) { flip = false; sheathed = true; }
  if (t >= 6.2 && t < 7.0) kp = lerpPose(POSE.idle, POSE2.gripGlove, Math.sin(lin(6.2, 7.0, t) * Math.PI));   // o tique: aperta a luva
  if (t >= 7.0) { kx = KX1 + (t - 7.0) * 34; kp = POSE.walk(step(t, 8)); }
  const kh = hero(fb, Math.round(kx), Wd.BRIDGE_Y, 'kael', kp, flip, { sheathed });
  // a bainha com Ignira passa da mão de Odrin para a de Kael
  const holdAt = t < 4.4 ? gh : t < 5.1 ? kh.front : null;
  if (t >= 2.9 && holdAt) { const [hx, hy] = holdAt; capsule(fb, hx - 8, hy, hx + 7, hy, 1.25, [C.umber, C.dbrown, C.brown]); fb.line(hx - 9, hy - 2, hx - 9, hy + 2, C.bronze); fb.px(hx - 9, hy, C.goldL); capsule(fb, hx - 13, hy, hx - 10, hy, .7, [C.ink, C.dbrown, C.brown]); }
  if (t >= 5.1 && t < 5.6 && kh.ember) fb.glow(kh.ember[0], kh.ember[1], 1, 3 + 6 * Math.sin(lin(5.1, 5.6, t) * Math.PI), LIGHT);
  // retrato de Kael reage (janela) e a janela de GRUPO com dois espaços vazios
  const py = slide(t, 5.2, 7.1, -44, 46); if (py !== null) { frame(fb, 134, py, 40, 40); portrait(fb, 138, py + 4, 'kael', t < 6.1 ? 'preocupado' : 'decidido'); mark(134, py, 40, 40); }
  const gx = slide(t, 6.9, 9.75, -100, 8); if (gx !== null) { text(fb, 'GRUPO', gx + 4, 37, C.white, C.ink); const s = partyWin(t, gx, 46, [1, 0, 0]); mark(gx, 34, 40, 11); if (gx === 8 && t < 9.75) say('grupo1', 'GRUPO ' + s, 8, 34, 92, 50); }
  const mz = t < 2.8 ? Math.round((1 - lin(2.4, 2.8, t)) * 10) : 0;
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 92, 118) : null };
}
ev('wind', 0, { d: 2.4, v: .5 }); ev('growl', .45, { d: 1.7 }); ev('eyes', .6); ev('mosaic', 1.95); ev('river', 2.4, { d: 7.6 }); ev('birds', 2.5, { d: 7.4 });
ev('leather', 2.95); ev('leather', 4.4); ev('buckle', 5.1); ev('ember', 5.15); ev('glove', 6.4); ev('window', 5.2); ev('window', 6.9);
for (let x = 7.0; x < 9.8; x += .25) ev('step', +x.toFixed(3), { surf: 'stone' });

// ========== CENA 2: a trilha (10–20) — mapa de cima → mosaico → portal com o título ==========
const OV0 = 10, OV1 = 15.2, KY0 = 392, KY1 = 150;
function s2(t) {
  if (t < 15.4) {
    const ky = lerp(KY0, KY1, eio(lin(OV0, OV1, t))), camY = clamp(Math.round(ky - 140), 0, Wd.OVER_H - 320);   // Kael sempre acima da caixa de diálogo
    Wd.overworld(fb, t, camY); Wd.tinyKael(fb, Wd.pathX(ky), ky - camY, t);
    const mz = t > 15.0 ? Math.round(lin(15.0, 15.4, t) * 12) : 0;
    return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 130) : null };
  }
  Wd.gate(fb, t);
  heroFront(fb, 90, Math.round(lerp(184, 176, lin(15.4, 19.9, t))), 'kael', 'back', {});
  // título por dissolução Bayer (≥ 4 s na tela)
  const v = Math.min(lin(15.9, 16.3, t), 1 - lin(19.55, 19.95, t));
  if (v > 0) { const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
    for (const [s, y] of [['A FLORESTA', 38], ['DOS', 60], ['ESQUECIDOS', 82]]) { const w = measure(s) * 2; bigText(fb, s, Math.round(90 - w / 2), y, 2, rows, C.ink, vis); }
    const c = 'CAPÍTULO 2', x = Math.round(90 - measure(c) / 2), y = 122; const tmp = new FB(180, 320); text(tmp, c, x, y, C.pale, null);
    for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(c) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
    if (v >= 1) { say('titulo', 'A FLORESTA DOS ESQUECIDOS', 10, 30, 160, 70); say('capitulo', 'CAPÍTULO 2', 10, 117, 160, 14); } }
  const mz = t < 15.8 ? Math.round((1 - lin(15.4, 15.8, t)) * 12) : 0;
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 130) : null };
}
ev('wind', 10, { d: 5.4, v: .7 }); for (let x = 10.1; x < 15.2; x += .3) ev('step', +x.toFixed(3), { surf: 'grass', v: .5 }); ev('mosaic', 15.0); ev('forestwind', 14.6, { d: 13.4 }); ev('shimmer', 15.9);

// ========== CENA 3: a floresta encantada (20–28) — rolagem lateral com parallax ==========
const CAM3 = t => (t - 20) * 26, KSX3 = 58;
const light3 = t => wx => { const kx = CAM3(t) + KSX3; return kx + 4 >= wx ? (kx + 4 - wx) / 26 : -1; };
function s3(t) {
  const camX = CAM3(t); Wd.forestScroll(fb, t, camX, light3(t));
  hero(fb, KSX3, Wd.FLOOR3, 'kael', POSE.walk(step(t, 8)), false, {});
  // esporos subindo dos cogumelos acesos
  for (const m of Wd.MUSH3) { const lt = light3(t)(m.x); if (lt < 0) continue; for (let i = 0; i < 3; i++) { const ph = (lt * .6 + i / 3) % 1, X = Math.round(m.x - camX + Math.sin(ph * 6 + i) * 3), Y = Math.round(Wd.FLOOR3 - 8 - ph * 40); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .5 ? C.pale : C.sky); } }
  Wd.forestFront(fb, t, camX);
  return { lut: LUT.full };
}
for (const m of Wd.MUSH3) { const tt = 20 + (m.x - 4 - KSX3) / 26; if (tt >= 20 && tt < 28) ev('mushblip', tt, { n: Math.round(m.x) % 5 }); }
ev('runepulse', 20 + (Wd.RUNE3 - 4 - KSX3) / 26); for (let x = 20.0; x < 28; x += .25) ev('step', +x.toFixed(3), { surf: 'moss' }); ev('drips', 20, { d: 8 });

// ========== CENA 4: Iros (28–38) — clareira, menir, runas azuis ==========
function s4(t) {
  Wd.clearing(fb, t, lin(28.4, 31.6, t));
  // Iros ajoelhado traçando, percebe Kael, levanta e ergue a mão acesa
  let ip = POSE2.study, iflip = false;
  if (t >= 31.9) { iflip = true; ip = lerpPose(POSE2.study, POSE.idle, eo(lin(31.9, 32.4, t))); }
  if (t >= 32.4) ip = lerpPose(POSE.idle, POSE2.castLow, eo(lin(32.4, 32.8, t)));
  hero(fb, 118, 178, 'iros', ip, iflip, { t, glow: t < 31.9 ? 1 : t < 32.4 ? .3 : 1 });
  // Kael entra pela esquerda, para, aperta a luva quando a mão de Iros acende
  let kx = 48, kp = POSE.idle; if (t < 31.2) { kx = lerp(-12, 48, lin(28, 31.2, t)); kp = POSE.walk(step(t, 8)); }
  if (t >= 32.6) kp = lerpPose(POSE.idle, POSE2.gripGlove, eo(lin(32.6, 33.0, t)));
  hero(fb, Math.round(kx), 178, 'kael', kp, false, {});
  nameWin(t, 'nomeIros', 'IROS', 32.6, 37.9, 118);
  return { lut: LUT.full };
}
for (let x = 28.0; x < 31.2; x += .25) ev('step', +x.toFixed(3), { surf: 'moss' }); ev('runehum', 28.4, { d: 3.2 }); ev('rustle', 31.9); ev('cast', 32.4, { small: 1 }); ev('glove', 32.7); ev('window', 32.6); ev('birds', 28, { d: 10, v: .4 });

// ========== CENA 5: Nara (38–48) — flecha no tronco, inclinação para cima até o galho ==========
const ARROW5 = 38.3, TILT0 = 38.9, TILT1 = 42.6;
function s5(t) {
  const camY = Math.round(lerp(Wd.TREE_H - 320, 34, eio(lin(TILT0, TILT1, t)))); Wd.bigTree(fb, t, camY);
  const F = Wd.TREE_FLOOR - camY, AX = 114, AY = Wd.TREE_FLOOR - 26;
  hero(fb, 40, F, 'kael', t > ARROW5 + .1 && t < ARROW5 + .9 ? POSE2.gripGlove : POSE.idle, false, {});
  hero(fb, 148, F, 'iros', POSE.idle, true, { t });
  if (t < ARROW5) { const q = lin(ARROW5 - .25, ARROW5, t); if (q > 0) { const x = lerp(190, AX, q), y = lerp(AY - 90, AY, q) - camY; arrow(fb, x + 9, y - 10, x, y); } }
  else { const vib = t < ARROW5 + .5 ? Math.round(Math.sin((t - ARROW5) * 60) * (1 - (t - ARROW5) * 2)) : 0; arrow(fb, AX + 10, AY - 9 - camY + vib, AX - 1, AY - camY + 1); }
  // Nara agachada no galho, arco tenso, mirando para baixo
  const by = Wd.TREE_BRANCH - 5 - camY; if (by > -40) hero(fb, 140, by, 'nara', POSE2.crouchAim, true, {});
  nameWin(t, 'nomeNara', 'NARA', 42.8, 47.9, 10);
  const sh = shakeAt(t, [ARROW5]); shiftFB(sh, 0);
  return { lut: LUT.full };
}
ev('whiz', ARROW5 - .25); ev('thunk', ARROW5); ev('quiver', ARROW5 + .05); ev('tilt', TILT0, { d: TILT1 - TILT0 }); ev('bowcreak', 42.4); ev('window', 42.8); ev('glove', ARROW5 + .15);

// ========== CENA 6: sinais (48–56) — rente ao chão, a luz morre em onda, pegada, silêncio ==========
const OFF6 = Wd.MUSH6.map((m, i) => i).sort((a, b) => Wd.MUSH6[a][0] - Wd.MUSH6[b][0]).map((i, k) => [i, 50.3 + k * .42]);
const DUSK = [0, 1, 2, 3, 4].map(n => { const q = [0, .18, .33, .46, .58][n], nc = RGB[C.night]; return lutFrom(i => RGB[i].map((v, k) => v + (nc[k] - v) * q)); });
const DSTEP = [50.7, 51.7, 52.7, 53.7], PAW = 53.95, SIL0 = 55.3, SIL1 = 55.9;
function s6(t) {
  const tt = Math.min(t, SIL0);
  Wd.groundLevel(fb, tt, i => { const o = OFF6.find(p => p[0] === i)[1]; return tt < o ? 1 : tt < o + .15 ? .4 : 0; });
  pawPrint(fb, 66, 170, 1.7, lin(PAW, PAW + .25, tt));
  if (tt > PAW) for (let i = 0; i < 10; i++) { const q = lin(PAW, PAW + .6, tt), a = Math.PI + i / 9 * Math.PI; const X = Math.round(66 + Math.cos(a) * (12 + q * 10)), Y = Math.round(168 + Math.sin(a) * q * 8); if (q < 1) fb.px(X, Y, C.lgreen); }
  // hálito da criatura entrando pela esquerda (fumaça escura)
  if (tt > 54.3) { const q = lin(54.3, 55.3, tt); for (let y = 120; y < 170; y++) for (let x = 0; x < 180; x++) { const d = x - q * 70 + Math.sin(y * .3) * 6; if (d < 0 && bayer8(x, y) < Math.min(.5, -d / 60)) fb.px(x, y, C.night); } }
  const n = DSTEP.filter(x => tt >= x).length;
  return { lut: DUSK[n] };
}
ev('birdsstop', 49.6); ev('forestwind', 28, { d: 22.5 }); ev('windfall', 50.5, { d: 4.8 }); ev('birds', 48, { d: 1.6, v: .5 }); OFF6.forEach(([i, x]) => ev('mushoff', x, { n: i })); DSTEP.forEach((x, i) => ev('bitdrop', x, { n: i + 1 })); ev('paw', PAW); ev('breath', 54.3); ev('silence', SIL0, { d: SIL1 - SIL0 });

// ========== CENA 7: o lobo sombrio (56–64) — os três de costas, a criatura cresce do escuro ==========
const SNARL = 61.0, ROAR = [61.8, 62.25], SW0 = 62.8, SW1 = 63.9;
function s7(t) {
  Wd.darkForest(fb, t, 1);
  const q = eio(lin(56.6, 61.0, t)), s = lerp(.5, 1.3, q), cy = lerp(108, 118, q), rev = lin(56.7, 60.0, t);
  if (rev <= 0) eyes(90, 108, 1.1, 1); else wolfFront(fb, 90, cy, s, t, { reveal: rev, snarl: lin(SNARL, SNARL + .4, t), glare: t > ROAR[0] });
  heroFront(fb, 54, 184, 'nara', 'back', { bowOn: 1 });
  const k = heroFront(fb, 90, 184, 'kael', 'back', {}); if (k.ember) fb.glow(k.ember[0], k.ember[1], 1, 5 + Math.sin(t * 6), LIGHT);
  heroFront(fb, 126, 184, 'iros', 'back', { glow: t > 58.5 ? 1 : 0, t });
  const sh = shakeAt(t, ROAR, 1.4); shiftFB(sh, 0);
  return { lut: LUT.full, post: t > SW0 ? u => swirl(u, lin(SW0, SW1, t)) : null };
}
ev('growl', SIL1, { d: 2.6, v: 1.3 }); [57.0, 58.2, 59.4, 60.5].forEach(x => ev('heavystep', x)); ev('cast', 58.5, { small: 1 }); ev('snarl', SNARL); ev('roar', ROAR[0], { d: 1.3 }); ev('swirl', SW0);

// ========== CENA 8: batalha (64–78) ==========
const WX = 48, F8 = Wd.FLOOR8, PX = { kael: [114, 142], nara: [136, 133], iros: [158, 124] };
const NARA1 = { cur: 64.95, sel: 65.75, hop: 65.9, aim: 66.1, rel: 66.45, back: 66.9 }, IROS1 = { cur: 67.85, sel: 68.75, cast: 68.9, ring: 69.15, pin: 69.45 };
const SHOTS = [[71.25, 71.45, '-14'], [71.75, 71.95, '-16']], KAEL1 = { cur: 73.8, sel: 74.75, up: 74.95, leap: 75.6, hit: 75.95, home: 77.0 };
function cmdWin(t, items, t0, sel, tSel, t1) { const x = slide(t, t0, t1, 190, 102); if (x === null) return; const h = menu(fb, t, x, 143, 70, items, 0, t < tSel); mark(x, 143, 70, h); }   // gesto de interface: o comando escolhido é anunciado pela mensagem e pela narração
function s8(t) {
  Wd.battleBG(fb, t);
  // lobo: respira, rosna, recua nos acertos, preso pela runa, desfeito pelo ouro
  const pinned = t >= IROS1.pin && t < KAEL1.hit + .1, dis = lin(KAEL1.hit + .05, KAEL1.hit + 1.6, t);
  const hitF = SHOTS.some(([, h]) => t >= h && t < h + .07) || (t >= KAEL1.hit && t < KAEL1.hit + .07);
  const pass = t > NARA1.rel + .12 && t < NARA1.rel + .3;
  const rec = SHOTS.reduce((a, [, h]) => a + (t > h && t < h + .3 ? Math.sin(lin(h, h + .3, t) * Math.PI) * 3 : 0), 0);
  if (pinned) runeCircle(fb, WX, F8 + 1, 40, 7, t, lin(IROS1.ring, IROS1.ring + .45, t) * (1 - lin(KAEL1.hit, KAEL1.hit + .5, t)));
  if (dis < 1) wolfSide(fb, Math.round(WX - rec), F8, t, .7, { pose: pinned ? 'pinned' : step(t, 1.5) % 2 ? 'snarl' : 'stand', dissolve: dis, flash: hitF, seed: 11, eyes: !pass || step(t, 30) % 2 });
  if (dis > 0) for (let i = 0; i < 26; i++) { const ph = lin(KAEL1.hit + i * .03, KAEL1.hit + 2.2 + i * .03, t), X = Math.round(WX - 30 + hash(i, 400) * 64 + Math.sin(ph * 5 + i) * 3), Y = Math.round(F8 - 10 - hash(i, 401) * 40 - ph * 70); if (ph > 0 && ph < 1 && bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .4 ? C.goldW : ph < .7 ? C.goldL : C.gold); }
  // Nara: salto, mira, disparo (flecha comum atravessa); depois flechas rúnicas
  let np = POSE2.bowIdle, nx = PX.nara[0];
  if (t >= NARA1.hop && t < NARA1.back + .3) { nx = PX.nara[0] - Math.round(10 * Math.sin(Math.min(1, lin(NARA1.hop, NARA1.hop + .2, t), 1 - lin(NARA1.back, NARA1.back + .3, t)) * Math.PI / 2)); np = t < NARA1.aim ? POSE2.bowIdle : t < NARA1.rel ? POSE2.aim : POSE2.loose; }
  for (const [a] of SHOTS) if (t >= a - .35 && t < a + .3) np = t < a ? POSE2.aim : POSE2.loose;
  const nh = hero(fb, nx, PX.nara[1], 'nara', np, true, { litArrow: t > 70.6 });
  const fire = (t0, lit, stop) => { const q = (t - t0) / .22; if (q < 0 || q > (stop ? 1 : 1.9)) return; const x0 = nx - 12, y0 = PX.nara[1] - 17, x1 = stop ? WX + 22 : WX - 70; const x = lerp(x0, x1, Math.min(q, stop ? 1 : q)), y = lerp(y0, F8 - 30, Math.min(1, q)); arrow(fb, x + 9, y - 1, x, y, lit); };
  fire(NARA1.rel, 0, false); for (const [a] of SHOTS) fire(a, 1, true);
  for (const [, h, dmg] of SHOTS) { const q = t - h; if (q > 0 && q < 1.0) text(fb, dmg, WX + 4, Math.round(F8 - 52 - q * 14), C.white, C.ink); }
  // encanto: fio de luz azul da mão de Iros até as flechas de Nara
  if (t > 70.6 && t < 71.2) { const q = lin(70.6, 71.1, t), [ix, iy] = [PX.iros[0] - 8, PX.iros[1] - 16]; for (let s = 0; s < q; s += .04) fb.px(Math.round(lerp(ix, nh.front[0], s)), Math.round(lerp(iy, nh.front[1], s) - Math.sin(s * Math.PI) * 8), C.pale); }
  // Iros: conjura
  let ip = POSE.idle; if (t >= IROS1.cast && t < 71.3) ip = lerpPose(POSE.idle, POSE2.cast, eo(lin(IROS1.cast, IROS1.cast + .25, t)));
  hero(fb, PX.iros[0], PX.iros[1], 'iros', ip, true, { t, glow: t >= IROS1.cast && t < 71.3 ? 1 : .25 });
  // Kael: guarda com Ignira; ergue; salta; golpe dourado; volta
  let kp = POSE2.guard, kx = PX.kael[0], ky = PX.kael[1];
  if (t >= KAEL1.up && t < KAEL1.leap) kp = lerpPose(POSE2.guard, POSE2.slashUp, eo(lin(KAEL1.up, KAEL1.up + .3, t)));
  if (t >= KAEL1.leap && t < KAEL1.home + .6) { const q = lin(KAEL1.leap, KAEL1.hit, t), b = lin(KAEL1.home, KAEL1.home + .6, t); kx = Math.round(lerp(PX.kael[0], WX + 34, eo(q)) + (PX.kael[0] - WX - 34) * eo(b)); ky = PX.kael[1] - Math.round(Math.sin(q * Math.PI) * 10 + Math.sin(b * Math.PI) * 6);
    kp = t < KAEL1.hit ? POSE2.slashUp : t < KAEL1.home ? POSE2.slash : lerpPose(POSE2.slash, POSE2.guard, b); }
  const kh = hero(fb, kx, ky, 'kael', kp, true, { lit: 1 });
  if (t >= KAEL1.up && t < KAEL1.hit + .3) fb.glow(kh.front[0], kh.front[1] - 8, 3, 12 + 4 * Math.sin(t * 20), LIGHT);
  if (t >= KAEL1.hit && t < KAEL1.hit + .25) { const q = lin(KAEL1.hit, KAEL1.hit + .25, t); for (let a = -1.2; a < 1.0; a += .03) { const r = 26 + q * 6, X = Math.round(kx - 6 - Math.cos(a) * r), Y = Math.round(ky - 20 + Math.sin(a) * r); if (bayer(X, Y) < 1 - q) { fb.px(X, Y, C.goldW); fb.px(X + 1, Y, C.goldL); } } }
  // interface: mensagens, janela de grupo (enche), comandos do personagem ativo
  msgWin(t, 'm8a', 'NOVOS ALIADOS!', 64.4, 67.15); msgWin(t, 'm8b', 'SEM EFEITO!', 67.0, 69.55); msgWin(t, 'm8c', 'SOMBRA PRESA!', 69.6, 72.3);
  msgWin(t, 'm8d', 'CAMBALEOU!', 72.35, 74.85); msgWin(t, 'm8e', 'IGNIRA!', 75.0, 77.3);
  const filled = [1, t >= 64.9 ? (t < 65.5 ? .5 : 1) : 0, t >= 65.15 ? (t < 65.75 ? .5 : 1) : 0];
  const act = t >= KAEL1.cur && t < KAEL1.sel + .2 ? 0 : t >= IROS1.cur && t < IROS1.sel + .2 ? 2 : t >= NARA1.cur && t < NARA1.sel + .2 ? 1 : -1;
  const pxw = slide(t, 64.4, undefined, -100, 8); if (pxw !== null) { const s = partyWin(t, pxw, 146, filled, act); if (pxw === 8 && t >= 65.75) say('grupo8', s, 8, 146, 92, 38); }
  cmdWin(t, ['ARCO', 'ESQUIVA', 'ITEM'], NARA1.cur, 0, NARA1.sel, NARA1.sel + .2);
  cmdWin(t, ['RUNA', 'ESTUDAR', 'ITEM'], IROS1.cur, 0, IROS1.sel, IROS1.sel + .2);
  cmdWin(t, ['IGNIRA', 'DEFENDER', 'ITEM'], KAEL1.cur, 0, KAEL1.sel, KAEL1.sel + .2);
  const sh = shakeAt(t, [...SHOTS.map(s => s[1]), KAEL1.hit], 1); shiftFB(sh, 0);
  const L = t < 64.35 ? whiten(LUT.full, 1 - lin(64, 64.35, t)) : (t >= KAEL1.hit && t < KAEL1.hit + .07 ? whiten(LUT.full, .5) : LUT.full);
  return { lut: L, ui: t < 64.35 ? false : undefined };
}
ev('battle', 64, { d: 14 }); ev('appear', 64.4); ev('join', 64.9); ev('join2', 65.15);
[[NARA1.cur, NARA1.sel], [IROS1.cur, IROS1.sel], [KAEL1.cur, KAEL1.sel]].forEach(([c, s]) => { ev('cursor', c); ev('select', s); });
ev('hop', NARA1.hop); ev('bowdraw', NARA1.aim); ev('whiz', NARA1.rel); ev('passthrough', NARA1.rel + .15); ev('nodmg', 67.0); ev('hop', NARA1.back);
ev('cast', IROS1.cast); ev('runecircle', IROS1.ring); ev('pin', IROS1.pin); ev('enchant', 70.6);
SHOTS.forEach(([a, h]) => { ev('bowdraw', a - .35); ev('whiz', a); ev('hit', h); });
ev('charge', KAEL1.up); ev('hop', KAEL1.leap); ev('slash', KAEL1.hit); ev('dissolve', KAEL1.hit + .05, { d: 1.6 }); ev('motes', KAEL1.hit + .6, { d: 3.4 }); ev('hop', KAEL1.home);

// ========== CENA 9: a runa ancestral (78–88) — o musgo queima em ouro; sobe para a vista de cima; o ouro corre pelos sulcos ==========
const OVR = 80.9, CAM9 = [81.0, 84.0], FLOW_A = [83.8, 85.0], FLOW_B = [85.0, 87.6];
function s9(t) {
  if (t < OVR) {
    Wd.battleBG(fb, t);
    const k = lin(78.5, 80.0, t); for (let y = -8; y <= 8; y++) for (let x = -44; x <= 44; x++) { const e = (x / 44) ** 2 + (y / 7) ** 2; if (e > 1) continue; const X = WX + x, Y = F8 + 3 + y;
      if (e < k * k) fb.px(X, Y, Math.abs(e - k * k) < .12 ? C.goldL : e > .7 ? C.stoneD : (x + y) % 7 === 0 ? C.stoneD : C.stone); else if (Math.abs(e - k * k) < .08) fb.px(X, Y, C.gold); }
    for (let i = 0; i < 18; i++) { const ph = (t - 77.6) * .5 + hash(i, 410), X = Math.round(WX - 30 + hash(i, 411) * 64 + Math.sin(ph * 5 + i) * 3), Y = Math.round(F8 - 20 - (ph % 1) * 110); if (ph < 1.5 && bayer(X, Y) < 1 - (ph % 1)) fb.px(X, Y, C.goldL); }
    const kp = t < 79.2 ? POSE2.guard : POSE.walk(step(t, 8)), kx = t < 79.2 ? PX.kael[0] : Math.round(lerp(PX.kael[0], 98, lin(79.2, 80.6, t)));
    hero(fb, kx, PX.kael[1], 'kael', t >= 80.6 ? POSE.idle : kp, true, { lit: 1 });
    hero(fb, PX.nara[0], PX.nara[1], 'nara', POSE2.bowIdle, true, {}); hero(fb, PX.iros[0], PX.iros[1], 'iros', POSE.idle, true, { t, glow: .25 });
    const mz = t > 80.5 ? Math.round(lin(80.5, OVR, t) * 12) : 0;
    return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 130) : null };
  }
  const cy = Math.round(lerp(DC[1] + 92, DC[1], eio(lin(...CAM9, t))));   // a câmera desce: o disco sobe até DC
  topScene(t, DC[0], cy);
  const mz = t < OVR + .4 ? Math.round((1 - lin(OVR, OVR + .4, t)) * 12) : 0;
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 130) : null };
}
// vista de cima: chão, disco, os três; off = deslocamento vertical da câmera (positivo = disco mais abaixo)
function flowOf(t) { const a = lin(...FLOW_A, t), b = lin(...FLOW_B, t); return (i, s) => i === 0 ? (s >= 1 - a ? 1 : 0) : (a >= 1 && s <= b ? 1 : 0); }
const FLOOR_ANCHOR = 300;   // o disco fica preso ao chão: y de mundo 300 ↔ y de tela cy
function topScene(t, cx, cy, o = {}) {
  Wd.forestFloorTop(fb, t, 20, FLOOR_ANCHOR - cy);
  Wd.runeDisk(fb, t, cx, cy, { flow: t >= FLOW_A[0] ? 1 : 0, flowOf: flowOf(t), glyph: o.glyph });
  if (o.flames) o.flames(cx, cy);
  heroFront(fb, cx - 64, cy + 10, 'nara', 'front', { bowOn: 1 }); heroFront(fb, cx + 64, cy + 10, 'iros', 'front', { glow: .3, t });
  const kq = lin(81.5, 83.0, t), ky = Math.round(cy + lerp(96, 72, eo(kq)));   // Kael ao sul-oeste do disco: não cobre a sexta chama
  const k = heroFront(fb, cx - 30, ky, 'kael', 'back', { lit: t > 82.5 ? 1 : 0 });
  if (k.ember) { const g = lin(82.5, 83.8, t); if (g > 0) fb.glow(k.ember[0], k.ember[1], 1 + g * 2, 4 + g * 14, LIGHT, LIGHT); }
}
ev('burn', 78.5, { d: 1.6 }); ev('drips', 78, { d: 10 }); ev('motes', 77.6, { d: 2.8 }); ev('sheathe', 79.1); for (let x = 79.2; x < 80.6; x += .25) ev('step', +x.toFixed(3), { surf: 'moss' });
ev('mosaic', 80.5); for (let x = 81.5; x < 83.0; x += .3) ev('step', +x.toFixed(3), { surf: 'moss', v: .7 }); ev('emberglow', 82.5, { d: 1.3 }); ev('goldflow', FLOW_A[0], { d: FLOW_B[1] - FLOW_A[0] }); ev('stonehum', FLOW_A[0], { d: 4.2 });

// ========== CENA 10: as Seis Chamas (88–105) ==========
const ON10 = [3, 2, 4, 1, 5, 0].map((i, k) => [i, 88.55 + k * .27]), DIE10 = [3, 2, 4, 1, 5].map((i, k) => [i, 90.45 + k * .42]), SIL10 = [88.0, 88.5], MZ10 = [97.0, 97.6];
const onAt = i => ON10.find(p => p[0] === i)[1], dieAt = i => (DIE10.find(p => p[0] === i) || [0, 1e9])[1];
function flamesAt(t, cx, cy, rg) {
  for (let i = 0; i < 6; i++) { const [gx, gy] = Wd.glyphPos(cx, cy, i, rg), on = lin(onAt(i), onAt(i) + .2, t), d = lin(dieAt(i), dieAt(i) + .35, t); Wd.glyphFlame(fb, t, gx, gy, on, d, i);
    if (d >= 1 && t > 92.6) for (let k = 0; k < 7; k++) { const ph = ((t - 92.6) * .45 + k / 7 + i * .17) % 1, X = Math.round(gx + Math.sin(ph * 7 + i + k) * 2.5), Y = Math.round(gy - 3 - ph * 22); if (bayer(X, Y) < (1 - ph)) { fb.px(X, Y, ph < .35 ? C.hot : ph < .7 ? C.red : C.dred); if (ph < .5) fb.px(X + 1, Y, C.red); } } }   // fio vermelho: o Avesso
}
function s10(t) {
  const tt = t < SIL10[1] ? Math.min(t, SIL10[0]) : t;
  if (t < MZ10[0] + .3) {
    topScene(tt, DC[0], DC[1], { glyph: i => (tt >= dieAt(i) + .35 ? -1 : tt >= onAt(i) ? 1 : 0), flames: (cx, cy) => flamesAt(tt, cx, cy, Wd.DISK.rg) });
    const mz = t > MZ10[0] ? Math.round(lin(MZ10[0], MZ10[0] + .3, t) * 12) : 0;
    return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, DC[0], DC[1]) : null };
  }
  // quadro final, mais aberto: o disco pequeno abaixo da pergunta; Kael de frente olhando a runa
  const cx = 94, cy = 228, R = 30, rg = 22;   // abaixo da pergunta (3 linhas vão até y ≈ 173)
  Wd.forestFloorTop(fb, t, 20, FLOOR_ANCHOR - cy);
  Wd.runeDisk(fb, t, cx, cy, { r: R, rg, flow: 1, glyph: i => i === 0 ? 1 : -1 });
  flamesAt(t, cx, cy, rg);
  heroFront(fb, cx, cy - 18, 'kael', 'front', {}); hero(fb, cx - 40, cy + 2, 'nara', POSE2.bowIdle, false, {}); hero(fb, cx + 40, cy + 2, 'iros', POSE.idle, true, { t, glow: .3 });
  const mz = t < MZ10[1] ? Math.round((1 - lin(MZ10[0] + .3, MZ10[1], t)) * 12) : 0;
  return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, cx, cy) : null };
}
ev('silence', SIL10[0], { d: SIL10[1] - SIL10[0] }); ON10.forEach(([i, x], k) => ev('glyphon', x, { k })); DIE10.forEach(([i, x], k) => ev('glyphdie', x, { k })); ev('redwisp', 92.6, { d: 4 }); ev('mosaic', MZ10[0]); ev('emberhum', 88.5, { d: 13 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = [];
  fb.clear(C.ink); fb.noClip();
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t); talk(t);
  const pickUI = r.ui === false ? null : (r.pick ? (x, y) => inUI(x, y) || r.pick(x, y) : (UI.length ? inUI : null));
  out.present(fb, r.lut || LUT.full, pickUI ? LUT.full : null, pickUI);
  if (r.post) out.post(r.post);
  out.show();
  outro.render(t);
}
for (const o of outro.events()) EV.push(o);
EV.sort((a, b) => a.t - b.t);
window.EV = EV;
window.SUBS = T_.cues.filter(c => c.display !== 'question').map(c => ({ t0: c.t0, t1: c.t1, text: c.text }));
window.MATCH = { ember: E1, disk: DC, glyph0: Wd.glyphPos(DC[0], DC[1], 0) };
let lastT = null;
window.TEXTS = t => { if (lastT !== t) render(t); return [...TX, ...outro.texts(t)]; };
window.render = render; window.DUR = T_.duration;
render(parseFloat(new URLSearchParams(location.search).get('t') ?? '0'));
window.READY = true;
