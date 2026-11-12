// registros.js — referência visual da série acrescentada no Capítulo 8 (não altera os módulos anteriores).
// Os REGISTROS DOS GUARDIÕES: tinta sépia por tabela (INK), o sinal dos guardiões em tinta com a MESMA geometria de sunRing() (com chama
// ou com o centro vazio, o sinal da família de Thessa), pergaminho, linhas de escrita (os glifos 3×3 da porta, em 1 px), rolos, o estojo de
// pedra, a gaveta do nicho, bordas rasgadas determinísticas, a figura encapuzada sem rosto, a pedra-marco da trilha e a janela de GRUPO com
// ordem animada e uma linha que apaga por degraus de paleta. Nada aqui usa os índices do ouro (38–41).
import { FB, W, H, T, C, RGB, PROTECT, LIGHT, DARK, lum, lutFrom, bayer, hash, clamp, lerp, mod, step } from './px.js';
import { sunRing } from './muralha.js';
import { frame, hpbar, cursor } from './ui.js';
import { text, measure } from './font.js';

// —— tinta sépia: cada índice vai, por luminância (gama 0,8), à rampa do pergaminho; o vermelho do pigmento (22–25) e o ouro ficam ——
export const SEPIA = [C.ink, C.umber, C.dbrown, C.brown, C.tan, C.sand];
export const INK = new Uint8Array(256).map((_, i) => i);
for (let i = 0; i < RGB.length; i++) { if (PROTECT.has(i) || (i >= 22 && i <= 25)) continue;
  const q = Math.pow(lum(RGB[i]) / 255, .8) * 255; let best = 0, bd = 1e9;
  for (const s of SEPIA) { const d = Math.abs(lum(RGB[s]) - q); if (d < bd) { bd = d; best = s; } } INK[i] = best; }
INK[C.hot] = C.red; INK[C.rose] = C.red;   // o pigmento vermelho não brilha no papel
export const LUT_INK = lutFrom(i => RGB[INK[i]]);
export function inkify(fb, x0, y0, w, h, f = null) { for (let y = Math.max(0, y0); y < Math.min(fb.h, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(fb.w, x0 + w); x++) {
  if (f && !f(x, y)) continue; const i = y * fb.w + x, c = fb.d[i]; if (c !== T) fb.d[i] = INK[c]; } }

// —— o sinal dos guardiões em tinta: sunRing() de pedra desenhado através de um mapa de cores (a geometria fica idêntica) ——
const SUN_INK = new Uint8Array(256).map((_, i) => i);
SUN_INK[C.ink] = C.umber; SUN_INK[C.umber] = C.dbrown; SUN_INK[C.sand] = C.tan; SUN_INK[C.brown] = C.dbrown; SUN_INK[C.tan] = C.brown;
export function sunInk(fb, cx, cy, r, o = {}) {   // o.flame: chama no centro (guardiões); sem chama = centro vazio (a família de Thessa)
  const prev = fb.map; fb.map = SUN_INK; sunRing(fb, cx, cy, r, { kind: 'stone', flame: !!o.flame, k: o.k ?? 1 }); fb.map = prev;
}

const vn2 = (x, y, s = 0) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), u), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), u), v); };
// —— pergaminho: fibras, manchas, borda gasta mais escura; seed fixa a textura ——
export function parchment(fb, x0, y0, w, h, seed = 1, o = {}) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x0 + x, Y = y0 + y, e = Math.min(x, y, w - 1 - x, h - 1 - y);
    const fib = hash(Math.floor(x / 7), y, seed) < .14, sn = vn2(x / 13, y / 13, seed + 3), st = sn > .76;
    let c = e < 1 ? C.dbrown : e < 3 ? (bayer(X, Y) < .5 ? C.brown : C.tan) : st ? (bayer(X, Y) < (sn - .76) * 6 ? C.tan : C.sand) : fib && hash(x, y, seed + 9) < .5 ? C.tan : C.sand;
    if (o.shade && y > h - o.shade) c = bayer(X, Y) < (y - h + o.shade) / o.shade * .6 ? DARK[c] : c;
    fb.px(X, Y, c); }
}
// —— escrita dos guardiões: os mesmos 8 glifos 3×3 da porta (aurin.js), aqui em 1 px de tinta ——
const GLYPH = ['#.#|###|#.#', '###|..#|###', '.#.|###|.#.', '#..|###|..#', '###|#.#|#..', '.##|#..|##.', '#.#|.#.|#.#', '##.|.#.|.##'];
export function inkGlyphs(fb, x, y, n, seed = 9, col = C.dbrown, o = {}) { let X = x;
  for (let i = 0; i < n; i++) { if (o.gap && hash(i, seed + 5) < o.gap) { X += 3; continue; }
    const g = GLYPH[Math.floor(hash(i, seed) * GLYPH.length)].split('|');
    g.forEach((row, j) => [...row].forEach((ch, k) => { if (ch === '#') fb.px(X + k, y + j, i === o.hi ? C.white : col); })); X += 4; }
  return X; }
export function inkLines(fb, x, y, w, rows, seed = 1, col = C.dbrown) { for (let r = 0; r < rows; r++) { const n = Math.floor((w - (r === rows - 1 ? w * .35 : 0)) / 4); inkGlyphs(fb, x, y + r * 6, n, seed + r * 13, col, { gap: .12 }); } }

// —— rolo fechado (pergaminho enrolado com fita) e o estojo de pedra ——
export function scroll(fb, cx, cy, len, o = {}) {   // horizontal; o.open 0..1 desenrola para baixo (o.len2 = altura aberta)
  const h = o.r ?? 3, x0 = Math.round(cx - len / 2);
  for (let x = 0; x < len; x++) for (let j = -h; j <= h; j++) fb.px(x0 + x, cy + j, Math.abs(j) === h ? C.dbrown : j < -1 ? C.sand : j < 1 ? C.tan : C.brown);
  for (const ex of [x0 - 1, x0 + len]) for (let j = -h - 1; j <= h + 1; j++) fb.px(ex, cy + j, Math.abs(j) > h ? C.dbrown : C.umber);
  if (!o.open) { fb.vline(Math.round(cx), cy - h, cy + h, C.dred); fb.px(Math.round(cx) + 1, cy + h + 1, C.dred); }
}
export function scrollCase(fb, x, y, w, h, o = {}) {   // estojo de pedra aberto em cima, com os rolos à mostra
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = Math.min(i, j, w - 1 - i, h - 1 - j); fb.px(x + i, y + j, e === 0 ? C.ink : j < 2 ? C.stoneL : i < 2 ? C.stone : (hash(i, j, 81) < .1 ? C.stoneD : C.stone)); }
  sunRing(fb, x + Math.round(w / 2), y + Math.round(h / 2) + 1, Math.max(3, Math.round(h * .22)), { kind: 'stone', flame: true });
  const n = o.rolls ?? 4; for (let k = 0; k < n; k++) { const rx = x + 3 + Math.round(k * (w - 6) / Math.max(1, n - 1)); for (let j = -5; j < 1; j++) for (let i = -1; i <= 1; i++) fb.px(rx + i, y + j, i < 0 ? C.sand : i > 0 ? C.brown : C.tan); fb.px(rx, y - 6, C.dbrown); }
}

// —— borda rasgada determinística: devolve inside(x,y) para um retângulo de cantos rasgados (amp px de dente) ——
export function tornRect(x0, y0, w, h, seed = 1, amp = 3) {
  const edge = (u, s) => Math.round((hash(Math.floor(u / 3), s, seed) * .7 + hash(Math.floor(u / 7), s + 1, seed) * .3) * amp);
  return (x, y) => x >= x0 + edge(y, 1) && x < x0 + w - edge(y, 2) && y >= y0 + edge(x, 3) && y < y0 + h - edge(x, 4);
}
// borda clara do papel rasgado (fibras) em volta de uma máscara: desenha 1 px de sand/tan fora da máscara
export function tornFringe(fb, inside, x0, y0, w, h, col = C.sand) {
  for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) { if (inside(x, y)) continue;
    if (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)) fb.px(x, y, hash(x, y, 91) < .3 ? C.tan : col); }
}

// —— figura encapuzada em tinta (silhueta, SEM rosto): (x, y) = pés; fr = passo (4 fps); de lado, subindo para a direita ——
export function hooded(fb, x, y, fr = 0, o = {}) {
  const f = o.flip ? -1 : 1, h = o.h ?? 16, c0 = o.col ?? C.umber, c1 = o.lit ?? C.dbrown, st = mod(fr, 2);
  for (let j = 0; j < h; j++) { const v = j / h;   // capuz pontudo, manto que alarga até a barra
    const half = v < .12 ? v / .12 * 1.6 : v < .3 ? 2.2 : 2.2 + (v - .3) * 4.2, lean = Math.round((1 - v) * 2) * f;
    for (let i = -Math.ceil(half); i <= Math.ceil(half); i++) { if (Math.abs(i) > half) continue; fb.px(x + i + lean, y - h + j, i * f > half - 1.2 ? c1 : c0); } }
  fb.px(x + 2 * f, y - h + 3, c0);   // bico do capuz para a frente
  for (let j = 3; j < 6; j++) for (let i = 0; i < 2; i++) fb.px(x + (1 + i) * f + Math.round((1 - (j / h)) * 2) * f, y - h + j, C.ink);   // a abertura do capuz: só escuro, sem rosto
  // pés que aparecem sob a barra, alternando
  fb.px(x - 1 + (st ? f : 0), y, c0); fb.px(x + 2 - (st ? 0 : f), y, c0);
  if (o.staff) { for (let j = 0; j < h + 3; j++) fb.px(x + 4 * f + Math.round(j * .05) * f, y - h - 2 + j, c0); }
}

// —— pedra-marco da trilha: laje em pé, gasta, com o sinal dos guardiões (pedra, nunca ouro) ——
export function markerStone(fb, cx, yb, o = {}) {
  const w = o.w ?? 13, h = o.h ?? 19, x0 = Math.round(cx - w / 2), y0 = yb - h, map = o.map || null;
  const P = (X, Y, c) => fb.px(X, Y, map ? map[c] : c);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const top = j < 3 && (i < 3 - j || i > w - 4 + j); if (top) continue;
    const e = i === 0 || i === w - 1 || j === 0 || (j < 3 && (i === 3 - j || i === w - 4 + j)) || j === h - 1;
    P(x0 + i, y0 + j, e ? C.ink : i < 3 ? C.stoneL : i > w - 4 ? C.stoneD : hash(i, j, 61) < .12 ? C.stoneD : C.stone); }
  if (o.sign === false) { P(Math.round(cx), y0 + Math.round(h * .42), C.ink); P(Math.round(cx) + 1, y0 + Math.round(h * .42) + 1, C.stoneL); }
  else { const prev = fb.map; if (map) fb.map = map; sunRing(fb, Math.round(cx), y0 + Math.round(h * .42), o.r ?? 3.4, { kind: 'stone', flame: o.flame ?? true }); fb.map = prev; }
  for (let i = -2; i < w + 2; i++) if (hash(i, 62) < .55) P(x0 + i, yb, hash(i, 63) < .5 ? C.dgreen : C.green);   // capim na base
}

// —— janela de GRUPO (Cap. 8): rows = [{ name, hp, max, grey: 0..3 (degraus de apagar), y: posição (fração de linha, para reordenar) }] ——
const GREY_TXT = [C.white, C.pale, C.silver, C.steel];
export function partyWin8(fb, t, x, y, rows, o = {}) {
  const w = o.w ?? 104, h = 8 + rows.length * 10; frame(fb, x, y, w, h);
  if (o.title) text(fb, o.title, x + 6, y - 9, C.pale, C.ink);
  for (const r of rows) { const yy = Math.round(y + 5 + r.y * 10), g = clamp(Math.round(r.grey || 0), 0, 3);
    text(fb, r.name, x + 14, yy, GREY_TXT[g], C.ink);
    hpbar(fb, t, x + 62, yy + 1, w - 68, r.hp, r.max);
    if (g > 0) { for (let yy2 = yy + 1; yy2 < yy + 5; yy2++) for (let xx = x + 63; xx < x + w - 7; xx++) { const c = fb.get(xx, yy2); if (c !== T) { let cc = c; for (let k = 0; k < g; k++) cc = DARK[cc]; fb.px(xx, yy2, cc); } } } }
  if (o.active !== undefined && o.active !== null) cursor(fb, x + 3 + (o.bob === false ? 0 : step(t, 4) % 2), Math.round(y + 5 + o.active * 10));
  return h;
}

// —— expressões novas (objetos de expressão do retrato da série; o rig não muda) ——
export const EXPR8 = { raiva: { brow: 1, eye: .55, mouth: 'grit' }, magoado: { brow: -.8, eye: .55, mouth: 'flat' }, vergonha: { brow: -.75, eye: .42, mouth: 'n' }, resoluta: { brow: .4, eye: .78, mouth: 'flat' } };
