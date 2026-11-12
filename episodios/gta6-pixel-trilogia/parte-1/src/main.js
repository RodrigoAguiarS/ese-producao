// Diretor da Parte 1 — "O Cartucho Impossível". render(t) é função pura do tempo; EV alimenta o áudio; TEXTS alimenta o readcheck.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, C, W, H, makeLUTs, present, mosaic, expandInto, applyLUT, seg, ease, bayer, mulberry, mod } from './shared/px.js';
import { text, measure, wrapPx } from './shared/font.js';
import { REG, report, win, dialog, hand, hud, sysWin, DLG } from './shared/ui.js';
import { person, car } from './shared/sprites.js';
import { drawRoom, drawRoomBack, cartridge, tvStatic, ledClock, BACK_TV, TV } from './scenes/room.js';
import { drawTitleBg, drawTitle, drawBootFail } from './scenes/title.js';
import { drawMap } from './scenes/map.js';
import { drawDrive, drawKiosk, drawPier, drawFarol, saveSpot } from './scenes/world.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const T = await (await fetch('timeline.json')).json();
const OUT = await (await fetch('outro.json')).json();
const LUT = makeLUTs();
const SY = T.sync, CUES = T.cues, SC = Object.fromEntries(T.scenes.map(s => [s.id, s]));
const outro = await EseOutro.mount({ total: T.duration, config: OUT, voiceEnd: Math.max(...CUES.map(c => c.speech_end)) });

// ---------- tempos-chave (absolutos), todos derivados da voz medida ----------
const K = {
  pickA: SY.garoto - .35, pickB: SY.garoto + .75,
  insOpen: SY.etiqueta - .2, insClose: SY.noite + .5,
  blowA: SY.sopra, blowB: SY.sopra + .65,
  push: SY.sopra + .7, clack: SY.sopra + 1.0, power: SY.sopra + 1.15, fail0: SY.sopra + 1.35, fail1: SY.sopra + 1.75,
  flash: SY.liga + .0, expand0: SY.liga + .05, expand1: SY.liga + .55, titleIn1: SY.liga + .95,
  x1: SY.porto + .65, x1b: SY.porto + 1.35,            // título -> mapa (pico = 1,0 s depois do início da fala de s03)
  mapPan0: SY.porto + 1.45, mapPan1: SY.carros + 1.5,
  x2: [SY.carros + 1.5 + .0, SY.carros + 2.15],        // mapa -> rua
  x3: [SC.s05.t0 - .3, SC.s05.t0 + .35], x4: [SC.s06.t0 - .3, SC.s06.t0 + .3], x5: [SC.s07.t0 - .3, SC.s07.t0 + .3],
  x6: [SY.salvar + .65, SY.salvar + 1.25], x7: [SC.s08.t0 - .4, SC.s08.t0 + .4],
};
const PEAK = { x1: (K.x1 + K.x1b) / 2, x2: (K.x2[0] + K.x2[1]) / 2, x3: (K.x3[0] + K.x3[1]) / 2, x4: (K.x4[0] + K.x4[1]) / 2, x5: (K.x5[0] + K.x5[1]) / 2, x6: (K.x6[0] + K.x6[1]) / 2, x7: (K.x7[0] + K.x7[1]) / 2 };
const lutSteps = [[0, 'dia'], [SY.megabytes, 'tarde'], [SY.cidade + .8, 'poente']];

// ---------- eventos de áudio ----------
const EV = [];
const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
ev(K.pickA, 'rustle'); ev(K.pickB, 'cart-lift'); ev(K.insOpen, 'ui-open'); ev(K.insClose, 'ui-close');
ev(K.blowA, 'blow'); ev(K.clack, 'clack'); ev(K.power, 'switch'); ev(K.power + .05, 'static', { dur: K.fail0 - K.power });
ev(K.fail0, 'boot-glitch', { dur: K.fail1 - K.fail0 }); ev(K.fail1, 'buzz'); ev(K.flash - .05, 'title-jingle'); ev(K.expand0, 'whoosh');
Object.entries(PEAK).forEach(([k, p]) => { if (k !== 'x6') ev(p, 'whoosh', { mosaic: true }); });   // x6 cai dentro do silêncio real
ev(PEAK.x1, 'theme-in');
ev(SC.s04.t0 + .1, 'engine-on'); ev(SY.dirige - 6.9, 'honk'); ev(SY.cartuchos + .9, 'ui-open'); ev(SY.megabytes - .15, 'ui-open'); ev(SY.cidade + .0, 'overflow'); ev(SY.cidade + .6, 'overflow');
const kioskT = SC.s05.t0;
ev(kioskT + 1.05, 'brake'); ev(kioskT + 1.6, 'step'); ev(kioskT + 1.9, 'step'); ev(SY.aceita - .2, 'ui-open');
const mis = { move1: SY.aceita + .55, move2: SY.aceita + 1.15, press: SY.aceita + 1.55 };
ev(mis.move1, 'cursor'); ev(mis.move2, 'cursor'); ev(mis.press, 'select'); ev(mis.press + .15, 'fanfare');
ev(SC.s06.t0 + .45, 'glitch'); ev(SY.relogio, 'glitch'); ev(SY.quarto - .1, 'ui-open'); ev(SY.pescador + .2, 'creak'); ev(SY.pescador + .55, 'heartbeat'); ev(SY.tela + .05, 'heartbeat'); ev(SY.tela + .12, 'gasp');
for (let i = 0; i < 3; i++) ev(SC.s07.t0 + .15 + i * .26, 'step');
ev(SY.farol + .35, 'tilt');
const FILE_T = SY.arquivo + .25;
ev(FILE_T - .05, 'ui-open'); ev(SY.amanha - .1, 'cyan-glitch'); ev(SY.amanha + .6, 'cursor'); ev(SY.amanha + 1.3, 'select'); ev(SY.amanha + 1.32, 'denied');
const COLL = [SY.segredo + .0, SY.segredo + .9, SY.parte + 0.0, SY.procurar - .1];
COLL.forEach(c => ev(c, 'bit-drop'));
ev(SY.entraria - .2, 'dominant');
[...outro.events()].forEach(e => EV.push(e));

// ---------- helpers de cena ----------
const dlgCue = t => CUES.find(c => c.display === 'subtitle' && c.id !== 's08c' && t >= c.t0 && t < c.t1);
function lutName(t) { let n = 'dia'; for (const [tt, name] of lutSteps) if (t >= tt) n = name; return n; }
function lutAt(t) { let n = 'dia'; for (const [tt, name] of lutSteps) if (t >= tt) n = name; return LUT[n]; }
function pip(fb, x, y, w, h, title) { win(fb, x, y, w, h, 'night'); }
function emote(fb, x, y, ch, t) { const b = Math.floor(t * 8) % 2; fb.rect(x, y + b, 9, 9, C.ink); fb.rect(x + 1, y + 1 + b, 7, 7, C.white); fb.px(x + 4, y + 9 + b, C.ink); fb.px(x + 4, y + 8 + b, C.white); text(fb, ch, x + 3, y + 1 + b, C.red, null); }

// ---------- as cenas ----------
function sceneRoom(fb, t) {
  const betoOpt = { x: 114, y: 170, flip: true, opt: {} };
  const o = { t, beto: betoOpt, tv: 'static', k: .8, tvLight: [7, 4, 2] };
  // cena 1: TV com estática; Beto pega o cartucho da caixa
  const pick = seg(t, K.pickA, K.pickB);
  if (t >= K.pickA) { betoOpt.holdCart = { x: Math.round(136 + (100 - 136) * ease.o(pick)), y: Math.round(131 + 9 * ease.io(pick)) }; o.boxItem = false; }
  if (t >= K.pickB + .9) betoOpt.holdCart = { x: 94 + (Math.floor(t * 2) & 1), y: 134 };
  if (t >= K.blowA) betoOpt.holdCart = { x: 96, y: 143 + (Math.floor(t * 8) & 1) };
  if (t >= K.blowB && t < K.push) betoOpt.holdCart = { x: 94, y: 142 };
  if (t >= K.push) { const k = ease.io(seg(t, K.push, K.clack)); betoOpt.holdCart = { x: Math.round(94 - 28 * k), y: Math.round(142 + 8 * k) }; }
  if (t >= K.clack) { betoOpt.holdCart = null; o.cartInConsole = true; }
  // TV: estática até a energia; falha de boot; preto
  if (t < K.power) o.tv = 'static';
  else if (t < K.fail0) o.tv = 'static';
  else if (t < K.fail1) o.tv = (f, x, y, w, h) => drawBootFail(f, x, y, w, h, t, 1);
  else o.tv = 'off';
  if (t < K.power) { o.tvLight = [7, 4, 2]; }
  if (t >= K.clack && t < K.power) o.tv = 'off';
  if (t >= K.power && t < K.fail0) o.tvLight = [8, 5, 3];
  if (t >= K.fail1 - .02 && t < K.flash) { o.tvLight = [2, 1, 0]; }
  drawRoom(fb, o);
  // puffs do assopro
  if (t >= K.blowA && t < K.blowB + .3) { const r = mulberry(4); for (let i = 0; i < 9; i++) { const k = seg(t, K.blowA + i * .04, K.blowA + .55 + i * .04); if (k > 0 && k < 1) fb.px(Math.round(88 - k * 22 - r() * 6), Math.round(132 + (r() - .5) * 8 - k * 4), i % 2 ? C.white : C.silver); } }
  // insert: cartucho (miniatura expande por mosaico) — só com a etiqueta
  if (t >= K.insOpen && t < K.insClose + .3) {
    const k = ease.o(seg(t, K.insOpen, K.insOpen + .35)), kc = 1 - ease.o(seg(t, K.insClose, K.insClose + .3));
    const kk = Math.min(k, kc);
    const wf = new FB(180, 320, 0), x0 = 22, y0 = 66, w0 = 136, h0 = 98;
    win(wf, x0, y0, w0, h0, 'warm');
    bigCartridge(wf, x0 + 20, y0 + 10, t);
    const from = { x: 36, y: 138, w: 12, h: 12 };
    const to = { x: x0, y: y0, w: w0, h: h0 };
    const e = kk, rr = { x: Math.round(from.x + (to.x - from.x) * e), y: Math.round(from.y + (to.y - from.y) * e), w: Math.max(4, Math.round(from.w + (to.w - from.w) * e)), h: Math.max(4, Math.round(from.h + (to.h - from.h) * e)) };
    const tmp = new FB(rr.w, rr.h);
    for (let j = 0; j < rr.h; j++) for (let i = 0; i < rr.w; i++) tmp.d[j * rr.w + i] = wf.get(x0 + Math.floor(i * w0 / rr.w), y0 + Math.floor(j * h0 / rr.h));
    const b = Math.max(1, Math.round(9 * (1 - kk)) + 1); if (b > 1 && kk < .98) mosaic(tmp, b);
    for (let j = 0; j < rr.h; j++) for (let i = 0; i < rr.w; i++) fb.px(rr.x + i, rr.y + j, tmp.d[j * rr.w + i]);
    if (kk > .98) { /* textos completos */ report('label1', 'NÃO JOGUE', { x0: x0 + 40, y0: y0 + 38, x1: x0 + 90, y1: y0 + 48 }); report('label2', 'À NOITE', { x0: x0 + 44, y0: y0 + 52, x1: x0 + 86, y1: y0 + 62 }); }
  }
}
function bigCartridge(fb, x, y, t) {   // cartucho grande (insert): corpo cinza, etiqueta escrita à caneta, adesivo coral
  fb.rect(x, y + 4, 96, 80, C.ink); fb.rect(x + 2, y + 6, 92, 76, C.steel); fb.rect(x + 4, y + 8, 88, 3, C.silver);
  fb.rect(x + 8, y, 80, 6, C.slate); fb.rect(x + 6, y + 2, 84, 2, C.steel);
  for (let i = 0; i < 6; i++) fb.rect(x + 8 + i * 4, y + 14, 2, 6, C.slate);
  for (let i = 0; i < 6; i++) fb.rect(x + 64 + i * 4, y + 14, 2, 6, C.slate);
  fb.rect(x + 12, y + 28, 72, 40, C.sand); fb.rect(x + 12, y + 28, 72, 1, C.white); fb.rect(x + 12, y + 66, 72, 2, C.tan);
  fb.rect(x + 12, y + 28, 2, 40, C.white); fb.line(x + 12, y + 60, x + 84, y + 58, C.tan);
  fb.disc(x + 78, y + 34, 6, C.coral2); fb.disc(x + 77, y + 33, 5, C.coral); fb.px(x + 75, y + 31, C.coral3); fb.px(x + 76, y + 31, C.coral3);
  text(fb, 'NÃO JOGUE', x + 20, y + 40, C.ink, null); text(fb, 'À NOITE', x + 24, y + 54, C.ink, null);
  fb.rect(x + 20, y + 71, 56, 8, C.dbrown); for (let i = 0; i < 12; i++) fb.rect(x + 22 + i * 4, y + 72, 2, 6, C.gold);
}

function sceneTitle(fb, t) {
  drawTitleBg(fb, t);
  const k = seg(t, K.expand1, K.titleIn1);
  drawTitle(fb, t, k, t > K.titleIn1 - .1);
}

function sceneMap(fb, t) {
  const cam = Math.round(270 * ease.io(seg(t, K.mapPan0, K.mapPan1)));
  drawMap(fb, cam, t);
  const b1 = 'FAROL', b2 = 'PRAIA DO SOL';
  if (t < PEAK.x1 + 1.95) sysWin(fb, b1, 14, 70, 152, 'blue', C.yellow, 'ban1');
  else sysWin(fb, b2, 14, 70, 152, 'blue', C.yellow, 'ban2');
}

function sceneDrive(fb, t) {
  const u = t - SC.s04.t0 + 0.1, v0 = 42, v1 = 96, dur = 8.5;
  const scroll = v0 * u + .5 * (v1 - v0) / dur * u * u;
  const stage = lutName(t); drawDrive(fb, t, { scroll, lut: null, sky: stage === 'dia' ? 'dia' : stage });
  if (stage !== 'dia') applyLUT(fb, 0, 0, 180, 320, LUT[stage === 'tarde' ? 'tarde' : 'poente']);
  // HUD
  const hk = ease.o(seg(t, SC.s04.t0 + .4, SC.s04.t0 + .7));
  if (t > SC.s04.t0 + .4) hudAt(fb, '16:20', null, Math.round(-20 * (1 - hk)));
  // janela do rádio, depois ROM
  const radA = SC.s04.t0 + .85, radB = SY.megabytes - .3;
  if (t >= radA && t < radB) { const k = ease.o(seg(t, radA, radA + .25)); const y = 70 - Math.round(16 * (1 - k)); const s = win(fb, 14, y, 152, 17, 'blue'); const str = '♪ RÁDIO CORAL FM'; report('radio', str, text(fb, str, 24, y + 5, C.white, s.sh)); const nb = Math.floor(t * 5) % 4; for (let i = 0; i < 4; i++) fb.rect(140 + i * 4, y + 12 - (i === nb ? 6 : 3), 2, i === nb ? 6 : 3, C.gold); }
  if (t >= SY.megabytes - .2) romWindow(fb, t);
}
function hudAt(fb, clock, col, dy = 0) { hud(fb, { clock, clockCol: col ?? C.white, dy }); }
function romWindow(fb, t) {
  const t0 = SY.megabytes - .2;
  const k = ease.o(seg(t, t0, t0 + .25)); const y = 70 - Math.round(20 * (1 - k));
  const over = seg(t, SY.cidade, SY.cidade + 1.6);
  const shake = t > SY.cidade && t < SY.cidade + .5 ? Math.round([3, -2, 3, -1, 2, -1, 1, 0][Math.floor((t - SY.cidade) * 15) % 8]) : 0;
  const x = 12 + shake;
  const s = win(fb, x, y, 156, 58, 'blue');
  const l1 = 'ROM MÁXIMA: 6 MB';
  report('rom1', l1, text(fb, l1, x + 9, y + 7, C.white, s.sh));
  fb.rect(x + 9, y + 18, 138, 8, C.ink); fb.rect(x + 10, y + 19, 136, 6, C.nslate);
  const f1 = Math.round(136 * ease.o(seg(t, t0 + .2, t0 + 1.0))); fb.rect(x + 10, y + 19, f1, 6, C.green); fb.rect(x + 10, y + 19, f1, 2, C.mgreen === 0 ? C.green : C.yellow === 0 ? C.green : C.green);
  fb.rect(x + 10, y + 21, f1, 4, C.mgreen); fb.rect(x + 10, y + 19, f1, 2, C.green);
  if (t >= SY.cidade) {
    const l2 = 'PORTO CORAL';
    report('rom2', l2, text(fb, l2, x + 9, y + 32, C.white, s.sh));
    fb.rect(x + 9, y + 43, 138, 8, C.ink); fb.rect(x + 10, y + 44, 136, 6, C.nslate);
    const w = Math.round(136 * Math.min(1, over * 1.2)); fb.rect(x + 10, y + 44, w, 6, C.cyan); fb.rect(x + 10, y + 44, w, 2, C.cyan3);
    if (over > .8) { const ex = Math.round((over - .8) / .2 * 40); fb.rect(x + 146, y + 44, Math.min(26, ex), 6, C.cyan); fb.rect(x + 146, y + 44, Math.min(26, ex), 2, C.cyan3); }
    const r = mulberry(Math.floor(t * 15)); if (over > .3) for (let i = 0; i < 14; i++) fb.px(x + 100 + Math.floor(r() * 80), y + 38 + Math.floor(r() * 18), r() > .5 ? C.cyan : C.cyan3);
    if (t >= SY.cidade + .65) report('rom3', '???', text(fb, '???', x + 106, y + 32, C.cyan, C.ink));
  }
}

function sceneKiosk(fb, t) {
  const u = t - SC.s05.t0;
  const arrive = ease.o(seg(t, kioskT + .15, kioskT + 1.15)), carX = Math.round(-52 + 64 * arrive);
  const tt = t - 0; drawKiosk(fb, t, { tt: u, noCida: false, cidaWave: t > kioskT + .5 && t < kioskT + 2.2 });
  applyLUT(fb, 0, 0, 180, 320, LUT.poente);
  // carro e Beto
  fb.blit(car('brisa', { f: Math.floor(t * 12) % 4 }), carX, 152, false, LUT.poente);
  if (t < kioskT + 1.15) fb.blit(person('beto', { pose: 'car' }), carX + 1, 123, false, LUT.poente);
  const step = ease.io(seg(t, kioskT + 1.4, kioskT + 2.6));
  const bx = Math.round(40 + 18 * step), walking = t >= kioskT + 1.4 && t < kioskT + 2.6;
  if (t >= kioskT + 1.15) fb.blit(person('beto', walking ? { pose: 'walk', f: Math.floor(t * 10) % 4 } : { pose: 'stand', breath: Math.floor(t * 1.6) & 1 }), bx, 134 + 0, false, LUT.poente);
  // HUD e janela de missão
  hud(fb, { clock: '17:55' });
  const wk = SY.aceita - .25;
  if (t >= wk) {
    const k = ease.o(seg(t, wk, wk + .3)), y = 68 - Math.round(24 * (1 - k)), x = 12;
    const press = t >= mis.press, shake = 0;
    const s = win(fb, x, y, 156, 58, 'blue');
    report('m1', 'MISSÃO NOVA', text(fb, 'MISSÃO NOVA', x + 9, y + 7, C.yellow, s.sh));
    report('m2', 'ENTREGAR O PACOTE', text(fb, 'ENTREGAR O PACOTE', x + 9, y + 19, C.white, s.sh));
    report('m3', 'NO FAROL', text(fb, 'NO FAROL', x + 9, y + 29, C.white, s.sh));
    const optA = x + 24, optB = x + 96, oy = y + 43;
    report('m4', 'ACEITAR', text(fb, 'ACEITAR', optA, oy, press && (Math.floor(t * 12) & 1) ? C.yellow : C.white, s.sh));
    report('m5', 'RECUSAR', text(fb, 'RECUSAR', optB, oy, C.steel, s.sh));
    const onB = t >= mis.move1 && t < mis.move2, still = onB || (t >= mis.move2 && t < mis.press);
    hand(fb, (onB ? optB : optA) - 11, oy, t, still);
    if (press) { const kk = seg(t, mis.press, mis.press + .5); if (kk < 1) for (let i = 0; i < 6; i++) fb.px(optA + 14 + Math.round(Math.cos(i) * kk * 18), oy + 3 + Math.round(Math.sin(i * 1.7) * kk * 8), C.yellow); }
  }
  if (t >= mis.press + .1 && t < mis.press + 1.0) emote(fb, bx + 10, 122, '!', t);
}

function scenePier(fb, t) {
  const u = t - SC.s06.t0;
  const front = t >= SY.pescador + .3, cyanEyes = t >= SY.tela;
  drawPier(fb, t, { lut: LUT.luar, spriteLut: LUT.lit, tonicoFront: front, cyanEyes, betoX: 40 });
  // glitch do relógio na HUD, ciano; mesma hora do quarto
  hud(fb, { clock: '21:47', clockCol: C.cyan });
  if (t >= SY.relogio && t < SY.relogio + .35) { const r = mulberry(Math.floor(t * 30)); for (let i = 0; i < 14; i++) fb.hl(12 + Math.floor(r() * 150), 46 + Math.floor(r() * 18), 3 + Math.floor(r() * 10), r() > .5 ? C.cyan : C.cyan2); }
  // janela-miniatura (quarto): relógio de parede, quadro ciano
  const pa = SY.quarto - .1, pb = SY.tela + .5;
  if (t >= pa && t < pb) {
    const k = ease.o(seg(t, pa, pa + .3));
    const w = 64, h = 74, x = 14, y = 72 - Math.round(20 * (1 - k));
    win(fb, x, y, w, h, 'night'); fb.rect(x + 4, y + 4, w - 8, h - 8, C.nslate);
    for (let i = 4; i < w - 4; i += 12) fb.rect(x + i, y + 4, 6, h - 8, C.night);
    const cx = x + 32, cy = y + 28; fb.disc(cx, cy, 15, C.ink); fb.disc(cx, cy, 14, C.sand); fb.disc(cx, cy, 12, C.white);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; fb.px(cx + Math.round(Math.sin(a) * 10), cy - Math.round(Math.cos(a) * 10), i % 3 ? C.steel : C.ink); }
    fb.line(cx, cy, cx - 5, cy - 6, C.ink); fb.line(cx, cy, cx - 9, cy - 3, C.ink); fb.px(cx, cy, C.red);
    frameCyan(fb, x, y, w, h, t);
    report('pipclock', '21:47', text(fb, '21:47', x + 20, y + h - 17, C.cyan, C.ink));
  }
  if (t >= SY.tela + .0 && t < SY.tela + 1.2) emote(fb, 48, 112, '!', t);
}
function frameCyan(fb, x, y, w, h, t) { const b = (Math.floor(t * 7.5) & 1); fb.frame(x - 1, y - 1, w + 2, h + 2, C.cyan); fb.frame(x - 2, y - 2, w + 4, h + 4, b ? C.cyan2 : C.cyan3); }

function sceneFarolTop(fb, t) {          // base -> inclinação para cima (inteiros)
  const camBase = 300, camTop = 0, k = ease.io(seg(t, SY.farol + .3, SY.salvar + .55));
  const cam = Math.round(camBase + (camTop - camBase) * k);
  drawFarol(fb, cam, t, { lut: LUT.luar });
  // Beto caminha até a torre antes da inclinação
  const wk = seg(t, SC.s07.t0, SY.farol + .3);
  if (cam >= 270) { const bx = Math.round(10 + 62 * ease.io(wk)); fb.blit(person('beto', wk < 1 ? { pose: 'walk', f: Math.floor(t * 10) % 4 } : { pose: 'stand', breath: 0 }), bx, 466 - cam - 42 + 0, false, LUT.lit); }
  hud(fb, { clock: '23:10' });
}
function sceneFarolSave(fb, t) {
  drawFarol(fb, 300, t, { lut: LUT.luar });
  const bx = 52;
  fb.blit(person('beto', { pose: 'stand', breath: Math.floor(t * 1.6) & 1 }), bx, 466 - 300 - 42, false, LUT.lit);
  saveSpot(fb, 134, 150, t);
  hud(fb, { clock: '23:10' });
  const w0 = FILE_T;
  if (t >= w0) {
    const k = ease.o(seg(t, w0, w0 + .3)); const y = 64 - Math.round(24 * (1 - k));
    const shake = (t >= SY.amanha + 1.32 && t < SY.amanha + 1.32 + .55) ? [3, -2, 3, -1, 2, -1, 1, 0][Math.floor((t - SY.amanha - 1.32) * 15) % 8] : 0;
    const x = 10 + shake, w = 160;
    const s = win(fb, x, y, w, 58, 'blue');
    // arquivo 01 (já existe, não pode ser sobrescrito)
    fb.rect(x + 8, y + 6, w - 16, 28, C.night); fb.frame(x + 8, y + 6, w - 16, 28, C.slate);
    report('f1', 'ARQUIVO 01 BETO 100%', text(fb, 'ARQUIVO 01 BETO 100%', x + 12, y + 11, C.white, C.ink));
    const flash = (t >= SY.amanha - .15 && t < SY.amanha + .55 && (Math.floor(t * 15) & 1)) ? C.cyan3 : C.cyan;
    report('f2', 'SALVO: AMANHÃ', text(fb, 'SALVO: AMANHÃ', x + 12, y + 22, flash, C.ink));
    if (t >= SY.amanha - .15 && t < SY.amanha + .7) { const r = mulberry(Math.floor(t * 15)); for (let i = 0; i < 16; i++) fb.px(x + 12 + Math.floor(r() * 120), y + 17 + Math.floor(r() * 18), r() > .5 ? C.cyan : C.cyan3); }
    // arquivo 02 (livre)
    fb.rect(x + 8, y + 37, w - 16, 15, C.night); fb.frame(x + 8, y + 37, w - 16, 15, C.slate);
    report('f4', 'ARQUIVO 02 NOVO ARQUIVO', text(fb, 'ARQUIVO 02 NOVO ARQUIVO', x + 12, y + 41, C.steel, C.ink));
    // cursor: começa no 02, sobe para o 01, hesita e tenta selecionar
    const toOne = ease.io(seg(t, SY.amanha + .6, SY.amanha + .95));
    const hy = Math.round(y + 41 + (y + 17 - (y + 41)) * toOne);
    const still = t >= SY.amanha + .95 || t < w0 + .4;
    hand(fb, x + w - 19, hy, t, still);
  }
}

function sceneRoomBack(fb, t) {
  const v = BACK_TV;
  const savedReg = REG.list; REG.list = [];
  const farolFrame = new FB(); sceneFarolSave(farolFrame, K.x7[0] - .2);
  REG.list = savedReg;
  // TV mostra a última imagem do farol em miniatura (amostrada), com brilho ciano que respira
  const tvFn = (f, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) f.px(x + i, y + j, farolFrame.get(Math.floor(i * 180 / w), Math.floor(j * 320 / h * .55 + 20))); };
  const sp = .6 + .4 * (Math.floor(t * 3) & 1);
  drawRoomBack(fb, { t, tv: tvFn, spill: sp, bx: 90, by: 188 });
  return farolFrame;
}

// ---------- composição ----------
function layer(t) {
  const skin = { v: 'blue' };
  const fb = new FB();
  if (t < PEAK.x1) {
    if (t < K.expand0) { sceneRoom(fb, t); skin.v = 'warm'; }
    else if (t < K.expand1) { sceneRoom(fb, t); const content = new FB(); sceneTitleStatic(content, t); const r = expandInto(fb, content, { x: TV.sx, y: TV.sy, w: TV.sw, h: TV.sh }, seg(t, K.expand0, K.expand1)); skin.v = 'warm'; }
    else sceneTitle(fb, t);
    if (t < K.expand1 && t >= K.expand0) skin.v = 'warm';
    if (t >= K.expand1) skin.v = 'blue';
    return { fb, skin: skin.v };
  }
  if (t < PEAK.x2) { sceneMap(fb, t); return { fb, skin: 'blue' }; }
  if (t < PEAK.x3) { sceneDrive(fb, t); return { fb, skin: 'blue' }; }
  if (t < PEAK.x4) { sceneKiosk(fb, t); return { fb, skin: 'blue' }; }
  if (t < PEAK.x5) { scenePier(fb, t); return { fb, skin: 'night' }; }
  if (t < PEAK.x6) { sceneFarolTop(fb, t); return { fb, skin: 'night' }; }
  if (t < PEAK.x7) { sceneFarolSave(fb, t); return { fb, skin: 'night' }; }
  sceneRoomBack(fb, t);
  // colapso por degraus de paleta
  let n = 'dia'; if (t >= COLL[3]) n = 'faded'; else if (t >= COLL[2]) n = 'colapso3'; else if (t >= COLL[1]) n = 'colapso2'; else if (t >= COLL[0]) n = 'colapso1';
  if (n !== 'dia') applyLUT(fb, 0, 0, 180, 320, LUT[n]);
  // mensagem de sistema
  if (t >= SY.parte - .2 && t < SY.parte + 2.55) { sysWin(fb, 'PARTE 2', 14, 66, 152, 'night', C.yellow, 'p2a'); sysWin(fb, 'A CIDADE DOS SEGREDOS', 14, 86, 152, 'night', C.white, 'p2b'); }
  return { fb, skin: 'warm' };
}
function sceneTitleStatic(fb, t) { drawTitleBg(fb, t); drawTitle(fb, t, 1, true); REG.list = REG.list.filter(r => !r.id.startsWith('title-')); }

function compose(t) {
  REG.list = [];
  let { fb, skin } = layer(t);
  // transições por mosaico (pico = troca de cena, já resolvido por layer())
  const X = [[K.x1, K.x1b], K.x2, K.x3, K.x4, K.x5, K.x6];
  for (const [a, b] of X) if (t >= a && t < b) { const k = seg(t, a, b), tri = 1 - Math.abs(2 * k - 1), bl = [1, 2, 4, 8, 16][Math.min(4, Math.floor(tri * 5.2))]; mosaic(fb, bl); }
  // shrink: farol -> miniatura na TV do quarto (zoom por mosaico invertido)
  if (t >= K.x7[0] && t < PEAK.x7) { /* entrada ao quarto: fecha por mosaico */ const k = seg(t, K.x7[0], PEAK.x7); mosaic(fb, [1, 2, 4, 8, 16][Math.min(4, Math.floor(k * 5.2))]); }
  if (t >= PEAK.x7 && t < K.x7[1]) { const k = seg(t, PEAK.x7, K.x7[1]); mosaic(fb, [16, 8, 4, 2, 1][Math.min(4, Math.floor(k * 5.2))]); }
  const cue = dlgCue(t);
  const drawn = cue ? dialog(fb, cue, t, skin) : null;
  return fb;
}

const finalLUT = LUT.dia;
window.DUR = T.duration;
window.EV = EV;
window.OUTRO_LAYOUT = outro.layout();
window.render = t => { const fb = compose(t); present(fb, finalLUT, ctx); outro.render(t); };
window.TEXTS = t => { compose(t); return [...REG.list, ...outro.texts(t)]; };
window.PAGE_INFO = () => ({
  outro: outro.info(),
  native: { w: W, h: H, scale: 6 },
  palette: 36,
  subtitles: CUES.filter(c => c.display === 'subtitle').map(c => { const lines = wrapPx(c.text.toUpperCase(), DLG.w - 18); const bh = Math.max(36, lines.length * 10 + 14);
    return { id: c.id, lines: lines.length, x0: DLG.x * 6, x1: (DLG.x + DLG.w) * 6, y0: DLG.y * 6, y1: (DLG.y + bh) * 6, boxShown: c.id !== 's08c' }; }),
  textsAt: Object.fromEntries([53.5, 36.5, 46.5, 55.5].map(t => [t, window.TEXTS(t).map(x => x.text)])),
});
window.READY = true;
