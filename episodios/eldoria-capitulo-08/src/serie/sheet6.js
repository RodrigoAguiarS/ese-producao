// Folhas de modelo do Capítulo 6: ?sheet=9 (o Arauto Rubro: revelação por tabela em 4 degraus, a figura inteira, máscara e coroa em close, a luz de Ignira no vidro)
// e ?sheet=10 (Odrin com tipoia, Lia, moradores de Vau-do-Ferro, Rasgado que olha para cima, vapor, janelas novas: inimigo "?????" e a caixa muda de Ignira).
import { FB, W, H, C, LUT, T, makeOut, bayer, lerp } from './px.js';
import { text } from './font.js';
import { POSE } from './chars.js';
import { arauto, applyReveal, rasgadoLook, odrin2, odrinFront, ODRIN, lia2, villager, steam, bucket, bossWin, silentBox, goldColumn, glint, emberPortrait } from './coroa.js';
const fb = new FB(), out = makeOut(document.getElementById('c')), S = +new URLSearchParams(location.search).get('sheet'), MASK = new Uint8Array(W * H);
const RED = [C.night, C.dnavy, C.navy, C.violet, C.plum, C.dred];
function cloudsky(y0, y1, t) { for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) { const v = (y - y0) / (y1 - y0), q = v * (RED.length - 1), a = Math.floor(q); let c = RED[bayer(x, y) < q - a ? Math.min(RED.length - 1, a + 1) : a];
  const band = Math.sin(y * .2 + Math.sin(x * .05 + y * .03) * 2.2); if (band > .5 && bayer(x, y) < (band - .5) * 1.8) c = v > .4 ? C.red : C.plum; fb.px(x, y, c); } }
function sheet9(t) {
  fb.gradV(0, 0, W, H, [C.night, C.ink]); MASK.fill(0);
  text(fb, 'CAP. 6 · O ARAUTO RUBRO', 4, 3, C.pale, C.ink);
  // linha 1: revelação por tabela, degraus 0..4 (a figura é a própria nuvem)
  const steps = [0, 1, 2, 3, 4]; fb.setClip(0, 14, W, 74); cloudsky(14, 74, t); fb.noClip();
  const reg = [];
  steps.forEach((n, i) => { const cx = 18 + i * 36; fb.setClip(cx - 18, 14, cx + 18, 74); const m = new Uint8Array(W * H); arauto(fb, cx, 42, 13, t, { n, mask: m, bottom: 74 }); fb.noClip();
    for (let k = 0; k < m.length; k++) if (m[k] && (k % W) >= cx - 18 && (k % W) < cx + 18) { MASK[k] = m[k]; reg[k] = n; } text(fb, String(n), cx - 2, 66, C.white, C.ink); });
  text(fb, 'tabela 0 → 4', 4, 76, C.steel, C.ink);
  // linha 2: a figura inteira (degrau 4), com a escala dos heróis
  fb.setClip(0, 86, W, 214); cloudsky(86, 214, t); arauto(fb, 90, 132, 28, t, { n: 4, mask: MASK, bottom: 214 }); fb.noClip();
  for (let k = 86 * W; k < 214 * W; k++) if (MASK[k]) reg[k] = 4;
  for (let i = 0; i < 4; i++) { fb.rect(70 + i * 12, 205, 2, 6, C.ink); fb.px(70 + i * 12, 204, C.skin); }
  text(fb, 'manto = nuvem escurecida', 4, 88, C.pale, C.ink);
  // linha 3: máscara e coroa em close (reflexo da vila); e a luz de Ignira se espalhando no vidro
  fb.setClip(0, 220, 90, 318); cloudsky(220, 318, t); arauto(fb, 45, 290, 40, t, { n: 4, mask: MASK, bottom: 318 }); fb.noClip();
  fb.setClip(90, 220, 180, 318); cloudsky(220, 318, t); arauto(fb, 135, 290, 40, t, { n: 4, mask: MASK, bottom: 318, goldHit: .8 }); goldColumn(fb, 135, 318, 262, 4, 1, t); fb.noClip();
  for (let k = 220 * W; k < 318 * W; k++) if (MASK[k]) reg[k] = 4;
  text(fb, 'close', 4, 222, C.pale, C.ink); text(fb, 'ouro no vidro', 94, 222, C.pale, C.ink);
  return reg;
}
function sheet10(t) {
  fb.gradV(0, 0, W, H, [C.dnavy, C.night, C.ink]);
  text(fb, 'CAP. 6 · VAU-DO-FERRO', 4, 3, C.pale, C.ink);
  fb.rect(0, 14, W, 50, C.slate);
  odrin2(fb, 20, 58, ODRIN.sling, false); const b = odrin2(fb, 52, 58, ODRIN.pour, false); bucket(fb, b.back[0], b.back[1], .7); odrin2(fb, 84, 58, ODRIN.lead, false); odrinFront(fb, 112, 58, 'front'); odrinFront(fb, 136, 58, 'back');
  lia2(fb, 156, 58, POSE.idle, false); lia2(fb, 170, 58, POSE.cower, true);
  text(fb, 'Odrin (tipoia) · Lia', 4, 16, C.white, C.ink);
  fb.rect(0, 66, W, 30, C.dbrown); for (let i = 0; i < 12; i++) villager(fb, 8 + i * 14, 92, i, i % 2);
  text(fb, 'moradores', 4, 68, C.white, C.ink);
  fb.rect(0, 98, W, 40, C.night); [0, .5, 1].forEach((k, i) => rasgadoLook(fb, 30 + i * 50, 132, t, 20, 3 + i, k, { flip: true })); text(fb, 'Rasgado para e olha', 4, 100, C.pale, C.ink);
  fb.rect(0, 140, W, 46, C.dred); steam(fb, 40, 184, t, t - 1.2, { d: 4 }); steam(fb, 110, 184, t, t - .4, { d: 4 }); text(fb, 'vapor', 4, 142, C.white, C.ink);
  bossWin(fb, t, 6, 190, 90, 'ARAUTO RUBRO', { flash: true });
  silentBox(fb, t, 8, 222, 164, t - 2);
  for (let i = 0; i < 4; i++) glint(fb, 120 + i * 12, 200, t + i * .1, .3 + i * .25);
  fb.rect(0, 270, W, 50, C.ink); goldColumn(fb, 90, 318, 274, 6, 1, t); text(fb, 'coluna dourada', 4, 272, C.goldL, C.ink);
  return null;
}
function render(t = 0) { const reg = (S >= 10 ? sheet10 : sheet9)(t); out.present(fb, LUT.full);
  if (reg) out.post(u => { for (let n = 1; n <= 4; n++) { const m = new Uint8Array(W * H); for (let k = 0; k < m.length; k++) if (MASK[k] && reg[k] === n) m[k] = MASK[k]; applyReveal(u, fb.d, m, LUT.full, n); } });
  out.show(); }
window.render = render; window.DUR = 1; render(.3); window.READY = true;
