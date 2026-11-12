// Diretor da Parte 2 — "A Cidade dos Segredos". render(t) é função pura do tempo; EV alimenta o áudio; TEXTS alimenta o readcheck.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, C, W, H, makeLUTs, present, mosaic, expandInto, applyLUT, swirl, seg, ease, bayer, mulberry, mod } from './shared/px.js';
import { text, measure, wrapPx } from './shared/font.js';
import { REG, report, win, dialog, hand, hud, talk, talkBlips, itemWin, fileChip, sysWin, DLG } from './shared/ui.js';
import { person } from './shared/sprites.js';
import { portrait } from './shared/extra.js';
import { drawMapNight, routePoint } from './scenes/map2.js';
import { drawArcade, SCREEN } from './scenes/arcade.js';
import { drawHill } from './scenes/hill.js';
import { drawAvenue, betoX, AV } from './scenes/avenue.js';
import { drawWarehouse, WH } from './scenes/warehouse.js';
import { drawRoom2, rainInto } from './scenes/room2.js';
import { drawHouse, drawTape, WIN } from './scenes/house.js';
import { drawPier8 } from './scenes/pier.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const T = await (await fetch('timeline.json')).json();
const OUT = await (await fetch('outro.json')).json();
const LUT = makeLUTs();
const SY = T.sync, CUES = T.cues, S = Object.fromEntries(T.scenes.map(s => [s.id, s]));
const outro = await EseOutro.mount({ total: T.duration, config: OUT, voiceEnd: Math.max(...CUES.map(c => c.speech_end)) });

// ---------- tempos-chave (absolutos), derivados da voz medida ----------
const SEC = [SY.dentro + .75, SY.prever - .6, SY.cracha + .25, SY.estudio + .9, SY.esperar + .3];   // SEGREDOS 1..5
const ATT = [SY.hora + 1.2, SY.atencao + .1, SY.transito + .0];                                       // ATENÇÃO 1..3
const CLOCKS = { s01: '23:40', s02: '23:58', s03: '00:31', s04: '01:02', s05: '01:20', s06: '02:47', s07: '03:21', s08: '03:58' };
const sceneOf = t => T.scenes.find(s => t >= s.t0 && t < s.t1) || T.scenes[T.scenes.length - 1];
const secretsAt = t => SEC.filter(x => t >= x).length;
const attnAt = t => ATT.filter(x => t >= x).length;
const flashOf = (arr, t) => arr.some(x => t >= x && t < x + .75);
const K = {
  mapPan0: .4, mapPan1: 5.2, route0: .9, route1: 4.4,
  win0: SY.criou - .6, c1: SY.criou + .3, c2: SY.criou + 1.0, sel: SY.criou + 1.45,
  zoom0: SY.dentro, zoom1: SY.dentro + .7, talkB: SY.dentro + 1.0,
  tilt0: SY.morro + .1, tilt1: SY.morro + 2.0, radio: SY.radio - .15,
  cida: S.s04.t0 + .85, tonico: S.s04.t0 + 3.85,
  uStop: SY.transito + .9 - S.s04.t0, swirl0: SY.persegue + .85,
  step: SY.cracha + .5,
  tilt6: S.s06.t0 + .85, tilt6b: S.s06.t0 + 4.45,
  zoom7: SY.fita - .3, zoom7b: SY.fita + .5,
  hide8: CUES.find(c => c.id === 's08h').t1 - .15, island0: S.s08.t0 + .6, island1: S.s08.t0 + 3.9, alva1: S.s08.t0 + 4.3, alva2: S.s08.t0 + 7.9,
};
const PEAK = [S.s02.t0, S.s03.t0, S.s04.t0, S.s06.t0, S.s07.t0, S.s08.t0];      // mosaicos (o redemoinho cobre s04 -> s05)
const SWIRL = [K.swirl0, S.s05.t0, S.s05.t0 + .55];

// ---------- eventos de áudio ----------
const EV = [];
const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
ev(.35, 'ui-open'); ev(.85, 'ui-open'); ev(K.win0, 'ui-open'); ev(K.c1, 'cursor'); ev(K.c2, 'cursor'); ev(K.sel, 'select'); ev(K.sel + .12, 'fanfare-small');
PEAK.forEach(p => ev(p, 'whoosh', { mosaic: true }));
ev(SY.maquina, 'thunk'); ev(K.zoom0, 'whoosh'); ev(SEC[0], 'fanfare');
ev(K.tilt0, 'tilt'); ev(K.radio, 'ui-open'); ev(SY.noticias + .1, 'radio-tune');
const rowT = [SY.noticias, SY.hora, SY.hora + .9, SY.hora + 1.55];
ev(rowT[1], 'cyan-glitch'); ev(rowT[2], 'cyan-glitch'); ev(rowT[3] + .35, 'cyan-glitch'); ev(SEC[1], 'fanfare');
ATT.forEach(a => ev(a, 'alert'));
ev(S.s04.t0 + 1.0, 'moto'); ev(K.cida, 'ui-open'); ev(K.tonico, 'ui-open'); ev(SY.atencao - .6, 'honk'); ev(SY.transito + .35, 'honk');
for (let i = 0; i < 9; i++) ev(SY.atencao + .3 + i * .21, 'step2');
ev(K.swirl0, 'swirl', { dur: SWIRL[1] - SWIRL[0] });
for (let i = 0; i < 6; i++) ev(S.s05.t0 + .25 + i * .28, 'step');
ev(SY.cracha - .1, 'ui-open'); ev(SY.cracha + .25, 'fanfare'); ev(SY.estudio - .1, 'neon'); ev(SEC[3], 'fanfare');
for (let i = 0; i < 4; i++) ev(K.step + 1.5 + i * .25, 'step');
ev(SY.chover - .02, 'drop'); ev(SY.chover + .9, 'cyan-glitch'); ev(SY.jogo6 + 1.1, 'breath');
ev(K.zoom7 - .1, 'tape'); ev(K.zoom7, 'whoosh'); ev(SY.esperar + .0, 'cyan-glitch'); ev(SEC[4], 'fanfare');
ev(S.s08.t0 + 1.1, 'ui-open'); ev(SY.termine - .55, 'radio-tune'); ev(SY.termine - .55, 'ui-open'); ev(K.alva1, 'dominant-lift');
const talks = [
  { id: 'beto', who: 'beto', name: 'BETO', str: 'A CASA DELA?', t0: S.s07.t0 + .15, t1: S.s07.t0 + 2.4, col: null },
  { id: 'cida', who: 'cida', name: 'DONA CIDA', str: 'ELA VEIO COM A TINTA, FILHO.', t0: K.cida, t1: K.cida + 2.9, col: null },
  { id: 'tonico', who: 'tonico', name: 'SEU TONICO', str: 'TERMINE ANTES DO AMANHECER.', t0: K.tonico, t1: S.s04.t1, col: C.cyan },
];
talks.forEach(tk => talkBlips(tk.str, tk.t0).forEach(b => ev(b, 'tblip', { who: tk.id })));
[...outro.events()].forEach(e => EV.push(e));

// ---------- helpers ----------
const dlgCue = t => CUES.find(c => c.display === 'subtitle' && c.id !== 's08c' && t >= c.t0 && t < c.t1);
const stepLut = (t, steps) => { let n = steps[0][1]; for (const [tt, name] of steps) if (t >= tt) n = name; return LUT[n]; };
function emote(fb, x, y, ch, t) { const b = Math.floor(t * 8) % 2; fb.rect(x, y + b, 9, 9, C.ink); fb.rect(x + 1, y + 1 + b, 7, 7, C.white); fb.px(x + 4, y + 9 + b, C.ink); fb.px(x + 4, y + 8 + b, C.white); text(fb, ch, x + 3, y + 1 + b, C.red, null); }

// ---------- as cenas (cada uma devolve { fb, skin, ui(fb), hud: bool }) ----------
function s01(t) {
  const fb = new FB(), cam = Math.round(-50 + 146 * ease.io(seg(t, K.mapPan0, K.mapPan1)));
  drawMapNight(fb, cam, t, { lut: LUT.noite, route: ease.io(seg(t, K.route0, K.route1)), ring: t > K.route1 });
  const ui = f => {
    if (t >= .85) fileChip(f, t, 150, t > SY.criou && t < SY.criou + 1.2);
    if (t >= K.win0) {
      const k = ease.o(seg(t, K.win0, K.win0 + .25)), y = 84 - Math.round(14 * (1 - k)), x = 10, w = 160;
      const s = win(f, x, y, w, 60, 'blue');
      report('mis-t', 'PRÓXIMO DESTINO', text(f, 'PRÓXIMO DESTINO', x + 9, y + 7, C.yellow, s.sh));
      const rows = ['CENTRO VELHO', 'MORRO DA ANTENA', 'PORTO'];
      const row = t >= K.c2 ? 0 : t >= K.c1 ? 1 : 0, still = (t >= K.c1 + .12 && t < K.c2) || t >= K.sel - .35;
      rows.forEach((r, i) => { const col = (i === row && t >= K.sel && (Math.floor(t * 12) & 1)) ? C.yellow : (i === row ? C.white : C.steel); report('mis-' + i, r, text(f, r, x + 28, y + 20 + i * 11, col, s.sh)); });
      hand(f, x + 10, y + 20 + row * 11, t, still);
    }
  };
  return { fb, skin: 'blue', ui, hud: t >= .3 };
}

function arcadeFrame(fb, t, depth, rep = false) { drawArcade(fb, t, { depth, rep, inner: depth < 2 ? sub => arcadeFrame(sub, t, depth + 1, false) : null }); }
function s02(t) {
  const fb = new FB(); arcadeFrame(fb, t, 0, t < K.zoom1);
  if (t >= K.zoom0) { const content = new FB(); arcadeFrame(content, t, 1, t >= K.zoom1); const k = seg(t, K.zoom0, K.zoom1); if (k < 1) expandInto(fb, content, SCREEN, k); else fb.d.set(content.d); }
  return { fb, skin: 'blue', ui: f => {}, hud: true };
}

function s03(t) {
  const fb = new FB(), k = ease.io(seg(t, K.tilt0, K.tilt1)), cam = Math.round(300 * (1 - k));
  const rings = t >= SY.hora ? 2 : t >= SY.noticias ? 1 : 0;
  drawHill(fb, cam, t, { lut: LUT.luar, spriteLut: LUT.lit, rings });
  const ui = f => {
    if (t < K.radio) return;
    const k2 = ease.o(seg(t, K.radio, K.radio + .25)), y = 84 - Math.round(16 * (1 - k2)), x = 10, w = 160;
    const s = win(f, x, y, w, 64, 'night');
    report('rad-h', '♪ RÁDIO CORAL FM', text(f, '♪ RÁDIO CORAL FM', x + 9, y + 7, C.white, s.sh));
    const nb = Math.floor(t * 5) % 4; for (let i = 0; i < 4; i++) f.rect(x + w - 30 + i * 5, y + 12 - (i === nb ? 7 : 3), 3, i === nb ? 7 : 3, C.gold);
    const rows = [['00:31 PRAIA CHEIA', C.white, rowT[0]], ['01:20 GAROTO NO PORTO', C.cyan, rowT[1]], ['02:47 COMEÇA A CHOVER', C.cyan, rowT[2]], ['05:52 O SOL NASCE', C.cyan, rowT[3]]];
    rows.forEach(([str, col, t0], i) => { if (t < t0) return; const n = Math.min(str.length, Math.floor((t - t0) * 30) + 1); const b = text(f, str.slice(0, n), x + 9, y + 20 + i * 10, col === C.cyan && (Math.floor((t - t0) * 15) & 1) && t - t0 < .5 ? C.cyan3 : col, s.sh); report('rad-' + i, str, { x0: x + 9, y0: y + 18 + i * 10, x1: x + 9 + measure(str), y1: y + 28 + i * 10 }); });
  };
  return { fb, skin: 'night', ui, hud: true };
}

function s04State(t) {
  const u = t - S.s04.t0, bx = betoX(u, K.uStop), cam = bx - 66, walking = u < K.uStop + .45;
  const people = [], ta = ATT[1], R = [['fig1', 60, 1, 170], ['fig2', 140, -1, 172], ['fig3', 205, 1, 168], ['fig4', 292, -1, 171], ['fig1', 360, 1, 169]];
  R.forEach(([who, wx0, dir, y], i) => {
    const routine = wx0 + dir * 14 * u, target = bx - 15 * (i + 1) - 6, k = ease.io(seg(t, ta + .12 * i, ta + .12 * i + 1.1));
    const wx = routine + (target - routine) * k;
    people.push({ who, wx, y, dir: k > .5 ? 1 : dir, moving: true, ph: i });
  });
  const cars = []; const base = [['taxi', 40 + 26 * u, 1, 154], ['van', 330 - 30 * u, -1, 154], ['pastel', -90 + 22 * u, 1, 154], ['taxi', 210 + 18 * u, 1, 164]];
  base.forEach(([k, wx, dir, y]) => cars.push({ kind: k, wx, dir, y }));
  const stopX = 40 + AV.v * K.uStop + 8;
  ['taxi', 'van', 'pastel'].forEach((k, i) => { const arr = SY.atencao + 1.2 + i * .3, tgt = stopX + 74 + i * 24; const wx = tgt + 300 * (1 - ease.o(seg(t, SY.atencao + .3, arr))); if (t >= SY.atencao + .3) cars.push({ kind: k, wx, dir: -1, y: i === 1 ? 154 : 164, lights: t >= arr }); });
  const motoO = { wx: cam + 215 - 150 * (t - (S.s04.t0 + .85)), y: 150, dir: -1 };
  return { u, bx, cam, walking, people, cars, moto: t > S.s04.t0 + .85 && t < S.s04.t0 + 2.6 ? motoO : null };
}
function s04(t) {
  const fb = new FB(), st = s04State(t);
  drawAvenue(fb, t, { cam: st.cam, bx: st.bx, walking: st.walking, people: st.people, cars: st.cars, moto: st.moto, lut: LUT.luar, sprLut: LUT.lit,
    cidaWave: t > K.cida && t < K.cida + 1.5, tonicoFront: t >= K.tonico - .3, cyanEyes: t >= K.tonico });
  const ui = f => talks.filter(x => x.id !== 'beto').forEach(tk => talk(f, portrait(tk.who, { talk: t > tk.t0 + .1 && t < tk.t0 + 1.6 && (Math.floor(t * 8) & 1), cyanEyes: tk.who === 'tonico' }), tk.name, tk.str, t, tk.t0, tk.t1, { col: tk.col, skin: 'night' }));
  return { fb, skin: 'night', ui, hud: true };
}

function s05(t) {
  const fb = new FB(), t0 = S.s05.t0;
  // caminhada em três trechos: entrada até a mesa, parada (crachá), travessia até a placa
  const A = 640, B = 408, Cc = 322, ta = t0 + .15, tb = SY.cracha - .22, tc = SY.cracha + 1.25, td = SY.estudio + .4;
  let bx, walking;
  if (t < ta) { bx = A; walking = false; } else if (t < tb) { bx = A - (A - B) * ease.io(seg(t, ta, tb)); walking = true; } else if (t < tc) { bx = B; walking = false; }
  else if (t < td) { bx = B - (B - Cc) * ease.io(seg(t, tc, td)); walking = true; } else { bx = Cc; walking = false; }
  const cam = Math.max(0, Math.min(600, Math.round(bx - 106)));
  drawWarehouse(fb, t, { cam, bx, walking, lut: LUT.lit, sprLut: LUT.lit, badgeUp: seg(t, SY.cracha + .1, SY.cracha + .75) || 0, signOn: t >= SY.estudio - .05, glowTape: t > SY.fitas - .2 && t < SY.fitas + .8 });
  const ui = f => {
    itemWin(f, t, SY.cracha - .1, SY.cracha + 2.55, 'ITEM OBTIDO', 'CRACHÁ AMARELO', 'NOME: MARINA VAZ', 'it1');
  };
  return { fb, skin: 'night', ui, hud: true };
}

const roomLut = t => stepLut(t, [[0, 'noiteQuarto'], [SY.chover - .02, 'chuva1'], [SY.chover + .42, 'chuva2']]);
function s06(t) {
  const fb = new FB(), cam = Math.round(122 * ease.io(seg(t, K.tilt6, K.tilt6b)));
  drawRoom2(fb, t, { cam, tr: t - (SY.chover - .02), lut: roomLut(t), cyan: t >= SY.chover + .9 });
  return { fb, skin: 'warm', ui: f => {}, hud: true, clockCol: t >= SY.chover + .9 ? C.cyan : C.white };
}

function s07(t) {
  const fb = new FB(), t0 = S.s07.t0, lut = LUT.luar;
  drawHouse(fb, t, { lut, sprLut: LUT.lit, t0: t0 + .15, t1: t0 + 1.35, closeup: false });
  if (t >= K.zoom7) {
    const wt = [SY.cidade7 - .15, SY.cidade7, SY.cidade7 + .35, SY.cidade7 + .6, SY.cidade7 + .9, SY.esperar, SY.esperar + .38];
    const content = new FB(); drawTape(content, t, { rep: t >= K.zoom7b, words: wt.filter(x => t >= x).length, blink: t > SY.esperar - .4 && t < SY.esperar - .25 });
    const k = seg(t, K.zoom7, K.zoom7b); if (k < 1) expandInto(fb, content, WIN, k); else fb.d.set(content.d);
  }
  return { fb, skin: 'night', ui: f => {}, hud: true };
}

function s08(t) {
  const fb = new FB(), t0 = S.s08.t0, lut = stepLut(t, [[0, 'noite'], [K.alva1, 'alvorada1'], [K.alva2, 'alvorada2']]);
  drawPier8(fb, t, { lut, sprLut: lut, island: seg(t, K.island0, K.island1) });
  const ui = f => {
    const hideK = seg(t, K.hide8, K.hide8 + .25), dx = -Math.round(130 * ease.io(hideK));
    if (t >= t0 + .25 && hideK < 1) {
      const x = 10 + dx, y = 82, w = 112, h = 32, s = win(f, x, y, w, h, 'night');
      report('chip1', 'ARQUIVO 01', text(f, 'ARQUIVO 01', x + 9, y + 7, C.white, s.sh));
      const on = t > SY.parte && (Math.floor(t * 7.5) & 1);
      report('chip2', 'SALVO: AMANHÃ', text(f, 'SALVO: AMANHÃ', x + 9, y + 18, on ? C.cyan3 : C.cyan, s.sh));
    }
    if (t >= SY.termine - .55 && hideK < 1) {
      const x = 10 + dx, y = 118, w = 112, h = 30, s = win(f, x, y, w, h, 'night');
      report('rad8', '♪ RÁDIO CORAL FM', text(f, '♪ RÁDIO CORAL FM', x + 9, y + 7, C.white, s.sh));
      report('rad8v', 'VOZ: MARINA VAZ', text(f, 'VOZ: MARINA VAZ', x + 9, y + 17, C.cyan, s.sh));
      const live = t < SY.amanhecer + 1.2 || (t > SY.voz - .1 && t < SY.voz + .1);
      const nb = Math.floor(t * 6) % 4; for (let i = 0; i < 4; i++) f.rect(x + w - 26 + i * 5, y + 12 - ((live && i === nb) ? 7 : 2), 3, (live && i === nb) ? 7 : 2, C.cyan2);
    }
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- composição ----------
const SCENES = { s01, s02, s03, s04, s05, s06, s07, s08 };
function compose(t) {
  REG.list = [];
  const sc = sceneOf(t), L = SCENES[sc.id](t);
  const fb = L.fb;
  // transições: mosaico (peak = troca de cena) e o redemoinho de encontro entre s04 e s05
  for (const p of PEAK) if (t >= p - .3 && t < p + .35) { const k = seg(t, p - .3, p + .35), tri = 1 - Math.abs(2 * k - 1), bl = [1, 2, 4, 8, 16][Math.min(4, Math.floor(tri * 5.2))]; mosaic(fb, bl); }
  if (t >= SWIRL[0] && t < SWIRL[1]) swirl(fb, seg(t, SWIRL[0], SWIRL[1]));
  else if (t >= SWIRL[1] && t < SWIRL[2]) swirl(fb, 1 - seg(t, SWIRL[1], SWIRL[2]));
  L.ui(fb);
  if (L.hud && !(t >= SWIRL[0] && t < SWIRL[2] && false)) {
    const dy = sc.id === 's01' ? -Math.round(24 * (1 - ease.o(seg(t, .3, .6)))) : 0;
    const clock = CLOCKS[sc.id], cyanClock = sc.id === 's05' && false;
    hud(fb, { t, dy, clock, clockCol: L.clockCol ?? C.white, secrets: secretsAt(t), secretFlash: flashOf(SEC, t), attn: attnAt(t), attnFlash: flashOf(ATT, t) });
  }
  if (sc.id === 's07') talks.filter(x => x.id === 'beto').forEach(tk => talk(fb, portrait('beto', { talk: t > tk.t0 + .1 && t < tk.t0 + 1.2 && (Math.floor(t * 8) & 1), blink: (Math.floor(t * 2.3) % 9 === 0) }), tk.name, tk.str, t, tk.t0, tk.t1, { skin: 'night' }));
  const cue = dlgCue(t);
  if (cue) dialog(fb, cue, t, L.skin, cue.id === 's08m' ? C.cyan : null);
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
  hudAt: Object.fromEntries([8, 20, 33, 44, 56].map(t => [t, { secrets: secretsAt(t), attn: attnAt(t), clock: CLOCKS[sceneOf(t).id] }])),
  talks: talks.map(x => ({ id: x.id, t0: x.t0, t1: x.t1, y: 80, h: 44 })),
  textsAt: Object.fromEntries([4.9, 11.6, 17.9, 25.6, 32.2, 36.9, 44.3, 53.5, 56.0].map(t => [t, window.TEXTS(t).map(x => x.text)])),
});
window.READY = true;
