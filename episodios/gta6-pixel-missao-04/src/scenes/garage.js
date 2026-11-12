// Cenas 3, 4 e 5 — o estacionamento subterrâneo (rolagem lateral): teto com vigas, canos e luminárias que falham, parede de concreto (k .8) com a porta da escada,
// carros dormentes ao fundo, pilares com faixa de aviso (k 1), vagas pintadas, poças e manchas; portão de entrada à esquerda e portão de saída à direita que descem
// (persianas com listras de aviso e sinalizador piscando); depois da saída (x ≥ EXIT_X) a rua à noite.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { car } from '../shared/sprites.js';

export const FLOOR = 172, GL = 20, GR = 430, EXIT_X = 480, BRISA_X = 130, TAXI_X = 330, STAIR_X = 250, PIL = 140;
const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };

function gate(fb, wx, cam, closed, t) {
  const x = Math.round(wx - cam); if (x < -60 || x > 190) return;
  fb.rect(x - 5, 20, 5, 152, C.steel); fb.rect(x + 44, 20, 5, 152, C.steel); fb.rect(x - 6, 18, 56, 8, C.ink); fb.rect(x - 4, 19, 52, 2, C.slate);
  for (let y = 26; y < 172; y++) fb.rect(x, y, 44, 1, C.night);                                       // vão escuro atrás
  const h = Math.round(closed * 140);
  if (h > 0) { fb.rect(x, 26, 44, h, C.steel); for (let y = 28; y < 26 + h; y += 4) fb.hl(x, y, 44, C.slate); fb.rect(x, 26 + h - 6, 44, 6, C.ink); for (let i = 0; i < 44; i += 8) fb.rect(x + i, 26 + h - 6, 4, 6, C.yellow); fb.rect(x, 26, 44, 2, C.silver); }
  const on = closed > 0 && closed < 1 && (Math.floor(t * 6) & 1);
  fb.rect(x + 19, 10, 7, 6, C.ink); fb.rect(x + 20, 11, 5, 4, on ? C.red : C.crimson); if (on) { fb.px(x + 17, 13, C.red); fb.px(x + 27, 13, C.red); }
}

function indoor(fb, t, cam, o) {
  fb.rect(0, 0, 180, 72, C.nslate); fb.dith(0, 40, 180, 32, C.night, C.nslate, 6);
  const bk = Math.floor(cam * .9);
  for (let i = -1; i < 4; i++) { const wx = i * 60 - mod(bk, 60); fb.rect(wx, 0, 14, 72, C.night); fb.rect(wx + 14, 0, 2, 72, C.ink); fb.rect(wx, 66, 14, 6, C.slate); }
  fb.rect(0, 44, 180, 3, C.steel); fb.rect(0, 44, 180, 1, C.silver); for (let i = -1; i < 6; i++) fb.rect(i * 40 - mod(bk, 40), 43, 3, 6, C.slate);
  fb.rect(0, 52, 180, 3, C.red); fb.rect(0, 52, 180, 1, C.hotred);                                     // cano de incêndio
  const lamps = [];
  for (let i = -1; i < 4; i++) { const wx = i * 90 + 20 - mod(cam, 90), id = i + Math.floor(cam / 90), flick = (id % 3 === 0 && o.flick) ? (Math.floor(t * 9 + id) % 4 !== 0) : (id % 4 !== 1); lamps.push([wx, flick]);
    fb.rect(wx + 6, 56, 2, 5, C.slate); fb.rect(wx + 26, 56, 2, 5, C.slate); fb.rect(wx, 61, 34, 4, C.ink); fb.rect(wx + 1, 62, 32, 2, flick ? C.white : C.nslate); }
  // parede de concreto (k .8) com painéis, faixa de aviso e a porta da escada
  const wk = Math.floor(cam * .8);
  fb.rect(0, 72, 180, 78, C.slate); fb.dith(0, 72, 180, 78, C.nslate, C.slate, 4);
  for (let i = -1; i < 7; i++) { const wx = i * 34 - mod(wk, 34); fb.vl(wx, 72, 78, C.nslate); fb.hl(wx, 100, 34, C.nslate); }
  for (let x = 0; x < 180; x++) { const u = Math.floor(wk + x); fb.px(x, 128, ((u >> 3) & 1) ? C.yellow : C.ink); fb.px(x, 129, ((u >> 3) & 1) ? C.yellow : C.ink); fb.px(x, 130, ((u >> 3) & 1) ? C.ink : C.yellow); }
  { const dx = Math.round((STAIR_X - cam) * .8) + 40; fb.rect(dx, 82, 26, 48, C.ink); fb.rect(dx + 1, 83, 24, 47, C.steel); fb.rect(dx + 3, 86, 8, 38, C.slate); fb.rect(dx + 15, 86, 8, 38, C.slate); fb.rect(dx + 2, 76, 22, 5, C.dgreen); fb.rect(dx + 3, 77, 20, 3, C.green); fb.px(dx + 12, 78, C.white); fb.rect(dx + 10, 78, 5, 1, C.white); }
  // carros dormentes no fundo (k .8): sombras em cima, cobertos de poeira
  for (let i = -1; i < 4; i++) { const wx = i * 95 - mod(wk, 95) + 12, id = i + Math.floor(wk / 95); if (hash(id, 3) > .3) fb.blit(car(['van', 'pastel', 'taxi'][Math.floor(hash(id, 4) * 3)]), wx, 128, hash(id, 5) > .5, o.dim); }
  // piso de concreto com vagas pintadas, setas, manchas e poças
  fb.rect(0, 150, 180, 170, C.slate); fb.dith(0, 150, 180, 40, C.nslate, C.slate, 5); fb.dith(0, 190, 180, 130, C.night, C.slate, 4); fb.rect(0, 150, 180, 2, C.steel);
  for (let i = -1; i < 7; i++) { const wx = i * 46 - mod(cam, 46); fb.line(wx, 152, wx - 10, 168, C.silver); }
  for (let i = -1; i < 4; i++) { const id = i + Math.floor(cam / 130), wx = i * 130 - mod(cam, 130) + 50; fb.ell(wx, 190 + (id & 1) * 12, 12, 2, C.night); if (hash(id, 6) > .5) { fb.ell(wx + 60, 200, 14, 3, C.steel); fb.hl(wx + 52, 199, 8, C.silver); } }
  for (let x = 0; x < 180; x++) { const u = Math.floor(cam + x); if ((u % 24) < 12) fb.px(x, 186, C.yellow); }
  // pilares (k 1) com faixa de aviso e luz de emergência
  for (let i = -1; i < 3; i++) { const wx = (Math.floor(cam / PIL) + i) * PIL + 90 - cam; fb.rect(wx, 24, 18, 148, C.steel); fb.rect(wx, 24, 3, 148, C.silver); fb.rect(wx + 15, 24, 3, 148, C.slate); fb.rect(wx, 24, 18, 3, C.ink);
    for (let y = 152; y < 172; y += 6) fb.rect(wx, y, 18, 3, ((y / 6) & 1) ? C.yellow : C.ink); fb.rect(wx + 6, 70, 6, 4, C.ink); fb.rect(wx + 7, 71, 4, 2, (Math.floor(t * 2) & 1) ? C.red : C.crimson); }
  gate(fb, GL, cam, o.gl ?? 0, t); gate(fb, GR, cam, o.gr ?? 0, t);
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // luz das luminárias: anéis dither claros no piso, nos pilares e na parede
  lamps.forEach(([wx, on]) => { if (!on) return; for (let k = 0; k < 3; k++) for (let y = 0; y <= 100 + k * 8; y++) for (let x = -34 - k * 8; x <= 34 + k * 8; x++) { const X = wx + 17 + x, Y = 66 + y; if (Y > 210) continue; if ((x * x) / (34 + k * 8) ** 2 + (y * y) / (100 + k * 8) ** 2 <= 1 && bayer(X, Y) < [3, 2, 1][k]) { const g = fb.get(X, Y), up = { [C.slate]: C.steel, [C.nslate]: C.slate, [C.steel]: C.silver, [C.night]: C.nslate, [C.silver]: C.white }[g]; if (up != null) fb.px(X, Y, up); } } });
}

function outdoor(fb, t, cam) {
  fb.vgrad(0, 0, 180, 120, [C.ink, C.night, C.nslate, C.plum]);
  const rs = mulberry(31); for (let i = 0; i < 40; i++) { const x = Math.floor(rs() * 180), y = Math.floor(rs() * 100); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  for (let i = -1; i < 12; i++) { const id = i + Math.floor(cam * .2 / 18), wx = i * 18 - mod(Math.floor(cam * .2), 18), h = 14 + hash(id, 3) * 26; fb.rect(wx, 130 - h, 13, h, C.plum); fb.rect(wx + 1, 130 - h, 11, 1, C.magenta); for (let j = 0; j < h - 4; j += 5) for (let k = 2; k < 11; k += 4) if (hash(id * 7 + k, j) > .5) fb.px(wx + k, 130 - h + 3 + j, C.yellow); }
  fb.rect(0, 130, 180, 20, C.nslate); fb.rect(0, 150, 180, 170, C.slate); fb.dith(0, 150, 180, 60, C.nslate, C.slate, 5);
  for (let x = 0; x < 180; x++) { const u = Math.floor(cam + x); if ((u % 24) < 12) fb.px(x, 175, C.white); }
  for (let i = -1; i < 4; i++) { const wx = i * 84 - mod(cam, 84) + 30; fb.rect(wx, 108, 3, 52, C.slate); fb.rect(wx - 6, 106, 15, 3, C.steel); fb.rect(wx - 4, 108, 11, 2, C.yellow); }
}

export function drawGarage(fb, t, o) {
  const cam = Math.round(o.cam);
  const g = new FB(); indoor(g, t, cam, o);
  if (cam + 180 > EXIT_X - 4) { const od = new FB(); outdoor(od, t, cam); applyLUT(od, 0, 0, 180, 320, o.lut); for (let x = 0; x < 180; x++) if (cam + x >= EXIT_X) for (let y = 0; y < 320; y++) g.d[y * 180 + x] = od.d[y * 180 + x];
    const bx = EXIT_X - cam; if (bx > -4 && bx < 184) { fb.rect(0, 0, 0, 0, 0); } }
  fb.d.set(g.d);
}
