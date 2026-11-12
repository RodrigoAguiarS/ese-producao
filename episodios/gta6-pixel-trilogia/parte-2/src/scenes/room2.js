// Cena 6 — o quarto de Beto, outro ângulo: inclinação para baixo (janela -> relógio de parede -> TV) e a chuva que começa
// no mesmo segundo dos dois lados (as mesmas gotas, em coordenadas normalizadas, na janela e na tela da TV).
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
export const RM = { win: { x: 14, y: 20, w: 72, h: 110 }, tv: { x: 12, y: 200, sx: 19, sy: 206, sw: 50, sh: 32 }, clock: { cx: 118, cy: 160, r: 14 }, table: { x: 124, y: 214 }, beto: { x: 48, feet: 294 } };

// gotas normalizadas: devolve [{u,v,len}] (0..1) para o tempo de chuva tr (s)
export function drops(tr, n = 46) {
  const out = [];
  for (let i = 0; i < n; i++) { const fx = hash(i, 1), fy = hash(i, 2), r = hash(i, 3), vy = .55 + .5 * r, vx = .12 * r + .06; out.push({ u: mod(fx + vx * tr, 1), v: mod(fy + vy * tr, 1), len: 2 + (i % 3) }); }
  return out;
}
export function rainInto(fb, x0, y0, w, h, tr, col, n) {
  if (tr <= 0) return;
  for (const d of drops(tr, n)) { const x = x0 + Math.floor(d.u * w), y = y0 + Math.floor(d.v * h); for (let k = 0; k < d.len; k++) { const px = x - (k >> 1), py = y - k; if (px >= x0 && px < x0 + w && py >= y0 && py < y0 + h) fb.px(px, py, k === 0 ? C.white : col); } }
}

function wallClock(fb, t, c, hand) {
  const { cx, cy, r } = RM.clock;
  fb.disc(cx, cy, r + 1, C.ink); fb.disc(cx, cy, r, C.sand); fb.disc(cx, cy, r - 2, C.white);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; fb.px(cx + Math.round(Math.sin(a) * (r - 4)), cy - Math.round(Math.cos(a) * (r - 4)), i % 3 ? C.steel : C.ink); }
  const hh = 2, mm = 47, ah = ((hh % 12) + mm / 60) / 12 * 2 * Math.PI, am = mm / 60 * 2 * Math.PI;
  fb.line(cx, cy, cx + Math.round(Math.sin(ah) * 6), cy - Math.round(Math.cos(ah) * 6), hand);
  fb.line(cx, cy, cx + Math.round(Math.sin(am) * 10), cy - Math.round(Math.cos(am) * 10), hand);
  if (hand === C.cyan) { fb.line(cx + 1, cy, cx + Math.round(Math.sin(ah) * 6) + 1, cy - Math.round(Math.cos(ah) * 6), hand); fb.line(cx + 1, cy, cx + Math.round(Math.sin(am) * 10) + 1, cy - Math.round(Math.cos(am) * 10), hand); fb.disc(cx, cy, 15, C.cyan2); fb.disc(cx, cy, 13, C.white); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; fb.px(cx + Math.round(Math.sin(a) * 10), cy - Math.round(Math.cos(a) * 10), C.cyan); } fb.line(cx, cy, cx + Math.round(Math.sin(ah) * 6), cy - Math.round(Math.cos(ah) * 6), hand); fb.line(cx, cy, cx + Math.round(Math.sin(am) * 10), cy - Math.round(Math.cos(am) * 10), hand); fb.px(cx, cy, C.cyan3); }
  fb.px(cx, cy, hand === C.cyan ? C.cyan3 : C.red);
}

// mini-cena do jogo na tela da TV: rua noturna, chuva e HUD com a mesma hora (ciano)
function tvGame(fb, x, y, w, h, t, tr) {
  fb.vgrad(x, y, w, h, [C.ink, C.night, C.nslate, C.blue]);
  for (let i = 0; i < 6; i++) { const bx = x + i * 9 - 2, bh = 8 + (i * 5) % 9; fb.rect(bx, y + h - 8 - bh, 7, bh, C.nslate); for (let k = 0; k < 3; k++) if ((i + k) % 2) fb.px(bx + 2 + (k & 1) * 2, y + h - 8 - bh + 2 + k * 3, C.yellow); }
  fb.rect(x, y + h - 8, w, 8, C.slate); fb.hl(x, y + h - 8, w, C.steel); for (let i = 0; i < w; i += 8) fb.hl(x + i, y + h - 4, 4, C.white);
  rainInto(fb, x, y, w, h, tr, C.silver, 46);
  fb.rect(x + w - 25, y + 1, 24, 9, C.ink); report('tv-clock', '02:47', text(fb, '02:47', x + w - 23, y + 3, C.cyan, null));
}

export function drawRoom2(fb, t, o) {
  const cam = Math.round(o.cam), sy = wy => wy - cam, tr = o.tr ?? -1;
  // parede, papel listrado, rodapé e piso (índices escuros; a luz vem da LUT/dither)
  fb.rect(0, 0, 180, 320, C.nslate);
  for (let x = 0; x < 180; x += 12) fb.rect(x, 0, 6, 340, C.night);
  for (let wy = 0; wy < 262; wy += 12) for (let x = 3; x < 180; x += 12) fb.px(x + (wy & 12 ? 6 : 0), sy(wy + 4), C.slate);
  fb.rect(0, sy(256), 180, 6, C.dbrown); fb.rect(0, sy(256), 180, 1, C.brown);
  fb.rect(0, sy(262), 180, 200, C.brown); fb.dith(0, sy(262), 180, 24, C.dbrown, C.brown, 6);
  for (let wy = 262; wy < 470; wy += 11) fb.rect(0, sy(wy), 180, 1, C.dbrown);
  for (let wy = 262; wy < 470; wy += 11) for (let x = ((wy - 262) / 11 & 1) * 20; x < 180; x += 40) fb.rect(x, sy(wy), 1, 11, C.ink);
  // janela grande com cortina, noite e cidade; vidro com gotas depois do início da chuva
  const W = RM.win;
  fb.rect(W.x - 3, sy(W.y) - 3, W.w + 6, W.h + 6, C.brown); fb.rect(W.x, sy(W.y), W.w, W.h, C.ink); fb.vgrad(W.x, sy(W.y), W.w, W.h, [C.ink, C.night, C.nslate, C.blue]);
  const rs = mulberry(11); for (let i = 0; i < 18; i++) { const x = W.x + 2 + Math.floor(rs() * (W.w - 4)), yy = sy(W.y) + 2 + Math.floor(rs() * (W.h * .5)); if (tr < 0 && (i + Math.floor(t * 1.5)) % 5) fb.px(x, yy, i % 3 ? C.silver : C.white); }
  for (let i = 0; i < 9; i++) { const bx = W.x + i * 8 - 2, bh = 16 + ((i * 7) % 24); fb.rect(bx, sy(W.y + W.h) - bh, 7, bh, C.night); for (let k = 0; k < 5; k++) if ((i + k * 3) % 3) fb.px(bx + 2 + (k & 1) * 3, sy(W.y + W.h) - bh + 3 + k * 4, C.yellow); }
  fb.rect(W.x + (W.w >> 1) - 1, sy(W.y), 2, W.h, C.brown); fb.rect(W.x, sy(W.y + 54), W.w, 2, C.brown);
  fb.rect(W.x - 3, sy(W.y) - 3, 8, W.h + 6, C.plum); fb.rect(W.x + W.w - 5, sy(W.y) - 3, 8, W.h + 6, C.plum);
  // pôster
  fb.rect(128, sy(44), 32, 44, C.white); fb.rect(130, sy(46), 28, 40, C.sky); fb.rect(130, sy(68), 28, 18, C.blue); fb.disc(144, sy(64), 8, C.yellow); fb.disc(144, sy(64), 5, C.gold); fb.rect(130, sy(68), 28, 1, C.dgreen); fb.frame(128, sy(44), 32, 44, C.silver);
  // relógio de parede (ponteiros em ciano depois da chuva)
  wallClock(fb, t, RM.clock, C.ink);
  // móvel + TV de tubo com a tela do jogo
  const V = RM.tv;
  fb.rect(8, sy(236 + 14), 80, 36, C.brown); fb.rect(8, sy(250), 80, 2, C.clay); fb.rect(10, sy(258), 36, 26, C.dbrown); fb.rect(48, sy(258), 36, 26, C.dbrown);
  fb.rect(V.x, sy(V.y), 72, 48, C.slate); fb.rect(V.x + 1, sy(V.y) + 1, 70, 3, C.steel); fb.rect(V.x, sy(V.y) + 44, 72, 4, C.nslate);
  fb.rect(V.x + 58, sy(V.y) + 6, 10, 32, C.nslate); fb.rect(V.x + 60, sy(V.y) + 10, 6, 6, C.steel); fb.rect(V.x + 60, sy(V.y) + 20, 6, 6, C.steel);
  fb.rect(V.sx - 2, sy(V.sy) - 2, V.sw + 4, V.sh + 4, C.ink);
  tvGame(fb, V.sx, sy(V.sy), V.sw, V.sh, t, tr);
  // console cinza no chão, mesa de cabeceira com abajur e relógio digital
  fb.rect(56, sy(284), 26, 6, C.silver); fb.rect(56, sy(284), 26, 1, C.white); fb.rect(56, sy(289), 26, 1, C.steel); fb.rect(62, sy(282), 14, 3, C.steel); fb.px(60, sy(287), C.red);
  const Tb = RM.table;
  fb.rect(Tb.x, sy(Tb.y), 48, 4, C.brown); fb.rect(Tb.x + 2, sy(Tb.y) + 4, 3, 30, C.brown); fb.rect(Tb.x + 43, sy(Tb.y) + 4, 3, 30, C.brown); fb.rect(Tb.x + 4, sy(Tb.y) + 12, 40, 14, C.dbrown);
  fb.rect(Tb.x + 34, sy(Tb.y) - 24, 2, 22, C.slate); fb.tri(Tb.x + 26, sy(Tb.y) - 24, Tb.x + 42, sy(Tb.y) - 24, Tb.x + 34, sy(Tb.y) - 36, C.yellow); fb.rect(Tb.x + 30, sy(Tb.y) - 24, 8, 1, C.gold);
  // tapete e caixa de cartuchos (as mesmas peças do quarto da Parte 1)
  fb.ell(60, sy(300), 56, 18, C.plum); fb.ell(60, sy(300), 50, 14, C.nslate); fb.ell(60, sy(300), 40, 9, C.plum); fb.ell(60, sy(300), 30, 5, C.nslate);
  fb.rect(122, sy(266), 28, 18, C.tan); fb.rect(122, sy(266), 28, 2, C.sand); fb.rect(122, sy(273), 28, 1, C.clay); fb.rect(122, sy(283), 28, 1, C.clay);
  for (let i = 0; i < 4; i++) fb.rect(126 + i * 6, sy(259) - (i & 1) * 2, 5, 9 + (i & 1) * 2, i % 2 ? C.slate : C.steel);
  // Beto sentado de costas no chão, diante da TV
  fb.blit(person('beto', { pose: 'back', breath: Math.floor(t * 1.4) & 1 }), RM.beto.x - 21, sy(RM.beto.feet) - 44);
  // luz da TV (anéis dither) e do abajur: índices um degrau mais claros
  const LT = { [C.nslate]: C.slate, [C.night]: C.nslate, [C.dbrown]: C.brown, [C.brown]: C.clay, [C.slate]: C.steel, [C.plum]: C.magenta, [C.ink]: C.night };
  const halo = (cx, cy, rx, ry, lv) => { for (let k = 0; k < 3; k++) { const r = (k + 1) / 3; for (let y = -ry * r | 0; y <= ry * r; y++) for (let x = -rx * r | 0; x <= rx * r; x++) if ((x * x) / (rx * r) ** 2 + (y * y) / (ry * r) ** 2 <= 1 && bayer(cx + x, cy + y) < lv[k]) { const g = fb.get(cx + x, cy + y), u = LT[g]; if (u != null) fb.px(cx + x, cy + y, u); } } };
  halo(V.sx + 25, sy(V.sy) + 16, 52, 46, [6, 4, 2]); halo(Tb.x + 34, sy(Tb.y) - 24, 26, 26, [5, 3, 1]);
  if (o.lut) applyLUT(fb, 0, 0, 180, 320, o.lut);
  // depois da LUT: coisas protegidas/ciano e chuva
  const cy = o.cyan;
  if (cy) { wallClock(fb, t, RM.clock, C.cyan); }
  rainInto(fb, W.x, sy(W.y), W.w, W.h, tr, C.silver, 46);
  if (tr > 0) for (let i = 0; i < 6; i++) { const x = W.x + 6 + i * 11, yy = sy(W.y) + 6 + Math.floor(mod(tr * (6 + i) + i * 17, W.h - 10)); fb.vl(x, yy, 3, C.steel); }
  // relógio digital: ciano quando a hora é a "mesma"
  const lx = Tb.x + 8, ly = sy(Tb.y) - 14, str = '02:47';
  fb.rect(lx - 2, ly - 3, measure(str) + 4, 13, C.ink); fb.frame(lx - 2, ly - 3, measure(str) + 4, 13, C.slate);
  report('led-clock', str, text(fb, str, lx, ly, cy ? C.cyan : C.amber, null));
}
