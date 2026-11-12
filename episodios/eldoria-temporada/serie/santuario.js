// santuario.js — acréscimos do Capítulo 9 (O Santuário Frio), sem alterar os módulos anteriores da série.
// O braseiro de pedra branca (forma do Cap. 1, agora como função), os três degraus, a janela redonda de oito raios com o conteúdo de
// um céu (Eldoria ao crepúsculo, o Avesso, ou os dois divididos), geada e pingentes por índice, neve determinística, o facho vermelho,
// o raio e o leque dourados de Ignira (índices do ouro: é a luz dela), o sinal dos guardiões gravado no piso e o menu da escolha.
import { C, T, W, H, LIGHT, DARK, bayer, bayer8, hash, vnoise, clamp, lerp, mod, step, FB } from './px.js';
import { text, measure } from './font.js';
import { frame, cursor } from './ui.js';

// —— o braseiro de pedra branca (cálice): (cx, yb) = centro da base no chão; s = escala; o.frost 0..1; o.ash = cinza no bojo ——
// Perfil por linha (do aro para a base), na proporção do Cap. 1: aro largo, bojo que afina, haste, pé que alarga.
export function brazierProfile(v) {   // v 0 (aro) → 1 (base): meia-largura relativa
  if (v < .16) return 1 - v * 1.6;
  if (v < .72) return .42 - Math.min(.22, (v - .16) * .9);
  return .2 + (v - .72) * 1.25;
}
export function brazier(fb, cx, yb, s = 1, o = {}) {
  const Hh = Math.round(52 * s), HW = 22 * s, top = yb - Hh, frost = o.frost ?? 1;
  for (let j = 0; j <= Hh; j++) { const v = j / Hh, w = Math.round(brazierProfile(v) * HW), Y = top + j;
    for (let x = -w; x <= w; x++) { const u = x / Math.max(1, w), edge = Math.abs(x) === w || j === 0 || j === Hh;
      let c = edge ? C.ink : u < -.35 ? C.white : u > .5 ? C.stone : C.stoneL;
      if (!edge && v > .14 && v < .18) c = C.stoneD;                               // sulco sob o aro
      if (!edge && v > .70 && v < .73) c = C.stone;                                // anel da haste
      fb.px(cx + x, Y, c); } }
  // a boca vista de leve por cima: elipse de cinza fria (o.ash) ou vazia
  const rx = Math.round(HW - 2), ry = Math.max(1, Math.round(2.4 * s));
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1) continue; const X = cx + x, Y = top + 1 + y;
    fb.px(X, Y, o.ash === false ? C.ink : y < 0 ? (hash(X, Y, 3) < .3 ? C.steel : C.slate) : hash(X, Y, 4) < .25 ? C.silver : C.steel); }
  // runas gastas na haste (cinza, nunca ouro)
  for (let i = 0; i < 3; i++) { const Y = top + Math.round(Hh * .45) + i * Math.round(3 * s); fb.px(cx - 2, Y, C.steel); fb.px(cx + 1, Y + 1, C.steel); }
  if (frost > 0) frostTop(fb, cx - Math.round(HW) - 1, cx + Math.round(HW) + 1, top, frost, 11);
  return { top, mouth: [cx, top + 1], rx };
}
// —— os três degraus (de frente ou de lado): (cx, yb) base; w largura do degrau de cima ——
export function steps3(fb, cx, yb, w, o = {}) {
  for (let k = 2; k >= 0; k--) { const ww = w + k * 12 * (o.k ?? 1), y = yb - (3 - k) * 5, x0 = Math.round(cx - ww / 2);
    fb.rect(x0, y, ww, 5, k % 2 ? C.stone : C.stoneL); fb.hline(x0, x0 + ww - 1, y, C.white); fb.hline(x0, x0 + ww - 1, y + 4, C.ink);
    if (o.frost !== false) for (let x = x0; x < x0 + ww; x++) if (hash(x, y, 21) < .35) fb.px(x, y + 1, C.pale); }
}

// —— geada por índice ao longo de uma borda de cima: pixels opacos logo abaixo de y clareiam em dither irregular ——
export function frostTop(fb, x0, x1, y, k = 1, seed = 1) {
  for (let x = Math.round(x0); x <= Math.round(x1); x++) { const d = Math.round((1 + vnoise(x * .35, seed) * 2.6) * k);
    for (let j = 0; j < d; j++) { const c = fb.get(x, y + j); if (c === T || c >= 38 && c <= 41) continue; if (j === 0 || bayer(x, y + j) < 1 - j / (d + 1)) fb.px(x, y + j, j === 0 ? C.white : C.pale); } }
}
// —— pingentes de gelo pendurados de y (de x0 a x1), comprimento até len ——
export function icicles(fb, x0, x1, y, len = 8, seed = 1, t = 0) {
  for (let x = Math.round(x0); x <= Math.round(x1); x++) { const h = hash(x, seed); if (h > .42) continue; const L = Math.round(2 + (h / .42) * len);
    for (let j = 0; j < L; j++) fb.px(x, y + j, j === L - 1 ? C.white : (j < 2 ? C.pale : (x + j) % 3 ? C.pale : C.sky));
    if (h < .06 && step(t + x * .13, 2) % 7 === 0) fb.px(x, y + L, C.white); }   // brilho raro na ponta
}
// —— neve determinística: n flocos, velocidade (vx, vy) px/s, camada clara ou escura ——
export function snow(fb, t, n, vx, vy, seed = 1, o = {}) {
  const y0 = o.y0 ?? 0, y1 = o.y1 ?? H, big = o.big || 0;
  for (let i = 0; i < n; i++) { const X = Math.round(mod(hash(i, seed) * 240 + t * vx + Math.sin(t * 1.3 + i) * 3, 240) - 30), Y = Math.round(y0 + mod(hash(i, seed + 1) * (y1 - y0) + t * vy * (.8 + hash(i, seed + 2) * .4), y1 - y0));
    const c = o.col ?? (hash(i, seed + 3) < .7 ? C.white : C.pale); fb.px(X, Y, c); if (big && hash(i, seed + 4) < big) { fb.px(X + 1, Y, c); fb.px(X, Y + 1, C.pale); } }
}

// —— os dois céus da janela: devolvem o índice para (u, v) em [-1, 1] ——
export function duskSky(u, v, t, X, Y) {   // crepúsculo de Eldoria: azul-noite em cima, violeta-rosado embaixo, estrelas
  const q = (v + 1) / 2, cols = [C.night, C.dnavy, C.navy, C.violet, C.rose]; const b = Math.min(3, Math.floor(q * 4)), f = q * 4 - b;
  let c = cols[bayer(X, Y) < f ? b + 1 : b];
  const s = hash(Math.floor(u * 40 + 99), Math.floor(v * 40 + 99), 5); if (q < .62 && s < .045) c = s < .012 && step(t + s * 50, 2) % 3 ? C.pale : C.white;
  return c;
}
export function bloodSky(u, v, t, X, Y) {   // o Avesso: céu de sangue escuro, sem estrelas, nuvens que correm para trás (Cap. 5)
  const q = (v + 1) / 2, n = vnoise(u * 3 - t * .6, 7) * .6 + vnoise(u * 7 + v * 3 + t * .4, 8) * .4;
  const cols = [C.ink, C.night, C.plum, C.dred, C.red], k = clamp(q * 3.2 + (n - .5) * 1.4, 0, 3.999), b = Math.floor(k), f = k - b;
  return cols[bayer(X, Y) < f ? b + 1 : b];
}

// —— a janela redonda de oito raios: (cx, cy) centro, r raio; sky(u,v,t,X,Y) → índice; o.sx = escorço horizontal (1 = de frente);
// o.split = fração 0..1 do diâmetro (da esquerda) onde o céu passa de skyA para o.skyB; o.hub = disco central de pedra ——
export function roundWindow(fb, cx, cy, r, t, sky, o = {}) {
  const sx = o.sx ?? 1, R = Math.ceil(r), skyB = o.skyB, split = o.split ?? 2, rim = Math.max(2, Math.round(r * .09)), hub = o.hub ?? Math.max(3, Math.round(r * .14));
  for (let y = -R; y <= R; y++) for (let x = -Math.ceil(R * sx); x <= Math.ceil(R * sx); x++) {
    const u = x / sx / r, v = y / r, d = Math.hypot(u, v) * r; if (d > r) continue; const X = cx + x, Y = cy + y;
    let c;
    if (d > r - rim) c = d > r - 1 ? C.ink : (u + v < 0 ? C.stoneL : C.stoneD);                       // aro de pedra
    else if (d < hub) c = d > hub - 1 ? C.ink : (u + v < 0 ? C.stoneL : C.stone);                      // cubo
    else { const a = Math.atan2(v, u), spoke = Math.abs(Math.sin(a * 4)) * d < 1.2;                   // oito raios
      if (spoke) c = d < hub + 2 || Math.abs(Math.sin(a * 4)) * d < .6 ? C.stone : C.stoneD;
      else c = (skyB && (u + 1) / 2 > split ? skyB : sky)(u, v, t, X, Y); }
    fb.px(X, Y, c);
  }
  if (skyB && split > 0 && split < 1) { const xs = Math.round(cx + (split * 2 - 1) * r * sx); for (let y = -R; y <= R; y++) if (Math.hypot((xs - cx) / sx, y) < r - rim) fb.px(xs, cy + y, step(t, 10) % 2 ? C.rose : C.pale); }   // a costura entre os céus
  if (o.frost !== false) frostTop(fb, cx - r * sx, cx + r * sx, cy - r, .8, 31);
}

// —— facho de luz vermelha da janela até o chão: quadrilátero (topo centrado em x0,y0 com meia-largura w0; base em x1,y1 com w1);
// xadrez 50 % com borda de 25 % (STYLE §2), por índice (LIGHT); k 0..1 = quanto já desceu ——
export function redShaft(fb, x0, y0, w0, x1, y1, w1, k = 1) {
  if (k <= 0) return; const yE = Math.round(lerp(y0, y1, k));
  for (let y = Math.round(y0); y <= yE; y++) { const q = (y - y0) / Math.max(1, y1 - y0), cx = lerp(x0, x1, q), w = lerp(w0, w1, q);
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) { const e = Math.abs(x - cx) / w; const on = e < .75 ? (x + y) % 2 === 0 : (x % 2 === 0 && y % 2 === 0);
      if (!on) continue; const c = fb.get(x, y); if (c === T || c >= 38 && c <= 41) continue; fb.px(x, y, LIGHT[c]); } }
}

// —— o raio de Ignira (ouro protegido: é a luz dela) de (x0,y0) a (x1,y1); w meia-largura; k 0..1 de avanço ——
export function goldBeam(fb, x0, y0, x1, y1, w, t, k = 1) {
  if (k <= 0) return; const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) * k)), ux = (x1 - x0) / Math.hypot(x1 - x0, y1 - y0), uy = (y1 - y0) / Math.hypot(x1 - x0, y1 - y0), fr = step(t, 15);
  for (let s = 0; s <= n; s++) { const X = x0 + ux * s, Y = y0 + uy * s, ww = w * (.8 + .2 * Math.sin(s * .5 - fr * 1.3));
    for (let i = -Math.ceil(ww) - 1; i <= Math.ceil(ww) + 1; i++) { const px = X - uy * i, py = Y + ux * i, a = Math.abs(i) / ww;
      if (a > 1.25) continue; if (a > 1 && bayer(Math.round(px), Math.round(py)) > .5) continue;
      fb.px(px, py, a < .35 ? C.goldW : a < .7 ? C.goldL : a <= 1 ? C.gold : C.goldD); } }
  fb.glow(x0 + ux * n, y0 + uy * n, 2, 7, LIGHT);
}
// —— o leque refletido: raios do ponto (ox, oy) entre os ângulos a0 e a1 (rad), comprimento len; k 0..1 abre o leque; sweep = varredura ——
export function goldFan(fb, ox, oy, a0, a1, len, k, t, rays = 7) {
  if (k <= 0) return; const fr = step(t, 15);
  for (let r = 0; r < rays; r++) { const a = lerp(a0, a1, rays === 1 ? .5 : r / (rays - 1)), L = len * clamp(k * 1.4 - r * .05, 0, 1) * (.85 + .15 * hash(r, fr));
    const ux = Math.cos(a), uy = Math.sin(a);
    for (let s = 2; s < L; s++) { const X = Math.round(ox + ux * s), Y = Math.round(oy + uy * s), q = s / len;
      fb.px(X, Y, q < .3 ? C.goldW : q < .7 ? C.goldL : C.gold); if (q < .5) fb.px(X, Y + 1, C.gold); else if (bayer(X, Y) < .5) fb.px(X, Y + 1, C.goldD); } }
  fb.glow(ox, oy, 3, 10 * k, LIGHT, LIGHT);
}
// faíscas de ouro caindo (depois do desfazer): n faíscas a partir de (x, y) desde t0
export function goldSparks(fb, x, y, t, t0, n = 16, spread = 30) {
  const e = t - t0; if (e < 0 || e > 2.4) return;
  for (let i = 0; i < n; i++) { const vx = (hash(i, 61) - .5) * spread, vy = -10 - hash(i, 62) * 18, X = Math.round(x + vx * e), Y = Math.round(y + vy * e + 14 * e * e);
    if (hash(i, Math.floor(e * 10)) < e / 2.6) continue; fb.px(X, Y, e < .8 ? C.goldL : C.gold); }
}

// —— o sinal dos guardiões gravado no piso: anel de 8 raios com a chama no centro (mesma leitura do sunRing de pedra), achatado por sy ——
export function floorSign(fb, cx, cy, r, sy = 1, o = {}) {
  const R = Math.ceil(r * 1.8);
  for (let y = -Math.ceil(R * sy); y <= Math.ceil(R * sy); y++) for (let x = -R; x <= R; x++) {
    const u = x, v = y / sy, d = Math.hypot(u, v), a = Math.atan2(v, u);
    const ring = Math.abs(d - r) < Math.max(1, r * .07), ray = d > r * 1.12 && d < r * (1.78 - .45 * Math.abs(Math.sin(a * 4)) ** .3) && Math.cos(a * 8) > .86;
    if (!ring && !ray) continue; const X = cx + x, Y = cy + y; const c = fb.get(X, Y); if (c === T) continue;
    fb.px(X, Y, (u + v) < 0 ? C.stoneD : C.slate); fb.px(X + 1, Y + 1, C.white);
  }
  if (o.flame !== false && o.small) { for (const [i, j] of [[0, -2], [-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1]]) fb.px(cx + i, cy + j, j < 0 && i === 0 ? C.stoneD : C.slate); return; }
  if (o.flame !== false) { const k = Math.max(1, Math.round(r / 14)); const F = ['...#...', '..###..', '.##.##.', '.#...#.', '##...##', '.#####.'];
    F.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') fb.rect(cx + (i - 3) * k, cy + Math.round((j - 3) * k * sy) - Math.round(r * .55 * sy), k, Math.max(1, Math.round(k * sy)), C.stoneD); })); }
}

// —— menu da escolha: dois itens lado a lado; pos 0 (primeiro) .. 1 (segundo); o cursor pode parar no meio (hesitação) ——
export function choiceMenu(fb, t, x, y, w, items, pos, o = {}) {
  const h = 21; frame(fb, x, y, w, h);
  const cxs = items.map((s, i) => Math.round(x + w * (i + .5) / items.length));
  items.forEach((s, i) => text(fb, s, Math.round(cxs[i] - measure(s) / 2 + 4), y + 7, o.dim === i ? C.steel : C.white, C.ink));
  if (pos !== null) { const p0 = cxs[0] - measure(items[0]) / 2 - 7, p1 = cxs[1] - measure(items[1]) / 2 - 7, gap = Math.round((cxs[0] + measure(items[0]) / 2 + 4 + cxs[1] - measure(items[1]) / 2 + 4) / 2 - 5);   // no meio, a mão fica no vão entre as palavras
    const hx = Math.round(pos <= .5 ? lerp(p0, gap, pos * 2) : lerp(gap, p1, pos * 2 - 1)); cursor(fb, hx + (o.bob === false ? 0 : step(t, 4) % 2), y + 7); }
  return h;
}

// —— expressões novas (objetos de expressão do retrato da série; o rig não muda) ——
export const EXPR9 = { duvida: { brow: -.45, eye: .8, mouth: 'flat' }, dor: { brow: -.6, eye: .55, mouth: 'grit' }, espanto: { brow: -.5, eye: 1, wide: 1, mouth: 'o' } };
