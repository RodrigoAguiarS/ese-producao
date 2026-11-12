// Quarto de Beto, 1995 (cenas 1, 2 e 8). Desenhado direto com índices escuros da paleta (luz por dither), sem alfa.
import { FB, C, sprite, outlined, bayer, mulberry, seg, ease, applyLUT, makeLUTs } from '../shared/px.js';
const LUTS = makeLUTs();
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';
import { person } from '../shared/sprites.js';

export const TV = { x: 12, y: 72, w: 72, h: 44, sx: 19, sy: 78, sw: 50, sh: 32 };   // moldura e tela (visão frontal)
export const BACK_TV = { x: 38, y: 58, w: 104, h: 62, sx: 48, sy: 66, sw: 74, sh: 46 };

// cartucho: sprite pequeno (mão) — corpo cinza, etiqueta areia, adesivo coral
export const cartridge = sprite(11, 13, s => {
  s.rect(0, 1, 11, 12, C.steel); s.rect(1, 0, 9, 1, C.silver); s.rect(0, 1, 1, 11, C.silver); s.rect(10, 2, 1, 10, C.slate);
  s.rect(2, 3, 7, 5, C.sand); s.rect(2, 7, 7, 1, C.tan); s.rect(3, 4, 4, 1, C.ink); s.rect(3, 6, 3, 1, C.ink);
  s.rect(2, 10, 7, 2, C.slate); s.px(8, 4, C.coral); s.px(8, 5, C.coral); s.px(7, 5, C.coral2);
});

function wallpaper(fb) {
  fb.rect(0, 0, 180, 122, C.nslate);
  for (let x = 0; x < 180; x += 12) fb.rect(x, 0, 6, 122, C.night);
  for (let y = 0; y < 122; y += 12) for (let x = 3; x < 180; x += 12) fb.px(x + (y & 12 ? 6 : 0), y + 4, C.slate);
  fb.rect(0, 118, 180, 4, C.dbrown); fb.rect(0, 118, 180, 1, C.brown);
}
function floor(fb) {
  fb.rect(0, 122, 180, 198, C.dbrown);
  for (let y = 122; y < 320; y += 11) fb.rect(0, y, 180, 1, C.ink);
  for (let y = 122; y < 320; y += 11) for (let x = ((y - 122) / 11 & 1) * 20; x < 180; x += 40) fb.rect(x, y, 1, 11, C.ink);
  fb.dith(0, 122, 180, 14, C.ink, C.dbrown, 6);
}
function window_(fb, x, y, w, h, t) {
  fb.rect(x - 2, y - 2, w + 4, h + 4, C.brown); fb.rect(x, y, w, h, C.ink);
  fb.vgrad(x, y, w, h, [C.ink, C.night, C.nslate]);
  const r = mulberry(11);
  for (let i = 0; i < 16; i++) { const sx = x + 2 + Math.floor(r() * (w - 4)), sy = y + 2 + Math.floor(r() * (h * .55)); if ((i + Math.floor(t * 1.5)) % 5) fb.px(sx, sy, i % 3 ? C.silver : C.white); }
  fb.disc(x + w - 10, y + 9, 4, C.silver); fb.disc(x + w - 9, y + 8, 3, C.white); fb.px(x + w - 11, y + 10, C.steel);
  // prédios ao longe com janelas acesas
  for (let i = 0; i < 6; i++) { const bx = x + i * 8 - 2, bh = 14 + ((i * 7) % 12); fb.rect(bx, y + h - bh, 7, bh, C.night); for (let k = 0; k < 4; k++) if ((i + k * 3) % 3) fb.px(bx + 2 + (k & 1) * 3, y + h - bh + 3 + k * 4, C.yellow); }
  fb.rect(x + (w >> 1) - 1, y, 2, h, C.brown); fb.rect(x, y + (h >> 1) - 1, w, 2, C.brown);
}
function poster(fb, x, y) {
  fb.rect(x, y, 32, 44, C.white); fb.rect(x + 2, y + 2, 28, 40, C.sky); fb.rect(x + 2, y + 24, 28, 18, C.blue);
  fb.disc(x + 16, y + 20, 8, C.yellow); fb.disc(x + 16, y + 20, 5, C.gold);
  for (let i = 0; i < 28; i += 4) fb.rect(x + 2 + i, y + 28 + (i % 8 ? 1 : 0), 3, 1, C.white);
  fb.rect(x + 2, y + 24, 28, 1, C.dgreen); fb.frame(x, y, 32, 44, C.silver);
  applyLUT(fb, x, y, 32, 44, LUTS.noiteQuarto);
}
function wallClock(fb, cx, cy, t, hh = 9, mm = 47) {
  fb.disc(cx, cy, 8, C.ink); fb.disc(cx, cy, 7, C.sand); fb.disc(cx, cy, 6, C.white);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; fb.px(cx + Math.round(Math.sin(a) * 5), cy - Math.round(Math.cos(a) * 5), i % 3 ? C.steel : C.ink); }
  const ah = ((hh % 12) + mm / 60) / 12 * 2 * Math.PI, am = mm / 60 * 2 * Math.PI;
  fb.line(cx, cy, cx + Math.round(Math.sin(ah) * 3), cy - Math.round(Math.cos(ah) * 3), C.ink);
  fb.line(cx, cy, cx + Math.round(Math.sin(am) * 5), cy - Math.round(Math.cos(am) * 5), C.ink);
  fb.px(cx, cy, C.red);
}
function calendar(fb, x, y, id) {
  fb.rect(x, y, 26, 26, C.white); fb.rect(x, y, 26, 7, C.red); fb.rect(x + 1, y + 8, 24, 1, C.silver);
  fb.rect(x + 4, y - 1, 2, 3, C.ink); fb.rect(x + 20, y - 1, 2, 3, C.ink);
  const b = text(fb, '1995', x + 2, y + 13, C.ink, null);
  report(id, '1995', b);
  for (let i = 0; i < 4; i++) fb.rect(x + 3 + i * 5, y + 22, 3, 1, C.steel);
  applyLUT(fb, x, y, 26, 26, LUTS.noiteQuarto);
}
export function ledClock(fb, x, y, str, col = C.amber, id = 'led') {
  fb.rect(x - 2, y - 3, measure(str) + 4, 13, C.ink); fb.frame(x - 2, y - 3, measure(str) + 4, 13, C.slate);
  const b = text(fb, str, x, y, col, null);
  report(id, str, b);
}
function glow(fb, cx, cy, rx, ry, c, lv) {   // halo dither (anéis) — luz por índice
  for (let k = 0; k < 3; k++) {
    const r = k + 1;
    for (let y = -ry * r / 3 | 0; y <= ry * r / 3; y++) for (let x = -rx * r / 3 | 0; x <= rx * r / 3; x++) {
      const d = (x * x) / Math.pow(rx * r / 3, 2) + (y * y) / Math.pow(ry * r / 3, 2);
      if (d <= 1 && bayer(cx + x, cy + y) < lv[k]) { const g = fb.get(cx + x, cy + y); fb.px(cx + x, cy + y, lighten(g, c)); }
    }
  }
}
const LIGHT = { 23: 22, 24: 23, 25: 24, 22: 21, 6: 5, 5: 4, 4: 3, 21: 20, 20: 19, 27: 28, 16: 17, 14: 13 };
function lighten(g, c) { return LIGHT[g] ?? g; }

export function tvStatic(fb, x, y, w, h, t, k = 1) {
  const f = Math.floor(t * 15);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = (Math.imul(i * 7349 + j * 9157 + f * 1301, 2654435761) >>> 24) / 255;
    const sh = Math.floor((v * v + (v > .5 ? .25 : 0)) * 5 * k);
    fb.px(x + i, y + j, [C.night, C.nslate, C.slate, C.steel, C.silver, C.white][Math.min(5, sh)]);
  }
  const roll = (f * 3) % (h + 12) - 6;
  fb.rect(x, y + roll, w, 3, C.silver); fb.dith(x, y + roll + 3, w, 2, C.slate, C.steel, 8);
}

// S1/S2: visão frontal do quarto. o = { t, tv: 'off'|'static'|fn, beto:{pose,x,flip,...}, boxItem, lamp }
export function drawRoom(fb, o) {
  const t = o.t || 0;
  wallpaper(fb); window_(fb, 118, 46, 44, 46, t); poster(fb, 10, 46); calendar(fb, 80, 46, 'cal'); wallClock(fb, 64, 62, t);
  floor(fb);
  // tapete
  fb.rect(30, 148, 120, 80, C.plum); fb.rect(34, 152, 112, 72, C.nslate); fb.frame(36, 154, 108, 68, C.magenta);
  for (let i = 0; i < 5; i++) fb.disc(90, 188, 24 - i * 5, i % 2 ? C.nslate : C.plum);
  // móvel + TV
  fb.rect(8, 120, 80, 34, C.brown); fb.rect(8, 120, 80, 2, C.clay); fb.rect(10, 128, 36, 24, C.dbrown); fb.rect(48, 128, 36, 24, C.dbrown); fb.rect(8, 154, 80, 2, C.ink);
  fb.rect(26, 138, 3, 2, C.silver); fb.rect(64, 138, 3, 2, C.silver);
  fb.rect(TV.x, TV.y, TV.w, TV.h + 4, C.slate); fb.rect(TV.x + 1, TV.y + 1, TV.w - 2, 3, C.steel); fb.rect(TV.x, TV.y + TV.h, TV.w, 4, C.nslate);
  fb.rect(TV.x + 58, TV.y + 6, 10, 32, C.nslate); fb.rect(TV.x + 60, TV.y + 10, 6, 6, C.steel); fb.rect(TV.x + 60, TV.y + 20, 6, 6, C.steel); fb.px(TV.x + 63, TV.y + 12, C.red);
  fb.rect(TV.sx - 2, TV.sy - 2, TV.sw + 4, TV.sh + 4, C.ink);
  const sx = TV.sx, sy = TV.sy, sw = TV.sw, sh = TV.sh;
  if (o.tv === 'static') tvStatic(fb, sx, sy, sw, sh, t, o.k ?? 1);
  else if (typeof o.tv === 'function') o.tv(fb, sx, sy, sw, sh);
  else { fb.rect(sx, sy, sw, sh, C.ink); fb.dith(sx, sy, sw, sh, C.night, C.ink, 5); fb.rect(sx + 3, sy + 3, 6, 1, C.nslate); fb.rect(sx + 3, sy + 4, 1, 4, C.nslate); }
  // console cinza genérico na prateleira (com fenda do cartucho)
  // console no chão em frente, à direita do móvel
  fb.rect(54, 160, 26, 6, C.silver); fb.rect(54, 160, 26, 1, C.white); fb.rect(54, 165, 26, 1, C.steel); fb.rect(60, 158, 14, 3, C.steel); fb.rect(62, 157, 10, 2, C.ink);
  fb.px(58, 163, C.red); fb.rect(70, 162, 8, 1, C.slate);
  if (o.cartInConsole) { fb.rect(63, 148, 8, 10, C.steel); fb.rect(64, 149, 6, 5, C.sand); fb.px(68, 150, C.coral); }
  // mesa de cabeceira + abajur + relógio digital
  fb.rect(140, 126, 36, 4, C.brown); fb.rect(142, 130, 3, 28, C.brown); fb.rect(171, 130, 3, 28, C.brown); fb.rect(144, 140, 28, 12, C.dbrown);
  fb.rect(150, 100, 2, 12, C.slate); fb.tri(144, 100, 158, 100, 151, 90, C.yellow); fb.rect(148, 100, 6, 1, C.gold);
  ledClock(fb, 150, 114, '21:47', C.amber, 'led');
  // caixa de papelão com cartuchos
  fb.rect(130, 142, 28, 18, C.tan); fb.rect(130, 142, 28, 2, C.sand); fb.rect(130, 149, 28, 1, C.clay); fb.rect(130, 159, 28, 1, C.clay);
  for (let i = 0; i < 4; i++) fb.rect(134 + i * 6, 135 - (i & 1) * 2, 5, 9 + (i & 1) * 2, i % 2 ? C.slate : C.steel);
  if (o.boxItem === false) fb.rect(134, 135, 5, 9, C.tan);
  // luz da TV (dither) e do abajur
  if (o.tv !== 'off' && o.tv !== undefined) {
    const lv = o.tvLight ?? [8, 5, 3];
    glow(fb, TV.sx + (TV.sw >> 1), TV.sy + (TV.sh >> 1), 66, 60, C.silver, lv);
  }
  glow(fb, 151, 100, 28, 28, C.gold, [5, 3, 1]);
  // Beto (sentado no chão, de lado, olhando a TV à esquerda)
  if (o.beto) {
    const b = o.beto;
    const spr = person('beto', { pose: 'sit', breath: (Math.floor(t * 1.6) & 1), blink: (Math.floor(t * 2.3) % 9 === 0), ...b.opt });
    fb.blit(spr, b.x - 20, (b.y ?? 170) - 44, !b.flip);
    if (b.holdCart) { const hx = b.holdCart.x, hy = b.holdCart.y; fb.blit(outlined(cartridge), hx, hy); }
  }
}

// S8: visão de costas — Beto no limiar diante da TV (centro), luz da tela derramada no chão e nele
export function drawRoomBack(fb, o) {
  const t = o.t || 0;
  fb.rect(0, 0, 180, 320, C.nslate);
  for (let x = 0; x < 180; x += 12) fb.rect(x, 0, 6, 150, C.night);
  fb.rect(0, 140, 180, 6, C.dbrown); fb.rect(0, 140, 180, 1, C.brown);
  floor(fb); fb.rect(0, 146, 180, 4, C.dbrown);
  fb.rect(0, 150, 180, 170, C.dbrown);
  for (let y = 150; y < 320; y += 11) fb.rect(0, y, 180, 1, C.ink);
  // TV maior, centrada
  const V = BACK_TV;
  fb.rect(30, 52, 120, 94, C.brown); fb.rect(30, 52, 120, 2, C.clay);  // estante
  fb.rect(V.x, V.y, V.w, V.h + 6, C.slate); fb.rect(V.x + 1, V.y + 1, V.w - 2, 3, C.steel); fb.rect(V.x, V.y + V.h + 2, V.w, 4, C.nslate);
  fb.rect(V.sx - 3, V.sy - 3, V.sw + 6, V.sh + 6, C.ink);
  if (typeof o.tv === 'function') o.tv(fb, V.sx, V.sy, V.sw, V.sh); else fb.rect(V.sx, V.sy, V.sw, V.sh, C.ink);
  fb.rect(V.x + 80, V.y + 58, 14, 3, C.silver);
  // luz derramada (protegida: ciano)
  if (o.spill) for (let y = V.y + V.h + 8; y < 240; y++) { const k = (y - (V.y + V.h)) / 110; for (let x = 30; x < 150; x++) { if (bayer(x, y) < (1 - k) * (o.spill) * 7 && fb.get(x, y) === C.dbrown) fb.px(x, y, C.cyan2); } }
  // rodapé de sombra
  // Beto de costas (ampliado 2x) — usado no limiar
  const b = person('beto', { pose: 'back', breath: (Math.floor(t * 1.4) & 1) });
  const scale = 2, bx = o.bx ?? 90, by = o.by ?? 188;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const c = b.d[j * b.w + i]; if (c !== 255) fb.rect(bx - (b.w * scale >> 1) + i * scale, by - b.h * scale + j * scale, scale, scale, c); }
}
