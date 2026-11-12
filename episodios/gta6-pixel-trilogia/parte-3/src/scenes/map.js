// Visão de mapa de cima de Porto Coral (cena 3): pan vertical em pixels inteiros, trânsito e pessoas em rotas fixas.
import { FB, C, bayer, mulberry, mod, seg, ease } from '../shared/px.js';
import { palm } from '../shared/sprites.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
export const coast = wy => 48 + 13 * Math.sin(wy / 52) + 7 * Math.sin(wy / 19 + 1.3);
const ROOF = [C.clay, C.rust, C.sand, C.plum, C.magenta, C.teal, C.blue, C.silver, C.tan, C.orange];

export function drawMap(fb, camY, t) {
  const wave = Math.floor(t * 4);
  for (let y = 0; y < 320; y++) {
    const wy = y + camY, cx = coast(wy), road0 = cx + 15, road1 = cx + 28;
    for (let x = 0; x < 180; x++) {
      let c;
      if (x < cx - 2) {                                       // mar
        const d = (cx - x) / 60;
        c = d > .55 ? C.blue : d > .2 ? (bayer(x, wy) < 7 ? C.blue : C.sky) : C.sky;
        if (((x + wy * 2 + wave * 3) & 15) === 0 && bayer(x, wy) < 8) c = C.white;
        if (((x * 3 + wy + wave * 5) & 31) === 3) c = C.silver;
      } else if (x < cx + 12) {                                // praia
        c = x < cx + 1 ? C.white : (bayer(x, wy) < 9 ? C.sand : C.tan);
        if (x < cx + 3 && x >= cx - 2) c = (bayer(x, wy) < 8 ? C.silver : C.white);
      } else if (x < road0) c = C.silver;                      // calçada
      else if (x < road1) {                                    // avenida
        c = C.slate; if (x === Math.floor((road0 + road1) / 2) && (wy % 12) < 7) c = C.yellow;
      } else if (x < road1 + 3) c = C.silver;
      else c = bayer(x, wy) < 5 ? C.mgreen : C.green;            // quadras/gramado
      fb.d[y * 180 + x] = c;
    }
  }
  // quadras e prédios
  const gx0 = 3, row = 34;
  for (let wy0 = Math.floor((camY - 30) / row) * row; wy0 < camY + 350; wy0 += row) {
    const cxm = coast(wy0 + 14) + 31;
    for (let bx = cxm; bx < 190; bx += 25) {
      const h1 = hash(Math.floor(bx / 25), wy0), h2 = hash(wy0, Math.floor(bx / 25) + 9);
      if (h1 < .12) continue;                                  // praça/vazio
      const w = 14 + Math.floor(h2 * 8), hh = 18 + Math.floor(h1 * 10);
      const y = wy0 - camY + 4, rc = ROOF[Math.floor(h1 * 99) % ROOF.length];
      const center = wy0 > 150 && wy0 < 270 && bx > 90;
      const big = center ? 4 : 0;
      fb.rect(bx + 2, y + 2, w + big, hh + big, C.night);                              // sombra
      fb.rect(bx, y, w + big, hh + big, rc); fb.rect(bx, y, w + big, 2, C.white === rc ? C.silver : lighter(rc)); fb.rect(bx + w + big - 2, y, 2, hh + big, darker(rc));
      fb.rect(bx + 2, y + 4, w + big - 6, 1, darker(rc));
      if (center) { fb.rect(bx + 3, y + 6, w - 4, hh - 6, C.nslate); for (let k = 0; k < 3; k++) fb.rect(bx + 4, y + 8 + k * 6, w - 6, 3, C.sky); }
      else fb.rect(bx + 4, y + hh - 6, 4, 6, C.dbrown);
    }
  }
  // palmeiras ao longo da calçada (vistas de cima: estrelas verdes)
  for (let wy = Math.floor(camY / 26) * 26; wy < camY + 340; wy += 26) {
    const x = coast(wy) + 13, y = wy - camY + 6;
    star(fb, x, y, 6, C.dgreen, C.green); fb.px(x, y, C.dbrown);
  }
  // pontas: farol (península), porto (cais), quiosques da praia
  landmarks(fb, camY, t);
  // trânsito e pessoas em rotas fixas
  const r = mulberry(21);
  const car = [[C.red, 0], [C.yellow, 1], [C.sky, 2], [C.white, 3], [C.green, 4], [C.sand, 5], [C.magenta, 6]];
  car.forEach(([c, i], k) => {
    const speed = (i % 2 ? 26 : -22) + (i * 3), lane = i % 2 ? 7 : 2;
    const wy = mod(i * 97 + t * speed, 640) - 40;
    const cx = coast(wy) + 16 + lane, y = Math.round(wy - camY);
    if (y > -8 && y < 328) { fb.rect(cx, y, 4, 7, c); fb.rect(cx, y + (speed > 0 ? 5 : 0), 4, 2, C.ink); fb.rect(cx + 1, y + (speed > 0 ? 1 : 3), 2, 2, C.sky); }
  });
  for (let i = 0; i < 16; i++) { const wy = mod(i * 41 + t * (3 + i % 4), 640), cx = coast(wy) + 4 + (i * 5 % 8), y = Math.round(wy - camY);
    if (y > -3 && y < 322) { fb.px(cx, y, [C.red, C.yellow, C.white, C.magenta][i % 4]); fb.px(cx, y + 1, C.ink); } }
}
const lighter = c => ({ [C.clay]: C.tan, [C.rust]: C.orange, [C.sand]: C.white, [C.plum]: C.magenta, [C.magenta]: C.coral, [C.teal]: C.mgreen, [C.blue]: C.sky, [C.silver]: C.white, [C.tan]: C.sand, [C.orange]: C.amber }[c] ?? c);
const darker = c => ({ [C.clay]: C.brown, [C.rust]: C.crimson, [C.sand]: C.tan, [C.plum]: C.night, [C.magenta]: C.plum, [C.teal]: C.night, [C.blue]: C.night, [C.silver]: C.steel, [C.tan]: C.clay, [C.orange]: C.rust }[c] ?? c);
function star(fb, x, y, r, c1, c2) { for (let a = 0; a < 7; a++) { const an = a * Math.PI * 2 / 7; fb.line(x, y, x + Math.round(Math.cos(an) * r), y + Math.round(Math.sin(an) * r), a % 2 ? c1 : c2); } }

function landmarks(fb, camY, t) {
  // península do farol (topo do mapa)
  const fy = 68 - camY;
  if (fy > -60 && fy < 360) {
    fb.ell(40, fy + 6, 30, 22, C.sand); fb.ell(40, fy + 4, 26, 18, C.mgreen); fb.ell(40, fy + 2, 20, 12, C.green);
    fb.rect(58, fy + 14, 40, 3, C.brown); fb.rect(58, fy + 17, 40, 1, C.dbrown);          // píer curto
    // farol visto de cima/frente: base estriada
    fb.disc(38, fy, 8, C.ink); fb.disc(38, fy, 7, C.white);
    for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3; fb.line(38, fy, 38 + Math.round(Math.cos(an) * 7), fy + Math.round(Math.sin(an) * 7), a % 2 ? C.red : C.white); }
    fb.disc(38, fy, 3, C.yellow); fb.px(38, fy, C.white);
    star(fb, 20, fy + 12, 6, C.dgreen, C.green); star(fb, 60, fy - 4, 5, C.dgreen, C.green);
  }
  // porto (cais): piers, contêineres, barco
  const py = 330 - camY;
  if (py > -50 && py < 370) {
    fb.rect(20, py, 50, 4, C.brown); fb.rect(20, py + 20, 54, 4, C.brown); fb.rect(20, py + 40, 40, 4, C.brown);
    const cols = [C.red, C.blue, C.yellow, C.green, C.orange, C.slate];
    for (let i = 0; i < 8; i++) for (let k = 0; k < 2; k++) { fb.rect(64 + i * 6, py + 6 + k * 10, 5, 9, cols[(i * 3 + k) % 6]); fb.rect(64 + i * 6, py + 6 + k * 10, 5, 1, C.white); }
    fb.rect(24, py + 6, 18, 8, C.white); fb.rect(24, py + 6, 18, 2, C.blue); fb.tri(42, py + 6, 42, py + 14, 50, py + 10, C.white);
  }
  // praia do sol: quiosques de palha e guarda-sóis
  const by = 470 - camY;
  if (by > -60 && by < 380) {
    for (let i = 0; i < 6; i++) { const x = coast(by + i * 12) + 4 + (i % 2) * 5, y = by + i * 12; const c = [C.red, C.yellow, C.sky, C.white, C.magenta, C.green][i]; fb.disc(x, y, 4, C.ink); fb.disc(x, y, 3, c); fb.px(x, y, C.white); }
    // quiosque da Dona Cida (telhado de palha, balcão)
    const kx = coast(by + 28) + 6, ky = by + 28; fb.rect(kx - 3, ky - 4, 22, 14, C.ink); fb.rect(kx - 2, ky - 3, 20, 12, C.gold); fb.rect(kx - 2, ky - 3, 20, 2, C.yellow);
    for (let i = 0; i < 20; i += 3) fb.rect(kx - 2 + i, ky - 3, 1, 12, C.amber);
    fb.rect(kx + 4, ky + 9, 8, 2, C.yellow);
    for (let i = 0; i < 6; i++) fb.px(coast(by + i * 11 + 4) + 2 + (i * 5 % 7), by + i * 11 + 4, C.white);
  }
}
