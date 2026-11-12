// world.js — cenários do Capítulo 10 (composição própria). Identidade do Santuário vinda dos Caps. 1 e 9 (janela redonda de oito raios,
// colunas de pedra clara, braseiro de pedra branca em três degraus, o grande sinal dos guardiões gravado no piso), vista por ângulos novos:
// o contraplano de frente para Kael, o salão de lado ao pé dos degraus, o close de Ignira diante da janela, o anel visto de cima, a parede
// alta até a janela, o geral elevado com o anel em perspectiva, a boca do braseiro, a janela em contra-plongée e o amanhecer no patamar.
import { FB, W, H, T, C, LIGHT, DARK, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step } from './serie/px.js';
import { brazier, steps3, frostTop, icicles, snow, duskSky, bloodSky, roundWindow, floorSign } from './serie/santuario.js';
import { dawnSky } from './serie/desfecho.js';

const CACHE = {};
export function once(key, w, h, fn) { if (!CACHE[key]) { const f = new FB(w, h); fn(f); CACHE[key] = f; } return CACHE[key]; }
export function layer(fb, src, ox, oy) {   // copia um buffer grande deslocado (câmera em pixels inteiros)
  ox = Math.round(ox); oy = Math.round(oy);
  for (let y = 0; y < H; y++) { const sy = y + oy; if (sy < 0 || sy >= src.h) continue;
    for (let x = 0; x < W; x++) { const sx = x + ox; if (sx < 0 || sx >= src.w) continue; const c = src.d[sy * src.w + sx]; if (c !== T) fb.d[y * W + x] = c; } }
}
const n2 = (x, y, s = 0) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(hash(xi, yi, s), hash(xi + 1, yi, s), u), lerp(hash(xi, yi + 1, s), hash(xi + 1, yi + 1, s), u), v); };
// blocos de pedra em fiadas (cols = [junta, escuro, médio, claro])
function blocks(f, x0, y0, w, h, cols, bw, bh, seed) {
  for (let y = y0; y < y0 + h; y++) { const row = Math.floor((y - y0) / bh), off = (row * 7) % bw;
    for (let x = x0; x < x0 + w; x++) { const lx = mod(x - x0 + off, bw), ly = mod(y - y0, bh), id = Math.floor((x - x0 + off) / bw);
      let c = lx === 0 || ly === 0 ? cols[0] : ly === 1 || lx === 1 ? cols[3] : hash(id, row, seed) < .28 ? cols[1] : cols[2];
      if (c !== cols[0] && hash(x, y, seed + 5) < .03) c = cols[1]; f.px(x, y, c); } }
}
// coluna de pedra clara (luz do alto à esquerda), com geada no capitel
function pillar(f, cx, y0, y1, hw, o = {}) {
  for (let y = y0; y < y1; y++) for (let x = -hw; x <= hw; x++) { const u = x / hw; f.px(cx + x, y, Math.abs(x) === hw ? C.ink : u < -.5 ? C.white : u < .05 ? C.stoneL : u < .6 ? C.stone : C.stoneD); }
  for (const [y, dw] of [[y0, 2], [y0 + 1, 3], [y0 + 2, 2], [y1 - 3, 2], [y1 - 2, 3], [y1 - 1, 3]]) for (let x = -hw - dw; x <= hw + dw; x++) f.px(cx + x, y, Math.abs(x) === hw + dw ? C.ink : x < 0 ? C.white : C.stone);
  if (o.sign) floorSign(f, cx, o.sign, Math.min(4, hw * .55), 1, { small: true });
  if (o.frost !== false) { frostTop(f, cx - hw - 3, cx + hw + 3, y0, 1, cx + 7); icicles(f, cx - hw - 2, cx + hw + 2, y0 + 3, 5, cx + 11); }
}
// piso de lajes em perspectiva (de y0 até y1), fuga em cx
function slabs(f, y0, y1, cx, seed, o = {}) {
  for (let y = y0; y < y1; y++) { const z = (y - y0 + 4) / (y1 - y0), rowH = Math.max(2, Math.round(2 + z * 11));
    for (let x = 0; x < f.w; x++) { const cw = 10 + z * 30, col = Math.floor((x - cx) / cw + 100), row = Math.floor((y - y0) / rowH);
      const joint = (y - y0) % rowH === 0 || mod(x - cx, cw) < 1;
      let c = joint ? C.stoneD : (col + row) % 2 ? C.stone : C.stoneL; if (!joint && n2(x * .09, y * .12, seed) > .72) c = bayer(x, y) < .5 ? C.stoneL : C.white; f.px(x, y, c); } }
  if (o.frost) for (let x = 0; x < f.w; x++) for (let j = 0; j < 3; j++) if (bayer(x, y0 + j) < (1 - j / 3) * .7) f.px(x, y0 + j, C.pale);
}
const vaultShade = (f, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < f.w; x++) if (bayer(x, y) < 1 - y / h) { const c = f.get(x, y); if (c !== T) f.px(x, y, DARK[DARK[c]]); } };

// ================= 1–2. contraplano: de frente para Kael no patamar do braseiro; atrás dele, a passagem escura para a colunata =================
export const FRONT = { floor: 176, kael: 80, braz: [128, 188], split: 82 };
export function hallFront(fb, t) {
  const B = once('front', W, H, f => {
    blocks(f, 0, 0, W, 150, [C.stoneD, C.stone, C.stoneL, C.white], 15, 8, 3); vaultShade(f, 40);
    // a passagem em arco (escura), com colunas da colunata ao longe
    for (let y = 56; y < 150; y++) for (let x = 64; x <= 116; x++) { const inArch = y > 82 || Math.hypot(x - 90, y - 82) < 26; if (!inArch) continue;
      const e = Math.abs(x - 90) > 24 || (y <= 82 && Math.hypot(x - 90, y - 82) > 24); f.px(x, y, e ? C.ink : bayer(x, y) < (y - 60) / 200 ? C.night : C.ink); }
    for (const cx of [76, 90, 104]) for (let y = 92; y < 150; y++) { const k = (cx - 90) / 14; f.px(cx + Math.round(k * (150 - y) * .05), y, y % 5 ? C.slate : C.dnavy); }
    pillar(f, 22, 8, 150, 8, { sign: 92 }); pillar(f, 158, 8, 150, 8, { sign: 92 });
    // os degraus descendo para longe (atrás de Kael) e o piso
    slabs(f, 150, H, 90, 5);
    for (let k = 0; k < 3; k++) { const y = 150 + k * 6, hw = 46 + k * 12; f.rect(90 - hw, y, hw * 2, 6, k % 2 ? C.stone : C.stoneL); f.hline(90 - hw, 90 + hw, y, C.white); f.hline(90 - hw, 90 + hw, y + 5, C.ink); }
    for (let y = 168; y < H; y++) for (let x = 0; x < W; x++) if ((x + y) % 2 === 0 && y < 172) f.px(x, y, C.white);   // a borda do patamar
    frostTop(f, 0, W, 150, 1, 9);
  });
  layer(fb, B, 0, 0);
}
export function frontBrazier(fb, t) { const [x, y] = FRONT.braz; return brazier(fb, x, y, .82, { frost: 1 }); }

// ================= 3. o salão de lado, ao pé dos degraus (pan →): Iros, Thessa e Nara diante de Kael no degrau =================
export const SIDE = { w: 320, floor: 182, stairs: 252, braz: 296, split: 214 };
export function hallSide(fb, t, camX) {
  const B = once('side', SIDE.w, H, f => {
    blocks(f, 0, 0, SIDE.w, SIDE.floor, [C.stoneD, C.stone, C.stoneL, C.white], 17, 9, 7); vaultShade(f, 34);
    for (const cx of [36, 136, 236]) pillar(f, cx, 30, SIDE.floor, 7, { sign: 118 });
    slabs(f, SIDE.floor, H, 160, 8, { frost: true });
    // os três degraus de lado, subindo para a direita
    for (let k = 0; k < 3; k++) { const x0 = SIDE.stairs + k * 13, y = SIDE.floor - (k + 1) * 6; f.rect(x0, y, SIDE.w - x0, 6, k % 2 ? C.stone : C.stoneL); f.hline(x0, SIDE.w, y, C.white); f.vline(x0, y, y + 5, C.ink); f.hline(x0, SIDE.w, y + 5, C.stoneD); frostTop(f, x0, SIDE.w, y, .8, k + 3); }
  });
  layer(fb, B, camX, 0);
  return brazier(fb, SIDE.braz - camX, SIDE.floor - 18, .6, { frost: 1 });
}

// ================= 4. close: Ignira erguida diante da janela dividida =================
export const CLOSE = { h: 420, win: [90, 132, 82], guard: 250 };
export function closeWindow(fb, t, camY) {
  const B = once('close', W, CLOSE.h, f => { blocks(f, 0, 0, W, CLOSE.h, [C.ink, C.slate, C.stoneD, C.stone], 22, 12, 21); for (let y = 0; y < CLOSE.h; y++) for (let x = 0; x < W; x++) if (bayer(x, y) < .55) f.px(x, y, DARK[f.get(x, y)]); });
  layer(fb, B, 0, camY);
  const [wx, wy, wr] = CLOSE.win; roundWindow(fb, wx, wy - camY, wr, t, duskSky, { skyB: bloodSky, split: .5, frost: false });
}

// ================= 6. o anel visto de cima: o braseiro no centro do grande sinal gravado =================
export const TOPV = { c: [90, 126], r: 56 };
export function ringTop(fb, t, o = {}) {
  const B = once('top', W, H, f => {
    const [cx, cy] = TOPV.c; f.rect(0, 0, W, H, C.stoneD);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx), ring = Math.floor(r / 15), nseg = 8 + ring * 4, sg = (a + Math.PI) / (Math.PI * 2) * nseg;
      const joint = mod(r, 15) < 1 || mod(sg, 1) < .025 * (1 + 3 / Math.max(1, ring)); let c = joint ? C.stoneD : (ring + Math.floor(sg)) % 2 ? C.stone : C.stoneL;
      if (!joint && n2(x * .08, y * .08, 4) > .72) c = bayer(x, y) < .5 ? C.pale : C.white; f.px(x, y, c); }
    floorSign(f, cx, cy, TOPV.r, 1, { flame: false });
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8, x = Math.round(cx + Math.cos(a) * 126), y = Math.round(cy + Math.sin(a) * 126);
      f.disc(x + 3, y + 3, 10, C.slate); f.disc(x, y, 10, C.ink); f.disc(x, y, 9, C.stone); f.disc(x - 1, y - 1, 6, C.stoneL); f.disc(x - 3, y - 3, 2, C.white); }
    for (const [r, c] of [[34, C.stone], [28, C.stoneL], [22, C.white]]) { f.disc(cx + 1, cy + 2, r, C.stoneD); f.disc(cx, cy, r, c); f.disc(cx, cy, r - 1, c); }
    f.disc(cx, cy, 16, C.ink); f.disc(cx, cy, 15, C.white); f.disc(cx, cy, 13, C.stoneL);
    for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++) if (x * x + y * y <= 132) f.px(cx + x, cy + y, hash(cx + x, cy + y, 9) < .3 ? C.silver : (x + y) < 0 ? C.slate : C.steel);
    frostTop(f, cx - 16, cx + 16, cy - 16, 1, 2);
  });
  layer(fb, B, 0, 0);
}

// ================= 7. a parede alta: o braseiro embaixo, a janela no alto (inclinação ↑) =================
export const TALL = { h: 560, win: [90, 86, 60], floor: 520, braz: 104 };
export function tallWall(fb, t, camY, sky, o = {}) {
  const B = once('tall', W, TALL.h, f => {
    blocks(f, 0, 0, W, TALL.floor, [C.stoneD, C.stone, C.stoneL, C.white], 16, 9, 13); vaultShade(f, 24);
    for (const cx of [14, 166]) pillar(f, cx, 20, TALL.floor, 8, { sign: 300 });
    slabs(f, TALL.floor, TALL.h, 90, 3, { frost: true });
  });
  layer(fb, B, 0, camY);
  const [wx, wy, wr] = TALL.win; roundWindow(fb, wx, wy - camY, wr, t, o.skyA || duskSky, { skyB: o.skyB, split: o.split ?? 2, frost: o.frost ?? true });
  steps3(fb, TALL.braz, TALL.floor - camY, 42);
  return brazier(fb, TALL.braz, TALL.floor - 15 - camY, .8, { frost: o.frost === false ? 0 : 1 });
}

// ================= 8 e 10. o geral elevado: o anel em perspectiva, o braseiro nos degraus, a janela no alto =================
export const WIDE = { win: [90, 50, 30], back: 116, c: [90, 158], r: 74, sy: .34, step: 160, braz: [90, 145] };
export function hallWide(fb, t, sky, o = {}) {
  const B = once('wide', W, H, f => {
    slabs(f, WIDE.back, H, 90, 12, { frost: true });
    const [cx, cy] = WIDE.c; floorSign(f, cx, cy, WIDE.r, WIDE.sy, { flame: false });
    blocks(f, 0, 0, W, WIDE.back, [C.stoneD, C.stone, C.stoneL, C.white], 14, 8, 17); vaultShade(f, 22);   // a parede cobre os raios que passariam do piso
    for (const cx2 of [12, 46, 134, 168]) pillar(f, cx2, 14, WIDE.back, 5, { sign: 86 });
    frostTop(f, 0, W, WIDE.back, 1, 4);
  });
  layer(fb, B, 0, 0);
  if (o.thaw) for (let y = WIDE.back; y < WIDE.back + 4; y++) for (let x = 0; x < W; x++) if (fb.get(x, y) === C.pale && bayer(x, y) < o.thaw) fb.px(x, y, C.stoneL);   // a geada recua
  const [wx, wy, wr] = WIDE.win; roundWindow(fb, wx, wy, wr, t, sky, { skyB: o.skyB, split: o.split ?? 2, frost: !o.thaw });
}
export function wideBrazier(fb, t, o = {}) { steps3(fb, WIDE.c[0], WIDE.step, 30, { k: .9, frost: !o.thaw }); return brazier(fb, WIDE.braz[0], WIDE.braz[1], .64, { frost: o.thaw ? 0 : 1 }); }

// ================= 9. a boca do braseiro de perto (a cinza fria) =================
export const MOUTH = { c: [124, 152], rx: 62, ry: 14 };
export function brazierMouth(fb, t, camX, o = {}) {
  const B = once('mouth', 240, H, f => {
    blocks(f, 0, 0, 240, H, [C.ink, C.slate, C.stoneD, C.stone], 20, 11, 33); for (let y = 0; y < H; y++) for (let x = 0; x < 240; x++) if (bayer(x, y) < .5) f.px(x, y, DARK[f.get(x, y)]);
    const [cx, cy] = MOUTH.c, rx = MOUTH.rx, ry = MOUTH.ry;
    for (let y = cy; y < H; y++) { const v = (y - cy) / (H - cy), hw = rx * (1 - v * .55) + 2; for (let x = -hw; x <= hw; x++) { const u = x / hw; f.px(cx + x, y, Math.abs(x) > hw - 1 ? C.ink : u < -.4 ? C.white : u < .3 ? C.stoneL : C.stone); } }
    for (let y = -ry - 3; y <= ry + 3; y++) for (let x = -rx - 3; x <= rx + 3; x++) { const e = (x * x) / ((rx + 3) ** 2) + (y * y) / ((ry + 3) ** 2), i = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (e > 1) continue;
      f.px(cx + x, cy + y, i > 1 ? (y < 0 ? C.white : C.stoneL) : i > .86 ? C.ink : hash(cx + x, cy + y, 4) < .28 ? C.silver : y < 0 ? C.slate : C.steel); }
    frostTop(f, cx - rx - 3, cx + rx + 3, cy - ry - 3, 1.6, 6);
  });
  layer(fb, B, camX, 0);
}

// ================= 11. a janela em contra-plongée; embaixo, o piso com o anel (inclinação ↓) =================
export const UPW = { h: 460, win: [90, 132, 60], floor: 236 };
export function windowUp(fb, t, camY, sky, o = {}) {
  const B = once('upw', W, UPW.h, f => {
    f.rect(0, 0, W, UPW.floor, C.stoneD);
    for (let y = 0; y < UPW.floor; y++) for (let x = 0; x < W; x++) { const a = Math.atan2(y - 132, x - 90), r = Math.hypot(x - 90, y - 132); const rib = Math.abs(Math.sin(a * 5)) < .05 + 2.2 / Math.max(10, r);
      f.px(x, y, rib ? C.stone : Math.floor(r / 16) % 2 ? C.stoneD : C.slate); }
    slabs(f, UPW.floor, UPW.h, 90, 23);
  });
  layer(fb, B, 0, camY);
  const [wx, wy, wr] = UPW.win; roundWindow(fb, wx, wy - camY, wr, t, sky, { skyB: o.skyB, split: o.split ?? 2, frost: o.frost ?? true });
}

// ================= 12. o amanhecer: o patamar nevado da escadaria e as montanhas do norte =================
export function dawnLedge(fb, t, q, o = {}) {
  const r = dawnSky(fb, 0, 168, q, t, { sx: 118 });
  const far = once('peaksFar', W, 120, f => { for (let x = 0; x < W; x++) { const h = 30 + Math.round(Math.abs(Math.sin(x / 23 + 1)) * 26 + vnoise(x / 9, 2) * 10);
    for (let y = 120 - h; y < 120; y++) { const v = (y - 120 + h) / h; f.px(x, y, v < .2 ? (bayer(x, y) < .6 ? C.pale : C.silver) : bayer(x, y) < v * .7 ? C.slate : C.steel); } } });
  const near = once('peaksNear', W, 90, f => { for (let x = 0; x < W; x++) { const h = 10 + Math.round(Math.abs(Math.sin(x / 37 + 2.4)) * 22 + vnoise(x / 7, 6) * 6);
    for (let y = 90 - h; y < 90; y++) { const v = (y - 90 + h) / h; f.px(x, y, v < .14 ? C.white : (x / 7 + y / 3) % 6 < 1 ? C.silver : bayer(x, y) < v ? C.slate : C.steel); } } });
  layer(fb, far, 0, -80); layer(fb, near, 0, -110);
  // o patamar nevado (a borda de cima da escadaria escavada), em primeiro plano
  for (let y = 186; y < H; y++) for (let x = 0; x < W; x++) { const e = y < 188 + Math.round(vnoise(x / 8, 3) * 2); f2(fb, x, y, e ? C.white : n2(x * .25, y * .3, 7) > .66 ? C.pale : C.white); }
  for (let x = 0; x < W; x++) if (bayer(x, 190) < .5) fb.px(x, 191, C.pale);
  // a borda de rocha branca do patamar (pedras com neve), em primeiro plano
  for (let k = 0; k < 14; k++) { const x = Math.round(hash(k, 51) * 180), y = 214 + Math.round(hash(k, 52) * 90), r = 4 + Math.round(hash(k, 53) * 7);
    fb.disc(x + 1, y + 2, r, C.stoneD); fb.disc(x, y, r, C.stone); fb.disc(x - 1, y - 1, r - 2, C.stoneL); for (let q = -r; q <= r; q++) if (bayer(x + q, y - r) < .7) { fb.px(x + q, y - r + 1, C.white); fb.px(x + q, y - r + 2, C.pale); } }
  snow(fb, t, 10, -8, 6, 41, { y1: 186, col: C.white });
  return r;
}
const f2 = (fb, x, y, c) => fb.px(x, y, c);
// o close do amanhecer: só o céu clareando (atrás das mãos de Kael)
export function dawnClose(fb, t, q) { dawnSky(fb, 0, H, q, t, { sx: 150 }); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x, y) < .5) { const c = fb.get(x, y); fb.px(x, y, DARK[c]); } }
