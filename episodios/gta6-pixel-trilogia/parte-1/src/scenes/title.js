// Tela de título de PORTO CORAL (jogo) e falha de boot. Tudo em índices; texto na fonte pixel da série.
import { FB, C, bayer, mulberry, seg, ease, dissolve } from '../shared/px.js';
import { text, bigText, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';
import { palm } from '../shared/sprites.js';

// fundo do título: pôr do sol com sol listrado, mar, skyline e palmeiras (silhuetas)
export function drawTitleBg(fb, t) {
  fb.vgrad(0, 0, 180, 150, [C.plum, C.magenta, C.coral2 === 32 ? C.orange : C.orange, C.amber, C.yellow]);
  // sol com faixas
  const cx = 90, cy = 128;
  for (let y = -34; y <= 34; y++) for (let x = -34; x <= 34; x++) if (x * x + y * y <= 34 * 34) {
    const stripe = y > 6 && ((y - 6) % 7) > 3;
    if (!stripe) fb.px(cx + x, cy + y, y < -14 ? C.yellow : y < 8 ? C.gold : C.amber);
  }
  fb.rect(0, 150, 180, 170, C.blue);
  // mar com reflexo do sol (faixas em dither) e ondas
  for (let y = 150; y < 320; y++) {
    const k = (y - 150) / 170;
    for (let x = 0; x < 180; x++) {
      const d = Math.abs(x - 90) < 36 * (1 - k * .4) && ((y + Math.floor(t * 7.5)) % 4 < 2);
      const base = k < .25 ? C.sky : k < .6 ? C.blue : C.nslate;
      fb.px(x, y, d && bayer(x, y) < 11 - k * 8 ? C.gold : (bayer(x, y) < 5 && k > .2 && k < .62 ? C.blue : (bayer(x, y) < 5 && k >= .62 ? C.night : base)));
    }
  }
  // skyline ao longe
  const r = mulberry(5);
  for (let x = 0; x < 180; x += 7) { const h = 10 + Math.floor(r() * 22); fb.rect(x, 150 - h, 7, h, C.plum); for (let k = 0; k < 3; k++) if (r() > .5) fb.px(x + 2 + (k & 1) * 2, 150 - h + 3 + k * 5, C.yellow); }
  fb.rect(0, 148, 180, 3, C.night);
  // palmeiras laterais
  fb.blit(palm(110, 6, 3), -14, 70); fb.blit(palm(95, -5, 4), 148, 84);
  // gaivotas
  const gx = (t * 14) % 220 - 20; fb.px(gx, 56, C.white); fb.px(gx + 1, 55, C.white); fb.px(gx + 2, 56, C.white);
}

// título: PORTO / CORAL em 3x com gradiente por linha e contorno; k = dissolução 0..1 (1 = totalmente visível)
export function drawTitle(fb, t, k, showStart) {
  const cols = [C.white, C.yellow, C.yellow, C.gold, C.amber, C.orange, C.rust, C.rust];
  const rows = [C.yellow, C.yellow, C.gold, C.gold, C.amber, C.orange, C.orange];
  const tmp = new FB(180, 120, 255);
  const a = bigText(tmp, 'PORTO', 90 - Math.floor(measure('PORTO') * 3 / 2), 22, 3, rows, C.ink);
  const b = bigText(tmp, 'CORAL', 90 - Math.floor(measure('CORAL') * 3 / 2), 52, 3, rows, C.ink);
  const lv = Math.round(k * 16);
  for (let y = 0; y < 120; y++) for (let x = 0; x < 180; x++) { const c = tmp.d[y * 180 + x]; if (c !== 255 && bayer(x, y) < lv) fb.px(x, y + 52, c); }
  if (k >= .99) { report('title-porto', 'PORTO', { x0: a.x0, y0: a.y0 + 52, x1: a.x1, y1: a.y1 + 52 }); report('title-coral', 'CORAL', { x0: b.x0, y0: b.y0 + 52, x1: b.x1, y1: b.y1 + 52 }); }
  if (showStart) {
    const s = 'APERTE START';
    const bx = 90 - (measure(s) >> 1);
    const box = text(fb, s, bx, 160, C.white, C.ink);
    report('title-start', s, box);
  }
}

// falha de boot: faixas de cor aleatórias deslocadas por linha, rolagem, depois preto
export function drawBootFail(fb, x, y, w, h, t, k = 1) {
  const f = Math.floor(t * 15);
  const r = mulberry(f * 31 + 7);
  fb.rect(x, y, w, h, C.ink);
  let j = 0;
  while (j < h) {
    const bh = 1 + Math.floor(r() * 4), off = Math.floor((r() - .5) * 16 * k), col = [C.red, C.blue, C.yellow, C.white, C.magenta, C.green, C.slate][Math.floor(r() * 7)];
    const bw = Math.floor(w * (.3 + r() * .7));
    fb.rect(x + Math.max(0, off), y + j, Math.min(bw, w - Math.max(0, off)), bh, col);
    j += bh + Math.floor(r() * 3);
  }
  fb.rect(x, y + (f * 5) % h, w, 2, C.white);
}
