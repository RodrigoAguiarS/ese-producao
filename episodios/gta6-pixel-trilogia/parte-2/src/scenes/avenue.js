// Cena 4 — Avenida da Orla à noite: rolagem lateral com parallax; figurantes que seguem Beto, trânsito que fecha a rua, moto "Gaivota",
// quiosque da Dona Cida e o píer de Seu Tonico. Todas as camadas arredondam o próprio deslocamento (inteiros).
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person, car, palm } from '../shared/sprites.js';
import { moto } from '../shared/extra.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };

export const AV = { v: 38, kioskX: 125, pierX: 280 };

// posição de Beto no mundo (x) em função do tempo da cena; para quando o trânsito fecha
export function betoX(u, uStop) { const v = AV.v, e = .45; if (u < uStop) return 40 + v * u; const dt = Math.min(e, u - uStop); return 40 + v * uStop + v * dt - v * dt * dt / (2 * e); }

function windowsRow(fb, x0, w, y0, h, seed, t) { for (let j = 0; j < h; j += 5) for (let i = 2; i < w - 2; i += 5) if (hash(i + seed * 17, j + seed) > .38 && (j + i + Math.floor(t * .8)) % 7) fb.rect(x0 + i, y0 + j + 2, 2, 2, C.yellow); }

export function drawAvenue(fb, t, o) {
  const cam = Math.round(o.cam);
  fb.vgrad(0, 78, 180, 36, [C.ink, C.night, C.nslate]); fb.rect(0, 0, 180, 78, C.ink);
  const rs = mulberry(7); for (let i = 0; i < 45; i++) { const x = Math.floor(rs() * 180), y = 80 + Math.floor(rs() * 28); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.disc(150, 94, 7, C.silver); fb.disc(152, 92, 5, C.white);
  // skyline ao longe (k .2)
  const sk = Math.floor(cam * .2);
  for (let i = -2; i < 14; i++) { const x = i * 18 - mod(sk, 18), id = i + Math.floor(sk / 18), h = 10 + hash(id, 3) * 18; fb.rect(x, 112 - h, 13, h, C.plum); fb.rect(x + 1, 112 - h, 11, 1, C.magenta); windowsRow(fb, x, 13, 112 - h, h, id, t); }
  // mar (ondas animadas, sem parallax) e praia com quiosques e palmeiras (k .5)
  for (let y = 110; y < 128; y++) for (let x = 0; x < 180; x++) { let c = bayer(x, y) < 6 ? C.night : C.nslate; if (((x * 2 + y * 5 + Math.floor(t * 6) * (y & 1 ? 2 : -2)) & 31) === 0) c = C.steel; fb.px(x, y, c); }
  fb.rect(0, 128, 180, 14, C.tan); fb.dith(0, 128, 180, 14, C.clay, C.tan, 6); fb.rect(0, 128, 180, 1, C.silver);
  const bk = Math.floor(cam * .5);
  for (let i = -1; i < 7; i++) { const wx = i * 40 - mod(bk, 40) + 8, id = i + Math.floor(bk / 40); if (hash(id, 9) > .5) { const c = [C.red, C.yellow, C.sky, C.white, C.magenta, C.green][mod(id, 6)]; fb.rect(wx + 11, 130, 1, 10, C.brown); fb.ell(wx + 11, 130, 8, 3, C.ink); fb.ell(wx + 11, 130, 7, 2, c); } }
  // píer do Seu Tonico (k 1): plataforma sobre a água com estacas
  const px0 = AV.pierX - cam;
  if (px0 > -80 && px0 < 200) { fb.rect(px0, 122, 70, 4, C.brown); fb.rect(px0, 122, 70, 1, C.clay); for (let k = 0; k < 70; k += 10) fb.rect(px0 + k + 1, 126, 2, 12, C.dbrown); }
  // quiosque da Dona Cida (k 1), atrás da rua
  const kx = AV.kioskX - cam;
  if (kx > -70 && kx < 200) {
    fb.rect(kx, 124, 44, 3, C.brown); fb.rect(kx + 3, 127, 3, 15, C.brown); fb.rect(kx + 38, 127, 3, 15, C.brown);
    for (let i = 0; i < 50; i += 3) fb.vl(kx - 3 + i, 114, 10 + Math.floor(hash(i, 5) * 3), i % 6 ? C.gold : C.amber); fb.rect(kx - 3, 114, 50, 2, C.yellow);
    fb.rect(kx, 134, 44, 8, C.dbrown); fb.rect(kx, 133, 44, 2, C.yellow); fb.rect(kx + 1, 136, 42, 5, C.sky);
    const s1 = 'ÁGUA DE COCO'; if (kx > 4 && kx < 120) report('av-sign', s1, text(fb, s1, kx + 22 - (measure(s1) >> 1), 135, C.white, C.blue));
  }
  // palmeiras
  const pk = Math.floor(cam * .7);
  for (let i = -1; i < 4; i++) { const wx = i * 78 - mod(pk, 78) + 24; fb.blit(palm(40, i % 2 ? 3 : -2, i + 11 + Math.floor((pk + i * 78) / 78)), wx - 18, 126 - 40 - 14 + 4, false, null); }
  // rua (duas faixas) e calçadão em onda
  fb.rect(0, 142, 180, 22, C.slate); fb.rect(0, 142, 180, 1, C.steel); fb.rect(0, 163, 180, 1, C.ink);
  for (let x = 0; x < 180; x++) { const u = cam + x; if (u % 24 < 12) fb.px(x, 153, C.white); }
  fb.rect(0, 164, 180, 160, C.silver);
  for (let x = 0; x < 180; x++) { const u = cam + x, yy = 164 + Math.round(2 * Math.sin(u / 9)); fb.px(x, yy, C.ink); fb.px(x, yy + 1, (u >> 2 & 1) ? C.white : C.steel); }
  fb.dith(0, 168, 8, 8, C.steel, C.silver, 6);
  fb.rect(0, 176, 180, 150, C.nslate); fb.dith(0, 176, 180, 150, C.night, C.nslate, 6); fb.hl(0, 176, 180, C.steel); fb.hl(0, 177, 180, C.slate);
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // tráfego (lista vinda do diretor): {kind, wx, dir (+1 direita), y}
  (o.cars || []).forEach(c => { const x = Math.round(c.wx - cam); if (x < -60 || x > 190) return; fb.blit(car(c.kind, { f: Math.floor(t * 8) % 4 }), x, c.y - 18, c.dir < 0, o.sprLut); if (c.lights) for (let k = 0; k < 7; k++) { const lx = c.dir < 0 ? x - 1 - k : x + 46 + k; if (bayer(lx, c.y - 9) < 7 - k) fb.px(lx, c.y - 9, C.yellow); } });
  if (o.moto) { const x = Math.round(o.moto.wx - cam); if (x > -50 && x < 190) fb.blit(moto(Math.floor(t * 12)), x, o.moto.y - 33, o.moto.dir < 0, o.sprLut); }
  // Dona Cida atrás do balcão e Seu Tonico no fim do píer
  if (kx > -70 && kx < 200) fb.blit(person('cida', { pose: o.cidaWave ? 'wave' : 'stand', breath: Math.floor(t * 1.7) & 1 }), kx + 12, 98, true, o.sprLut);
  if (px0 > -80 && px0 < 200) fb.blit(person('tonico', { pose: 'fish', head: o.tonicoFront ? 'front' : 'side', cyanEyes: !!o.cyanEyes }), px0 + 38, 80, true, o.sprLut);
  // postes de luz com halo dither (depois da LUT)
  for (let i = -1; i < 4; i++) { const wx = i * 92 - mod(cam, 92) + 30; fb.rect(wx, 118, 2, 46, C.steel); fb.rect(wx - 3, 116, 8, 3, C.silver); fb.rect(wx - 2, 118, 6, 1, C.yellow);
    for (let k = 0; k < 3; k++) for (let y = -10 - k * 4; y <= 22 + k * 4; y++) for (let x = -14 - k * 5; x <= 14 + k * 5; x++) if (x * x / (14 + k * 5) ** 2 + y * y / (22 + k * 4) ** 2 <= 1 && bayer(wx + x, 122 + y) < [3, 2, 1][k]) { const g = fb.get(wx + x, 122 + y); const up = { [C.slate]: C.steel, [C.silver]: C.white, [C.ink]: C.night, [C.nslate]: C.slate, [C.steel]: C.silver }[g]; if (up != null) fb.px(wx + x, 122 + y, up); } }
  // pessoas: figurantes e Beto, ordenados pelo pé (y)
  const ppl = [...(o.people || []), { beto: true, y: 172, wx: o.bx }];
  ppl.sort((a, b) => a.y - b.y).forEach(p => {
    const x = Math.round(p.wx - cam) - 21;
    if (p.beto) fb.blit(person('beto', o.walking ? { pose: 'walk', f: Math.floor(t * 10) % 4 } : { pose: 'stand', breath: Math.floor(t * 1.6) & 1 }), x, p.y - 44, false, o.sprLut);
    else fb.blit(person(p.who, p.moving ? { pose: 'walk', f: (Math.floor(t * 10) + (p.ph || 0)) % 4 } : { pose: 'stand', breath: Math.floor(t * 1.6) & 1 }), x, p.y - 44, p.dir < 0, o.sprLut);
  });
}
