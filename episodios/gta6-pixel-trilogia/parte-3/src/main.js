// Diretor da Parte 3 — "A Última Missão". render(t) é função pura do tempo; EV alimenta o áudio; TEXTS alimenta o readcheck.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, C, W, H, makeLUTs, present, mosaic, expandInto, applyLUT, dissolve, wave, seg, ease, bayer, mulberry, mod } from './shared/px.js';
import { text, measure, wrapPx } from './shared/font.js';
import { REG, report, win, dialog, hand, hud, voiceWin, fileCard, saveMenu, itemWin, DLG } from './shared/ui.js';
import { person } from './shared/sprites.js';
import { portrait } from './shared/extra.js';
import { drawDock, keySprite } from './scenes/dock.js';
import { drawSea } from './scenes/sea.js';
import { drawIsle } from './scenes/isle.js';
import { drawArchive } from './scenes/archive.js';
import { drawFarol3, saveSpot, betoAt, GROUND } from './scenes/farol3.js';
import { drawCredits, creditsPage } from './scenes/credits.js';
import { drawRoom3 } from './scenes/room3.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const T = await (await fetch('timeline.json')).json();
const OUT = await (await fetch('outro.json')).json();
const LUT = makeLUTs();
const SY = T.sync, CUES = T.cues, S = Object.fromEntries(T.scenes.map(s => [s.id, s]));
const outro = await EseOutro.mount({ total: T.duration, config: OUT, voiceEnd: Math.max(...CUES.map(c => c.speech_end)) });

// ---------- tempos-chave (absolutos), derivados da voz medida ----------
const CLOCKS = { s01: '04:12', s02: '04:30', s03: '04:44', s04: '04:44', s05: '05:40', s06: '05:40', s07: '05:52' };
const sceneOf = t => T.scenes.find(s => t >= s.t0 && t < s.t1) || T.scenes[T.scenes.length - 1];
const K = {
  walk0: .35, walk1: 1.9, giveA: SY.tonico + .5, giveB: SY.chave + .15, win1: SY.chave + .15, held: SY.chave + .55, keyOff: S.s01.t1 - .5,
  freeze: SY.relogio, door0: SY.esperam - .35, door1: S.s03.t1 - .3,
  card0: SY.arquivo4 - .15, card1: CUES.find(c => c.id === 's04m').t0 - .03, mar0: CUES.find(c => c.id === 's04m').t0, mar1: CUES.find(c => c.id === 's04m').t1,
  tilt0: S.s05.t0 + .3, tilt1: SY.saidas + .35, menu0: SY.saidas + .35, rowA: SY.salvar5 - .05, rowB: SY.comecar - .05,
  still0: SY.espera, still1: SY.decide - .15, move1: SY.decide + .25, sel: SY.novo6, selEnd: SY.novo6 + .9,
  silence0: 36.4, silence1: 37.2, c1: 37.2, c2: 37.5, c3: 37.8, d0: 38.1, d1: 38.4, f0: 38.4, f1: 39.6,
  cam8a: S.s08.t0 + .55, cam8b: S.s08.t0 + 1.75, lap: SY.assopra - .5, up1: SY.assopra - .08, puff0: SY.assopra, puff1: SY.assopra + .8, toBox: SY.guarda - .05, toBox1: SY.guarda + .65,
};
const CAM_END = GROUND - 172, SAVEX = 132, SAVEY = 160, BETOX = 64, BETOY = 172;
const PEAK = [S.s02.t0, S.s03.t0, S.s04.t0, S.s05.t0, S.s07.t0, S.s08.t0];    // mosaicos entre cenas (s05 -> s06 é o mesmo lugar e não corta)
const ATT_DROP = [K.f0 + .4, K.f0 + .7, K.f0 + 1.0];                           // ATENÇÃO: 3 -> 0 durante a inundação (a cidade deixa de olhar)
const attnAt = t => 3 - ATT_DROP.filter(x => t >= x).length;
const clockAt = (id, t) => (id === 's06' && t >= K.f0) ? '05:52' : CLOCKS[id];

// ---------- eventos de áudio ----------
const EV = [];
const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
PEAK.forEach(p => ev(p, 'whoosh', { mosaic: true }));
for (let i = 0; i < 5; i++) ev(K.walk0 + .1 + i * .3, 'step');
ev(K.giveA, 'key'); ev(K.win1, 'ui-open'); ev(K.held, 'fanfare');
ev(S.s02.t0 + .6, 'boat', { dur: S.s02.t1 - S.s02.t0 - .6 });
for (let i = 0; i < 6; i++) ev(S.s02.t0 + 1.2 + i * .8, 'splash');
ev(K.freeze, 'cyan-glitch'); ev(SY.para, 'cyan-glitch'); ev(K.freeze + .05, 'tick-stop');
ev(K.door0, 'door', { dur: K.door1 - K.door0 });
ev(K.card0, 'ui-open'); ev(K.card0 + .1, 'cyan-glitch'); ev(K.mar0 - .55, 'radio-tune'); ev(K.mar0 - .05, 'ui-open');
ev(K.tilt0, 'tilt'); ev(K.menu0, 'ui-open'); ev(K.rowA, 'cursor'); ev(K.rowB, 'cursor'); ev(SY.novo5 + .3, 'cursor'); ev(K.move1 - .25, 'cursor');
ev(K.sel, 'select'); ev(K.sel + .1, 'thunk');
ev(K.silence0, 'silence', { dur: K.silence1 - K.silence0 });
ev(K.c1, 'bitdrop'); ev(K.c2, 'bitdrop'); ev(K.c3, 'bitdrop'); ev(K.d0, 'bitdrop');
ev(K.f0, 'flood', { dur: K.f1 - K.f0 });
ATT_DROP.forEach(a => ev(a, 'alert-down'));
ev(S.s07.t0 + .1, 'gulls'); ev(S.s07.t0 + .45, 'ui-open'); ev(S.s07.t0 + 3.25, 'ui-open');
ev(K.cam8a, 'tilt'); ev(K.puff0, 'blow'); ev(K.toBox, 'cart-slide'); ev(K.toBox1, 'cart-click');
[...outro.events()].forEach(e => EV.push(e));

// ---------- helpers ----------
const dlgCue = t => CUES.find(c => c.display === 'subtitle' && c.id !== 's08c' && t >= c.t0 && t < c.t1);
const stepLut = (t, steps) => { let n = steps[0][1]; for (const [tt, name] of steps) if (t >= tt) n = name; return LUT[n]; };
const FLASH = [[K.freeze, K.freeze + .1], [SY.para, SY.para + .1]];

// ---------- as cenas (cada uma devolve { fb, skin, ui(fb), hud: bool, clockCol }) ----------
function s01(t) {
  const fb = new FB(), x1 = 104;
  const walking = t < K.walk1, bx = walking ? -10 + (x1 + 10) * ease.o(seg(t, K.walk0, K.walk1)) : x1;
  // a chave: da mão de Tonico (x 118) até a mão de Beto (x 112, mais alto), depois flutua sobre ele (item obtido) e some
  let key = null;
  if (t >= K.giveA && t < K.keyOff) {
    if (t < K.giveB) { const k = seg(t, K.giveA, K.giveB); key = { vis: true, x: 118 - 6 * ease.io(k), y: 148 - 4 * ease.io(k) }; }
    else if (t < K.held) { const k = seg(t, K.giveB, K.held); key = { vis: true, x: 112 - 8 * ease.o(k), y: 144 - 18 * ease.o(k) }; }
    else key = { vis: true, x: bx + 2, y: 126 + (Math.floor(t * 4) & 1) };
  }
  drawDock(fb, t, { lut: LUT.luar, sprLut: LUT.lit, betoX: bx, walking: walking && t > K.walk0, cyanEyes: true, key });
  const ui = f => { itemWin(f, t, K.win1, S.s01.t1, 'ITEM OBTIDO', 'CHAVE DA ILHA', 'ILHA SILÊNCIO', 'it1', 76); };
  return { fb, skin: 'blue', ui, hud: true };
}

function s02(t) {
  const fb = new FB(), u = t - S.s02.t0;
  drawSea(fb, t, { u, island: seg(t, S.s02.t0, S.s02.t1 - .2), lut: LUT.luar, sprLut: LUT.lit });
  return { fb, skin: 'blue', ui: f => {}, hud: true };
}

function s03(t) {
  const fb = new FB(), flash = FLASH.some(([a, b]) => t >= a && t < b);
  const lut = flash ? LUT.glitch : LUT.luar;
  drawIsle(fb, t, { lut, sprLut: flash ? LUT.glitch : LUT.lit, freeze: K.freeze, open: ease.io(seg(t, K.door0, K.door1)) });
  return { fb, skin: 'night', ui: f => {}, hud: true, clockCol: t >= K.freeze ? C.cyan : C.white };
}

function s04(t) {
  const fb = new FB(), talking = t >= K.mar0 && t < K.mar1;
  drawArchive(fb, t, { lut: LUT.lit, sprLut: LUT.lit, talk: talking });
  const ui = f => {
    fileCard(f, t, K.card0, K.card1, portrait('beto', { blink: (Math.floor(t * 2.3) % 9 === 0) }), 'ARQUIVO 01', 'BETO - 100%', 'SALVO: ANTES DE CHEGAR', 'fc');
    voiceWin(f, t, K.mar0, K.mar1, portrait('marina', { talk: talking && (Math.floor(t * 8) & 1), blink: (Math.floor(t * 2.1) % 9 === 0) }), 'MARINA VAZ', 'VOZ NO RÁDIO', C.cyan, 'mv');
  };
  return { fb, skin: 'night', ui, hud: true };
}

// farol: câmera desce pela torre (cena 5) e fica no ponto de salvar; `dawn` troca o céu e a luz (cena 6)
function farolBase(t, dawn) {
  const fb = new FB(), k = ease.io(seg(t, K.tilt0, K.tilt1)), camY = Math.round(CAM_END * k);
  const lut = dawn ? LUT.dia : LUT.luar;
  drawFarol3(fb, camY, t, { dawn, lut });
  const gy = GROUND - camY;
  if (gy < 330) {
    saveSpot(fb, SAVEX, gy - 12, t, dawn ? 2 : 1);
    const hop = (t >= K.sel && t < K.sel + .35) ? (t - K.sel) / .35 : 0;
    betoAt(fb, BETOX, gy + 2, t, { hop, lut: dawn ? null : LUT.lit });
  }
  return fb;
}
function menuUI(f, t) {
  const sel = (t >= K.move1) ? 1 : (t >= SY.comecar - .05 && t < SY.novo5 + .3) ? 1 : 0;
  const m = saveMenu(f, t, K.menu0, [
    { label: 'SALVAR POR CIMA', sub: 'ARQUIVO 01', subCol: C.cyan, t0: K.rowA },
    { label: 'ARQUIVO NOVO', sub: 'ARQUIVO 02', subCol: C.steel, t0: K.rowB }], sel, t >= K.sel);
  if (m && t >= K.rowA) {
    const hy = t < K.still1 ? m.ys[sel] : m.ys[0] + (m.ys[1] - m.ys[0]) * ease.io(seg(t, K.still1, K.move1));
    const still = t >= K.still0 && t < K.still1;
    hand(f, m.x + 8, Math.round(hy) + 1, t, still || t >= K.sel);
  }
}
function s05(t) { const fb = farolBase(t, false); return { fb, skin: 'night', ui: f => menuUI(f, t), hud: true }; }

function s06(t, dawn) {
  const fb = farolBase(t, dawn);
  return { fb, skin: 'night', ui: dawn ? (f => {}) : (f => menuUI(f, t)), hud: true };
}

function s07(t) {
  const fb = new FB(), u = t - S.s07.t0, camY = Math.round(330 - 290 * seg(t, S.s07.t0, S.s07.t1 - .35));
  drawCredits(fb, camY, t, { lut: LUT.manhaSuave, u });
  const pages = [{ t0: S.s07.t0 + .2, t1: S.s07.t0 + 3.1 }, { t0: S.s07.t0 + 3.2, t1: S.s07.t1 }];
  return { fb, skin: 'blue', ui: f => { creditsPage(f, t, pages); }, hud: true };
}

function s08(t) {
  const fb = new FB(), cam = 122 * ease.io(seg(t, K.cam8a, K.cam8b));
  const stage = t >= K.toBox1 ? 4 : t >= K.toBox ? 3 : t >= K.puff1 ? 2 : t >= K.lap ? (t >= K.up1 ? 2 : 1) : 0;
  const k = stage === 1 ? seg(t, K.lap, K.up1) : stage === 3 ? seg(t, K.toBox, K.toBox1) : 0;
  drawRoom3(fb, t, { cam, lut: LUT.manhaQuarto, cart: { stage, k }, puff: (t >= K.puff0 && t < K.puff1) ? (t - K.puff0) / (K.puff1 - K.puff0) : 0 });
  return { fb, skin: 'warm', ui: f => {}, hud: false };
}

// ---------- composição ----------
const SCENES = { s01, s02, s03, s04, s05, s07, s08 };
function finish(L, t, sc) {
  const fb = L.fb;
  L.ui(fb);
  if (L.hud) hud(fb, { t, clock: clockAt(sc.id, t), clockCol: L.clockCol ?? C.white, secrets: 5, attn: attnAt(t) });
  return fb;
}
function compose(t) {
  REG.list = [];
  const sc = sceneOf(t);
  let fb, skin = 'night';
  if (sc.id === 's06') {
    // colapso e inundação de paleta (movimento nativo do estilo): noite -> 16 -> 8 -> 4 -> branco por dissolução Bayer -> manhã por varredura Bayer
    fb = finish(s06(t, false), t, sc);
    if (t >= K.c1) { const lut = t >= K.c3 ? LUT.colapso3 : t >= K.c2 ? LUT.colapso2 : LUT.colapso1; applyLUT(fb, 0, 0, W, H, lut); }
    if (t >= K.d0 && t < K.d1) dissolve(fb, seg(t, K.d0, K.d1), C.white);
    if (t >= K.d1) {
      const white = new FB(W, H, C.white);
      if (t >= K.f0) { const dawnFb = finish(s06(t, true), t, sc); fb = wave(white, dawnFb, seg(t, K.f0, K.f1), SAVEX, SAVEY, 260); }
      else fb = white;
    }
  } else {
    const L = SCENES[sc.id](t); skin = L.skin; fb = finish(L, t, sc);
  }
  for (const p of PEAK) if (t >= p - .3 && t < p + .35) { const k = seg(t, p - .3, p + .35), tri = 1 - Math.abs(2 * k - 1), bl = [1, 2, 4, 8, 16][Math.min(4, Math.floor(tri * 5.2))]; mosaic(fb, bl); }
  const cue = dlgCue(t);
  if (cue) dialog(fb, cue, t, skin, cue.id === 's04m' ? C.cyan : null);
  return fb;
}

window.DUR = T.duration;
window.EV = EV;
window.OUTRO_LAYOUT = outro.layout();
window.render = t => { const fb = compose(t); present(fb, LUT.dia, ctx); outro.render(t); };
window.TEXTS = t => { compose(t); return [...REG.list, ...outro.texts(t)]; };
window.PAGE_INFO = () => ({
  outro: outro.info(),
  native: { w: W, h: H, scale: 6 },
  palette: 36,
  subtitles: CUES.filter(c => c.display === 'subtitle').map(c => { const lines = wrapPx(c.text.toUpperCase(), DLG.w - 18); const bh = Math.max(36, lines.length * 10 + 14);
    return { id: c.id, lines: lines.length, x0: DLG.x * 6, x1: (DLG.x + DLG.w) * 6, y0: DLG.y * 6, y1: (DLG.y + bh) * 6, boxShown: c.id !== 's08c' }; }),
  hudAt: Object.fromEntries([3, 8, 14, 20, 30, 37, 43].map(t => [t, { secrets: 5, attn: attnAt(t), clock: clockAt(sceneOf(t).id, t) }])),
  key: { K, CAM_END, SAVEX, SAVEY, FLASH },
  textsAt: Object.fromEntries([4.5, 8, 13.5, 19, 24, 29, 34, 41.5, 45, 52].map(t => [t, window.TEXTS(t).map(x => x.text)])),
});
window.READY = true;
