// Cena 2 — Fliperama Cometa (Centro Velho): salão com fileira de máquinas; a máquina central roda Porto Coral dentro de Porto Coral
// (recursão: a tela mostra o próprio salão, em miniatura, com o Beto de dentro olhando para fora). Tudo em índices de paleta.
import { FB, C, bayer, mulberry, mod } from '../shared/px.js';
import { person } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

export const SCREEN = { x: 76, y: 106, w: 28, h: 22 };       // tela da máquina central (retângulo da miniatura)
const CAB = [[0, 26, C.magenta, C.plum], [34, 26, C.yellow, C.gold], [68, 44, C.sky, C.blue], [120, 26, C.green, C.mgreen], [154, 26, C.orange, C.rust]];

function attract(fb, x, y, w, h, t, k) {                    // tela de "atração" das máquinas comuns: barras e pontos
  fb.rect(x, y, w, h, C.ink);
  const f = Math.floor(t * 6);
  for (let i = 0; i < 5; i++) { const bh = 3 + ((f + i * 3 + k * 5) % 7); fb.rect(x + 2 + i * 4, y + h - 2 - bh, 3, bh, [C.red, C.yellow, C.green, C.sky, C.magenta][(i + k) % 5]); }
  if (((f + k) & 3) === 0) fb.rect(x + 2, y + 2, w - 4, 1, C.white);
}

// o = { t, depth, inner(fb)->void (desenha o nível seguinte numa FB 180x320), betoX }
export function drawArcade(fb, t, o) {
  const depth = o.depth || 0;
  // parede escura com listras de neon
  fb.rect(0, 0, 180, 158, C.night); for (let x = 0; x < 180; x += 10) fb.rect(x, 0, 5, 158, C.ink);
  fb.dith(0, 78, 180, 30, C.ink, C.night, 6);
  // letreiro neon (magenta/amarelo) + cometa
  const sg = 'FLIPERAMA COMETA', sw = measure(sg) + 12, sx = (180 - sw) >> 1;
  fb.rect(sx - 1, 84, sw + 2, 15, C.ink); fb.rect(sx, 85, sw, 13, C.plum); fb.frame(sx, 85, sw, 13, (Math.floor(t * 3) & 1) ? C.magenta : C.coral === 0 ? 0 : C.magenta);
  { const b = text(fb, sg, sx + 6, 89, (Math.floor(t * 3) & 1) ? C.yellow : C.gold, C.ink); if (o.rep) report('arc-sign', sg, b); }
  fb.line(sx + 2, 100, sx + 12, 104, C.silver); fb.disc(sx + 13, 105, 2, C.white);
  // chão com carpete xadrez escuro
  fb.rect(0, 150, 180, 170, C.nslate);
  for (let y = 150; y < 320; y += 8) for (let x = ((y - 150) / 8 & 1) * 8; x < 180; x += 16) fb.rect(x, y, 8, 8, C.night);
  for (let x = 0; x < 180; x += 4) fb.px(x, 152 + ((x >> 2) & 1) * 6, C.plum);
  fb.rect(0, 150, 180, 2, C.ink);
  // fileira de máquinas
  CAB.forEach(([x, w, c1, c2], i) => {
    const big = i === 2, top = big ? 94 : 104, bot = 156;
    fb.rect(x, top, w, bot - top, C.ink); fb.rect(x + 1, top + 1, w - 2, bot - top - 2, C.dbrown);
    fb.rect(x + 1, top + 1, 3, bot - top - 2, c1); fb.rect(x + w - 4, top + 1, 3, bot - top - 2, c2);       // arte lateral
    fb.rect(x + 4, top + 1, w - 8, big ? 8 : 6, c1); fb.rect(x + 4, top + 1, w - 8, 1, C.white);            // marquise
    const sx = big ? SCREEN.x : x + 4, sy = big ? SCREEN.y : top + 10, sw2 = big ? SCREEN.w : w - 8, sh = big ? SCREEN.h : 16;
    fb.rect(sx - 1, sy - 1, sw2 + 2, sh + 2, C.ink);
    if (big) {
      if (o.inner && depth < 2) {                                                                      // recursão: o salão dentro da tela
        const sub = new FB(180, 320, 0); o.inner(sub);
        for (let j = 0; j < sh; j++) for (let k = 0; k < sw2; k++) fb.px(sx + k, sy + j, sub.get(Math.floor(k * 180 / sw2), 80 + Math.floor(j * 96 / sh)));
      } else { fb.rect(sx, sy, sw2, sh, C.ink); const r = mulberry(Math.floor(t * 12)); for (let q = 0; q < 24; q++) fb.px(sx + Math.floor(r() * sw2), sy + Math.floor(r() * sh), r() > .5 ? C.cyan : C.cyan3); }
      if (depth >= 1) fb.frame(sx - 1, sy - 1, sw2 + 2, sh + 2, (Math.floor(t * 7.5) & 1) ? C.cyan : C.cyan2);   // moldura ciano: é uma pista
    } else attract(fb, sx, sy, sw2, sh, t, i);
    const py = sy + sh + 3;                                                                              // painel de controle
    fb.rect(x + 3, py, w - 6, 5, C.slate); fb.rect(x + 3, py, w - 6, 1, C.steel);
    fb.rect(x + 6, py - 3, 2, 4, C.silver); fb.disc(x + 6, py - 4, 1, C.red);
    [C.yellow, C.sky, C.green].forEach((cc, k) => fb.px(x + w - 12 + k * 3, py + 2, cc));
    fb.rect(x + (w >> 1) - 3, bot - 8, 6, 5, C.ink); fb.px(x + (w >> 1), bot - 6, C.gold);                // fenda de ficha
  });
  // Beto: de costas no nível 0; no nível 1+ a cópia de dentro está de frente, olhando para fora (olhos ciano)
  const bx = (o.betoX ?? 69), by = 126;
  const spr = depth === 0 ? person('beto', { pose: 'stand', head: 'back', breath: Math.floor(t * 1.6) & 1 })
    : person('beto', { pose: 'stand', head: 'front', cyanEyes: true, breath: Math.floor(t * 1.6) & 1 });
  fb.blit(spr, bx, by);
}
