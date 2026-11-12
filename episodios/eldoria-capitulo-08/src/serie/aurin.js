// aurin.js — referência visual da série acrescentada no Capítulo 7 (não altera os módulos anteriores):
// AURIN (guerreira humana de mil anos atrás: rabo alto, capa longa cor de pedra clara, peitoral de couro sobre túnica areia, bracelete de aço),
// a espada antes da brasa (engaste da guarda vazio), a estátua gasta do monumento, a tabela desbotada da MEMÓRIA (azul-acinzentados por luminância;
// o vermelho do Avesso e o ouro da Chama sobrevivem), o dobro de resolução da era antiga (90×160 → 180×320), o Avesso de cabeça para baixo,
// a linha de luz que vira a fronteira, a primeira Chama, a luz de Ignira como lanterna, a porta dos guardiões e o friso da história da Chama.
// Mesmo rig da série (cápsulas de 3 tons, contorno de tinta); as cabeças de Aurin são desenhadas à mão (ASCII), como as de chars.js.
import { FB, W, H, T, C, RGB, PROTECT, LIGHT, DARK, lum, lutFrom, sprFromRows, outline, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, mod, step } from './px.js';
import { text, measure } from './font.js';
import { capsule, portrait, SPEC } from './chars.js';
import { sunRing } from './muralha.js';

const rot = (x, y, len, a) => [x + Math.sin(a) * len, y + Math.cos(a) * len];
const OX = 20, OY = 44;

// ================= especificação (cores por índice) =================
export const AURIN = { name: 'AURIN', h: 1.02, skin: [C.skinD, C.skinS, C.skin], hair: [C.dbrown, C.bronze], top: [C.umber, C.dbrown, C.brown],
  tunic: [C.brown, C.tan, C.sand], bottom: [C.ink, C.night, C.slate], boots: [C.ink, C.umber, C.dbrown], cape: [C.stoneD, C.stone, C.stoneL], bracer: [C.slate, C.steel, C.silver],
  legL: 5, torso: 9.4, arm: 4.2 };
SPEC.aurin = AURIN;   // registro em tempo de execução (para portrait()); chars.js não muda

const HEADS = {
  side: ['...hhhh...', '.khHHHhh..', '.hhHhhhhs.', 'hhhhssss..', 'hhhsssssL.', '.hhsssses.', '.hhSsssss.', '...SSsss..', '....SSs...', '..........'],
  front: ['..hhhhhh..', '.hHHHHHHh.', 'hhHhhhhHhh', 'hssssssssh', 'hsssssssSh', 'hsesLsesSh', '.sssssssS.', '.SsssssSS.', '..SSSSSS..', '..........'],
  blank: ['..hhhhhh..', '.hHHHHHHh.', 'hhHhhhhHhh', 'hssssssssh', 'hsssssssSh', 'hssssssssh', '.sssssssS.', '.SsssssSS.', '..SSSSSS..', '..........'],
  back: ['..hhhhhh..', '.hHHkkHHh.', 'hhHhhhhHhh', 'hhhhhhhhhh', 'hhhhhhhhhh', 'hhhhhhhhhh', '.hhhhhhhh.', '.SSSSSSSS.', '..SSSSSS..', '..........'],
};
const HMAP = { h: AURIN.hair[0], H: AURIN.hair[1], s: AURIN.skin[1], S: AURIN.skin[0], L: AURIN.skin[2], e: C.ink, k: C.steel };
const HC = {}; const head = v => HC[v] || (HC[v] = sprFromRows(HEADS[v], HMAP));

// poses (mesmo formato de POSE): vigil = mãos no pomo, espada de ponta para baixo; raise = espada erguida; plant = espada cravada (mãos soltando)
export const AURIN_POSE = {
  idle: { lean: 0, th: [.05, -.05], kn: [0, 0], sh: [.12, -.1], el: [.25, .2], sword: { a: 2.4, hand: 0 } },
  vigil: { lean: 0, th: [.04, -.04], kn: [0, 0], sh: [.55, .45], el: [-.55, -.45], sword: { a: 0, hand: 0 } },
  look: { lean: -.1, th: [.15, -.12], kn: [.05, 0], sh: [.5, -.2], el: [.4, .3], sword: { a: .35, hand: 0 }, lookUp: 1 },
  raise: { lean: -.06, th: [.2, -.2], kn: [.05, 0], sh: [2.95, 2.75], el: [.1, .2], sword: { a: 3.14, hand: 0 } },
  plant: { lean: .3, th: [.5, -.2], kn: [.5, .1], sh: [1.3, 1.2], el: [.3, .3], sword: { a: .15, hand: 0 } },
};

// a espada antes da brasa (a mesma que hoje é Ignira): lâmina prata, guarda de bronze, cabo de couro, pomo de bronze.
// (x, y) = centro da guarda; a = ângulo (0 = ponta para baixo); len = lâmina; ember 0..1 = a brasa no engaste (só depois do sacrifício); lit = gume em ouro
export function oldSword(fb, x, y, a, o = {}) {
  const len = o.len ?? 13, lit = o.lit || 0, e = o.ember || 0;
  const [gx, gy] = rot(x, y, -2.6, a), [tx, ty] = rot(x, y, len, a), [px, py] = rot(x, y, -3.6, a);
  capsule(fb, gx, gy, x, y, .6, [C.ink, C.dbrown, C.brown]);
  capsule(fb, x, y, tx, ty, .9, lit ? [C.gold, C.goldL, C.goldW] : [C.steel, C.silver, C.white]);
  fb.px(Math.round(px), Math.round(py), C.bronze);
  const nx = Math.cos(a), ny = -Math.sin(a);
  fb.line(x - nx * 2.5, y - ny * 2.5, x + nx * 2.5, y + ny * 2.5, C.bronze);
  fb.px(Math.round(x), Math.round(y), e > 0 ? (e > .6 ? C.goldW : C.goldL) : C.ink);   // engaste: vazio (tinta) ou a brasa protegida
  return [Math.round(x), Math.round(y)];
}

// preenchimento de quadrilátero (capa)
function quad(fb, pts, col) { const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y + .5 && by > y + .5) || (by <= y + .5 && ay > y + .5)) xs.push(ax + (y + .5 - ay) / (by - ay) * (bx - ax)); }
    xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) fb.px(x, y, col(x, y, (x - xs[k]) / Math.max(1, xs[k + 1] - xs[k]))); } }
// rabo alto: cadeia de cápsulas a partir do prendedor, balançando com o vento (dir = −1 para trás quando virada à direita)
function tail(S, x, y, dir, t, wind = 1, len = 7) {
  let px = x, py = y, a = dir * 1.9;
  for (let i = 0; i < 4; i++) { a += dir * (-.35) + Math.sin(t * 5 + i * .9) * .12 * wind; const [nx, ny] = [px + Math.sin(a) * len / 4 * 1.1, py + Math.cos(a) * len / 4];
    capsule(S, px, py, nx, ny, 1.25 - i * .22, [AURIN.hair[0], AURIN.hair[0], AURIN.hair[1]]); px = nx; py = ny; }
}

// ================= Aurin de lado (virada à direita; flip = à esquerda). (x, y) = ponto entre os pés =================
export function aurinSide(fb, x, y, pose, flip = false, o = {}) {
  const sp = AURIN, k = sp.h, S = new FB(48, 52), ox = 24, oy = 48, t = o.t || 0, wind = o.wind ?? 1;
  const legL = sp.legL * k, torso = sp.torso * k, arm = sp.arm * k, crouch = pose.crouch || 0, bob = pose.bob || 0;
  const hipX = ox, hipY = oy - legL * 2 + crouch + bob, [shX, shY] = rot(hipX, hipY, -torso, pose.lean || 0);
  const dk = c => c.map(v => DARK[v]);
  // capa longa (atrás do corpo), a barra ondula com o vento
  const wv = Math.sin(t * 4.2) * 1.2 * wind, w2 = Math.sin(t * 4.2 + 1.3) * 1.0 * wind;
  quad(S, [[shX + .5, shY + 1], [shX - 2.6, shY + 1.5], [hipX - 8 - wv, oy - 1 + w2 * .5], [hipX - 1, oy - .5]], (X, Y, u) => u < .25 ? sp.cape[0] : (X + Y) % 4 === 0 && u < .7 ? sp.cape[0] : u > .75 ? sp.cape[2] : sp.cape[1]);
  const legF = (i, cols, boots) => { const [kx, ky] = rot(hipX + (i ? -1 : 0), hipY, legL, pose.th[i]), [ax, ay] = rot(kx, ky, legL, pose.th[i] - pose.kn[i]);
    capsule(S, hipX + (i ? -1 : 0), hipY, kx, ky, 1.45, cols); capsule(S, kx, ky, ax, ay, 1.25, cols); capsule(S, ax - .5, ay - .3, ax + 2.1, ay + .4, 1.1, boots); };
  const armF = (i, cols) => { const sx = shX + (i ? -1 : 1), sy = shY + 1, [ex, ey] = rot(sx, sy, arm, pose.sh[i]), [hx, hy] = rot(ex, ey, arm, pose.sh[i] + pose.el[i]);
    capsule(S, sx, sy, ex, ey, 1.2, cols); capsule(S, ex, ey, hx, hy, 1.05, i === 0 ? sp.bracer : cols); capsule(S, hx, hy, hx, hy, 1.15, sp.skin); return [hx, hy]; };
  const hb = armF(1, dk(sp.skin));
  legF(1, dk(sp.bottom), dk(sp.boots));
  capsule(S, hipX, hipY, shX, shY + 1, 2.9, sp.top);
  capsule(S, hipX, hipY - 1, hipX + .6, hipY + 4.2, 3.1, sp.tunic);              // saia da túnica
  capsule(S, shX + .2, shY + 1.6, shX + .2, shY + 1.6, 2.2, sp.cape);              // fecho da capa no ombro
  legF(0, sp.bottom, sp.boots);
  const Hd = head('side'), up = pose.lookUp ? -1 : 0, hx0 = Math.round(shX - Hd.w / 2 + 1), hy0 = Math.round(shY - Hd.h + 1 + up);
  tail(S, hx0 + 1.5, hy0 + 1.5, -1, t, wind);
  S.blit(Hd, hx0, hy0);
  const hf = armF(0, sp.skin);
  let guard = null; if (pose.sword && o.sword !== false) { const sw = pose.sword, hp = sw.hand ? hb : hf; guard = oldSword(S, hp[0], hp[1], sw.a, { ember: o.ember, lit: o.lit, len: o.len }); }
  const O = outline(S);
  if (o.map) for (let i = 0; i < O.d.length; i++) if (O.d[i] !== T) O.d[i] = o.map[O.d[i]];
  const dx = flip ? x - (O.w - ox - 1) : x - ox - 1, dy = y - oy - 1;
  fb.blit(O, dx, dy, flip);
  const toScr = ([lx, ly]) => [flip ? dx + O.w - 1 - (lx + 1) : dx + lx + 1, dy + ly + 1];
  return { guard: guard && toScr(guard), head: toScr([shX, shY - 8]) };
}

// ================= Aurin de frente / de costas =================
// o.arms = [a esquerda, a direita] (rad a partir de baixo), o.el = cotovelos, o.inward = mãos se encontram; o.sword = { a, at: 'mid' } (espada entre as mãos)
export function aurinFront(fb, x, y, view = 'front', o = {}) {
  const sp = AURIN, k = sp.h, S = new FB(48, 60), ox = 24, oy = 56, t = o.t || 0, wind = o.wind ?? 1, back = view === 'back';
  const legL = sp.legL * k, torso = sp.torso * k, arm = sp.arm * k, hipY = oy - legL * 2 + (o.crouch || 0), shY = hipY - torso;
  const armA = o.arms || [.15, .15], el = o.el || [.15, .15];
  const hands = [];
  const drawArms = () => { for (const s of [-1, 1]) { const i = s < 0 ? 0 : 1, a = armA[i], e = el[i], sx = ox + s * 3.4, sy = shY + 2;
    const ex = sx + s * Math.sin(a) * arm, ey = sy + Math.cos(a) * arm, hx = ex + s * Math.sin(a + e) * arm * (o.inward ? -1 : 1), hy = ey + Math.cos(a + e) * arm;
    const cols = (back ? s > 0 : s < 0) ? sp.skin : sp.skin.map(v => DARK[v]);
    capsule(S, sx, sy, ex, ey, 1.2, cols); capsule(S, ex, ey, hx, hy, 1.05, (s < 0) !== back ? sp.bracer : cols); capsule(S, hx, hy, hx, hy, 1.15, sp.skin); hands.push([hx, hy]); } };
  // de frente: a capa aparece atrás, aberta dos ombros aos tornozelos
  if (!back) { const wv = Math.sin(t * 4.2) * wind; quad(S, [[ox - 4.6, shY + 1], [ox + 4.6, shY + 1], [ox + 7.4 + wv, oy - .5], [ox - 7.4 + wv * .6, oy - .5]], (X, Y, u) => u < .3 ? sp.cape[1] : u > .8 ? sp.cape[0] : sp.cape[0]); }
  for (const s of [-1, 1]) { capsule(S, ox + s * 1.6, hipY, ox + s * 2, oy - 2, 1.45, s < 0 ? sp.bottom : sp.bottom.map(v => DARK[v])); capsule(S, ox + s * 2, oy - 1.5, ox + s * 2.3, oy - .8, 1.15, sp.boots); }
  capsule(S, ox, hipY - 1, ox, hipY + 4.2, 3.6, sp.tunic);
  capsule(S, ox, hipY, ox, shY + 2, 3.1, sp.top);
  if (!back) { S.line(ox - 3, shY + 2, ox + 3, shY + 2, sp.cape[2]); S.px(ox, shY + 2, C.steel); }   // fecho da capa
  if (back) {   // de costas: a capa cobre as costas inteiras; dobras verticais; a barra ondula
    for (let Y = Math.floor(shY + 1); Y <= oy - 1; Y++) { const v = (Y - shY) / (oy - shY), hw = lerp(4.6, 7.8, v) + (v > .75 ? Math.sin(t * 4.2 + Y * .3) * .8 * wind : 0), cx = ox + (v > .5 ? Math.sin(t * 3.1) * (v - .5) * 2 * wind : 0);
      for (let X = Math.round(cx - hw); X <= Math.round(cx + hw); X++) { const u = (X - cx + hw) / (2 * hw), fold = mod(X - Math.round(cx) + 1, 4) === 0 && v > .25;
        S.px(X, Y, fold ? sp.cape[0] : u < .3 ? sp.cape[2] : u > .78 ? sp.cape[0] : sp.cape[1]); } }
  }
  const raised = back && Math.max(...armA) > 1.6;
  if (!raised) drawArms();
  const Hd = head(back ? 'back' : o.blank ? 'blank' : 'front'), hx0 = Math.round(ox - Hd.w / 2), hy0 = Math.round(shY - Hd.h + 2);
  if (back) tail(S, ox + .5, hy0 + 1.6, Math.sin(t * 2) > 0 ? .25 : -.25, t, wind * .6, 9);
  else { capsule(S, ox, hy0, ox - 1, hy0 - 2, 1.1, [sp.hair[0], sp.hair[0], sp.hair[1]]); S.px(ox, hy0, C.steel); }
  S.blit(Hd, hx0, hy0);
  if (back) tail(S, ox + .5, hy0 + 1.2, Math.sin(t * 2) > 0 ? .2 : -.2, t, wind * .6, 9);
  if (raised) drawArms();
  let guard = null;
  if (o.sword && o.sword.hand !== undefined) { const [hx, hy] = hands[o.sword.hand]; guard = oldSword(S, hx, hy - 1.4, o.sword.a, { ember: o.ember, lit: o.lit, len: o.sword.len }); }
  else if (o.sword) { const [a1, a2] = hands, mx = (a1[0] + a2[0]) / 2, my = (a1[1] + a2[1]) / 2; guard = oldSword(S, mx, my + (o.sword.a < 1.6 ? 1.6 : -1.6), o.sword.a, { ember: o.ember, lit: o.lit, len: o.sword.len }); }
  const O = outline(S);
  if (o.map) for (let i = 0; i < O.d.length; i++) if (O.d[i] !== T) O.d[i] = o.map[O.d[i]];
  const dx = x - ox - 1, dy = y - oy - 1; fb.blit(O, dx, dy);
  const scr = ([lx, ly]) => [Math.round(dx + lx + 1), Math.round(dy + ly + 1)];
  return { guard: guard && scr(guard), hands: hands.map(scr), headY: dy + hy0 + 1, shY: dy + shY + 1 };
}
// vigília de frente (mãos no pomo, ponta da espada no chão): a pose da estátua
export const VIGIL = { arms: [.38, .38], el: [.95, .95], inward: true, sword: { a: 0, len: 12 } };
export const RAISE_BACK = { arms: [.95, 3.0], el: [.25, .05], inward: false, sword: { a: Math.PI, len: 13, hand: 1 } };

// ================= retrato 32×32 (o mesmo gerador da série + cabelo, rabo alto e gola da capa) =================
export const EXPR7 = { serena: { brow: -.35, eye: .62, mouth: 'flat' }, decidida: { brow: .55, eye: .7, mouth: 'flat' }, triste: { brow: -.8, eye: .5, mouth: 'n' } };
export function aurinPortrait(fb, x, y, expr = 'serena', size = 32, o = {}) {
  const P = new FB(size + 2, size + 2), s = size / 32;
  portrait(P, 1, 1, 'aurin', EXPR7[expr] || expr, size, o.bg !== false);
  const cx = 15.5 * s + 1, cy = 14.5 * s + 1, R = 9.2 * s, Hh = new FB(P.w, P.h);
  for (let Y = 0; Y < P.h; Y++) for (let X = 0; X < P.w; X++) { const u = (X + .5 - cx) / R, v = (Y + .5 - cy) / R;
    const inHead = ((X + .5 - cx) / (R * .92)) ** 2 + ((Y + .5 - cy) / (R * 1.08)) ** 2 < 1;
    const cap = v < -.48 + .14 * u && u * u + v * v < 1.18, backH = u < -.5 && v < .35 && v > -.95 && u > -1.1 && u * u + v * v < 1.42;
    const tie = Math.hypot(u + .7, v + 1.05) < .18, tl = v > -1.25 && v < .9 && Math.abs(u + 1.05 + Math.sin((v + 1.2) * 1.6) * .18) < .19 - (v + 1.2) * .03;
    if (tie) Hh.px(X, Y, C.steel); else if (cap || backH || tl) Hh.px(X, Y, (v < -.82 && u > -.55 && u < .35) || (tl && Math.abs(u + 1.0 + Math.sin((v + 1.2) * 1.6) * .18) < .06) ? AURIN.hair[1] : AURIN.hair[0]);
    else if (Y > 24 * s && Y < 27.5 * s && (u < -.62 || u > .7) && ((X - 1 - 15 * s) / (13 * s)) ** 2 + ((Y - 1 - 31 * s) / (9 * s)) ** 2 < 1) Hh.px(X, Y, u < 0 ? AURIN.cape[2] : AURIN.cape[1]);   // gola da capa
    if (inHead && cap && v > -.45) Hh.px(X, Y, AURIN.hair[0]); }
  const HO = outline(Hh); P.blit(HO, -1, -1);
  fb.blit(P, x - 1, y - 1, false, o.map || null);
}

// ================= figura pequena (planos gerais da memória): ~13 px, capa ao vento =================
export function aurinTiny(fb, x, y, t, o = {}) {
  const S = new FB(16, 18), P = (X, Y, c) => S.px(X, Y, c), wv = Math.round(Math.sin(t * 4.2) * 1.2), cx = 8;
  for (let j = 4; j < 15; j++) { const w = 1 + Math.round((j - 4) * .35); for (let i = -w; i <= w; i++) P(cx - 1 + i - Math.round((j - 4) * .25) - (j > 11 ? wv : 0), j, i < 0 ? AURIN.cape[2] : AURIN.cape[1]); }
  for (let j = 2; j < 5; j++) for (let i = -1; i <= 1; i++) P(cx + i, j, j === 2 ? AURIN.hair[0] : AURIN.skin[1]);
  P(cx - 2, 1, AURIN.hair[0]); P(cx - 3, 2, AURIN.hair[0]); P(cx - 4, 3 + (wv > 0 ? 0 : 1), AURIN.hair[1]);
  for (let j = 5; j < 11; j++) for (let i = -1; i <= 1; i++) P(cx + i, j, j < 8 ? AURIN.top[1] : AURIN.tunic[1]);
  P(cx, 11, AURIN.bottom[1]); P(cx, 12, AURIN.bottom[1]); P(cx + 1, 11, AURIN.bottom[1]); P(cx - 1, 13, AURIN.boots[1]); P(cx + 1, 13, AURIN.boots[1]);
  if (o.raise) { for (let j = 0; j < 6; j++) P(cx + 1, 4 - j, j < 1 ? C.bronze : C.silver); } else { for (let j = 0; j < 6; j++) P(cx + 2, 7 + j, j < 1 ? C.bronze : C.silver); }
  const O = outline(S); if (o.map) for (let i = 0; i < O.d.length; i++) if (O.d[i] !== T) O.d[i] = o.map[O.d[i]];
  fb.blit(O, x - cx - 1, y - 15);
}

// ================= a estátua do monumento (pedra gasta, rosto liso): a vigília de frente ampliada 2× =================
const STONE = [C.ink, C.stoneD, C.stone, C.stoneL];
export function statue(fb, cx, yb, t, o = {}) {
  const S = new FB(48, 60); aurinFront(S, 24, 56, 'front', { ...VIGIL, t: 0, wind: 0, blank: true });
  const R = new FB(48, 60);
  for (let y = 0; y < 60; y++) for (let x = 0; x < 48; x++) { const c = S.d[y * 48 + x]; if (c === T) continue;
    let q = c === C.ink ? 0 : clamp(Math.round(Math.pow(lum(RGB[c]) / 255, .7) * 3.4), 1, 3);
    if (hash(x, y, 701) < .12 && q > 1) q--;                                           // erosão
    R.px(x, y, STONE[q]); }
  // rachaduras e musgo
  for (const [x0, y0, n, sd] of [[19, 38, 4, 1], [28, 44, 3, 2], [22, 50, 3, 3]]) { let X = x0, Y = y0; for (let i = 0; i < n; i++) { if (R.get(X, Y) !== T) R.px(X, Y, C.stoneD); X += hash(i, sd) < .5 ? 1 : -1; Y += 1; } }
  const k = o.scale ?? 2, dx = Math.round(cx - 24 * k), dy = Math.round(yb - 56 * k);
  for (let y = 0; y < 60; y++) for (let x = 0; x < 48; x++) { const c = R.d[y * 48 + x]; if (c === T) continue;
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { let cc = c; if (c !== C.ink && y > 50 && hash(x * k + i, y * k + j, 702) < (y - 50) * .07) cc = hash(x, y, 703) < .5 ? C.dgreen : C.green; fb.px(dx + x * k + i, dy + y * k + j, cc); } }
  return { box: [dx, dy, 48 * k, 60 * k] };
}
// pedestal com o nome gravado em relevo (letras de pedra, luz do alto à esquerda)
export function pedestal(fb, cx, yTop, w, h, name = 'AURIN', o = {}) {
  const x0 = Math.round(cx - w / 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) fb.px(x0 + x, yTop + y, y === 0 ? C.stoneL : x === 0 || x === w - 1 || y === h - 1 ? C.ink : y < 3 ? C.stone : (hash(x, y, 711) < .08 ? C.stoneD : C.stone));
  for (let x = 1; x < w - 1; x++) fb.px(x0 + x, yTop + 3, C.stoneD);
  if (name) { const s = o.k || 2, tw = measure(name) * s, tx = Math.round(cx - tw / 2), ty = yTop + Math.round((h - 7 * s) / 2) + 1, tmp = new FB(W, H);
    text(tmp, name, 0, 0, C.white, null);
    for (let y = 0; y < 9; y++) for (let x = 0; x < measure(name) + 1; x++) if (tmp.get(x, y) !== T) for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { fb.px(tx + x * s + i, ty + y * s + j, C.ink); }
    for (let y = 0; y < 9; y++) for (let x = 0; x < measure(name) + 1; x++) if (tmp.get(x, y) !== T) for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { if (i === s - 1 && j === s - 1) continue; fb.px(tx + x * s + i + 1, ty + y * s + j + 1, i === 0 || j === 0 ? C.stoneD : C.stoneL); } }
}

// ================= a memória: tabela desbotada + era em meia resolução =================
// MEM: cada índice vai, por luminância (gama 0,8), para a rampa azul-acinzentada da série; o vermelho do Avesso (22–27) e o ouro (38–41) ficam.
const GREY = [C.ink, C.night, C.dnavy, C.slate, C.steel, C.silver, C.pale, C.white];
export const MEM = new Uint8Array(256).map((_, i) => i);
for (let i = 0; i < RGB.length; i++) { if (PROTECT.has(i) || (i >= 22 && i <= 27)) continue; const q = Math.pow(lum(RGB[i]) / 255, .8) * 255; let best = 0, bd = 1e9;
  for (const g of GREY) { const d = Math.abs(lum(RGB[g]) - q); if (d < bd) { bd = d; best = g; } } MEM[i] = best; }
export const LUT_MEM = lutFrom(i => RGB[MEM[i]]);
// dobra um buffer de meia resolução (90×160) para o quadro (180×320), por índice
export function half(dst, src, oy = 0) { for (let y = 0; y < H; y++) { const sy = (y >> 1) + oy; if (sy < 0 || sy >= src.h) continue; for (let x = 0; x < W; x++) dst.d[y * W + x] = src.d[sy * src.w + (x >> 1)]; } }

// ================= o Avesso de cabeça para baixo, descendo (meia resolução) =================
// gapY = onde termina (em baixo) o mundo invertido; tudo acima dele é o Avesso, com céu de sangue no alto e o chão de vidro negro "pendurado"
export function skyInverted(fb, gapY, t, o = {}) {
  const w = fb.w, top = o.top ?? 0;
  for (let y = top; y < gapY; y++) for (let x = 0; x < w; x++) { const v = (gapY - 30 - y) / 50; const r = [C.dred, C.plum, C.night, C.ink][clamp(Math.floor(v * 4 + (bayer(x, y) - .5) * .9), 0, 3)]; fb.px(x, y, r); }
  // montanhas invertidas (picos para baixo): o espelho da cordilheira de Eldoria, em vidro negro, com as "neves" em rosa apontando para baixo.
  // A base do mundo invertido é reta (o "chão" dele, lá em cima); os picos pendem até gapY.
  const base = gapY - 30;
  for (let x = 0; x < w; x++) { const d = 8 + Math.round(vnoise(x / 9, 31) * 18 + vnoise(x / 3.5, 32) * 4); for (let k = 0; k < d; k++) { const Y = base + k; if (Y < top) continue; const tip = d - k;
    fb.px(x, Y, tip <= 2 ? C.rose : tip <= 4 ? (bayer(x, Y) < .5 ? C.rose : C.plum) : (x + Y) % 7 === 0 ? C.night : C.ink); } }
  for (let y = Math.max(top, base - 6); y < base; y++) for (let x = 0; x < w; x++) fb.px(x, y, (x + y) % 5 === 0 ? C.night : C.ink);   // o chão de vidro negro do Avesso, de cabeça para baixo
  // árvores mortas penduradas
  for (let i = 0; i < 7; i++) { const tx = Math.round(hash(i, 33) * w), by = gapY - 36, hh = 6 + Math.round(hash(i, 34) * 6);
    for (let j = 0; j < hh; j++) { fb.px(tx, by + j, C.ink); if (j > hh * .5 && j % 2 === 0) { fb.px(tx - 1 - (j % 4 ? 1 : 0), by + j + 1, C.ink); fb.px(tx + 1 + (j % 4 ? 0 : 1), by + j + 1, C.ink); } } }
  // estilhaços de vidro caindo do mundo invertido
  for (let i = 0; i < 14; i++) { const q = mod(t * .25 + hash(i, 35), 1), X = Math.round(hash(i, 36) * w), Y = Math.round(gapY - 6 + q * 18); if (bayer(X, Y) < 1 - q) fb.px(X, Y, i % 3 ? C.rose : C.white); }
}

// ================= a fronteira: a linha de luz em que Aurin se transforma =================
// (cx, y) = centro; hw = meia largura atual; k = intensidade 0..1; os índices são os do ouro (é a luz da Chama)
export function frontier(fb, cx, y, hw, k, t) {
  if (k <= 0 || hw <= 0) return; const fr = step(t, 15);
  for (let x = Math.floor(cx - hw - 6); x <= Math.ceil(cx + hw + 6); x++) { const a = Math.abs(x - cx) / Math.max(1, hw); if (a > 1.25) continue;
    const th = Math.max(0, (1 - a * a)) * 2.2 * k + (a < 1 ? .6 : 0);
    for (let j = -4; j <= 4; j++) { const d = Math.abs(j); if (d > th + 2.2) continue; const Y = y + j, X = x;
      if (d <= th * .4) fb.px(X, Y, C.goldW); else if (d <= th) fb.px(X, Y, C.goldL); else if (bayer(X, Y) < (1 - (d - th) / 2.2) * k * (1.1 - a)) fb.px(X, Y, mod(x + fr, 5) ? C.gold : C.goldD); } }
  for (let i = 0; i < 10; i++) { const q = mod(t * .9 + i / 10, 1), X = Math.round(cx + (hash(i, 41) - .5) * 2 * hw), Y = Math.round(y - q * 6 * k); if (bayer(X, Y) < 1 - q) fb.px(X, Y, C.goldL); }
}
// a primeira Chama: três línguas de ouro a 12 fps sobre a rocha; (x, y) = base; k = tamanho 0..1
export function firstFlame(fb, x, y, t, k = 1) {
  if (k <= 0) return; const fr = step(t, 12), h = 3 + 6 * k;
  for (let j = 0; j < h; j++) { const v = j / h, sw = Math.sin(fr * .9 + j * .8) * v * 1.2, w = (1 - v) * (1.6 + 1.4 * k) + .3;
    for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) { const a = Math.abs(i - sw) / w; if (a > 1) continue; fb.px(Math.round(x + i), Math.round(y - j), a < .35 && v < .7 ? C.goldW : a < .7 ? C.goldL : v > .6 ? C.gold : C.goldD); } }
  fb.px(Math.round(x + Math.sin(fr) * 1.5), Math.round(y - h - 1 - (fr % 2)), C.goldL);
}

// ================= a luz de Ignira como lanterna (luz por índice, anel Bayer) =================
export function lantern(fb, x, y, r, k = 1) { if (k <= 0) return; fb.glow(x, y, r * .45 * k, r * k, LIGHT, LIGHT); fb.glow(x, y, r * k, r * 1.35 * k, LIGHT); }

// ================= a porta dos guardiões: pedra em painéis, o sinal (anel de sol com a chama em relevo) e uma fileira de glifos =================
const GLYPH = ['#.#|###|#.#', '###|..#|###', '.#.|###|.#.', '#..|###|..#', '###|#.#|#..', '.##|#..|##.', '#.#|.#.|#.#', '##.|.#.|.##'];
export function glyphs(fb, x, y, n, o = {}) { let X = x; const hi = o.hi ?? -1;
  for (let i = 0; i < n; i++) { const g = GLYPH[Math.floor(hash(i, o.seed ?? 9) * GLYPH.length)].split('|');
    g.forEach((row, j) => [...row].forEach((ch, k) => { if (ch !== '#') return; for (let yy = 0; yy < 2; yy++) { fb.px(X + k, y + j * 2 + yy, i === hi ? C.white : C.ink); fb.px(X + k + 1, y + j * 2 + yy + 1, i === hi ? C.pale : C.stoneL); } }));
    X += 5; } }
export function guardianDoor(fb, cx, yTop, w, h, t, o = {}) {
  const x0 = Math.round(cx - w / 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const px = x % 22, py = y % 30, inP = px > 2 && px < 19 && py > 3 && py < 27, bl = inP && (px === 3 || py === 4), bd = inP && (px === 18 || py === 26);
    fb.px(x0 + x, yTop + y, x === 0 || x === w - 1 || x === Math.floor(w / 2) ? C.ink : bl ? C.stoneL : bd ? C.ink : inP ? C.stoneD : C.stone); }
  for (let x = -4; x < w + 4; x++) for (let j = 0; j < 5; j++) fb.px(x0 + x, yTop - 5 + j, j === 0 ? C.stoneL : j === 4 ? C.ink : C.stone);   // verga
  sunRing(fb, cx, yTop + Math.round(h * .36), Math.round(w * .2), { kind: 'stone', flame: true });
  glyphs(fb, Math.round(cx - 5 * 6), yTop + Math.round(h * .7), 12, { hi: o.hi ?? -1, seed: 11 });
}

// ================= o friso: quatro painéis da história da Chama (relevo em pedra; o 3º foi arrancado) =================
export function frieze(fb, x, y, w, h, i, t) {
  // moldura do painel
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const e = Math.min(xx, yy, w - 1 - xx, h - 1 - yy);
    fb.px(x + xx, y + yy, e === 0 ? C.ink : e === 1 ? (xx < yy ? C.stoneL : C.stoneD) : C.stone); }
  const rel = (X, Y, on) => { if (!on) return; fb.px(X, Y, C.stoneL); fb.px(X + 1, Y + 1, C.stoneD); };
  const cx = x + w / 2, base = y + h - 6;
  if (i === 0) {   // pessoas e montanhas
    for (let xx = 3; xx < w - 3; xx++) { const m = Math.round(Math.abs(((xx * 1.0) % 22) - 11) * .9); rel(x + xx, base - 10 - (11 - m), true); }
    for (let k = 0; k < 5; k++) { const fx = x + 8 + k * Math.round((w - 16) / 4); for (let j = 0; j < 7; j++) rel(fx, base - j, j < 5 || j === 6); rel(fx - 1, base - 3, true); rel(fx + 1, base - 3, true); }
    for (let xx = 2; xx < w - 2; xx++) rel(x + xx, base + 1, true);
  } else if (i === 1) {   // o céu vermelho e um mundo de cabeça para baixo (restos de pigmento vermelho no relevo)
    for (let xx = 3; xx < w - 3; xx++) { const m = Math.round(Math.abs(((xx * 1.0) % 20) - 10) * .8); rel(x + xx, y + 6 + (10 - m) + 4, true); }
    for (let yy = 4; yy < 12; yy++) for (let xx = 3; xx < w - 3; xx++) if (hash(xx, yy, 721) < .22) fb.px(x + xx, y + yy, hash(xx, yy, 722) < .5 ? C.dred : C.red);
    for (let xx = 3; xx < w - 3; xx++) { const m = Math.round(Math.abs(((xx * 1.0) % 22) - 11) * .9); rel(x + xx, base - (11 - m), true); }
  } else if (i === 2) {   // arrancado: só o encaixe do bloco e marcas de ferramenta
    for (let yy = 3; yy < h - 3; yy++) for (let xx = 3; xx < w - 3; xx++) fb.px(x + xx, y + yy, (yy === 3 || xx === 3) ? C.ink : (yy === 4 || xx === 4) ? C.night : hash(Math.floor(xx / 3), Math.floor(yy / 3), 731) < .08 ? C.stone : C.stoneD);
    for (let k = 0; k < 5; k++) { const sx = x + 6 + Math.round(hash(k, 732) * (w - 12)), sy = y + 6 + Math.round(hash(k, 733) * (h - 12)); fb.line(sx, sy, sx + 3, sy + 2, C.ink); }
    for (let k = 0; k < 9; k++) fb.px(x + 4 + Math.round(hash(k, 734) * (w - 8)), y + h - 2 - Math.round(hash(k, 735) * 2), C.stone);   // pedrisco no rebordo
  } else {   // a Chama num braseiro, sob o sinal dos guardiões (pedra, nunca ouro)
    sunRing(fb, Math.round(cx), y + 12, 5, { kind: 'stone', flame: false });
    for (let xx = -9; xx <= 9; xx++) { rel(Math.round(cx + xx), base - 2, true); if (Math.abs(xx) < 7) rel(Math.round(cx + xx), base - 6 + Math.abs(xx) * .3, Math.abs(xx) > 4); }
    for (let j = 0; j < 9; j++) { const hw = (1 - j / 9) * 3.2; for (let xx = -Math.ceil(hw); xx <= Math.ceil(hw); xx++) if (Math.abs(xx) >= hw - 1) rel(Math.round(cx + xx), base - 7 - j, true); }
  }
}
