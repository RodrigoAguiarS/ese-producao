// Diretor da Missão 01 — "O Último Carregamento". render(t) é função pura do tempo; EV alimenta o áudio; TEXTS alimenta o readcheck.
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { FB, C, W, H, makeLUTs, present, mosaic, expandInto, applyLUT, seg, ease, bayer, mulberry, mod } from './shared/px.js';
import { text, measure, wrapPx } from './shared/font.js';
import { REG, report, reportFull, win, dialog, hand, hudM, missionWin, voiceWin, itemWin, DLG } from './shared/ui.js';
import { person, car } from './shared/sprites.js';
import { portrait, maleta } from './shared/extra.js';
import { drawOrla, orelhao, portico, LANE } from './scenes/orla.js';
import { drawPort, exhaust, FLOOR as PF, CORSARIO_X, BRISA_X } from './scenes/port.js';
import { drawCity, topCar, crate, smoke, sparks, headlights, pathAt, a16, CRATE_D, V as VC } from './scenes/chase.js';
import { drawRun, minimap, BND, P5 } from './scenes/alley.js';
import { drawLot, openCase, drawPhoto, THUMB, FLOOR as LF } from './scenes/lot.js';

const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const T = await (await fetch('timeline.json')).json();
const OUT = await (await fetch('outro.json')).json();
const LUT = makeLUTs();
const SY = T.sync, CUES = T.cues, S = Object.fromEntries(T.scenes.map(s => [s.id, s])), CUE = Object.fromEntries(CUES.map(c => [c.id, c]));
const outro = await EseOutro.mount({ total: T.duration, config: OUT, voiceEnd: Math.max(...CUES.map(c => c.speech_end)) });

const CLOCKS = { s01: '22:12', s02: '22:20', s03: '22:31', s04: '22:38', s05: '22:44', s06: '22:52', s07: '22:58', s08: '23:03' };
const sceneOf = t => T.scenes.find(s => t >= s.t0 && t < s.t1) || T.scenes[T.scenes.length - 1];
const lu = (sid, t) => t - S[sid].t0;                                   // tempo local da cena
// objetivo da HUD por cena (a interface só acrescenta, nunca troca de linguagem)
const objOf = (sid, u) => ({ s01: ['OBJETIVO: ATENDER'], s02: ['OBJETIVO: IR AO PORTO'], s03: ['OBJETIVO: ACHAR O CARRO'], s04: ['FUJA DOS CAPANGAS!', C.hotred, true], s05: ['DESPISTE OS CARROS', C.hotred, true], s06: ['DESPISTE OS CARROS', C.hotred, true],
  s07: u < 3.0 ? ['OBJETIVO: ENTREGAR'] : ['OBJETIVO: ABRIR A MALETA'], s08: ['OBJETIVO: ???', C.cyan, false] }[sid]);

// ---------- tempos-chave ----------
const K = {
  s1: { ring0: .85, pick: 1.8, mis0: 1.7, c1: 3.2, sel: 4.05, mis1: CUE.s01v.t0 - S.s01.t0 - .05 },
  s7: { park: 1.4, out: 1.6, set: 2.9, banner: 2.2, bannerEnd: 5.3, open0: 5.45, open1: 6.0 },
  silence0: CUE.s07.speech_end + .06, zoom0: CUE.s07.speech_end + .06 + .6, zoom1: S.s08.t0 - .025,
  msg0: CUE.s08m.t0 - .1, msg1: CUE.s08q.t0 - .04,
};
K.silence1 = K.zoom0;
const PEAK = [S.s02.t0, S.s03.t0, S.s05.t0, S.s06.t0, S.s07.t0];          // mosaicos entre cenas (s03->s04 e s07->s08 são contínuos)

// perfil de velocidade do conversível na cena 2 (px/s): acelera, ultrapassa a van na outra faixa, freia devagar até o pórtico
const V2 = 95, BR0 = 3.0, BR1 = 6.0;
const v2 = u => V2 * Math.min(1, u / 1.0) * (u < BR0 ? 1 : Math.pow(Math.max(0, 1 - ease.io((u - BR0) / (BR1 - BR0))), 1.6));
const s2 = u => { let s = 0; for (let x = 0; x < u; x += .02) s += v2(x + .01) * Math.min(.02, u - x); return s; };
const S2END = s2(BR1);
const laneY2 = u => LANE.B + (LANE.A - LANE.B) * (ease.io(seg(u, 1.2, 1.7)) - ease.io(seg(u, 2.95, 3.45)));

// ---------- eventos de áudio ----------
const EV = [];
const ev = (t, type, extra = {}) => EV.push({ t: +t.toFixed(3), type, ...extra });
PEAK.forEach(p => ev(p, 'whoosh', { mosaic: true }));
{ const t0 = S.s01.t0; for (let i = 0; i < 5; i++) ev(t0 + .4 + i * .28, 'step'); ev(t0 + K.s1.ring0, 'ring'); ev(t0 + K.s1.ring0 + .75, 'ring'); ev(t0 + K.s1.pick, 'click'); ev(t0 + K.s1.mis0, 'ui-open'); ev(t0 + K.s1.c1, 'cursor'); ev(t0 + K.s1.sel, 'select'); ev(t0 + K.s1.sel + .12, 'fanfare-small'); ev(t0 + K.s1.mis1 + .05, 'ui-open'); }
{ const t0 = S.s02.t0; ev(t0 + .4, 'door'); ev(t0 + .5, 'drive', { dur: 5.4, rev: 1 }); ev(t0 + 1.05, 'honk'); ev(t0 + 1.25, 'swerve'); ev(t0 + 1.9, 'honk'); ev(t0 + 3.0, 'swerve'); ev(t0 + 3.9, 'honk'); ev(t0 + 3.2, 'brake'); }
{ const t0 = S.s03.t0; ev(t0 + .5, 'door'); for (let i = 0; i < 6; i++) ev(t0 + .95 + i * .27, 'step'); ev(t0 + 2.7, 'tarp'); ev(t0 + 3.7, 'trunk'); ev(t0 + 4.35, 'fanfare'); ev(t0 + 4.3, 'ui-open'); ev(t0 + 5.2, 'alert'); }
{ const t0 = S.s04.t0; ev(t0 + .7, 'alert'); ev(t0 + .9, 'ui-open'); ev(t0 + 1.25, 'screech'); for (let i = 0; i < 6; i++) ev(t0 + 1.05 + i * .24, 'step2'); ev(t0 + 2.5, 'door'); ev(t0 + 2.8, 'screech'); ev(t0 + 2.85, 'drive', { dur: 3.1, rev: 1 }); }
{ const t0 = S.s05.t0; ev(t0 + .05, 'drive', { dur: 6.9, rev: 1 }); [2.2, 3.36, 5.07, 6.2].forEach(u => ev(t0 + u - .25, 'screech')); ev(t0 + 2.7, 'honk'); ev(t0 + (CRATE_D + 34 - 10) / VC, 'crash'); ev(t0 + (CRATE_D + 34 - 10) / VC + .05, 'alert'); }
{ const t0 = S.s06.t0; ev(t0 + .05, 'drive', { dur: 6.4, rev: 0 }); ev(t0 + 2.6, 'swerve'); ev(t0 + 3.76, 'crash'); ev(t0 + 4.3, 'swerve'); ev(t0 + 1.4, 'steam'); ev(t0 + 4.9, 'steam'); }
{ const t0 = S.s07.t0; ev(t0 + .05, 'drive', { dur: 1.4, rev: 0 }); ev(t0 + 1.0, 'brake'); ev(t0 + 1.55, 'door'); for (let i = 0; i < 4; i++) ev(t0 + 1.8 + i * .26, 'step'); ev(t0 + K.s7.banner, 'fanfare'); ev(t0 + K.s7.banner, 'ui-open'); ev(t0 + K.s7.set, 'click'); ev(t0 + 4.6, 'breath'); ev(t0 + K.s7.open0, 'case'); ev(K.silence0, 'silence', { dur: .6 }); ev(K.zoom0, 'cyan-glitch'); ev(K.zoom0 + .1, 'whoosh'); }
ev(S.s08.t0 + 1.0, 'cyan-glitch'); ev(K.msg0, 'ui-open'); ev(K.msg0 + .05, 'sting'); ev(CUE.s08h.t0 + .1, 'cyan-glitch'); ev(CUE.s08q.t0, 'cyan-glitch');
[...outro.events()].forEach(e => EV.push(e));

// ---------- helpers ----------
const dlgCue = t => CUES.find(c => c.display === 'subtitle' && c.id !== 's08c' && t >= c.t0 && t < c.t1);
function emote(fb, x, y, ch, t, col = C.red) { const b = Math.floor(t * 8) % 2; fb.rect(x, y + b, 9, 9, C.ink); fb.rect(x + 1, y + 1 + b, 7, 7, C.white); fb.px(x + 4, y + 9 + b, C.ink); fb.px(x + 4, y + 8 + b, C.white); text(fb, ch, x + 3, y + 1 + b, col, null); }
const walkF = t => Math.floor(t * 10) % 4;

// ---------- cena 1: a ligação (quadro fixo, UI no terço de cima) ----------
function s01(t) {
  const fb = new FB(), u = lu('s01', t), k = K.s1;
  drawOrla(fb, t, { cam: 0, lut: LUT.noite });
  const ringing = u >= k.ring0 && u < k.pick, BX = 108;
  orelhao(fb, BX, 112, t, ringing);
  const arrive = u < 1.7, bx = arrive ? -10 + 98 * ease.o(seg(u, .35, 1.7)) : 88;
  const pose = u < .35 ? { pose: 'stand' } : arrive ? { pose: 'walk', f: walkF(t) } : u < k.pick ? { pose: 'stand', breath: Math.floor(t * 1.5) & 1 } : { pose: 'wave' };
  fb.blit(person('beto', pose), Math.round(bx) - 21, 173 - 44, false, LUT.lit);
  if (ringing && u > 1.0) emote(fb, Math.round(bx) - 4, 173 - 58, '!', t);
  const ui = f => {
    const sel = u >= k.c1 ? 0 : 1;
    if (u < k.mis1) missionWin(f, t, S.s01.t0 + k.mis0, 'MISSÃO SECRETA', 'O ÚLTIMO CARREGAMENTO', 'RECOMPENSA ¢ 0500', sel, u >= k.sel, u >= k.c1 - .7 && u < k.c1 + .2);
    voiceWin(f, t, S.s01.t0 + k.mis1 + .02, CUE.s01v.t1, portrait('voz', { talk: t > CUE.s01v.t0 && t < CUE.s01v.speech_end && (Math.floor(t * 8) & 1) }), 'VOZ DESCONHECIDA', 'TELEFONE', C.silver, 'vz');
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 2: o caminho para o porto (rolagem lateral, 5 camadas, ultrapassagem) ----------
function s02(t) {
  const fb = new FB(), u = lu('s02', t), cam = s2(u), BXS = 30;
  drawOrla(fb, t, { cam, lut: LUT.noite });
  portico(fb, Math.round(S2END + 96 - cam), t);
  const wx = x => Math.round(x - cam);
  // trânsito em sentido contrário na faixa de cima (viram para a esquerda) e o mesmo sentido na de baixo (van lenta que Beto ultrapassa)
  [['taxi', 190, -52], ['pastel', 600, -60], ['van', 900, -40]].forEach(([k, x0, v]) => { const x = wx(x0 + v * u); if (x > -50 && x < 190) fb.blit(car(k, { f: Math.floor(t * 8) % 4 }), x, LANE.A - 21, true, LUT.lit); });
  [['pastel', 215, 8], ['taxi', 470, 40]].forEach(([k, x0, v]) => { const x = wx(x0 + v * u); if (x > -50 && x < 190) fb.blit(car(k, { f: Math.floor(t * 8) % 4 }), x, LANE.B - 21, false, LUT.lit); });
  // Beto: de pé ao lado do conversível e depois ao volante
  const by = Math.round(laneY2(u)) - 21 + (u > .5 && (Math.floor(t * 7.5) & 1) ? 1 : 0), inCar = u >= .4;
  if (!inCar) fb.blit(person('beto', u < .15 ? { pose: 'stand' } : { pose: 'walk', f: walkF(t) }), BXS - 14 + Math.round(10 * seg(u, .15, .4)) - 21, 173 - 44, false, LUT.lit);
  fb.blit(car('brisa', { f: Math.floor(t * 14) % 4 }), BXS + 22, by, false, LUT.lit);
  if (inCar) fb.blit(person('beto', { pose: 'car' }), BXS + 23, by - 29, false, LUT.lit);
  // vento no casaco (linhas de velocidade) e faróis (cone de dither)
  if (u > .6 && v2(u) > 20) for (let i = 0; i < 4; i++) { const yy = by + 2 + i * 3, xx = BXS + 20 - ((Math.floor(t * 30) * 3 + i * 7) % 18); fb.hl(xx, yy, 5, C.white); }
  if (u > .4) for (let k = 0; k < 34; k++) for (let j = -Math.round(1 + k * .12); j <= Math.round(1 + k * .12); j++) { const x = BXS + 68 + k, y = by + 14 + j; if (bayer(x, y) < 5 - k / 8) { const g = fb.get(x, y), up = { [C.slate]: C.steel, [C.nslate]: C.slate, [C.silver]: C.white, [C.steel]: C.silver }[g]; if (up != null) fb.px(x, y, up); } }
  const ui = f => {   // barra de progresso até o pórtico (janela fina, sem texto) com o marcador coral de Beto
    win(f, 10, 80, 160, 13, 'blue'); const p = Math.min(1, s2(u) / S2END); f.rect(16, 85, 148, 3, C.nslate); f.rect(16, 85, Math.round(148 * p), 3, C.yellow);
    f.rect(16 + Math.round(148 * p) - 1, 83, 4, 7, C.ink); f.rect(16 + Math.round(148 * p), 84, 2, 5, C.coral); f.rect(160, 82, 3, 9, C.white);
  };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cenas 3 e 4: o pátio de contêineres (travelling para a esquerda e depois para a direita) ----------
const CAR_REAR = CORSARIO_X + 52;          // x de Beto diante do porta-malas
function s03(t) {
  const fb = new FB(), u = lu('s03', t);
  const out = Math.min(1, Math.max(0, (u - .5) / .4)), walkU = seg(u, .9, 2.5), bx = u < .5 ? BRISA_X + 20 : 384 - (384 - CAR_REAR) * ease.io(walkU);
  const cam = Math.max(60, Math.min(290, Math.round(bx - 112)));
  const tarp = seg(u, 2.7, 3.5), trunk = ease.io(seg(u, 3.7, 4.2));
  drawPort(fb, t, { cam, lut: LUT.noite, sprLut: LUT.lit, tarp, trunk });
  const wxs = x => Math.round(x - cam), parkedBrisa = wxs(BRISA_X);
  fb.blit(car('brisa'), parkedBrisa, PF - 21, false, LUT.lit);
  if (u < .5) fb.blit(person('beto', { pose: 'car' }), parkedBrisa + 1, PF - 21 - 29, false, LUT.lit);
  else { const walking = u < 2.5 && u > .9; const hop = u < .9 ? -Math.round(Math.sin(seg(u, .5, .9) * Math.PI) * 6) : 0;
    fb.blit(person('beto', walking ? { pose: 'walk', f: walkF(t) } : { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), wxs(bx) - 21, PF + 1 - 44 + hop, true, LUT.lit); }
  // a maleta sai do porta-malas até a mão de Beto
  const mk = seg(u, 4.1, 4.8);
  if (mk > 0) { const m = maleta(); const x = wxs(CAR_REAR - 6) - 12 - Math.round(8 * ease.o(mk)), y = PF - 18 - Math.round(16 * ease.o(mk)) + (mk > .9 ? 8 : 0); fb.blit(m, x, y, false, LUT.lit); }
  if (u > 2.6 && u < 3.5) emote(fb, wxs(bx) - 4, PF - 58, '?', t, C.red);
  if (u > 5.0 && u < 6.4) emote(fb, wxs(bx) - 4, PF - 58, '!', t);
  // varredura de faróis chegando pela esquerda (cone de dither)
  const sw = seg(u, 5.5, 7.0); if (sw > 0) for (let k = 0; k < 80; k++) for (let j = -Math.round(2 + k * .2); j <= Math.round(2 + k * .2); j++) { const x = Math.round(-30 + sw * 90 + k), y = PF - 14 + j + Math.round(k * .08); if (bayer(x, y) < 5 - k / 20) { const g = fb.get(x, y), up = { [C.nslate]: C.slate, [C.slate]: C.steel, [C.night]: C.nslate }[g]; if (up != null) fb.px(x, y, up); } }
  const ui = f => { itemWin(f, t, S.s03.t0 + 4.3, S.s03.t1, 'ITEM OBTIDO', 'MALETA PRETA', 'PESADA, COM TRAVA', 'it1', 80); };
  return { fb, skin: 'night', ui, hud: true };
}

const CV0 = 108;                                                   // onde o Corvo para (x do mundo)
const thugX = (i, u) => { const st = .95 + .12 * i, uu = Math.min(u, 2.3); return uu < st ? null : 140 - 14 * i + 105 * (uu - st); };
function s04(t) {
  const fb = new FB(), u = lu('s04', t);
  const runU = seg(u, 1.0, 2.5), x1 = u < 1.0 ? CAR_REAR : CAR_REAR + (BRISA_X + 4 - CAR_REAR) * ease.io(runU);
  const d1 = Math.max(0, u - 2.8), bxCar = BRISA_X + 190 * (d1 - (1 - Math.exp(-d1 * 1.2)) / 1.2);
  const inCar = u >= 2.5;
  const cam = Math.max(60, Math.round((inCar ? bxCar + 46 : x1) - 112));
  drawPort(fb, t, { cam, lut: LUT.noite, sprLut: LUT.lit, tarp: 1, trunk: 1 });
  const wxs = x => Math.round(x - cam);
  if (!inCar) fb.blit(car('brisa'), wxs(BRISA_X), PF - 21, false, LUT.lit);
  // Corvo: chega de fora da esquerda, derrapa (inclina), para; depois persegue o conversível
  const d2 = Math.max(0, u - 2.4);
  const cx = u < .4 ? null : u < 1.2 ? -30 + (CV0 + 30) * ease.o((u - .4) / .8) : u < 2.4 ? CV0 : CV0 + 250 * (d2 - (1 - Math.exp(-d2 * 1.1)) / 1.1);
  if (cx != null) fb.blit(car('corvo', { f: Math.floor(t * 14) % 4 }), wxs(cx), PF - 17 + ((u > .75 && u < 1.25) ? 1 : 0), false, LUT.lit);
  if (cx != null && u < 2.4) for (let k = 0; k < 40; k++) for (let j = -Math.round(1 + k * .1); j <= Math.round(1 + k * .1); j++) { const x = wxs(cx) + 48 + k, y = PF - 8 + j; if (bayer(x, y) < 4 - k / 10) { const g = fb.get(x, y), up = { [C.nslate]: C.slate, [C.slate]: C.steel }[g]; if (up != null) fb.px(x, y, up); } }
  if (u > 2.4 && cx != null) exhaust(fb, wxs(cx) + 2, PF - 4, t, 1);
  // capangas saltam do carro e correm atrás de Beto; ao fim ficam parados
  for (let i = 0; i < 3; i++) { const x = thugX(i, u); if (x == null) continue; const run = u < 2.3; fb.blit(person('corvo' + (i + 1), run ? { pose: 'walk', f: (walkF(t) + i) % 4 } : { pose: 'stand' }), wxs(x) - 21, PF + 5 - 44, false, LUT.lit); }
  // Beto: correndo com a maleta; pulo para dentro do conversível; ao volante
  if (!inCar) { const running = u > 1.0 && u < 2.5; fb.blit(person('beto', running ? { pose: 'walk', f: (walkF(t) + 1) % 4 } : { pose: 'stand' }), wxs(x1) - 21, PF + 1 - 44, false, LUT.lit);
    fb.blit(maleta(), wxs(x1) + (running ? 12 : 8), PF - 24 + (running && (Math.floor(t * 10) & 1) ? 1 : 0), false, LUT.lit); }
  else { const by = PF - 21 - (u < 2.8 ? Math.round(Math.sin(seg(u, 2.5, 2.8) * Math.PI) * 5) : 0);
    fb.blit(car('brisa', { f: Math.floor(t * 14) % 4 }), wxs(bxCar), by, false, LUT.lit); fb.blit(person('beto', { pose: 'car' }), wxs(bxCar) + 1, by - 29, false, LUT.lit); if (u > 2.8) exhaust(fb, wxs(bxCar) + 2, PF - 8, t, 1); }
  if (u > .6 && u < 1.6) emote(fb, wxs(CAR_REAR) - 4, PF - 58, '!', t);
  const ui = f => { if (u >= 1.0 && u < 3.3) { const tx = thugX(0, Math.min(u, 2.3)) ?? 140, x = Math.max(12, Math.min(102, wxs(tx) - 14)); win(f, x, 96, 66, 17, 'blue'); reportFull('bub', 'PEGA ELE!', text(f, 'PEGA ELE!', x + 9, 101, C.white, C.night)); f.tri(x + 14, 113, x + 22, 113, x + 12, 119, C.ink); } };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 5: perseguição vista de cima ----------
function s05(t) {
  const fb = new FB(), u = lu('s05', t), d = VC * u + 10, dA = d - 34, dB = d - 70;
  const me = pathAt(d), off = d > CRATE_D - 50 && d < CRATE_D + 50 ? 10 * (.5 + .5 * Math.cos(Math.PI * (d - CRATE_D) / 50)) : 0;
  const bx = me.x - Math.cos(me.hd) * off, by = me.y - Math.sin(me.hd) * off;
  const cx = Math.round(bx - 90), cy = Math.round(by - 112);
  drawCity(fb, t, { cx, cy, lut: LUT.noite });
  const cr = pathAt(CRATE_D); crate(fb, cr.x, cr.y, cx, cy);
  [[64, 650, 0], [64, 430, 0], [192, 480, 0], [192, 390, 8], [320, 280, 0], [320, 190, 0]].forEach(([x, y, a], i) => topCar(fb, i % 2 ? 'van' : 'taxi', x + (i % 2 ? 9 : -9), y, 0, cx, cy, LUT.lit));   // parados no meio-fio
  // táxi cruzando o cruzamento (x 128) de norte para sul, logo depois de Beto
  { const ty = 512 + (u - 2.85) * 110; if (ty > 400 && ty < 640) topCar(fb, 'taxi', 128, ty, 8, cx, cy, LUT.lit); }
  const A = d >= CRATE_D + 34 ? null : pathAt(dA), crash = (d - 34) >= CRATE_D, uc = (CRATE_D + 34 - 10) / VC;
  if (crash) { const e = u - uc, pc = pathAt(CRATE_D), dx = Math.sin(pc.hd), dy = -Math.cos(pc.hd), run = 26 * (1 - Math.exp(-e * 3.2)); const px = pc.x + dx * run, py = pc.y + dy * run, ang = a16(pc.hd) + Math.floor(Math.min(1, e * 1.3) * 11 * (1 - Math.exp(-e * 2)) * 1.6);
    topCar(fb, 'corvo', px, py, ang, cx, cy, LUT.lit); if (e < 1.4) sparks(fb, px, py, cx, cy, t); smoke(fb, px, py - 4, cx, cy, t, 7, C.steel); crate(fb, pc.x + dx * (run + 18), pc.y + dy * (run + 18) - 6 * Math.min(1, e), cx, cy); }
  else { const p = pathAt(dA); topCar(fb, 'corvo', p.x, p.y, a16(p.hd), cx, cy, LUT.lit); }
  { const p = pathAt(dB); topCar(fb, 'corvo', p.x, p.y, a16(p.hd), cx, cy, LUT.lit); }
  // conversível com derrapagem nas curvas
  if (me.turning) smoke(fb, bx, by + 6, cx, cy, t, 5, C.white);
  topCar(fb, 'brisa', bx, by, a16(me.hd), cx, cy, LUT.lit);
  // faróis (depois da LUT) e linhas de velocidade
  headlights(fb, bx, by, me.hd, cx, cy);
  if (!crash) { const p = pathAt(dA); headlights(fb, p.x, p.y, p.hd, cx, cy); } const pb = pathAt(dB); headlights(fb, pb.x, pb.y, pb.hd, cx, cy);
  return { fb, skin: 'night', ui: f => {}, hud: true };
}

// ---------- cena 6: a fuga (beco, rua estreita, área industrial; minimapa) ----------
function s06(t) {
  const fb = new FB(), u = lu('s06', t), cam = Math.round(100 * u), BXS = 64;
  drawRun(fb, t, { cam, luts: [LUT.noite, LUT.luar, LUT.noite] });
  const wx = x => Math.round(x - cam);
  const lane = LANE.B + (LANE.A - LANE.B) * (ease.io(seg(u, 2.6, 3.0)) - ease.io(seg(u, 3.9, 4.3)));
  const by = Math.round(lane) - 21 + (Math.floor(t * 7.5) & 1 ? 0 : 1);
  // pilha de caixas na faixa de baixo e o Corvo que não vira a tempo
  const crashX = 430, crashed = cam + 54 >= crashX, cxw = crashed ? crashX - 46 : cam + 8, cv = u > 3.76 ? Math.min(1, (u - 3.76) / .8) : 0;
  if (!crashed || u < 3.76 + 1.2) { for (let i = 0; i < 4; i++) { const bx2 = wx(crashX + (i % 2) * 11 + (crashed ? Math.round(cv * (6 + i * 4)) : 0)), by2 = LANE.B - 11 - (i >> 1) * 10 - (crashed ? Math.round(Math.sin(cv * Math.PI) * 12 * (1 + i * .3)) : 0); fb.rect(bx2, by2, 10, 10, C.clay); fb.frame(bx2, by2, 10, 10, C.dbrown); fb.line(bx2, by2, bx2 + 9, by2 + 9, C.brown); } }
  fb.blit(car('corvo', { f: Math.floor(t * 14) % 4 }), wx(cxw), LANE.B - 21 + (crashed ? -Math.round(Math.sin(Math.min(1, (u - 3.76) / .3) * Math.PI) * 3) : 0), false, LUT.lit);
  if (crashed && u < 3.76 + 1.3) { for (let i = 0; i < 9; i++) { const ph = mod((u - 3.76) * 3 + i * .1, 1); if (ph < .8) fb.px(wx(crashX) + Math.round(Math.cos(i * 2.2) * ph * 18), LANE.B - 12 - Math.round(Math.sin(i * 1.7) * ph * 14 + ph * ph * 8), (i & 1) ? C.yellow : C.white); } for (let i = 0; i < 5; i++) { const ph = mod((u - 3.76) * 1.5 + i * .2, 1); fb.disc(wx(crashX) - 4 + i * 3, LANE.B - 16 - Math.round(ph * 16), 1 + Math.round(ph * 3), C.steel); } }
  fb.blit(car('brisa', { f: Math.floor(t * 14) % 4 }), BXS, by, false, LUT.lit); fb.blit(person('beto', { pose: 'car' }), BXS + 1, by - 29, false, LUT.lit);
  exhaust(fb, BXS + 2, by + 12, t, 1);
  for (let i = 0; i < 4; i++) { const yy = by + 2 + i * 3, xx = BXS - 6 - ((Math.floor(t * 30) * 3 + i * 7) % 18); fb.hl(xx, yy, 5, C.white); }
  const ui = f => { minimap(f, t, 124, 82, 46, 66, P5 + (1 - P5) * seg(u, 0, 6.3)); };
  return { fb, skin: 'night', ui, hud: true };
}

// ---------- cena 7: a entrega no estacionamento abandonado ----------
function s07(t) {
  const fb = new FB(), u = lu('s07', t), k = K.s7;
  drawLot(fb, t, { lut: LUT.noite });
  const bx = Math.round(-52 + 136 * ease.o(seg(u, 0, k.park))), brisaFlip = false;
  if (u < k.park) for (let i = 0; i < 6; i++) fb.hl(bx - 4 - i * 6, LF - 2 + (i & 1), 4, C.night);
  fb.blit(car('brisa'), bx, LF - 21 + (u > k.park - .5 && u < k.park ? 1 : 0), brisaFlip, LUT.lit);
  const out = u >= k.out;
  if (!out) fb.blit(person('beto', { pose: 'car' }), bx + 1, LF - 21 - 29, false, LUT.lit);
  else { const walkU = seg(u, k.out + .2, 2.7), px = 104 + (166 - 104) * ease.io(walkU), walking = walkU > 0 && walkU < 1, hop = u < k.out + .2 ? -Math.round(Math.sin(seg(u, k.out, k.out + .2) * Math.PI) * 5) : 0;
    const placed = u >= k.set; fb.blit(person('beto', walking ? { pose: 'walk', f: walkF(t) } : { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), Math.round(px) - 21, LF + 1 - 44 + hop, !walking && walkU >= 1, LUT.lit);
    if (!placed && u > k.out + .3) fb.blit(maleta(), Math.round(px) + (walking ? 12 : -14), LF - 24, false, LUT.lit); }
  if (u >= k.set && u < k.open0) fb.blit(maleta(), 138 - 12, 152 - 18, false, LUT.lit);
  if (u >= k.open0) openCase(fb, t, ease.o(seg(u, k.open0, k.open1)));
  const ui = f => {
    if (u >= k.banner && u < k.bannerEnd) { const slide = Math.round(12 * (1 - ease.o(seg(u, k.banner, k.banner + .25)))), y = 80 - slide, s = win(f, 10, y, 160, 30, 'blue');
      report('mc-t', 'MISSÃO CUMPRIDA', text(f, 'MISSÃO CUMPRIDA', 19, y + 7, C.yellow, s.sh)); report('mc-r', 'RECOMPENSA: AGUARDANDO', text(f, 'RECOMPENSA: AGUARDANDO', 19, y + 18, C.silver, s.sh)); }
  };
  let L = { fb, skin: 'night', ui, hud: true };
  if (t >= K.zoom0) { const content = new FB(); drawPhoto(content, t, { glow: 1, glitch: false }); const kk = seg(t, K.zoom0, K.zoom1); if (kk < 1) expandInto(fb, content, THUMB, kk); else fb.d.set(content.d); L.ui = f => {}; L.zoom = true; }
  return L;
}

// ---------- cena 8: a revelação ----------
function s08(t) {
  const fb = new FB(), glitch = (t >= 50.2 && t < 50.55) || (t >= K.msg0 && t < K.msg0 + .5) || (t >= CUE.s08q.t0 && t < CUE.s08q.t0 + .35) || (t >= CUE.s08q.t0 + 1.4 && t < CUE.s08q.t0 + 1.6);
  drawPhoto(fb, t, { glow: 1, glitch });
  const ui = f => {
    if (t >= K.msg0 && t < K.msg1) {
      const slide = Math.round(10 * (1 - ease.o(seg(t, K.msg0, K.msg0 + .2)))), y = 98 - slide, s = win(f, 10, y, 160, 44, 'night');
      ['NÓS SABEMOS', 'O QUE VOCÊ', 'VAI FAZER.'].forEach((ln, i) => { const shown = Math.floor(Math.max(0, t - K.msg0 - .1) * 26); const n = Math.min(ln.length, Math.max(0, shown - [0, 12, 23][i])); if (n > 0) text(f, ln.slice(0, n), 19, y + 7 + i * 11, (Math.floor(t * 9) & 1) && n < ln.length ? C.cyan3 : C.cyan, s.sh); report('msg' + i, ln, { x0: 19, y0: y + 5 + i * 11, x1: 19 + measure(ln), y1: y + 15 + i * 11 }); });
    }
  };
  return { fb, skin: 'night', ui, hud: true, objCyan: true };
}

// ---------- composição ----------
const SCENES = { s01, s02, s03, s04, s05, s06, s07, s08 };
function compose(t) {
  REG.list = [];
  const sc = sceneOf(t), u = t - sc.t0, L = SCENES[sc.id](t), fb = L.fb;
  for (const p of PEAK) if (t >= p - .3 && t < p + .35) { const k = seg(t, p - .3, p + .35), tri = 1 - Math.abs(2 * k - 1), bl = [1, 2, 4, 8, 16][Math.min(4, Math.floor(tri * 5.2))]; mosaic(fb, bl); }
  L.ui(fb);
  if (L.hud) { const [obj, col, alert] = objOf(sc.id, u); hudM(fb, { t, clock: CLOCKS[sc.id], obj, objCol: col, objAlert: alert, coins: '0120' }); }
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
  hudAt: Object.fromEntries([3, 10, 17, 24, 31, 37, 44, 56].map(t => [t, { clock: CLOCKS[sceneOf(t).id], obj: objOf(sceneOf(t).id, t - sceneOf(t).t0)[0] }])),
  key: { K, S2END, BND, PEAK },
  textsAt: Object.fromEntries([3, 6.5, 12.5, 19, 22.5, 31, 38, 44, 47, 52, 56.5, 60].map(t => [t, window.TEXTS(t).map(x => x.text)])),
});
window.READY = true;
