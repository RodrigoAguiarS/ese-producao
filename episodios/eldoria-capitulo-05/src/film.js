// film.js — direção do Capítulo 5: 11 cenas, câmera, interface (localização, leitura do astrolábio, grupo, mensagens, SEPARAÇÃO) e textos visíveis.
// As falas (narrador e personagens) vêm da timeline; a animação não depende do texto. Estrutura em espelho em torno da cena 6 (o Avesso).
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, RGB, PROTECT, ECLIPSE_STEPS, lutFrom, whiten, makeOut, mosaic, swirl, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { frame, dialog, message, slide, SKIN, cursor } from './serie/ui.js';
import { portrait, POSE, lerpPose, rasgado } from './serie/chars.js';
import { hero, heroFront, POSE2 } from './serie/grupo.js';
import { iros, irosFront, irosPortrait, EXPR3, POSE3, starGlow } from './serie/ceu.js';
import { thessa, thessaFront, thessaPortrait, POSE4, EXPR4, silverCurtain, vine, sapArrow, partyWin4, tiny4 } from './serie/muralha.js';
import { INV, FLIP, deadTree, avSky, glassFloor, reflectDraw, rasgadoRise, ripple, portal, inPortal, drawSplit, dome, silhouette, tinyFront, bootClose, readWin, sepWin } from './serie/avesso.js';
import * as Wd from './world.js';

const QS = new URLSearchParams(location.search), SB = QS.has('sb');   // ?sb=1: storyboard com a timeline provisória (antes das tomadas reais)
const T_ = await (await fetch(SB ? 'storyboard/timeline-provisoria.json' : 'timeline.json')).json();
const cfg = await (await fetch(SB ? 'storyboard/outro-provisorio.json' : 'outro.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c')), SRC = new FB(), ALT = new FB();
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => { const k = SC.findIndex(([a, b]) => t >= a && t < b); return k < 0 ? SC.length - 1 : k; };
const shakeAt = (t, hits, amp = 1) => { for (const h of hits) { const k = Math.floor((t - h) * 30); if (k >= 0 && k < 8) return Math.round([3, -3, 2, -2, 1, -1, 0, 0][k] * amp); } return 0; };
function shiftFB(dx, dy) { if (!dx && !dy) return; const s = fb.d.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const sx = clamp(x - dx, 0, W - 1), sy = clamp(y - dy, 0, H - 1); fb.d[y * W + x] = s[sy * W + sx]; } }
const tint = (q, rgb) => lutFrom(i => PROTECT.has(i) ? RGB[i] : RGB[i].map((v, k) => v + (rgb[k] - v) * q));
const NIGHT = [0, 1, 2, 3, 4].map(n => tint(n * .12, [10, 14, 44]));

// —— máscara de UI e textos visíveis (readcheck) ——
let UI = [], TX = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const inUI = (x, y) => { for (const r of UI) if (x >= r[0] && y >= r[1] && x < r[2] && y < r[3]) return true; return false; };
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 46) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }

// —— legendas = caixa de diálogo: narração sem retrato; personagens com retrato; Ignira com retrato de brasa (moldura dourada) ——
const BOX = { x: 8, w: 164, bottom: 236 };
const EXPR_OF = { nara1: { brow: .3, eye: .7, mouth: 'flat' }, thessa1: 'firme', iros1: EXPR3.agitado, iros2: EXPR3.agitado, nara2: EXPR3.ironico, kael1: 'decidido', thessa2: 'firme', iros3: 'preocupado',
  nara3: 'preocupado', thessa3: 'contida', thessa4: 'ordem', nara4: 'decidido', iros4: 'espanto', thessa5: 'ordem', kael2: 'decidido', iros5: EXPR3.agitado, iros6: 'preocupado' };
function igniraPortrait(f, x, y, t = 0) {
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) f.px(x + i, y + j, bayer(x + i, y + j) < j / 44 ? C.dnavy : C.night);
  f.rect(x + 14, y + 16, 4, 16, C.steel); f.rect(x + 15, y + 16, 2, 16, C.silver); f.rect(x + 4, y + 13, 24, 3, C.bronze); f.rect(x + 4, y + 13, 24, 1, C.mustard); f.rect(x + 13, y + 5, 6, 8, C.dbrown); f.rect(x + 14, y + 5, 2, 8, C.brown);
  const r = 3 + (step(t, 6) % 2); f.disc(x + 16, y + 14, r + 2, C.goldD); f.disc(x + 16, y + 14, r, C.gold); f.disc(x + 16, y + 14, r - 2, C.goldL); f.px(x + 16, y + 14, C.goldW);
}
function face(c) { const e = EXPR_OF[c.id] || 'neutro';
  if (c.speaker === 'ignira') return (f, x, y) => igniraPortrait(f, x, y, c.t0);
  if (c.speaker === 'thessa') return (f, x, y) => thessaPortrait(f, x, y, e, 32, { silhouette: c.offscreen });
  if (c.speaker === 'iros') return (f, x, y) => irosPortrait(f, x, y, e);
  return (f, x, y) => portrait(f, x, y, c.speaker, e); }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1); if (!c) return;
  const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 14, 40);
  if (c.speaker === 'narrador') { const lines = wrap(c.text, BOX.w - 14).length, h = lines * LINE + 11, y = BOX.bottom - h;
    dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps }); mark(BOX.x, y, BOX.w, h); return; }
  const y = BOX.bottom - 44; dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: c.text, t0: c.t0, cps, portrait: face(c), skin: c.speaker === 'thessa' ? SKIN.stone : c.speaker === 'ignira' ? SKIN.gold : SKIN.blue }); mark(BOX.x, y, BOX.w, 44);
}
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });

// —— utilidades de composição ——
const TM = new FB();   // sprite em escala (profundidade): desenha em TM com os pés em (40,100) e amostra por vizinho mais próximo
function scaled(draw, x, y, s, o = {}) { TM.d.fill(T); draw(TM, 40, 100);
  for (let Y = Math.floor(y - 100 * s); Y <= Math.ceil(y + 8 * s); Y++) for (let X = Math.floor(x - 40 * s); X <= Math.ceil(x + 40 * s); X++) { const sx = Math.round(40 + (X - x) / s), sy = Math.round(100 + (Y - y) / s); if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    const c = TM.d[sy * W + sx]; if (c === T) continue; if (o.clip && !o.clip(X, Y)) continue; fb.px(X, Y, o.inv && o.inv(X, Y) ? INV[c] : c); } }
const shadowG = (x, y, t, w = 7) => { for (let i = -w; i <= w; i++) for (let j = -1; j <= 1; j++) { const e = Math.abs(i) / w; if (e * e + j * j * .8 > 1) continue; if (e > .6 && hash(x + i, y + j, step(t, 10)) < .45) continue; fb.px(x + i, y + j, C.ink); } };   // sombra de borda instável
const goldCone = (x0, y0, x1, y1, w0, w1, k, t, inside) => { const n = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / n, uy = (y1 - y0) / n; const fr = step(t, 15);
  for (let Y = Math.min(y0, y1) - w1; Y <= Math.max(y0, y1) + w1; Y++) for (let X = Math.min(x0, x1) - w1; X <= Math.max(x0, x1) + w1; X++) { const dx = X - x0, dy = Y - y0, a = dx * ux + dy * uy, b = Math.abs(-dx * uy + dy * ux); if (a < 0 || a > n * k) continue; const w = lerp(w0, w1, a / n) / 2;
    if (b > w || (inside && !inside(X, Y))) continue; const q = 1 - a / n * .6, bd = 1 - b / w; if (bayer(X, Y) < q * (.3 + bd * .6)) fb.px(X, Y, bd > .6 ? C.goldL : mod(X + Y + fr, 3) ? C.gold : C.goldD); } };

// ========== CENA 1: as cicatrizes (0–10) — o mapa visto de cima; panorâmica para baixo ==========
const LEAD = [[0, 44], [1.0, 44], [2.8, 104], [4.2, 104], [5.6, 156], [6.9, 156], [8.4, 212], [10, 212]];
const leadY = t => { for (let i = 1; i < LEAD.length; i++) if (t < LEAD[i][0]) return lerp(LEAD[i - 1][1], LEAD[i][1], eio(lin(LEAD[i - 1][0], LEAD[i][0], t))); return LEAD[LEAD.length - 1][1]; };
const moving1 = t => { for (let i = 1; i < LEAD.length; i++) if (t < LEAD[i][0]) return LEAD[i][1] !== LEAD[i - 1][1]; return false; };
function s1(t) {
  const camY = Math.max(18, leadY(t) - 100); Wd.plainTop(fb, t, camY);
  const fr = step(t, 7), mv = moving1(t), LY = leadY(t);
  const party = [['iros', 106, -26, 0], ['kael', 90, -12, 1], ['nara', 124, -14, 2], ['thessa', 108, 0, 3]];
  const draws = party.map(([w, x, dy, i]) => ({ w, x, y: Math.round(LY + dy - camY), i })).sort((a, b) => a.y - b.y);
  for (const d of draws) { if (d.y < -4 || d.y > 196) continue; const kneel = d.w === 'nara' && t > 3.3 && t < 4.4, point = d.w === 'thessa' && t > 7.2 ? [.6, .8] : null;
    for (let i = -5; i <= 5; i++) fb.px(d.x + i, d.y + 1, bayer(d.x + i, d.y) < .5 ? C.umber : T);
    tinyFront(fb, d.x, d.y, d.w, mv ? fr + d.i : 0, { crouch: kneel, point }); }
  const wx = slide(t, 1.0, 4.5, -170, 10); if (wx !== null) { message(fb, wx, 46, 160, 'PLANÍCIE DE PEDRARRUBRA'); mark(wx, 46, 160, 17); if (wx === 10 && t < 4.5) say('local', 'PLANÍCIE DE PEDRARRUBRA', 10, 46, 160, 17); }
  return { lut: LUT.full };
}

// ========== CENA 2: a fenda incomum (10–20) — travelling lateral; título ==========
const TITLE2 = [14.0, 18.4];
const camX2 = t => lerp(60, 291, eio(lin(10.2, 17.6, t)));
function portalSrc(t, camX) { SRC.d.fill(T); SRC.setClip(60, 90, 124, 176); Wd.avView(SRC, t, camX * .4, { yH: 124, floor: 190, wall: true, wallX: 90, nearY: 188 }); SRC.noClip(); }
function party2(t, camX, mv) {
  const f = step(t, 8), xs = [['nara', 30], ['iros', 58], ['kael', 86], ['thessa', 116]];
  for (const [w, x] of xs) { const p = mv ? POSE.walk(f + x) : POSE.idle; for (let i = -7; i <= 7; i++) fb.px(x + i, Wd.GY + 1, C.umber);
    if (w === 'thessa') thessa(fb, x, Wd.GY, p, false, { shield: 'back', lance: 3.0, lanceHand: 1 }); else if (w === 'iros') iros(fb, x, Wd.GY, p, false, { t }); else hero(fb, x, Wd.GY, w, p, false, { bowOn: 1 }); }
}
function s2(t) {
  const camX = camX2(t), mv = t < 17.4, r = Wd.ruinLateral(fb, t, camX, 'E', { sky: 'poente', sunY: lerp(100, 120, lin(10, 20, t)), ph: t * .05, lit: 1 });
  portalSrc(t, camX); portal(fb, SRC, Math.round(r.fx), 100, 168, 11, 1, t, { prof: .42, glow: true });
  fb.glow(Math.round(r.fx), 164, 4, 30, LIGHT, null, .5);
  party2(t, camX, mv);
  const v = Math.min(lin(TITLE2[0], TITLE2[0] + .4, t), 1 - lin(TITLE2[1] - .4, TITLE2[1], t));
  if (v > 0) { const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
    ['O PRIMEIRO', 'PASSO NO', 'AVESSO'].forEach((s, i) => bigText(fb, s, Math.round(90 - measure(s)), 38 + i * 17, 2, rows, C.ink, vis));
    const c = 'CAPÍTULO 5', x = Math.round(90 - measure(c) / 2), y = 91; const tmp = new FB(180, 320); text(tmp, c, x, y, C.pale, null);
    for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(c) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
    if (v >= 1) { say('titulo', 'O PRIMEIRO PASSO NO AVESSO', 10, 38, 160, 50); say('capitulo', 'CAPÍTULO 5', 10, 88, 160, 14); } }
  return { lut: ECLIPSE_STEPS[Math.round(lin(10, 20, t) * 2)] };
}

// ========== CENA 3: duas camadas (20–29) — Iros lê a sobreposição; a mesma ruína, do lado de dentro ==========
const WIPE = [[22.4, 24.4], [26.2, 28.2]], READ3 = [20.5, 28.4];
function s3(t) {
  const camX = 291, wipe = t < WIPE[1][0] ? lerp(-12, 192, eio(lin(...WIPE[0], t))) : lerp(192, -12, eio(lin(...WIPE[1], t)));
  Wd.ruinLateral(fb, t, camX, 'E', { sky: 'poente', sunY: 118, ph: t * .05, lit: 1 });
  const fx = Wd.FENDA_X - camX; portalSrc(t, camX); portal(fb, SRC, fx, 100, 168, 11, 1, t, { prof: .42 });
  // a mesma ruína, nas cores do Avesso, à esquerda da linha de dither que varre (trêmula, a 10 fps)
  const E = fb.d.slice(); SRC.d.fill(T); Wd.ruinLateral(SRC, t, camX, 'A', {});
  const edge = 5, fr = step(t, 10);
  for (let y = 0; y < 320; y++) { const w = wipe + Math.round(Math.sin(y * .21 + fr * .8) * 2 + Math.sin(y * .07 + t) * 3);
    for (let x = 0; x < W; x++) { const d = w - x; if (d > edge || (d > 0 && bayer8(x, y) < lin(0, edge, d))) fb.d[y * W + x] = SRC.d[y * W + x]; else fb.d[y * W + x] = E[y * W + x]; }
    const xl = Math.round(w); if (xl >= 0 && xl < W) { fb.px(xl, y, y % 2 ? C.white : C.pale); } }
  const f = step(t, 8), px = [['nara', 14], ['iros', 40], ['kael', 64], ['thessa', 132]];
  for (const [w, x] of px) { for (let i = -7; i <= 7; i++) fb.px(x + i, Wd.GY + 1, C.umber);
    if (w === 'thessa') thessa(fb, x, Wd.GY, POSE.idle, true, { shield: 'back', lance: 3.0, lanceHand: 1 });
    else if (w === 'iros') iros(fb, x, Wd.GY, t < 23.5 ? POSE3.point : POSE.lookUp, false, { t });
    else if (w === 'kael') hero(fb, x, Wd.GY, w, t > 24.6 ? lerpPose(POSE.idle, POSE2.gripGlove, Math.sin(lin(24.6, 26.4, t) * Math.PI)) : POSE.idle, false, {});
    else hero(fb, x, Wd.GY, w, POSE.idle, false, { bowOn: 1 }); }
  const rw = slide(t, READ3[0], READ3[1], -112, 8); if (rw !== null) { readWin(fb, t, rw, 44, ss(21.2, 24.0, t) * 1.001 >= 1 ? 1 : ss(21.2, 24.0, t)); mark(rw, 44, 104, 74); if (rw === 8 && t < READ3[1]) say('leitura', 'LEITURA ELDORIA AVESSO COINCIDEM', 8, 44, 104, 74); }
  return { lut: ECLIPSE_STEPS[2 + (t > 24 ? 1 : 0)] };
}

// ========== CENA 4: a luz de Ignira (29–37) — de costas no limiar; o cone dourado entra ==========
const DRAW4 = 31.0, CONE4 = [31.6, 33.2];
function front4(t, push, mode = 'E') { const g = Wd.ruinFront(fb, t, push, mode, { sky: 'poente', lit: 1 }); return g; }
function s4(t) {
  const push = lin(29, 37, t) * .9, g = front4(t, push);
  SRC.d.fill(T); SRC.setClip(60, 50, 120, 125); Wd.avDepth(SRC, t); SRC.noClip();
  const cone = ss(...CONE4, t), geo = { cx: 90, y0: 60, y1: 116, hw: 12 };
  portal(fb, SRC, geo.cx, geo.y0, geo.y1, geo.hw, 1, t, { prof: .3, glow: true, dy: 0 });
  // luz de Ignira: o outro lado acende (vidro e céu sobem um degrau; ouro só no cone, que é a luz da Chama)
  if (cone > 0) for (let y = geo.y0; y <= geo.y1; y++) for (let x = geo.cx - geo.hw; x <= geo.cx + geo.hw; x++) if (inPortal(x, y, geo.cx, geo.y0, geo.y1, geo.hw, 1, .3) && bayer(x, y) < cone * .6 * (1 - Math.abs(x - geo.cx) / (geo.hw + 2) * .5)) { const c = fb.get(x, y); if (c !== T && !PROTECT.has(c)) fb.px(x, y, LIGHT[c]); }
  const kx = 86, ky = 164, raise = ss(DRAW4, DRAW4 + .7, t), arm = lerp(.15, 2.75, raise);
  const f = (who, x, y, o) => who === 'thessa' ? thessaFront(fb, x, y, 'back', { shield: 'back', lance: 3.0 }) : who === 'iros' ? irosFront(fb, x, y, 'back', { t }) : heroFront(fb, x, y, who, 'back', o || {});
  f('nara', 64, 174, { bowOn: 1 }); f('iros', 112, 176); f('thessa', 90, 184);
  const r = heroFront(fb, kx, ky - Math.round(push * 3), 'kael', 'back', { arms: [arm, .15], sheathed: raise < .5, t });
  if (raise > .05) { const [hx, hy] = r.hands[0], len = 15 * Math.min(1, raise * 1.4); for (let k = 0; k < len; k++) { fb.px(hx - Math.round(k * .12), hy - 2 - k, k > len - 3 ? C.goldW : k % 2 ? C.goldL : C.gold); fb.px(hx - Math.round(k * .12) + 1, hy - 2 - k, C.goldD); } fb.line(hx - 3, hy - 1, hx + 3, hy - 1, C.mustard); }
  if (cone > 0 && raise > .9) { const [hx, hy] = r.hands[0]; goldCone(hx - 2, hy - 17, geo.cx, 84, 6, 34, cone, t, null); fb.glow(hx - 2, hy - 16, 3, 18 * cone, LIGHT, null, 1); }
  return { lut: ECLIPSE_STEPS[2 + (t > 33 ? 1 : 0)] };
}

// ========== CENA 5: a travessia (37–45) — de costas, cada um entra na fresta (metade invertido); a paleta troca; o primeiro passo ==========
const CROSS = { kael: [39.0, 41.0], nara: [40.0, 41.8], iros: [40.7, 42.4], thessa: [41.4, 43.0] }, FLIP5 = [41.7, 42.1], MZ5 = [43.0, 43.5], BOOT5 = 44.0;
const START5 = { kael: [86, 164], nara: [64, 174], iros: [112, 176], thessa: [90, 184] };
function s5(t) {
  if (t >= 43.0 + .25) { // inserto: a bota de Kael no vidro (nativo do Avesso); mosaico de entrada
    const lift = t < BOOT5 ? lerp(22, 0, eo(lin(43.4, BOOT5, t))) : 0, q = lin(BOOT5, 45.0, t);
    avSky(fb, 0, 72, t, { yH: 72 }); glassFloor(fb, 72, 320, 0, t, { horizon: 72, span: 80, glow: 6 });
    bootClose(fb, 70, 130, t, lift, { q: t >= BOOT5 ? q : 0 });
    const mz = t < MZ5[1] ? Math.round((1 - lin(MZ5[0] + .25, MZ5[1], t)) * 12) : 0, sh = shakeAt(t, [BOOT5], .6); shiftFB(sh, 0);
    return { lut: LUT.full, post: mz > 1 ? u => mosaic(u, mz, 90, 130) : null, ui: false };
  }
  const push = .9, g = front4(t, push);
  const geo = { cx: 90, y0: 60, y1: 116, hw: 12 }, flipN = [0, 1, 2, 3, 4].filter(n => n > 0 && t >= FLIP5[0] + (FLIP5[1] - FLIP5[0]) * (n - 1) / 3).length;
  SRC.d.fill(T); SRC.setClip(60, 50, 120, 125); Wd.avDepth(SRC, t); SRC.noClip();
  const entering = Object.values(CROSS).some(([a, b]) => t > a + .2 && t < b), flare = Object.values(CROSS).some(([a, b]) => t > a + .45 && t < a + .75);
  portal(fb, SRC, geo.cx, geo.y0, geo.y1, geo.hw, 1, t, { prof: .3, glow: true, edge: flare ? [C.white, C.white] : undefined });
  const win = (x, y) => inPortal(x, y, geo.cx, geo.y0, geo.y1, geo.hw, 1, .3);
  for (const [w, [t0, t1]] of Object.entries(CROSS).sort((a, b) => a[1][0] - b[1][0])) {
    const p = lin(t0, t1, t), [sx, sy] = START5[w], walk = ss(0, .55, p), enter = ss(.5, 1, p);
    if (p >= 1) continue; const x = lerp(sx, geo.cx + (w === 'kael' ? 0 : (hash(w.length, 5) - .5) * 4), eio(walk)), yy = lerp(sy, 116, eo(walk)) - enter * 16, s = lerp(1, .42, walk) * lerp(1, .55, enter);
    const draw = (F, X, Y) => w === 'thessa' ? thessaFront(F, X, Y, 'back', { shield: 'back', lance: 3.0, arms: [.15 + Math.sin(t * 9) * .25, .15 - Math.sin(t * 9) * .25] }) : w === 'iros' ? irosFront(F, X, Y, 'back', { t, arms: [.15 + Math.sin(t * 9) * .25, .15 - Math.sin(t * 9) * .25] }) : heroFront(F, X, Y, w, 'back', { arms: w === 'kael' ? [2.75, .15] : [.15 + Math.sin(t * 9) * .25, .15 - Math.sin(t * 9) * .25], bowOn: w === 'nara' ? 1 : 0, sheathed: w !== 'kael', t });
    const inside = (X, Y) => Y < 117 && win(X, Y);
    scaled(draw, x, yy, s, { clip: (X, Y) => Y >= 117 || win(X, Y) || p < .5, inv: inside });
    if (w === 'kael') { /* Ignira dourada acompanha: o ouro é isento da inversão */ } }
  const sh = shakeAt(t, [39.0, 40.0, 40.7, 41.4], .5); shiftFB(sh, 0);
  const ps = t > FLIP5[0] ? FLIP[flipN] : ECLIPSE_STEPS[3];
  const mz2 = t > MZ5[0] ? 1 + Math.round(lin(MZ5[0], 43.25, t) * 11) : 0;
  return { lut: ps, hold: t > FLIP5[0], post: mz2 > 1 ? u => mosaic(u, mz2, 90, 90) : null };
}

// ========== CENA 6: o Avesso (45–55) — inclinação para cima ==========
const TILT6 = [46.0, 51.6], CAM6 = [598, 0];
function s6(t) {
  const camY = Math.round(lerp(CAM6[0], CAM6[1], eio(lin(...TILT6, t)))), hy = Wd.TALL.hero - camY;
  Wd.avTall(fb, t, camY);
  [['nara', 62], ['iros', 80], ['kael', 98], ['thessa', 116]].forEach(([w, x], i) => { if (hy < -40) return; const lag = t - .35;
    const dr = (F, X, Y, tt) => w === 'thessa' ? thessaFront(F, X, Y, 'back', { shield: 'back', lance: 3.0 }) : w === 'iros' ? irosFront(F, X, Y, 'back', { t: tt }) : heroFront(F, X, Y, w, 'back', { bowOn: w === 'nara' ? 1 : 0 });
    reflectDraw(fb, x, hy, (F, X, Y) => dr(F, X, Y, lag), { w: 60, h: 50, depth: 22, t: lag, str: .7 }); dr(fb, x, hy, t); shadowG(x, hy + 1, t, 6); });
  return { lut: LUT.full };
}

// ========== CENA 7: exploração (55–65) — rolagem lateral; reflexos que atrasam; a Muralha torcida; redemoinho ==========
const SW7 = [63.9, 65.0];
const camX7 = t => lerp(0, 170, eio(lin(55, 61.2, t))) + lin(61.2, 65, t) * 8;
function s7(t) {
  const camX = camX7(t), mv = t < 61.0; Wd.avView(fb, t, camX, { yH: 118, wall: true, wallX: 150 - Math.round(camX * .1) });
  const f = step(t, 8), xs = [['nara', 26], ['iros', 58], ['kael', 90], ['thessa', 122]];
  for (const [w, x] of xs) { const stopT = w === 'thessa' && t > 61.0, pose = mv && !stopT ? POSE.walk(f + x) : POSE.idle, lagT = t - .35, lf = step(lagT, 8), lx = x - (mv ? 5 : 0);
    const dr = (F, X, Y, ff, p) => w === 'thessa' ? thessa(F, X, Y, p, false, { shield: 'back', lance: 3.0, lanceHand: 1 }) : w === 'iros' ? iros(F, X, Y, p, false, { t }) : hero(F, X, Y, w, p, false, { bowOn: 1 });
    reflectDraw(fb, lx, 176, (F, X, Y) => dr(F, X, Y, lf, mv ? POSE.walk(lf + x) : POSE.idle), { w: 60, h: 50, depth: 22, t: lagT, str: .7 }); shadowG(x - 6, 177, t, 7); dr(fb, x, 176, f, pose); }
  return { lut: LUT.full, post: t > SW7[0] ? u => swirl(u, lin(...SW7, t)) : null };
}

// ========== CENA 8: os espectros (65–78) — batalha lateral; prata, seiva, estrelas que faltam, cúpula dourada ==========
const RISE8 = [[34, 14, 66.0, 5], [62, 40, 66.4, 6], [88, 24, 66.9, 7]], TH8 = [69.3, 70.3], NA8 = { aim: 71.0, loose: 71.35, grow: [71.5, 72.4] }, IR8 = 72.8, KA8 = { cur: 73.0, sel: 73.6, plant: 73.9, dome: [74.0, 75.7] }, DOM = { x: 142, y: 178, r: 52 };
function s8(t) {
  Wd.avView(fb, t, 40, { yH: 118, wall: false, nearY: 178 });
  const domeK = lin(...KA8.dome, t), R = DOM.r * eo(domeK);
  // Rasgados: se levantam do vidro, avançam; a parede de prata os empurra; o ouro os desfaz ao tocar a cúpula
  RISE8.forEach(([x0, s, t0, seed], i) => { const rise = lin(t0, t0 + .9, t), adv = Math.max(0, t - t0 - .9) * 4.5, knock = TH8[0] <= t && t < TH8[1] + 1 ? Math.min(14, (t - TH8[0]) * 30) * (1 - lin(TH8[1], TH8[1] + 1, t)) : 0;
    const x = Math.round(x0 + Math.min(adv, 34 + i * 6) - knock), dis = domeK > 0 && x + 4 > DOM.x - R ? clamp(lin(0, 1, (x + 4 - (DOM.x - R)) / 18), 0, 1) * lin(74.3, 75.8, t) + (t > 75.2 ? lin(75.2, 76.3, t) : 0) : 0;
    if (rise <= 0 || dis >= 1) return; rasgadoRise(fb, x, 178, t + i, rise, s, seed, { flip: true, dissolve: dis, lunge: Math.sin(t * 3 + i) * .3 }); });
  // Thessa: parede de prata
  const thx = 106, tk = lin(...TH8, t) * (1 - lin(TH8[1] + .6, TH8[1] + 1.4, t));
  thessa(fb, thx, 178, t >= 68.9 && t < 70.6 ? POSE4.raise : t >= 70.6 ? POSE4.brace : POSE.idle, true, { shield: 'hold', glow: ss(69.2, 69.6, t) * (1 - lin(71.2, 71.9, t)), t });
  silverCurtain(fb, thx - 10, 112, 66, 5, tk, t);
  // Nara: flecha de seiva; o cipó marca as placas firmes
  const np = t >= NA8.aim - .3 && t < NA8.loose ? POSE2.aim : t >= NA8.loose && t < NA8.loose + .4 ? POSE2.loose : POSE2.bowIdle;
  hero(fb, 122, 178, 'nara', np, true, { bowOn: 1 });
  if (t >= NA8.loose && t < NA8.grow[0]) { const q = lin(NA8.loose, NA8.grow[0], t), ax = lerp(116, 84, q), ay = lerp(150, 180, q) - Math.sin(q * Math.PI) * 14; sapArrow(fb, ax + 5, ay - 2, ax, ay); }
  const vk = eo(lin(...NA8.grow, t)) * (1 - lin(75.8, 76.6, t)); if (vk > 0) vine(fb, 84, 181, 118, 182, vk, t, { taut: false });
  // Iros: a runa não funciona sem estrelas (a luz azul falha e morre)
  const gl = t >= IR8 && t < IR8 + 1.5 ? (step(t, 14) % 3 ? .9 * (1 - lin(IR8 + .2, IR8 + 1.5, t)) : 0) : 0;
  iros(fb, 160, 178, t >= IR8 - .3 && t < IR8 + 1.6 ? POSE2.cast : POSE.idle, true, { t, glow: gl });
  // Kael: crava Ignira; a cúpula
  const kp = t < KA8.plant - .4 ? POSE2.guard : t < KA8.plant ? lerpPose(POSE2.guard, { lean: .5, crouch: 4, th: [1.0, .3], kn: [1.3, 1.0], sh: [1.6, .6], el: [.3, .3], item: { k: 'sword', a: .15 } }, lin(KA8.plant - .4, KA8.plant, t)) : { lean: .5, crouch: 4, th: [1.0, .3], kn: [1.3, 1.0], sh: [1.6, .6], el: [.3, .3], item: { k: 'sword', a: .15 } };
  hero(fb, 142, 178, 'kael', kp, true, { lit: t > KA8.plant ? 1 : 0 });
  if (domeK > 0) { dome(fb, DOM.x, DOM.y, DOM.r, domeK, t, { fade: 1 - lin(76.8, 77.8, t) }); fb.glow(DOM.x, 168, 4, 34 * eo(domeK), LIGHT, null, 1); }
  // interface
  const pw = slide(t, 65.4, undefined, -110, 2); if (pw !== null) { partyWin4(fb, t, pw, 88, [['KAEL', 40, 40, t < KA8.sel ? 20 : 12, 20], ['NARA', 32, 32, 16, 20], ['IROS', 28, 28, 24, 24], ['THESSA', 44, 44, t < 69 ? 18 : 12, 18]], { active: t >= KA8.cur && t < KA8.sel + .2 ? 0 : -1 }); mark(pw, 88, 104, 48); }
  const cmd = (items, t0, tSel) => { const x = slide(t, t0, tSel + .2, 190, 58); if (x === null) return; const h = 8 + items.length * 11; frame(fb, x, 100, 48, h); items.forEach((it, i) => text(fb, it, x + 14, 106 + i * 11, C.white, C.ink)); cursor(fb, x + 2 + (t < tSel ? step(t, 4) % 2 : 0), 106); mark(x, 100, 48, h); };
  cmd(['IGNIRA', 'DEFESA', 'ITEM'], KA8.cur, KA8.sel);
  msgWin(t, 'm1', 'RASGADOS SURGIRAM!', 65.9, 69.0); msgWin(t, 'm2', 'REPELIDOS!', 69.4, 72.1); msgWin(t, 'm3', 'CAMINHO SEGURO!', 71.6, 74.6, 66); msgWin(t, 'm4', 'SEM ESTRELAS!', 72.6, 75.4); msgWin(t, 'm5', 'DESFEITOS!', 75.3, 77.95);
  const sh = shakeAt(t, [TH8[0], KA8.plant, KA8.plant + .9], 1); shiftFB(sh, 0);
  let L = LUT.full; if (t < 65.35) L = whiten(L, 1 - lin(65, 65.35, t)); if (t > KA8.plant && t < KA8.plant + .08) L = whiten(L, .5);
  return { lut: L, ui: t < 65.35 ? false : undefined };
}

// ========== CENA 9: a fenda se fecha (78–86) — de costas, em profundidade; a cor da fresta anoitece ==========
const RUN9 = 83.3;
function s9(t) {
  Wd.avDepth(fb, t, {});
  const q = lin(78, 85.5, t), k = lerp(1, .22, eio(q)) * (step(t, 10) % 3 === 0 && q > .3 ? .78 : 1);
  Wd.eldoriaSlit(SRC, t, q); portal(fb, SRC, 90, 52, 108, 9, k, t, { prof: .3, glow: true, edge: q > .7 ? [C.pale, C.sky] : undefined });
  // as trincas correm até a fresta
  for (const [x0, y0] of [[6, 196], [172, 196], [90, 205]]) { const n = lin(79, 83.4, t); for (let s = 0; s < n; s += .01) { const X = Math.round(lerp(x0, 90, s) + Math.sin(s * 22 + x0) * 3), Y = Math.round(lerp(y0, 112, s)); if (bayer(X, Y) < .8) { fb.px(X, Y, C.steel); fb.px(X + 1, Y, C.slate); } } }
  const run = lin(RUN9, 86, t), runY = eio(run), sc = lerp(1, .5, runY), f = step(t, 10);
  const P = { iros: [90, 184], thessa: [62, 184], nara: [118, 184], kael: [90, 170] }, tgt = { iros: [92, 128], thessa: [86, 124], nara: [96, 126], kael: [90, 122] };
  const d = dome(fb, 90, 182, 50, 1, t, { fade: 1 - lin(78, 80.5, t) });
  for (const w of ['kael', 'thessa', 'nara', 'iros'].sort((a, b) => P[a][1] - P[b][1])) { const x = lerp(P[w][0], tgt[w][0], runY), y = lerp(P[w][1], tgt[w][1], runY); const dr = (F, X, Y) => w === 'thessa' ? thessaFront(F, X, Y, 'back', { shield: 'back', lance: 3.0, arms: run > 0 && run < 1 ? [.15 + Math.sin(t * 11) * .3, .15 - Math.sin(t * 11) * .3] : [.15, .15] }) : w === 'iros' ? irosFront(F, X, Y, 'back', { t, arms: t < 81 ? [.15, 1.9] : [.15, .15] }) : heroFront(F, X, Y, w, 'back', { bowOn: w === 'nara' ? 1 : 0, lit: w === 'kael' ? 1 : 0, arms: w === 'kael' && t < 79 ? [2.7, .15] : [.15, .15] });
    if (sc === 1) dr(fb, x, y); else scaled(dr, x, y, sc); }
  return { lut: LUT.full };
}

// ========== CENA 10: a fuga (86–97) — rolagem lateral para a esquerda, acelerando; mergulho; silêncio; a cor volta ==========
const DIVE = 90.8, SNAP = 92.0, FLOOD = [92.8, 94.2];
const camX10 = t => 260 - Math.pow(lin(86, 90.8, t), 1.35) * 230;
function s10(t) {
  if (t < DIVE) {
    const camX = camX10(t); Wd.avView(fb, t, camX, { yH: 118, wall: true, wallX: 150 - Math.round(camX * .1) });
    const sx = 70 - Math.round(camX); if (sx > -20 && sx < 220) { Wd.eldoriaSlit(SRC, t, 1); portal(fb, SRC, sx, 112, 174, 8, .9, t, { prof: .35, glow: true }); }
    const f = step(t, 14), xs = [['nara', 52], ['iros', 80], ['kael', 108], ['thessa', 140]];
    for (const [w, x] of xs) { const lagT = t - .3, dr = (F, X, Y, ff) => w === 'thessa' ? thessa(F, X, Y, POSE.run(ff), true, { shield: 'back', lance: 3.0, lanceHand: 1 }) : w === 'iros' ? iros(F, X, Y, POSE.run(ff), true, { t }) : hero(F, X, Y, w, POSE.run(ff), true, { bowOn: 1 });
      reflectDraw(fb, x + 6, 176, (F, X, Y) => dr(F, X, Y, step(lagT, 14) + x), { w: 60, h: 50, depth: 22, t: lagT, str: .7 }); shadowG(x + 6, 177, t, 7); dr(fb, x, 176, f + x); }
    // espectros: reflexos que se soltam do vidro atrás deles e esticam
    [[176, 24, 86.3, 3], [196, 40, 87.2, 4], [212, 24, 88.0, 5], [230, 24, 89.0, 6]].forEach(([x0, s, t0, seed], i) => { const rise = lin(t0, t0 + .5, t), x = Math.round(x0 - (t - t0) * 52 + (t - t0) * 0 - Math.max(0, camX10(t) - camX10(t0)) * 0), lunge = .6 + Math.sin(t * 8 + i) * .4;
      if (rise > 0 && x > -40 && x < 220) rasgadoRise(fb, 150 + Math.round((x0 - 176) * .5) + Math.round(Math.sin(t * 2 + i) * 3) + Math.round(lin(t0, 90.8, t) * -24), 178, t + i, rise, s, seed, { flip: true, lunge }); });
    if (t > 89.7) silverCurtain(fb, 124, 112, 66, 5, ss(89.7, 90.1, t) * (1 - lin(90.4, 90.8, t)), t);
    return { lut: LUT.full };
  }
  if (t < FLOOD[0]) {   // mergulho em profundidade e o estalo da fresta
    Wd.avDepth(fb, t, {}); const q = lin(DIVE, SNAP, t), kk = t < SNAP ? lerp(.7, .5, q) : 0, flash = t >= SNAP && t < SNAP + .12;
    if (kk > 0) { Wd.eldoriaSlit(SRC, t, 1); portal(fb, SRC, 90, 40, 112, 11, kk, t, { prof: .3, glow: true, edge: [C.pale, C.sky] }); }
    const order = [['nara', 0], ['iros', .22], ['kael', .44], ['thessa', .66]];
    for (const [w, off] of order) { const p = lin(DIVE + off - .1, DIVE + off + .6, t); if (p >= 1) continue; const x = lerp(90 + (w === 'thessa' ? -26 : w === 'nara' ? 28 : w === 'iros' ? -10 : 10), 90, eio(p)), y = lerp(176, 112, eio(p)), s = lerp(.9, .26, p);
      scaled((F, X, Y) => w === 'thessa' ? thessaFront(F, X, Y, 'back', { shield: 'back', lance: 3.0, arms: [.15 + Math.sin(t * 11) * .3, .15 - Math.sin(t * 11) * .3] }) : w === 'iros' ? irosFront(F, X, Y, 'back', { t, arms: [.4, .4] }) : heroFront(F, X, Y, w, 'back', { bowOn: w === 'nara' ? 1 : 0, lit: w === 'kael' ? 1 : 0 }), x, y, s, { inv: (X, Y) => p > .7 }); }
    const sh = shakeAt(t, [SNAP], 1); shiftFB(sh, 0);
    return { lut: flash ? whiten(LUT.full, .75) : LUT.full };
  }
  // o mesmo plano de Eldoria ao anoitecer, de frente; a cor volta como onda de dither da direita para a esquerda
  const fk = lin(...FLOOD, t); ALT.d.fill(T); Wd.avDepth(ALT, t, {});
  Wd.ruinFront(fb, t, .9, 'E', { sky: 'dusk', lit: 0 });
  const pos = [['nara', 52], ['iros', 78], ['kael', 104], ['thessa', 132]];
  pos.forEach(([w, x], i) => { const yy = 176 + (i % 2) * 4; if (w === 'thessa') thessaFront(fb, x, yy, 'front', { shield: 'back', lance: 3.0, crouch: 2, arms: [.5, .5] }); else if (w === 'iros') irosFront(fb, x, yy, 'front', { t, crouch: 2, arms: [.5, .5] }); else heroFront(fb, x, yy, w, 'front', { crouch: 2, bowOn: w === 'nara' ? 1 : 0, arms: [.55, .45] }); });
  for (let i = 0; i < 40; i++) { const ph = lin(FLOOD[0] + i * .02, FLOOD[1] + 2.5 + i * .02, t), X = Math.round(hash(i, 3) * W + Math.sin(ph * 6 + i) * 4), Y = Math.round(172 - ph * 28 * hash(i, 4) - hash(i, 5) * 8); if (ph > 0 && ph < 1 && bayer(X, Y) < 1 - ph) fb.px(X, Y, C.tan); }
  if (fk < 1) { const front = W + 14 - fk * (W + 28);
    for (let y = 0; y < 320; y++) for (let x = 0; x < W; x++) { const d = x - Math.round(front + Math.sin(y * .09 + t * 3) * 3); if (!(d >= 14 || (d >= 0 && bayer8(x, y) < d / 14))) fb.d[y * W + x] = ALT.d[y * W + x]; } }
  return { lut: NIGHT[1 + (fk >= 1 ? Math.round(lin(94.2, 97, t) * 2) : 0)] };
}

// ========== CENA 11: a parede fina (97–110) — Iros lê; o ar ondula; corte para o geral noturno com a silhueta imóvel ==========
const CUT11 = 102.0;
function nightWide(t) {
  fb.gradV(0, 0, W, 190, [C.ink, C.night, C.night, C.dnavy, C.navy]); Wd.stars(fb, 0, 176, 60, 7, t);
  for (let x = 0; x < W; x++) { const top = 180 + Math.round(vnoise(x * .04, 8) * 3 + Math.sin(x * .3) * .6); for (let y = top; y < 188; y++) fb.px(x, y, y === top ? C.night : C.ink); }   // a faixa escura do sul (Cap. 4) apaga as estrelas
  for (let x = 0; x < W; x++) { const top = 188 + Math.sin(x * .05 + 1) * 4 + vnoise(x * .03, 4) * 5; for (let y = Math.round(top); y < 320; y++) fb.px(x, y, y - top < 2 ? C.dnavy : bayer(x, y) < .25 + (y - top) / 90 ? C.night : C.ink); }
  const cx = 160, top = Math.round(188 + Math.sin(cx * .05 + 1) * 4 + vnoise(cx * .03, 4) * 5); for (let k = -7; k <= 7; k++) for (let y = Math.round(top - 2 + Math.abs(k) * .3); y < top + 3; y++) fb.px(cx + k, y, C.night);
  const v = lin(102.4, 103.8, t); if (v > 0) { for (let j = 0; j < 14; j++) for (let i = -4; i <= 4; i++) { } silhouette(fb, cx, top, 25, t); if (v < 1) for (let j = 0; j < 25; j++) for (let i = -5; i <= 5; i++) if (bayer8(cx + i, top - j) > v) { const c = fb.get(cx + i, top - j); if (c === C.ink) fb.px(cx + i, top - j, C.night); } }
  for (const [rx, h] of [[24, 24], [44, 32], [64, 20], [78, 28]]) { fb.rect(rx, 218 - h, 6, h, C.ink); fb.rect(rx, 218 - h, 2, h, C.dnavy); }   // ruínas pequenas, ao longe
  const f = step(t, 8); [['kael', 44], ['nara', 56], ['iros', 68], ['thessa', 80]].forEach(([w, x], i) => { const r = tinyFront(fb, x, 224 + (i % 2), w, 0, { back: true }); if (r.ember) { fb.px(r.ember[0], r.ember[1], C.goldL); window.EMBER = r.ember; } });
}
function s11(t) {
  if (t >= CUT11 + .35) { nightWide(t); return { lut: LUT.full }; }
  const camX = 270, ghost = ss(99.4, 100.2, t) * (1 - ss(101.4, CUT11, t)) * 1.8;
  Wd.ruinLateral(fb, t, camX, 'E', { sky: 'noite', lit: 0, darkband: true });
  if (ghost > 0) for (let i = 0; i < 6; i++) { const x = 20 + i * 32 + Math.round(Math.sin(t * 2 + i) * 2), yb = 134 + (i % 2) * 6; const tmp = new FB(); deadTree(tmp, x, yb, 38 + (i % 3) * 8, i + 3, t); for (let k = 0; k < tmp.d.length; k++) if (tmp.d[k] !== T && bayer(k % W, (k / W) | 0) < ghost * .3) fb.d[k] = C.plum; }
  const fx = Wd.FENDA_X - camX, hand = ss(99.3, 99.9, t) * (1 - ss(101.4, 101.9, t));
  if (hand > 0) { ripple(fb, fx, 138, lin(99.5, 101.9, t), 40, .8); ripple(fb, fx, 148, lin(99.7, 101.9, t), 30, .8); }
  const pose = t < 98.4 ? POSE.kneel : POSE3.point;
  [['nara', 24], ['kael', 52]].forEach(([w, x]) => { for (let i = -7; i <= 7; i++) fb.px(x + i, Wd.GY + 1, C.ink); hero(fb, x, Wd.GY, w, POSE.idle, false, { bowOn: 1 }); });
  for (let i = -7; i <= 7; i++) fb.px(fx - 22 + i, Wd.GY + 1, C.ink); iros(fb, fx - 22, Wd.GY, t < 99.3 ? POSE.kneel : lerpPose(POSE.kneel, POSE3.point, ss(99.3, 99.8, t)), false, { t });
  thessa(fb, 134, Wd.GY, POSE.idle, true, { shield: 'back', lance: 3.0, lanceHand: 1 });
  const sw = slide(t, 99.6, 104.6, -112, 8); if (sw !== null) { sepWin(fb, t, sw, 44, 1); mark(sw, 44, 104, 34); if (sw === 8 && t < 104.6) say('separacao', 'SEPARAÇÃO', 8, 44, 104, 34); }
  return { lut: NIGHT[3] };
}


// ========== eventos de som (consumidos por tools/make_audio.py) ==========
for (const c of T_.cues) if (c.speaker !== 'narrador') { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 14, 40); for (let i = 0; i < c.text.length; i += 2) if (c.text[i] !== ' ') ev('textblip', c.t0 + i / cps, { who: c.speaker }); }
const steps = (a, b, every, surf, v) => { for (let x = a; x < b; x += every) ev('step', x, { surf, v }); };
// 1: as cicatrizes
ev('lowwind', 0, { d: 10 }); ev('crackle', 0, { d: 10, v: 1 }); steps(1.2, 2.8, .22, 'gravel', .3); steps(4.2, 5.6, .22, 'gravel', .3); steps(6.9, 8.4, .22, 'gravel', .3); ev('window', 1.0); ev('kneel', 3.3); ev('ember', 0.4); ev('ember', 1.7); ev('ember', 3.1);
// 2: a fenda incomum
ev('highwind', 10, { d: 10 }); steps(10.3, 17.3, .3, 'sand', .4); ev('shimmer', TITLE2[0]); ev('portalhum', 15.0, { d: 22 });
// 3: duas camadas
ev('window', READ3[0]); ev('astrolabe', 21.0); ev('whoosh', WIPE[0][0]); ev('lock', 24.0); ev('whoosh', WIPE[1][0]); ev('glove', 24.8); ev('lowwind', 20, { d: 9 });
// 4: a luz de Ignira
ev('charge', DRAW4); ev('shimmer', CONE4[0]); ev('domehum', 0, { d: 0 }); EV.pop(); ev('avdrone', 35.5, { d: 10.5 });
// 5: a travessia
steps(37.4, 41.2, .3, 'stone', .35); for (const [a] of Object.values(CROSS)) ev('flare', a + .45); [0, 1, 2, 3].forEach(i => ev('bitdrop', FLIP5[0] + i * (FLIP5[1] - FLIP5[0]) / 3, { n: i + 1 }));
ev('silence', 42.2, { d: .7 }); ev('mosaic', 43.0); ev('glassstep', BOOT5); ev('ripple', BOOT5 + .05);
// 6–7: o Avesso e a exploração
ev('avdrone', 45.6, { d: 46.3 }); ev('drone', 46, { d: 9 }); steps(55.2, 61.0, .32, 'glass', .35); ev('astrolabe', 56.2); ev('crack', 60.0); ev('swirl', SW7[0]);
// 8: os espectros
ev('battle', 65, { d: 13 }); ev('appear', 65.4); RISE8.forEach(([x, s_, t0]) => { ev('rise', t0); ev('growl', t0 + .3, { d: 1.6, v: .8, f: s_ > 30 ? 40 : 60 }); }); for (let x = 67.2; x < 69.2; x += .45) ev('claw', x, { v: .5 });
ev('shieldup', 69.2); ev('silverwall', TH8[0], { d: TH8[1] - TH8[0] }); ev('knock', 69.9); ev('thud', 70.4); ev('cursor', KA8.cur); ev('select', KA8.sel);
ev('bowdraw', NA8.aim - .3); ev('sapshot', NA8.loose); ev('vine', NA8.grow[0], { d: NA8.grow[1] - NA8.grow[0] }); ev('fizz', IR8); ev('charge', KA8.plant - .5);
ev('domehum', KA8.dome[0], { d: 3.0 }); ev('goldburst', KA8.dome[0]); ev('dissolve', 74.5, { d: .6 }); ev('dissolve', 75.3, { d: .9 }); ev('domecut', 77.0);
// 9: a fenda se fecha
ev('portalhum', 78, { d: 8, thin: true }); for (const x of [80.4, 81.6, 82.8]) ev('crack', x); steps(83.3, 85.9, .2, 'glass', .55);
// 10: a fuga
steps(86.0, 90.8, .17, 'glass', .6); [86.4, 87.3, 88.2, 89.1, 90.0].forEach((x, i) => ev('growl', x, { d: 1.2, v: .9, f: i % 2 ? 40 : 55 })); for (let x = 86.8; x < 90.6; x += .5) ev('claw', x, { v: .5 });
ev('silverwall', 89.7, { d: .7 }); [0, .22, .44, .66].forEach(o => ev('flare', 90.9 + o)); ev('snap', 92.0); ev('silence', 92.0, { d: .8 }); ev('crickets', 92.8, { d: 17, v: .5 }); ev('nightwind', 92.8, { d: 17 }); ev('motes', 93.1, { d: 3 });
// 11: a parede fina
ev('window', 99.6); ev('astrolabe', 98.5); ev('ripple', 99.6); ev('darkpulse', 101.4, { d: 5.6, every: 1.0 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11];
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = []; window.EMBER = null;
  fb.clear(C.ink); fb.noClip();
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t);
  const pickUI = r.ui === false ? null : (UI.length ? inUI : null);
  out.present(fb, r.lut || LUT.full, pickUI ? LUT.full : null, pickUI);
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
