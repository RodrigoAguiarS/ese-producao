// Cenas 3 e 4 — Cais Sete, o pátio de contêineres à noite (rolagem lateral com parallax). Guindastes ao longe (k .3), pilhas de contêineres (k .6 e k 1),
// asfalto com faixas e poças, o sedã "Corsário" coberto por lona (a lona sai, o porta-malas abre) e o conversível Brisa estacionado.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { car } from '../shared/sprites.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
export const FLOOR = 172;
export const CORSARIO_X = 150;      // x do sedã coberto (frente à esquerda; o porta-malas fica à direita)
export const BRISA_X = 392;         // x do conversível estacionado
const BOX = [C.rust, C.dgreen, C.blue, C.teal, C.brown, C.slate, C.crimson, C.nslate];

function crane(fb, x, y0) {      // guindaste de pórtico visto de lado, silhueta com luz vermelha
  fb.rect(x, y0 - 54, 3, 54, C.ink); fb.rect(x + 22, y0 - 54, 3, 54, C.ink); fb.rect(x - 2, y0 - 56, 30, 4, C.ink); fb.rect(x - 30, y0 - 62, 70, 3, C.ink);
  fb.line(x + 1, y0 - 54, x - 30, y0 - 62, C.ink); fb.line(x + 24, y0 - 54, x + 38, y0 - 62, C.ink);
  for (let k = 0; k < 4; k++) fb.line(x + 1, y0 - 4 - k * 13, x + 23, y0 - 14 - k * 13, C.ink);
}

export function drawPort(fb, t, o) {
  const cam = Math.round(o.cam);
  fb.vgrad(0, 0, 180, 124, [C.ink, C.night, C.nslate, C.plum]);
  const rs = mulberry(15); for (let i = 0; i < 44; i++) { const x = mod(Math.floor(rs() * 180) - Math.floor(cam * .05), 180), y = Math.floor(rs() * 100); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.disc(30, 40, 7, C.silver); fb.disc(32, 38, 5, C.white);
  // mar escuro entre o cais e o horizonte
  for (let y = 112; y < 134; y++) for (let x = 0; x < 180; x++) { let c = bayer(x, y) < 6 ? C.night : C.nslate; if (((x * 2 + y * 5 + Math.floor(t * 6) * (y & 1 ? 2 : -2)) & 31) === 0) c = C.steel; fb.px(x, y, c); }
  // guindastes (k .3), com luz vermelha piscando
  const ck = Math.floor(cam * .3);
  for (let i = -1; i < 3; i++) { const wx = i * 130 - mod(ck, 130) + 40; crane(fb, wx, 134); if (Math.floor(t * 1.6 + i) & 1) fb.px(wx + 1, 134 - 66, C.red); }
  // pilhas de contêineres do fundo (k .6): escuras, 2 a 3 de altura
  const bk = Math.floor(cam * .6);
  for (let i = -1; i < 7; i++) { const id = i + Math.floor(bk / 30); if (hash(id, 5) < .22) continue; const wx = i * 30 - mod(bk, 30), h = 1 + Math.floor(hash(id, 6) * 3);
    for (let j = 0; j < h; j++) { const c = BOX[Math.floor(hash(id, j + 9) * BOX.length)]; fb.rect(wx, 150 - (j + 1) * 12, 28, 11, c); fb.rect(wx, 150 - (j + 1) * 12, 28, 1, C.silver); for (let k = 2; k < 27; k += 3) fb.vl(wx + k, 150 - (j + 1) * 12 + 1, 9, C.ink); } }
  // asfalto
  fb.rect(0, 150, 180, 170, C.nslate); fb.rect(0, 150, 180, 2, C.steel); fb.dith(0, 152, 180, 40, C.slate, C.nslate, 6);
  for (let x = 0; x < 180; x++) { const u = Math.floor(cam + x); if ((u % 30) < 14) fb.px(x, 186, C.yellow); }
  for (let i = 0; i < 4; i++) { const wx = mod(i * 97 - cam, 400) - 40; fb.ell(wx, 192 + (i % 2) * 6, 9 + i, 2, C.night); fb.hl(wx - 3, 192 + (i % 2) * 6, 4, C.steel); }
  // pilhas de contêineres do primeiro plano (k 1): ficam atrás do plano da ação, rente à linha do chão
  for (let wxw = -60; wxw < 520; wxw += 52) { const id = Math.floor(wxw / 52); const nearCar = Math.abs(wxw + 26 - (CORSARIO_X + 23)) < 60 || Math.abs(wxw + 26 - (BRISA_X + 23)) < 56; if (nearCar || hash(id, 13) < .35) continue;
    const wx = wxw - cam; if (wx < -52 || wx > 182) continue; const h = 2 + (hash(id, 3) > .55 ? 1 : 0);
    for (let j = 0; j < h; j++) { const c = BOX[Math.floor(hash(id, j + 20) * BOX.length)]; const y = 158 - (j + 1) * 22; fb.rect(wx, y, 48, 21, c); fb.rect(wx, y, 48, 2, C.silver); fb.rect(wx + 46, y, 2, 21, C.ink); for (let k = 3; k < 46; k += 4) fb.vl(wx + k, y + 3, 16, C.ink); fb.rect(wx + 20, y + 8, 8, 5, C.ink); fb.rect(wx + 21, y + 9, 6, 3, C.silver); } }
  // luz de trabalho (poste com holofote)
  { const wx = 330 - cam; if (wx > -12 && wx < 192) { fb.rect(wx, 100, 3, 60, C.slate); fb.rect(wx - 5, 98, 14, 4, C.steel); fb.rect(wx - 4, 100, 12, 2, C.yellow); } }
  // sedã Corsário coberto por lona (frente à esquerda); a lona desliza para a esquerda e cai em um monte
  const cx = CORSARIO_X - cam, tarp = o.tarp ?? 0, trunk = o.trunk ?? 0;
  fb.blit(car('corsario'), cx, FLOOR - 20, true, o.sprLut);
  // porta-malas (à direita): tampa que levanta
  { const tx = cx + 40, ty = FLOOR - 13; if (trunk > 0) { const up = Math.round(trunk * 9); fb.rect(tx, ty - up, 2, up + 1, C.dgreen); fb.rect(tx + 1, ty - up, 4, 1, C.teal); fb.rect(tx - 4, ty + 1, 10, 4, C.ink); } }
  if (tarp < 1) {
    const sh = Math.round(tarp * 70), x0 = cx - 2 - sh, w = 50, top = FLOOR - 21;
    for (let i = 0; i < w; i++) { const y = top + 3 + Math.round(Math.sin(i * .5) * 1.4) + (i < 5 ? 5 - i : 0) + (i > w - 6 ? i - (w - 6) : 0); fb.rect(x0 + i, y, 1, FLOOR - y - 2 + (i % 6 === 0 ? 1 : 0), (i % 7 < 3) ? C.steel : C.slate); }
    fb.hl(x0 + 2, top + 3, w - 4, C.silver);
  }
  if (tarp > .2) { const m = Math.round(ease.o(seg(tarp, .2, 1)) * 14); fb.ell(cx - 42, FLOOR - 2, m, Math.max(1, m >> 2), C.slate); fb.hl(cx - 42 - (m >> 1), FLOOR - 3 - (m >> 2), m, C.steel); }
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // luz de trabalho (halo) e faróis a distância
  { const wx = 330 - cam; for (let k = 0; k < 3; k++) for (let y = 0; y <= 60 + k * 6; y++) for (let x = -24 - k * 6; x <= 24 + k * 6; x++) { const X = wx + x, Y = 102 + y; if ((x * x) / (24 + k * 6) ** 2 + (y * y) / (62 + k * 6) ** 2 <= 1 && bayer(X, Y) < [3, 2, 1][k]) { const g = fb.get(X, Y), up = { [C.nslate]: C.slate, [C.slate]: C.steel, [C.night]: C.nslate, [C.steel]: C.silver }[g]; if (up != null) fb.px(X, Y, up); } } }
}

// exaustão do carro (nuvens de dithering cinza que sobem e somem)
export function exhaust(fb, x, y, t, k = 1) {
  for (let i = 0; i < 7; i++) { const ph = mod(t * 3 + i * .14, 1), px = x - Math.round(ph * 14 * k) - i, py = y - Math.round(ph * 7); if (bayer(px, py) < 12 * (1 - ph)) fb.disc(px, py, 1 + Math.round(ph * 2), (i & 1) ? C.silver : C.steel); }
}
