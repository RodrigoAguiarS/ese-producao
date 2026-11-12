// Diretor da Missão 04 — "Traição na Cidade". render(t) é função pura do tempo; EV alimenta o áudio; TEXTS alimenta o readcheck.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, C, W, H, makeLUTs, present, mosaic, expandInto, applyLUT, seg, ease, bayer, mulberry, mod } from './shared/px.js';
import { text, measure, wrapPx } from './shared/font.js';
import { REG, report, reportFull, win, dialog, hand, hudM, voiceWin, DLG } from './shared/ui.js';
import { person, car } from './shared/sprites.js';
import { portrait, device, gun, secCam } from './shared/extra.js';
import { drawOrla, LANE } from './scenes/orla.js';
import { drawFarol3, saveSpot, GROUND } from './scenes/farol3.js';
import { drawCity, topCar, crate, smoke, sparks, headlights, pathAt, a16, barricade, CRATE_D, V2C, V as VC } from './scenes/chase.js';
import { drawGarage, FLOOR as GF, GL, GR, EXIT_X, BRISA_X, TAXI_X, STAIR_X } from './scenes/garage.js';
import { drawTerminal, drawSkyline, SCR } from './scenes/finale.js';
import { coast } from './scenes/map.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const T = await (await fetch('timeline.json')).json();
const OUT = await (await fetch('outro.json')).json();
const LUT = makeLUTs();
const SY = T.sync, CUES = T.cues, S = Object.fromEntries(T.scenes.map(s => [s.id, s])), CUE = Object.fromEntries(CUES.map(c => [c.id, c]));
const outro = await EseOutro.mount({ total: T.duration, config: OUT, voiceEnd: Math.max(...CUES.map(c => c.speech_end)) });

const CLOCKS = { s01: '23:40', s02: '23:41', s03: '23:44', s04: '23:46', s05: '23:48', s06: '23:50', s07: '23:53', s08: '23:56' };
const sceneOf = t => T.scenes.find(s => t >= s.t0 && t < s.t1) || T.scenes[T.scenes.length - 1];
const lu = (sid, t) => t - S[sid].t0;
const OBJ = { s01: ['OBJETIVO: ACHAR ZECA'], s02: ['OBJETIVO: IR À GARAGEM'], s03: ['OBJETIVO: VER ZECA'], s04: ['ARMADILHA!', C.hotred, true], s05: ['FUJA DOS AGENTES!', C.hotred, true], s06: ['DESPISTE OS CARROS', C.hotred, true], s07: ['OBJETIVO: LER DADOS'], s08: ['OBJETIVO: ???', C.cyan, false] };

// ---------- tempos-chave ----------
const CAM34 = 190;                                                  // câmera travada da cena 4 (fim do travelling da cena 3)
const K = { alert0: .5, camTurn: 1.8, silence0: CUE.s08h.speech_end + .01, msg0: CUE.s08m.t0 - .1, msg1: CUE.s08q.t0 - .04, zoom0: S.s07.t0 + .5, zoom1: S.s07.t0 + 1.3 };
K.silence1 = K.silence0 + .6;
const PEAK = [S.s02.t0, S.s03.t0, S.s06.t0, S.s07.t0, S.s08.t0];
const SHAKES = [[S.s04.t0 + .4, 3], [S.s05.t0 + 3.55, 3]];
// as duas batidas da perseguição (barricada e van), em tempo absoluto
const crash1 = S.s06.t0 + (CRATE_D + 36 - 10) / VC, crash2 = S.s06.t0 + (V2C + 72 - 10) / VC;
SHAKES.push([crash1, 2], [crash2, 2]);

// ---------- eventos de áudio ----------
const EV = [];
const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
PEAK.forEach(p => ev(p, 'whoosh', { mosaic: true }));
{ const t0 = S.s01.t0; ev(t0 + K.alert0, 'ui-open'); ev(t0 + K.alert0 + .1, 'device'); ev(t0 + K.camTurn, 'servo'); ev(t0 + 2.1, 'alert'); for (let i = 0; i < 4; i++) ev(t0 + 3.5 + i * .27, 'step'); ev(t0 + 4.9, 'door'); ev(t0 + 5.3, 'drive', { dur: .7, rev: 1 }); }
{ const t0 = S.s02.t0; ev(t0 + .05, 'ring'); ev(t0 + .7, 'ring'); ev(t0 + .3, 'drive', { dur: 6.7, rev: 0 }); ev(t0 + .28, 'click'); ev(t0 + .35, 'ui-open'); ev(t0 + 2.2, 'ui-open'); ev(t0 + 5.6, 'honk'); }
{ const t0 = S.s03.t0; ev(t0 + .1, 'drive', { dur: 1.3, rev: 0 }); ev(t0 + .9, 'gate', { dur: 1.4 }); ev(t0 + 1.4, 'brake'); ev(t0 + 1.5, 'door'); for (let i = 0; i < 6; i++) ev(t0 + 1.9 + i * .27, 'step'); ev(t0 + 3.7, 'alert'); ev(t0 + 4.3, 'gate', { dur: 2.1 }); }
{ const t0 = S.s04.t0; ev(t0 + .38, 'cock'); ev(t0 + .5, 'cock'); ev(t0 + .6, 'cock'); ev(t0 + .4, 'thud'); for (let i = 0; i < 5; i++) ev(t0 + .3 + i * .22, 'step2'); ev(t0 + .55, 'alert'); ev(t0 + CUE.s04v.t0 - S.s04.t0 - .1, 'sting'); ev(t0 + CUE.s04v.t0 - S.s04.t0, 'cyan-glitch'); ev(t0 + 5.0, 'gate', { dur: 2.8 }); ev(t0 + 7.2, 'alert'); }
{ const t0 = S.s05.t0; for (let i = 0; i < 5; i++) ev(t0 + .08 + i * .2, 'step'); ev(t0 + .45, 'hop'); ev(t0 + .6, 'pickup'); ev(t0 + .85, 'hop'); ev(t0 + 1.0, 'breath'); ev(t0 + 1.12, 'door'); ev(t0 + 1.25, 'screech'); ev(t0 + 1.3, 'drive', { dur: 4.3, rev: 1 }); ev(t0 + .5, 'shot'); ev(t0 + .9, 'shot'); ev(t0 + 1.5, 'shot'); ev(t0 + 3.2, 'honk'); ev(t0 + 3.55, 'slam'); }
{ const t0 = S.s06.t0; ev(t0 + .02, 'drive', { dur: 6.2, rev: 1 }); [184, 312, 504, 632].forEach(d => ev(t0 + (d - 10) / VC - .25, 'screech')); ev(crash1, 'crash'); ev(crash1 + .05, 'alert'); ev(crash2, 'crash'); ev(t0 + (V2C - 10) / VC - .2, 'honk'); }
{ const t0 = S.s07.t0; ev(t0 + .02, 'drive', { dur: 1.4, rev: 0 }); ev(K.zoom0, 'whoosh'); ev(K.zoom0 + .05, 'cyan-glitch'); ev(K.zoom1, 'device'); for (let i = 0; i < 3; i++) ev(K.zoom1 + .3 + i * .7, 'beep'); }
{ ev(S.s08.t0 + .4, 'step'); ev(S.s08.t0 + .67, 'step'); ev(S.s08.t0 + .94, 'step'); ev(K.silence0, 'silence', { dur: .6 }); ev(K.msg0, 'buzz'); ev(K.msg0 + .1, 'ui-open'); ev(K.msg0 + .15, 'cyan-glitch'); ev(CUE.s08q.t0, 'cyan-glitch'); }
[...outro.events()].forEach(e => EV.push(e));

// ---------- helpers ----------
const dlgCue = t => CUES.find(c => c.display === 'subtitle' && c.id !== 's08c' && t >= c.t0 && t < c.t1);
function emote(fb, x, y, ch, t, col = C.red) { const b = Math.floor(t * 8) % 2; fb.rect(x, y + b, 9, 9, C.ink); fb.rect(x + 1, y + 1 + b, 7, 7, C.white); fb.px(x + 4, y + 9 + b, C.ink); fb.px(x + 4, y + 8 + b, C.white); text(fb, ch, x + 3, y + 1 + b, col, null); }
const walkF = t => Math.floor(t * 10) % 4;
function shake(fb) { for (const [t0, a] of SHAKES) { /* aplicado em compose */ } }
function shaken(fb, t) {
  for (const [t0, a] of SHAKES) if (t >= t0 && t < t0 + .27) { const f = Math.floor((t - t0) * 30), amp = [a, a, a - 1, a - 1, Math.max(1, a - 2), 1, 1, 0][Math.min(7, f)]; const dx = (f & 1 ? -1 : 1) * amp, dy = (f & 2 ? 1 : -1) * (amp >> 1); const src = fb.copy(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fb.d[y * W + x] = src.get(Math.min(W - 1, Math.max(0, x - dx)), Math.min(H - 1, Math.max(0, y - dy))); return; }
}
const withGun = (fb, x, y, flip, shoot, t) => {          // x,y = origem do sprite do agente; o braço sai do ombro e a pistola fica NA MÃO
  const d = flip ? -1 : 1, bx = x + 21, sx = bx + d * 2, sy = y + 26, hx = bx + d * 9, hy = y + 31;
  fb.line(sx, sy - 1, hx, hy - 1, C.steel); fb.line(sx, sy, hx, hy, C.slate); fb.line(sx, sy + 1, hx, hy + 1, C.nslate);
  fb.rect(hx - 1, hy - 1, 3, 3, C.skin);                                                                  // a mão
  fb.blit(gun(), flip ? hx - 8 : hx - 2, hy - 3, flip, null);
  if (shoot && (Math.floor(t * 12) & 1)) { const mx = hx + d * 9; fb.rect(flip ? mx - 3 : mx, hy - 2, 4, 3, C.yellow); fb.px(flip ? mx - 4 : mx + 4, hy - 1, C.white); }
};

// ---------- cena 1: a sentença (Farol à noite, quadro fixo; câmera de segurança) ----------
function s01(t) {
  const fb = new FB(), u = lu('s01', t);
  drawFarol3(fb, GROUND - 172, t, { dawn: false, lut: LUT.luar });
  saveSpot(fb, 140, 160, t, 1);
  // poste com câmera de segurança que vira para Beto
  fb.rect(160, 134, 3, 32, C.slate); fb.rect(160, 134, 1, 32, C.silver);
  const ca = u < K.camTurn ? 2 : u < K.camTurn + .2 ? 1 : 0; fb.blit(secCam(ca), 150 - (ca === 0 ? 2 : 0), 124, true, null); if (Math.floor(t * 3) & 1) fb.px(153, 129, C.red);
  // Beto relê o dispositivo; depois caminha até o Brisa estacionado e arranca
  const walk = seg(u, 3.4, 4.6), bx = 44 + 62 * ease.io(walk), inCar = u >= 4.9, bxCar = 64 + (u > 5.3 ? 120 * Math.pow((u - 5.3) / .7, 2) : 0);
  fb.blit(car('brisa'), Math.round(inCar ? bxCar : 64), 172 - 21, false, LUT.lit);
  if (inCar) fb.blit(person('beto', { pose: 'car' }), Math.round(bxCar) + 1, 172 - 21 - 29, false, LUT.lit);
  else { const walking = walk > 0 && walk < 1; fb.blit(person('beto', walking ? { pose: 'walk', f: walkF(t) } : { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), Math.round(bx) - 21, 173 - 44, !walking && u > 2.2 && u < 3.3 ? true : false, LUT.lit);
    if (u < 3.4 && u > .2) { fb.blit(device(true), Math.round(bx) + 6, 173 - 26, false, null); if (Math.floor(t * 7.5) & 1) fb.px(Math.round(bx) + 12, 173 - 28, C.cyan3); } }
  if (u > 2.1 && u < 3.2) emote(fb, 36, 173 - 58, '!', t);
  const ui = f => {
    if (u < K.alert0) return;
    const slide = Math.round(12 * (1 - ease.o(seg(u, K.alert0, K.alert0 + .25)))), y = 80 - slide, s = win(f, 10, y, 160, 44, 'night');
    report('al-t', 'PREVISÃO 003', text(f, 'PREVISÃO 003', 19, y + 7, C.cyan, s.sh)); report('al-a', 'ALVO SERÁ ELIMINADO.', text(f, 'ALVO SERÁ ELIMINADO.', 19, y + 19, C.white, s.sh));
    report('al-m', 'MISSÃO 04 · 00:04', text(f, 'MISSÃO 04 - 00:04', 19, y + 31, C.hotred, s.sh));
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 2: a mensagem (rolagem lateral pela orla, Brisa, ligação de Zeca, minimapa) ----------
const ROUTE = [[44, 74], [58, 92], [74, 118], [96, 150], [112, 182], [118, 206]];
function routePt(p) { const L = []; let tot = 0; for (let i = 1; i < ROUTE.length; i++) { const d = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); L.push(d); tot += d; } let a = p * tot; for (let i = 0; i < L.length; i++) { if (a <= L[i] || i === L.length - 1) { const f = Math.min(1, a / L[i]); return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * f, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * f]; } a -= L[i]; } }
function miniRoute(fb, t, x, y, w, h, p) {
  const s = win(fb, x, y, w, h, 'night'), sc = .2, X = wx => x + 6 + Math.round((wx - 30) * sc * 1.2), Y = wy => y + 4 + Math.round((wy - 56) * sc * 1.15);
  for (let j = 0; j < h - 8; j++) { const wy = 56 + j / (sc * 1.15), cxm = coast(wy); for (let i = 0; i < w - 8; i++) { const wx = 30 + i / (sc * 1.2); fb.px(x + 4 + i, y + 4 + j, wx < cxm - 2 ? C.blue : wx < cxm + 12 ? C.tan : C.mgreen); } }
  fb.disc(X(38), Y(70), 2, C.white); fb.px(X(38), Y(70), C.red);                                               // Farol
  fb.rect(X(112), Y(200), 12, 7, C.silver);                                                                    // Centro Velho
  const N = 60; for (let i = 0; i <= N * p; i++) { const [rx, ry] = routePt(i / N); if ((i >> 1) % 2 === 0) fb.px(X(rx), Y(ry), C.white); }
  const [bx, by] = routePt(Math.min(1, p)); fb.rect(X(bx) - 2, Y(by) - 2, 5, 5, C.ink); fb.rect(X(bx) - 1, Y(by) - 1, 3, 3, C.coral);
  const [dx, dy] = ROUTE[ROUTE.length - 1]; if (Math.floor(t * 4) & 1) fb.frame(X(dx) - 4, Y(dy) - 4, 9, 9, C.yellow);
  report('mapP', 'P', text(fb, 'P', X(dx) + 5, Y(dy) - 3, C.yellow, C.ink));
}
function s02(t) {
  const fb = new FB(), u = lu('s02', t), cam = 78 * u;
  drawOrla(fb, t, { cam, lut: LUT.noite });
  const wx = x => Math.round(x - cam);
  [['taxi', 260, -52], ['pastel', 640, -60]].forEach(([k, x0, v]) => { const x = wx(x0 + v * u); if (x > -50 && x < 190) fb.blit(car(k, { f: Math.floor(t * 8) % 4 }), x, LANE.A - 21, true, LUT.lit); });
  [['van', 300, 30], ['taxi', 520, 55]].forEach(([k, x0, v]) => { const x = wx(x0 + v * u); if (x > -50 && x < 190) fb.blit(car(k, { f: Math.floor(t * 8) % 4 }), x, LANE.B - 21, false, LUT.lit); });
  const by = LANE.B - 21 + (Math.floor(t * 7.5) & 1 ? 1 : 0);
  fb.blit(car('brisa', { f: Math.floor(t * 14) % 4 }), 24, by, false, LUT.lit); fb.blit(person('beto', { pose: 'car' }), 25, by - 29, false, LUT.lit);
  fb.blit(device(true), 56, by - 12, false, null);
  for (let i = 0; i < 4; i++) { const yy = by + 2 + i * 3, xx = 20 - ((Math.floor(t * 30) * 3 + i * 7) % 18); fb.hl(xx, yy, 5, C.white); }
  const ui = f => {
    const talking = t > CUE.s02v.t0 && t < CUE.s02v.speech_end;
    voiceWin(f, t, S.s02.t0 + .3, CUE.s02v.t1, portrait('zeca', { talk: talking && (Math.floor(t * 8) & 1), blink: Math.floor(t * 2.1) % 9 === 0 }), 'ZECA', 'TELEFONE', C.silver, 'zv');
    if (u > 2.1) miniRoute(f, t, 124, 128, 46, 44, ease.io(seg(u, 2.1, 7.0)));
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cenas 3 a 5: o estacionamento subterrâneo ----------
const gateGR = (sid, u) => sid === 's03' ? .25 * ease.io(seg(u, 4.3, 6.45)) : sid === 's04' ? .25 + .3 * seg(u, 0, 7.95) : 0;
const GRCLOSE = { s03: u => .25 * ease.io(seg(u, 4.3, 6.45)), s04: u => .25 + .3 * seg(u, 0, 7.95), s05: u => u < 3.5 ? .55 + .07 * seg(u, 0, 3.5) : .62 + .38 * ease.o(seg(u, 3.5, 3.9)) };
function garageBase(fb, t, cam, sid, u, gl) {
  drawGarage(fb, t, { cam, lut: LUT.noite, dim: LUT.noite, flick: true, gl, gr: GRCLOSE[sid](u) });
  const wx = x => Math.round(x - cam);
  fb.blit(car('taxi'), wx(TAXI_X + 12), GF - 21, false, LUT.lit);
  return wx;
}
function agent(fb, i, x, flip, t, o = {}) { fb.blit(person('corvo' + (1 + i % 3), o.run ? { pose: 'walk', f: (walkF(t) + i) % 4 } : { pose: 'stand', breath: Math.floor(t * 1.5 + i) & 1 }), Math.round(x) - 21, GF + 1 + (o.dy || 0) - 44, flip, LUT.lit); if (o.gun !== false) withGun(fb, Math.round(x) - 21, GF + 1 + (o.dy || 0) - 44, flip, o.shoot, t); }
function s03(t) {
  const fb = new FB(), u = lu('s03', t);
  const bxCar = u < 1.3 ? -52 + (BRISA_X + 52) * ease.o(u / 1.3) : BRISA_X, out = u >= 1.5;
  const walk = seg(u, 1.9, 3.5), bx = out ? 150 + 140 * ease.io(walk) : 0, bxx = 290;
  const cam = Math.round(Math.max(0, Math.min(CAM34, (out ? bx : BRISA_X + 20) - 100)) * (u > 1.6 ? 1 : 0));
  const gl = ease.io(seg(u, .9, 2.3)), wx = garageBase(fb, t, cam, 's03', u, gl);
  fb.blit(car('brisa', { f: u < 1.3 ? Math.floor(t * 14) % 4 : 0 }), wx(bxCar), GF - 21, false, LUT.lit);
  if (!out) fb.blit(person('beto', { pose: 'car' }), wx(bxCar) + 1, GF - 21 - 29, false, LUT.lit);
  else { const hop = u < 1.8 ? -Math.round(Math.sin(seg(u, 1.5, 1.8) * Math.PI) * 6) : 0, walking = walk > 0 && walk < 1; fb.blit(person('beto', walking ? { pose: 'walk', f: walkF(t) } : { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), wx(bx) - 21, GF + 1 - 44 + hop, false, LUT.lit); }
  // Zeca espera ao lado do táxi: acena e depois fica de braços cruzados (parado)
  fb.blit(person('zeca', u > 2.2 && u < 3.1 ? { pose: 'wave' } : { pose: 'stand', breath: Math.floor(t * 1.4) & 1 }), wx(324) - 21, GF + 1 - 44, true, LUT.lit);
  if (u > 3.6 && u < 4.6) emote(fb, wx(bxx) - 4, GF - 58, '?', t);
  return { fb, skin: 'night', ui: f => {}, hud: true };
}
const TH = [[250, true, 0], [262, false, 0], [395, true, 0], [412, true, 0], [268, false, 0]];
function s04(t) {
  const fb = new FB(), u = lu('s04', t), cam = CAM34, wx = garageBase(fb, t, cam, 's04', u, 1);
  fb.blit(car('brisa'), wx(BRISA_X), GF - 21, false, LUT.lit);
  const bx = u < 7.3 ? 290 : 290 - 130 * (u - 7.3), flipB = (u > 1.1 && u < 1.7) ? true : (u > 1.7 && u < 2.2) ? false : u > 7.3;
  // agentes: um sai da porta da escada (x 278), um corre da esquerda, dois vêm de trás do táxi, um da direita; todos de arma em punho
  const A = [{ x: u < .9 ? 278 : 278 - 42 * ease.o(seg(u, .9, 1.6)), st: .35, flip: false }, { x: -10 + cam + 80 * ease.o(seg(u, .45, 1.1)), st: .45, flip: false },
    { x: 410 - 20 * ease.o(seg(u, .5, 1.1)), st: .5, flip: true }, { x: 428 - 18 * ease.o(seg(u, .6, 1.3)), st: .6, flip: true }, { x: 196 + 18 * ease.o(seg(u, .7, 1.4)) + (u > 6 ? 14 * seg(u, 6, 7.3) : 0), st: .7, flip: false, dy: 4 }];
  A.forEach((a, i) => { if (u < a.st) return; const mv = u < a.st + 1.0 || (i === 4 && u > 6), x = i === 0 && u < .9 ? a.x : a.x + (i === 0 ? 0 : 0); agent(fb, i, wx(x), a.flip, t, { run: mv, dy: a.dy || 0, shoot: false }); });
  fb.blit(person('beto', { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), wx(bx) - 21, GF + 1 - 44, flipB, LUT.lit);
  const zFront = u > .8; fb.blit(person('zeca', { pose: 'stand', head: zFront ? 'front' : 'side', cyanEyes: u > CUE.s04v.t0 - S.s04.t0 }), wx(324) - 21, GF + 1 - 44, true, LUT.lit);
  if (u > .55 && u < 1.5) emote(fb, wx(290) - 4, GF - 58, '!', t);
  if (u > 4.0 && u < 5.0) emote(fb, wx(290) - 4, GF - 58, '...', t, C.steel);
  const ui = f => { const t0 = CUE.s04v.t0 - .05; voiceWin(f, t, t0, CUE.s04b.t0 + .55, portrait('zeca', { talk: t > CUE.s04v.t0 && t < CUE.s04v.speech_end && (Math.floor(t * 8) & 1), cyanEyes: true }), 'ZECA', 'AGENTE DO ORÁCULO', C.hotred, 'zt'); };
  return { fb, skin: 'night', ui, hud: true };
}
function s05(t) {
  const fb = new FB(), u = lu('s05', t);
  const run = u < 1.05, bxRun = 275 - 145 * seg(u, 0, 1.03), d1 = Math.max(0, u - 1.3), bxCar = BRISA_X + 200 * (d1 - (1 - Math.exp(-d1 * 1.8)) / 1.8), inCar = u >= 1.1;
  const target = inCar ? bxCar + 20 : bxRun, cam = Math.round(Math.max(0, CAM34 + (Math.min(Math.max(0, target - 100), 400) - CAM34) * ease.io(seg(u, 0, .9)))) * (u < .9 ? 1 : 1);
  const camF = u < .9 ? Math.round(CAM34 + (Math.max(0, bxRun - 100) - CAM34) * ease.io(seg(u, 0, .9))) : Math.round(Math.max(0, Math.min(430, (inCar ? bxCar + 20 : bxRun) - 100)));
  const wx = garageBase(fb, t, camF, 's05', u, 1);
  if (!inCar) fb.blit(car('brisa'), wx(BRISA_X), GF - 21, false, LUT.lit);
  // obstáculos: barril e carrinho; Beto salta os dois e pega o dispositivo caído
  fb.rect(wx(212), GF - 14, 12, 15, C.rust); fb.rect(wx(212), GF - 14, 12, 2, C.orange); fb.rect(wx(212), GF - 7, 12, 1, C.crimson);
  fb.rect(wx(170), GF - 10, 20, 8, C.steel); fb.rect(wx(170), GF - 10, 20, 2, C.silver); fb.disc(wx(174), GF - 2, 2, C.ink); fb.disc(wx(186), GF - 2, 2, C.ink);
  if (u < .62) { fb.blit(device(true), wx(198) - 7, GF - 11, false, null); if (Math.floor(t * 9) & 1) { fb.px(wx(198) - 8, GF - 14, C.cyan3); fb.px(wx(198) + 8, GF - 12, C.white); } }
  if (!inCar) { const hop = (u > .35 && u < .6) ? -Math.round(Math.sin(seg(u, .35, .6) * Math.PI) * 10) : (u > .8 && u < 1.05) ? -Math.round(Math.sin(seg(u, .8, 1.05) * Math.PI) * 9) : 0;
    fb.blit(person('beto', run ? { pose: 'walk', f: walkF(t) } : { pose: 'stand' }), wx(bxRun) - 21, GF + 1 - 44 + hop, true, LUT.lit); if (u > .6) fb.blit(device(true), wx(bxRun) - 14, GF - 26 + hop, false, null); }
  else { const by = GF - 21 - (u < 1.3 ? Math.round(Math.sin(seg(u, 1.1, 1.3) * Math.PI) * 5) : 0); fb.blit(car('brisa', { f: Math.floor(t * 14) % 4 }), wx(bxCar), by, false, LUT.lit); fb.blit(person('beto', { pose: 'car' }), wx(bxCar) + 1, by - 29, false, LUT.lit); if (u > 1.3) { for (let i = 0; i < 4; i++) fb.hl(wx(bxCar) - 6 - ((Math.floor(t * 30) * 3 + i * 7) % 18), by + 2 + i * 3, 5, C.white); } }
  // Zeca fica ao lado do táxi; agentes correm atrás de Beto e atiram nos pilares (faíscas), sem acertá-lo
  fb.blit(person('zeca', { pose: 'stand', head: 'front', cyanEyes: true }), wx(324) - 21, GF + 1 - 44, true, LUT.lit);
  [[0, 300, true], [1, 322, true], [2, 262, false]].forEach(([i, x0, fl]) => { const ax = x0 - (i === 2 ? -1 : 1) * 110 * Math.min(u, 2.2) * (i === 2 ? -.6 : 1); const x = i === 2 ? 262 - 80 * Math.min(u, 1.4) : 300 + i * 20 - 120 * Math.min(u, 1.9); if (x > -30) agent(fb, i, wx(x), i !== 2 ? true : true, t, { run: u < 2.2, shoot: u < 2.0 && (Math.floor(t * 8) % 3 === i % 3) }); });
  for (const sx of [.5, .9, 1.5]) if (u > sx && u < sx + .18) { const px = wx(150) - 8 + Math.round((u - sx) * 20); fb.px(px, GF - 40, C.yellow); fb.px(px + 1, GF - 41, C.white); fb.px(px - 2, GF - 38, C.yellow); }
  const ui = f => {};
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 6: perseguição vista de cima (barricada e van) ----------
function s06(t) {
  const fb = new FB(), u = lu('s06', t), d = VC * u + 10, lag = [36, 72, 108 + Math.max(0, d - 580) * .8];
  const me = pathAt(d), off = d > CRATE_D - 50 && d < CRATE_D + 40 ? 11 * (.5 + .5 * Math.cos(Math.PI * (d - CRATE_D) / 45)) : 0;
  const bx = me.x + Math.cos(me.hd) * off, by = me.y + Math.sin(me.hd) * off, cx = Math.round(bx - 90), cy = Math.round(by - 112);
  drawCity(fb, t, { cx, cy, lut: LUT.noite });
  const bar = pathAt(CRATE_D); barricade(fb, bar.x, bar.y, cx, cy, bar.hd);
  // van que cruza o cruzamento (320, 512) de leste para oeste, depois de Beto
  const vt = S.s06.t0 + (V2C + 72 - 10) / VC, vx = 320 - 110 * (t - vt); const vanHit = t >= vt;
  if (!vanHit && vx < 560) topCar(fb, 'van', vx, 512, 12, cx, cy, LUT.lit);
  [[192, 650], [192, 420], [320, 470], [64, 400], [320, 300]].forEach(([x, y], i) => topCar(fb, i % 2 ? 'taxi' : 'pastel', x + (i % 2 ? 9 : -9), y, 0, cx, cy, LUT.lit));
  const hits = [[CRATE_D, crash1], [V2C, crash2]];
  [0, 1, 2].forEach(i => {
    const dI = d - lag[i];
    if (i < 2 && t >= hits[i][1]) { const pc = pathAt(hits[i][0]), dx = Math.sin(pc.hd), dy = -Math.cos(pc.hd), e = t - hits[i][1], run = 24 * (1 - Math.exp(-e * 3.2)), px = pc.x + dx * run, py = pc.y + dy * run, ang = a16(pc.hd) + Math.floor(Math.min(1, e * 1.3) * 11 * (1 - Math.exp(-e * 2)) * 1.6);
      topCar(fb, 'corvo', px, py, ang, cx, cy, LUT.lit); if (e < 1.4) sparks(fb, px, py, cx, cy, t); smoke(fb, px, py - 4, cx, cy, t, 7, C.steel); }
    else { const p = pathAt(dI); topCar(fb, 'corvo', p.x, p.y, a16(p.hd), cx, cy, LUT.lit); }
  });
  if (vanHit) { const e = t - vt, pc = pathAt(V2C), px = pc.x - 18 * (1 - Math.exp(-e * 3)), py = pc.y + 8 * (1 - Math.exp(-e * 3)); topCar(fb, 'van', px, py, 12 + Math.floor(Math.min(1, e) * 6), cx, cy, LUT.lit); }
  if (me.turning) smoke(fb, bx, by + 6, cx, cy, t, 5, C.white);
  topCar(fb, 'brisa', bx, by, a16(me.hd), cx, cy, LUT.lit);
  headlights(fb, bx, by, me.hd, cx, cy);
  [0, 1, 2].forEach(i => { const dI = d - lag[i]; if (i < 2 && t >= hits[i][1]) return; const p = pathAt(dI); headlights(fb, p.x, p.y, p.hd, cx, cy); });
  return { fb, skin: 'night', ui: f => {}, hud: true };
}

// ---------- cena 7: o terminal roubado (Beto dirigindo; zoom por mosaico na tela do dispositivo) ----------
function s07(t) {
  const fb = new FB(), u = lu('s07', t), cam = 70 * u + 400;
  drawOrla(fb, t, { cam, lut: LUT.luar });
  const wx = x => Math.round(x - cam);
  [['pastel', 560, -60]].forEach(([k, x0, v]) => { const x = wx(x0 + v * u + 160); if (x > -50 && x < 190) fb.blit(car(k), x, LANE.A - 21, true, LUT.lit); });
  const by = LANE.B - 21 + (Math.floor(t * 7.5) & 1 ? 1 : 0);
  fb.blit(car('brisa', { f: Math.floor(t * 14) % 4 }), 24, by, false, LUT.lit); fb.blit(person('beto', { pose: 'car' }), 25, by - 29, false, LUT.lit);
  fb.blit(device(true), SCR.x - 1, SCR.y - 1, false, null); if (Math.floor(t * 7.5) & 1) { fb.px(SCR.x - 3, SCR.y - 3, C.cyan3); fb.px(SCR.x + SCR.w + 2, SCR.y + SCR.h + 2, C.cyan3); }
  let L = { fb, skin: 'night', ui: f => {}, hud: true };
  if (t >= K.zoom0) { const content = new FB(); drawTerminal(content, t, { t0: K.zoom1, glitch: t < K.zoom1 + .6 }); const k = seg(t, K.zoom0, K.zoom1); if (k < 1) expandInto(fb, content, SCR, k); else fb.d.set(content.d); }
  return L;
}

// ---------- cena 8: o aviso final (vista de costas, Torre Meridiana ao fundo, mensagem de Zeca) ----------
function s08(t) {
  const fb = new FB(), u = lu('s08', t);
  drawSkyline(fb, t, { lut: LUT.luar });
  const walkU = seg(u, .3, 1.5), bx = -10 + 80 * ease.o(walkU), walking = walkU > 0 && walkU < 1;
  fb.blit(car('brisa'), -30, GF - 21 + 0, false, LUT.lit);
  fb.blit(person('beto', walking ? { pose: 'walk', f: walkF(t) } : (u < 1.5 ? { pose: 'stand' } : { pose: 'stand', head: 'back', breath: Math.floor(t * 1.4) & 1 }) ), Math.round(bx) - 21, GF + 1 - 44, false, LUT.lit);
  const vib = t >= K.msg0 && t < K.msg1; fb.blit(device(true), Math.round(bx) + 6 + (vib ? (Math.floor(t * 20) & 1) : 0), GF - 28, false, null);
  const ui = f => {
    if (t < K.msg0 || t >= K.msg1) return;
    const slide = Math.round(12 * (1 - ease.o(seg(t, K.msg0, K.msg0 + .22)))), y = 80 - slide, s = win(f, 10, y, 160, 54, 'night');
    f.rect(16, y + 6, 34, 34, C.cyan2); f.rect(17, y + 7, 32, 32, C.ink); f.blit(portrait('zeca', { talk: t > CUE.s08m.t0 && t < CUE.s08m.speech_end && (Math.floor(t * 8) & 1), cyanEyes: true }), 17, y + 7);
    report('mz-n', 'ZECA', text(f, 'ZECA', 56, y + 8, C.yellow, s.sh));
    ['VOCÊ NÃO PODE', 'VENCER. O SISTEMA', 'JÁ VIU O FINAL.'].forEach((ln, i) => { const shown = Math.floor(Math.max(0, t - K.msg0 - .12) * 30), a = [0, 14, 32][i], n = Math.min(ln.length, Math.max(0, shown - a)); if (n > 0) text(f, ln.slice(0, n), 56, y + 19 + i * 10, (Math.floor(t * 9) & 1) && n < ln.length ? C.cyan3 : C.cyan, s.sh); report('mz' + i, ln, { x0: 56, y0: y + 17 + i * 10, x1: 56 + measure(ln), y1: y + 27 + i * 10 }); });
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- composição ----------
const SCENES = { s01, s02, s03, s04, s05, s06, s07, s08 };
function compose(t) {
  REG.list = [];
  const sc = sceneOf(t), u = t - sc.t0, L = SCENES[sc.id](t), fb = L.fb;
  for (const p of PEAK) if (t >= p - .3 && t < p + .35) { const k = seg(t, p - .3, p + .35), tri = 1 - Math.abs(2 * k - 1), bl = [1, 2, 4, 8, 16][Math.min(4, Math.floor(tri * 5.2))]; mosaic(fb, bl); }
  shaken(fb, t);
  L.ui(fb);
  if (L.hud) { const [obj, col, alert] = OBJ[sc.id]; hudM(fb, { t, clock: CLOCKS[sc.id], obj, objCol: col, objAlert: alert, coins: '0120' }); }
  const cue = dlgCue(t);
  if (cue) dialog(fb, cue, t, L.skin, null);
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
  hudAt: Object.fromEntries([3, 9, 16, 24, 30, 36, 42, 55].map(t => [t, { clock: CLOCKS[sceneOf(t).id], obj: OBJ[sceneOf(t).id][0] }])),
  key: { K, CAM34, PEAK, crash1, crash2 },
  textsAt: Object.fromEntries([3, 10, 24, 41.5, 43.5, 50, 52].map(t => [t, window.TEXTS(t).map(x => x.text)])),
});
window.READY = true;
