// Cena 8 — o cais antes do amanhecer: Beto de costas (vista no limiar) diante do mar; a Ilha Silêncio sobe do horizonte em ciano (dither).
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';

const HZ = 118;
export function drawPier8(fb, t, o) {
  fb.vgrad(0, 78, 180, HZ - 78, [C.ink, C.night, C.nslate, C.blue]); fb.rect(0, 0, 180, 78, C.ink);
  const rs = mulberry(41); for (let i = 0; i < 50; i++) { const x = Math.floor(rs() * 180), y = 80 + Math.floor(rs() * 34); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.disc(30, 98, 8, C.silver); fb.disc(32, 96, 6, C.white);
  // mar com reflexos (dither) e ondas animadas
  for (let y = HZ; y < 176; y++) for (let x = 0; x < 180; x++) { const k = (y - HZ) / 58; let c = bayer(x, y) < 5 + k * 4 ? C.night : C.nslate; if (((x * 2 + y * 5 + Math.floor(t * 6) * (y & 1 ? 2 : -2)) & 31) === 0) c = C.steel; fb.px(x, y, c); }
  fb.rect(0, HZ, 180, 1, C.slate);
  // cais de tábuas em perspectiva simples, com estacas e corda
  fb.rect(0, 150, 180, 170, C.brown); for (let y = 150; y < 320; y += 6) fb.hl(0, y, 180, C.dbrown); for (let y = 150; y < 320; y += 6) for (let x = ((y - 150) / 6 & 1) * 11; x < 180; x += 37) fb.vl(x, y, 6, C.dbrown);
  fb.rect(0, 148, 180, 3, C.clay); fb.dith(0, 150, 180, 40, C.dbrown, C.brown, 3);
  for (let x = 4; x < 180; x += 30) { fb.rect(x, 132, 3, 18, C.dbrown); fb.rect(x - 1, 130, 5, 3, C.brown); } fb.hl(0, 134, 180, C.brown);
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // Ilha Silêncio: sobe do horizonte, só em ciano (a pista final); dither dissolve de baixo para cima
  const rise = o.island ?? 0;
  if (rise > 0) {
    const x0 = 124, w = 52, hmax = 24, vis = Math.round(hmax * ease.o(rise));
    for (let x = 0; x < w; x++) { const f = x / (w - 1), hh = Math.round(hmax * (Math.sin(Math.PI * Math.pow(f, .8)) * .85 + .15 * Math.sin(f * 17))); const top = HZ - hh;
      for (let y = HZ - 1; y >= top; y--) { const up = HZ - 1 - y; if (up > vis) continue; const lev = (HZ - y) / Math.max(1, hh); const c = (y === top || (up === vis)) ? C.cyan3 : (bayer(x0 + x, y) < 9 + lev * 6 ? C.cyan2 : C.cyan); if (bayer(x0 + x, y) < Math.min(16, rise * 22)) fb.px(x0 + x, y, c); } }
    // farol minúsculo na ilha e brilho
    if (rise > .5) { fb.px(x0 + 30, HZ - 22, C.cyan3); fb.px(x0 + 30, HZ - 21, C.cyan3); fb.px(x0 + 30, HZ - 23, (Math.floor(t * 3) & 1) ? C.white : C.cyan); }
    for (let y = HZ + 1; y < 160; y++) { const k = (y - HZ) / 42; if (k > 1) break; const wob = Math.round(Math.sin(y * .7 + t * 4) * 2 * k); for (let x = 130; x < 174; x++) if (bayer(x + wob, y) < (1 - k) * 4 * rise && ((x + y * 3 + Math.floor(t * 8)) & 3) === 0) fb.px(x, y, C.cyan2); }
  }
  // Beto de costas no limiar do cais, casaco coral com a cauda no vento
  const wob = Math.floor(t * 1.4) & 1;
  fb.blit(person('beto', { pose: 'stand', head: 'back', breath: wob }), 128 - 21, 172 - 44, false, o.sprLut);
}
