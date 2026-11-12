// Cenários novos da Missão 05 — a Torre Meridiana (mundo alto para a inclinação vertical), o corredor do Centro Oráculo (rolagem lateral com lasers, portas, câmera),
// o arquivo de monitores, a sala do observador vista de frente (busto de Zeca), o diagrama do Oráculo, o núcleo com o botão e a praça apagando.
// Primitivas e sprites da série são importados; nenhuma cena anterior é executada aqui.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT, sprite, outlined } from '../shared/px.js';
import { text, measure } from '../shared/font.js';
import { report, win } from '../shared/ui.js';
import { securityCam, hero } from '../world.js';
import { racks } from '../assets.js';

export const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
// desenha e registra (readcheck) um texto inteiro
export const tx = (f, id, str, x, y, col, sh = C.ink) => { const b = text(f, str, x, y, col, sh); report(id, str, b); return b; };
const memo = new Map(); const cached = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };

// ---------- tintas por dither (alarme vermelho) ----------
export const ALARM = (() => { const m = Uint8Array.from({ length: 36 }, (_, i) => i); [[24, 27], [23, 6], [22, 5], [21, 7], [20, 4], [19, 2]].forEach(([a, b]) => { m[a] = b; }); return m; })();
export function tint(fb, lut, level) {
  if (level <= 0) return; const lv = Math.round(level * 16);
  for (let y = 0; y < fb.h; y++) for (let x = 0; x < fb.w; x++) if (bayer(x, y) < lv) { const i = y * fb.w + x; fb.d[i] = lut[fb.d[i]]; }
}
const LIFT = (() => { const m = Uint8Array.from({ length: 36 }, (_, i) => i); [[25, 24], [24, 23], [23, 22], [22, 21], [21, 20], [27, 28]].forEach(([a, b]) => { m[a] = b; }); return m; })();
function pool(fb, cx, y0, rx, ry, lv) {                  // poça de luz: dither que clareia um tom
  for (let y = 0; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const X = cx + x, Y = y0 + y; if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1 && bayer(X, Y) < lv) fb.px(X, Y, LIFT[fb.get(X, Y)] ?? fb.get(X, Y)); }
}

// ======================================================================================
// TORRE MERIDIANA — mundo de 180×480: o quadro de 320 linhas desliza em inteiros (0..160)
// ======================================================================================
export const PLAZA = 332, TWH = 480;
const WINS = (() => { const L = []; let id = 0;
  for (let j = 0; j < 30; j++) for (let i = 0; i < 17; i++) L.push([40 + i * 6, 84 + j * 8, id++]);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 13; i++) L.push([52 + i * 6, 63 + j * 8, id++]);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) L.push([68 + i * 6, 46 + j * 8, id++]);
  return L; })();
function towerWorld() {
  return cached('tower', () => {
    const f = new FB(180, TWH);
    f.vgrad(0, 0, 180, 332, [C.ink, C.night, C.nslate, C.plum]);
    const rs = mulberry(11); for (let i = 0; i < 70; i++) f.px(Math.floor(rs() * 180), Math.floor(rs() * 220), i % 4 ? C.silver : C.white);
    f.disc(30, 54, 8, C.silver); f.disc(32, 52, 6, C.white);
    for (let i = 0; i < 16; i++) { const wx = i * 12 - 8, h = 22 + hash(i, 3) * 46; f.rect(wx, PLAZA - h, 10, h, C.nslate); }
    for (let i = 0; i < 12; i++) { const wx = i * 16 + 4, h = 36 + hash(i + 40, 3) * 60; f.rect(wx, PLAZA - h, 13, h, C.plum); f.rect(wx + 1, PLAZA - h, 11, 1, C.magenta); }
    // fuste, recuos, coroa e antena
    f.rect(34, 78, 112, PLAZA - 78, C.nslate); f.rect(34, 78, 4, PLAZA - 78, C.slate); f.rect(142, 78, 4, PLAZA - 78, C.night);
    f.rect(46, 58, 88, 22, C.nslate); f.rect(46, 58, 3, 22, C.slate); f.rect(131, 58, 3, 22, C.night); f.rect(46, 58, 88, 2, C.steel);
    f.rect(62, 40, 56, 20, C.nslate); f.rect(62, 40, 3, 20, C.slate); f.rect(115, 40, 3, 20, C.night); f.rect(62, 40, 56, 2, C.steel);
    f.rect(76, 26, 28, 16, C.slate); f.rect(76, 26, 28, 2, C.silver); f.rect(76, 26, 3, 16, C.steel);
    f.rect(88, 6, 4, 22, C.steel); f.rect(88, 6, 1, 22, C.silver);
    for (const [x, y] of WINS) f.rect(x, y, 3, 3, C.night);
    for (let k = 0; k < 4; k++) { f.rect(34, 78 + 62 * k, 112, 2, C.slate); f.rect(34, 80 + 62 * k, 112, 1, C.ink); }
    // praça, grades do subsolo, entrada e postes
    f.rect(0, PLAZA, 180, TWH - PLAZA, C.nslate); f.dith(0, PLAZA + 2, 180, 60, C.slate, C.nslate, 3);
    for (let k = -9; k <= 9; k++) f.line(90 + k * 10, PLAZA + 3, 90 + k * 38, TWH - 1, C.slate);
    for (const y of [346, 364, 388, 418, 456]) f.hl(0, y, 180, C.slate);
    f.hl(0, PLAZA, 180, C.steel); f.hl(0, PLAZA + 1, 180, C.silver);
    f.rect(54, 338, 72, 14, C.ink); for (let i = 0; i < 9; i++) f.rect(56 + i * 8, 340, 5, 10, C.night);
    f.rect(74, 296, 32, 36, C.steel); f.rect(76, 298, 28, 34, C.ink); f.rect(78, 300, 10, 32, C.night); f.rect(92, 300, 10, 32, C.night); f.rect(88, 300, 4, 32, C.ink);
    f.rect(70, 332, 40, 2, C.silver); f.rect(66, 334, 48, 2, C.steel);
    for (const lx of [14, 166]) { f.rect(lx, 270, 3, 62, C.steel); f.rect(lx - 4, 267, 11, 4, C.silver); f.rect(lx - 3, 271, 9, 2, C.yellow); }
    return f;
  });
}
// off: deslocamento inteiro (0 = coroa, 160 = praça); lights 0..1 (fração de janelas acesas); glow 0..1 (ciano do subsolo)
export function drawTowerView(fb, t, off, o = {}) {
  off = Math.max(0, Math.min(160, Math.round(off)));
  fb.d.set(towerWorld().d.subarray(off * 180, off * 180 + 57600));
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  const L = o.lights ?? 1;
  for (const [x, y, id] of WINS) { const Y = y - off; if (Y < -3 || Y > 319) continue; if (hash(id, 9) < .6 * L && ((id + Math.floor(t * .4)) % 13)) fb.rect(x, Y, 3, 3, hash(id, 5) > .5 ? C.yellow : C.amber); }
  const by = 4 - off; if (by > -3 && L > .15 && (Math.floor(t * 1.7) & 1)) { fb.px(89, by, C.red); fb.px(90, by, C.red); fb.px(89, by + 1, C.hotred); fb.px(90, by + 1, C.hotred); }
  const g = o.glow ?? 1, gy = 340 - off;
  if (g > 0 && gy > -12 && gy < 320) {
    for (let i = 0; i < 9; i++) { const lit = (i + Math.floor(t * 3)) % 5 === 0; fb.rect(56 + i * 8, gy, 5, 10, lit ? C.cyan3 : (g > .5 ? C.cyan2 : C.nslate)); }
    fb.rect(88, 300 - off, 4, 32, g > .5 ? C.cyan2 : C.night); if (Math.floor(t * 3) & 1) fb.vl(89, 300 - off, 32, C.cyan3);
    const pul = (.55 + .45 * Math.sin(t * 3)) * g;
    for (let y = gy - 14; y < gy + 26; y++) for (let x = 44; x < 136; x++) { const k = (y - gy + 14) / 40; if (bayer(x, y) < (1 - Math.abs(k - .45) * 1.7) * 4 * pul && (y < gy || y > gy + 9 || x < 55 || x > 126)) fb.px(x, y, C.cyan2); }
  }
}

// ======================================================================================
// CORREDOR DO CENTRO — rolagem lateral (coordenadas de mundo em px; GF = linha dos pés)
// ======================================================================================
export const GF = 172;
export function drawCorridor(fb, t, cam, o = {}) {
  cam = Math.round(cam);
  fb.rect(0, 0, 180, 62, C.night); fb.dith(0, 30, 180, 32, C.ink, C.night, 5);
  for (const [y, c] of [[10, C.slate], [20, C.steel]]) { fb.rect(0, y, 180, 4, c); fb.hl(0, y, 180, C.silver); fb.hl(0, y + 3, 180, C.ink); }
  for (let i = -1; i < 6; i++) fb.rect(i * 40 - mod(cam, 40), 8, 3, 18, C.ink);
  const wk = Math.floor(cam * .8);
  fb.rect(0, 62, 180, 88, C.nslate); fb.dith(0, 62, 180, 88, C.slate, C.nslate, 3);
  for (let i = -1; i < 7; i++) { const wx = i * 34 - mod(wk, 34); fb.vl(wx, 62, 88, C.night); fb.hl(wx, 104, 34, C.night); }
  for (let i = -1; i < 3; i++) {
    const id = i + Math.floor(wk / 170), wx = i * 170 - mod(wk, 170) + 28;
    if (hash(id, 11) > .12) { fb.rect(wx - 6, 72, 74, 68, C.ink); fb.rect(wx - 4, 74, 70, 64, C.night); racks(fb, t + id, wx, 80, true); fb.frame(wx - 6, 72, 74, 68, C.steel);
      for (let k = 0; k < 3; k++) { const gx = wx - 3 + ((k * 23 + Math.floor(t * 8)) % 60); if (bayer(gx, k) < 6) fb.line(gx, 76, gx - 8, 136, C.slate); } }
  }
  for (let x = 0; x < 180; x++) { const u = Math.floor(wk + x), b = (u >> 3) & 1; fb.px(x, 143, b ? C.yellow : C.ink); fb.px(x, 144, b ? C.yellow : C.ink); fb.px(x, 145, b ? C.ink : C.yellow); }
  fb.rect(0, 150, 180, 170, C.slate); fb.dith(0, 150, 180, 40, C.nslate, C.slate, 5); fb.dith(0, 190, 180, 130, C.night, C.slate, 4); fb.hl(0, 150, 180, C.steel);
  for (let i = -1; i < 8; i++) { const wx = i * 46 - mod(cam, 46); fb.line(wx, 152, wx - 10, 168, C.silver); }
  for (let x = 0; x < 180; x++) if (((cam + x) % 16) < 9) { fb.px(x, 158, C.cyan2); fb.px(x, 159, C.cyan2); }
  const lamps = [];
  for (let i = -1; i < 4; i++) {
    const wx = i * 90 + 20 - mod(cam, 90), id = i + Math.floor(cam / 90), on = o.dark ? false : (id % 5 !== 2 || Math.floor(t * 9 + id) % 4 !== 0); lamps.push([wx, on]);
    fb.rect(wx + 6, 52, 2, 6, C.slate); fb.rect(wx + 26, 52, 2, 6, C.slate); fb.rect(wx, 58, 34, 4, C.ink); fb.rect(wx + 1, 59, 32, 2, on ? C.white : C.nslate);
  }
  lamps.forEach(([wx, on]) => { if (on) { pool(fb, wx + 17, 62, 34, 100, 3); pool(fb, wx + 17, 62, 22, 70, 2); } });
  if (o.alarm) tint(fb, ALARM, o.alarm);
}
export function laserSpan(fb, t, cam, x0, x1, y, on) {
  const a = x0 - cam, b = x1 - cam; if (b < -10 || a > 190) return;
  for (const x of [a, b]) { fb.rect(x - 2, y - 5, 5, 11, C.ink); fb.rect(x - 1, y - 4, 3, 9, C.steel); fb.px(x, y, on ? C.hotred : C.crimson); }
  if (on) { fb.hl(a + 2, y, b - a - 3, C.hotred); fb.hl(a + 2, y + 1, b - a - 3, C.crimson); if (Math.floor(t * 30) & 1) fb.hl(a + 2, y - 1, b - a - 3, C.red); }
}
export function laserCurtain(fb, t, cam, x, on) {
  const a = x - cam; if (a < -10 || a > 190) return;
  fb.rect(a - 3, 62, 7, 5, C.ink); fb.rect(a - 3, 166, 7, 6, C.ink); fb.rect(a - 1, 63, 3, 3, C.steel); fb.rect(a - 1, 167, 3, 4, C.steel);
  if (on) { fb.vl(a, 67, 99, C.hotred); if (Math.floor(t * 30) & 1) { fb.vl(a - 1, 67, 99, C.crimson); fb.vl(a + 1, 67, 99, C.crimson); } }
}
export function blastDoor(fb, t, cam, x, open, lamp = 'auto') {
  const a = x - cam; if (a < -50 || a > 190) return;
  fb.rect(a - 6, 62, 6, 110, C.steel); fb.rect(a + 34, 62, 6, 110, C.steel); fb.rect(a - 6, 56, 46, 8, C.ink); fb.vl(a - 6, 62, 110, C.silver);
  fb.rect(a, 64, 34, 108, C.night);
  if (open > .05) { for (let y = 64; y < 172; y++) for (let xx = 0; xx < 34; xx++) if (bayer(a + xx, y) < 3 + open * 4) fb.px(a + xx, y, C.cyan2); fb.vl(a + 17, 64, 108, C.cyan3); }
  const hw = Math.round(17 * (1 - open));
  for (const side of [0, 1]) { const px = side ? a + 34 - hw : a; if (hw > 0) { fb.rect(px, 64, hw, 108, C.steel); fb.rect(px, 64, hw, 3, C.silver); for (let y = 70; y < 170; y += 9) fb.hl(px, y, hw, C.slate); fb.vl(side ? px : px + hw - 1, 64, 108, C.ink); } }
  const moving = open > .02 && open < .98, col = lamp === 'red' ? ((Math.floor(t * 6) & 1) ? C.red : C.crimson) : moving ? ((Math.floor(t * 6) & 1) ? C.yellow : C.gold) : open >= .98 ? C.green : C.red;
  fb.rect(a + 13, 48, 8, 7, C.ink); fb.rect(a + 14, 49, 6, 5, col);
}
// porta de emergência que desce (persiana): drop 0..1
export function shutter(fb, t, cam, x, drop) {
  const a = x - cam; if (a < -40 || a > 190) return;
  fb.rect(a - 6, 62, 6, 110, C.steel); fb.rect(a + 24, 62, 6, 110, C.steel); fb.rect(a - 6, 56, 36, 8, C.ink);
  const h = Math.round(drop * 108);
  if (h > 0) { fb.rect(a, 64, 24, h, C.steel); for (let y = 66; y < 64 + h; y += 4) fb.hl(a, y, 24, C.slate); fb.rect(a, 64 + h - 6, 24, 6, C.ink); for (let i = 0; i < 24; i += 8) fb.rect(a + i, 64 + h - 5, 4, 4, C.yellow); }
  if (drop > 0 && drop < 1 && (Math.floor(t * 8) & 1)) { fb.rect(a + 9, 48, 7, 6, C.red); }
}
export function wallCam(fb, t, cam, x, tx0) {
  const sx = x - cam; if (sx < -30 || sx > 210) return;
  securityCam(fb, sx, 78, t, tx0 - cam);
  const dirx = tx0 - cam < sx ? -1 : 1, lx = sx + dirx * 5;
  for (let y = 82; y < 172; y++) { const k = (y - 82) / 90, cx = lx + (tx0 - cam - lx) * k, hw = 1 + k * 15; for (let xx = -Math.round(hw); xx <= Math.round(hw); xx++) if (bayer(Math.round(cx) + xx, y) < 3) fb.px(Math.round(cx) + xx, y, C.crimson); }
}

// ======================================================================================
// ARQUIVO DAS MISSÕES — parede de quatro monitores (cada monitor mostra um miniplano ao vivo, reduzido por 2)
// ======================================================================================
export const ARCH = [{ x: 12, y: 80 }, { x: 92, y: 80 }, { x: 12, y: 128 }, { x: 92, y: 128 }];
const NAMES = ['MISSÃO 01', 'MISSÃO 02', 'MISSÃO 03', 'MISSÃO 04'];
// crop de 144×68 de um quadro 180×320 → 72×34 (cada pixel é o canto de um bloco 2×2)
export function shrinkInto(fb, src, sx, sy, dx, dy, w = 72, h = 34) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) fb.px(dx + i, dy + j, src.d[(sy + j * 2) * 180 + sx + i * 2]); }
export function drawArchive(fb, t, o) {
  fb.vgrad(0, 0, 180, 320, [C.ink, C.night, C.nslate, C.night]);
  for (let i = 0; i < 7; i++) { fb.vl(i * 30, 0, 320, C.night); }
  fb.rect(0, 236, 180, 84, C.nslate); fb.dith(0, 236, 180, 84, C.slate, C.nslate, 3); fb.rect(0, 236, 180, 2, C.steel);
  for (let i = -2; i < 10; i++) fb.line(90 + (i - 4) * 12, 238, 90 + (i - 4) * 44, 320, C.slate);
  fb.rect(14, 250, 152, 8, C.ink); fb.rect(18, 252, 144, 3, C.slate); for (let k = 0; k < 12; k++) fb.rect(22 + k * 11, 253, 6, 1, (k + Math.floor(t * 4)) % 5 === 0 ? C.cyan2 : C.steel);
  ARCH.forEach((m, i) => {
    const lit = o.lit[i], on = lit > 0;
    if (on) for (let y = m.y - 6; y < m.y + 52; y++) for (let x = m.x - 6; x < m.x + 82; x++) if ((x < m.x || x >= m.x + 76 || y < m.y || y >= m.y + 46) && bayer(x, y) < 2) fb.px(x, y, C.cyan2);
    fb.rect(m.x, m.y, 76, 46, C.ink); fb.frame(m.x, m.y, 76, 46, on ? C.cyan2 : C.steel); fb.rect(m.x + 2, m.y + 2, 72, 9, C.night);
    tx(fb, 'arq' + i, NAMES[i], m.x + 5, m.y + 3, on ? C.cyan3 : C.steel, C.ink);
    if (on && lit >= 1) shrinkInto(fb, o.mini[i](t), 18, 100, m.x + 2, m.y + 11);
    else { fb.rect(m.x + 2, m.y + 11, 72, 34, C.ink); const k = on ? lit : 0; for (let y = 0; y < 34; y++) for (let x = 0; x < 72; x++) if (hash(x + Math.floor(t * 20) * 7, y + i * 13) < (on ? .5 : .12)) fb.px(m.x + 2 + x, m.y + 11 + y, on && k > .5 ? C.cyan2 : C.nslate); }
    if (on && lit >= 1) { fb.px(m.x + 70, m.y + 6, (Math.floor(t * 2) & 1) ? C.red : C.crimson); fb.px(m.x + 69, m.y + 6, C.red); }
  });
}

// ======================================================================================
// SALA DO OBSERVADOR — de costas (a mesma da Missão 03, com a figura girando) e de frente (Zeca)
// ======================================================================================
function cctv(t, u) {
  const mon = new FB(116, 70); mon.rect(0, 0, 116, 70, C.nslate); mon.rect(0, 43, 116, 27, C.slate);
  for (let i = -1; i < 6; i++) { const x = i * 28 - mod(u * 13, 28); mon.rect(x, 5, 3, 39, C.steel); mon.rect(x + 6, 9, 17, 14, C.ink); mon.rect(x + 7, 10, 15, 12, C.night); }
  const x = 38 + 20 * Math.sin(u * .65); hero(mon, x, 48, t, 'walk'); securityCam(mon, 95, 9, t, x);
  return mon;
}
function roomBase(f) { f.vgrad(0, 0, 180, 320, [C.ink, C.night, C.nslate]); for (let i = 0; i < 7; i++) { f.vl(i * 30, 0, 320, C.nslate); f.hl(0, 29 + i * 38, 180, C.ink); } }
export function drawObserverBack(f, t, u, turn) {
  roomBase(f);
  f.rect(22, 83, 136, 87, C.ink); f.rect(25, 86, 130, 80, C.steel); f.rect(28, 89, 124, 72, C.ink); f.blit(cctv(t, u), 32, 90);
  const bx = 134 - Math.round(4 * turn), head = 143, hw = Math.round(12 - 3 * turn), bw = Math.round(14 - 3 * turn);
  f.ell(bx, head, hw, 14, C.ink); f.rect(bx - bw, head + 10, bw * 2, 39, C.ink); f.rect(bx - 20 + Math.round(3 * turn), head + 28, 40 - Math.round(6 * turn), 7, C.night);
  if (turn > .35) { f.rect(bx - hw - 3, head + 1, 3, 3, C.ink); f.rect(bx - hw - 5, head - 8, 8, 2, C.ink); }
  const move = Math.round(4 * ease.io(seg(u, 1, 2))); f.line(bx - 9, head + 22, bx - 26 - move, head + 28, C.slate); f.rect(bx - 31 - move, head + 26, 7, 3, C.steel);
  f.rect(15, 173, 150, 8, C.ink); f.rect(25, 170, 71, 3, C.slate); for (let k = 0; k < 5; k++) f.rect(29 + k * 11, 171, 6, 1, k === (Math.floor(u) % 5) ? C.cyan2 : C.steel);
  f.rect(107, 184, 52, 82, C.ink); f.rect(114, 266, 8, 54, C.night); f.rect(145, 266, 8, 54, C.night);
}
function bust(eyes, blink, mouth) {
  return cached(`bust${eyes}${blink}${mouth}`, () => outlined(sprite(76, 72, s => {
    const cx = 38, cy = 30;
    s.rect(cx - 33, cy + 22, 66, 40, C.yellow); s.rect(cx + 19, cy + 22, 14, 40, C.gold); s.rect(cx - 33, cy + 22, 66, 2, C.sand);
    s.rect(cx - 9, cy + 24, 18, 4, C.skin2); s.rect(cx - 6, cy + 16, 12, 10, C.skin2);
    s.ell(cx, cy, 15, 18, C.skin); s.ell(cx + 6, cy + 2, 8, 15, C.skin2); s.ell(cx - 2, cy, 12, 16, C.skin);
    s.rect(cx - 17, cy - 2, 3, 7, C.skin); s.rect(cx + 14, cy - 2, 3, 7, C.skin2);
    s.rect(cx - 16, cy - 20, 32, 14, C.red); s.ell(cx, cy - 15, 16, 10, C.red); s.rect(cx - 16, cy - 10, 32, 3, C.crimson); s.rect(cx - 15, cy - 8, 30, 4, C.crimson); s.px(cx - 8, cy - 20, C.hotred); s.px(cx - 7, cy - 21, C.hotred); s.px(cx - 4, cy - 22, C.hotred);
    s.rect(cx - 17, cy - 4, 3, 10, C.dbrown); s.rect(cx + 14, cy - 4, 3, 10, C.dbrown);
    const eye = ex => { if (blink) { s.hl(ex, cy + 1, 6, C.ink); return; } s.rect(ex, cy - 1, 6, 4, C.white); s.rect(ex + 2, cy - 1, 2, 4, eyes ? C.cyan : C.ink); if (eyes) s.px(ex + 2, cy - 1, C.cyan3); };
    eye(cx - 10); eye(cx + 4); s.hl(cx - 11, cy - 4, 8, C.dbrown); s.hl(cx + 3, cy - 4, 8, C.dbrown); s.px(cx - 4, cy - 3, C.dbrown); s.px(cx + 3, cy - 3, C.dbrown);
    s.vl(cx, cy + 3, 6, C.skin2); s.px(cx - 1, cy + 9, C.skin2); s.px(cx + 1, cy + 9, C.skin2); s.rect(cx - 6, cy + 9, 12, 2, C.dbrown); s.px(cx - 7, cy + 10, C.dbrown); s.px(cx + 6, cy + 10, C.dbrown);
    if (mouth) { s.rect(cx - 5, cy + 12, 10, 3, C.ink); s.rect(cx - 3, cy + 13, 6, 1, C.crimson); } else { s.hl(cx - 5, cy + 12, 10, C.ink); s.px(cx - 6, cy + 11, C.ink); s.px(cx + 5, cy + 11, C.ink); }
    s.dith(cx - 12, cy + 14, 24, 3, C.skin2, C.skin, 3);
  })));
}
export function drawObserverFront(f, t, u, o = {}) {
  roomBase(f);
  f.rect(18, 80, 144, 94, C.ink); f.rect(21, 83, 138, 88, C.steel); f.rect(24, 86, 132, 82, C.ink); f.blit(cctv(t, u), 32, 92);
  f.frame(24, 86, 132, 82, C.cyan2);
  for (let y = 84; y < 172; y++) for (let x = 21; x < 159; x++) if ((x < 24 || x > 155 || y < 86 || y > 167) && bayer(x, y) < 3) f.px(x, y, C.cyan2);
  const b = bust(o.eyes ? 1 : 0, (Math.floor(t * 2.1) % 9 === 0) ? 1 : 0, o.talk ? 1 : 0), by = 82 + Math.round(o.breath ? 1 : 0);
  f.blit(b, 90 - 39, by, false, null);
  f.rect(0, 238, 180, 82, C.ink); f.rect(8, 242, 164, 6, C.slate); for (let k = 0; k < 14; k++) f.rect(14 + k * 11, 244, 6, 1, (k + Math.floor(t * 5)) % 6 === 0 ? C.cyan2 : C.steel);
}

// ======================================================================================
// DIAGRAMA DO ORÁCULO (cena 5) e núcleo (cenas 8–9)
// ======================================================================================
export function orb(fb, cx, cy, r, t, o = {}) {      // olho/orbe do Oráculo (ciano protegido)
  const k = o.k ?? 1;
  for (let y = -r - 8; y <= r + 8; y++) for (let x = -r - 8; x <= r + 8; x++) { const d = Math.hypot(x, y); if (d <= r) { const sh = d / r; fb.px(cx + x, cy + y, bayer(cx + x, cy + y) < (1 - sh) * 10 * k + 1 ? C.cyan2 : C.night); } else if (d < r + 7 && bayer(cx + x, cy + y) < (r + 7 - d) * .5 * k) fb.px(cx + x, cy + y, C.cyan2); }
  for (let i = 0; i < 3; i++) { const rr = r - 5 - i * 7 + Math.round(Math.sin(t * 2 + i) * 1.5); if (rr > 3) for (let a = 0; a < 96; a++) { const an = a / 96 * Math.PI * 2; if (bayer(a, i) < 12 * k) fb.px(cx + Math.round(Math.cos(an) * rr), cy + Math.round(Math.sin(an) * rr), i === 0 ? C.cyan : C.cyan2); } }
  const pr = Math.max(2, Math.round(r * .26 * (.85 + .15 * Math.sin(t * 3)))); if (k > .2) { fb.disc(cx, cy, pr, C.cyan); fb.disc(cx - 1, cy - 1, Math.max(1, pr - 2), C.cyan3); fb.px(cx - 2, cy - 2, C.white); }
  const sc = (Math.floor(t * 30) % (r * 2)) - r; if (k > .2) for (let x = -r + 4; x < r - 3; x++) if (Math.hypot(x, sc) < r - 2 && bayer(x, sc) < 6) fb.px(cx + x, cy + sc, C.cyan3);
}
export function drawOracleBg(fb, t) {
  fb.rect(0, 0, 180, 320, C.ink); fb.dith(0, 0, 180, 320, C.night, C.ink, 5);
  for (let y = 0; y < 320; y += 16) fb.hl(0, y, 180, C.night); for (let x = 0; x < 180; x += 18) fb.vl(x, 0, 320, C.night);
  for (let i = 0; i < 18; i++) { const y = mod(i * 29 + Math.floor(t * 38 * (1 + (i % 3) * .3)), 340) - 10, x = (i * 53) % 180; if (bayer(x, y) < 9) fb.hl(x, y, 4 + (i % 4) * 3, C.cyan2); }
  orb(fb, 90, 272, 44, t, { k: .85 });
}
export function drawCoreRoom(fb, t, o = {}) {       // câmara do núcleo vista de trás de Beto: orbe ao fundo, pedestal com o botão em primeiro plano
  const k = o.k ?? 1;
  fb.vgrad(0, 0, 180, 320, [C.ink, C.night, C.nslate, C.night]);
  for (let i = -6; i <= 6; i++) fb.line(90, 168, 90 + i * 30, 320, C.night);
  for (const y of [180, 196, 218, 248, 286]) fb.hl(0, y, 180, C.night);
  for (let i = 0; i < 4; i++) { const y = 180 + i * 28; if (k > .3) for (let x = 0; x < 180; x++) if (bayer(x, y) < 5 * k && ((x + Math.floor(t * 20 * k)) % 14) < 7) fb.px(x, y + i, C.cyan2); }
  fb.rect(0, 80, 14, 92, C.ink); fb.rect(166, 80, 14, 92, C.ink);
  for (let i = 0; i < 5; i++) { const y = 86 + i * 17; fb.rect(2, y, 10, 12, C.night); fb.rect(168, y, 10, 12, C.night); if (k > .3 && (i + Math.floor(t * 2)) % 3) { fb.rect(3, y + 1, 8, 10, C.cyan2); fb.rect(169, y + 1, 8, 10, C.cyan2); } }
  orb(fb, 90, 126, 40, t, { k });
  // pedestal e botão (y 244..280, fora da zona de texto)
  fb.rect(54, 254, 72, 26, C.ink); fb.rect(56, 256, 68, 22, C.steel); fb.rect(56, 256, 68, 3, C.silver); fb.rect(60, 276, 60, 4, C.slate);
  fb.rect(78, 244, 24, 12, C.ink); fb.rect(80, 246, 20, 10, C.night); fb.disc(90, 252, 8, C.ink);
  const pr = o.press ?? 0;
  fb.disc(90, 251 + Math.round(pr * 2), 7, C.crimson); fb.disc(90, 250 + Math.round(pr * 2), 5, pr > .5 ? C.hotred : C.red); fb.px(88, 247 + Math.round(pr * 2), C.white); fb.px(89, 247 + Math.round(pr * 2), C.white);
  if (!pr && (Math.floor(t * 3) & 1)) for (let a = 0; a < 8; a++) fb.px(90 + Math.round(Math.cos(a * .785) * 11), 251 + Math.round(Math.sin(a * .785) * 11), C.yellow);
  if (o.glass !== false && !pr) for (let x = 0; x < 20; x++) if (bayer(x, 0) < 3) fb.px(80 + x, 245, C.white);
}
