// Cenas 5–6 — o Farol da Ponta (torre de 7 faixas, porta de ferro, ponto de salvar) em duas versões do mesmo quadro:
// `dawn:false` é a noite; `dawn:true` é a manhã das 05:52 (céu em degradê, sol listrado no horizonte, mar claro). A cena 6 mistura as duas por uma varredura Bayer.
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';

export const GROUND = 470, TOP_Y = 150, SAVE = { x: 132, wy: 468 };       // chão e ponto de salvar no mundo (wy)
export const betoY = camY => GROUND - camY;                                // linha do chão na tela

function sunDisc(fb, cx, cy, r) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) { const stripe = y > r * .1 && ((y + r) % 5) > 2; if (!stripe) fb.px(cx + x, cy + y, y < -r * .4 ? C.yellow : y < r * .3 ? C.gold : C.amber); }
}

export function drawFarol3(fb, camY, t, o) {
  const sy = wy => wy - camY, dawn = !!o.dawn, hz = sy(430);
  if (dawn) {
    fb.vgrad(0, 0, 180, Math.max(8, hz), [C.blue, C.sky, C.sky, C.silver, C.sand, C.yellow]);
    // nuvens claras em faixas
    for (let i = 0; i < 4; i++) { const y = sy(200 + i * 60); fb.rect(mod(i * 66 + t * 3, 250) - 40, y, 48, 4, C.white); fb.rect(mod(i * 66 + t * 3, 250) - 38, y + 4, 40, 2, C.silver); }
    if (hz > 20) sunDisc(fb, 128, hz - 2, 18);
    fb.rect(0, hz, 180, 320, C.sky); fb.dith(0, hz, 180, 40, C.blue, C.sky, 8);
    for (let k = 0; k < 40; k++) { const wy = 440 + k * 3; const x = (k * 37 + Math.floor(t * 10) * (k & 1 ? 1 : -1)) % 180; fb.hl(mod(x, 180), sy(wy), 4 + (k % 3), k % 2 ? C.white : C.silver); }
    if (hz > 20) for (let y = 0; y < 26; y++) { const k = y / 26, hw = Math.round(14 * (1 - k)) + 2; for (let x = 128 - hw; x < 128 + hw; x++) if (bayer(x, hz + 2 + y) < 6 * (1 - k) && (x + y + Math.floor(t * 6)) % 2 === 0) fb.px(x, hz + 2 + y, C.yellow); }
  } else {
    fb.vgrad(0, 0, 180, 320, [C.ink, C.night, C.nslate, C.blue, C.blue]);
    const r = mulberry(8); for (let i = 0; i < 60; i++) { const x = Math.floor(r() * 180), wy = Math.floor(r() * 420); const y = sy(wy); if (y >= 0 && y < 200 && (i + Math.floor(t * 2)) % 7) fb.px(x, y, i % 4 ? C.silver : C.white); }
    for (let i = 0; i < 4; i++) { const y = sy(180 + i * 70); fb.rect(mod(i * 70 + t * 3, 240) - 40, y, 50, 4, C.nslate); }
    fb.rect(0, hz, 180, 400, C.nslate); fb.dith(0, hz, 180, 30, C.night, C.nslate, 7);
    for (let k = 0; k < 40; k++) { const wy = 440 + k * 3; const x = (k * 37 + Math.floor(t * 10) * (k & 1 ? 1 : -1)) % 180; fb.hl(mod(x, 180), sy(wy), 4 + (k % 3), k % 2 ? C.slate : C.steel); }
  }
  // rochedo / base
  fb.ell(90, sy(478), 90, 18, C.dbrown); fb.rect(0, sy(470), 180, 260, C.dbrown); fb.dith(0, sy(500), 180, 40, C.ink, C.dbrown, 4); fb.dith(0, sy(470), 180, 8, C.brown, C.dbrown, 6);
  // pedras e espuma na base do rochedo
  { const rr = mulberry(77); for (let i = 0; i < 52; i++) { const x = Math.floor(rr() * 180), wy = 480 + Math.floor(rr() * 130), w2 = 3 + Math.floor(rr() * 6); fb.rect(x, sy(wy), w2, 2 + (i & 1), i % 3 ? C.ink : (dawn ? C.clay : C.brown)); if (i % 4 === 0) fb.hl(x, sy(wy) - 1, w2 - 1, dawn ? C.tan : C.slate); }
    for (let x = 0; x < 180; x++) if (((x * 3 + Math.floor(t * 6)) % 11) < 3) fb.px(x, sy(469), dawn ? C.white : C.silver); }
  // torre cônica listrada (7 faixas)
  const botY = 470;
  for (let wy = TOP_Y; wy < botY; wy++) { const k = (wy - TOP_Y) / (botY - TOP_Y); const hw = Math.round(11 + 13 * k); const band = Math.floor((wy - TOP_Y) / ((botY - TOP_Y) / 7)); const col = band % 2 ? C.red : C.white;
    fb.hl(90 - hw, sy(wy), hw * 2, col); fb.hl(90 + hw - 4, sy(wy), 4, band % 2 ? C.crimson : C.silver); fb.px(90 - hw, sy(wy), C.ink); fb.px(90 + hw - 1, sy(wy), C.ink); }
  // varanda e lanterna (acesa à noite, apagada de manhã)
  fb.rect(70, sy(142), 40, 8, C.slate); fb.rect(68, sy(142), 44, 2, C.steel); for (let i = 0; i < 44; i += 5) fb.rect(68 + i, sy(132), 1, 10, C.slate);
  fb.rect(78, sy(116), 24, 26, C.ink); fb.rect(80, sy(118), 20, 22, dawn ? C.silver : C.yellow); fb.rect(88, sy(118), 4, 22, C.white); fb.rect(78, sy(112), 24, 4, C.red); fb.tri(78, sy(112), 102, sy(112), 90, sy(100), C.slate);
  fb.rect(88, sy(96), 4, 4, C.silver);
  if (!dawn) { // feixe giratório (dither) a partir da lanterna
    const ang = t * 1.1, dir = Math.cos(ang) > 0 ? 1 : -1, w = Math.abs(Math.cos(ang));
    for (let k = 0; k < 100; k++) for (let j = -Math.round(1 + k * .14); j <= Math.round(1 + k * .14); j++) { const x = 90 + dir * Math.round(k * (.4 + .6 * w)), y = sy(128) + j; if (bayer(x, y) < 5 - k / 25) { const g = fb.get(x, y); const up = { [C.nslate]: C.slate, [C.night]: C.nslate, [C.ink]: C.night, [C.blue]: C.sky }[g]; if (up != null) fb.px(x, y, up); } }
  }
  // porta de ferro no pé da torre
  const dx = 90, dyy = sy(470);
  fb.rect(dx - 10, dyy - 34, 20, 34, C.ink); fb.rect(dx - 9, dyy - 33, 18, 33, C.slate); fb.rect(dx - 7, dyy - 31, 6, 14, C.nslate); fb.rect(dx + 1, dyy - 31, 6, 14, C.nslate); fb.rect(dx - 7, dyy - 15, 6, 14, C.nslate); fb.rect(dx + 1, dyy - 15, 6, 14, C.nslate);
  for (let i = 0; i < 4; i++) { fb.px(dx - 8, dyy - 30 + i * 8, C.steel); fb.px(dx + 7, dyy - 30 + i * 8, C.steel); } fb.rect(dx - 1, dyy - 18, 2, 6, C.gold);
  if (o.lut) applyLUT(fb, 0, 0, 180, 320, o.lut);
}

// ponto de salvar: cartucho dourado giratório (8 quadros por 90°) com halo Bayer; `glow` 0..3
export function saveSpot(fb, x, y, t, glow = 1) {
  const f = Math.floor(t * 7.5) % 8, ang = f / 8 * Math.PI / 2 + (Math.floor(t * 7.5 / 8) % 4) * Math.PI / 2;
  const a = Math.abs(Math.cos(ang)), b = Math.abs(Math.sin(ang));
  const wF = Math.max(1, Math.round(14 * a)), wS = Math.round(5 * b), h = 18;
  for (let k = 0; k < 3; k++) for (let j = -18 - k * 4; j <= 18 + k * 4; j++) for (let i = -18 - k * 4; i <= 18 + k * 4; i++) if (i * i + j * j <= (18 + k * 4) ** 2 && bayer(x + i, y + j) < [3, 2, 1][k] * glow) fb.px(x + i, y + j - 4, k ? C.yellow : C.gold);
  const x0 = x - ((wF + wS) >> 1);
  fb.rect(x0 - 1, y - 14, wF + wS + 2, h + 2, C.ink);
  fb.rect(x0, y - 13, wF, h, C.gold); fb.rect(x0, y - 13, wF, 2, C.yellow);
  if (wF > 6) { fb.rect(x0 + 2, y - 9, wF - 4, 7, C.sand); fb.rect(x0 + 3, y - 8, Math.max(1, wF - 7), 1, C.ink); fb.px(x0 + wF - 3, y - 6, C.coral); fb.rect(x0 + 2, y + 1, wF - 4, 3, C.amber); }
  if (wS > 0) fb.rect(x0 + wF, y - 12, wS, h - 2, C.amber);
  fb.rect(x - 9, y + 6, 18, 3, C.silver); fb.rect(x - 7, y + 9, 14, 3, C.steel); fb.rect(x - 9, y + 6, 18, 1, C.white);
}

// Beto ao lado do ponto de salvar (de lado, voltado para a direita); hop = deslocamento vertical (acting de 16 bits)
export function betoAt(fb, x, feetY, t, o = {}) {
  const hop = o.hop ? -Math.round(Math.sin(Math.min(1, o.hop) * Math.PI) * 4) : 0;
  fb.blit(person('beto', { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), x - 21, feetY - 44 + hop, false, o.lut);
}
