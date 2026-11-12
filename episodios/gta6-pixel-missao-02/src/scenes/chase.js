// Cena 5 — a perseguição vista de cima (mapa top-down, câmera seguindo o conversível). Grade de ruas de 64 px com quadras de telhados, faixas e faixas de pedestres;
// o conversível faz curvas de 90° (derrapando), desvia de uma caixa na pista e de um táxi que cruza; um Corvo bate na caixa e rodopia, o outro fica para trás.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { carTop } from '../shared/extra.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
const ROOF = [C.clay, C.rust, C.sand, C.plum, C.magenta, C.teal, C.blue, C.silver, C.tan, C.orange, C.slate];
const G = 64, RW = 22;                                         // espaçamento da grade e largura das ruas

export function drawCity(fb, t, o) {
  const cx = Math.round(o.cx), cy = Math.round(o.cy);
  fb.rect(0, 0, 180, 320, C.slate); fb.dith(0, 0, 180, 320, C.nslate, C.slate, 4);
  const k0 = Math.floor(cx / G) - 1, k1 = Math.floor((cx + 180) / G) + 1, m0 = Math.floor(cy / G) - 1, m1 = Math.floor((cy + 320) / G) + 1;
  for (let m = m0; m <= m1; m++) for (let k = k0; k <= k1; k++) {
    const bx = k * G + RW / 2 - cx, by = m * G + RW / 2 - cy, bw = G - RW;
    fb.rect(bx, by, bw, bw, C.silver); fb.rect(bx, by, bw, 1, C.white); fb.rect(bx + bw - 1, by, 1, bw, C.steel); fb.rect(bx, by + bw - 1, bw, 1, C.steel);
    const id = k * 131 + m * 17, h = hash(id, 1);
    if (h < .1) { fb.rect(bx + 2, by + 2, bw - 4, bw - 4, C.green); fb.disc(bx + 14, by + 14, 8, C.mgreen); fb.disc(bx + 28, by + 26, 9, C.dgreen); continue; }     // praça
    const split = hash(id, 2) > .5;
    const roofs = split ? [[2, 2, bw - 4, 18], [2, 22, bw - 4, bw - 24]] : [[2, 2, 18, bw - 4], [22, 2, bw - 24, bw - 4]];
    roofs.forEach(([rx, ry, rw, rh], j) => { const c = ROOF[Math.floor(hash(id + j * 7, 3) * ROOF.length)]; fb.rect(bx + rx + 1, by + ry + 1, rw, rh, C.night); fb.rect(bx + rx, by + ry, rw, rh, c); fb.rect(bx + rx, by + ry, rw, 2, C.white === c ? C.silver : C.sand); fb.rect(bx + rx + rw - 2, by + ry, 2, rh, C.nslate);
      if (hash(id + j, 4) > .4) fb.rect(bx + rx + 4, by + ry + 5, 5, 4, C.steel); if (hash(id + j, 5) > .6) fb.rect(bx + rx + rw - 9, by + ry + rh - 8, 4, 4, C.sky); });
  }
  // marcações: faixa central tracejada das ruas e faixas de pedestres nas esquinas
  for (let k = k0; k <= k1; k++) for (let y = 0; y < 320; y++) { const wy = y + cy; if ((wy % 16) < 8 && ((wy % G) > RW / 2 + 5 || (wy % G) < G - RW / 2 - 5)) { const wx = k * G - cx; if (wx > -2 && wx < 182) fb.px(wx, y, C.yellow); } }
  for (let m = m0; m <= m1; m++) for (let x = 0; x < 180; x++) { const wx = x + cx; if ((wx % 16) < 8 && ((wx % G) > RW / 2 + 5 || (wx % G) < G - RW / 2 - 5)) { const wy = m * G - cy; if (wy > -2 && wy < 322) fb.px(x, wy, C.yellow); } }
  for (let m = m0; m <= m1; m++) for (let k = k0; k <= k1; k++) { const ix = k * G - cx, iy = m * G - cy; for (let j = -8; j <= 8; j += 3) { fb.rect(ix + j - 1, iy - RW / 2 - 5, 2, 4, C.white); fb.rect(ix + j - 1, iy + RW / 2 + 1, 2, 4, C.white); fb.rect(ix - RW / 2 - 5, iy + j - 1, 4, 2, C.white); fb.rect(ix + RW / 2 + 1, iy + j - 1, 4, 2, C.white); } }
  applyLUT(fb, 0, 0, 180, 320, o.lut);
}

