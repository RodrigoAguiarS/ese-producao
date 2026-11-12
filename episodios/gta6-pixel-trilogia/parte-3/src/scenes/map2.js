// Mapa da Parte 2 (cena 1): mesmo mapa vertical da Parte 1, agora à noite, com novos marcos (Morro da Antena, Fliperama, Jacarandá),
// rota tracejada que se desenha e marcador coral de Beto. Câmera em inteiros.
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { drawMap, coast } from './map.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

export const ROUTE = [[44, 74], [58, 92], [74, 118], [96, 150], [112, 182], [118, 206]];   // mundo (x, wy): Farol -> Centro Velho

function star(fb, x, y, r, c1, c2) { for (let a = 0; a < 7; a++) { const an = a * Math.PI * 2 / 7; fb.line(x, y, x + Math.round(Math.cos(an) * r), y + Math.round(Math.sin(an) * r), a % 2 ? c1 : c2); } }

export function routePoint(k) {                           // k 0..1 sobre a polilinha
  const L = []; let tot = 0;
  for (let i = 1; i < ROUTE.length; i++) { const d = Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]); L.push(d); tot += d; }
  let a = k * tot;
  for (let i = 0; i < L.length; i++) { if (a <= L[i] || i === L.length - 1) { const f = Math.min(1, a / L[i]); return [ROUTE[i][0] + (ROUTE[i + 1][0] - ROUTE[i][0]) * f, ROUTE[i][1] + (ROUTE[i + 1][1] - ROUTE[i][1]) * f, i, tot]; } a -= L[i]; }
}

export function drawMapNight(fb, camY, t, o) {
  drawMap(fb, camY, t);
  // Morro da Antena (interior, ao norte do Centro): colina escura com a antena de luzes vermelhas
  const my = 118 - camY;
  fb.ell(150, my + 6, 24, 15, C.dgreen); fb.ell(150, my + 4, 20, 11, C.mgreen); fb.ell(148, my + 2, 12, 6, C.green);
  fb.vl(152, my - 16, 20, C.silver); fb.vl(150, my - 12, 14, C.steel); fb.vl(154, my - 12, 14, C.steel); fb.line(150, my - 2, 154, my - 12, C.steel); fb.line(154, my - 2, 150, my - 12, C.steel);
  if (Math.floor(t * 2) & 1) fb.px(152, my - 17, C.red); else fb.px(152, my - 17, C.crimson);
  // Fliperama Cometa (Centro Velho): fachada neon magenta/amarela
  const fy = 200 - camY;
  fb.rect(104, fy, 22, 12, C.ink); fb.rect(105, fy + 1, 20, 10, C.plum); fb.rect(105, fy + 1, 20, 3, (Math.floor(t * 3) & 1) ? C.magenta : C.yellow); fb.rect(110, fy + 6, 10, 5, C.night);
  // Bairro Jacarandá: copas lilás (ameixa/magenta) ao sul do centro
  const jy = 400 - camY;
  for (let i = 0; i < 9; i++) { const x = 126 + (i * 17) % 44, y = jy + (i * 11) % 36; fb.disc(x, y, 6, C.plum); fb.disc(x - 1, y - 1, 4, C.magenta); fb.px(x - 2, y - 2, C.coral === 99 ? 0 : C.white); }
  // luzes noturnas: janelas amarelas nas quadras do centro (dither)
  if (!o.day) { const r = mulberry(5); for (let i = 0; i < 70; i++) { const x = 70 + Math.floor(r() * 100), y = Math.floor(r() * 300) - camY + 10; if (y > 0 && y < 320 && (i + Math.floor(t * 1.2)) % 5) fb.px(x, y, C.yellow); } }
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // rota tracejada + marcador de Beto (coral)
  const p = o.route ?? 0;
  if (p > 0) {
    const [, , seg_, tot] = routePoint(Math.max(.0001, p));
    const N = 160;
    for (let i = 0; i <= N * p; i++) { const [x, wy] = routePoint(i / N); if ((i >> 1) % 2 === 0) { fb.px(Math.round(x), Math.round(wy - camY), C.white); fb.px(Math.round(x), Math.round(wy - camY) + 1, C.ink); } }
    const [bx, bwy] = routePoint(p);
    const X = Math.round(bx), Y = Math.round(bwy - camY);
    fb.rect(X - 3, Y - 3, 7, 7, C.ink); fb.rect(X - 2, Y - 2, 5, 5, C.coral); fb.px(X - 2, Y - 2, C.coral3); fb.rect(X, Y, 2, 2, C.coral2);
  }
  // destino: anel piscando em volta do Centro Velho
  if (o.ring) { const [x, wy] = ROUTE[ROUTE.length - 1]; const Y = Math.round(wy - camY), b = Math.floor(t * 7.5) & 1; fb.frame(x - 8 - b, Y - 8 - b, 17 + 2 * b, 17 + 2 * b, C.yellow); }
  // rótulos (texto diegético, na mesma fonte)
  const lab = (s, x, wy, col, id) => { const y = Math.round(wy - camY); if (y > 78 && y < 176) report(id, s, text(fb, s, x, y, col, C.ink)); };
  if (o.labels !== false) { lab('FAROL', 6, 100, C.white, 'lab-farol'); lab('CENTRO VELHO', 70, 222, C.yellow, 'lab-centro'); lab('MORRO', 128, 96, C.white, 'lab-morro'); }
}
