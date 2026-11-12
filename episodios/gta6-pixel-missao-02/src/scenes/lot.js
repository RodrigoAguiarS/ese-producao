// Cenas 7 e 8 — o estacionamento abandonado do antigo Cine Aurora (quadro fixo) e a fotografia da maleta.
// A fotografia mostra Beto de costas no Farol ao amanhecer (a Parte 3, ainda por vir): o único elemento ciano do filme é a moldura, o brilho, a legenda e a mensagem.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { car, person } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { reportFull } from '../shared/ui.js';


const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
export const FLOOR = 172, BARREL = { x: 138, top: 152 };
export const THUMB = { x: 126, y: 126, w: 24, h: 15 };              // miniatura da fotografia dentro da maleta aberta (de onde sai o zoom por mosaico)
const HUSK = (() => { const m = Uint8Array.from({ length: 36 }, (_, i) => i); [[C.sky, C.rust], [C.blue, C.dbrown], [C.white, C.clay], [C.yellow, C.brown], [C.green, C.slate], [C.teal, C.slate], [C.sand, C.tan]].forEach(([a, b]) => { m[a] = b; }); return m; })();

export function drawLot(fb, t, o) {
  fb.vgrad(0, 0, 180, 130, [C.ink, C.night, C.nslate, C.plum]);
  const rs = mulberry(23); for (let i = 0; i < 40; i++) { const x = Math.floor(rs() * 180), y = Math.floor(rs() * 96); if ((i + Math.floor(t * 2)) % 7) fb.px(x, y, i % 4 ? C.silver : C.white); }
  // fachada do cine abandonado: reboco, cartazes rasgados, luminoso com letras apagadas (sem texto relatado: o luminoso é ilegível por desenho)
  fb.rect(0, 60, 104, 100, C.nslate); fb.rect(0, 60, 104, 4, C.slate); fb.dith(0, 64, 104, 96, C.night, C.nslate, 5);
  for (let i = 0; i < 3; i++) { fb.rect(8 + i * 32, 90, 24, 36, C.ink); fb.rect(9 + i * 32, 91, 22, 34, i === 1 ? C.slate : C.dbrown); fb.line(9 + i * 32, 91, 30 + i * 32, 124, C.steel); }
  fb.rect(6, 70, 92, 14, C.ink); for (let k = 0; k < 9; k++) { const on = ((k * 7 + Math.floor(t * 3)) % 9) > 2; fb.rect(10 + k * 10, 73, 7, 8, on ? C.crimson : C.night); if (on && k % 3 == 0) fb.px(12 + k * 10, 75, C.red); }
  // cerca com arame farpado à direita
  fb.rect(112, 100, 68, 60, C.nslate); for (let x = 112; x < 180; x += 6) fb.vl(x, 100, 60, C.slate); for (let y = 104; y < 160; y += 8) fb.hl(112, y, 68, C.steel); for (let x = 112; x < 180; x += 6) { fb.px(x, 98, C.silver); fb.px(x + 2, 97, C.silver); }
  // asfalto rachado com vagas apagadas
  fb.rect(0, 160, 180, 160, C.nslate); fb.rect(0, 160, 180, 2, C.steel); fb.dith(0, 162, 180, 60, C.slate, C.nslate, 5);
  for (let i = 0; i < 6; i++) { const x = 8 + i * 30; if (hash(i, 4) > .25) fb.line(x, 188, x + 12, 206, C.steel); }
  for (let i = 0; i < 9; i++) fb.hl(hash(i, 2) * 150, 180 + hash(i, 5) * 60, 8 + hash(i, 8) * 12, C.night);
  // carros enferrujados ao fundo, cones, lixo
  fb.blit(car('van'), 112, 146, false, HUSK); fb.blit(car('taxi'), 36, 148, true, HUSK);
  for (const cx of [20, 104, 160]) { fb.tri(cx, 170, cx + 7, 170, cx + 3, 160, C.orange); fb.rect(cx - 1, 169, 9, 2, C.ink); fb.hl(cx + 1, 165, 5, C.white); }
  // barril com o lugar da maleta
  const B = BARREL; fb.rect(B.x - 8, B.top, 16, 20, C.rust); fb.rect(B.x - 8, B.top, 16, 2, C.orange); fb.rect(B.x - 8, B.top + 7, 16, 1, C.crimson); fb.rect(B.x - 8, B.top + 15, 16, 1, C.crimson); fb.rect(B.x + 4, B.top, 4, 20, C.crimson);
  // poste com a lâmpada falhando e mariposas
  const px = 62; fb.rect(px, 96, 3, 66, C.slate); fb.rect(px - 7, 94, 17, 4, C.steel); const lamp = (Math.floor(t * 9) % 11 > 1);
  fb.rect(px - 5, 98, 13, 2, lamp ? C.yellow : C.nslate);
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  if (lamp) for (let k = 0; k < 3; k++) for (let y = 0; y <= 66 + k * 6; y++) for (let x = -26 - k * 6; x <= 26 + k * 6; x++) { const X = px + 1 + x, Y = 99 + y; if ((x * x) / (26 + k * 6) ** 2 + (y * y) / (68 + k * 6) ** 2 <= 1 && bayer(X, Y) < [4, 2, 1][k]) { const g = fb.get(X, Y), up = { [C.nslate]: C.slate, [C.slate]: C.steel, [C.night]: C.nslate, [C.steel]: C.silver, [C.ink]: C.night }[g]; if (up != null) fb.px(X, Y, up); } }
  for (let i = 0; i < 5; i++) { const a = t * (2 + i * .4) + i * 1.3; fb.px(Math.round(px + 1 + Math.cos(a) * (9 + i * 2)), Math.round(102 + Math.sin(a * 1.3) * (7 + i)), C.white); }
}

