// Cena 7 — Bairro Jacarandá, casa de Marina: fachada à noite com jacarandás e janela acesa; zoom por mosaico para a fita e o retrato.
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';
import { portrait } from '../shared/extra.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

export const WIN = { x: 68, y: 110, w: 46, h: 34 };      // janela acesa (de onde sai a miniatura que expande)

function jacaranda(fb, x, y, s, t, seed) {              // copa de jacarandá: manchas ameixa/magenta com dither e pétalas
  const rnd = mulberry(seed);
  fb.rect(x - 2, y, 5, 40, C.dbrown); fb.rect(x - 2, y, 2, 40, C.brown); fb.line(x, y + 4, x - 12, y - 6, C.dbrown); fb.line(x, y + 8, x + 12, y - 2, C.dbrown);
  for (let i = 0; i < 16; i++) { const cx = x + Math.round((rnd() - .5) * 46), cy = y - 8 + Math.round((rnd() - .5) * 22), r = 6 + Math.floor(rnd() * 5); fb.disc(cx, cy, r, C.plum); fb.disc(cx - 1, cy - 1, r - 2, i % 2 ? C.magenta : C.plum); }
  for (let i = 0; i < 30; i++) { const cx = x + Math.round((rnd() - .5) * 54), cy = y - 14 + Math.round((rnd() - .5) * 28); if (bayer(cx, cy) < 7) fb.px(cx, cy, C.magenta); }
  for (let i = 0; i < 7; i++) { const px = x - 24 + Math.floor(rnd() * 48), py = y + 12 + ((Math.floor(t * 12) * 2 + i * 9) % 54); fb.px(px, py, C.magenta); }
}

// interior visto pela janela (miniatura) e, em tela cheia, o close da fita; o = { t, closeup }
function cassette(fb, x, y, w, h, o) {
  fb.rect(x, y, w, h, C.ink); fb.rect(x + 1, y + 1, w - 2, h - 2, C.slate); fb.rect(x + 1, y + 1, w - 2, 2, C.steel);
  fb.rect(x + 8, y + 5, w - 16, h - 15, C.sand); fb.rect(x + 8, y + 5, w - 16, 1, C.white); fb.rect(x + 8, y + h - 11, w - 16, 1, C.tan);
  fb.rect(x + (w >> 1) - 14, y + h - 9, 28, 7, C.ink); fb.disc(x + (w >> 1) - 7, y + h - 6, 2, C.silver); fb.disc(x + (w >> 1) + 7, y + h - 6, 2, C.silver);
  for (let i = 0; i < 3; i++) { fb.px(x + 3, y + 3 + i * 4, C.silver); fb.px(x + w - 4, y + 3 + i * 4, C.silver); }
}

export function drawHouse(fb, t, o) {
  // céu noturno com lua, rua inclinada e casas baixas
  fb.vgrad(0, 0, 180, 130, [C.ink, C.night, C.plum, C.nslate]); const rs = mulberry(5);
  for (let i = 0; i < 55; i++) { const x = Math.floor(rs() * 180), y = 80 + Math.floor(rs() * 40); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.disc(26, 98, 8, C.silver); fb.disc(28, 96, 6, C.white);
  fb.rect(0, 130, 180, 20, C.nslate); for (let x = 0; x < 180; x += 14) { const h = 12 + (x * 7) % 18; fb.rect(x, 130 - h, 11, h, C.night); fb.rect(x, 130 - h, 11, 2, C.plum); fb.px(x + 3, 130 - h + 6, C.yellow); }
  // casa de Marina (azul-petróleo com telhado de barro), porta e placa quase apagada
  fb.rect(40, 112, 100, 46, C.ink); fb.rect(41, 113, 98, 44, C.teal); fb.dith(41, 113, 98, 44, C.dgreen, C.teal, 4);
  fb.tri(34, 113, 146, 113, 90, 88, C.ink); fb.tri(38, 112, 142, 112, 90, 92, C.clay); fb.rect(38, 110, 104, 4, C.brown);
  fb.rect(110, 126, 20, 32, C.ink); fb.rect(111, 127, 18, 31, C.dbrown); fb.rect(113, 129, 6, 12, C.brown); fb.rect(121, 129, 6, 12, C.brown); fb.rect(125, 144, 2, 4, C.gold);
  fb.rect(104, 117, 32, 8, C.ink); fb.rect(105, 118, 30, 6, C.slate); for (let k = 0; k < 5; k++) fb.hl(109 + k * 5, 120 + (k & 1) * 3, 3 + (k % 2), (Math.floor(t * 2) % 5) ? C.steel : C.slate);   // placa apagada: só riscos, sem letras legíveis
  // janela acesa com a cena de dentro (mesa, abajur, fita no gravador)
  const W = WIN;
  fb.rect(W.x - 2, W.y - 2, W.w + 4, W.h + 4, C.ink); fb.rect(W.x, W.y, W.w, W.h, C.sand); fb.dith(W.x, W.y, W.w, W.h, C.yellow, C.sand, 5);
  fb.rect(W.x, W.y + 24, W.w, 10, C.brown); fb.rect(W.x + 3, W.y + 21, 14, 4, C.slate); cassette(fb, W.x + 24, W.y + 16, 14, 9, o);
  fb.rect(W.x + 38, W.y + 8, 2, 14, C.slate); fb.tri(W.x + 34, W.y + 8, W.x + 44, W.y + 8, W.x + 39, W.y + 2, C.gold);
  fb.rect(W.x + (W.w >> 1) - 1, W.y, 2, W.h, C.brown);
  // cerca baixa e calçada
  fb.rect(0, 158, 180, 16, C.silver); fb.rect(0, 158, 180, 1, C.white); for (let x = 0; x < 180; x += 4) fb.vl(x, 150, 8, (x >> 2) & 1 ? C.steel : C.slate); fb.hl(0, 152, 180, C.steel);
  jacaranda(fb, 20, 100, 1, t, 3); jacaranda(fb, 160, 96, 1, t, 9);
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // Beto chega à janela (de lado), olha
  const w = seg(t, o.t0, o.t1);
  fb.blit(person('beto', w < 1 ? { pose: 'walk', f: Math.floor(t * 10) % 4 } : { pose: 'stand', breath: Math.floor(t * 1.6) & 1 }), Math.round(-14 + 66 * ease.io(w)), 128, false, o.sprLut);
}

// close da fita em tela cheia (conteúdo da expansão): cassete com a frase, foto de Marina em retrato 32×32 e plaquinha
export function drawTape(fb, t, o) {
  fb.rect(0, 0, 180, 320, C.dbrown);
  for (let y = 78; y < 200; y += 6) fb.hl(0, y, 180, y % 12 ? C.brown : C.dbrown);
  fb.rect(0, 78, 180, 100, C.brown); for (let y = 78; y < 178; y += 7) fb.hl(0, y, 180, C.dbrown); fb.dith(0, 78, 180, 30, C.ink, C.brown, 5);
  // foto emoldurada de Marina (retrato 32×32 nativo; pisca uma vez)
  const px = 18, py = 82;
  fb.rect(px - 3, py - 3, 38, 38, C.ink); fb.rect(px - 2, py - 2, 36, 36, C.tan); fb.rect(px - 1, py - 1, 34, 34, C.sand);
  fb.blit(portrait('marina', { blink: o.blink }), px, py);
  const s1 = 'MARINA VAZ', s2 = 'MARÉ ALTA';
  fb.rect(60, 86, 98, 26, C.ink); fb.rect(61, 87, 96, 24, C.nslate);
  report('tape-name', s1, text(fb, s1, 66, 91, C.white, C.ink)); report('tape-sub', s2, text(fb, s2, 66, 101, C.steel, C.ink));
  // cassete
  const x = 20, y = 128, w = 140, h = 46;
  cassette(fb, x, y, w, h, o);
  const lines = ['A CIDADE FOI FEITA', 'PARA ESPERAR ALGUÉM'];
  const shown = o.words ?? 99;                                    // palavras reveladas (sincronizadas com a voz)
  let k = 0;
  lines.forEach((ln, i) => {
    let cx = x + 18; const yy = y + 9 + i * 10;
    ln.split(' ').forEach(wd => { const cyan = wd === 'ALGUÉM'; if (k < shown) { if (cyan) fb.rect(cx - 2, yy - 3, measure(wd) + 4, 12, C.ink); text(fb, wd, cx, yy, cyan ? C.cyan : C.ink, null); } cx += measure(wd) + 5; k++; });
    if (o.rep) report('tape-l' + i, ln, { x0: x + 18, y0: yy - 2, x1: x + 18 + measure(ln) + 5 * (ln.split(' ').length - 1) - ln.split(' ').length + 1, y1: yy + 8 });
  });
  fb.line(x + 12, y + 29, x + w - 14, y + 28, C.tan);
}
