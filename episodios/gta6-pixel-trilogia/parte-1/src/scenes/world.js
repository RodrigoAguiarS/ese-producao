// Cenários de rua de Porto Coral: rolagem lateral (cena 4), quiosque (5), píer (6) e farol (7). Camada de mundo + LUT por cena.
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT, sprite, outlined } from '../shared/px.js';
import { person, car, palm } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };

const SKYS = { dia: [C.blue, C.sky, C.sky, C.silver], tarde: [C.sky, C.sky, C.silver, C.sand], poente: [C.plum, C.magenta, C.coral2 === 99 ? 0 : C.orange, C.amber] };
function sky(fb, y0, y1, mode = 'dia') { fb.vgrad(0, y0, 180, y1 - y0, SKYS[mode]); }
function sun(fb, cx, cy, r) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r) { const stripe = y > r * .15 && ((y + r) % 5) > 2; if (!stripe) fb.px(cx + x, cy + y, y < -r * .4 ? C.yellow : y < r * .3 ? C.gold : C.amber); }
}
function cloud(fb, x, y, w, c1 = C.white, c2 = C.silver) { fb.rect(x + 3, y + 3, w - 6, 3, c1); fb.rect(x, y + 5, w, 3, c1); fb.rect(x + 6, y, w - 14, 4, c1); fb.rect(x + 1, y + 7, w - 2, 1, c2); fb.rect(x + 4, y + 2, 5, 3, c1); }
function sea(fb, y0, y1, t) {
  for (let y = y0; y < y1; y++) { const k = (y - y0) / (y1 - y0);
    for (let x = 0; x < 180; x++) { let c = k < .25 ? C.sky : k < .65 ? (bayer(x, y) < 8 ? C.sky : C.blue) : C.blue;
      if (((x * 2 + y * 5 + Math.floor(t * 6) * (y & 1 ? 2 : -2)) & 31) === 0 && k > .1) c = C.white;
      if (k < .25 && bayer(x, y) < 3) c = C.silver; fb.px(x, y, c); } }
}

// ---------- CENA 4: direção em rolagem lateral ----------
export function drawDrive(fb, t, o) {
  const s = o.scroll, L = o.lut;
  sky(fb, 0, 100, o.sky || 'dia'); sun(fb, 128, 94, 24);
  cloud(fb, mod(40 - s * .08, 240) - 30, 62, 34); cloud(fb, mod(150 - s * .1, 240) - 30, 84, 26, C.white, C.silver); cloud(fb, mod(-20 - s * .06, 240) - 30, 74, 22);
  sea(fb, 100, 134, t);
  // skyline ao longe (k .2)
  const sk = Math.floor(s * .2); for (let i = -2; i < 14; i++) { const x = i * 16 - mod(sk, 16), h = 8 + hash(i + Math.floor(sk / 16), 3) * 14; fb.rect(x, 100 - h, 11, h, C.plum); fb.rect(x + 1, 100 - h, 9, 1, C.magenta); for (let k = 0; k < 3; k++) fb.px(x + 3 + (k & 1) * 3, 100 - h + 3 + k * 4, C.yellow); }
  // praia com guarda-sóis e quiosques (k .5)
  fb.rect(0, 134, 180, 16, C.sand); fb.dith(0, 134, 180, 16, C.tan, C.sand, 6); fb.rect(0, 134, 180, 1, C.white);
  const bk = Math.floor(s * .5); for (let i = -1; i < 9; i++) { const wx = i * 34 - mod(bk, 34), id = Math.floor((bk + i * 34) / 34); const c = [C.red, C.yellow, C.sky, C.white, C.magenta, C.green][mod(id, 6)];
    fb.rect(wx + 14, 136, 1, 10, C.brown); fb.ell(wx + 14, 136, 8, 3, C.ink); fb.ell(wx + 14, 136, 7, 2, c); fb.px(wx + 14, 135, C.white);
    if (mod(id, 3) === 0) { fb.rect(wx, 140, 8, 6, C.dbrown); fb.rect(wx - 1, 138, 10, 3, C.gold); } }
  // calçada + palmeiras (k .9)
  fb.rect(0, 150, 180, 8, C.silver); for (let x = 0; x < 180; x++) { const u = Math.floor(s * .9 + x); fb.px(x, 150, (u >> 2 & 1) ? C.white : C.silver); fb.px(x, 156, C.steel); }
  const pk = Math.floor(s * .9); for (let i = -1; i < 4; i++) { const wx = i * 66 - mod(pk, 66) + 20; fb.blit(palm(58, i % 2 ? 4 : -3, i + 7 + (Math.floor((pk + i * 66) / 66))), wx - 18, 106 - 58 + 58 - 14, false, null); }
  // avenida (k 1): asfalto, faixas
  fb.rect(0, 158, 180, 86, C.slate); fb.rect(0, 158, 180, 1, C.steel); fb.rect(0, 181, 180, 1, C.ink); fb.dith(0, 182, 180, 62, C.nslate, C.slate, 5);
  for (let x = -12; x < 192; x++) { const u = Math.floor(s + x); if ((u % 28) < 14) { fb.px(x, 196, C.white); fb.px(x, 214, C.white); } }
  for (let x = -12; x < 192; x++) { const u = Math.floor(s + x); if ((u % 28) < 14) fb.px(x, 169, C.yellow); }
  // tráfego: carros em mundo; faixa de cima vai contra, a de baixo com
  const cars = [['taxi', 90, -1, 164], ['van', 300, -1, 164], ['pastel', 520, -1, 164], ['taxi', 160, 0, 175], ['van', 420, 0, 175]];
  cars.forEach(([k, wx0, dir, y], i) => { const wx = mod(wx0 - s * (dir < 0 ? 1.0 : .55) + 60, 600) - 70; if (wx < -50 || wx > 190) return; const sp = car(k, { f: Math.floor(t * 8) % 4 }); fb.blit(sp, Math.round(wx), y - 18, dir < 0, L); });
  // carro do jogador + Beto
  const bx = o.carX ?? 70, by = 172 - 18 + (Math.floor(t * 7.5) % 2 ? 0 : 1);
  fb.blit(person('beto', { pose: 'car', breath: 0 }), bx + 1, by - 29, false, L);
  fb.blit(car('brisa', { f: Math.floor(t * 12) % 4 }), bx, by, false, L);
  // vento: cauda do casaco como linhas de velocidade
  for (let i = 0; i < 4; i++) { const yy = by + 2 + i * 3; const xx = bx - 6 - ((Math.floor(t * 30) * 3 + i * 7) % 18); fb.hl(xx, yy, 5, C.white); }
  // poste de luz de primeiro plano e mureta (k 2) abaixo da caixa
  fb.rect(0, 244, 180, 76, C.sand); fb.dith(0, 244, 180, 76, C.tan, C.sand, 7); fb.rect(0, 244, 180, 3, C.silver);
  const fk = Math.floor(s * 2); for (let i = -1; i < 6; i++) { const wx = i * 48 - mod(fk, 48); fb.rect(wx + 8, 244, 5, 76, C.slate); fb.rect(wx + 8, 244, 5, 3, C.steel); fb.rect(wx + 9, 247, 1, 73, C.steel); }
  applyBackLUT(fb, L, true);
}
function applyBackLUT() {}

// ---------- CENA 5: quiosque da Dona Cida ----------
export function drawKiosk(fb, t, o) {
  const L = o.lut;
  sky(fb, 0, 100, 'poente'); sun(fb, 140, 100, 22); cloud(fb, 20 + Math.floor(t * 2), 60, 36, C.coral === 0 ? 0 : C.magenta, C.plum); cloud(fb, 110 - Math.floor(t * 1.5), 76, 26, C.orange, C.rust);
  sea(fb, 96, 128, t);
  fb.rect(0, 128, 180, 10, C.sand); fb.dith(0, 128, 180, 10, C.tan, C.sand, 6);
  // rua com trânsito ao fundo
  fb.rect(0, 138, 180, 22, C.slate); fb.rect(0, 138, 180, 1, C.steel); fb.rect(0, 159, 180, 1, C.ink);
  for (let x = 0; x < 180; x++) if ((x + Math.floor(t * 0)) % 20 < 10) fb.px(x, 149, C.yellow);
  const tr = [['taxi', 0, 1, 144], ['van', 240, -1, 150], ['pastel', 120, 1, 144]];
  tr.forEach(([k, off, dir, y], i) => { const wx = mod(off + (o.tt ?? 0) * (dir > 0 ? 38 : -30), 330) - 80; if (wx < -50 || wx > 190) return; fb.blit(car(k, { f: Math.floor(t * 8) % 4 }), Math.round(wx), y - 14, dir < 0, L); });
  // calçada e areia em primeiro plano
  fb.rect(0, 160, 180, 160, C.sand); fb.dith(0, 160, 180, 80, C.tan, C.sand, 5); fb.rect(0, 160, 180, 3, C.silver);
  // palmeiras laterais
  fb.blit(palm(76, 5, 2), 150, 88 - 0, false, L); fb.blit(palm(64, -3, 5), -6, 100, false, L);
  // quiosque
  const kx = 90;
  fb.rect(kx, 118, 82, 4, C.brown); fb.rect(kx + 4, 122, 3, 38, C.brown); fb.rect(kx + 75, 122, 3, 38, C.brown);
  for (let i = 0; i < 90; i += 3) { fb.vl(kx - 6 + i, 104, 14 + Math.floor(hash(i, 5) * 4) , i % 6 ? C.gold : C.amber); } fb.rect(kx - 6, 104, 90, 2, C.yellow);
  fb.tri(kx - 8, 118, kx + 90, 118, kx + 41, 100, C.amber); for (let i = 0; i < 90; i += 4) fb.vl(kx - 6 + i, 108 + (i < 45 ? (45 - i) / 5 | 0 : (i - 45) / 5 | 0), 8, i % 8 ? C.gold : C.orange);
  fb.rect(kx, 150, 82, 24, C.dbrown); fb.rect(kx, 148, 82, 4, C.yellow); fb.rect(kx, 150, 82, 1, C.gold); fb.rect(kx + 2, 152, 78, 20, C.brown);
  for (let i = 0; i < 3; i++) { fb.disc(kx + 8 + i * 7, 146, 3, C.dgreen); fb.px(kx + 7 + i * 7, 145, C.mgreen); }
  fb.rect(kx + 32, 140, 6, 8, C.silver); fb.rect(kx + 33, 138, 4, 2, C.steel);
  // Dona Cida atrás do balcão (acena)
  if (!o.noCida) fb.blit(person('cida', { pose: o.cidaWave ? 'wave' : 'stand', breath: Math.floor(t * 1.7) & 1 }), kx + 38, 106, true, L);
  // placa na frente do balcão: ÁGUA DE COCO / DA CIDA
  fb.rect(kx + 6, 153, 70, 21, C.ink); fb.rect(kx + 7, 154, 68, 19, C.sky); fb.frame(kx + 6, 153, 70, 21, C.white);
  const s1 = 'ÁGUA DE COCO', s2 = 'DA CIDA';
  report('sign1', s1, text(fb, s1, kx + 6 + ((70 - measure(s1)) >> 1), 157, C.white, C.blue)); report('sign2', s2, text(fb, s2, kx + 6 + ((70 - measure(s2)) >> 1), 165, C.yellow, C.blue));
}

// ---------- CENA 6: píer à noite ----------
export function drawPier(fb, t, o) {
  const L = o.lut;
  fb.vgrad(0, 0, 180, 112, [C.ink, C.night, C.nslate, C.blue]);
  const r = mulberry(33); for (let i = 0; i < 40; i++) { const x = Math.floor(r() * 180), y = Math.floor(r() * 90); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.disc(40, 80, 12, C.silver); fb.disc(42, 78, 10, C.white); fb.px(36, 82, C.steel); fb.px(38, 86, C.steel);
  // mar escuro com reflexo da lua
  for (let y = 112; y < 168; y++) for (let x = 0; x < 180; x++) { const k = (y - 112) / 56; let c = bayer(x, y) < 6 ? C.night : C.nslate; if (k < .8 && Math.abs(x - 40) < 14 - k * 6 && ((y + Math.floor(t * 6)) % 3 === 0)) c = C.silver; fb.px(x, y, c); }
  // faróis ao longe (luzes de barcos)
  fb.px(150, 116, C.yellow); fb.px(151, 116, C.yellow); fb.px(120, 119, C.red);
  // farol ao longe, com feixe
  fb.rect(156, 90, 6, 24, C.white); for (let i = 0; i < 24; i += 6) fb.rect(156, 90 + i, 6, 3, C.red); fb.rect(155, 86, 8, 4, C.yellow);
  // píer
  fb.rect(0, 150, 180, 100, C.brown); for (let y = 150; y < 250; y += 5) fb.rect(0, y, 180, 1, C.dbrown); for (let y = 150; y < 250; y += 5) for (let x = ((y - 150) / 5 & 1) * 9; x < 180; x += 31) fb.rect(x, y, 1, 5, C.dbrown); fb.rect(0, 148, 180, 3, C.clay); fb.dith(0, 150, 180, 100, C.dbrown, C.brown, 3);
  for (let y = 250; y < 320; y++) for (let x = 0; x < 180; x++) fb.px(x, y, ((x * 2 + y * 3 + Math.floor(t * 6) * 5) % 23 === 0) ? C.steel : (bayer(x, y) < 6 ? C.night : C.nslate));
  fb.rect(0, 250, 180, 3, C.dbrown);
  for (let x = 6; x < 180; x += 26) { fb.rect(x, 128, 3, 22, C.dbrown); fb.rect(x - 1, 126, 5, 3, C.brown); }
  fb.rect(0, 130, 180, 2, C.brown); fb.rect(0, 130, 180, 1, C.clay);
  // poste de luz com halo (desenhado depois da LUT)
  fb.rect(104, 100, 3, 50, C.slate); fb.rect(100, 98, 11, 3, C.steel); fb.rect(102, 100, 7, 2, C.yellow);
  if (L) applyLUT(fb, 0, 0, 180, 320, L);
  for (let k = 0; k < 3; k++) for (let y = -24 - k * 4; y <= 36 + k * 4; y++) for (let x = -28 - k * 6; x <= 28 + k * 6; x++) { if (x * x / (28 + k * 6) ** 2 + y * y / (36 + k * 4) ** 2 <= 1 && bayer(105 + x, 104 + y) < [4, 3, 2][k] - 0) { const g = fb.get(105 + x, 104 + y); const up = { [C.nslate]: C.slate, [C.night]: C.nslate, [C.brown]: C.clay, [C.dbrown]: C.brown, [C.ink]: C.night, [C.slate]: C.steel, [C.clay]: C.tan }[g]; if (up != null && k === 0) fb.px(105 + x, 104 + y, up); else if (up != null && bayer(105 + x, 104 + y) < 2) fb.px(105 + x, 104 + y, up); } }
  fb.rect(104, 100, 3, 50, C.steel); fb.rect(100, 98, 11, 3, C.silver); fb.rect(102, 100, 7, 2, C.yellow);
  // pessoas
  const lutB = o.spriteLut || L;
  fb.blit(person('tonico', { pose: 'fish', head: o.tonicoFront ? 'front' : 'side', cyanEyes: !!o.cyanEyes }), 124, 128, true, lutB);
  if (!o.noBeto) fb.blit(person('beto', { pose: 'stand', f: 0, breath: Math.floor(t * 1.6) & 1 }), o.betoX ?? 40, 128, false, lutB);
}

// ---------- CENA 7: farol ----------
export function drawFarol(fb, camY, t, o) {
  // mundo: chão em wy 470; torre de wy 150 a 470; lanterna 124..150
  const sy = wy => wy - camY;
  const lut = o.lut;
  fb.vgrad(0, 0, 180, 320, [C.ink, C.night, C.nslate, C.blue, C.blue]);
  const r = mulberry(8); for (let i = 0; i < 60; i++) { const x = Math.floor(r() * 180), wy = Math.floor(r() * 420); const y = sy(wy); if (y >= 0 && y < 200 && (i + Math.floor(t * 2)) % 7) fb.px(x, y, i % 4 ? C.silver : C.white); }
  // nuvens escuras
  for (let i = 0; i < 4; i++) { const y = sy(180 + i * 70); fb.rect(mod(i * 70 + t * 3, 240) - 40, y, 50, 4, C.nslate); }
  // mar e horizonte
  fb.rect(0, sy(430), 180, 400, C.nslate); fb.dith(0, sy(430), 180, 30, C.night, C.nslate, 7);
  for (let k = 0; k < 40; k++) { const wy = 440 + k * 3; const x = (k * 37 + Math.floor(t * 10) * (k & 1 ? 1 : -1)) % 180; fb.hl(mod(x, 180), sy(wy), 4 + (k % 3), k % 2 ? C.slate : C.steel); }
  // rochedo / base
  fb.ell(90, sy(478), 90, 18, C.dbrown); fb.rect(0, sy(470), 180, 260, C.dbrown); fb.dith(0, sy(500), 180, 40, C.ink, C.dbrown, 4); fb.dith(0, sy(470), 180, 8, C.brown, C.dbrown, 6);
  // torre cônica listrada (7 faixas)
  const topY = 150, botY = 470;
  for (let wy = topY; wy < botY; wy++) { const k = (wy - topY) / (botY - topY); const hw = Math.round(11 + 13 * k); const band = Math.floor((wy - topY) / ((botY - topY) / 7)); const col = band % 2 ? C.red : C.white;
    fb.hl(90 - hw, sy(wy), hw * 2, col); fb.hl(90 + hw - 4, sy(wy), 4, band % 2 ? C.crimson : C.silver); fb.px(90 - hw, sy(wy), C.ink); fb.px(90 + hw - 1, sy(wy), C.ink); }
  // varanda e lanterna
  fb.rect(70, sy(142), 40, 8, C.slate); fb.rect(68, sy(142), 44, 2, C.steel); for (let i = 0; i < 44; i += 5) fb.rect(68 + i, sy(132), 1, 10, C.slate);
  fb.rect(78, sy(116), 24, 26, C.ink); fb.rect(80, sy(118), 20, 22, C.yellow); fb.rect(88, sy(118), 4, 22, C.white); fb.rect(78, sy(112), 24, 4, C.red); fb.tri(78, sy(112), 102, sy(112), 90, sy(100), C.slate);
  fb.rect(88, sy(96), 4, 4, C.silver);
  // feixe giratório (dither) a partir da lanterna
  const ang = t * 1.1; const dir = Math.cos(ang) > 0 ? 1 : -1; const w = Math.abs(Math.cos(ang));
  for (let k = 0; k < 100; k++) for (let j = -Math.round(1 + k * .14); j <= Math.round(1 + k * .14); j++) { const x = 90 + dir * Math.round(k * (.4 + .6 * w)) * 1, y = sy(128) + j; if (bayer(x, y) < 5 - k / 25) { const g = fb.get(x, y); const up = { [C.nslate]: C.slate, [C.night]: C.nslate, [C.ink]: C.night, [C.blue]: C.sky }[g]; if (up != null) fb.px(x, y, up); } }
  // porta de ferro no pé da torre
  const dx = 90, dyy = sy(470);
  fb.rect(dx - 10, dyy - 34, 20, 34, C.ink); fb.rect(dx - 9, dyy - 33, 18, 33, C.slate); fb.rect(dx - 7, dyy - 31, 6, 14, C.nslate); fb.rect(dx + 1, dyy - 31, 6, 14, C.nslate); fb.rect(dx - 7, dyy - 15, 6, 14, C.nslate); fb.rect(dx + 1, dyy - 15, 6, 14, C.nslate);
  for (let i = 0; i < 4; i++) { fb.px(dx - 8, dyy - 30 + i * 8, C.steel); fb.px(dx + 7, dyy - 30 + i * 8, C.steel); } fb.rect(dx - 1, dyy - 18, 2, 6, C.gold);
  if (lut) applyLUT(fb, 0, 0, 180, 320, lut);
}

// ponto de salvar: cartucho dourado giratório (8 quadros por 90°) + halo Bayer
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
  // pedestal
  fb.rect(x - 9, y + 6, 18, 3, C.silver); fb.rect(x - 7, y + 9, 14, 3, C.steel); fb.rect(x - 9, y + 6, 18, 1, C.white);
}
