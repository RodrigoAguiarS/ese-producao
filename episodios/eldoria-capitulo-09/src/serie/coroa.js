// coroa.js — referência visual da série acrescentada no Capítulo 6 (não altera os módulos anteriores):
// o ARAUTO RUBRO (figura colossal do Avesso: manto de sombra de contorno parado, máscara lisa de vidro negro que reflete o que está embaixo,
// coroa de nove espinhos de vidro), a revelação por tabela (o manto é uma região de nuvem cuja tabela escurece em 4 degraus),
// Odrin com a tipoia, Lia, moradores de Vau-do-Ferro, janela de inimigo com HP "?????", a caixa muda de Ignira, vapor e a coluna dourada.
// O ouro (38–41) só aparece na luz de Ignira (coluna, brilho, retrato de brasa). A coroa é de vidro: branco, pálido, rosa e prata, nunca ouro.
import { FB, W, H, T, C, RGB, PROTECT, LIGHT, DARK, lum, unpack, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, mod, step, outline } from './px.js';
import { text, measure, wrap, LINE } from './font.js';
import { frame, SKIN, hpbar } from './ui.js';
import { capsule, drawFront, portrait, rasgado, SPEC } from './chars.js';
import { hero, heroFront, rigSide, sideXY } from './grupo.js';

// ================= revelação por tabela =================
// O manto do Arauto não tem pixels próprios: é a nuvem que já estava no céu. Uma máscara por pixel (valores 1 manto, 2 dobra, 3 aro)
// escolhe, na apresentação, uma tabela que leva a cor da nuvem para a sombra em 4 degraus. Degrau 0 = idêntico ao céu (invisível).
const SH = [16, 10, 24], PLUMRGB = RGB[C.plum], ROSE = RGB[C.rose], HOT = RGB[C.hot];
const Q = { 1: [0, .38, .62, .8, .9], 2: [0, .5, .76, .9, .97], 3: [0, .25, .45, .62, .75] };
const RCACHE = new Map();
export function revealLut(L, n, kind = 1) {   // L = tabela da cena (Uint32Array); devolve a tabela da região no degrau n (0..4)
  const key = L; let per = RCACHE.get(key); if (!per) { per = {}; RCACHE.set(key, per); }
  const id = kind * 10 + n; if (per[id]) return per[id];
  const q = Q[kind][clamp(Math.round(n), 0, 4)], O = new Uint32Array(256);
  for (let i = 0; i < 256; i++) { const v = L[i]; if (!v) continue; const c = unpack(v);
    if (PROTECT.has(i)) { O[i] = v; continue; }
    const l = lum(c) / 255; let tgt;
    if (kind === 3) tgt = l > .35 ? ROSE : HOT.map((x, k) => x * .7 + c[k] * .3);         // aro: a luz vermelha do céu contornando o vulto
    else tgt = SH.map((x, k) => x + (PLUMRGB[k] - x) * clamp(l * (kind === 2 ? .3 : .75), 0, 1));   // sombra que guarda um pouco da textura da nuvem
    const o = c.map((x, k) => Math.round(x + (tgt[k] - x) * q));
    O[i] = (255 << 24) | (o[2] << 16) | (o[1] << 8) | o[0]; }
  per[id] = O; return O;
}
// aplica a revelação no buffer RGB já apresentado (u32), fora das áreas de interface
export function applyReveal(u32, fbd, mask, L, n, keep = null) {
  if (n <= 0) return; const L1 = revealLut(L, n, 1), L2 = revealLut(L, n, 2), L3 = revealLut(L, n, 3);
  for (let i = 0; i < mask.length; i++) { const m = mask[i]; if (!m || (keep && keep(i % W, (i / W) | 0))) continue; const c = fbd[i] === T ? 0 : fbd[i]; u32[i] = (m === 1 ? L1 : m === 2 ? L2 : L3)[c]; }
}

// ================= o Arauto Rubro =================
// (cx, yc) = centro da máscara; s = altura da máscara em px. o.n = degrau da revelação (0..4); o.mask = Uint8Array(W*H) a preencher;
// o.reflect(u, v) → índice opcional para o reflexo; o.goldHit 0..1 (luz de Ignira tocando a coroa); o.crownOnly (só os brilhos, ao sumir)
export function arauto(fb, cx, yc, s, t, o = {}) {
  const n = o.n ?? 4, mask = o.mask, mw = s * .72, top = yc - s * .5, chin = yc + s * .5;
  const yNeck = chin + s * .06, yS = chin + s * .42, bottom = o.bottom ?? H, fadeLen = o.fade ?? s * 1.6;
  // —— manto (região de máscara): cabeça um pouco maior que a máscara, pescoço, ombros caídos, manto que se abre e se desfaz nas nuvens ——
  const half = y => { if (y < top - 1) return -1;
    if (y <= chin + 1) { const v = (y - top) / s; return mw / 2 * (v < .45 ? Math.sqrt(Math.max(0, 1 - ((.45 - v) / .45) ** 2)) : 1 - Math.pow((v - .45) / .55, 1.6) * .55) + 1.6 + s * .07 * Math.sin(Math.PI * clamp(v * 1.1, 0, 1)); }
    if (y < yS) return lerp(mw * .24, s * 1.15, ss(yNeck, yS + s * .35, y));
    return lerp(s * 1.15, s * 1.45, ss(yS, yS + s * .5, y)) + (y - yS) * .2 + Math.sin((y - yS) * .05) * s * .06; };
  const folds = y => [-.85, -.35, .3, .8].map((k, i) => cx + k * s + (y - yS) * .1 * Math.sign(k) + Math.sin((y - yS) * .06 + i) * 1.2);
  const dissolveAt = y => y > yS + fadeLen ? clamp(1 - (y - yS - fadeLen) / (s * 1.3), 0, 1) : 1;
  if (mask) for (let y = Math.max(0, Math.floor(top - 1)); y < Math.min(H, bottom); y++) { const hw = half(y); if (hw < 0) continue; const dz = dissolveAt(y); if (dz <= 0) break;
    for (let x = Math.max(0, Math.floor(cx - hw)); x <= Math.min(W - 1, Math.ceil(cx + hw)); x++) {
      if (dz < 1 && bayer8(x, y) > dz) continue;
      const e = hw - Math.abs(x - cx), fold = y > yS + s * .2 && folds(y).some(fx => Math.abs(x - fx) < .7);
      let m = 1; if (e < 1.2 && y < yS + s * 1.2) m = 3; else if (fold) m = 2;
      mask[y * W + x] = m; } }
  if (n < 1 && !o.crownOnly) return { crown: [] };
  // —— a máscara de vidro negro (pixels próprios, só a partir do degrau 1): reflexo convexo do céu vermelho e dos telhados lá embaixo ——
  const dk = 4 - Math.min(4, n);   // degraus de escuridão restantes (a máscara "acende" por índice)
  const put = (X, Y, c) => { for (let k = 0; k < dk; k++) c = DARK[c]; fb.px(X, Y, c); if (mask) mask[Math.round(Y) * W + Math.round(X)] = 0; };
  if (!o.crownOnly) for (let y = Math.floor(top); y <= Math.ceil(chin); y++) { const v = (y - top) / s, hw = half(y) - 1.6; if (hw <= 0) continue;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) { const u = (x - cx) / Math.max(1, hw), e = hw - Math.abs(x - cx);
      const hy = .36 + .1 * u * u + .1 * u, rr = o.reflect ? o.reflect(u, v) : null; let c;
      if (e < .8) c = C.slate;
      else if (rr !== null && rr !== undefined) c = rr;
      else if (v < hy - .2) c = bayer(x, y) < .2 ? C.night : C.ink;
      else if (v < hy - .015) { const q = (v - (hy - .2)) / .185; c = q > .75 ? (bayer(x, y) < .5 ? C.dred : C.plum) : (bayer(x, y) < q * .8 ? C.plum : C.night); }
      else if (v < hy + .045) { const roof = mod(Math.round((u + 1) * s * .9), 4); c = roof === 0 ? C.dbrown : roof < 3 ? C.navy : C.dnavy; }
      else c = mod(x + Math.round(v * 9), 9) === 0 ? C.night : C.ink;
      const dEdge = hw - Math.abs(x - cx); if (x < cx && dEdge > 1.2 && dEdge < 2.4 && v > .14 && v < .72) c = C.pale;   // brilho especular ao longo da borda (vidro)
      else if (x > cx && dEdge > 1.2 && dEdge < 2 && v > .3 && v < .6 && bayer(x, y) < .5) c = C.steel;
      put(x, y, c); } }
  // —— a coroa: nove espinhos de vidro em leque; interior translúcido (luz por índice sobre o que está atrás), arestas claras, brilhos que sobem ——
  const crown = [], fr = step(t, 12), gh = o.goldHit || 0;
  for (let i = -4; i <= 4; i++) {
    const bx = cx + i * mw * .13, bw = s * .12, hgt = s * (.36 + .5 * Math.pow(1 - Math.abs(i) / 4.4, 1.3) + (hash(i + 9, 41) - .5) * .14), lean = i * .085;
    const by = top + s * .05 + Math.abs(i) * s * .025, tipX = bx + lean * hgt, tipY = by - hgt; crown.push([Math.round(tipX), Math.round(tipY)]);
    if (n < 1 && !o.crownOnly) continue;
    const vis = o.crownOnly ? o.crownOnly : 1;
    for (let j = 0; j <= hgt; j++) { const q = j / hgt, Y = Math.round(by - j), xc = bx + lean * j, w = bw / 2 * (1 - q) + .4;
      for (let X = Math.floor(xc - w); X <= Math.ceil(xc + w); X++) { const e = w - Math.abs(X - xc); if (e < -.3) continue;
        if (o.crownOnly && bayer(X, Y) > vis) continue;
        let c = fb.get(X, Y); if (c === T) c = C.ink;
        if (n >= 3 || o.crownOnly) c = LIGHT[LIGHT[c]]; else if (n >= 2) c = LIGHT[c];
        if (e < .7) c = X < xc ? (n >= 2 ? C.white : C.steel) : (n >= 2 ? C.rose : C.slate);
        else if (Math.abs(X - xc) < .5 && mod(j + i, 5) < 2 && n >= 3) c = C.pale;
        if (gh > 0 && bayer(X, Y) < gh * (1 - q * .6)) c = e < .7 ? C.goldW : C.goldL;   // a luz de Ignira se espalha no vidro (é luz da Chama; não pinta o espinho depois)
        fb.px(X, Y, c); if (mask && Y >= 0 && Y < H && X >= 0 && X < W) mask[Y * W + X] = 0; } }
    if (n >= 4 || o.crownOnly) { const g = mod(t * .7 + hash(i, 5), 1), gy = Math.round(by - g * hgt), gx = Math.round(bx + lean * g * hgt); fb.px(gx, gy, C.white); if ((fr + i) % 4 === 0) { fb.px(tipX, tipY - 1, C.white); fb.px(tipX - 1, tipY, C.pale); fb.px(tipX + 1, tipY, C.pale); } }
  }
  // aro da coroa sobre a testa
  if (n >= 1 && !o.crownOnly) for (let x = Math.round(cx - mw * .55); x <= Math.round(cx + mw * .55); x++) { const y = Math.round(top + s * .05 + Math.abs(x - cx) / mw * s * .2); put(x, y, C.steel); put(x, y + 1, C.slate); }
  return { crown, mask: [cx, yc, mw, s] };
}

// Rasgado que PARA e vira a cabeça para cima (os olhos sobem para o alto da cabeça); k = 0..1 do giro
export function rasgadoLook(fb, x, y, t, size, seed, k, o = {}) {
  rasgado(fb, x, y, t, size, seed, { flip: o.flip, lunge: -k * .5, dissolve: o.dissolve, spark: o.spark });
  if (k <= 0 || (o.dissolve || 0) > .6) return; const f = o.flip ? -1 : 1, h = size, top = y - h, lunge = -k * .5, kk = size / 24;
  const ex = Math.round(x + f * (.32 * h * .42 + .1 * h + lunge * 4 * kk)), ey = Math.round(top + h * .14);
  for (const [a, b] of [[0, 0], [-2 * f, 0], [0, -1]]) fb.px(ex + a, ey + b, C.night);
  const ux = Math.round(ex - f * 1), uy = Math.round(ey - 1 - k * 2); fb.px(ux, uy, C.rose); fb.px(ux - 2 * f, uy, C.rose);
}

// ================= Odrin com a tipoia (braço esquerdo, desde o Cap. 2) e Lia =================
export const ODRIN = { sling: { lean: .05, th: [.05, -.05], kn: [0, 0], sh: [.55, .1], el: [1.95, .2] },
  pour: { lean: .3, th: [.2, -.1], kn: [.15, .05], sh: [.55, 1.75], el: [1.95, .1] },
  lead: { lean: .08, th: [.05, -.05], kn: [0, 0], sh: [.55, 2.4], el: [1.95, .3] } };
export function odrin2(fb, x, y, pose, flip = false, o = {}) {
  hero(fb, x, y, 'odrin', pose, flip);
  const r = rigSide('odrin', pose), [fx, fy] = sideXY(...r.hands[0], x, y, flip), [sx, sy] = sideXY(...r.sh, x, y, flip), f = flip ? -1 : 1;
  capsule(fb, fx - 3 * f, fy + 1, fx + 2 * f, fy, 1.6, [C.silver, C.white, C.white]); fb.line(fx + f, fy - 1, sx + f, sy - 2, C.white);   // tipoia de pano
  return { back: sideXY(...r.hands[1], x, y, flip), front: [fx, fy] };
}
export function odrinFront(fb, x, y, view = 'front', o = {}) {
  const r = heroFront(fb, x, y, 'odrin', view, { arms: [.2, o.arm ?? .12], el: [1.45, o.el ?? .1], inward: true });
  if (view === 'front') { const [hx, hy] = r.hands[0]; capsule(fb, hx - 3, hy, hx + 2, hy - 1, 1.6, [C.silver, C.white, C.white]); fb.line(hx - 3, hy - 2, x + 3, r.headY + 9, C.white); }
  return r;
}
export function lia2(fb, x, y, pose, flip = false) { return hero(fb, x, y, 'lia', pose, flip); }

// ================= moradores de Vau-do-Ferro (≈ 13 px, contorno de tinta) =================
const VCOL = [[C.red, C.dred], [C.teal, C.dnavy], [C.mustard, C.brown], [C.violet, C.plum], [C.tan, C.dbrown], [C.slate, C.night]];
export function villager(fb, x, y, i, fr = 0, o = {}) {
  const S = new FB(9, 15), P = (X, Y, c) => S.px(X, Y, c), [a, b] = VCOL[mod(i, VCOL.length)], hair = [C.dbrown, C.ink, C.brown, C.silver][mod(i * 7, 4)], old = mod(i, 5) === 4, kid = mod(i, 6) === 2;
  const top = kid ? 4 : 1, skin = mod(i, 3) === 1 ? C.skinD : C.skin;
  for (let X = 3; X <= 5; X++) { P(X, top, hair); P(X, top + 1, X === 3 ? hair : skin); P(X, top + 2, skin); }
  if (old) P(4, top, C.silver);
  const bh = kid ? 3 : 5; for (let j = 0; j < bh; j++) for (let X = 2; X <= 6; X++) P(X, top + 3 + j, X === 2 ? b : j > bh - 2 && mod(i, 2) ? b : a);
  if (mod(i, 4) === 0) for (let j = 1; j < bh; j++) P(4, top + 3 + j, C.brown);   // avental de ferreiro
  const ly = top + 3 + bh, st = fr % 2;
  if (st) { P(3, ly, C.night); P(5, ly, C.night); P(3, ly + 1, C.ink); P(5, ly + 1, C.ink); } else { P(4, ly, C.night); P(4, ly + 1, C.ink); P(3, ly + 1, C.night); }
  if (o.arm) { P(7, top + 3, skin); P(8, top + 2, skin); }
  const O = outline(S); fb.blit(O, x - 5, y - (ly + 3), !!o.flip);
}

// ================= vapor (balde de água sobre a brasa): nuvens claras que sobem e se abrem =================
export function steam(fb, x, y, t, t0, o = {}) {
  const e = t - t0; if (e < 0 || e > (o.d ?? 3)) return; const n = o.n ?? 18, Hh = o.h ?? 40;
  for (let i = 0; i < n; i++) { const ph = e * (.45 + hash(i, 61) * .35) + hash(i, 62) * .2, q = ph % 1.2; if (q > 1) continue;
    const X = x + (hash(i, 63) - .5) * 10 + Math.sin(q * 5 + i) * 4 * q, Y = y - q * Hh, r = 1.5 + q * 5 * (o.k ?? 1);
    for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) { if (xx * xx + yy * yy > r * r) continue; const X2 = Math.round(X + xx), Y2 = Math.round(Y + yy); if (bayer(X2, Y2) > (1 - q) * .9) continue; fb.px(X2, Y2, q < .3 ? C.white : q < .65 ? C.pale : C.silver); } }
}
export function bucket(fb, x, y, tilt = 0) {   // balde de madeira com aro de ferro; tilt 0..1 (virando)
  const a = tilt * 1.4, ux = Math.cos(a), uy = Math.sin(a);
  for (let j = 0; j < 6; j++) for (let i = -3; i <= 3; i++) { const X = Math.round(x + i * ux - j * uy), Y = Math.round(y - j * ux - i * uy * .2); fb.px(X, Y, j === 1 || j === 4 ? C.steel : i < -1 ? C.dbrown : i > 1 ? C.tan : C.brown); }
  if (tilt > .4) for (let k = 0; k < 6; k++) fb.px(Math.round(x + 4 + k * .8), Math.round(y - 4 + k * 1.3), k % 2 ? C.sky : C.pale);
}

// ================= janelas novas =================
// janela de inimigo: nome e HP desconhecido ("?????"), a barra pisca em ruído
export function bossWin(fb, t, x, y, w, name, o = {}) {
  frame(fb, x, y, w, 27, SKIN.blue);
  text(fb, name, x + 6, y + 5, C.white, C.ink);
  text(fb, 'HP', x + 6, y + 16, C.silver, C.ink); text(fb, '?????', x + 20, y + 16, o.flash && step(t, 6) % 2 ? C.rose : C.white, C.ink);
  const bx = x + 20 + measure('?????') + 4, bw = x + w - 6 - bx; if (bw > 6) { fb.rect(bx, y + 17, bw, 4, C.ink); for (let i = 1; i < bw - 1; i++) fb.px(bx + i, y + 18 + (hash(i, step(t, 10)) < .5 ? 0 : 1), hash(i, step(t, 10), 2) < .6 ? C.slate : C.steel); }
}
// retrato de brasa (Ignira): lâmina, guarda de bronze e a brasa protegida no centro
export function emberPortrait(f, x, y, t = 0, o = {}) {
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) f.px(x + i, y + j, bayer(x + i, y + j) < j / 44 ? C.dnavy : C.night);
  f.rect(x + 14, y + 16, 4, 16, C.steel); f.rect(x + 15, y + 16, 2, 16, C.silver); f.rect(x + 4, y + 13, 24, 3, C.bronze); f.rect(x + 4, y + 13, 24, 1, C.mustard); f.rect(x + 13, y + 5, 6, 8, C.dbrown); f.rect(x + 14, y + 5, 2, 8, C.brown);
  const r = o.still ? 3 : 3 + (step(t, 6) % 2); f.disc(x + 16, y + 14, r + 2, C.goldD); f.disc(x + 16, y + 14, r, C.gold); f.disc(x + 16, y + 14, r - 2, C.goldL); f.px(x + 16, y + 14, C.goldW);
}
// a caixa de Ignira que abre e não diz nada: "…" digitado devagar (um ponto a cada 0,2 s); devolve o texto visível
export function silentBox(fb, t, x, y, w, t0, o = {}) {
  frame(fb, x, y, w, 44, SKIN.gold); emberPortrait(fb, x + 6, y + 6, t, { still: true });
  const n = clamp(Math.floor((t - t0 - .15) / .2) + 1, 0, 3), s = '.'.repeat(n);
  if (n) text(fb, s, x + 6 + 34 + 8, y + 18, C.goldL, C.ink);
  return n >= 3 ? '…' : s;
}
// coluna dourada de Ignira: sobe de (x, y0) até y1 com largura w; k = 0..1 de subida; ripples de luz correm por ela
export function goldColumn(fb, x, y0, y1, w, k, t, o = {}) {
  if (k <= 0) return; const top = lerp(y0, y1, eo(clamp(k, 0, 1))), fr = step(t, 15), fade = o.fade ?? 1;
  for (let y = Math.round(top); y <= y0; y++) { const v = (y0 - y) / Math.max(1, y0 - y1), ww = w * (1 - v * .45) * (1 + Math.sin(y * .23 + fr) * .08);
    for (let i = -Math.ceil(ww); i <= Math.ceil(ww); i++) { const a = Math.abs(i) / ww; if (a > 1) continue; const X = x + i;
      if (bayer(X, y) > (1 - a * .7) * fade) continue; fb.px(X, y, a < .25 ? C.goldW : a < .55 ? C.goldL : mod(y + fr, 3) ? C.gold : C.goldD); } }
  for (let i = 0; i < 8; i++) { const q = mod(t * 1.6 + i / 8, 1), Y = Math.round(lerp(y0, top, q)); if (Y < top) continue; fb.px(x + Math.round(Math.sin(i * 2.1 + t * 4) * w * .6), Y, C.goldW); }
}
// brilho de vidro caindo (o que sobra da coroa): losango claro de 1–3 px
export function glint(fb, x, y, t, k = 1) {
  if (k <= 0) return; const s = step(t, 12) % 3; fb.px(x, y, C.white); if (k > .4) { fb.px(x - 1, y, s ? C.pale : C.rose); fb.px(x + 1, y, s ? C.pale : C.rose); fb.px(x, y - 1, C.pale); fb.px(x, y + 1, C.steel); }
  if (k > .8 && s === 0) { fb.px(x, y - 2, C.white); fb.px(x, y + 2, C.steel); }
}
