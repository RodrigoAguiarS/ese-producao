// ceu.js — referência visual da série acrescentada no Capítulo 3 (não altera chars.js nem grupo.js).
// Iros com as estrelas prateadas bordadas no manto (BÍBLIA §4, enfim desenhadas), poses novas, o astrolábio em close,
// o telescópio de latão, o RELÓGIO DO CÉU (janela de jogo do sol e da lua) e o Rasgado em três tamanhos.
import { FB, W, H, T, C, LIGHT, bayer, hash, clamp, step, lerp, mod } from './px.js';
import { capsule, portrait, POSE } from './chars.js';
import { hero, heroFront, POSE2, rigSide, sideXY } from './grupo.js';
import { frame } from './ui.js';

const BRASS = [C.dbrown, C.bronze, C.mustard];          // latão (nunca os índices protegidos do ouro)
const COPPER = [C.dbrown, C.brown, C.bronze, C.orange];  // cobre da cúpula

// —— estrelas prateadas no manto: sobreposição determinística presa ao corpo (x, y = pés) ——
const TMP = new FB(W, H);
const ROBE = new Set([C.dnavy, C.navy]);
function starred(fb, x, y, draw) {
  TMP.d.fill(T); TMP.noClip(); const r = draw(TMP);
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let Y = Math.max(0, y - 52); Y < Math.min(H, y + 4); Y++) for (let X = Math.max(0, x - 26); X < Math.min(W, x + 26); X++) {
    const c = TMP.d[Y * W + X]; if (c === T) continue;
    let o = c; const lx = X - x, ly = Y - y;
    if (ROBE.has(c) && ly > -40 && mod(lx * 3 + ly * 7, 13) === 0 && hash(lx + 40, ly + 60, 3) < .8) o = c === C.navy ? C.white : C.silver;
    fb.px(X, Y, o);
  }
  return r;
}
// luz azul das estrelas na mão (mesmo desenho da série: anéis Bayer por índice, pontos girando a 15 fps)
export function starGlow(fb, x, y, t, k = 1) {
  if (k <= 0) return; fb.glow(x, y, 2 + k * 2, 6 + k * 6, LIGHT, LIGHT);
  fb.px(Math.round(x), Math.round(y), C.white); const fr = step(t, 15);
  for (let i = 0; i < 4; i++) { const a = fr * .7 + i * 1.57, r = 3 + k * 1.5; fb.px(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * .8), i % 2 ? C.sky : C.pale); }
}
// Iros de lado (hero() de grupo.js + estrelas); opt.glow 0..1 desenha a luz azul por cima
export function iros(fb, x, y, pose, flip = false, opt = {}) {
  const p = { ...pose, glow: 0 };
  const r = starred(fb, x, y, f => hero(f, x, y, 'iros', p, flip, { ...opt, glow: 0 }));
  const g = opt.glow ?? (pose.glow ? 1 : 0); if (g > 0) starGlow(fb, r.front[0], r.front[1], opt.t || 0, g);
  return r;
}
export function irosFront(fb, x, y, view = 'front', o = {}) {
  const r = starred(fb, x, y, f => heroFront(f, x, y, 'iros', view, { ...o, glow: 0 }));
  if (o.glow > 0) starGlow(fb, r.hands[1][0], r.hands[1][1], o.t || 0, o.glow);
  return r;
}
export function irosPortrait(fb, x, y, expr = 'neutro', size = 32) {
  portrait(fb, x, y, 'iros', expr, size); const s = size / 32;
  for (const [u, v] of [[4, 28], [9, 30], [22, 27], [27, 30], [17, 31], [2, 31]]) { const X = x + Math.round(u * s), Y = y + Math.round(v * s); if (fb.get(X, Y) !== C.skinL) fb.px(X, Y, C.silver); }
}
// Nara irônica (sobrancelha erguida, meio sorriso) — expressão nova, mesma fábrica de retratos
export const EXPR3 = { ironico: { brow: .5, eye: .55, mouth: 'smile' }, agitado: { brow: -.7, eye: 1, wide: 1, mouth: 'smile' } };

// —— poses novas ——
export const POSE3 = {
  climb: f => { const a = [.9, .4, -.1, .4][mod(f, 4)], b = [-.1, .4, .9, .4][mod(f, 4)];
    return { lean: .25, bob: [0, -1, 0, -1][mod(f, 4)], th: [a, b], kn: [mod(f, 4) === 1 ? 1.3 : .6, mod(f, 4) === 3 ? 1.3 : .6], sh: [-b * .8, -a * .8], el: [.8, .8] }; },
  point: { lean: .05, th: [.1, -.1], kn: [.05, 0], sh: [1.55, .2], el: [.05, .3] },
  crank: f => ({ lean: .15, th: [.2, -.15], kn: [.1, .05], sh: [1.2 + Math.sin(f * 1.57) * .35, .9 + Math.cos(f * 1.57) * .35], el: [.5, .6] }),
  strap: { lean: -.05, th: [.05, -.05], kn: [0, 0], sh: [2.6, 2.4], el: [1.4, 1.5] },
  leap: { lean: .45, crouch: 1, th: [.9, -.6], kn: [.9, .3], sh: [1.6, 1.3], el: [.2, .2] },
  shield: { lean: -.2, th: [.3, -.25], kn: [.2, .1], sh: [1.9, 1.7], el: [.6, .6], bow: 1 },
  fall: { lean: -.55, crouch: 4, th: [.6, 1.0], kn: [1.2, 1.6], sh: [-.8, 1.2], el: [.8, .9] },
};

// —— astrolábio em close: (cx, cy) centro; R raio; rings = ângulos dos três anéis; glow = agulha azul ——
export function astrolabe(fb, cx, cy, R, t, o = {}) {
  const rings = o.rings || [0, 0, 0], g = o.glow || 0;
  for (let y = -R - 2; y <= R + 2; y++) for (let x = -R - 2; x <= R + 2; x++) {
    const d = Math.hypot(x, y), X = cx + x, Y = cy + y; if (d > R + 1.5) continue;
    const a = Math.atan2(y, x), lit = -(x + y) / (R * 1.42);
    let c;
    if (d > R - 1) c = C.ink;
    else if (d > R - 7) { const tick = mod(Math.round((a / Math.PI) * 36), 3) === 0 && d < R - 3.5; c = tick ? C.dbrown : lit > .35 ? C.sand : lit > -.2 ? C.mustard : C.bronze; }
    else if (d > R - 9) c = C.ink;
    else c = bayer(X, Y) < .18 + lit * .25 ? C.dbrown : C.umber;   // placa escura gravada
    fb.px(X, Y, c);
  }
  // estrelas gravadas na placa (prata)
  for (let i = 0; i < 26; i++) { const a = hash(i, 91) * 6.283, r = Math.sqrt(hash(i, 92)) * (R - 12); fb.px(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), hash(i, 93) < .3 ? C.white : C.silver); }
  // três anéis (rete) girando: elipses inclinadas, 2 px de espessura
  [R * .8, R * .6, R * .4].forEach((rr, k) => { const a0 = rings[k], sq = [.55, 1, .7][k];
    for (let s = 0; s < 360; s += 1) { const q = s * Math.PI / 180, ex = Math.cos(q) * rr, ey = Math.sin(q) * rr * sq;
      const X = Math.round(cx + ex * Math.cos(a0) - ey * Math.sin(a0)), Y = Math.round(cy + ex * Math.sin(a0) + ey * Math.cos(a0)), top = Math.sin(q) < 0;
      fb.px(X, Y, top ? C.sand : C.mustard); fb.px(X, Y + 1, C.bronze); fb.px(X + 1, Y + 1, C.dbrown); }
    for (const sgn of [-1, 1]) { const X = Math.round(cx + Math.cos(a0) * rr * sgn), Y = Math.round(cy + Math.sin(a0) * rr * sgn); fb.disc(X, Y, 2, C.sand); fb.px(X, Y, C.dbrown); } });
  // agulha de estrelas e o pino central
  const na = rings[2] - Math.PI / 2, nx = cx + Math.cos(na) * R * .84, ny = cy + Math.sin(na) * R * .84;
  for (const [dx, dy, c] of [[0, 0, g > .5 ? C.pale : C.sand], [1, 0, g > .5 ? C.sky : C.mustard], [0, 1, C.dbrown]]) fb.line(cx + dx, cy + dy, nx + dx, ny + dy, c);
  if (g > 0) { fb.glow(nx, ny, 2 + g * 3, 8 + g * 12, LIGHT, LIGHT); fb.disc(Math.round(nx), Math.round(ny), 2, C.white); for (let i = 1; i < 3 + g * 4; i++) { fb.px(nx + i, ny, C.pale); fb.px(nx - i, ny, C.pale); fb.px(nx, ny + i, C.pale); fb.px(nx, ny - i, C.pale); } }
  fb.disc(cx, cy, 3, C.dbrown); fb.disc(cx, cy, 1.6, C.sand);
  // gancho da alça (está nas costas de Iros)
  capsule(fb, cx - 4, cy - R - 4, cx + 4, cy - R - 4, 2.4, BRASS);
}

// —— telescópio de latão: (x, y) pivô; ang (rad, 0 = para a direita, + = para cima); L comprimento; k escala ——
export function telescope(fb, x, y, ang, L, k = 1, o = {}) {
  const ux = Math.cos(ang), uy = -Math.sin(ang), back = L * .3, x0 = x - ux * back, y0 = y - uy * back, x1 = x + ux * (L - back), y1 = y + uy * (L - back);
  capsule(fb, x0, y0, x1, y1, 2.6 * k, BRASS);
  capsule(fb, x0 - ux * 3 * k, y0 - uy * 3 * k, x0, y0, 1.4 * k, [C.ink, C.dbrown, C.bronze]);    // ocular
  capsule(fb, x1 - ux * 4 * k, y1 - uy * 4 * k, x1 + ux * 1.5 * k, y1 + uy * 1.5 * k, 3.4 * k, BRASS);   // objetiva (mais larga)
  for (const s of [.25, .55, .8]) { const cx = lerp(x0, x1, s), cy = lerp(y0, y1, s); fb.line(cx + uy * 2.8 * k, cy - ux * 2.8 * k, cx - uy * 2.8 * k, cy + ux * 2.8 * k, C.dbrown); }
  const lx = x1 + ux * 1.5 * k, ly = y1 + uy * 1.5 * k; fb.line(lx + uy * 2.6 * k, ly - ux * 2.6 * k, lx - uy * 2.6 * k, ly + ux * 2.6 * k, o.lens ? C.white : C.sky);
  if (o.lens) fb.glow(lx, ly, 2, 6 + 6 * o.lens, LIGHT, LIGHT);
  if (o.mount !== false) { capsule(fb, x, y, x - 5 * k, y + 14 * k, 1.1 * k, BRASS); capsule(fb, x, y, x + 5 * k, y + 14 * k, 1.1 * k, BRASS); fb.disc(Math.round(x), Math.round(y), 2 * k, C.dbrown); fb.px(Math.round(x), Math.round(y), C.sand); }
  return { lens: [lx, ly], eye: [x0 - ux * 3 * k, y0 - uy * 3 * k] };
}

// —— RELÓGIO DO CÉU: janela de jogo com o arco do sol (0 = nascente, 1 = poente), faixa vermelha do poente e noite (> 1) ——
export const CLOCK_W = 40, CLOCK_H = 26;
export function skyClock(fb, t, x, y, ph, o = {}) {
  frame(fb, x, y, CLOCK_W, CLOCK_H);
  const cx = x + 20, cy = y + 20, r = 13, night = ph > 1;
  fb.hline(x + 4, x + 35, cy + 1, C.steel);
  for (let s = 0; s <= 1.0001; s += 1 / 26) { const a = Math.PI * (1 - s), X = Math.round(cx + Math.cos(a) * r), Y = Math.round(cy - Math.sin(a) * r);
    const red = s > .8; fb.px(X, Y, red ? (night ? C.dred : C.hot) : (night ? C.slate : C.steel)); }
  if (!night) { const a = Math.PI * (1 - clamp(ph, 0, 1)), X = Math.round(cx + Math.cos(a) * r), Y = Math.round(cy - Math.sin(a) * r);
    const red = ph > .8; fb.disc(X, Y, 2.2, red ? C.hot : C.sand); fb.disc(X, Y, 1.1, red ? C.rose : C.white);
    if (o.pips !== undefined) for (let i = 0; i < 3; i++) fb.rect(x + 5 + i * 4, y + 4, 2, 2, i < o.pips ? C.hot : C.slate);
  } else {   // noite: lua e estrelas
    const q = clamp(ph - 1, 0, 1), a = Math.PI * (1 - .25 - q * .4), X = Math.round(cx + Math.cos(a) * r), Y = Math.round(cy - Math.sin(a) * r);
    fb.disc(X, Y, 2.3, C.pale); fb.disc(X + 1, Y - 1, 1.6, C.navy);
    for (const [u, v] of [[-10, -3], [-4, -9], [6, -6], [11, -10], [-13, -11]]) if (step(t + u * .07, 2) % 4 || u < 0) fb.px(cx + u, cy + v, C.white);
  }
  if (o.mark !== undefined) { const a = Math.PI * (1 - o.mark), X = Math.round(cx + Math.cos(a) * (r + 3)), Y = Math.round(cy - Math.sin(a) * (r + 3)); fb.px(X, Y, C.hot); fb.px(X, Y - 1, C.hot); }
}

// —— figura pequena para planos gerais (≈ 9–11 px, contorno de tinta), 2 quadros de passo ——
const TINY = {
  kael: { h: [C.dbrown, C.dbrown], s: C.skin, top: C.teal, bot: C.slate, tall: 0 },
  nara: { h: [C.green, C.lgreen], s: C.skin, top: C.tan, bot: C.dbrown, tall: 0, hood: 1 },
  iros: { h: [C.red, C.orange], s: C.skinL, top: C.navy, bot: C.dnavy, tall: 1 },
};
export function tiny(fb, x, y, who, fr = 0, o = {}) {
  const S = new FB(9, 14), d = TINY[who], top = 2 - d.tall, f = o.flip ? -1 : 1;
  const P = (X, Y, c) => S.px(X, Y, c);
  // cabeça
  for (let i = 3; i <= 5; i++) { P(i, top, d.h[0]); P(i, top + 1, i === 3 ? d.h[0] : d.s); P(i, top + 2, d.s); }
  if (d.hood) { P(2, top + 1, d.h[0]); P(2, top + 2, d.h[0]); P(4, top - 1, C.white); }
  if (who === 'iros') { P(2, top + 1, d.h[1]); P(5, top + 1, C.silver); }
  if (who === 'kael') { P(5, top, C.bronze); }
  // corpo
  const bh = 3 + d.tall;
  for (let j = 0; j < bh; j++) for (let i = 3; i <= 5; i++) P(i, top + 3 + j, d.top);
  if (who === 'iros') { for (let j = 0; j < 2; j++) for (let i = 3; i <= 5; i++) P(i, top + 3 + bh + j, d.top); P(2, top + 4, C.bronze); P(2, top + 5, C.bronze); }
  if (who === 'kael') { P(2, top + 3, C.bronze); P(3, top + 4, C.brown); }
  if (who === 'nara') { P(2, top + 3, C.green); P(2, top + 4, C.green); P(6, top + 3, C.tan); P(6, top + 4, C.sand); P(6, top + 5, C.tan); }
  // pernas (2 quadros)
  const ly = top + 3 + bh + (who === 'iros' ? 2 : 0);
  if (fr % 2) { P(3, ly, d.bot); P(5, ly, d.bot); P(3, ly + 1, C.ink); P(5, ly + 1, C.ink); }
  else { P(4, ly, d.bot); P(4, ly + 1, C.ink); P(3, ly + 1, d.bot); }
  // contorno
  const O = new FB(11, 16); for (let Y = 0; Y < 14; Y++) for (let X = 0; X < 9; X++) { const c = S.d[Y * 9 + X]; if (c !== T) O.px(X + 1, Y + 1, c); }
  const src = O.d.slice(); for (let Y = 0; Y < 16; Y++) for (let X = 0; X < 11; X++) { if (src[Y * 11 + X] !== T) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const xx = X + a, yy = Y + b; return xx >= 0 && yy >= 0 && xx < 11 && yy < 16 && src[yy * 11 + xx] !== T; })) O.d[Y * 11 + X] = C.ink; }
  fb.blit(O, x - 5, y - (ly + 2), f < 0);
  if (who === 'kael' && o.ember) { const e = [x + (f < 0 ? 2 : -2), y - (ly + 2) + top + 4]; fb.px(e[0], e[1], C.goldL); return { ember: e }; }   // a brasa de Ignira (ouro protegido)
  return {};
}

// —— fenda: rasgo vertical irregular no ar, aberto onde a luz vermelha toca (bordas vermelhas, interior de sombra) ——
export function fenda(fb, x, yb, h, t, k = 1, seed = 0) {
  if (k <= 0) return; const fr = step(t, 10), hh = h * k;
  for (let j = 0; j < hh; j++) { const Y = Math.round(yb - j), v = j / hh, w = Math.sin(v * Math.PI) * 4 * k + .6, off = Math.sin(v * 9 + seed + fr * .7) * 1.6 + Math.sin(v * 23 + seed) * .8;
    for (let i = -Math.ceil(w) - 1; i <= Math.ceil(w) + 1; i++) { const X = Math.round(x + off + i), a = Math.abs(i);
      fb.px(X, Y, a > w + .5 ? (bayer(X, Y) < .5 ? C.red : T) : a > w - .7 ? C.hot : a > w - 1.7 ? C.rose : (hash(X, Y, fr) < .1 ? C.violet : C.plum)); } }
  fb.glow(x, yb - hh / 2, 2, 10 * k, LIGHT, null, 2);
}
