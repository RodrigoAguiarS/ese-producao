// Avenida da Orla à noite em rolagem lateral com parallax (cenas 1 e 2): céu e estrelas (k .05), skyline (k .2), mar, praia com palmeiras e postes (k .5 / 1),
// calçadão, pista de duas faixas e mureta em primeiro plano (k 1,8). Também desenha o orelhão da Praia do Sol e o pórtico do porto.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { palm } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { reportFull } from '../shared/ui.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
export const LANE = { A: 169, B: 181 };           // linhas do chão (pés / rodas) das duas faixas
export const HZ = 112;

export function drawOrla(fb, t, o) {
  const cam = Math.round(o.cam);
  fb.vgrad(0, 0, 180, HZ, [C.ink, C.night, C.nslate, C.plum]);
  const rs = mulberry(7); for (let i = 0; i < 46; i++) { const x = mod(Math.floor(rs() * 180) - Math.floor(cam * .05), 180), y = Math.floor(rs() * 92); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.disc(142, 58, 7, C.silver); fb.disc(144, 56, 5, C.white);
  // skyline (k .2) com janelas amarelas que piscam devagar
  const sk = Math.floor(cam * .2);
  for (let i = -2; i < 14; i++) { const x = i * 18 - mod(sk, 18), id = i + Math.floor(sk / 18), h = 12 + hash(id, 3) * 22;
    fb.rect(x, HZ - h, 13, h, C.plum); fb.rect(x + 1, HZ - h, 11, 1, C.magenta);
    for (let j = 0; j < h - 4; j += 5) for (let k = 2; k < 11; k += 4) if (hash(id * 7 + k, j) > .45 && (j + k + Math.floor(t * .6)) % 9) fb.px(x + k, HZ - h + 3 + j, C.yellow); }
  // mar e reflexos
  for (let y = HZ; y < 134; y++) for (let x = 0; x < 180; x++) { let c = bayer(x, y) < 6 ? C.night : C.nslate; if (((x * 2 + y * 5 + Math.floor(t * 6) * (y & 1 ? 2 : -2)) & 31) === 0) c = C.steel; fb.px(x, y, c); }
  // praia (k .5) com palmeiras
  fb.rect(0, 134, 180, 10, C.tan); fb.dith(0, 134, 180, 10, C.clay, C.tan, 6); fb.rect(0, 134, 180, 1, C.silver);
  const pk = Math.floor(cam * .5);
  for (let i = -1; i < 5; i++) { const wx = i * 64 - mod(pk, 64) + 14, id = i + Math.floor(pk / 64); fb.blit(palm(48, id % 2 ? 3 : -3, id + 11), wx - 18, 144 - 48 - 14, false, null); }
  // calçadão em onda (k 1) e postes de luz
  fb.rect(0, 144, 180, 16, C.silver); for (let x = 0; x < 180; x++) { const u = Math.floor(cam + x); const w = ((u >> 3) & 1) ? 1 : 0; fb.px(x, 146 + w, (u >> 2 & 1) ? C.white : C.steel); fb.px(x, 152 + (1 - w), C.steel); } fb.rect(0, 159, 180, 1, C.ink);
  const lamps = [];
  for (let i = -1; i < 4; i++) { const wx = i * 84 - mod(cam, 84) + 30; lamps.push(wx); fb.rect(wx, 108, 3, 52, C.slate); fb.rect(wx - 6, 106, 15, 3, C.steel); fb.rect(wx - 4, 108, 11, 2, C.yellow); }
  // pista
  fb.rect(0, 160, 180, 50, C.slate); fb.rect(0, 160, 180, 1, C.steel); fb.dith(0, 176, 180, 34, C.nslate, C.slate, 5); fb.rect(0, 209, 180, 1, C.ink);
  for (let x = 0; x < 180; x++) { const u = Math.floor(cam + x); if ((u % 24) < 12) fb.px(x, 175, C.white); }
  // mureta em primeiro plano (k 1,8), abaixo da caixa de diálogo
  fb.rect(0, 210, 180, 110, C.sand); fb.dith(0, 210, 180, 110, C.tan, C.sand, 6); fb.rect(0, 210, 180, 3, C.silver);
  const fk = Math.floor(cam * 1.8); for (let i = -1; i < 6; i++) { const wx = i * 52 - mod(fk, 52); fb.rect(wx + 8, 213, 6, 107, C.slate); fb.rect(wx + 8, 213, 6, 3, C.steel); }
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // halos dos postes (anéis dither por cima da pista e da calçada, depois da LUT)
  lamps.forEach(wx => { for (let k = 0; k < 3; k++) for (let y = 0; y <= 52 + k * 6; y++) for (let x = -22 - k * 6; x <= 22 + k * 6; x++) { const X = wx + 1 + x, Y = 110 + y; if (Y > 210) continue; if ((x * x) / (22 + k * 6) ** 2 + (y * y) / (54 + k * 6) ** 2 <= 1 && bayer(X, Y) < [3, 2, 1][k]) { const g = fb.get(X, Y), up = { [C.slate]: C.steel, [C.nslate]: C.slate, [C.silver]: C.white, [C.steel]: C.silver, [C.night]: C.nslate }[g]; if (up != null) fb.px(X, Y, up); } } });
}

// orelhão da Praia do Sol: cúpula laranja em forma de concha sobre um poste, com o fone pendurado; toca = pisca amarelo/branco
export function orelhao(fb, x, y, t, ringing, lut) {
  fb.rect(x + 7, y + 16, 4, 32, C.slate); fb.rect(x + 7, y + 16, 1, 32, C.steel);
  fb.rect(x + 3, y + 46, 12, 3, C.steel);
  fb.ell(x + 9, y + 12, 11, 11, C.ink); fb.ell(x + 9, y + 12, 10, 10, C.orange);
  fb.rect(x - 2, y + 12, 22, 12, C.ink); fb.rect(x - 1, y + 12, 20, 10, C.orange); fb.hl(x - 1, y + 21, 20, C.rust);
  fb.ell(x + 9, y + 10, 8, 7, C.amber); fb.px(x + 5, y + 6, C.yellow); fb.px(x + 6, y + 6, C.yellow);
  fb.rect(x + 3, y + 13, 12, 7, C.ink); fb.rect(x + 4, y + 14, 10, 5, C.nslate);    // concha por dentro
  fb.rect(x + 5, y + 16, 8, 2, C.silver);                                              // fone
  if (ringing) { const b = Math.floor(t * 10) & 1; fb.px(x - 3, y + 4 + b, C.yellow); fb.px(x + 21, y + 4 + (1 - b), C.yellow); fb.px(x - 5, y + 9, C.white); fb.px(x + 23, y + 9, C.white); fb.hl(x - 4, y + 1, 3, b ? C.yellow : C.white); fb.hl(x + 20, y + 1, 3, b ? C.white : C.yellow); }
}

// pórtico do porto com a placa PORTO: relata o texto só quando está inteiro no quadro
export function portico(fb, x, t) {
  fb.rect(x, 96, 5, 64, C.slate); fb.rect(x + 56, 96, 5, 64, C.slate); fb.rect(x - 2, 92, 65, 12, C.ink); fb.rect(x, 94, 61, 8, C.dgreen); fb.rect(x, 94, 61, 1, C.green);
  for (let i = 0; i < 60; i += 6) fb.rect(x + i, 102, 3, 2, i % 12 ? C.yellow : C.ink);                 // listras de aviso
  const nm = 'PORTO', w = measure(nm); reportFull('portico', nm, text(fb, nm, x + 30 - (w >> 1), 95, C.white, C.ink));
  fb.rect(x + 2, 104, 2, 20, C.steel); fb.rect(x + 58, 104, 2, 20, C.steel);
}
