// desfecho.js — acréscimos do Capítulo 10 (A Última Chama), sem alterar os módulos anteriores da série.
// Ignira sem a brasa (engaste vazio em tinta, gume prata), na escala de sprite e grande, com a brasa deslizando pela lâmina; Kael segurando
// Ignira com ou sem a brasa; o anel do sinal dos guardiões aceso em ouro (a nova fronteira, centro vazio); a inundação dourada por dither;
// o braço e a mão de vidro do Arauto (o gesto espelhado) e as rachaduras do vidro; a janela de ITENS, a miniatura por mosaico,
// o retrato grande numa janela; o céu do amanhecer (sem os índices do ouro); a materialização de Aurin pela luz.
// O ouro (38–41) só aparece na brasa, na luz de Ignira e no anel aceso por ela.
import { FB, W, H, T, C, LIGHT, DARK, PROTECT, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step } from './px.js';
import { text, measure } from './font.js';
import { frame, cursor, SKIN } from './ui.js';
import { portrait, POSE } from './chars.js';
import { hero } from './grupo.js';
import { oldSword } from './aurin.js';

const ISGOLD = c => c >= 38 && c <= 41;

// ================= Ignira =================
// apaga a brasa de uma figura já desenhada (bainha de hero() ou figura pequena): o engaste vira tinta
export function clearEmber(fb, r) { if (r && r.ember) fb.px(r.ember[0], r.ember[1], C.ink); return r; }
// Kael de lado segurando Ignira: com a brasa (a série: swordSmall pinta o gume e a brasa) ou sem ela (oldSword com engaste vazio)
export function kaelHold(fb, x, y, pose, flip = false, o = {}) {
  if (o.ember !== false) return hero(fb, x, y, 'kael', pose, flip, { lit: o.lit ?? 1, sheathed: false });
  const item = pose.item; const p = { ...pose, item: undefined };
  const r = hero(fb, x, y, 'kael', p, flip, { sheathed: false });
  if (item && item.k === 'sword') oldSword(fb, r.front[0], r.front[1], flip ? -item.a : item.a, { len: 13, ember: 0 });
  return r;
}
// Ignira grande em qualquer ângulo: (x, y) = centro da guarda; a = direção da ponta (0 = para baixo, rad); len = lâmina.
// o.lit 0..1 = gume em ouro; o.ember 0..1 = brasa no engaste; o.slide 0..1 = posição da brasa ao longo da lâmina (engaste vazio);
// o.sun 0..1 = a luz branca do amanhecer correndo pela lâmina (só índices comuns)
export function bladeBig(fb, x, y, a, len, o = {}) {
  const ux = Math.sin(a), uy = Math.cos(a), px = -uy, py = ux, lit = o.lit || 0, sun = o.sun ?? -1;
  const R = len + 20, x0 = Math.floor(x - R), x1 = Math.ceil(x + R), y0 = Math.floor(y - R), y1 = Math.ceil(y + R);
  for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
    const dx = X - x, dy = Y - y, u = dx * ux + dy * uy, v = dx * px + dy * py, av = Math.abs(v);
    let c = T;
    if (u > 2 && u < len) { const half = u > len - 9 ? Math.max(0, (len - u) * .3) : 2.6; if (av <= half + .35) {
      const side = v * (ux >= 0 ? 1 : -1);   // luz do alto à esquerda
      c = av > half - .6 ? C.slate : side < -1.2 ? C.white : side < 0 ? C.silver : side < 1.2 ? C.silver : C.steel;
      if (av < .5) c = C.pale;
      if (lit > 0 && (av > half - 1.1 || bayer(X, Y) < lit * .35)) c = av > half - 1.1 ? C.gold : C.goldL;
      if (sun >= 0) { const s = Math.abs(u / len - sun); if (s < .08 && av < half - .4) c = s < .03 ? C.white : C.pale; } } }
    else if (u >= -2 && u <= 2 && av <= 9) c = av > 8 ? C.dbrown : u < -.5 ? C.mustard : u > 1 ? C.dbrown : C.bronze;   // guarda
    else if (u < -2 && u > -14 && av <= 1.6) c = av > 1 ? C.ink : (Math.round(u) % 3 === 0 ? C.ink : v < 0 ? C.brown : C.dbrown);   // cabo de couro
    else if (Math.hypot(u + 16, v) <= 2.4) c = Math.hypot(u + 16.6, v + .6) < 1 ? C.mustard : C.bronze;   // pomo
    if (c !== T) fb.px(X, Y, c);
  }
  // o engaste no centro da guarda: a brasa (protegida) ou vazio
  const e = o.ember ?? 0;
  if (e > 0 && o.slide === undefined) { fb.disc(x, y, 1.2 + e * 1.2, e > .6 ? C.goldL : C.gold); fb.px(x, y, C.goldW); }
  else { fb.disc(x, y, 1.6, C.ink); fb.px(x - 1, y - 1, C.slate); }
  if (o.slide !== undefined && o.slide >= 0 && o.slide <= 1) { const s = 3 + o.slide * (len - 3), X = x + ux * s, Y = y + uy * s;
    fb.disc(X, Y, 2.2, C.gold); fb.disc(X, Y, 1.3, C.goldL); fb.px(X, Y, C.goldW);
    for (let k = 1; k < 7; k++) { const q = s - k * 2.2; if (q < 3) break; if (bayer(Math.round(x + ux * q), Math.round(y + uy * q)) < 1 - k / 7) fb.px(x + ux * q, y + uy * q, k < 3 ? C.goldL : C.gold); }   // rastro
    fb.glow(X, Y, 3, 12, LIGHT); }
  return { tip: [x + ux * len, y + uy * len] };
}

// ================= o anel aceso: o sinal dos guardiões (anel + oito raios) em ouro; o centro fica vazio =================
// (cx, cy) centro; r raio do anel; sy achatamento (perspectiva); k 0..1: .00–.45 o anel se fecha nos dois sentidos a partir de `entry` (rad),
// .45–1 os raios crescem para fora. o.thin = só a linha fina que fica depois da inundação.
export function goldRing(fb, cx, cy, r, sy, k, t, o = {}) {
  if (k <= 0) return; const entry = o.entry ?? Math.PI / 2, R = Math.ceil(r * 1.8), fr = step(t, 15), thin = !!o.thin;
  const kr = clamp(k / .45, 0, 1), kRay = clamp((k - .45) / .55, 0, 1);
  for (let y = -Math.ceil(R * sy); y <= Math.ceil(R * sy); y++) for (let x = -R; x <= R; x++) {
    const v = y / sy, d = Math.hypot(x, v), a = Math.atan2(v, x), X = cx + x, Y = cy + y;
    if (o.yMin !== undefined && Y < o.yMin) continue;
    const ring = Math.abs(d - r) < Math.max(1, r * (thin ? .035 : .07)) + (thin ? 0 : .3);
    const outer = r * (1.78 - .45 * Math.abs(Math.sin(a * 4)) ** .3), ray = d > r * 1.12 && d < outer && Math.cos(a * 8) > (thin ? .93 : .86);
    if (!ring && !ray) continue;
    if (ring) { let da = Math.abs(mod(a - entry + Math.PI, Math.PI * 2) - Math.PI) / Math.PI; if (da > kr) continue;
      const front = kr < 1 && da > kr - .06; fb.px(X, Y, front ? C.goldW : thin ? (bayer(X, Y) < .5 ? C.gold : C.goldD) : (Math.abs(d - r) < r * .03 ? C.goldL : C.gold)); }
    else { const q = (d - r * 1.12) / (outer - r * 1.12); if (q > kRay) continue; const front = kRay < 1 && q > kRay - .12;
      fb.px(X, Y, front ? C.goldW : thin ? C.goldD : q < .5 ? C.goldL : C.gold); }
  }
  if (!thin && kr > 0) for (let i = 0; i < 10; i++) { const a = entry + (hash(i, 3) - .5) * Math.PI * 2 * kr, X = cx + Math.cos(a) * r, Y = cy + Math.sin(a) * r * sy - mod(t * 9 + i * 3, 8); if ((fr + i) % 3 === 0) fb.px(X, Y, C.goldW); }
}
// ouro descendo pelos degraus/sulcos: uma linha de (x0,y0) a (x1,y1) até a fração k, com a frente clara
export function goldTrickle(fb, x0, y0, x1, y1, k, w = 1) {
  if (k <= 0) return; const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0))), L = Math.round(n * clamp(k, 0, 1));
  for (let s = 0; s <= L; s++) { const X = lerp(x0, x1, s / n), Y = lerp(y0, y1, s / n); for (let i = -w; i <= w; i++) fb.px(X + i, Y, s > L - 2 ? C.goldW : i === 0 ? C.goldL : C.gold); }
}
// a inundação dourada: frente de dither que sobe de y0 (embaixo) até cobrir o quadro (q 0..1) e se recolhe (back 0..1) para a faixa [yk0, yk1]
export function goldFlood(fb, q, back, t, o = {}) {
  if (q <= 0) return; const y0 = o.y0 ?? H, span = o.span ?? H + 60, front = y0 - span * eo(clamp(q, 0, 1)), band = 26, fr = step(t, 15);
  const keep = o.keep || null;   // keep(x, y): onde a luz fica depois de recolher (o anel)
  for (let y = 0; y < H; y++) { if (y < front - 4) continue;
    for (let x = 0; x < W; x++) { const i = y * W + x, c = fb.d[i]; if (c === T) continue;
      const depth = (y - front) / band, b8 = bayer8(x, y);
      let cov = depth < 0 ? 0 : depth < 1 ? .85 : .42; cov *= 1 - back; if (keep && keep(x, y)) cov = Math.max(cov, .55);
      if (cov <= 0) continue;
      if (b8 < cov * .55) fb.d[i] = depth < 1 && depth > .2 ? C.goldW : (hash(x, y, fr) < .3 ? C.goldL : C.gold);
      else if (b8 < cov) fb.d[i] = ISGOLD(c) ? c : LIGHT[LIGHT[c]]; } }
}

// ================= a materialização: a figura aparece por dither a partir da luz dourada =================
// src = FB do tamanho do quadro com a figura já desenhada (T fora dela); q 0..1: fração da figura em cores verdadeiras; o resto em ouro
export function materialize(fb, src, q, t) {
  if (q <= 0) return; const fr = step(t, 15);
  for (let i = 0; i < src.d.length; i++) { const c = src.d[i]; if (c === T) continue; const x = i % W, y = (i / W) | 0, b = bayer8(x, y);
    if (b < q) fb.d[i] = c; else if (b < Math.min(1, q + .5)) fb.d[i] = hash(x, y, fr) < .4 ? C.goldW : C.goldL; }
}
// faíscas de ouro que sobem (a dissolução de Aurin): da caixa (x0,y0,w,h) da figura, desde t0; dur = duração
export function risingSparks(fb, x0, y0, w, h, t, t0, n = 40, dur = 1.8) {
  const e = t - t0; if (e < 0 || e > dur + 1.2) return;
  for (let i = 0; i < n; i++) { const st = hash(i, 71) * dur, ee = e - st; if (ee < 0 || ee > 1.3) continue;
    const X = Math.round(x0 + hash(i, 72) * w + Math.sin(ee * 5 + i) * 2), Y = Math.round(y0 + hash(i, 73) * h - ee * (16 + hash(i, 74) * 22));
    if (hash(i, Math.floor(ee * 10)) < ee / 1.5) continue; fb.px(X, Y, ee < .5 ? C.goldW : ee < .9 ? C.goldL : C.gold); }
}

// ================= o Arauto: o braço e a mão de vidro (o gesto espelhado), as rachaduras e o vidro caindo =================
// Os parâmetros (cx, yc, s) são os de arauto() (coroa.js). side = −1 (esquerda da tela) ou +1; raise 0..1 (pendendo → erguida);
// o braço é região de manto (máscara 1, aro 3); a mão é vidro negro com aresta clara (pixels próprios)
export function arautoHand(fb, mask, cx, yc, s, side, raise, t, o = {}) {
  const chin = yc + s * .5, yS = chin + s * .42, sx = cx + side * s * .95, sy = yS + s * .25, q = eio(clamp(raise, 0, 1));
  const hx = lerp(cx + side * s * 1.25, cx + side * s * 1.55, q), hy = lerp(yS + s * 1.5, yc - s * .35, q);
  const ex = lerp(cx + side * s * 1.3, cx + side * s * 1.7, q), ey = lerp(yS + s * .9, yS + s * .05, q);
  const seg = (ax, ay, bx, by, w) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay)); for (let k = 0; k <= n; k++) { const X = lerp(ax, bx, k / n), Y = lerp(ay, by, k / n), ww = w * (1 - k / n * .25);
    for (let j = -Math.ceil(ww); j <= Math.ceil(ww); j++) for (let i = -Math.ceil(ww); i <= Math.ceil(ww); i++) { const d = Math.hypot(i, j); if (d > ww) continue; const PX = Math.round(X + i), PY = Math.round(Y + j); if (PX < 0 || PY < 0 || PX >= W || PY >= H) continue;
      if (mask && mask[PY * W + PX] !== 1) mask[PY * W + PX] = d > ww - 1.1 ? 3 : 1; } } };
  seg(sx, sy, ex, ey, s * .2); seg(ex, ey, hx, hy, s * .15);
  // a mão: palma oval de vidro negro, cinco dedos abertos para cima quando erguida
  const hs = s * .2, fa = lerp(Math.PI / 2, -Math.PI / 2, q) + side * lerp(0, -.25, q);   // direção dos dedos (para cima quando erguida)
  const put = (X, Y, c) => { X = Math.round(X); Y = Math.round(Y); fb.px(X, Y, c); if (mask && X >= 0 && Y >= 0 && X < W && Y < H) mask[Y * W + X] = 0; };
  for (let j = -hs; j <= hs; j++) for (let i = -hs; i <= hs; i++) { if (i * i / (hs * hs * .8) + j * j / (hs * hs) > 1) continue; put(hx + i, hy + j, (i * side < -hs * .5) ? C.pale : bayer(hx + i, hy + j) < .2 ? C.night : C.ink); }
  for (let f = 0; f < 5; f++) { const ang = fa + (f - 2) * .32, L = hs * (f === 0 || f === 4 ? 1.1 : 1.6); for (let k = 0; k <= L; k++) { const X = hx + Math.cos(ang) * (hs * .8 + k), Y = hy + Math.sin(ang) * (hs * .8 + k); put(X, Y, k > L - 1 ? C.pale : C.ink); } }
  return [hx, hy];
}
// rachaduras na máscara e estilhaços: k 0..1 (.0–.5 as linhas crescem do ponto de impacto; .5–1 os pedaços caem); (cx, yc, s) de arauto()
export function arautoCrack(fb, cx, yc, s, k, t, o = {}) {
  if (k <= 0) return; const ix = cx + s * .08, iy = yc - s * .05, kc = clamp(k / .5, 0, 1), kf = clamp((k - .5) / .5, 0, 1);
  if (kf < 1) for (let r = 0; r < 9; r++) { let a = r / 9 * Math.PI * 2 + hash(r, 5) * .5, X = ix, Y = iy; const L = s * (.35 + hash(r, 6) * .35) * kc;
    for (let st = 0; st < L; st++) { a += (hash(r, st, 7) - .5) * .5; X += Math.cos(a); Y += Math.sin(a); if (bayer8(Math.round(X), Math.round(Y)) < kf) continue; fb.px(X, Y, st % 4 === 0 ? C.white : C.pale); } }
  if (kf > 0) for (let i = 0; i < 46; i++) { const sx = cx + (hash(i, 11) - .5) * s * 1.4, sy = yc + (hash(i, 12) - .6) * s * 1.6, e = kf * 1.6 - hash(i, 13) * .5; if (e <= 0) continue;
    const X = Math.round(sx + (hash(i, 14) - .5) * 10 * e), Y = Math.round(sy + 30 * e * e + 6 * e), sz = hash(i, 15) < .3 ? 2 : 1;
    if (Y > (o.bottom ?? H)) continue; fb.px(X, Y, i % 3 ? C.pale : C.white); if (sz > 1) { fb.px(X + 1, Y, C.steel); fb.px(X, Y + 1, C.slate); } }
}

// ================= interface =================
// janela de ITENS: items = [{ name, icon(fb, x, y) | null, dim }]; sel = índice (ou null); título opcional acima
export function itemWin(fb, t, x, y, w, items, sel, o = {}) {
  const h = 10 + items.length * 13; frame(fb, x, y, w, h);
  if (o.title) { frame(fb, x + 4, y - 14, measure(o.title) + 14, 17); text(fb, o.title, x + 11, y - 9, C.pale, C.ink); }
  items.forEach((it, i) => { const yy = y + 7 + i * 13; if (it.icon) it.icon(fb, x + 22, yy + 3); text(fb, it.name, x + 32, yy, it.dim ? C.steel : C.white, C.ink); });
  if (sel !== null && sel !== undefined) cursor(fb, x + 4 + (o.bob === false ? 0 : step(t, 4) % 2), y + 7 + sel * 13);
  return h;
}
// miniatura que abre por mosaico (em índices): draw(f, w, h) desenha em um FB próprio; q 0..1 (blocos de 8 px → 1 px)
export function thumbWin(fb, x, y, w, h, draw, q, o = {}) {
  if (q <= 0) return; const ww = w - 8, hh = h - 8, S = new FB(ww, hh); S.clear(C.night); draw(S, ww, hh);
  const n = Math.max(1, Math.round(lerp(10, 1, eo(clamp(q, 0, 1)))));
  frame(fb, x, y, w, h, o.skin || SKIN.blue);
  for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) { const bi = Math.floor(i / n) * n + (n >> 1), bj = Math.floor(j / n) * n + (n >> 1); const c = S.d[Math.min(hh - 1, bj) * ww + Math.min(ww - 1, bi)]; if (c !== T) fb.px(x + 4 + i, y + 4 + j, c); }
}
// retrato grande numa janela do jogo (64 px)
export function bigPortraitWin(fb, x, y, who, expr, o = {}) {
  frame(fb, x, y, 74, 74, o.skin || SKIN.blue); portrait(fb, x + 5, y + 5, who, expr, 64, true);
}

// ================= o céu do amanhecer (sem os índices do ouro) =================
// q 0..1 = quanto o dia já clareou; o sol nasce em (sx, horizonte); devolve o índice de (X, Y) para y0..y1 em tela
export function dawnSky(fb, y0, y1, q, t, o = {}) {
  const cols = q < .5 ? [C.night, C.dnavy, C.navy, C.violet, C.rose, C.sand] : [C.dnavy, C.navy, C.blue, C.sky, C.rose, C.sand, C.white];
  const n = cols.length - 1;
  for (let y = y0; y < y1; y++) { const v = (y - y0) / Math.max(1, y1 - y0), w = clamp(v * (.9 + q * .25), 0, .9999) * n, b = Math.floor(w), f = w - b;
    for (let x = 0; x < W; x++) fb.px(x, y, cols[Math.min(n, bayer(x, y) < f ? b + 1 : b)]); }
  // estrelas que somem com a luz
  for (let i = 0; i < 40; i++) { const X = Math.round(hash(i, 3) * W), Y = Math.round(y0 + hash(i, 4) * (y1 - y0) * .45); if (hash(i, 5) < q * 1.4) continue; fb.px(X, Y, hash(i, 6) < .5 ? C.white : C.pale); }
  // o sol (disco branco com anéis pálido/areia por Bayer): nasce atrás dos picos
  const sx = o.sx ?? 112, sy = lerp(y1 + 10, y1 - 18, eo(q)), r = 7;
  for (let j = -26; j <= 26; j++) for (let i = -26; i <= 26; i++) { const d = Math.hypot(i, j), X = sx + i, Y = sy + j; if (Y >= y1 || Y < y0) continue;
    if (d <= r) fb.px(X, Y, d < r - 2 ? C.white : C.pale); else if (d < r + 16 && bayer(X, Y) < (1 - (d - r) / 16) * .7) fb.px(X, Y, d < r + 6 ? C.pale : C.sand); }
  return { sun: [sx, sy] };
}

// ================= expressões novas (objetos de expressão do retrato da série; o rig não muda) =================
export const EXPR10 = { alivio: { brow: -.3, eye: .62, mouth: 'smile' }, paz: { brow: -.25, eye: .5, mouth: 'smile' }, recusa: { brow: .7, eye: .72, mouth: 'flat' }, culpa: { brow: -.75, eye: .6, mouth: 'n' } };
