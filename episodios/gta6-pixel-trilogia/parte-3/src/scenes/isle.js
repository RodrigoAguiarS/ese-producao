// Cena 3 — Ilha Silêncio: vista de costas no limiar. Beto diante da porta de ferro do Arquivo 00; o relógio da parede (ciano) para em 04:44,
// as ondas congelam num quadro e as estrelas param de piscar. A porta sobe no fim, deixando escapar a luz ciano do arquivo.
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

export const DOOR = { x: 76, y: 128, w: 28, h: 44 };
export function drawIsle(fb, t, o) {
  const tf = Math.min(t, o.freeze ?? 1e9);                           // tempo "congelado" para ondas e estrelas
  fb.vgrad(0, 0, 180, 120, [C.ink, C.night, C.nslate, C.blue]);
  const r = mulberry(21); for (let i = 0; i < 44; i++) { const x = Math.floor(r() * 180), y = Math.floor(r() * 90); if ((i + Math.floor(tf * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.dith(0, 100, 180, 20, C.plum, C.blue, 5);
  // mar dos dois lados do rochedo (ondas que congelam)
  for (let y = 116; y < 172; y++) for (let x = 0; x < 180; x++) { const k = (y - 116) / 56; let c = bayer(x, y) < 5 + k * 5 ? C.night : C.nslate; if (((x * 2 + y * 5 + Math.floor(tf * 5) * (y & 1 ? 2 : -2)) & 31) === 0) c = C.steel; fb.px(x, y, c); }
  fb.rect(0, 116, 180, 1, C.slate);
  // rochedo escuro e o chão de pedra diante do bunker
  fb.ell(90, 176, 118, 26, C.dbrown); fb.ell(90, 174, 108, 20, C.brown); fb.rect(0, 172, 180, 148, C.dbrown); fb.dith(0, 172, 180, 12, C.brown, C.dbrown, 7);
  for (let i = 0; i < 18; i++) { const x = (i * 29 + 7) % 180, y = 180 + (i * 37) % 90; fb.rect(x, y, 3 + (i % 3), 2, i % 2 ? C.ink : C.brown); }
  { const rr = mulberry(55); for (let i = 0; i < 40; i++) { const x = Math.floor(rr() * 180), y = 196 + Math.floor(rr() * 110), w2 = 4 + Math.floor(rr() * 8); fb.rect(x, y, w2, 2 + (i & 1), i % 3 ? C.ink : C.brown); if (i % 3 === 0) fb.hl(x, y - 1, w2 - 1, C.clay); } }
  // bunker de concreto do Arquivo 00
  fb.rect(40, 90, 100, 82, C.nslate); fb.rect(40, 90, 100, 3, C.steel); fb.rect(40, 93, 100, 1, C.slate); fb.dith(40, 94, 100, 78, C.slate, C.nslate, 5);
  for (let x = 44; x < 138; x += 22) fb.vl(x, 96, 74, C.night);
  fb.rect(36, 84, 108, 8, C.slate); fb.rect(36, 84, 108, 2, C.silver); fb.rect(36, 91, 108, 1, C.night);
  fb.rect(126, 64, 2, 20, C.steel); fb.ell(127, 62, 7, 4, C.silver); fb.ell(127, 63, 5, 2, C.steel);   // antena parabólica no telhado
  // placa e porta
  fb.rect(62, 112, 56, 13, C.ink); fb.frame(62, 112, 56, 13, C.steel);
  const D = DOOR, open = o.open ?? 0, vis = Math.round(D.h * (1 - open));
  fb.rect(D.x - 3, D.y - 3, D.w + 6, D.h + 3, C.ink);
  // interior (luz do arquivo) revelado quando a porta sobe
  for (let y = D.y; y < D.y + D.h; y++) for (let x = D.x; x < D.x + D.w; x++) fb.px(x, y, bayer(x, y) < 6 + (y - D.y) / 6 ? C.cyan2 : C.night);
  if (vis > 0) { fb.rect(D.x, D.y, D.w, vis, C.slate); fb.dith(D.x, D.y, D.w, vis, C.nslate, C.slate, 6); for (let y = D.y + 4; y < D.y + vis; y += 8) fb.hl(D.x, y, D.w, C.nslate); fb.rect(D.x + (D.w >> 1), D.y, 1, vis, C.night); fb.rect(D.x + D.w - 5, D.y + (vis >> 1), 2, 5, C.gold); fb.rect(D.x, D.y + vis - 2, D.w, 2, C.steel); }
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // depois da LUT: ciano e coral (protegidos)
  const nm = 'ARQUIVO 00'; report('arq00', nm, text(fb, nm, 90 - (measure(nm) >> 1), 115, C.cyan, null));
  const cx = 90, cy = 100, rr = 8;
  fb.disc(cx, cy, rr + 1, C.ink); fb.disc(cx, cy, rr, C.cyan2); fb.disc(cx, cy, rr - 1, C.white);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; fb.px(cx + Math.round(Math.sin(a) * (rr - 2)), cy - Math.round(Math.cos(a) * (rr - 2)), C.steel); }
  const ah = (4 + 44 / 60) / 12 * 2 * Math.PI, am = 44 / 60 * 2 * Math.PI;
  fb.line(cx, cy, cx + Math.round(Math.sin(ah) * 4), cy - Math.round(Math.cos(ah) * 4), C.ink); fb.line(cx, cy, cx + Math.round(Math.sin(am) * 6), cy - Math.round(Math.cos(am) * 6), C.cyan); fb.px(cx, cy, C.cyan3);
  if (open > 0) { // luz ciano escapando pelo chão
    for (let y = D.y + D.h; y < D.y + D.h + 40; y++) { const k = (y - D.y - D.h) / 40, hw = Math.round(14 + k * 34 * open); for (let x = 90 - hw; x < 90 + hw; x++) if (bayer(x, y) < (1 - k) * 7 * open) fb.px(x, y, (bayer(x + 1, y) & 1) ? C.cyan2 : C.cyan); }
  }
  // Beto de costas no limiar (casaco coral com a cauda); respira 1 px
  fb.blit(person('beto', { pose: 'stand', head: 'back', breath: Math.floor(t * 1.4) & 1 }), 90 - 21, 173 - 44, false, o.sprLut);
}
