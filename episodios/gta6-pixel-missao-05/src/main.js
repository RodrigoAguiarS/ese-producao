// Diretor da Missão 05 — "O Código do Destino" (final da temporada 1). render(t) é função pura do tempo; EV alimenta o áudio; TEXTS alimenta o readcheck.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, C, W, H, makeLUTs, present, mosaic, dissolve, bayer, seg, ease, mod } from './shared/px.js';
import { text, measure, wrapPx } from './shared/font.js';
import { REG, report, win, dialog, hudM, DLG } from './shared/ui.js';
import { person } from './shared/sprites.js';
import { portrait, device, gun } from './shared/extra.js';
import { truck } from './mission.js';
import { warehouse, train } from './world.js';
import { drawLot, openCase, drawPhoto } from './scenes/lot.js';
import { drawGarage } from './scenes/garage.js';
import { drawSkyline } from './scenes/finale.js';
import { hash, tx, drawTowerView, drawCorridor, laserSpan, laserCurtain, blastDoor, shutter, wallCam, drawArchive, drawObserverBack, drawObserverFront, drawOracleBg, drawCoreRoom, orb, tint, ALARM, GF } from './scenes/centro.js';
import { bridgeSide } from './mission.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const T = await (await fetch('timeline.json')).json();
const OUT = await (await fetch('outro.json')).json();
const LUT = makeLUTs();
const SY = T.sync, CUES = T.cues, S = Object.fromEntries(T.scenes.map(s => [s.id, s])), CUE = Object.fromEntries(CUES.map(c => [c.id, c]));
const outro = await EseOutro.mount({ total: T.duration, config: OUT, voiceEnd: Math.max(...CUES.map(c => c.speech_end)) });

const CLOCKS = { s01: '00:01', s02: '00:03', s03: '00:06', s04: '00:09', s05: '00:12', s06: '00:15', s07: '00:18', s08: '00:21', s09: '00:24', s10: '00:27' };
const sceneOf = t => T.scenes.find(s => t >= s.t0 && t < s.t1) || T.scenes[T.scenes.length - 1];
const lu = (sid, t) => t - S[sid].t0;
const OBJ = { s01: ['OBJETIVO: ENTRAR NA TORRE'], s02: ['OBJETIVO: INFILTRAR'], s03: ['OBJETIVO: LER O ARQUIVO'], s04: ['OBJETIVO: VER A GRAVAÇÃO'], s05: ['OBJETIVO: ENTENDER'], s06: ['OBJETIVO: VER A FOTO'],
  s07: ['FUJA DO CENTRO!', C.hotred, true], s08: ['OBJETIVO: ???', C.cyan, false], s09: ['OBJETIVO: DESLIGAR', C.cyan, false], s10: ['OBJETIVO: CUMPRIDO', C.green, false] };

// ---------- tempos-chave ----------
const U4 = { turn0: 2.6, turn1: 3.4, sweep0: 3.95, sweep1: 4.4, card: 5.0 };
const K = { sil4: CUE.s04a.speech_end + .12, sil9: SY.botao + .55 };
const PEAK = ['s02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10'].map(id => S[id].t0);
const FLASH9 = S.s09.t0 + .85;
const MON = [SY.maleta, SY.caminhao, SY.trem, SY.emboscada];

// Beto no corredor (cena 2): posição por trechos (mundo, px) e a pose
const B2 = [[1.15, 60], [1.8, 125], [2.4, 125], [2.9, 185], [3.55, 245], [4.2, 300], [4.55, 312], [5.05, 360], [6.4, 430]];
const pw = (K_, u) => { if (u <= K_[0][0]) return K_[0][1]; for (let i = 1; i < K_.length; i++) if (u <= K_[i][0]) { const [a, x0] = K_[i - 1], [b, x1] = K_[i]; return x0 + (x1 - x0) * (u - a) / (b - a); } return K_[K_.length - 1][1]; };
// Beto na fuga (cena 7)
const B7 = [[.4, 36], [1.85, 214], [2.3, 270], [3.0, 330], [3.9, 400], [4.25, 405], [4.7, 460], [5.3, 520], [6.0, 590]];

// ---------- eventos de áudio ----------
const EV = [];
const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
PEAK.forEach(p => ev(p, 'whoosh', { mosaic: true }));
{ const t0 = S.s01.t0; ev(t0 + .35, 'ui-open'); ev(t0 + .45, 'device'); ev(t0 + .2, 'hum', { dur: 3.3 }); for (let i = 0; i < 6; i++) ev(t0 + 3.55 + i * .27, 'step'); ev(t0 + 5.3, 'beep'); ev(t0 + 5.4, 'door'); }
{ const t0 = S.s02.t0; ev(t0 + .02, 'hum', { dur: 1.0 }); ev(t0 + 1.0, 'ding'); ev(t0 + 1.02, 'gate', { dur: .5 }); for (let i = 0; i < 7; i++) ev(t0 + 1.2 + i * .1 * 1.0 + i * .0, 'step'); ev(t0 + 2.0, 'alert'); ev(t0 + 2.02, 'servo'); for (let i = 0; i < 5; i++) ev(t0 + 2.45 + i * .11, 'step'); ev(t0 + 2.7, 'laser', { dur: 1.0 }); ev(t0 + 3.1, 'hop'); ev(t0 + 3.5, 'thud'); for (let i = 0; i < 5; i++) ev(t0 + 3.65 + i * .13, 'step'); ev(t0 + 4.0, 'gate', { dur: .8 }); ev(t0 + 4.9, 'ding'); for (let i = 0; i < 5; i++) ev(t0 + 5.1 + i * .27, 'step'); }
{ const t0 = S.s03.t0; ev(t0 + .5, 'ui-open'); MON.forEach((w, i) => { ev(w - .4, 'static', { dur: .4 }); ev(w, 'cyan-glitch'); ev(w + .02, 'beep'); }); ev(t0 + 1.94, 'beep'); }
{ const t0 = S.s04.t0; ev(t0 + .3, 'beep'); ev(t0 + U4.turn0, 'servo'); ev(K.sil4, 'silence', { dur: .6 }); ev(t0 + U4.sweep0, 'whoosh'); ev(t0 + U4.sweep1, 'sting'); ev(t0 + U4.sweep1 + .02, 'cyan-glitch'); ev(t0 + U4.card, 'ui-open'); ev(t0 + U4.card + .03, 'beep'); }
{ const t0 = S.s05.t0; ev(t0 + .3, 'ui-open'); ev(t0 + .5, 'beep'); ev(SY.futuro5 + .02, 'cyan-glitch'); ev(S.s05.t0 + 2.0, 'ui-open'); ev(t0 + 2.7, 'ui-open'); for (let i = 0; i < 4; i++) ev(t0 + 2.9 + i * .35, 'beep'); ev(t0 + 5.5, 'ui-open'); ev(t0 + 5.55, 'cyan-glitch'); ev(t0 + 6.5, 'beep'); }
{ const t0 = S.s06.t0; ev(t0 + .1, 'ui-open'); ev(t0 + .2, 'cyan-glitch'); for (let i = 0; i < 3; i++) ev(t0 + 1.0 + i * 1.1, 'beep'); ev(t0 + 3.3, 'cyan-glitch'); ev(t0 + 3.4, 'ui-open'); ev(t0 + 3.45, 'beep'); }
{ const t0 = S.s07.t0; ev(t0 + .2, 'siren', { dur: 6.0 }); for (let i = 0; i < 9; i++) ev(t0 + .45 + i * .16, 'step'); ev(t0 + 1.2, 'gate', { dur: 1.8 }); ev(t0 + 1.9, 'hop'); ev(t0 + 2.35, 'thud'); for (let i = 0; i < 5; i++) ev(t0 + 2.4 + i * .14, 'step'); [3.35, 3.5, 3.62].forEach(d => ev(t0 + d, 'shot')); ev(t0 + 3.5, 'gate', { dur: 1.0 }); ev(t0 + 4.3, 'hop'); ev(t0 + 4.7, 'thud'); ev(t0 + 5.1, 'gate', { dur: .6 }); for (let i = 0; i < 4; i++) ev(t0 + 5.2 + i * .15, 'step'); }
{ const t0 = S.s08.t0; ev(t0 + .4, 'buzz'); ev(t0 + .45, 'ui-open'); for (let i = 0; i < 9; i++) ev(t0 + 1.2 + i * .6, 'tick'); ev(t0 + 1.7, 'ui-open'); ev(t0 + 3.4, 'step'); }
{ const t0 = S.s09.t0; ev(S.s09.t0 + .5, 'breath'); ev(S.s09.t0 + .78, 'press'); ev(FLASH9, 'whoosh'); ev(FLASH9 + .02, 'cyan-glitch'); ev(K.sil9, 'silence', { dur: .62 }); ev(S.s09.t0 + 2.2, 'powerdown', { dur: 2.4 }); ev(S.s09.t0 + 4.05, 'cyan-glitch'); ev(S.s09.t0 + 4.1, 'ui-open'); ev(S.s09.t0 + 6.8, 'door'); for (let i = 0; i < 4; i++) ev(S.s09.t0 + 7.0 + i * .27, 'step'); }
{ const t0 = S.s10.t0; ev(t0 + .2, 'wind', { dur: 3 }); for (let i = 0; i < 5; i++) ev(t0 + .15 + i * .26, 'step'); ev(t0 + .5, 'ui-open'); ev(t0 + .55, 'beep'); ev(t0 + 5.3, 'ui-open'); }
[...outro.events()].forEach(e => EV.push(e));

// ---------- helpers ----------
const dlgCue = t => CUES.find(c => c.display === 'subtitle' && c.id !== 's10c' && t >= c.t0 && t < c.t1);
const walkF = t => Math.floor(t * 10) % 4;
function emote(fb, x, y, ch, t, col = C.red) { const b = Math.floor(t * 8) % 2; fb.rect(x, y + b, 9, 9, C.ink); fb.rect(x + 1, y + 1 + b, 7, 7, C.white); fb.px(x + 4, y + 9 + b, C.ink); fb.px(x + 4, y + 8 + b, C.white); text(fb, ch, x + 3, y + 1 + b, col, null); }
function typed(f, id, str, x, y, col, sh, t0, t) { const n = Math.min(str.length, Math.max(0, Math.floor((t - t0) * 34))); if (n > 0) text(f, str.slice(0, n), x, y, (Math.floor(t * 9) & 1) && n < str.length ? C.cyan3 : col, sh); report(id, str, { x0: x, y0: y - 2, x1: x + measure(str), y1: y + 8 }); }
const sweepMix = (A, B, k) => { const o = A.copy(), lv = Math.round(k * 17); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x, y) < lv) o.d[y * W + x] = B.d[y * W + x]; return o; };
const beto = (fb, x, gy, o, flip = false, lut = LUT.lit) => fb.blit(person('beto', o), Math.round(x) - 21, gy + 1 - 44, flip, lut);
const withGun = (fb, x, y, flip, shoot, t) => {          // x,y = origem do sprite do agente; o braço sai do ombro e a pistola fica NA MÃO
  const d = flip ? -1 : 1, bx = x + 21, sx = bx + d * 2, sy = y + 26, hx = bx + d * 9, hy = y + 31;
  fb.line(sx, sy - 1, hx, hy - 1, C.steel); fb.line(sx, sy, hx, hy, C.slate); fb.line(sx, sy + 1, hx, hy + 1, C.nslate);
  fb.rect(hx - 1, hy - 1, 3, 3, C.skin);
  fb.blit(gun(), flip ? hx - 8 : hx - 2, hy - 3, flip, null);
  if (shoot && (Math.floor(t * 12) & 1)) { const mx = hx + d * 9; fb.rect(flip ? mx - 3 : mx, hy - 2, 4, 3, C.yellow); fb.px(flip ? mx - 4 : mx + 4, hy - 1, C.white); }
};
const agent = (fb, i, x, gy, flip, t, o = {}) => { const bx = Math.round(x) - 21, by = gy + 1 - 44; fb.blit(person('corvo' + (1 + i % 3), o.run ? { pose: 'walk', f: (walkF(t) + i) % 4 } : { pose: 'stand', breath: Math.floor(t * 1.5 + i) & 1 }), bx, by, flip, LUT.lit); if (o.gun !== false) withGun(fb, bx, by, flip, o.shoot, t); };

// ---------- cena 1: a última missão (inclinação vertical em inteiros pela Torre Meridiana) ----------
function s01(t) {
  const fb = new FB(), u = lu('s01', t);
  const off = Math.round(160 * ease.io(seg(u, .2, 3.4)));
  drawTowerView(fb, t, off, { lut: LUT.luar, lights: 1, glow: 1 });
  const walk = seg(u, 3.5, 5.3), bx = 40 + 48 * ease.io(walk), gy = 333 - off;
  if (bx < 86) {
    const walking = walk > 0 && walk < 1;
    beto(fb, bx, gy, walking ? { pose: 'walk', f: walkF(t) } : { pose: 'stand', breath: Math.floor(t * 1.5) & 1 });
    if (u < 3.5 && gy < 330) { fb.blit(device(true), Math.round(bx) + 6, gy - 26, false, null); if (Math.floor(t * 7.5) & 1) fb.px(Math.round(bx) + 12, gy - 28, C.cyan3); }
  } else if (u < 5.9) { fb.rect(88, 300 - off, 4, 32, C.cyan3); }
  const ui = f => {
    const t0 = S.s01.t0 + .35; if (u < .35 || u > 4.9) return;
    const slide = Math.round(12 * (1 - ease.o(seg(u, .35, .6)))), y = 80 - slide, s = win(f, 10, y, 160, 44, 'night');
    typed(f, 'o1a', 'OBJETIVO FINAL:', 19, y + 8, C.yellow, s.sh, t0 + .05, t); typed(f, 'o1b', 'CENTRO ORÁCULO.', 19, y + 19, C.cyan, s.sh, t0 + .5, t); typed(f, 'o1c', 'TORRE MERIDIANA - SUBSOLO', 19, y + 30, C.white, s.sh, t0 + .95, t);
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 2: a infiltração (elevador, câmera, lasers e portas; rolagem lateral) ----------
function cabin(t, u) {
  const f = new FB();
  f.rect(0, 0, 180, 320, C.steel); f.dith(0, 0, 180, 320, C.slate, C.steel, 4); for (let x = 0; x < 180; x += 30) f.vl(x, 0, 320, C.slate);
  f.rect(30, 14, 120, 6, C.ink); f.rect(32, 15, 116, 4, C.white);
  const sh = (Math.floor(t * 12) % 7 === 0) ? 1 : 0;
  f.rect(34, 60 + sh, 112, 190, C.ink); const open = ease.io(seg(u, .82, 1.12));
  if (open > 0) { f.rect(36, 62 + sh, 108, 186, C.night); for (let y = 62; y < 248; y += 2) for (let x = 36; x < 144; x++) if (bayer(x, y) < 3 + open * 5) f.px(x, y + sh, C.cyan2); for (let i = 0; i < 8; i++) f.line(90, 120 + sh, 40 + i * 14, 248, C.cyan3); }
  const hw = Math.round(54 * (1 - open));
  if (hw > 0) { f.rect(36, 62 + sh, hw, 186, C.steel); f.rect(144 - hw, 62 + sh, hw, 186, C.steel); f.vl(36 + hw - 1, 62 + sh, 186, C.ink); f.vl(144 - hw, 62 + sh, 186, C.ink); for (let y = 70; y < 246; y += 22) { f.hl(36, y + sh, hw, C.slate); f.hl(144 - hw, y + sh, hw, C.slate); } }
  for (let i = 0; i < 4; i++) { const on = Math.floor(u * 3.6) === i; f.rect(154, 80 + i * 14, 8, 8, C.ink); f.rect(155, 81 + i * 14, 6, 6, on ? C.yellow : C.nslate); }
  f.rect(0, 250, 180, 70, C.slate); f.hl(0, 250, 180, C.silver); f.rect(10, 232, 160, 3, C.silver);
  f.blit(person('beto', { pose: 'stand', head: 'back', breath: Math.floor(t * 1.5) & 1 }), 90 - 21, 316 + 1 - 44 + sh, false, LUT.lit);
  return f;
}
function corridorShot(t, u) {
  const fb = new FB(), bx = pw(B2, u), cam = Math.max(0, Math.round(bx - 72));
  drawCorridor(fb, t, cam, { alarm: 0 });
  fb.rect(0, 0, 0, 0, 0);
  blastDoor(fb, t, cam, 316, ease.io(seg(u, 3.9, 4.55)));
  wallCam(fb, t, cam, 190, u < 2.0 ? 120 : bx);
  const lasOn = u > 2.7;
  laserSpan(fb, t, cam, 200, 236, GF - 7, lasOn);
  const walking = (u > 1.15 && u < 1.8) || (u > 2.4 && u < 4.55) || u > 5.05, hop = (u > 3.0 && u < 3.55) ? -Math.round(Math.sin(seg(u, 3.0, 3.55) * Math.PI) * 11) : 0;
  const x = pw(B2, u), frozen = u >= 1.8 && u <= 2.4;
  if (u >= 1.15) beto(fb, x - cam, GF + hop, walking ? { pose: 'walk', f: walkF(t) } : { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }, false);
  if (frozen && u > 2.0) emote(fb, Math.round(x - cam) - 4, GF - 58, '!', t);
  if (u > 4.5 && u < 5.3) for (let i = 0; i < 5; i++) fb.px(Math.round(316 - cam) + 8 + i * 4, 120 + ((i * 7 + Math.floor(t * 20)) % 40), C.cyan3);
  return fb;
}
function s02(t) {
  const u = lu('s02', t);
  let fb;
  if (u < 1.0) fb = cabin(t, u);
  else if (u < 1.22) fb = sweepMix(cabin(t, u), corridorShot(t, u), seg(u, 1.0, 1.22));
  else fb = corridorShot(t, u);
  const alarmBlink = u > 2.0 && u < 2.9 && (Math.floor(t * 8) & 1); if (alarmBlink) tint(fb, ALARM, .35);
  return { fb, skin: 'night', ui: f => { }, hud: true };
}

// ---------- cena 3: o arquivo das missões (quadro fixo; quatro monitores com os miniplanos) ----------
function miniLot(t) { const f = new FB(); drawLot(f, t, { lut: LUT.noite }); beto(f, 96 + Math.round(Math.sin(t * .8) * 4), 173, { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }, false); openCase(f, t, .95); return f; }
function miniBridge(t) { const f = new FB(); bridgeSide(f, t, t * 28, LUT.noite); const x = Math.round(mod(t * 38, 290) - 100); f.blit(truck(Math.floor(t * 14) % 4, 0), x, 124, false, LUT.lit); return f; }
function miniTrain(t) { const f = new FB(); warehouse(f, t, t * 40); const x = mod(t * 62, 330) - 110; train(f, x, 170, t, 0, 2); train(f, x - 84, 170, t, 1, 2); return f; }
function miniAmbush(t) {
  const f = new FB(), cam = 200; drawGarage(f, t, { cam, lut: LUT.noite, dim: LUT.noite, flick: true, gl: 1, gr: .55 });
  const wx = x => Math.round(x - cam), gy = 172;
  beto(f, wx(290), gy, { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }, false);
  f.blit(person('zeca', { pose: 'stand', head: 'front' }), wx(330) - 21, gy + 1 - 44, true, LUT.lit);
  [[236, false], [262, false], [352, true], [372, true]].forEach(([x, fl], i) => agent(f, i, wx(x), gy, fl, t, { shoot: false }));
  return f;
}
const MINI = [miniLot, miniBridge, miniTrain, miniAmbush];
function s03(t) {
  const fb = new FB(), u = lu('s03', t), t0 = S.s03.t0;
  const lit = MON.map(w => t < t0 + .5 ? 0 : t < w - .4 ? .05 : seg(t, w - .4, w + .02));
  drawArchive(fb, t, { lit, mini: MINI });
  beto(fb, 90, 316, { pose: 'stand', head: 'back', breath: Math.floor(t * 1.5) & 1 }, false);
  return { fb, skin: 'night', ui: f => { }, hud: true };
}

// ---------- cena 4: o rosto por trás das câmeras (mudança de ângulo: de costas → de frente) ----------
function s04(t) {
  const fb0 = new FB(), u = lu('s04', t), turn = ease.io(seg(u, U4.turn0, U4.turn1));
  drawObserverBack(fb0, t, u, turn);
  let fb = fb0;
  if (u >= U4.sweep0) { const fr = new FB(); drawObserverFront(fr, t, u, { eyes: u > U4.sweep1 + .3, talk: t > CUE.s04b.t0 && t < CUE.s04b.speech_end && (Math.floor(t * 8) & 1), breath: Math.floor(t * 1.4) & 1 }); fb = u >= U4.sweep1 ? fr : sweepMix(fb0, fr, seg(u, U4.sweep0, U4.sweep1)); }
  const ui = f => {
    if (u < U4.sweep0) {
      const g = (Math.floor(t * 2) & 1) ? C.red : C.crimson;
      f.rect(34, 94, 56, 22, C.ink); f.frame(34, 94, 56, 22, C.cyan2); f.px(38, 99, g); f.px(39, 99, g); f.px(38, 100, g); f.px(39, 100, g);
      tx(f, 'rec-a', 'GRAVAÇÃO', 44, 97, C.cyan3, C.ink); tx(f, 'rec-b', 'ANTIGA', 44, 106, C.cyan, C.ink);
    } else if (u >= U4.card) {
      const slide = Math.round(10 * (1 - ease.o(seg(u, U4.card, U4.card + .22)))), y = 130 + slide, s = win(f, 10, y, 160, 42, 'night');
      tx(f, 'zid-a', 'ZECA', 19, y + 8, C.white, s.sh); tx(f, 'zid-b', 'SUPERVISOR DO EXPERIMENTO.', 19, y + 19, (Math.floor(t * 7.5) & 1) ? C.cyan3 : C.cyan, s.sh); tx(f, 'zid-c', 'FUNÇÃO: GANHAR CONFIANÇA', 19, y + 30, C.gold, s.sh);
    }
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 5: a verdade sobre o Oráculo (quadro fixo; diagrama no terço) ----------
function icon(f, kind, x, y, t) {
  if (kind === 'dados') { f.ell(x + 4, y + 2, 4, 2, C.cyan2); f.rect(x, y + 2, 9, 5, C.cyan2); f.ell(x + 4, y + 7, 4, 2, C.cyan2); f.hl(x, y + 4, 9, C.night); f.ell(x + 4, y + 1, 4, 2, C.cyan3); }
  else if (kind === 'cam') { f.rect(x, y + 1, 9, 6, C.steel); f.rect(x + 1, y + 2, 7, 4, C.ink); f.px(x + 6, y + 4, (Math.floor(t * 4) & 1) ? C.red : C.crimson); f.rect(x + 2, y + 7, 5, 2, C.slate); }
  else { f.rect(x + 2, y, 5, 5, C.skin); f.rect(x + 2, y, 5, 2, C.ink); f.rect(x, y + 5, 9, 5, C.ink); f.px(x + 4, y + 6, C.red); f.px(x + 4, y + 7, C.red); }
}
function arrow(f, x0, y0, x1, y1, t, col = C.cyan2) { f.line(x0, y0, x1, y1, col); const k = mod(t * 1.6, 1); f.rect(Math.round(x0 + (x1 - x0) * k) - 1, Math.round(y0 + (y1 - y0) * k) - 1, 3, 3, C.cyan3); }
function s05(t) {
  const fb = new FB(), u = lu('s05', t);
  drawOracleBg(fb, t);
  const ui = f => {
    const stage = u < 2.7 ? 1 : u < 5.5 ? 2 : 3, t0 = [.3, 2.7, 5.5][stage - 1];
    const slide = Math.round(12 * (1 - ease.o(seg(u, t0, t0 + .22)))), y = 80 - slide, s = win(f, 10, y, 160, 60, 'night');
    if (stage === 1) {
      f.disc(40, y + 28, 12, C.ink); f.disc(40, y + 28, 10, C.cyan2); f.disc(40, y + 28, 5, C.cyan); f.px(38, y + 26, C.white);
      tx(f, 's5-orc', 'ORÁCULO', 23, y + 46, C.cyan3, s.sh);
      arrow(f, 58, y + 28, 104, y + 28, t);
      f.disc(130, y + 28, 15, C.ink); f.disc(130, y + 28, 13, C.night); f.ring = 0; for (let a = 0; a < 40; a++) { const an = a / 40 * 6.283; f.px(130 + Math.round(Math.cos(an) * 13), y + 28 + Math.round(Math.sin(an) * 13), C.cyan2); }
      text(f, '?', 128, y + 24, C.cyan3, C.ink);
      if (u > SY.futuro5 - S.s05.t0) { for (let k = -12; k <= 12; k++) for (let w = 0; w < 2; w++) { f.px(130 + k + w, y + 28 + k, C.hotred); f.px(130 + k + w, y + 28 - k, C.hotred); } }
      tx(f, 's5-fut', 'FUTURO?', 113, y + 46, C.white, s.sh);
    } else if (stage === 2) {
      [['dados', 'DADOS', 0], ['cam', 'CÂMERAS', 1], ['agt', 'AGENTES', 2]].forEach(([k, lab, i]) => {
        const cy = y + 6 + i * 16; f.rect(14, cy, 59, 13, C.ink); f.frame(14, cy, 59, 13, C.steel); icon(f, k, 17, cy + 2, t); tx(f, 's5-' + k, lab, 29, cy + 3, C.white, null);
        arrow(f, 73, cy + 6, 81, y + 30, t + i * .3);
      });
      f.disc(90, y + 30, 10, C.ink); f.disc(90, y + 30, 8, C.cyan2); f.disc(90, y + 30, 4, C.cyan); f.px(88, y + 28, C.white);
      arrow(f, 99, y + 30, 106, y + 30, t);
      f.rect(106, y + 14, 60, 30, C.ink); f.frame(106, y + 14, 60, 30, C.cyan2);
      tx(f, 's5-sit', 'SITUAÇÃO', 110, y + 19, C.yellow, null); tx(f, 's5-pla', 'PLANEJADA', 110, y + 31, C.cyan3, null);
    } else {
      f.rect(16, y + 8, 36, 36, C.coral); f.rect(17, y + 9, 34, 34, C.ink); f.blit(portrait('beto', { blink: Math.floor(t * 2.1) % 9 === 0 }), 18, y + 10);
      tx(f, 's5-alv', 'ALVO 003', 60, y + 10, C.white, s.sh); tx(f, 's5-pes', 'PESSOA COMUM', 60, y + 23, C.gold, s.sh);
      tx(f, 's5-tes', 'TESTE DE CONTROLE', 60, y + 36, (Math.floor(t * 7.5) & 1) ? C.cyan3 : C.cyan, s.sh);
    }
    if (u >= 2.0) {
      const y2 = 144 + Math.round(10 * (1 - ease.o(seg(u, 2.0, 2.22)))), s2 = win(f, 10, y2, 160, 28, 'night');
      tx(f, 's5-r1', 'TREM07 00:00 - NÃO OCORREU.', 25, y2 + 6, C.silver, s2.sh); tx(f, 's5-r2', 'ALVO 00:04 - NÃO OCORREU.', 25, y2 + 16, C.silver, s2.sh);
      for (const yy of [y2 + 6, y2 + 16]) { for (let k = 0; k < 5; k++) { f.px(15 + k, yy + k, C.hotred); f.px(19 - k, yy + k, C.hotred); } }
    }
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 6: a fotografia do futuro (quadro fixo; a fotografia é desmontada em simulação) ----------
function s06(t) {
  const fb = new FB(), u = lu('s06', t);
  drawOracleBg(fb, t);
  drawPhoto(fb, t, { glow: 1, glitch: u > 3.2 && u < 3.75, nobg: true });
  const sim = u > 3.3;
  if (u > 1.0 && u < 3.2) { const sy = 86 + Math.floor(mod(u - 1.0, 1.1) / 1.1 * 80); for (let x = 24; x < 156; x++) { fb.px(x, sy, C.cyan3); if (bayer(x, sy) < 8) fb.px(x, sy + 1, C.cyan); } }
  if (sim) for (let y = 86; y < 166; y += 10) for (let x = 24; x < 156; x++) if (bayer(x, y) < 5) fb.px(x, y, C.cyan2); if (sim) for (let x = 24; x < 156; x += 12) for (let y = 86; y < 166; y++) if (bayer(x, y) < 5) fb.px(x, y, C.cyan2);
  const ui = f => {
    if (u < .9) return;
    if (!sim) { f.rect(22, 84, 50, 13, C.ink); f.frame(22, 84, 50, 13, C.cyan2); tx(f, 's6-tag', 'FOTO 01', 27, 88, C.cyan3, null); }
    else {
      f.rect(22, 84, 122, 13, C.ink); f.frame(22, 84, 122, 13, C.cyan2); tx(f, 's6-gen', 'GERADA PELO SISTEMA', 27, 88, C.cyan3, null);
      f.rect(42, 120, 96, 20, C.ink); f.frame(42, 120, 96, 20, C.hotred); f.frame(44, 122, 92, 16, C.cyan2); tx(f, 's6-sim', 'SIMULAÇÃO', 61, 127, (Math.floor(t * 7.5) & 1) ? C.cyan3 : C.white, null);
    }
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 7: o último obstáculo (alarme; persianas que descem; rolagem lateral) ----------
function s07(t) {
  const fb = new FB(), u = lu('s07', t), bx = pw(B7, u), base = Math.max(0, bx - 72), hold = Math.min(base, 165), cam = Math.round(u < 2.2 ? base : u < 3.7 ? hold : hold + (base - hold) * ease.io(seg(u, 3.7, 4.5)));
  const pulse = .3 + .2 * Math.sin(t * 9);
  drawCorridor(fb, t, cam, { alarm: 0 });
  const dropA = seg(u, 1.2, 3.0), dropB = seg(u, 3.6, 4.7);
  shutter(fb, t, cam, 230, dropA); shutter(fb, t, cam, 440, dropB * .95);
  blastDoor(fb, t, cam, 560, ease.io(seg(u, 4.9, 5.5)), 'red');
  const slide = (u > 1.9 && u < 2.35) || (u > 4.3 && u < 4.7);
  const hop = 0;
  if (slide) beto(fb, bx - cam, GF, { pose: 'sit' }, false);
  else beto(fb, bx - cam, GF + hop, { pose: 'walk', f: walkF(t) }, false);
  // agentes de arma na mão correm atrás de Beto e batem na persiana fechada
  if (u > 1.1) [0, 1, 2].forEach(i => { const cap = 196 - i * 20, follow = bx - 62 - i * 20, ax = Math.min(cap, follow), run = follow < cap - 2 || u < 2.6; agent(fb, i, ax - cam, GF, false, t, { run, shoot: u > 3.3 && u < 3.8 && (i === 1) }); });
  if (u > 3.3 && u < 3.8) for (let k = 0; k < 3; k++) { const px = Math.round(230 - cam) - 8 + k * 3; fb.px(px, 140 + k * 6, C.yellow); fb.px(px + 1, 139 + k * 6, C.white); }
  tint(fb, ALARM, pulse);
  return { fb, skin: 'night', ui: f => { }, hud: true };
}

// ---------- cenas 8 e 9: o núcleo (vista de costas; mensagem, cenários simulados, botão; desligamento por degraus) ----------
function arm(fb, reach, tremble) {       // ombro (95, 286) → cotovelo → mão sobre o botão (90, 256); reach 0 = braço baixo
  const sx = 95, sy = 286, hx0 = 91, hy0 = 258, lerp = (a, b) => Math.round(a + (b - a) * reach);
  const hx = lerp(sx - 1, hx0) + tremble, hy = lerp(sy + 14, hy0), ex = lerp(sx + 3, sx + 9), ey = lerp(sy + 8, sy - 7);
  const seg2 = (x0, y0, x1, y1) => { fb.line(x0 - 1, y0, x1 - 1, y1, C.silver); fb.line(x0, y0, x1, y1, C.white); fb.line(x0 + 1, y0, x1 + 1, y1, C.white); };
  seg2(sx, sy, ex, ey); seg2(ex, ey, hx, hy + 2); fb.rect(hx - 2, hy - 2, 5, 5, C.skin); fb.hl(hx - 2, hy - 2, 5, C.skin2);
}
function cardIcon(f, kind, x, y, t) {
  f.rect(x + 3, y, 3, 3, C.coral); f.rect(x + 2, y + 3, 5, 6, C.coral); f.rect(x + 2, y + 9, 2, 3, C.blue); f.rect(x + 5, y + 9, 2, 3, C.blue);
  if (kind === 0) f.line(x + 7, y + 4, x + 12, y + 3, C.coral);                   // se afasta
  if (kind === 1) { f.line(x + 2, y + 5, x - 3, y + 4, C.coral); }
  if (kind === 2) { f.line(x + 6, y + 4, x + 11, y - 1, C.coral); f.disc(x + 13, y - 3, 2, C.red); }
}
function s08(t) {
  const fb = new FB(), u = lu('s08', t);
  drawCoreRoom(fb, t, { k: 1 });
  const reach = pw([[2.8, .12], [3.5, .78], [4.1, .8], [4.7, .36], [5.3, .38], [6.2, .82], [6.7, .82]], u);
  beto(fb, 90, 316, { pose: 'stand', head: 'back', breath: Math.floor(t * 1.5) & 1 }, false);
  if (u > 2.8) arm(fb, reach, ((u > 3.6 && u < 4.1) || u > 6.0) && Math.floor(t * 14) % 3 === 0 ? 1 : 0);
  const ui = f => {
    if (u > .4) { const t0 = S.s08.t0 + .4;
      f.rect(28, 94, 124, 40, C.ink); f.frame(28, 94, 124, 40, (Math.floor(t * 4) & 1) ? C.cyan : C.cyan2);
      typed(f, 'm8a', 'PREVISÃO FINAL:', 36, 100, C.cyan3, C.night, t0 + .05, t); typed(f, 'm8b', 'VOCÊ NÃO APERTARÁ', 36, 111, C.white, C.night, t0 + .5, t); typed(f, 'm8c', 'O BOTÃO.', 36, 122, C.white, C.night, t0 + 1.0, t);
    }
    if (u > 1.7) { const base = 140 + Math.round(8 * (1 - ease.o(seg(u, 1.7, 1.95))));
      [['DESISTE', '97%', 10], ['RECUA', '02%', 64], ['APERTA', '01%', 118]].forEach(([l, p, x], i) => { f.rect(x, base, 52, 30, C.ink); f.frame(x, base, 52, 30, C.cyan2); tx(f, 'c8-' + i, l, x + 3, base + 5, i === 2 ? C.hotred : C.white, null); tx(f, 'p8-' + i, p, x + 3, base + 17, C.gold, null); cardIcon(f, i, x + 32, base + 12 - (i === 2 ? 0 : 0), t); });
    }
  };
  return { fb, skin: 'night', ui, hud: true };
}
function s09(t) {
  const u = lu('s09', t), sil = t >= K.sil9 && t < K.sil9 + .62;
  const room = () => {
    const fb = new FB(), tt = sil ? K.sil9 : t;                          // o silêncio real congela a imagem
    const pressK = seg(u, .75, .92), pressed = u >= .88, dead = ease.io(seg(u, 2.2, 4.0)), lvl = 1 - dead;   // dead: 0 vivo → 1 apagado
    drawCoreRoom(fb, tt, { k: lvl, press: pressed ? 1 : 0, glass: false });
    if (dead > .2) { if (lvl < .75 && lvl >= .5) applyLutAll(fb, LUT.colapso1); else if (lvl < .5 && lvl >= .25) applyLutAll(fb, LUT.colapso2); else if (lvl < .25) applyLutAll(fb, LUT.colapso3); }
    beto(fb, 90, 316, { pose: 'stand', head: 'back', breath: Math.floor(t * 1.5) & 1 }, false);
    const reach = u < .75 ? .82 : .82 + .18 * pressK; if (u < 6.4) arm(fb, u < 4.6 ? reach : Math.max(.15, reach - .85 * ease.io(seg(u, 4.6, 5.8))), 0);
    if (u >= .85 && u < 1.05) dissolve(fb, 1 - seg(u, .85, 1.05), C.white);
    return fb;
  };
  const plaza = () => {
    const fb = new FB();
    drawTowerView(fb, t, 160, { lut: LUT.luar, lights: 1 - ease.io(seg(u, 7.0, 8.5)), glow: 1 - seg(u, 7.0, 7.4) });
    const wk = seg(u, 6.95, 8.7), bx = 90 + 56 * ease.io(wk);
    beto(fb, bx, 172, { pose: 'walk', f: walkF(t) }, false);
    return fb;
  };
  const fb = u < 6.7 ? room() : u >= 7.0 ? plaza() : sweepMix(room(), plaza(), seg(u, 6.7, 7.0));
  const ui = f => {
    if (u > 4.0 && u < 6.9) {
      const k = seg(u, 4.0, 4.3), g = hash(Math.floor(t * 14), 3) > .84 ? 2 : 0;
      f.rect(24, 96, 132, 30, C.ink); f.frame(24, 96, 132, 30, C.cyan2);
      const s = 'PREVISÃO INVÁLIDA.'; const col = (Math.floor(t * 7.5) & 1) ? C.cyan3 : C.cyan; const x = 90 - (measure(s) >> 1) + g; if (k > 0) text(f, s, x, 108, col, C.night);
      report('m9', s, { x0: 90 - (measure(s) >> 1), y0: 106, x1: 90 + (measure(s) >> 1), y1: 116 });
    }
  };
  return { fb, skin: 'night', ui, hud: true };
}
function applyLutAll(fb, lut) { for (let i = 0; i < fb.d.length; i++) fb.d[i] = lut[fb.d[i]]; }

// ---------- cena 10: um futuro desconhecido (panorama noturno; a Torre apagada) ----------
function s10(t) {
  const fb = new FB(), u = lu('s10', t);
  drawSkyline(fb, t, { lut: LUT.luar, lights: 0, glow: 0 });
  for (let i = 0; i < 7; i++) { const x = mod(i * 37 + t * (6 + (i % 3) * 3) * (i % 2 ? 1 : -1), 200) - 10, y = 40 + (i * 23) % 90 + Math.round(Math.sin(t * 1.3 + i) * 2); fb.px(x, y, (Math.floor(t * 3 + i) & 1) ? C.red : C.white); fb.px(x + 1, y, C.silver); }   // luzes de aviões distantes
  const walkU = seg(u, .1, 1.3), bx = -10 + 80 * ease.o(walkU), walking = walkU > 0 && walkU < 1;
  beto(fb, bx, 172, walking ? { pose: 'walk', f: walkF(t) } : { pose: 'stand', head: 'back', breath: Math.floor(t * 1.4) & 1 }, false);
  if (u > 1.4) { const on = u < 2.1 && (Math.floor(t * 10) & 1); fb.blit(device(on), Math.round(bx) + 6, 172 - 28, false, null); }
  const ui = f => {
    if (u < .3 || u > 5.4) return;
    const slide = Math.round(12 * (1 - ease.o(seg(u, .3, .55)))), y = 80 - slide, s = win(f, 10, y, 160, 44, 'night');
    typed(f, 'mc-a', 'MISSÃO CONCLUÍDA.', 19, y + 8, C.yellow, s.sh, S.s10.t0 + .35, t); typed(f, 'mc-b', 'FIM DA TEMPORADA 01', 19, y + 19, C.white, s.sh, S.s10.t0 + .85, t); typed(f, 'mc-c', 'RECOMPENSA: LIBERDADE', 19, y + 30, C.gold, s.sh, S.s10.t0 + 1.3, t);
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- composição ----------
const SCENES = { s01, s02, s03, s04, s05, s06, s07, s08, s09, s10 };
function compose(t) {
  REG.list = [];
  const sc = sceneOf(t), L = SCENES[sc.id](t), fb = L.fb;
  for (const p of PEAK) if (t >= p - .3 && t < p + .35) { const k = seg(t, p - .3, p + .35), tri = 1 - Math.abs(2 * k - 1), bl = [1, 2, 4, 8, 16][Math.min(4, Math.floor(tri * 5.2))]; mosaic(fb, bl); }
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
    return { id: c.id, lines: lines.length, x0: DLG.x * 6, x1: (DLG.x + DLG.w) * 6, y0: DLG.y * 6, y1: (DLG.y + bh) * 6, boxShown: c.id !== 's10c' }; }),
  hudAt: Object.fromEntries([3, 9, 16, 24, 31, 40, 47, 54, 60, 70].map(t => [t, { clock: CLOCKS[sceneOf(t).id], obj: OBJ[sceneOf(t).id][0] }])),
  key: { U4, K, PEAK, FLASH9, MON },
  textsAt: Object.fromEntries([2, 8, 14, 21.5, 26, 33, 36.5, 42.5, 53, 62.5, 68].map(t => [t, window.TEXTS(t).map(x => x.text)])),
});
window.READY = true;
