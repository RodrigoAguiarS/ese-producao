// Cenas 7 e 8 — a tela do terminal roubado (tela cheia, ciano: PROJETO ORÁCULO / CENTRO DE CONTROLE e um corte da Torre Meridiana com o subsolo marcado)
// e o mirante noturno com a Torre Meridiana à distância (o arranha-céu mais alto da cidade, com um brilho ciano discreto na base).
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { text, measure } from '../shared/font.js';
import { reportFull } from '../shared/ui.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
export const SCR = { x: 64, y: 124, w: 16, h: 10 };            // retângulo da tela do dispositivo na cena 7 (de onde sai o zoom por mosaico)

// torre em corte: arranha-céu com janelas, coroa e o bloco do subsolo marcado em ciano
function towerCut(fb, t, x, y0) {
  fb.rect(x - 1, y0 - 1, 28, 42, C.ink); fb.rect(x, y0, 26, 40, C.nslate);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) if (hash(i + 5, j) > .25) fb.rect(x + 3 + i * 6, y0 + 3 + j * 4, 3, 2, C.yellow);
  fb.rect(x + 10, y0 - 7, 6, 7, C.slate); fb.rect(x + 12, y0 - 14, 2, 8, C.steel); if (Math.floor(t * 2) & 1) fb.px(x + 12, y0 - 15, C.red);
  fb.hl(x - 14, y0 + 40, 54, C.steel);                                                                              // linha do solo
  fb.rect(x - 12, y0 + 42, 50, 18, C.ink); fb.frame(x - 12, y0 + 42, 50, 18, C.cyan);
  for (let i = 0; i < 6; i++) fb.rect(x - 9 + i * 8, y0 + 46, 5, 10, (i + Math.floor(t * 3)) % 6 === 0 ? C.cyan3 : C.cyan2);     // racks do centro de controle
  if (Math.floor(t * 4) & 1) { fb.px(x + 13, y0 + 38, C.cyan3); fb.px(x + 13, y0 + 40, C.cyan3); }
  fb.line(x + 13, y0 + 41, x + 13, y0 + 42, C.cyan);
}
export function drawTerminal(fb, t, o) {
  fb.rect(0, 0, 180, 320, C.ink);
  for (let y = 0; y < 320; y++) for (let x = 0; x < 180; x++) { if (y % 8 === 0 && bayer(x, y) < 7) fb.px(x, y, C.cyan2); else if (x % 12 === 0 && bayer(x, y) < 3) fb.px(x, y, C.cyan2); }
  const sw = (Math.floor(t * 40) % 320); fb.hl(0, sw, 180, C.cyan2);                                                  // varredura
  if (o.glitch) for (let k = 0; k < 7; k++) { const y = Math.floor(hash(k, Math.floor(t * 15)) * 320); fb.hl(Math.floor(hash(k, 3) * 60), y, 80 + k * 6, C.cyan); }
  fb.frame(4, 80, 172, 92, C.cyan); fb.frame(6, 82, 168, 88, C.cyan2);
  const n = Math.floor(Math.max(0, t - o.t0) * 32);
  const L = [['PROJETO ORÁCULO', 86, C.cyan3], ['CENTRO DE CONTROLE', 97, C.cyan], ['TORRE MERIDIANA', 108, C.white]];
  L.forEach(([str, y, col], i) => { const a = [0, 16, 35][i], k = Math.max(0, Math.min(str.length, n - a)); if (k > 0) text(fb, str.slice(0, k), 14, y, col, C.ink); reportFull('term' + i, str, { x0: 14, y0: y - 2, x1: 14 + measure(str), y1: y + 8 }); });
  towerCut(fb, t, 120, 98);
}

// mirante com a cidade à noite e a Torre Meridiana (a mais alta); aviso vermelho na coroa e brilho ciano no subsolo
export function drawSkyline(fb, t, o) {
  fb.vgrad(0, 0, 180, 150, [C.ink, C.night, C.nslate, C.plum]);
  const rs = mulberry(41); for (let i = 0; i < 46; i++) { const x = Math.floor(rs() * 180), y = Math.floor(rs() * 110); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.disc(30, 54, 8, C.silver); fb.disc(32, 52, 6, C.white);
  for (let i = 0; i < 16; i++) { const id = i, wx = i * 12 - 8, h = 12 + hash(id, 3) * 24; fb.rect(wx, 150 - h, 10, h, C.nslate); for (let j = 0; j < h - 4; j += 5) if (hash(id, j) > .5) fb.px(wx + 3 + (j & 1) * 3, 150 - h + 3 + j, C.amber); }
  for (let i = 0; i < 12; i++) { const id = i + 40, wx = i * 16 + 4, h = 20 + hash(id, 3) * 34; fb.rect(wx, 156 - h, 13, h, C.plum); fb.rect(wx + 1, 156 - h, 11, 1, C.magenta); for (let j = 0; j < h - 4; j += 5) for (let k = 2; k < 11; k += 4) if (hash(id * 7 + k, j) > .45 && (j + k + Math.floor(t * .6)) % 9) fb.px(wx + k, 156 - h + 3 + j, C.yellow); }
  // Torre Meridiana: fuste com janelas, recuos e antena
  const X = 108, TOP = 22, BASE = 158;
  fb.rect(X, TOP + 20, 30, BASE - TOP - 20, C.nslate); fb.rect(X + 4, TOP + 6, 22, 16, C.nslate); fb.rect(X + 9, TOP - 2, 12, 10, C.slate); fb.rect(X + 14, TOP - 18, 2, 18, C.steel);
  fb.rect(X, TOP + 20, 3, BASE - TOP - 20, C.slate); fb.rect(X + 27, TOP + 20, 3, BASE - TOP - 20, C.night);
  for (let j = 0; j < 28; j++) for (let i = 0; i < 5; i++) if (hash(i + 9, j) > .3 + (1 - (o.lights ?? 1)) * .7 && (j + i + Math.floor(t * .5)) % 11) fb.rect(X + 3 + i * 5, TOP + 24 + j * 4, 3, 2, hash(i, j + 4) > .5 ? C.yellow : C.amber);
  if ((o.lights ?? 1) > .5) for (let j = 0; j < 3; j++) fb.rect(X + 6, TOP + 9 + j * 5, 18, 2, C.yellow);
  fb.rect(X + 11, TOP + 3, 8, 1, C.white); if ((o.lights ?? 1) > .15 && (Math.floor(t * 1.7) & 1)) fb.px(X + 14, TOP - 19, C.red);
  // colina do mirante, grade e Brisa estacionado
  fb.rect(0, 158, 180, 162, C.dbrown); fb.dith(0, 158, 180, 14, C.brown, C.dbrown, 7); fb.rect(0, 158, 180, 2, C.brown); fb.dith(0, 172, 180, 148, C.ink, C.dbrown, 4);
  for (let x = 0; x < 180; x += 10) fb.rect(x, 164, 2, 8, C.steel); fb.hl(0, 164, 180, C.silver);
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // nuvens que derivam, faróis de carros pela cidade e o facho giratório da coroa da torre (movimento contínuo na cena parada)
  for (let i = 0; i < 4; i++) { const wx = mod(i * 70 - Math.floor(t * 7), 260) - 40, y = 30 + i * 17; for (let x = 0; x < 52; x++) for (let j = 0; j < 4; j++) if (bayer(wx + x, y + j) < 9 - Math.abs(j - 1.5) * 3) { const g = fb.get(wx + x, y + j); if (g !== T) fb.px(wx + x, y + j, (j & 1) ? C.slate : C.steel); } }
  for (let i = 0; i < 14; i++) { const x = mod(i * 17 + Math.floor(t * (i & 1 ? 14 : -11)), 200) - 10, y = 150 + (i % 3); fb.px(x, y, i & 1 ? C.yellow : C.red); fb.px(x + 1, y, i & 1 ? C.white : C.crimson); }
  { const ang = -1.35 + Math.sin(t * .7) * .7, ox = X + 14, oy = TOP - 16; for (let k = 6; k < 120; k++) for (let j = -Math.round(1 + k * .1); j <= Math.round(1 + k * .1); j++) { const x = Math.round(ox + Math.cos(ang) * k - Math.sin(ang) * j), y = Math.round(oy + Math.sin(ang) * k + Math.cos(ang) * j); if (bayer(x, y) < 5 - k / 30 && y < 140) { const g = fb.get(x, y), up = { [C.ink]: C.night, [C.night]: C.nslate, [C.nslate]: C.slate, [C.plum]: C.magenta, [C.slate]: C.steel }[g]; if (up != null) fb.px(x, y, up); } } }
  // brilho ciano do subsolo (protegido): faixa ao pé da torre que pulsa, e linhas finas até a cidade
  const pul = (.6 + .4 * Math.sin(t * 3)) * (o.glow ?? 1);
  for (let y = 142; y < 160; y++) for (let x = X - 14; x < X + 44; x++) { const k = (y - 142) / 18; if (bayer(x, y) < (1 - Math.abs(k - .5) * 1.6) * 7 * pul) fb.px(x, y, (x + y) & 1 ? C.cyan2 : C.cyan); }
  if ((o.glow ?? 1) > 0) for (let i = 0; i < 5; i++) { const y = 156 + (i & 1), x0 = X - 14 - i * 12 - mod(Math.floor(t * 20), 12); if (bayer(x0, y) < 8) fb.hl(x0, y, 4, C.cyan2); }
}
