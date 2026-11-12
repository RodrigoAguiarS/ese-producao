// Cena 3 — Morro da Antena: inclinação vertical em inteiros pela torre da Rádio Coral FM (mundo: wy 0 no céu .. 520 na base da colina).
import { FB, C, bayer, mulberry, mod, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

const TX = 96, TOP = 90, BASE = 452;

export function drawHill(fb, camY, t, o) {
  const sy = wy => wy - camY;
  fb.vgrad(0, 0, 180, 320, [C.ink, C.night, C.nslate, C.blue, C.blue]);
  // o gradiente cobre a tela; o céu "sobe" com a câmera: estrelas em coordenadas de mundo
  const r = mulberry(12);
  for (let i = 0; i < 90; i++) { const x = Math.floor(r() * 180), wy = Math.floor(r() * 420), y = sy(wy); if (y >= 0 && y < 320 && (i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.disc(30, sy(120), 11, C.silver); fb.disc(32, sy(118), 9, C.white); fb.px(27, sy(123), C.steel); fb.px(30, sy(128), C.steel);
  for (let i = 0; i < 4; i++) fb.rect(mod(i * 77 + t * 2, 250) - 40, sy(200 + i * 55), 46, 3, C.nslate);
  // colinas
  fb.ell(40, sy(560), 120, 110, C.dgreen); fb.ell(150, sy(570), 110, 110, C.dgreen); fb.ell(96, sy(580), 130, 130, C.mgreen);
  for (let x = 0; x < 180; x += 3) { const hy = 452 + Math.round(8 * Math.sin(x / 19) + 3 * Math.sin(x / 7)); fb.vl(x, sy(hy), 3, C.green); fb.px(x, sy(hy) - 1, C.mgreen); }
  fb.dith(0, sy(470), 180, 30, C.dgreen, C.mgreen, 6); fb.rect(0, sy(500), 180, 400, C.dgreen); fb.dith(0, sy(500), 180, 20, C.mgreen, C.dgreen, 5);
  // casinha do locutor com letreiro e janela acesa
  const hx = 126, hy = 424;
  fb.rect(hx, sy(hy), 44, 30, C.ink); fb.rect(hx + 1, sy(hy) + 1, 42, 28, C.slate); fb.tri(hx - 3, sy(hy) + 1, hx + 47, sy(hy) + 1, hx + 22, sy(hy) - 12, C.brown); fb.rect(hx - 3, sy(hy), 50, 2, C.dbrown);
  fb.rect(hx + 5, sy(hy) + 9, 14, 11, C.ink); fb.rect(hx + 6, sy(hy) + 10, 12, 9, C.yellow); fb.rect(hx + 11, sy(hy) + 10, 2, 9, C.gold);
  fb.rect(hx + 28, sy(hy) + 9, 10, 20, C.dbrown); fb.px(hx + 30, sy(hy) + 20, C.gold);
  // torre: duas pernas convergentes, travessas, diagonais e luzes vermelhas piscando
  const legL = wy => Math.round(TX - 2 - (BASE - wy) / (BASE - TOP) * -0 - 1 - 16 * (wy - TOP) / (BASE - TOP));
  const legR = wy => Math.round(TX + 3 + 16 * (wy - TOP) / (BASE - TOP));
  for (let wy = TOP; wy <= BASE; wy++) { const y = sy(wy); fb.px(legL(wy) - 1, y, C.ink); fb.px(legR(wy) + 1, y, C.ink); fb.px(legL(wy), y, C.silver); fb.px(legR(wy), y, C.steel); fb.px(legL(wy) + 1, y, C.steel); fb.px(legR(wy) - 1, y, C.slate); }
  for (let wy = TOP + 10, k = 0; wy < BASE; wy += 22, k++) {
    const a = legL(wy), b = legR(wy), a2 = legL(wy + 22), b2 = legR(wy + 22);
    fb.hl(a, sy(wy), b - a + 1, C.steel); fb.line(a, sy(wy), b2, sy(wy + 22), C.slate); fb.line(b, sy(wy), a2, sy(wy + 22), C.slate);
  }
  for (const [wy, ph] of [[TOP - 6, 0], [196, 1], [320, 0]]) { const on = ((Math.floor(t * 2) + ph) & 1); fb.disc(TX, sy(wy), 2, on ? C.red : C.crimson); if (on) { fb.px(TX - 4, sy(wy), C.hotred); fb.px(TX + 4, sy(wy), C.hotred); } }
  fb.vl(TX, sy(TOP - 14), 10, C.silver);
  // cerca na base
  for (let x = 74; x < 120; x += 4) { fb.vl(x, sy(BASE - 5), 8, C.steel); } fb.hl(74, sy(BASE - 2), 46, C.silver);
  // ondas de sinal (anéis em dither) a partir da luz do topo: ciano quando a notícia é do futuro
  if (o.rings) { const k = o.rings; for (let q = 0; q < 3; q++) { const rr = ((t * 14 + q * 22) % 66) + 6; for (let a = 0; a < 90; a++) { const an = a / 90 * Math.PI * 2, x = Math.round(TX + Math.cos(an) * rr), y = Math.round(sy(TOP - 6) + Math.sin(an) * rr * .8); if (bayer(x, y) < 6) fb.px(x, y, k === 2 ? C.cyan : C.silver); } } }
  if (o.lut) applyLUT(fb, 0, 0, 180, 320, o.lut);
  const sl = o.spriteLut;
  if (o.beto !== false) fb.blit(person('beto', { pose: 'stand', head: 'back', breath: Math.floor(t * 1.6) & 1 }), 38, sy(472) - 44, false, sl);
}
