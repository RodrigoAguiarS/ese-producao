// film.js — direção do Capítulo 10: 12 cenas, câmera, interface (título, menu recusado, ITENS, janela de inimigo, mensagens) e textos visíveis.
// As falas vêm da timeline (voz) e de falas-texto.json (Aurin, só texto); a animação não depende do texto. Estrutura: o círculo.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, W, H, C, T, LUT, PROTECT, ECLIPSE_STEPS, makeOut, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, eio, mod, step, LIGHT, DARK } from './serie/px.js';
import { text, measure, bigText, wrap, LINE } from './serie/font.js';
import { dialog, message, slide, SKIN, frame } from './serie/ui.js';
import { portrait, POSE, lerpPose, rasgado, igniraBig, swordSmall } from './serie/chars.js';
import { hero, heroFront, POSE2, runeCircle } from './serie/grupo.js';
import { iros, irosFront, irosPortrait, EXPR3, POSE3, fenda } from './serie/ceu.js';
import { thessa, thessaFront, thessaPortrait, POSE4, EXPR4, silverCurtain, vine, sapArrow, sunRing, shieldSprite } from './serie/muralha.js';
import { tinyFront, rasgadoRise } from './serie/avesso.js';
import { emberPortrait, arauto, applyReveal, bossWin, goldColumn } from './serie/coroa.js';
import { aurinFront, aurinSide, aurinPortrait, oldSword } from './serie/aurin.js';
import { sunInk, parchment, tornRect, tornFringe, EXPR8 } from './serie/registros.js';
import { duskSky, bloodSky, roundWindow, choiceMenu, goldSparks, EXPR9 } from './serie/santuario.js';
import { clearEmber, kaelHold, bladeBig, goldRing, goldTrickle, goldFlood, materialize, risingSparks, arautoHand, arautoCrack, itemWin, thumbWin, bigPortraitWin, EXPR10 } from './serie/desfecho.js';
import * as Wd from './world.js';

const QS = new URLSearchParams(location.search), SB = QS.has('sb');   // ?sb=1: storyboard com a timeline provisória (antes das tomadas reais)
const T_ = await (await fetch(SB ? 'storyboard/timeline-provisoria.json' : 'timeline.json')).json();
const cfg = await (await fetch(SB ? 'storyboard/outro-provisorio.json' : 'outro.json')).json();
const FALAS = await (await fetch('falas-texto.json')).json();
const outro = await EseOutro.mount({ total: T_.duration, config: cfg, voiceEnd: Math.max(...T_.cues.map(c => c.speech_end)) });
window.OUTRO_LAYOUT = outro.layout();
const fb = new FB(), out = makeOut(document.getElementById('c'));
const SC = T_.scenes.map(s => [s.t0, s.t1]);
const sceneAt = t => { const k = SC.findIndex(([a, b]) => t >= a && t < b); return k < 0 ? SC.length - 1 : k; };
const cue = id => T_.cues.find(c => c.id === id);
const at = (id, d = 0) => (cue(id)?.t0 ?? 0) + d;

// —— máscara de UI e textos visíveis (readcheck) ——
let UI = [], TX = [];
const mark = (x, y, w, h) => UI.push([x, y, x + w, y + h]);
const say = (id, txt, x, y, w, h) => TX.push({ id, text: txt, x0: x * 6, y0: y * 6, x1: (x + w) * 6, y1: (y + h) * 6 });
function msgWin(t, id, txt, t0, t1, y = 84) { if (t < t0 || t >= t1 + .2) return; const x = slide(t, t0, t1, -170, 10); if (x === null) return; message(fb, x, y, 160, txt); mark(x, y, 160, 17); if (x === 10 && t < t1) say(id, txt, 10, y, 160, 17); }
const MASK = new Uint8Array(W * H);
const darkAll = (n = 1) => { for (let i = 0; i < fb.d.length; i++) { let c = fb.d[i]; if (c === T || PROTECT.has(c)) continue; for (let k = 0; k < n; k++) c = DARK[c]; fb.d[i] = c; } };
const shiftX = dx => { if (!dx) return; const s = fb.d.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fb.d[y * W + x] = s[y * W + clamp(x - dx, 0, W - 1)]; };
const keys = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lerp(K[i - 1][1], K[i][1], eio((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };

// —— legendas = caixa de diálogo: narração sem retrato; personagens com retrato (Thessa e Aurin em pedra; Ignira, a brasa, em ouro) ——
const BOX = { x: 8, w: 164, bottom: 236 };
const EXPR_OF = { kael1: EXPR10.recusa, kael2: EXPR9.duvida, kael3: EXPR10.recusa, iros1: 'preocupado', thessa1: 'decidida', nara1: 'decidido', kael4: EXPR9.duvida,
  iros2: EXPR3.agitado, thessa2: 'contida', iros3: EXPR3.agitado, kael5: 'decidido', thessa3: 'alerta', nara2: 'espanto', thessa4: 'ordem', nara3: 'decidido',
  iros4: EXPR3.agitado, kael6: 'decidido', kael7: EXPR10.culpa, kael8: EXPR10.alivio, iros5: 'espanto' };
const NOPORT = new Set(['kael2', 'kael3']);   // cena 2: o retrato grande já está na tela
function face(c) { const e = EXPR_OF[c.id] || 'neutro';
  if (c.speaker === 'ignira') return (f, x, y) => emberPortrait(f, x, y, lastT || 0);
  if (c.speaker === 'thessa') return (f, x, y) => thessaPortrait(f, x, y, typeof e === 'string' ? (EXPR4[e] ? e : 'firme') : e, 32);
  if (c.speaker === 'iros') return (f, x, y) => irosPortrait(f, x, y, e);
  return (f, x, y) => portrait(f, x, y, c.speaker, e); }
function subtitle(t) {
  const c = T_.cues.find(c => c.display !== 'question' && t >= c.t0 && t < c.t1);
  if (c) { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 12, 40);
    if (c.speaker === 'narrador' || NOPORT.has(c.id)) { const lines = wrap(c.text, BOX.w - 14).length, h = lines * LINE + 11, y = BOX.bottom - h;
      dialog(fb, t, { x: BOX.x, y, w: BOX.w, h, msg: c.text, t0: c.t0, cps }); mark(BOX.x, y, BOX.w, h); return; }
    const y = BOX.bottom - 44, skin = c.speaker === 'thessa' ? SKIN.stone : c.speaker === 'ignira' ? SKIN.gold : SKIN.blue;
    dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: c.text, t0: c.t0, cps, portrait: face(c), skin }); mark(BOX.x, y, BOX.w, 44); return; }
  // falas só de texto (Aurin): retrato na paleta cheia (agora ela está presente), moldura de pedra, digitação com blips
  const f = FALAS.find(f => t >= f.t0 && t < f.t1); if (!f) return;
  const y = BOX.bottom - 44, r = dialog(fb, t, { x: BOX.x, y, w: BOX.w, h: 44, msg: f.text, t0: f.t0, cps: f.cps, portrait: (g, x, yy) => aurinPortrait(g, x, yy, f.id === 'aurin2' ? EXPR10.paz : 'triste', 32), skin: SKIN.stone });
  mark(BOX.x, y, BOX.w, 44); if (r.done) say(f.id, f.text, BOX.x + 45, y, BOX.w - 45, 44);
}
const EV = []; const ev = (type, t, o = {}) => EV.push({ type, t: +t.toFixed(3), ...o });
function title(t, a, b, l1, l2, cap, y0 = 50) {
  const v = Math.min(lin(a, a + .4, t), 1 - lin(b - .4, b, t)); if (v <= 0) return;
  const vis = (x, y) => bayer8(x, y) < v, rows = [C.white, C.white, C.pale, C.silver, C.silver, C.steel];
  [l1, l2].forEach((s, i) => bigText(fb, s, Math.round(90 - measure(s)), y0 + i * 17, 2, rows, C.ink, vis));
  const x = Math.round(90 - measure(cap) / 2), y = y0 + 38; const tmp = new FB(180, 320); text(tmp, cap, x, y, C.pale, null);
  for (let yy = y - 4; yy < y + 9; yy++) for (let xx = x - 2; xx < x + measure(cap) + 2; xx++) if (vis(xx, yy)) { const k = tmp.get(xx, yy); fb.px(xx, yy, k !== T ? k : C.ink); }
  mark(10, y0 - 2, 160, 52);
  if (v >= 1) { say('titulo', `${l1} ${l2}`, 10, y0, 160, 34); say('capitulo', cap, 10, y0 + 34, 160, 14); }
}
// Ignira de pé (vista de frente), ponta para cima entre as mãos; ember = a brasa ainda está nela
function frontSword(hands, ember = true, up = 0) {
  const hx = Math.round((hands[0][0] + hands[1][0]) / 2), hy = Math.round((hands[0][1] + hands[1][1]) / 2) - 1 - up;
  if (ember) swordSmall(fb, hx, hy, Math.PI, 1); else oldSword(fb, hx, hy, Math.PI, { len: 13, ember: 0 });
  return [hx, hy];
}
// o Arauto dentro da janela redonda: recortado no círculo (e na metade do Avesso, se half), os raios e o aro de pedra na frente
function arautoInWindow(t, win, A, o = {}) {
  const [wx, wy, wr] = win; if (A.n <= 0 && !(A.fade > 0)) return 0;
  MASK.fill(0); const x0 = o.half ? wx + 1 : wx - wr; fb.setClip(x0, Math.max(0, wy - wr), wx + wr, Math.min(H, wy + wr));
  const res = arauto(fb, A.cx, A.cy, A.s, t, { n: A.n, mask: MASK, bottom: wy + wr, fade: A.s * .6, crownOnly: A.n === 0 ? A.fade : 0 });
  if (A.hand !== undefined && A.n > 0) arautoHand(fb, MASK, A.cx, A.cy, A.s, A.side ?? -1, A.hand, t);
  if (A.crack > 0) arautoCrack(fb, A.cx, A.cy, A.s, A.crack, t, { bottom: wy + wr });
  fb.noClip();
  for (let i = 0; i < MASK.length; i++) if (MASK[i]) { const x = i % W, y = (i / W) | 0; if (x < x0 || Math.hypot(x - wx, y - wy) > wr - 3) MASK[i] = 0; }
  const before = fb.d.slice(); roundWindow(fb, wx, wy, wr, t, () => T, { frost: o.frost ?? false, skyB: o.half ? () => T : undefined, split: o.half ? .5 : 2 });
  for (let i = 0; i < MASK.length; i++) if (fb.d[i] !== before[i]) MASK[i] = 0;
  return A.n;
}

// ========== CENA 1: a escolha suspensa (0–8) — de frente; Kael dividido pelas duas luzes; o menu volta e Kael cancela ==========
const TITLE1 = [0.4, 4.5], MENU1 = [4.5, 7.6], CUR1 = [[4.9, 0], [5.5, 1], [6.05, .5]], CANCEL1 = 7.0, LIFT1 = [6.4, 6.9];
const curAt = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) { const [a, pa] = K[i - 1], [b, pb] = K[i]; if (t < b) return lerp(pa, pb, eio((t - a) / (b - a))); } return K[K.length - 1][1]; };
function kaelFront(t, ember = true) {
  const q = eo(lin(...LIFT1, t)), r = heroFront(fb, Wd.FRONT.kael, Wd.FRONT.floor, 'kael', 'front', { arms: [lerp(.7, 1.05, q), lerp(.7, 1.05, q)], el: [1.35, 1.35], inward: true, sheathed: false });
  return frontSword(r.hands, ember, Math.round(q * 3));
}
function s1(t) {
  Wd.hallFront(fb, t); const e = kaelFront(t); Wd.frontBrazier(fb, t);
  fb.glow(e[0], e[1] - 6, 2, 12, LIGHT); window.EMBER = e;
  title(t, ...TITLE1, 'A ÚLTIMA', 'CHAMA', 'CAPÍTULO 10');
  if (t > MENU1[0] - .1 && t < MENU1[1] + .25) { const y = slide(t, MENU1[0], MENU1[1], -30, 58); if (y !== null) {
    const err = t > CANCEL1 && t < CANCEL1 + .3 ? (step(t, 20) % 2 ? 2 : -2) : 0, p = curAt(t, CUR1);
    const h = choiceMenu(fb, t, 20 + err, y, 140, ['REACENDER', 'LIBERTAR'], t > CANCEL1 ? null : p, { bob: false, dim: t > CANCEL1 ? -1 : undefined }); mark(18, y, 144, h);
    if (y === 58 && t < MENU1[1]) say('menu', 'REACENDER LIBERTAR', 20, y, 140, h); } }
  return { split: Wd.FRONT.split };
}

// ========== CENA 2: o dilema (8–17) — retrato grande de Kael numa janela; o fundo desliza; dúvida → recusa ==========
function s2(t) {
  Wd.hallFront(fb, t); kaelFront(17); Wd.frontBrazier(fb, t); shiftX(Math.round((t - 8) * 2.2) - 10); darkAll(2);
  const k3 = at('kael3', -.2), e = t < k3 ? EXPR9.duvida : EXPR10.recusa;
  bigPortraitWin(fb, 53, 70, 'kael', t > at('kael2', 1.6) && t < at('kael2', 1.8) ? { ...EXPR9.duvida, eye: .1 } : e);
  return { split: 90 };
}

// ========== CENA 3: as consequências (17–29) — de lado, ao pé dos degraus; pan → de quem fala até Kael ==========
const CAM3 = () => [[17.0, 0], [at('iros1', 3.2), 0], [at('thessa1', .2), 46], [at('nara1', -.6), 46], [at('nara1', .4), 92], [28.0, 92], [28.9, 140]];
function s3(t) {
  const camX = Math.round(keys(t, CAM3())), F = Wd.SIDE.floor;
  Wd.hallSide(fb, t, camX); const X = wx => wx - camX, f = step(t, 8);
  const ip = t > at('iros1', .2) && t < at('iros1', 2.8) ? { ...POSE.reach, sh: [1.6, 1.3] } : POSE.idle;
  iros(fb, X(64), F, ip, false, { t });
  const tlook = t > at('thessa1', 1.6);
  thessa(fb, X(112), F, t > at('thessa1', -.2) && !tlook ? { ...POSE4.turn, lean: .12 } : tlook ? POSE.lookUp : POSE.idle, false, { shield: 'back' });
  const nq = eo(lin(at('nara1', .1), at('nara1', .7), t)), nwalk = nq > 0 && nq < 1;
  hero(fb, X(160 + Math.round(nq * 10)), F, 'nara', nwalk ? POSE.walk(f) : POSE.idle, false, { bowOn: 1 });
  const kp = { ...POSE.idle, sh: [.7, -.1], el: [.6, .2], item: { k: 'sword', a: .35 } };
  const k = kaelHold(fb, X(282), F - 18, kp, true, { lit: 1 }); window.EMBER = k.front;
  return { split: Wd.SIDE.split - camX };
}

// ========== CENA 4: a pergunta a Ignira (29–35) — close: Ignira erguida diante da janela dividida; silêncio; a brasa responde ==========
const TILT4 = [29.1, 31.0];
function s4(t) {
  const camY = Math.round(lerp(120, 40, eio(lin(...TILT4, t)))); Wd.closeWindow(fb, t, camY);
  const gy = Wd.CLOSE.guard - camY, c = cue('ignira1'); let p = 0;
  if (c && t > c.t0 - .1 && t < c.speech_end + .5) p = .5 + .5 * Math.sin((t - c.t0) * 7);
  igniraBig(fb, 90, gy, t, { len: 118, lit: 1, up: true, ember: .7 + p * .3 });
  // as mãos de Kael no cabo: a luva grande de couro (esquerda, em cima) e a mão direita
  for (let j = 3; j <= 15; j++) for (let i = -6; i <= 6; i++) { const top = j < 9, edge = Math.abs(i) === 6 || j === 3 || j === 15 || j === 9;
    fb.px(90 + i, gy + j, edge ? C.ink : top ? (i < -2 ? C.sand : i < 3 ? C.tan : C.brown) : (i < -2 ? C.skinL : i < 3 ? C.skin : C.skinS)); }
  fb.glow(90, gy, 3 + p * 3, 12 + p * 20, LIGHT, p > .6 ? LIGHT : null); window.EMBER = [90, gy];
  return { split: 90 };
}

// ========== CENA 5: o que a jornada ensinou (35–46) — janela de ITENS; cada item abre a miniatura por mosaico ==========
const ITEMS5 = () => [[at('iros2', -.5), 0], [at('thessa2', -.35), 1], [45.15, 2]];
const ICON = {
  scroll: (f, x, y) => { f.rect(x - 4, y - 2, 8, 5, C.sand); f.hline(x - 4, x + 3, y - 2, C.tan); f.vline(x - 5, y - 3, y + 3, C.dbrown); f.vline(x + 4, y - 3, y + 3, C.dbrown); f.px(x, y, C.dbrown); },
  shield: (f, x, y) => { f.rect(x - 3, y - 4, 7, 9, C.steel); f.rect(x - 2, y - 3, 2, 7, C.silver); f.px(x, y - 1, C.mustard); f.px(x - 1, y, C.mustard); f.px(x + 1, y, C.mustard); f.px(x, y + 1, C.mustard); },
  ember: (f, x, y) => { f.hline(x - 4, x + 4, y, C.bronze); f.disc(x, y, 1.6, C.gold); f.px(x, y, C.goldW); },
};
function thumbDraw(k) {
  if (k === 0) return (S, w, h) => {   // o pedaço do registro: mãos em círculo sobre o sinal dos guardiões, em tinta, borda rasgada
    const inside = tornRect(6, 4, w - 12, h - 8, 31, 4); parchment(S, 6, 4, w - 12, h - 8, 31);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!inside(x, y)) S.d[y * w + x] = C.night;
    tornFringe(S, inside, 6, 4, w - 12, h - 8);
    const cx = w / 2, cy = h / 2 + 2; sunInk(S, Math.round(cx), Math.round(cy), 9, { flame: true });
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, X = cx + Math.cos(a) * 25, Y = cy + Math.sin(a) * 19, ux = -Math.cos(a), uy = -Math.sin(a);
      for (let s = 0; s < 6; s++) S.px(X + ux * s, Y + uy * s, C.dbrown); S.disc(X + ux * 7, Y + uy * 7, 1.4, C.umber); }
  };
  if (k === 1) return (S, w, h) => {   // o escudo de Thessa: o sol com o centro vazio
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = (w - x) / w * .55 + (h - y) / h * .45; S.px(x, y, v > .66 ? C.silver : v > .42 ? C.steel : C.slate); }
    for (let x = 0; x < w; x++) { S.px(x, 0, C.white); S.px(x, h - 1, C.ink); }
    sunRing(S, Math.round(w / 2), Math.round(h / 2), 14, { kind: 'shield' });
  };
  return (S, w, h) => {   // a última brasa: a guarda de Ignira
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) S.px(x, y, bayer(x, y) < y / h * .6 ? C.dnavy : C.night);
    igniraBig(S, Math.round(w / 2), Math.round(h / 2) - 6, lastT || 0, { len: 40, lit: 0, ember: 1 }); S.glow(Math.round(w / 2), Math.round(h / 2) - 6, 3, 14, LIGHT);
  };
}
function s5(t) {
  Wd.hallSide(fb, t, 70); const F = Wd.SIDE.floor, X = x => x - 70;
  iros(fb, X(130), F, POSE.kneel, false, { t }); thessa(fb, X(156), F, POSE.idle, false, { shield: 'back' }); hero(fb, X(182), F, 'nara', POSE.idle, false, { bowOn: 1 });
  const k = kaelHold(fb, X(214), F, { ...POSE.idle, sh: [.7, -.1], el: [.6, .2], item: { k: 'sword', a: .35 } }, true, { lit: 1 }); window.EMBER = k.front;
  darkAll(2);
  const sl = ITEMS5().filter(([a]) => t >= a).pop(), sel = sl ? sl[1] : null;
  const y = slide(t, 35.6, 45.75, 330, 136);
  if (y !== null) { const h = itemWin(fb, t, 14, y, 152, [{ name: 'REGISTRO RASGADO', icon: ICON.scroll }, { name: 'ESCUDO DE THESSA', icon: ICON.shield }, { name: 'ÚLTIMA BRASA', icon: ICON.ember }], sel, { title: 'ITENS' });
    mark(14, y - 14, 152, h + 14); if (y === 136 && t < 45.75) say('itens', 'ITENS REGISTRO RASGADO ESCUDO DE THESSA ÚLTIMA BRASA', 14, y - 14, 152, h + 14); }
  if (sl && t < 45.95) { const q = lin(sl[0], sl[0] + .7, t); thumbWin(fb, 30, 46, 120, 84, thumbDraw(sel), q); mark(30, 46, 120, 84); }
  return {};
}

// ========== CENA 6: o anel (46–55) — de cima; Iros traça o anel com a luz azul; os quatro tomam os lugares ==========
const POST6 = { thessa: [[90, 252], [90, 184]], nara: [[54, 262], [34, 128]], iros: [[126, 262], [146, 128]], kael: [[90, 270], [90, 166]] };
const WALK6 = [46.0, 48.6], TRACE6 = () => [at('iros3', .3), at('iros3', 3.3)], CENTER6 = () => [at('kael5', .5), at('kael5', 1.8)];
function s6(t) {
  Wd.ringTop(fb, t); const [cx, cy] = Wd.TOPV.c, r = Wd.TOPV.r, q = eio(lin(...WALK6, t)), f = step(t, 8);
  // o traço azul do anel (desenho com a luz das estrelas na mão de Iros; não prende nada)
  const [a0, a1] = TRACE6(), k = lin(a0, a1, t);
  if (k > 0) for (let i = 0; i < 720; i++) { const a = i / 720 * Math.PI * 2; if (i / 720 > k) break; const X = Math.round(cx + Math.cos(a) * r), Y = Math.round(cy + Math.sin(a) * r);
    const head = k < 1 && i / 720 > k - .02; fb.px(X, Y, head ? C.white : bayer(X, Y) < .6 ? C.sky : C.pale); if (head) fb.glow(X, Y, 1.5, 6, LIGHT); }
  const [c0, c1] = CENTER6(), kc = eo(lin(c0, c1, t));
  for (const who of ['thessa', 'nara', 'iros', 'kael']) { const [[x0, y0], [x1, y1]] = POST6[who]; let x = lerp(x0, x1, q), y = lerp(y0, y1, q);
    if (who === 'kael') { y = lerp(y, cy + 20, kc); }
    const moving = (q > 0 && q < 1) || (who === 'kael' && kc > 0 && kc < 1);
    const rr = tinyFront(fb, Math.round(x), Math.round(y), who, moving ? f : 0, { back: true, point: who === 'iros' && k > 0 && k < 1 ? [-1, -.3] : null });
    if (rr.ember) { fb.px(rr.ember[0], rr.ember[1], C.goldL); window.EMBER = rr.ember; }
    if (who === 'iros' && k > 0 && k < 1) fb.glow(Math.round(x) - 5, Math.round(y) - 12, 2, 7, LIGHT, LIGHT); }
  return {};
}

// ========== CENA 7: a fronteira cede (55–63) — Kael baixa Ignira; a janela vira toda Avesso; a câmera sobe até o Arauto ==========
const LOWER7 = [55.2, 56.3], FLIP7 = 56.35, TILT7 = [56.8, 60.2], REV7 = [57.5, 57.8, 58.1, 58.4], BOSS7 = [59.4, 62.9];
const redAfter = (t, a, max = 3) => t < a ? 0 : Math.min(max, Math.floor((t - a) / .05) + 1);
function s7(t) {
  const camY = Math.round(lerp(Wd.TALL.h - H, 0, eio(lin(...TILT7, t)))), flipped = t >= FLIP7;
  Wd.tallWall(fb, t, camY, null, { skyA: flipped ? bloodSky : duskSky, skyB: flipped ? undefined : bloodSky, split: flipped ? 2 : .5 });
  const q = eo(lin(...LOWER7, t)), kp = lerpPose({ ...POSE.idle, sh: [1.85, 1.65], el: [.75, .8], item: { k: 'sword', a: 2.95 } }, { ...POSE.reach, sh: [1.25, 1.1], el: [.2, .3], item: { k: 'sword', a: 1.0 } }, q);
  const k = kaelHold(fb, Wd.TALL.braz - 30, Wd.TALL.floor - 15 - camY, kp, false, { lit: 1 }); window.EMBER = k.front;
  const n = t < REV7[0] ? 0 : t < REV7[1] ? 1 : t < REV7[2] ? 2 : t < REV7[3] ? 3 : 4, [wx, wy, wr] = Wd.TALL.win;
  const an = arautoInWindow(t, [wx, wy - camY, wr], { n, cx: 90, cy: wy - camY + 8, s: 34 }, { frost: true });
  if (t > BOSS7[0] && t < BOSS7[1] + .25) { const x = slide(t, BOSS7[0], BOSS7[1], -130, 30); if (x !== null) { bossWin(fb, t, x, 152, 120, 'ARAUTO RUBRO'); mark(x, 152, 120, 27); if (x === 30 && t < BOSS7[1]) say('boss1', 'ARAUTO RUBRO HP ?????', 30, 152, 120, 27); } }
  const shake = t > FLIP7 && t < FLIP7 + .27 ? [3, 2, 1][Math.min(2, Math.floor((t - FLIP7) / .09))] * (step(t, 30) % 2 ? 1 : -1) : 0;
  return { red: redAfter(t, FLIP7), split: flipped ? undefined : 90, lutB: ECLIPSE_STEPS[2], reveal: an > 0 ? { n: an } : null, shake };
}

// ========== CENA 8: os quatro juntos (63–79) — geral elevado; fendas em volta do anel; cada um segura uma parte da passagem ==========
const FEN8 = [[18, 140, 63.0, 5], [162, 140, 63.3, 9], [8, 170, 63.6, 13], [172, 170, 63.9, 17]];
const REPEL8 = () => [at('thessa4', .3), at('thessa4', 1.3)], ARROW8 = () => [at('nara3', .1), at('nara3', .45)], COVER8 = () => [at('nara3', .5), at('nara3', 1.8)];
const STARS8 = () => [at('iros4', 1.35), at('iros4', 2.35)], CLIMB8 = () => [at('kael6', .7), at('kael6', 3.4)];
const MSG8 = () => [['m1', 'REPELIDOS!', at('thessa4', .3), at('nara3', .25)], ['m2', 'FENDAS COBERTAS!', at('nara3', .9), at('iros4', 1.4)], ['m3', 'SOMBRA PRESA!', at('iros4', 1.7), at('kael6', .6)], ['m4', 'CAMINHO ABERTO!', at('kael6', .9), 78.75]];
function s8(t) {
  const [s0, s1_] = STARS8(), stars = t >= s0 && t < s1_, F = Wd.WIDE, f = step(t, 8);
  Wd.hallWide(fb, t, stars ? duskSky : bloodSky); const br = Wd.wideBrazier(fb, t);
  const [r0, r1] = REPEL8(), push = eo(lin(r0, r1, t)) * 10, [v0, v1] = COVER8(), cover = eo(lin(v0, v1, t));
  // fendas: as da esquerda ficam abertas (a prata segura), as da direita a seiva cobre
  for (const [x, yb, a, sd] of FEN8) { const right = x > 90, k = eo(lin(a, a + .5, t)) * (right ? 1 - cover : 1); fenda(fb, x, yb, 22, t, k, sd); }
  // Rasgados: os da esquerda sobem e a prata os empurra; os da direita afundam quando as fendas fecham; o grande sobe os degraus e é preso pela runa
  const [l0, l1] = CLIMB8(), held = t > s0 + .2, [h0] = [s0 + .2];
  for (const [x, yb, a, sd] of FEN8) { const right = x > 90, k = lin(a + .2, a + 1.4, t) * (right ? 1 - cover : 1); if (k <= 0) continue;
    rasgadoRise(fb, Math.round(x + (right ? 0 : -push) + (right ? -6 : 8)), yb, t, k, sd % 2 ? 24 : 14, sd, { flip: !right, dissolve: lin(l1 - .6, l1 + .2, t) }); }
  const bigK = lin(64.4, 66.0, t), bx = Math.round(lerp(40, 64, eo(lin(67.0, s0, t)))), by = Math.round(lerp(142, 152, eo(lin(67.0, s0, t))));
  if (bigK > 0) rasgadoRise(fb, bx, by, held ? h0 : t, bigK, 40, 21, { dissolve: lin(l0 + 1.0, l0 + 1.8, t) });
  if (t > s0 && t < l0 + 1.9) runeCircle(fb, bx, by + 1, 15, 5, t, eo(lin(s0, s0 + .4, t)));
  goldSparks(fb, bx, by - 20, t, l0 + 1.1, 20, 34);
  // Thessa (esquerda, virada para fora), Nara (direita), Iros (atrás), Kael (sobe os degraus com Ignira acesa)
  const tp = t > r0 - .3 ? POSE4.raise : POSE4.brace; thessa(fb, 44, 176, tp, true, { shield: 'hold', glow: t > r0 && t < r1 + .4 ? 1 : .25, t });
  if (t > r0) silverCurtain(fb, 26, 134, 46, 4, eo(lin(r0, r1, t)) * (1 - lin(r1, r1 + .5, t)), t);
  const [a0, a1] = ARROW8(), np = t > a0 - .5 && t < a1 ? POSE2.aim : t >= a1 && t < a1 + .5 ? POSE2.loose : POSE.idle;
  hero(fb, 138, 176, 'nara', np, false, { bowOn: 1 });
  if (t > a0 && t < a1 + .1) { const qq = eo(lin(a0, a1, t)); sapArrow(fb, lerp(148, 166, qq) - 5, lerp(162, 150, qq), lerp(148, 166, qq), lerp(162, 150, qq) + 1); }
  if (cover > 0) for (const [x, yb, , sd] of FEN8.filter(([x]) => x > 90)) { vine(fb, x - 9, yb, x + 2, yb - 22, clamp(cover * 1.5, 0, 1), t, { seed: sd }); vine(fb, x + 9, yb, x - 1, yb - 22, clamp(cover * 1.5 - .3, 0, 1), t, { seed: sd + 3 });
    if (cover > .5) for (let i = 0; i < 14; i++) { const a = hash(i, sd) * Math.PI, rr = 4 + hash(i, sd + 1) * 4; fb.px(Math.round(x + Math.cos(a) * rr), Math.round(yb - 21 - Math.sin(a) * rr * .6), i % 3 ? C.green : C.lgreen); } }
  const ir = iros(fb, 132, 140, stars ? POSE2.cast : POSE2.castLow, true, { t, glow: stars ? 1 : 0 });
  if (stars) { const [wx, wy] = F.win, [hx, hy] = ir.front; for (let i = 0; i < 90; i++) { const s_ = i / 90; if (s_ > eo(lin(s0, s0 + .3, t))) break; const X = Math.round(lerp(wx + 8, hx, s_)), Y = Math.round(lerp(wy + 14, hy, s_)); fb.px(X, Y, (i + step(t, 15)) % 4 ? C.white : C.sky); fb.px(X + 1, Y, C.sky); } }
  const cq = eo(lin(l0, l1, t)), ky = Math.round(lerp(184, F.braz[1] + 2, cq)), kx = Math.round(lerp(90, 70, cq));
  const kr = heroFront(fb, kx, ky - (cq > 0 && cq < 1 && f % 2 ? 1 : 0), 'kael', 'back', { arms: [.25, 2.1], el: [.2, .4], sheathed: false });
  const sw = kr.hands[1]; swordSmall(fb, sw[0], sw[1] - 1, Math.PI * .92, 1); fb.glow(sw[0], sw[1] - 7, 2, 10, LIGHT); window.EMBER = [sw[0], sw[1] - 1];
  for (const [id, s, a, b] of MSG8()) msgWin(t, id, s, a, b);
  const hits = [r0, a1, s0]; const hh = hits.find(a => t > a && t < a + .27);
  const shake = hh !== undefined ? [3, 2, 1][Math.min(2, Math.floor((t - hh) / .09))] * (step(t, 30) % 2 ? 1 : -1) : 0;
  return { red: stars ? clamp(3 - Math.floor((t - s0) / .05) - 1, 0, 3) : t >= s1_ ? redAfter(t, s1_) : 3, shake };
}

// ========== CENA 9: a última brasa (79–88) — close em diagonal; a brasa desliza do engaste pela lâmina até a cinza ==========
const DESC9 = [79.2, 81.2], LEN9 = 112, SLIDE9 = () => [at('kael7', 1.3), at('kael7', 2.15)], PAN9 = [80.0, 87.6];
function s9(t) {
  const camX = Math.round(lerp(0, 34, eio(lin(...PAN9, t)))); Wd.brazierMouth(fb, t, camX);
  const q = eo(lin(...DESC9, t)), gx = lerp(14, 34, q) - camX, gy = lerp(26, 58, q), a = .56, [s0, s1_] = SLIDE9(), sl = lin(s0, s1_, t);
  const c = cue('ignira2'); let p = 0; if (c && t > c.t0 - .1 && t < c.speech_end + .4) p = .5 + .5 * Math.sin((t - c.t0) * 7);
  bladeBig(fb, gx, gy, a, LEN9, { lit: t < s0 ? 1 : 0, ember: t < s0 ? .7 + p * .3 : 0, slide: t >= s0 && t < s1_ ? sl : undefined });
  // as mãos no cabo (luva grande e mão direita)
  const ux = Math.sin(a), uy = Math.cos(a);
  for (const [u, glove] of [[-6, 1], [-11.5, 0]]) { const hx = gx + ux * u, hy = gy + uy * u; fb.disc(hx, hy, glove ? 4.6 : 3.6, C.ink); fb.disc(hx, hy, glove ? 3.6 : 2.6, glove ? C.tan : C.skin); fb.disc(hx - 1, hy - 1, glove ? 2 : 1.4, glove ? C.sand : C.skinL); }
  if (t < s0) { fb.glow(gx, gy, 3 + p * 2, 10 + p * 14, LIGHT); window.EMBER = [Math.round(gx), Math.round(gy)]; }
  else if (t < s1_) { const s = 3 + sl * (LEN9 - 3); window.EMBER = [Math.round(gx + ux * s), Math.round(gy + uy * s)]; }
  // a cinza recebe a brasa: pontos de ouro acendendo dentro da boca
  if (t >= s1_ - .1) { const e = t - s1_ + .1, [mx, my] = Wd.MOUTH.c; for (let i = 0; i < 60; i++) { const r = Math.sqrt(hash(i, 41)) * Math.min(60, e * 90), aa = hash(i, 42) * Math.PI * 2, X = Math.round(mx - camX + Math.cos(aa) * r), Y = Math.round(my + Math.sin(aa) * r * .22);
    fb.px(X, Y, r < 8 ? C.goldW : hash(i, step(t, 12)) < .5 ? C.goldL : C.gold); } fb.glow(mx - camX, my, 4, 10 + e * 30, LIGHT, null, .3); window.EMBER = [mx - camX, my]; }
  return { red: 2 };
}

// ========== CENA 10: Aurin (88–100) — geral elevado; o ouro fecha o anel; silêncio; Aurin aparece; a mão erguida e o reflexo atrasado ==========
const POUR10 = [88.0, 88.8], RING10 = [88.8, 90.4], COL10 = [91.3, 91.9], MAT10 = [91.6, 92.6], COLOFF10 = [92.1, 92.8], RAISE10 = [98.3, 98.9], LAG = .35, AR10 = [93.0, 93.8];
const AURIN_RAISE = { lean: -.04, th: [.1, -.08], kn: [0, 0], sh: [1.85, .15], el: [.05, .2] }, AURIN_STAND = { lean: 0, th: [.05, -.05], kn: [0, 0], sh: [.2, -.1], el: [.3, .2] };
const AU = new FB();
function aurinAt(t, raiseT) { const q = eo(lin(raiseT, raiseT + .6, t)); return lerpPose(AURIN_STAND, AURIN_RAISE, q); }
function s10(t) {
  const F = Wd.WIDE, ringK = lin(...RING10, t), split = ringK >= 1;
  Wd.hallWide(fb, t, split ? duskSky : bloodSky, { skyB: split ? bloodSky : undefined, split: split ? .5 : 2, thaw: clamp((t - 90.4) / 4, 0, 1) });
  const br = Wd.wideBrazier(fb, t, { thaw: t > 92 });
  // o ouro: desce os degraus até a frente do anel e o fecha nos dois sentidos; depois os raios
  goldTrickle(fb, 90, F.braz[1] - 2, 90, F.step + 1, lin(...POUR10, t)); goldTrickle(fb, 90, F.step + 1, 90, F.c[1] + F.r * F.sy, lin(POUR10[0] + .4, POUR10[1], t));
  goldRing(fb, F.c[0], F.c[1], F.r, F.sy, ringK, t, { entry: Math.PI / 2, yMin: F.back });
  // fendas que restavam fecham com o anel; os Rasgados desfeitos
  for (const [x, yb, , sd] of FEN8.filter(([x]) => x < 90)) { const k = 1 - eo(lin(89.2, 90.2, t)); fenda(fb, x, yb, 22, t, k, sd); if (k > 0) rasgadoRise(fb, x - 2, yb, t, .9, sd % 2 ? 24 : 14, sd, { flip: true, dissolve: lin(89.0, 89.9, t) }); }
  goldSparks(fb, 16, 150, t, 89.4, 18, 30);
  // os quatro: Thessa e Nara na borda, Iros atrás, Kael no degrau de cima à esquerda do braseiro, Ignira sem a brasa
  thessa(fb, 44, 176, POSE.idle, false, { shield: 'back' }); hero(fb, 138, 176, 'nara', POSE.idle, true, { bowOn: 1 }); iros(fb, 132, 140, POSE.idle, true, { t });
  const kp = t > 96.9 && t < 99.5 ? { ...POSE.reach, sh: [1.0, -.1], el: [.5, .2], item: { k: 'sword', a: .4 } } : { ...POSE.idle, sh: [.6, -.1], el: [.5, .2], item: { k: 'sword', a: .35 } };
  kaelHold(fb, 70, F.braz[1], kp, false, { ember: false });
  // Aurin: a coluna dourada sobe do braseiro e se condensa nela, de pé no degrau, nas cores verdadeiras (sem flutuar, sem espada)
  goldColumn(fb, F.braz[0], F.braz[1] - 30, 30, 6, lin(...COL10, t), t, { fade: 1 - lin(...COLOFF10, t) });
  if (t > MAT10[0]) { AU.clear(T); aurinSide(AU, 110, F.braz[1], aurinAt(t, RAISE10[0]), true, { t, sword: false, wind: .3 }); materialize(fb, AU, lin(...MAT10, t), t); }
  // o reflexo na metade do Avesso da janela: aparece em silêncio durante a fala dela; repete o gesto com atraso
  let an = 0; if (split) { const [wx, wy, wr] = F.win, n = Math.floor(clamp(lin(...AR10, t) * 4.99, 0, 4));
    an = arautoInWindow(t, F.win, { n, cx: 102, cy: wy + 2, s: 13, hand: eo(lin(RAISE10[0] + LAG, RAISE10[1] + LAG, t)), side: -1 }, { half: true }); }
  return { red: ringK < 1 ? clamp(3 - Math.floor(ringK * 4), 0, 3) : 0, split: split ? 90 : undefined, splitY: split ? F.win[1] + F.win[2] + 1 : undefined, lutB: ECLIPSE_STEPS[3], reveal: an > 0 ? { n: an } : null };
}

// ========== CENA 11: o reflexo se parte (100–108) — contra-plongée; Aurin de costas, mão erguida; o Arauto repete; o vidro se parte ==========
const NAME11 = () => [at('iros5', .3), at('iros5', 2.0), 105.6], LOWER11 = [103.5, 104.1], CRACK11 = [104.4, 105.9], DISS11 = [105.6, 107.0], SKY11 = 105.55, FLOOD11 = [105.8, 106.7], BACK11 = [106.9, 107.6], TILT11 = [106.7, 107.6];
function s11(t) {
  const camY = Math.round(lerp(0, 118, eio(lin(...TILT11, t)))), whole = t >= SKY11;
  Wd.windowUp(fb, t, camY, duskSky, { skyB: whole ? undefined : bloodSky, split: whole ? 2 : .5, frost: t < 106.5 });
  const [wx, wy, wr] = Wd.UPW.win, WY = wy - camY;
  // o anel aceso no piso (aparece quando a câmera desce)
  goldRing(fb, 90, 300 - camY, 74, .3, 1, t, { thin: t > BACK11[0], yMin: Wd.UPW.floor - camY });
  // o Arauto: mão erguida (desde a cena 10) e baixando com atraso; a máscara racha; o vidro se parte; a coroa some por último
  const crack = lin(...CRACK11, t), n = crack < .45 ? 4 : Math.max(0, 4 - Math.floor((crack - .45) / .55 * 5)), fade = n === 0 ? 1 - lin(CRACK11[1], CRACK11[1] + .5, t) : 0;
  const hand = 1 - eo(lin(LOWER11[0] + LAG, LOWER11[1] + LAG, t));
  const an = whole && n === 0 && fade <= 0 ? 0 : arautoInWindow(t, [wx, WY, wr], { n, fade, cx: 134, cy: WY - 2, s: 22, hand, side: -1, crack }, { half: !whole, frost: t < 106.5 });
  // Aurin de costas em primeiro plano, a mão esquerda erguida para o reflexo; depois se desfaz em faíscas que sobem
  const ar = 1 - eo(lin(...LOWER11, t)), dq = lin(...DISS11, t);
  if (dq < 1) { AU.clear(T); aurinFront(AU, 60, 178 - camY, 'back', { t, arms: [lerp(.18, 2.6, ar), .18], el: [lerp(.2, .25, ar), .2], wind: .4 }); for (let i = 0; i < AU.d.length; i++) { const c = AU.d[i]; if (c === T) continue; if (bayer8(i % W, (i / W) | 0) >= dq) fb.d[i] = c; } }
  risingSparks(fb, 48, 138 - camY, 26, 42, t, DISS11[0], 46, 1.4);
  goldFlood(fb, lin(...FLOOD11, t), lin(...BACK11, t), t, { y0: 240 - camY, keep: null });
  // a janela de inimigo: ARAUTO RUBRO → REFLEXO DE AURIN
  const [n0, n1, n2] = NAME11();
  if (t > n0 && t < n2 + .25) { const bx = slide(t, n0, n2, -130, 32), y = 44; if (bx !== null) { const nm = t < n1 ? 'ARAUTO RUBRO' : t < n1 + .3 ? [...'REFLEXO DE AURIN'].map((ch, i) => hash(i, step(t, 20)) < .5 ? ch : '?').join('') : 'REFLEXO DE AURIN';
    bossWin(fb, t, bx, y, 116, nm); mark(bx, y, 116, 27); if (bx === 32 && t >= n1 + .3 && t < n2) say('boss2', 'REFLEXO DE AURIN HP ?????', 32, y, 116, 27); } }
  return { split: whole ? undefined : 90, splitY: whole ? undefined : WY + wr + 1, lutB: ECLIPSE_STEPS[3], reveal: an > 0 ? { n: an } : null };
}

// ========== CENA 12: o amanhecer (108–120) — Ignira sem a brasa nas mãos de Kael; os quatro de costas no patamar ==========
const INSERT12 = [108.0, 110.6];
function s12(t) {
  if (t < INSERT12[1]) {
    Wd.dawnClose(fb, t, .3);
    bladeBig(fb, 26, 126, Math.PI / 2, 132, { sun: lin(108.4, 110.3, t) });
    // a luva aberta (a mão não aperta mais) e a mão direita com a palma para cima, sob a lâmina
    for (const [x, glove] of [[56, 1], [124, 0]]) { const y = 134; fb.ellipse(x, y, glove ? 13 : 10, 6, C.ink); fb.ellipse(x, y, glove ? 12 : 9, 5, glove ? C.tan : C.skin); fb.hline(x - (glove ? 6 : 4), x + (glove ? 3 : 2), y - 2, glove ? C.sand : C.skinL);
      for (let k = 0; k < 4; k++) { fb.px(x + (glove ? 8 : 6) + (k % 2), y - 3 + k * 2, C.ink); fb.px(x + (glove ? 7 : 5) + (k % 2), y - 3 + k * 2, glove ? C.tan : C.skin); } }
    return {};
  }
  const q = lerp(.42, .85, lin(110.6, 117, t)); Wd.dawnLedge(fb, t, q);
  const Y = 206;   // os quatro de costas, de corpo inteiro; Ignira na bainha sem a brasa; o escudo de Thessa com o sol de centro vazio à vista
  clearEmber(fb, heroFront(fb, 62, Y, 'kael', 'back', { arms: [.12, .2], el: [.15, .1] })); heroFront(fb, 80, Y, 'nara', 'back', {});
  irosFront(fb, 99, Y, 'back', { t }); thessaFront(fb, 118, Y, 'back', {});
  return {};
}

// ========== eventos de som (consumidos por tools/make_audio.py) ==========
for (const c of T_.cues) if (c.speaker !== 'narrador') { const cps = clamp(c.text.length / Math.max(.6, c.speech_end - c.t0 - .1), 12, 40); for (let i = 0; i < c.text.length; i += 2) if (c.text[i] !== ' ') ev('textblip', c.t0 + i / cps, { who: c.speaker }); }
for (const f of FALAS) for (let i = 0; i < f.text.length; i += 1) if (f.text[i] !== ' ') ev('textblip', f.t0 + i / f.cps, { who: 'aurin' });
const steps = (a, b, every, surf, v) => { for (let x = a; x < b; x += every) ev('step', x, { surf, v }); };
ev('hall', 0, { d: 55.3, v: .6 }); ev('windowhum', 0, { d: 17 }); ev('shimmer', TITLE1[0]); ev('window', MENU1[0]); CUR1.forEach(([a]) => ev('cursor', a)); ev('buzz', CANCEL1); ev('blade', LIFT1[0]);
ev('leather', at('kael2', 1.2), { v: .5 }); ev('leather', at('kael3', .4), { v: .5 });
steps(at('nara1', .1), at('nara1', .7), .25, 'echo', .25); ev('armor', at('thessa1', -.1)); ev('cloth', at('iros1', .2));
ev('silence', 31.85, { d: .55 }); ev('emberpulse', at('ignira1', .1)); ev('leather', TILT4[0] + .2, { v: .4 });
ev('window', 35.6); ITEMS5().forEach(([a]) => { ev('cursor', a); ev('mosaic', a + .05); }); ev('paper', ITEMS5()[0][0] + .3);
steps(WALK6[0], WALK6[1], .27, 'echo', .2); ev('starbeam', TRACE6()[0], { d: TRACE6()[1] - TRACE6()[0] }); steps(...CENTER6(), .3, 'echo', .2); ev('avesso', 54.6, { d: 33.4, rise: 1 });
ev('blade', LOWER7[0]); ev('flip', FLIP7, { up: 1 }); for (const a of REV7) ev('bitdrop', a); ev('glassbell', REV7[3]); ev('window', BOSS7[0]); ev('rumble', TILT7[0], { d: TILT7[1] - TILT7[0] });
FEN8.forEach(([, , a]) => { ev('fendarip', a); ev('rise', a + .3); }); ev('rise', 64.4); ev('silverup', REPEL8()[0]); ev('repel', REPEL8()[0] + .2); ev('bowdraw', ARROW8()[0] - .5); ev('arrow', ARROW8()[0]);
ev('vinegrow', COVER8()[0], { d: 1.3 }); ev('fendaclose', COVER8()[1] - .4); ev('flip', STARS8()[0], { up: 0 }); ev('starbeam', STARS8()[0], { d: .4 }); ev('rune', STARS8()[0] + .1); ev('flip', STARS8()[1], { up: 1 });
steps(CLIMB8()[0], CLIMB8()[1], .32, 'stone', .3); ev('dissolve', CLIMB8()[0] + 1.1, { d: .8 }); MSG8().forEach(([, , a]) => ev('msg', a));
ev('bladeash', DESC9[1] - .1); ev('emberpulse', at('ignira2', .1)); ev('embergliss', SLIDE9()[0], { d: SLIDE9()[1] - SLIDE9()[0] }); ev('thud', SLIDE9()[1]);
ev('goldrun', POUR10[0], { d: RING10[1] - POUR10[0] }); ev('flip', RING10[1] - .1, { up: 0 }); ev('fendaclose', 89.4); ev('dissolve', 89.0, { d: .9 });
ev('silence', 90.6, { d: .7 }); ev('exhale', 91.3); ev('column', COL10[0], { d: 1.3 }); ev('hall', 91.3, { d: 16.7, v: .4 }); ev('song', 92.8, { d: 6.8 }); ev('mirror', RAISE10[0] + LAG);
ev('glasscrack', CRACK11[0]); ev('shatter', CRACK11[0] + .7, { d: 1.6 }); ev('skyflip', SKY11); ev('flood', FLOOD11[0], { d: BACK11[1] - FLOOD11[0] }); ev('sparkrise', DISS11[0], { d: 1.4 }); ev('window', NAME11()[0]); ev('namescramble', NAME11()[1]);
ev('wind', 107.6, { d: 12.4 }); ev('leather', 108.6, { v: .35 }); ev('pad', 111.6, { d: 120 - 111.6 });

// ========== render ==========
const SCN = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12];
const uiMask = new Uint8Array(W * H);
function render(t) {
  lastT = t; t = clamp(t, 0, T_.duration - 1e-4); UI = []; TX = []; window.EMBER = null; MASK.fill(0);
  fb.clear(C.ink); fb.noClip();
  const r = SCN[sceneAt(t)](t) || {};
  subtitle(t);
  uiMask.fill(0); for (const [x0, y0, x1, y1] of UI) for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) uiMask[y * W + x] = 1;
  const base = r.red ? ECLIPSE_STEPS[r.red] : LUT.full, lutB = r.lutB || ECLIPSE_STEPS[3];
  if (r.split !== undefined) out.present(fb, base, lutB, (x, y) => !uiMask[y * W + x] && x > r.split && (r.splitY === undefined || y <= r.splitY));
  else if (base !== LUT.full) out.present(fb, base, LUT.full, (x, y) => uiMask[y * W + x] === 1);
  else out.present(fb, LUT.full);
  if (r.reveal) out.post(u32 => applyReveal(u32, fb.d, MASK, r.red ? base : lutB, r.reveal.n, (x, y) => uiMask[y * W + x] === 1));
  if (r.shake) out.post(u32 => { const keep = u32.slice(), s = u32.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) u32[y * W + x] = s[y * W + clamp(x - r.shake, 0, W - 1)];
    for (let i = 0; i < u32.length; i++) if (uiMask[i]) u32[i] = keep[i]; });   // a interface não treme (memória do Cap. 4)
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
