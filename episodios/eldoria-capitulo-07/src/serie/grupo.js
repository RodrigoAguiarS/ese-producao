// grupo.js — referência visual da série acrescentada no Capítulo 2 (não altera chars.js): adereços e poses do grupo
// (bainha de couro de Kael com Ignira nas costas, arco longo e aljava de Nara, conjuração de Iros, círculo rúnico azul,
// flechas comuns e rúnicas) e o LOBO SOMBRIO (espectro grande de quatro patas) de lado e de frente.
// Usa o mesmo rig de chars.js; as posições das mãos são calculadas com a mesma geometria (rigSide).
import { FB, T, C, LIGHT, bayer, hash, clamp, step, mod, lerp } from './px.js';
import { capsule, drawSide, drawFront, POSE, SPEC, lerpPose, swordSmall } from './chars.js';

const rot = (x, y, len, a) => [x + Math.sin(a) * len, y + Math.cos(a) * len];
const OX = 20, OY = 44;

// —— geometria do rig de lado (idêntica a drawSide), em coordenadas locais ——
export function rigSide(who, pose) {
  const sp = SPEC[who], k = sp.h, legL = sp.legL * k, torso = sp.torso * k, arm = sp.arm * k;
  const hipX = OX, hipY = OY - legL * 2 + (pose.crouch || 0) + (pose.bob || 0);
  const [shX, shY] = rot(hipX, hipY, -torso, pose.lean || 0);
  const hands = [0, 1].map(i => { const sx = shX + (i ? -1 : 1), sy = shY + 1; const [ex, ey] = rot(sx, sy, arm, pose.sh[i]); return rot(ex, ey, arm, pose.sh[i] + pose.el[i]); });
  return { hip: [hipX, hipY], sh: [shX, shY], hands };
}
// local → tela (mesmo deslocamento do blit de drawSide, com ou sem espelho)
export const sideXY = (lx, ly, x, y, flip) => [flip ? x + OX - 1 - lx : x + lx - OX, y + ly - OY];

// —— poses novas (mesmo formato de POSE) ——
export const POSE2 = {
  aim: { lean: -.05, th: [.25, -.25], kn: [.1, .05], sh: [1.57, 1.45], el: [0, 3.0], bow: 1, draw: 1, arrow: 1 },
  loose: { lean: -.1, th: [.25, -.25], kn: [.1, .05], sh: [1.6, 1.1], el: [0, 3.5], bow: 1 },
  bowIdle: { lean: 0, th: [.05, -.05], kn: [0, 0], sh: [.35, -.1], el: [.25, .2], bow: 1 },
  crouchAim: { lean: .15, crouch: 5, th: [1.3, -.25], kn: [1.4, 2.4], sh: [1.5, 1.4], el: [0, 3.0], bow: 1, draw: 1, arrow: 1 },
  cast: { lean: -.12, th: [.2, -.2], kn: [.05, 0], sh: [2.3, 1.2], el: [.25, .35], glow: 1 },
  castLow: { lean: .1, th: [.25, -.15], kn: [.15, .05], sh: [1.2, .9], el: [.2, .3], glow: 1 },
  study: { lean: .3, crouch: 5, th: [1.4, -.2], kn: [1.5, 2.6], sh: [1.0, .5], el: [.5, .3], glow: 1 },
  guard: { lean: .05, th: [.2, -.2], kn: [.1, .05], sh: [.95, .2], el: [.85, .3], item: { k: 'sword', a: 2.3 } },
  slashUp: { lean: -.1, th: [.2, -.25], kn: [.1, .05], sh: [2.8, .4], el: [.2, .3], item: { k: 'sword', a: 3.3 } },
  slash: { lean: .4, th: [.65, -.4], kn: [.35, .1], sh: [1.25, -.3], el: [0, .3], item: { k: 'sword', a: 1.05 } },
  gripGlove: { lean: .02, th: [.05, -.05], kn: [0, 0], sh: [.55, .5], el: [1.1, 1.25] },   // tique de Kael: aperta a luva com a outra mão
  wave: { lean: 0, th: [.05, -.05], kn: [0, 0], sh: [2.7, -.1], el: [.4, .2] },
  give: { lean: .1, th: [.1, -.05], kn: [.05, 0], sh: [1.35, -.1], el: [.25, .2] },
};
export const lerp2 = lerpPose;

// —— adereços ——
const LEATHER = [C.umber, C.dbrown, C.brown];
// Ignira embainhada: bainha de couro (costura clara), guarda de bronze com a brasa de ouro, cabo, pomo. (hx,hy) = guarda; direção (dx,dy) para a ponta
function sheathed(fb, hx, hy, dx, dy, len = 15, lit = 0) {
  const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, px = -uy, py = ux;
  capsule(fb, hx + ux * 1.5, hy + uy * 1.5, hx + ux * len, hy + uy * len, 1.25, LEATHER);
  for (let s = 3; s < len - 1; s += 3) fb.px(Math.round(hx + ux * s + px * .6), Math.round(hy + uy * s + py * .6), C.tan);
  capsule(fb, hx - ux * 1, hy - uy * 1, hx - ux * 4.5, hy - uy * 4.5, .7, [C.ink, C.dbrown, C.brown]);   // cabo
  fb.px(Math.round(hx - ux * 5.5), Math.round(hy - uy * 5.5), C.bronze);                               // pomo
  fb.line(hx - px * 2.4, hy - py * 2.4, hx + px * 2.4, hy + py * 2.4, C.bronze);                       // guarda
  const ex = Math.round(hx), ey = Math.round(hy); fb.px(ex, ey, lit > .5 ? C.goldW : C.goldL);          // brasa protegida
  return [ex, ey];
}
// arco longo de faia: (gx,gy) = empunhadura; f = +1 virado à direita; pull = posição da mão da corda (ou null)
export function bow(fb, gx, gy, f, pull = null) {
  const H = 11, flex = pull ? 2.2 : 0, pts = [];
  for (let i = -H; i <= H; i++) { const v = i / H; pts.push([gx + f * (2.4 * (1 - v * v) - .8 - flex * v * v), gy + i]); }
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; fb.line(x0, y0, x1, y1, Math.abs(i - H) < 2 ? C.dbrown : (i < H ? C.sand : C.tan)); }
  const top = pts[0], bot = pts[pts.length - 1];
  if (pull) { fb.line(top[0], top[1], pull[0], pull[1], C.pale); fb.line(pull[0], pull[1], bot[0], bot[1], C.pale); }
  else fb.line(top[0], top[1], bot[0], bot[1], C.pale);
  fb.px(Math.round(gx), Math.round(gy), C.dbrown);
}
// flecha: de (x0,y0) (cauda) até (x1,y1) (ponta); lit = flecha tocada pela luz azul da runa
export function arrow(fb, x0, y0, x1, y1, lit = 0) {
  fb.line(x0, y0, x1, y1, lit ? C.sky : C.tan);
  const n = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / n, uy = (y1 - y0) / n;
  fb.px(Math.round(x1), Math.round(y1), lit ? C.white : C.silver); fb.px(Math.round(x1 - ux), Math.round(y1 - uy), lit ? C.pale : C.steel);
  fb.px(Math.round(x0 - uy), Math.round(y0 + ux), C.white); fb.px(Math.round(x0 + uy), Math.round(y0 - ux), C.white);   // pena branca (a mesma do capuz)
  fb.px(Math.round(x0 + ux - uy), Math.round(y0 + uy + ux), C.white);
  if (lit) { fb.glow(x1, y1, 1.5, 5, LIGHT); }
}
function quiverSide(fb, x0, y0, x1, y1) {
  capsule(fb, x0, y0, x1, y1, 1.6, LEATHER);
  const ux = x1 - x0, uy = y1 - y0, n = Math.hypot(ux, uy) || 1;
  for (let k = -1; k <= 1; k++) { const X = Math.round(x1 + ux / n * 2 + k * 1.2), Y = Math.round(y1 + uy / n * 2 - Math.abs(k)); fb.px(X, Y, C.white); fb.px(X, Y + 1, C.silver); }
}
// luz rúnica na mão (azul das estrelas)
function handGlow(fb, x, y, t, k = 1) {
  if (k <= 0) return; fb.glow(x, y, 2 + k * 2, 6 + k * 6, LIGHT, LIGHT);
  fb.px(Math.round(x), Math.round(y), C.white); const fr = step(t, 15);
  for (let i = 0; i < 4; i++) { const a = fr * .7 + i * 1.57, r = 3 + k * 1.5; fb.px(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r * .8), i % 2 ? C.sky : C.pale); }
}

// —— herói de lado com os adereços do Capítulo 2 ——
// opt: sheathed (Kael com Ignira nas costas), lit (Ignira desperta), glow (0..1 luz rúnica de Iros), bowOn (Nara com arco), map
export function hero(fb, x, y, who, pose, flip = false, opt = {}) {
  const r = rigSide(who, pose), f = flip ? -1 : 1, S = (lx, ly) => sideXY(lx, ly, x, y, flip);
  const [shX, shY] = r.sh, [hipX, hipY] = r.hip; let ember = null;
  // atrás do corpo: bainha (Kael) e aljava (Nara)
  if (who === 'kael' && opt.sheathed !== false && !pose.item) { const [hx, hy] = S(shX - 2.5, shY - 2.5), [tx, ty] = S(hipX - 6.5, hipY + 6); ember = sheathed(fb, hx, hy, tx - hx, ty - hy, 15, opt.lit); }
  if (who === 'nara') { const [ax, ay] = S(shX - 3.5, shY + 7), [bx, by] = S(shX - 2, shY - 3); quiverSide(fb, ax, ay, bx, by); }
  const o = drawSide(fb, x, y, who, pose, flip, { lit: opt.lit, map: opt.map });
  const front = S(...r.hands[0]), back = S(...r.hands[1]);
  if (who === 'nara' && (pose.bow || opt.bowOn)) {
    if (pose.draw) { bow(fb, front[0], front[1], f, back); if (pose.arrow) arrow(fb, back[0] - f * 1, back[1], front[0] + f * 5, front[1], opt.litArrow); }
    else bow(fb, front[0], front[1], f, null);
  }
  if (who === 'iros' && (pose.glow || opt.glow)) handGlow(fb, front[0], front[1], opt.t || 0, opt.glow ?? 1);
  return { ...o, front, back, ember };
}
// posição de tela da brasa de Ignira embainhada (para o match cut), sem desenhar
export function emberAt(x, y, pose, flip = false) { const r = rigSide('kael', pose); return sideXY(r.sh[0] - 2.5, r.sh[1] - 2.5, x, y, flip).map(Math.round); }

// —— de frente / de costas, com adereços ——
export function heroFront(fb, x, y, who, view = 'front', o = {}) {
  const sp = SPEC[who], k = sp.h, legL = sp.legL * k, torso = sp.torso * k, hipY = OY - legL * 2 + (o.crouch || 0), shY = hipY - torso;
  const L = (lx, ly) => [x + lx - OX, y + ly - OY]; let ember = null;
  if (view === 'front') {   // atrás do corpo: só o que aparece por cima dos ombros
    if (who === 'kael' && o.sheathed !== false) { const [hx, hy] = L(OX - 4.5, shY - 1); ember = sheathed(fb, hx, hy, 8, 14, 14, o.lit); }
    if (who === 'nara') { const [ax, ay] = L(OX + 4, shY + 4), [bx, by] = L(OX + 5.5, shY - 2.5); quiverSide(fb, ax, ay, bx, by); }
  }
  const res = drawFront(fb, x, y, who, view, o);
  if (view === 'back') {
    if (who === 'kael' && o.sheathed !== false) { const [hx, hy] = L(OX - 4, shY - 1); ember = sheathed(fb, hx, hy, 9, 15, 15, o.lit); }
    if (who === 'nara') { const [ax, ay] = L(OX + 4, shY + 9), [bx, by] = L(OX - 3, shY - 2); quiverSide(fb, ax, ay, bx, by); }
  }
  if (who === 'nara' && o.bowOn) { const [hx, hy] = res.hands[view === 'back' ? 1 : 0]; bow(fb, hx + (view === 'back' ? 1 : -1), hy - 3, view === 'back' ? 1 : -1, null); }
  if (who === 'iros' && o.glow) handGlow(fb, res.hands[1][0], res.hands[1][1], o.t || 0, o.glow);
  return { ...res, ember };
}

// —— círculo rúnico azul no chão (elipse em perspectiva), k = 0..1 de abertura ——
export function runeCircle(fb, cx, cy, rx, ry, t, k = 1) {
  if (k <= 0) return; const R = rx * k, Ry = ry * k, fr = step(t, 15);
  fb.glow(cx, cy, R * .5, R * 1.1, LIGHT, null, Ry / R);
  for (let a = 0; a < 360; a += 2) { const r = a * Math.PI / 180; fb.px(Math.round(cx + Math.cos(r) * R), Math.round(cy + Math.sin(r) * Ry), C.pale); fb.px(Math.round(cx + Math.cos(r) * R * .72), Math.round(cy + Math.sin(r) * Ry * .72), C.sky); }
  for (let i = 0; i < 8; i++) { const r = i / 8 * Math.PI * 2 + fr * .08; const X = cx + Math.cos(r) * R * .86, Y = cy + Math.sin(r) * Ry * .86; fb.px(Math.round(X), Math.round(Y), C.white); fb.px(Math.round(X), Math.round(Y) - 1, C.white); fb.px(Math.round(X) + 1, Math.round(Y), C.sky); }
  for (let i = 0; i < 6; i++) { const ph = (t * .8 + i / 6) % 1, X = Math.round(cx + Math.cos(i * 2.1) * R * .6), Y = Math.round(cy - ph * 26 * k); if (bayer(X, Y) < 1 - ph) fb.px(X, Y, ph < .5 ? C.pale : C.sky); }
}

// —— LOBO SOMBRIO ——
// Sombra sólida com borda que treme (10 fps), aro violeta do lado da luz, pelagem de fumaça que sobe pelo dorso, olhos vermelho-claro.
const cap = (u, v, ax, ay, bx, by, r) => { const vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy || 1e-6; let q = ((u - ax) * vx + (v - ay) * vy) / L2; q = q < 0 ? 0 : q > 1 ? 1 : q; const dx = u - ax - vx * q, dy = v - ay - vy * q; return dx * dx + dy * dy <= r * r; };
const ell = (u, v, cx, cy, rx, ry) => ((u - cx) / rx) ** 2 + ((v - cy) / ry) ** 2 <= 1;
const tri = (u, v, ax, ay, bx, by, cx, cy) => { const d1 = (u - bx) * (ay - by) - (ax - bx) * (v - by), d2 = (u - cx) * (by - cy) - (bx - cx) * (v - cy), d3 = (u - ax) * (cy - ay) - (cx - ax) * (v - ay);
  return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0))); };
// silhueta de lado (unidades; virado à direita; origem no chão): 1 = lado de perto, 2 = pernas do lado de longe
function wolfShape(pose, t, walk) {
  const howl = pose === 'howl' ? 1 : 0, low = pose === 'pinned' ? 8 : pose === 'crouch' ? 4 : 0, lunge = pose === 'lunge' ? 1 : 0;
  const ph = walk * Math.PI / 2, sw = a => walk >= 0 ? Math.sin(ph + a) * 4 : 0;
  const hx = 28 + lunge * 7, hy = -46 + low * .7 - howl * 12, sx = hx + 15 - howl * 4, sy = hy + 5 - howl * 13;
  return (u, v) => {
    const vv = v < -6 ? v - low * .9 : v;
    if (ell(u, vv, -2, -30, 27, 16) || ell(u, vv, 13 + lunge * 3, -32, 15, 18) || ell(u, vv, -20, -29, 14, 16)) return 1;
    if (cap(u, vv, 12 + lunge * 3, -38, hx - 4, hy + 4, 11) || ell(u, v, hx, hy, 11, 9) || cap(u, v, hx + 4, hy + 1, sx, sy, 5) || cap(u, v, hx + 2, hy + 6, sx - 2, sy + 3 + (pose === 'snarl' || lunge ? 2 : 0), 3.4)) return 1;
    if (tri(u, v, hx - 9, hy - 4, hx - 2, hy - 6, hx - 7 - howl * 3, hy - 17) || tri(u, v, hx - 2, hy - 6, hx + 4, hy - 6, hx - howl * 3, hy - 16)) return 1;
    for (const [bx, a, near] of [[15, 0, 1], [20, 2.4, 0], [-22, 3.1, 1], [-17, 1, 0]]) {
      const top = -22 + low * .5, kx = bx + 1 + sw(a), ky = -11 + low * .3, hind = bx < 0;
      if (cap(u, vv, bx, top - 6, kx + (hind ? -3 : 0), ky, near ? 5.4 : 4.4) || cap(u, v, kx + (hind ? -3 : 0), ky, kx + 2, -1, near ? 3.9 : 3.2) || ell(u, v, kx + 4, -1.6, 5, 2.2)) return near ? 1 : 2;
    }
    const tw = Math.sin(t * 3) * 2; if (cap(u, vv, -30, -36, -43, -41 + tw, 6.5) || cap(u, vv, -43, -41 + tw, -53, -33 + tw * 1.5, 5)) return 1;
    return 0;
  };
}
// (x, y) = ponto entre as patas no chão; k = escala; o: { flip, pose: stand|lunge|howl|pinned|snarl|crouch, walk: quadro (−1 parado), dissolve, flash, eyes }
export function wolfSide(fb, x, y, t, k = 1, o = {}) {
  const f = o.flip ? -1 : 1, fr = step(t, 10), shape = wolfShape(o.pose || 'stand', t, o.walk ?? -1), dis = o.dissolve || 0, seed = o.seed || 7;
  const x0 = Math.floor(x - 64 * k), x1 = Math.ceil(x + 64 * k), y0 = Math.floor(y - 96 * k), y1 = Math.ceil(y + 2);
  const S = new Uint8Array((x1 - x0 + 1) * (y1 - y0 + 1)), Wd = x1 - x0 + 1;
  const inside = (X, Y) => { const jit = Math.sin(Y * .55 / k + fr * 1.9 + seed) * .9; const u = ((X - x) * f + jit) / k, v = (Y - y) / k; return shape(u, v); };
  for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) S[(Y - y0) * Wd + X - x0] = inside(X, Y);
  const at = (X, Y) => (X < x0 || X > x1 || Y < y0 || Y > y1) ? 0 : S[(Y - y0) * Wd + X - x0];
  // pelagem de fumaça: chamas escuras subindo do dorso e da nuca
  const fur = [], low = o.pose === 'pinned' ? 8 : o.pose === 'crouch' ? 4 : 0;
  for (let i = 0; i < 26; i++) { const bu = -40 + i * 2.6, top = bu > 8 ? -50 + (bu - 8) * -.2 : bu < -26 ? -40 : -44; const h = (3 + 5 * hash(i, fr % 4, seed) + (bu > 0 && bu < 18 ? 3 : 0)) * k;
    fur.push([x + f * bu * k, y + (top + low * .9) * k, h, i]); }
  const put = (X, Y, c) => { if (dis > 0 && hash(X, Y, seed) < dis * 1.15 - .08) { if (hash(X, Y, seed + 3) < .12 * (1 - dis)) fb.px(X, Y - Math.round(dis * 14 * hash(X, seed)), hash(X, Y, 9) < .5 ? C.goldL : C.gold); return; } fb.px(X, Y, o.flash ? C.white : c); };
  for (const [fx, fy, h, i] of fur) for (let j = 0; j < h; j++) { const w = (1 - j / h) * 1.6 * k, sway = Math.sin(t * 6 + i + j * .4) * j * .18; for (let q = -Math.round(w); q <= Math.round(w); q++) { const X = Math.round(fx + q + sway), Y = Math.round(fy - j); if (!at(X, Y)) put(X, Y, j > h * .6 ? C.plum : C.night); } }
  const lx = Math.max(1, Math.round(1.6 * k)), dk = Math.max(1, Math.round(1.4 * k));
  for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
    const s = at(X, Y); if (!s) continue;
    let c = s === 2 ? C.ink : C.night;
    if (s === 1 && !at(X - lx, Y - lx)) c = C.violet;          // aro do lado da luz (alto à esquerda, em tela)
    else if (!at(X + dk, Y + dk)) c = C.ink;
    else if (s === 1 && bayer(X, Y) < .3 && !at(X, Y - lx * 2)) c = C.plum;
    put(X, Y, c);
  }
  // olhos e dentes
  if ((o.eyes ?? 1) && dis < .7) { const pose = o.pose || 'stand', howl = pose === 'howl', lung = pose === 'lunge' ? 8 : 0;
    const ex = Math.round(x + f * (31 + lung) * k), ey = Math.round(y + (howl ? -60 : -48 + (pose === 'pinned' ? 6 : 0)) * k);
    for (let i = 0; i < Math.max(2, Math.round(2.2 * k)); i++) put(ex + f * i, ey, C.rose); if (k > 1.2) put(ex + f, ey - 1, C.white); else put(ex + f, ey, C.white);
    if (pose === 'snarl' || pose === 'lunge') for (let i = 0; i < 4; i++) put(Math.round(x + f * (34 + lung + i * 2.4) * k), Math.round(y - 39 * k) + (i % 2), C.white); }
  return { head: [x + f * 31 * k, y - 48 * k] };
}
// lobo de frente (revelação): (cx, cy) = entre os olhos; s = escala (1 ≈ 50 px de largura de cabeça); o: { reveal 0..1 (só olhos → corpo), snarl, glare }
export function wolfFront(fb, cx, cy, s, t, o = {}) {
  const fr = step(t, 10), rev = o.reveal ?? 1, snarl = o.snarl || 0;
  const R = Math.ceil(60 * s);
  const head = (u, v) => ell(u, v, 0, -6, 22, 16) || ell(u, v, 15, 4, 12, 11) || ell(u, v, -15, 4, 12, 11) || ell(u, v, 0, 12, 10, 13)
    || tri(u, v, 8, -18, 22, -12, 20, -36) || tri(u, v, -8, -18, -22, -12, -20, -36);
  const ruff = (u, v) => { const a = Math.atan2(v - 20, u), tuft = 1 + .2 * Math.max(0, Math.sin(a * 11 + fr * .8)); return ((u / (36 * tuft)) ** 2 + ((v - 24) / (26 * tuft)) ** 2 <= 1) || ell(u, v, 0, 12, 30, 18); };
  for (let Y = Math.floor(cy - R); Y <= cy + R * 1.4; Y++) for (let X = Math.floor(cx - R * 1.2); X <= cx + R * 1.2; X++) {
    const jit = Math.sin(Y * .5 / s + fr * 1.9) * .9, u = (X - cx + jit) / s, v = (Y - cy) / s;
    const hIn = head(u, v), rIn = !hIn && ruff(u + Math.sin(v * .3 + fr) * 1.5, v);
    if (!hIn && !rIn) continue;
    const vis = (rev >= 1 ? 1 : clamp((rev * 1.4 - (Math.hypot(u, v * 1.2) / 60)) * 3, 0, 1)) * (1 - clamp((v - 28) / 22, 0, 1));   // o corpo se perde no escuro
    if (vis <= 0 || bayer(X, Y) >= vis) continue;
    let c = C.night;
    if (hIn) { const edgeL = !head(u - 2.2, v - 2.2), edgeD = !head(u + 2.2, v + 2.2); c = edgeL ? C.violet : edgeD ? C.ink : C.night;
      if (Math.abs(u) < 3 && v > -18 && v < 6 && Math.abs(u) > 1.6) c = C.plum; }
    else { const edge = !ruff(u - 2.5, v - 2.5); c = edge ? C.plum : (v > 34 ? C.ink : C.night); }
    fb.px(X, Y, c);
  }
  // fumaça subindo da juba
  for (let i = 0; i < 22; i++) { const a = -Math.PI + i / 21 * Math.PI, ph = (t * .9 + hash(i, 3)) % 1; const X = Math.round(cx + Math.cos(a) * 42 * s), Y = Math.round(cy + 20 * s + Math.sin(a) * 26 * s - ph * 14 * s);
    if (rev > .6 && bayer(X, Y) < 1 - ph) { fb.px(X, Y, ph < .5 ? C.plum : C.night); fb.px(X + 1, Y, C.night); } }
  // olhos amendoados vermelho-claro (aparecem primeiro), focinho, boca
  const eye = (sgn) => { for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) { const u = i, v = j - sgn * i * .25 * 0 + (i * sgn) * .22; if ((i / 5) ** 2 + (v / 2.2) ** 2 > 1) continue;
      const X = Math.round(cx + (sgn * 9 + i) * s * .9), Y = Math.round(cy + (-4 + v) * s * .9); fb.rect(X, Y, Math.max(1, Math.round(s * .9)), Math.max(1, Math.round(s * .9)), Math.abs(i) < 2 && Math.abs(j) < 1 ? C.white : C.rose); }
    fb.rect(Math.round(cx + sgn * 9 * s * .9), Math.round(cy - 5 * s * .9), Math.max(1, Math.round(s * .9)), Math.max(1, Math.round(s * 2.4)), C.ink); };
  eye(1); eye(-1);
  if (o.glare) { fb.glow(cx + 8 * s, cy - 4 * s, 1, 6 * s, LIGHT); fb.glow(cx - 8 * s, cy - 4 * s, 1, 6 * s, LIGHT); }
  if (rev > .5) {
    fb.ellipse(Math.round(cx), Math.round(cy + 20 * s), Math.round(4 * s), Math.round(3 * s), C.ink); fb.px(Math.round(cx - s), Math.round(cy + 19 * s), C.violet);
    if (snarl > 0) { const mw = Math.round(9 * s), my = Math.round(cy + 27 * s), mh = Math.round(snarl * 5 * s);
      fb.ellipse(Math.round(cx), my + Math.round(mh / 2), mw, Math.max(1, Math.round(mh / 2 + 1)), C.dred);
      for (const sg of [-1, 1]) { for (let j = 0; j < Math.round(4 * s * snarl + 1); j++) { fb.px(Math.round(cx + sg * 6 * s), my + j - 1, C.white); fb.px(Math.round(cx + sg * 6 * s) + sg, my + j - 1, C.white); } }
      for (let i = -mw + 2; i < mw - 1; i += 2) fb.px(Math.round(cx + i), my - 1, C.white);
    }
  }
}
// pegada enorme (vista de lado/rasante): almofada + 4 dedos + garras; k 0..1 = quanto afundou
export function pawPrint(fb, cx, cy, s, k = 1) {
  if (k <= 0) return; const c0 = k > .5 ? C.ink : C.night;
  fb.ellipse(Math.round(cx), Math.round(cy), Math.round(7 * s), Math.round(3 * s), c0);
  for (const [dx, dy] of [[-8, -4], [-3, -6], [3, -6], [8, -4]]) { fb.ellipse(Math.round(cx + dx * s), Math.round(cy + dy * s), Math.max(1, Math.round(2.3 * s)), Math.max(1, Math.round(1.2 * s)), c0);
    if (k > .7) fb.line(cx + dx * s * 1.1, cy + (dy - 1.5) * s, cx + dx * s * 1.25, cy + (dy - 3.5) * s, C.ink); }
}
