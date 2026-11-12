// Cena 6 — a fuga em rolagem lateral: beco de tijolos (A), rua estreita de sobrados (B) e área industrial (C), unidos por pilares-portais em x de mundo fixos
// (cada trecho é desenhado inteiro, com parallax próprio, e as colunas escolhem o trecho pelo x do mundo). Também traz o minimapa de Porto Coral com a rota.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { win } from '../shared/ui.js';
import { coast } from './map.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
export const BND = [250, 520];                               // x de mundo onde o beco vira rua estreita e a rua vira área industrial
export const LANE = { A: 169, B: 181 };
const BRICK = [C.clay, C.rust, C.brown, C.crimson];

function ground(fb, y0, top, bot) { fb.rect(0, y0, 180, 210 - y0, top); fb.dith(0, y0 + 14, 180, 210 - y0 - 14, bot, top, 5); fb.rect(0, y0, 180, 1, C.steel); fb.rect(0, 209, 180, 1, C.ink); fb.rect(0, 210, 180, 110, C.nslate); fb.dith(0, 210, 180, 110, C.night, C.nslate, 6); }
function lane(fb, cam) { for (let x = 0; x < 180; x++) { const u = Math.floor(cam + x); if ((u % 24) < 12) fb.px(x, 175, C.white); } }

// ---- A: beco de tijolos com varal, canos e latas
function alleyA(fb, t, cam) {
  fb.vgrad(0, 0, 180, 44, [C.ink, C.night, C.nslate]);
  const wk = Math.floor(cam * .75);
  fb.rect(0, 40, 180, 120, C.rust);
  for (let y = 40; y < 160; y += 6) for (let x = -((y / 6 & 1) * 6) - mod(wk, 12); x < 184; x += 12) { const id = Math.floor((x + wk) / 12) + y; fb.rect(x, y, 11, 5, BRICK[Math.floor(hash(id, 3) * 4)]); fb.hl(x, y + 5, 12, C.dbrown); }
  for (let i = -1; i < 4; i++) { const wx = i * 60 - mod(wk, 60) + 10, id = i + Math.floor(wk / 60); const lit = hash(id, 8) > .4; fb.rect(wx, 62, 18, 26, C.ink); fb.rect(wx + 1, 63, 16, 24, lit ? C.amber : C.nslate); if (lit) fb.dith(wx + 1, 63, 16, 24, C.yellow, C.amber, 5); fb.rect(wx + 8, 63, 2, 24, C.ink); fb.hl(wx + 1, 75, 16, C.ink); fb.rect(wx - 2, 88, 22, 2, C.steel); }
  fb.rect(0, 150, 180, 10, C.dbrown);
  // varal com roupas balançando (k .75)
  for (let i = -1; i < 3; i++) { const wx = i * 90 - mod(wk, 90), sw = Math.round(Math.sin(t * 1.5 + i) * 1); fb.line(wx, 40, wx + 88, 46, C.ink); for (let j = 0; j < 5; j++) { const x = wx + 10 + j * 15, y = 41 + Math.round(j * 1.2); fb.rect(x + sw, y, 8, 11 + (j & 1) * 3, [C.white, C.sky, C.yellow, C.magenta, C.green][j]); } }
  // canos verticais e vapor
  for (let i = -1; i < 4; i++) { const wx = i * 72 - mod(Math.floor(cam * .75), 72) + 40; fb.rect(wx, 40, 3, 120, C.slate); fb.rect(wx, 40, 1, 120, C.steel); }
  // latas de lixo e caixotes (k 1)
  for (let i = -1; i < 5; i++) { const wx = i * 70 - mod(Math.floor(cam), 70) + 26, id = i + Math.floor(cam / 70); if (hash(id, 4) > .55) { fb.rect(wx, 146, 12, 16, C.steel); fb.rect(wx - 1, 144, 14, 3, C.silver); fb.rect(wx + 2, 150, 1, 10, C.slate); } else if (hash(id, 6) > .5) { fb.rect(wx, 152, 14, 10, C.clay); fb.frame(wx, 152, 14, 10, C.dbrown); } }
  ground(fb, 160, C.nslate, C.night); lane(fb, cam);
}
// ---- B: rua estreita entre sobrados, fios elétricos e placas sem texto
function streetB(fb, t, cam) {
  fb.vgrad(0, 0, 180, 60, [C.ink, C.night, C.nslate, C.plum]);
  const fk = Math.floor(cam * .4), nk = Math.floor(cam * .8);
  for (let i = -1; i < 6; i++) { const wx = i * 40 - mod(fk, 40), id = i + Math.floor(fk / 40), h = 60 + hash(id, 2) * 36; fb.rect(wx, 150 - h, 38, h, C.plum); fb.rect(wx, 150 - h, 38, 2, C.magenta); for (let j = 0; j < h - 8; j += 9) for (let k = 3; k < 34; k += 9) if (hash(id * 9 + k, j) > .35 && (j + k + Math.floor(t * .7)) % 8) fb.rect(wx + k, 150 - h + 6 + j, 5, 5, C.yellow); }
  for (let i = -1; i < 4; i++) { const wx = i * 66 - mod(nk, 66), id = i + Math.floor(nk / 66), h = 56 + hash(id, 5) * 22, c = [C.nslate, C.slate, C.teal, C.blue][Math.floor(hash(id, 7) * 4)];
    fb.rect(wx, 160 - h, 64, h, C.night); fb.rect(wx + 1, 161 - h, 62, h - 1, c); fb.rect(wx, 160 - h, 64, 3, C.ink);
    for (let j = 0; j < 2; j++) for (let k = 0; k < 3; k++) { const lit = hash(id + k, j + 1) > .4; fb.rect(wx + 6 + k * 20, 168 - h + j * 24, 12, 16, C.ink); fb.rect(wx + 7 + k * 20, 169 - h + j * 24, 10, 14, lit ? C.amber : C.nslate); fb.rect(wx + 5 + k * 20, 184 - h + j * 24, 14, 2, C.steel); }
    fb.rect(wx + 26, 128, 12, 32, C.dbrown); fb.rect(wx + 27, 129, 10, 30, C.brown); fb.rect(wx + 36, 144, 1, 2, C.gold); }
  for (let i = -1; i < 4; i++) { const wx = i * 100 - mod(nk, 100); fb.line(wx, 20, wx + 100, 28, C.ink); fb.line(wx + 4, 24, wx + 100, 36, C.ink); }
  ground(fb, 160, C.slate, C.nslate); lane(fb, cam);
  for (let i = -1; i < 4; i++) { const wx = i * 96 - mod(Math.floor(cam), 96) + 50, id = i + Math.floor(cam / 96); if (hash(id, 9) > .5) { fb.disc(wx, 155, 3, C.ink); fb.disc(wx + 14, 155, 3, C.ink); fb.rect(wx - 1, 148, 17, 4, C.red); fb.rect(wx + 8, 143, 5, 5, C.slate); } }
}
// ---- C: área industrial com chaminés, galpões em dente de serra, tanques, canos e jatos de vapor
function industC(fb, t, cam) {
  fb.vgrad(0, 0, 180, 120, [C.ink, C.night, C.nslate, C.plum, C.orange]);
  const ck = Math.floor(cam * .3), mk = Math.floor(cam * .6);
  for (let i = -1; i < 3; i++) { const wx = i * 110 - mod(ck, 110) + 20; fb.rect(wx, 22, 12, 110, C.nslate); fb.rect(wx + 9, 22, 3, 110, C.night); fb.rect(wx - 2, 20, 16, 4, C.slate); for (let y = 30; y < 120; y += 14) fb.rect(wx, y, 12, 3, C.crimson);
    for (let k = 0; k < 9; k++) { const ph = mod(t * .5 + k / 9 + i * .3, 1), x = wx + 6 + Math.round(Math.sin(k * 1.7 + t) * (3 + ph * 6)), y = 20 - Math.round(ph * 36); if (bayer(x, y) < 12 * (1 - ph)) fb.disc(x, y, 3 + Math.round(ph * 4), C.silver); } }
  for (let i = -1; i < 4; i++) { const wx = i * 70 - mod(mk, 70), id = i + Math.floor(mk / 70); fb.rect(wx, 112, 68, 48, C.slate); fb.rect(wx, 112, 68, 3, C.steel); for (let k = 0; k < 4; k++) fb.tri(wx + k * 17, 112, wx + k * 17 + 17, 112, wx + k * 17 + 17, 98, C.nslate);
    if (hash(id, 3) > .45) { fb.rect(wx + 8, 126, 52, 3, C.steel); for (let k = 0; k < 6; k++) fb.rect(wx + 10 + k * 8, 132, 4, 24, k % 2 ? C.dbrown : C.brown); } else { fb.ell(wx + 34, 140, 26, 20, C.steel); fb.rect(wx + 8, 140, 52, 20, C.steel); fb.rect(wx + 8, 150, 52, 10, C.slate); fb.hl(wx + 8, 144, 52, C.silver); } }
  const pk = Math.floor(cam * .9); for (let i = -1; i < 4; i++) { const wx = i * 80 - mod(pk, 80); fb.rect(wx, 148, 80, 4, C.rust); fb.rect(wx, 148, 80, 1, C.orange); fb.rect(wx + 30, 148, 4, 14, C.rust);
    const ph = mod(t * 1.4 + i * .37, 1); if (ph < .6) for (let k = 0; k < 8; k++) { const x = wx + 32 - Math.round(k * 1.4 * ph * 3), y = 146 - Math.round(k * ph * 5); if (bayer(x, y) < 11) fb.disc(x, y, 1 + (k >> 2), C.white); } }
  ground(fb, 160, C.nslate, C.night); lane(fb, cam);
  // faixas de aviso na mureta e luminárias alaranjadas
  for (let i = -1; i < 4; i++) { const wx = i * 64 - mod(Math.floor(cam), 64) + 14; fb.rect(wx, 150, 28, 8, C.ink); for (let k = 0; k < 28; k += 8) fb.rect(wx + k, 150, 4, 8, C.yellow); }
}
const SUB = [alleyA, streetB, industC];
const LUTS = ['noite', 'luar', 'noite'];

// compõe os trechos por coluna do mundo e desenha os pilares-portais nas fronteiras
export function drawRun(fb, t, o) {
  const cam = Math.round(o.cam);
  const seg0 = x => (x < BND[0] ? 0 : x < BND[1] ? 1 : 2);
  const need = new Set(); for (const x of [cam, cam + 179]) need.add(seg0(x)); if (BND.some(b => b > cam && b < cam + 180)) { need.add(seg0(cam)); need.add(seg0(cam + 179)); }
  const bufs = {}; for (const k of need) { const b = new FB(); SUB[k](b, t, cam); applyLUT(b, 0, 0, 180, 320, o.luts[k]); bufs[k] = b; }
  for (let x = 0; x < 180; x++) { const b = bufs[seg0(cam + x)]; for (let y = 0; y < 320; y++) fb.d[y * 180 + x] = b.d[y * 180 + x]; }
  for (const bx of BND) { const x = bx - cam - 8; if (x > -18 && x < 182) { fb.rect(x, 24, 16, 186, C.ink); fb.rect(x + 1, 24, 2, 186, C.steel); fb.rect(x - 4, 24, 24, 5, C.ink); fb.rect(x - 4, 24, 24, 1, C.silver); for (let y = 40; y < 200; y += 12) fb.rect(x + 5, y, 6, 2, C.slate); } }
}

// minimapa de Porto Coral (janela azul, sem texto): costa, Porto, Centro, Fábricas, Jacarandá, a rota percorrida e o marcador coral de Beto
const ROUTE = [[70, 470], [62, 400], [52, 335], [85, 300], [118, 250], [146, 276], [160, 330], [158, 378], [150, 410]];
export function routeAt(p) { const L = []; let tot = 0; for (let i = 1; i < ROUTE.length; i++) { const d = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); L.push(d); tot += d; } let a = p * tot; for (let i = 0; i < L.length; i++) { if (a <= L[i] || i === L.length - 1) { const f = Math.min(1, a / L[i]); return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * f, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * f]; } a -= L[i]; } }
export const P5 = (() => { let a = 0, tot = 0; for (let i = 1; i < ROUTE.length; i++) { const d = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); if (i <= 5) a += d; tot += d; } return a / tot; })();
export function minimap(fb, t, x, y, w, h, prog) {
  const s = win(fb, x, y, w, h, 'night'), sc = .27, wy0 = 238, X = wx => x + 4 + Math.round((wx - 14) * .215), Y = wy => y + 4 + Math.round((wy - wy0) * sc);
  for (let j = 0; j < h - 8; j++) { const wy = wy0 + j / sc, cxm = coast(wy); for (let i = 0; i < w - 8; i++) { const wx = 14 + i / .215; fb.px(x + 4 + i, y + 4 + j, wx < cxm - 2 ? C.blue : wx < cxm + 12 ? C.tan : C.mgreen); } }
  fb.rect(X(14), Y(318), 12, 7, C.brown); fb.rect(X(14), Y(318), 12, 1, C.clay);                       // Porto
  fb.rect(X(104), Y(246), 14, 9, C.silver); fb.rect(X(104), Y(246), 14, 1, C.white);                    // Centro Velho (parte sul)
  fb.rect(X(160), Y(338), 8, 8, C.steel); fb.rect(X(162), Y(334), 2, 5, C.slate);                       // Fábricas
  for (let i = 0; i < 5; i++) fb.disc(X(128 + (i * 9) % 22), Y(392 + (i * 7) % 24), 2, i & 1 ? C.magenta : C.plum);   // Jacarandá
  const N = 90; for (let i = 0; i <= N * Math.min(1, prog); i++) { const [rx, ry] = routeAt(i / N); if ((i >> 1) % 2 === 0) fb.px(X(rx), Y(ry), C.white); }
  const [bx, by] = routeAt(Math.min(1, prog)); const bX = X(bx), bY = Y(by);
  fb.rect(bX - 2, bY - 2, 5, 5, C.ink); fb.rect(bX - 1, bY - 1, 3, 3, C.coral); if (Math.floor(t * 4) & 1) fb.px(bX, bY, C.coral3);
}
