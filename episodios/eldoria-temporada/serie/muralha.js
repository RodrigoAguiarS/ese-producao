// muralha.js — referência visual da série acrescentada no Capítulo 4 (não altera chars.js, grupo.js nem ceu.js).
// THESSA com a túnica VINHO da bíblia (troca de índices sobre o rig de chars.js, como as estrelas de Iros no Cap. 3), escudo-torre de aço
// com o sol gravado (mostarda/areia, nunca o ouro), lança curta; o SÍMBOLO dos guardiões (anel de sol com chama); a luz branco-prata do
// aço consagrado (repele); a flecha de seiva e o CIPÓ verde de Nara; o Rasgado escalando; o guarda da muralha; figuras pequenas dos quatro;
// janela de grupo com HP/MP e ficha de personagem.
import { FB, W, H, T, C, LIGHT, DARK, bayer, hash, clamp, step, lerp, mod, outline } from './px.js';
import { capsule, drawSide, drawFront, portrait, POSE, SPEC, rasgado } from './chars.js';
import { rigSide, sideXY } from './grupo.js';
import { tiny } from './ceu.js';
import { frame, hpbar, SKIN, cursor } from './ui.js';
import { text, measure } from './font.js';

const rot = (x, y, len, a) => [x + Math.sin(a) * len, y + Math.cos(a) * len];
const OX = 20, OY = 44;

// —— túnica vinho: a rampa vermelho-viva do rig antigo (dred/red/hot) vira vinho (plum/dred/red). O vermelho vivo é do Avesso (BÍBLIA §2.7) ——
export const WINE = new Uint8Array(256).map((_, i) => i);
WINE[C.dred] = C.plum; WINE[C.red] = C.dred; WINE[C.hot] = C.violet;
// guarda da muralha: o rig de Nara com coifa de aço (capuz → aço) e tabardo vinho (couro → vinho); sem arco nem aljava
const GUARD = new Uint8Array(256).map((_, i) => i);
[[C.dgreen, C.slate], [C.green, C.steel], [C.lgreen, C.silver], [C.brown, C.plum], [C.tan, C.dred], [C.sand, C.red]].forEach(([a, b]) => GUARD[a] = b);

// "thessa" como objeto String: as tabelas do rig (SPEC, cabeças) aceitam a chave, mas o teste estrito `who === 'thessa'` de chars.js
// não desenha o escudo das costas — usado quando o escudo está empunhado (um escudo só, nunca dois).
const THS = new String('thessa');
const TMP = new FB(W, H);
function remapDraw(fb, x, y, map, draw, box = [26, 52, 4]) {   // desenha numa camada e copia trocando índices (para funções sem opt.map)
  TMP.d.fill(T); TMP.noClip(); const r = draw(TMP);
  for (let Y = Math.max(0, y - box[1]); Y < Math.min(H, y + box[2]); Y++) for (let X = Math.max(0, x - box[0]); X < Math.min(W, x + box[0]); X++) {
    const c = TMP.d[Y * W + X]; if (c !== T) fb.px(X, Y, map[c]); }
  return r;
}

// —— lança curta: cabo de freixo, lâmina de aço em folha. (hx,hy) = mão; a = ângulo do rig (π = para cima, π/2 = para a frente) ——
export function lance(fb, hx, hy, a, f = 1, o = {}) {
  const ax = Math.sin(a) * f, ay = Math.cos(a), back = o.back ?? 7, len = o.len ?? 15;
  const x0 = hx - ax * back, y0 = hy - ay * back, x1 = hx + ax * len, y1 = hy + ay * len;
  fb.line(x0, y0, x1, y1, C.brown); fb.line(x0 + (ay ? 0 : 0), y0 + 1, x1, y1 + 1, C.dbrown);
  for (let s = 0; s < 4; s++) { const X = Math.round(x1 + ax * s), Y = Math.round(y1 + ay * s), w = s === 1 || s === 2 ? 1 : 0;
    fb.px(X, Y, s === 3 ? C.white : C.silver); if (w) { fb.px(X - ay, Y + ax, C.steel); fb.px(X + ay, Y - ax, C.white); } }
  fb.px(Math.round(x1), Math.round(y1), C.slate);
  if (o.glint) fb.px(Math.round(x1 + ax * 2), Math.round(y1 + ay * 2), C.white);
  return [x1 + ax * 3, y1 + ay * 3];
}

// —— escudo-torre de aço com o sol gravado (sprite): (cx, cy) centro; w × h; sun = raio do anel; glow 0..1 = luz branco-prata ——
export function shieldSprite(fb, cx, cy, w, h, o = {}) {
  const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2), r = Math.min(3, w / 2);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const cx2 = Math.min(i, w - 1 - i), cy2 = Math.min(j, h - 1 - j); if (cx2 + cy2 < r - 1 && cx2 < r - 1 && cy2 < r - 1 && (r - 1 - cx2) ** 2 + (r - 1 - cy2) ** 2 > (r - 1) ** 2) continue;
    const edge = i === 0 || j === 0 || i === w - 1 || j === h - 1 || ((r - 1 - cx2) ** 2 + (r - 1 - cy2) ** 2 > (r - 2) ** 2 && cx2 < r - 1 && cy2 < r - 1);
    const rim = !edge && (i === 1 || j === 1 || i === w - 2 || j === h - 2);
    const lit = (w - i) / w * .6 + (h - j) / h * .4;
    fb.px(x0 + i, y0 + j, edge ? C.ink : rim ? (i === 1 || j === 1 ? C.white : C.silver) : lit > .62 ? C.silver : lit > .3 ? C.steel : C.slate);
  }
  const s = o.sun ?? Math.max(1.5, w * .22), sx = Math.round(cx), sy = Math.round(cy - h * .1);
  if (s >= 3) sunRing(fb, sx, sy, s, { kind: 'shield' });
  else { fb.disc(sx, sy, s, C.mustard); fb.px(sx - 1, sy - 1, C.sand); if (s > 1.5) for (let k = 0; k < 8; k++) { const q = k * Math.PI / 4; fb.px(Math.round(sx + Math.cos(q) * (s + 1.6)), Math.round(sy + Math.sin(q) * (s + 1.6)), C.mustard); } }
  for (const [u, v] of [[.2, .1], [.8, .1], [.2, .9], [.8, .9]]) fb.px(x0 + Math.round(u * (w - 1)), y0 + Math.round(v * (h - 1)), C.white);   // rebites
  if (o.glow > 0) silverGlow(fb, cx, cy, Math.max(w, h) * .5, o.glow, o.t || 0);
}
// anel de sol (o símbolo): r = raio do anel; kind 'stone' (sulco gravado na pedra) ou 'shield' (sol do escudo, centro vazio); flame = chama no centro
export function sunRing(fb, cx, cy, r, o = {}) {
  const stone = o.kind === 'stone', k = o.k ?? 1;
  const deep = stone ? C.ink : C.dbrown, fill = stone ? C.umber : C.mustard, hi = stone ? C.sand : C.sand;
  const R = Math.ceil(r * 1.75);
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const d = Math.hypot(x, y), a = Math.atan2(y, x), X = cx + x, Y = cy + y;
    if (hash(X, Y, 77) > k * 1.2) continue;   // revelação gradual (areia escorrendo)
    const ring = Math.abs(d - r) < Math.max(.9, r * .16);
    const ray = d > r * 1.18 && d < r * (1.75 - .5 * (Math.abs(Math.sin(a * 4)) ** .3)) && Math.cos(a * 8) > .78;
    const fv = (y + r * .05) / (r * .72), fu = x / (r * .34), fw = fv > -1 && fv < 1 ? Math.sin((fv + 1) / 2 * Math.PI) ** .8 * (.35 + .65 * (fv + 1) / 2) : 0;
    const flame = false, core = false;
    if (!(ring || ray || flame)) continue;
    // sulco: borda de cima/esquerda escura, de baixo/direita clara (luz do alto à esquerda)
    const upper = !(ring || ray || flame) ? 0 : (x + y < 0 ? 1 : 0);
    fb.px(X, Y, stone ? (core ? C.brown : upper ? deep : fill) : (upper ? hi : fill));
    if (stone) { const nx = X + 1, ny = Y + 1; if (fb.get(nx, ny) !== deep && fb.get(nx, ny) !== fill) fb.px(nx, ny, hi); }
  }
  if (o.flame && k > .35) flameMark(fb, cx, cy, r / 8.5, stone);
}
// a chama do símbolo em relevo (três línguas), desenhada por linhas e ampliada por blocos inteiros
const FLAME = ['....#....', '....#....', '...##....', '...###...', '..####...', '..##i##..', '.###i###.', '.##iii##.', '###iiii##', '##iiwii##', '##iiwii##', '.##iii##.', '..#####..'];
function flameMark(fb, cx, cy, s, stone) {
  const k = Math.max(1, Math.round(s)), w = FLAME[0].length, h = FLAME.length, x0 = Math.round(cx - w * k / 2), y0 = Math.round(cy - h * k / 2 - k);
  const on = (i, j) => j >= 0 && j < h && i >= 0 && i < w && FLAME[j][i] !== '.', ch = (i, j) => FLAME[j][i];
  for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) { const me = on(i, j); const edge = !me && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1));
    if (!me && !edge) continue; const q = me ? ch(i, j) : '';
    const c = edge ? (stone ? C.ink : C.dbrown) : stone ? (q === 'w' ? C.sand : q === 'i' ? C.brown : (!on(i - 1, j) || !on(i, j - 1) ? C.sand : C.tan)) : C.mustard;
    fb.rect(x0 + i * k, y0 + j * k, k, k, c); }
}
// luz branco-prata do aço consagrado: anéis por índice (LIGHT²) + pontos brancos girando a 15 fps
export function silverGlow(fb, cx, cy, r, k, t) {
  if (k <= 0) return; fb.glow(cx, cy, r * .6 * k, r * (1 + k), LIGHT, LIGHT);
  const fr = step(t, 15); for (let i = 0; i < 6; i++) { const a = fr * .5 + i * 1.047, R = r * (.9 + k * .5); fb.px(Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R * 1.2), i % 2 ? C.white : C.pale); }
}
// cortina de prata descendo a face da muralha (repele as sombras): de (x, y0) para baixo até y0 + len*k; w = largura
export function silverCurtain(fb, x, y0, len, w, k, t) {
  if (k <= 0) return; const yb = y0 + len * k, fr = step(t, 15);
  for (let y = Math.round(y0); y < yb; y++) { const v = (y - y0) / Math.max(1, len), edge = yb - y < 6;
    for (let i = -w; i <= w; i++) { const X = Math.round(x + i + Math.sin(y * .3 + fr * .6) * .8), a = Math.abs(i) / w;
      if (a > 1 || (edge && bayer(X, y) > (yb - y) / 6)) continue; const c = fb.get(X, y); if (c === T) continue;
      fb.px(X, y, a < .35 ? C.white : bayer(X, y) < 1 - a ? LIGHT[LIGHT[c]] : LIGHT[c]); } }
  for (let i = 0; i < 10; i++) { const q = mod(t * 1.4 + i * .1, 1), X = Math.round(x + (hash(i, 31) - .5) * w * 2), Y = Math.round(y0 + q * (yb - y0)); fb.px(X, Y, C.white); }
}

// —— cipó de seiva (magia verde de Nara): cresce de (x0,y0) a (x1,y1) até a fração k; folhas a cada ~6 px; luz verde na ponta ——
export function vine(fb, x0, y0, x1, y1, k, t, o = {}) {
  if (k <= 0) return null; const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0))), L = Math.round(n * k), dx = (x1 - x0) / n, dy = (y1 - y0) / n, px = -dy, py = dx;
  let tip = [x0, y0];
  for (let s = 0; s <= L; s++) { const w = Math.sin(s * .45 + (o.seed || 0)) * 1.3 * (o.taut ? .3 : 1), X = x0 + dx * s + px * w, Y = y0 + dy * s + py * w;
    fb.px(X, Y, C.green); fb.px(X + 1, Y, C.dgreen); fb.px(X, Y - 1, s % 3 ? C.lgreen : C.green);
    if (s % 6 === 3) { const side = s % 12 === 3 ? 1 : -1; fb.px(X + px * 2 * side, Y + py * 2 * side, C.lgreen); fb.px(X + px * 3 * side + dx, Y + py * 3 * side + dy, C.moss); fb.px(X + px * 2 * side + dx, Y + py * 2 * side + dy, C.green); }
    tip = [X, Y]; }
  if (k < 1 || o.lit) { fb.glow(tip[0], tip[1], 1.5, 6, LIGHT); fb.px(Math.round(tip[0]), Math.round(tip[1]), C.moss); }
  return tip;
}
// flecha de seiva: haste verde, ponta clara, rastro de faíscas verdes
export function sapArrow(fb, x0, y0, x1, y1) {
  fb.line(x0, y0, x1, y1, C.lgreen); const n = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / n, uy = (y1 - y0) / n;
  fb.px(Math.round(x1), Math.round(y1), C.moss); fb.px(Math.round(x1 - ux), Math.round(y1 - uy), C.lgreen);
  fb.px(Math.round(x0 - uy), Math.round(y0 + ux), C.white); fb.px(Math.round(x0 + uy), Math.round(y0 - ux), C.white);
  fb.glow(x1, y1, 1.5, 5, LIGHT);
  for (let i = 1; i < 4; i++) fb.px(Math.round(x0 - ux * i * 3 + (hash(i, Math.round(x0)) - .5) * 3), Math.round(y0 - uy * i * 3), i % 2 ? C.lgreen : C.moss);
}

// —— THESSA de lado: opt.shield 'back' (nas costas, padrão) | 'hold' (empunhado à frente) ; opt.lance ângulo (rad) ou null ; lanceHand 0 frente / 1 trás ——
export const POSE4 = {
  bar: { lean: .05, th: [.25, -.2], kn: [.1, .05], sh: [1.35, .3], el: [.15, .3] },             // barrar o caminho com a lança na horizontal
  brace: { lean: .18, th: [.45, -.35], kn: [.35, .1], sh: [1.45, .5], el: [.35, .5] },           // escudo à frente, firme
  raise: { lean: -.08, th: [.3, -.3], kn: [.15, .05], sh: [2.2, .5], el: [.2, .4] },             // erguer o escudo
  point: { lean: .02, th: [.1, -.1], kn: [.05, 0], sh: [.35, 2.35], el: [.25, .2] },             // apontar com a lança (mão de trás)
  kneelTouch: { lean: .4, crouch: 6, th: [1.45, -.2], kn: [1.55, 2.6], sh: [1.25, .2], el: [.3, .3] },
  turn: { lean: -.04, th: [.05, -.05], kn: [0, 0], sh: [.15, -.12], el: [.2, .25] },
};
export function thessa(fb, x, y, pose, flip = false, opt = {}) {
  const sh = opt.shield || 'back', f = flip ? -1 : 1, r = rigSide('thessa', pose), S = (lx, ly) => sideXY(lx, ly, x, y, flip);
  const back = S(...r.hands[1]), front = S(...r.hands[0]);
  if (opt.lance !== undefined && opt.lance !== null && opt.lanceHand === 1) lance(fb, back[0], back[1], opt.lance, f, opt);   // lança atrás do corpo
  const o = drawSide(fb, x, y, sh === 'back' ? 'thessa' : THS, pose, flip, { map: WINE });
  if (opt.lance !== undefined && opt.lance !== null && opt.lanceHand !== 1) lance(fb, front[0], front[1], opt.lance, f, opt);
  if (sh === 'hold') shieldSprite(fb, front[0] + f * 2, front[1] - 3, 7, 19, { sun: 1.8, glow: opt.glow || 0, t: opt.t });
  return { ...o, front, back };
}
// de frente / de costas: escudo empunhado na frente do corpo (o)
export function thessaFront(fb, x, y, view = 'front', o = {}) {
  const hold = o.shield === 'hold' && view === 'front';
  const res = remapDraw(fb, x, y, WINE, f => drawFront(f, x, y, hold ? THS : 'thessa', view, o));
  if (o.lance !== undefined && o.lance !== null) { const [hx, hy] = res.hands[1]; lance(fb, hx, hy, o.lance, 1, { len: 14, back: 8 }); }
  if (hold) shieldSprite(fb, x - 3, y - 15, 11, 21, { sun: 2.6, glow: o.glow || 0, t: o.t });
  return res;
}
// retrato: o mesmo retrato da série + gola vinho sob a armadura; silhouette = só a forma (voz fora de quadro)
export const EXPR4 = {
  firme: { brow: .65, eye: .62, mouth: 'flat' }, contida: { brow: -.35, eye: .95, mouth: 'flat' }, desvia: { brow: -.55, eye: .38, mouth: 'n' },
  ordem: { brow: .9, eye: .7, mouth: 'o' }, decidida: { brow: .5, eye: .7, mouth: 'flat' }, alerta: { brow: -.2, eye: 1, wide: 1, mouth: 'n' },
};
export function thessaPortrait(fb, x, y, expr = 'firme', size = 32, o = {}) {
  const P = new FB(size + 2, size + 2);
  portrait(P, 1, 1, 'thessa', EXPR4[expr] || expr, size); const s = size / 32;
  for (let i = 0; i < P.d.length; i++) if (P.d[i] === C.umber) P.d[i] = C.brown;   // sombra da pele: marrom (a tinta-ameixa do rig lia como máscara no retrato)
  for (let j = Math.round(24 * s); j < Math.round(26 * s); j++) for (let i = Math.round(12 * s); i < Math.round(20 * s); i++) if (P.get(i + 1, j + 1) !== T) P.px(i + 1, j + 1, j < 25 * s ? C.dred : C.plum);
  if (o.silhouette) { for (let i = 0; i < P.d.length; i++) { const c = P.d[i]; if (c === T) continue; P.d[i] = c === C.navy || c === C.dnavy || c === C.night ? c : C.ink; } }
  if (o.flip) { const Q = new FB(P.w, P.h); Q.blit(P, 0, 0, true); fb.blit(Q, x - 1, y - 1, false, o.map || null); }
  else fb.blit(P, x - 1, y - 1, false, o.map || null);
}
// retrato espelhado de qualquer personagem (para o campo/contracampo da cena 5)
export function portraitFlip(fb, x, y, who, expr, size = 32, map = null) {
  const P = new FB(size + 2, size + 2); portrait(P, 1, 1, who, expr, size); const Q = new FB(P.w, P.h); Q.blit(P, 0, 0, true); fb.blit(Q, x - 1, y - 1, false, map);
}

// —— guarda da muralha (figura de batalha e de fundo) ——
export function guard(fb, x, y, pose, flip = false, o = {}) {
  const r = rigSide('nara', pose), f = flip ? -1 : 1, back = sideXY(...r.hands[1], x, y, flip);
  if (o.spear !== false) lance(fb, back[0], back[1], o.spear ?? 2.9, f, { len: 16, back: 9 });
  return drawSide(fb, x, y, 'nara', pose, flip, { map: GUARD });
}

// —— figuras pequenas (planos gerais): os três de ceu.js + Thessa e o guarda, mesma construção ——
export function tiny4(fb, x, y, who, fr = 0, o = {}) {
  if (who === 'kael' || who === 'nara' || who === 'iros') return tiny(fb, x, y, who, fr, o);
  const S = new FB(9, 14), P = (X, Y, c) => S.px(X, Y, c), top = 2, f = o.flip ? -1 : 1;
  const th = who === 'thessa', hair = th ? C.ink : C.steel, skin = th ? C.skinD : C.skin, topC = th ? C.silver : C.dred, bot = th ? C.dred : C.slate;
  for (let i = 3; i <= 5; i++) { P(i, top, hair); P(i, top + 1, i === 3 ? hair : skin); P(i, top + 2, skin); }
  if (th) { P(2, top + 1, hair); P(2, top + 2, hair); P(2, top + 3, hair); P(2, top + 4, hair); }   // trança
  else { P(4, top - 1, C.steel); }
  for (let j = 0; j < 3; j++) for (let i = 3; i <= 5; i++) P(i, top + 3 + j, topC);
  if (th) { for (let j = 0; j < 5; j++) P(1, top + 2 + j, C.steel); P(1, top + 4, C.mustard); P(6, top + 2, C.silver); P(6, top + 1, C.white); }   // escudo nas costas, ponta da lança
  else { P(6, top - 1, C.silver); for (let j = 0; j < 7; j++) P(6, top + j, C.brown); }
  const ly = top + 6;
  if (fr % 2) { P(3, ly, bot); P(5, ly, bot); P(3, ly + 1, C.ink); P(5, ly + 1, C.ink); } else { P(4, ly, bot); P(4, ly + 1, C.ink); P(3, ly + 1, bot); }
  const O = outline(S); fb.blit(O, x - 5, y - (ly + 3), f < 0);
  return {};
}

// —— Rasgado escalando uma face vertical: de perfil, de frente para a pedra, braços esticados para cima e pernas soltas no ar.
// (wx = x da face, yb = altura dos "pés"); side = +1 quando a face fica à esquerda da criatura ——
export function rasgadoClimb(fb, wx, yb, t, size = 24, seed = 0, o = {}) {
  const side = o.side || 1, reach = .6 + Math.sin(t * 7 + seed) * .4;
  rasgado(fb, Math.round(wx + side * size * .34), Math.round(yb), t, size, seed, { flip: side > 0, lunge: o.lunge ?? reach, dissolve: o.dissolve, spark: o.spark });
}

// —— janela de grupo com HP e MP (o MP estreia neste capítulo); rows = [[nome, hp, max, mp, mpMax], …]; fill = linha que está entrando ——
export function partyWin4(fb, t, x, y, rows, o = {}) {
  const h = 8 + rows.length * 10; frame(fb, x, y, 104, h);
  rows.forEach(([n, hp, max, mp, mpm], i) => { const yy = y + 5 + i * 10, show = o.reveal === undefined || i < rows.length - 1 || o.reveal >= 1;
    if (!show) { text(fb, '- - -', x + 14, yy, C.steel, C.ink); return; }
    const flash = o.reveal !== undefined && i === rows.length - 1 && o.reveal < 1.6 && step(t, 8) % 2;
    text(fb, n, x + 14, yy, flash ? C.sky : C.white, C.ink);
    hpbar(fb, t, x + 54, yy + 1, 24, hp, max); mpbar(fb, x + 80, yy + 1, 20, mp, mpm); });
  if (o.active >= 0) cursor(fb, x + 3 + step(t, 4) % 2, y + 5 + o.active * 10);
  return h;
}
export function mpbar(fb, x, y, w, mp, max) { const f = clamp(mp / max, 0, 1); fb.rect(x, y, w, 4, C.ink); fb.rect(x + 1, y + 1, w - 2, 2, C.night); fb.rect(x + 1, y + 1, Math.round((w - 2) * f), 2, C.sky); }
// ficha de personagem (recrutamento): retrato, nome, classe, barras HP/MP e ícones do equipamento
export function statCard(fb, t, x, y, o = {}) {
  frame(fb, x, y, 104, 58, SKIN.stone);
  thessaPortrait(fb, x + 6, y + 6, o.expr || 'firme');
  text(fb, 'THESSA', x + 44, y + 7, C.white, C.ink); text(fb, 'ESCUDEIRA', x + 44, y + 19, C.pale, C.ink);
  hpbar(fb, t, x + 44, y + 32, 28, 1, 1); mpbar(fb, x + 74, y + 32, 22, 1, 1);
  shieldSprite(fb, x + 50, y + 47, 7, 11, { sun: 1.6 }); lance(fb, x + 62, y + 52, 2.6, 1, { back: 0, len: 9 });
  fb.px(x + 44, y + 39, C.lgreen); fb.px(x + 74, y + 39, C.sky);
}

// —— close da guarda de Ignira embainhada no ombro de Kael (cena 5), visto de trás: (cx, cy) = brasa; e = brilho 0..1 (ouro protegido) ——
export function emberClose(fb, cx, cy, e, t) {
  // bainha de couro atrás do ombro (diagonal, costura clara)
  for (let j = 0; j < 260; j++) { const X = Math.round(cx + 6 + j * .5), Y = cy + 6 + j; for (let i = -7; i <= 7; i++) fb.px(X + i, Y, Math.abs(i) > 5 ? C.ink : i < -2 ? C.dbrown : i > 3 ? C.umber : C.brown); if (j % 8 === 0) fb.px(X - 2, Y, C.tan); }
  // costas e ombro de Kael (túnica azul-petróleo), nuca e cabelo em três mechas, alça de couro cruzando
  for (let y = cy - 30; y < H; y++) for (let x = 0; x < W; x++) { const u = (x - 40) / 120, v = (y - cy - 150) / 175; if (u * u + v * v < 1 && x < cx + 40 - (y < cy + 20 ? 0 : 0)) { if (fb.get(x, y) !== T && x > cx - 4 && y > cy) continue; fb.px(x, y, u * .6 + v < -.75 ? C.tealL : u * .6 + v < -.3 ? C.teal : C.dnavy); } }
  for (let y = cy - 92; y < cy - 22; y++) for (let x = 0; x < 70; x++) { const u = (x - 28) / 30, v = (y - cy + 52) / 34; if (u * u + v * v < 1) fb.px(x, y, v > .55 ? C.skinS : C.skin); }
  for (const [bx, by, a] of [[6, cy - 96, -.5], [28, cy - 106, -.1], [50, cy - 100, .35]]) for (let k = 0; k < 34; k++) for (let i = -9 + k * .26; i <= 9 - k * .26; i++) fb.px(Math.round(bx + i + Math.sin(a) * k * -1), Math.round(by + 30 - k + Math.abs(a) * 2), (i + k) % 7 === 0 ? C.brown : C.dbrown);
  for (let y = cy - 70; y < cy - 40; y++) for (let x = 0; x < 64; x++) { const u = (x - 28) / 32, v = (y - cy + 60) / 22; if (u * u + v * v < 1 && fb.get(x, y) === C.skin) fb.px(x, y, (x + y) % 9 === 0 ? C.brown : C.dbrown); }
  for (let j = -20; j < 140; j++) { const X = Math.round(cx - 12 - j * .65), Y = cy + 14 + j; for (let i = -3; i <= 3; i++) fb.px(X + i, Y, Math.abs(i) === 3 ? C.ink : i < 0 ? C.brown : C.dbrown); }
  // cabo e pomo (para cima, sobre o ombro)
  for (let j = 1; j < 34; j++) for (let i = -3; i <= 3; i++) { const X = Math.round(cx - j * .5) + i, Y = cy - 6 - j; fb.px(X, Y, Math.abs(i) === 3 ? C.ink : (j + i) % 4 === 0 ? C.ink : i < 0 ? C.dbrown : C.brown); }
  fb.disc(cx - 18, cy - 43, 5, C.ink); fb.disc(cx - 18, cy - 43, 4, C.bronze); fb.disc(cx - 19, cy - 44, 2, C.mustard);
  // guarda de bronze
  for (let i = -26; i <= 26; i++) { const X = cx + i, Y = Math.round(cy - i * .5); for (let j = -3; j <= 3; j++) fb.px(X, Y + j, Math.abs(j) === 3 || Math.abs(i) === 26 ? C.ink : j < -1 ? C.mustard : j < 1 ? C.bronze : C.dbrown); }
  // brasa protegida (cresce e pulsa)
  const r = 4 + e * 3; fb.disc(cx, cy, r + 1, C.ink); fb.disc(cx, cy, r, C.goldD); fb.disc(cx, cy, r * .75, C.gold); fb.disc(cx - 1, cy - 1, r * .45, C.goldL); fb.px(cx - 1, cy - 1, C.goldW);
  if (e > .3) { const fr = step(t, 15); for (let i = 0; i < 6; i++) { const a = fr * .4 + i * 1.047, R = r + 3 + e * 3; fb.px(Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), i % 2 ? C.goldL : C.gold); } }
}
