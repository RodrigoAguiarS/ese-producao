// Cena 7 — créditos sobre o mapa (STYLE §11): o mesmo mapa de cima de Porto Coral, agora de manhã e sem ciano (a ilha sumiu), com a câmera subindo
// em inteiros enquanto Dona Cida, Seu Tonico e os figurantes voltam para casa. Os créditos entram por páginas na janela azul.
import { FB, C, bayer, mulberry, mod, seg, ease } from '../shared/px.js';
import { drawMapNight } from './map2.js';
import { coast } from './map.js';
import { text, measure } from '../shared/font.js';
import { win, report } from '../shared/ui.js';

export const PAGES = [
  [['PORTO CORAL', C.yellow], ['DE MARINA VAZ', C.white], ['MARÉ ALTA', C.silver]],
  [['ARQUIVO 02', C.white], ['BETO - 100%', C.gold], ['SALVO: HOJE', C.white]],
];

// figurantes vistos de cima (3 px de largura): cabeça, corpo, pernas que alternam; chapéu/lenço para Tonico e Cida
function tiny(fb, x, y, o, t) {
  const step = (Math.floor(t * 6) + (o.ph | 0)) & 1;
  fb.rect(x - 1, y + 3, 3, 1, C.ink); fb.px(x - 1 + step * 2, y + 4, C.ink); fb.px(x + 1 - step * 2, y + 4, C.ink);   // pernas
  fb.rect(x - 1, y, 3, 3, o.body); fb.px(x - 1, y, o.body2 ?? o.body);                                                 // corpo
  fb.rect(x - 1, y - 2, 3, 2, o.skin ?? C.skin);                                                                          // cabeça
  if (o.hat) fb.rect(x - 2, y - 3, 5, 1, o.hat); else if (o.hair != null) fb.rect(x - 1, y - 3, 3, 1, o.hair);
  fb.px(x - 2, y + 1, C.ink); fb.px(x + 2, y + 1, C.ink);
}

const PEOPLE = [
  { body: C.red, hair: C.ink }, { body: C.sky, hair: C.dbrown }, { body: C.white, hair: C.ink }, { body: C.magenta, hair: C.ink },
  { body: C.orange, hair: C.brown }, { body: C.mgreen, hair: C.ink }, { body: C.yellow, hair: C.dbrown }, { body: C.plum, hair: C.ink },
];

export function drawCredits(fb, camY, t, o) {
  drawMapNight(fb, camY, t, { lut: o.lut, route: 0, ring: false, day: true, labels: false });
  // moradores indo para casa: andam pela calçada e entram numa quadra (x aumenta no último trecho)
  const rr = mulberry(404), u = o.u;
  for (let i = 0; i < 14; i++) {
    const ys = 130 + Math.floor(rr() * 460), dy = (rr() < .5 ? -1 : 1) * (22 + Math.floor(rr() * 40)), off = Math.floor(rr() * 6), delay = rr() * .25;
    const p = Math.min(1, Math.max(0, (u / 6.6 - delay) / (1 - delay))), wy = ys + dy * p;
    const x = coast(wy) + 5 + off + (p > .72 ? Math.round((p - .72) / .28 * (27 - off)) : 0);
    if (p >= 1) continue;      // já entrou em casa
    tiny(fb, Math.round(x), Math.round(wy - camY), { ...PEOPLE[i % PEOPLE.length], ph: i }, t);
  }
  // Dona Cida e Seu Tonico caminham juntos pela calçada, sempre no quadro, voltando para casa (para o norte, com a câmera)
  const wyc = camY + 262;
  const bx0 = coast(wyc) + 12;
  walker(fb, bx0, 262, { body: C.mgreen, apron: C.yellow, skin: C.clay, hat: C.yellow, hatW: 7, ph: 0 }, t);
  walker(fb, bx0 + 12, 263, { body: C.slate, skin: C.skin2, hat: C.tan, hatW: 9, rod: true, ph: 1 }, t);
}

// figurante maior (7 px de largura) para Dona Cida e Seu Tonico: chapéu/lenço, avental, vara de pescar
function walker(fb, x, y, o, t) {
  const step = (Math.floor(t * 6) + (o.ph | 0)) & 1;
  fb.rect(x - 2, y + 7, 2, 2, C.ink); fb.rect(x + 1, y + 7, 2, 2, C.ink); fb.px(x - 2 + step * 3, y + 9, C.ink); fb.px(x + 2 - step * 3, y + 9, C.ink);
  fb.rect(x - 3, y, 7, 7, C.ink); fb.rect(x - 2, y + 1, 5, 6, o.body); if (o.apron) fb.rect(x - 1, y + 3, 3, 4, o.apron);
  fb.rect(x - 2, y - 4, 5, 4, o.skin); fb.rect(x - 3, y - 6, o.hatW, 2, o.hat); fb.rect(x - 2, y - 7, o.hatW - 2, 1, o.hat);
  if (o.rod) { fb.line(x + 4, y + 2, x + 11, y - 12, C.brown); fb.px(x + 11, y - 13, C.silver); fb.line(x + 11, y - 12, x + 11, y - 6, C.silver); }
}

// janela de créditos: página que entra rolando de baixo e fica parada; devolve a página mostrada (índice) ou -1
export function creditsPage(fb, t, pages) {
  let page = -1;
  for (let i = 0; i < pages.length; i++) if (t >= pages[i].t0 && t < pages[i].t1) page = i;
  if (page < 0) return -1;
  const P = pages[page], lines = PAGES[page], k = ease.o(seg(t, P.t0, P.t0 + .45)), slide = Math.round(18 * (1 - k));
  const x = 10, y = 82 + slide, w = 160, h = 56;
  const s = win(fb, x, y, w, h, 'night');
  lines.forEach(([str, col], i) => {
    const yy = y + 9 + i * 14, bx = { x0: x + 9, y0: yy - 2, x1: x + 9 + measure(str), y1: yy + 8 };
    text(fb, str, x + 9, yy, col, s.sh);
    if (k >= 1) report('cred-' + page + '-' + i, str, bx);
  });
  return page;
}
