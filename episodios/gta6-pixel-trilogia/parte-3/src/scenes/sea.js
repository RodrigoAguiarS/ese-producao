// Cena 2 — a travessia: rolagem lateral com parallax sobre o mar. O barco fica fixo no quadro (a câmera o segue); a Ilha Silêncio (ciano, dither)
// cresce no horizonte à direita. Camadas: estrelas (k .05), nuvens baixas (k .15), ondas por profundidade (k .3 → 2), esteira de espuma.
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';
import { text } from '../shared/font.js';
import { report } from '../shared/ui.js';
import { boat } from './dock.js';

const HZ = 112;

// a ilha em ciano: silhueta com dither por altura; sc 0..1 escala; ancorada no horizonte
export function isleShape(fb, cx, hz, sc, t, rise = 1) {
  if (sc <= 0) return;
  const w = Math.round(84 * sc), hmax = Math.round(26 * sc), x0 = cx - (w >> 1);
  const jit = x => { let h = Math.imul((x >> 1) * 374761393 + 17, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return (h % 5) - 2; };
  const prof = x => { const f = x / Math.max(1, w - 1); return Math.max(2, Math.round(hmax * (.3 + .7 * Math.pow(Math.sin(Math.PI * Math.pow(f, .9)), .55))) + (sc > .45 ? jit(x) : 0)); };
  for (let x = 0; x < w; x++) {
    const hh = prof(x), top = hz - hh;
    for (let y = hz - 1; y >= top; y--) {
      const dtop = y - top;
      const c = dtop === 0 ? C.cyan3 : dtop < 2 ? C.cyan : (bayer(x0 + x, y) < 3 && dtop < 7 ? C.cyan : C.cyan2);
      if (bayer(x0 + x, y) < Math.min(16, rise * 22)) fb.px(x0 + x, y, c);
    }
  }
  // bunker do Arquivo 00 no alto da ilha: um bloco com a luz da porta
  if (sc > .5) { const bw = Math.max(6, Math.round(16 * sc)), bh = Math.max(4, Math.round(8 * sc)), bx = cx - (bw >> 1), by = hz - Math.round(hmax * .9) + 1; fb.rect(bx, by - bh, bw, bh, C.cyan2); fb.rect(bx, by - bh, bw, 1, C.cyan3); fb.rect(cx - 1, by - 3, 2, 3, (Math.floor(t * 3) & 1) ? C.white : C.cyan3); }
  // reflexo: três faixas horizontais curtas que tremem de lado (a água devolvendo a ilha)
  for (let i = 0; i < 3; i++) { const rw2 = Math.round(w * (.7 - i * .15)), y = hz + 2 + i * 3, sh = Math.floor(t * 4 + i * 3); for (let x = cx - (rw2 >> 1); x < cx + (rw2 >> 1); x += 11) { const xx = x + ((sh * (i + 1)) % 5); fb.hl(xx, y, 6 - i, i < 1 ? C.cyan : C.cyan2); } }
}

export function drawSea(fb, t, o) {
  const u = o.u, s = u * 22;
  fb.vgrad(0, 0, 180, HZ, [C.ink, C.night, C.nslate, C.blue]);
  const r = mulberry(9); for (let i = 0; i < 42; i++) { const x = mod(Math.floor(r() * 180) - Math.floor(s * .05), 180), y = Math.floor(r() * 96); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  // nuvens baixas em faixas (k .15) e o rastro quente no horizonte
  for (let i = 0; i < 5; i++) { const wx = mod(i * 58 - Math.floor(s * .15), 300) - 60, y = 70 + i * 7 + (i % 2) * 3; fb.rect(wx, y, 46 + (i * 13) % 20, 3, C.nslate); fb.rect(wx + 4, y + 3, 30, 1, C.night); }
  fb.dith(0, HZ - 16, 180, 16, C.plum, C.blue, 6); fb.dith(0, HZ - 6, 180, 6, C.magenta, C.plum, 4);
  fb.rect(0, HZ, 180, 1, C.slate);
  // mar por profundidade: quanto mais perto do espectador, mais rápido o padrão passa para a esquerda
  for (let y = HZ + 1; y < 320; y++) {
    const k = Math.min(1.6, (y - HZ) / 68), sp = .3 + 1.8 * k, off = Math.floor(s * sp);
    for (let x = 0; x < 180; x++) { let c = bayer(x, y) < 5 + Math.min(1, k) * 4 ? C.night : C.nslate; if (((x + off) * 3 + y * 7) % (23 + (y & 3)) === 0 && k > .1) c = C.steel; if (k > .55 && ((x + off + y * 5) % 41) === 0) c = C.silver; fb.px(x, y, c); }
  }
  // ilha: escala cresce do horizonte (sc .28 → 1) e se aproxima da proa
  const sc = .28 + .72 * ease.io(o.island), icx = Math.round(166 - 56 * ease.io(o.island));
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  isleShape(fb, icx, HZ, sc, t, 1);
  // barco com Beto na proa e Seu Tonico no leme; balança 1 px a ~4 fps
  const bob = Math.floor(t * 4) & 1, bx = 34, by = 118 + bob;
  fb.blit(boat(), bx, by, false, o.sprLut);
  const nm = 'MARIA LUZ'; report('boat2', nm, text(fb, nm, bx + 20, by + 25, C.blue, null));
  fb.blit(person('tonico', { pose: 'sit', head: 'side', breath: Math.floor(t * 1.6) & 1 }), bx + 4 - 21, by + 26 - 44, false, o.sprLut);
  fb.blit(person('beto', { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), bx + 70 - 21, by + 27 - 44, false, o.sprLut);
  // esteira de espuma atrás da popa e respingos na proa
  for (let i = 0; i < 16; i++) { const d = mod(i * 7 + Math.floor(s * 3), 64), x = bx + 2 - d, y = 150 + (i % 3) + bob; if (x > -4 && bayer(x, y) < 16 - d / 5) fb.hl(x, y, 3 + (i & 1), (i & 1) ? C.white : C.silver); }
  const rs = mulberry(77); for (let i = 0; i < 9; i++) { const ph = mod(t * 2.2 + rs(), 1), x = bx + 82 + Math.floor(rs() * 6) + Math.round(ph * 8), y = by + 28 - Math.round(Math.sin(ph * Math.PI) * 9); fb.px(x, y, C.white); }
  // fileiras de ondas em primeiro plano (abaixo da caixa de diálogo)
  for (let y = 180; y < 320; y += 11) { const off = Math.floor(s * 2.4); for (let x = -((y * 5 + off) % 29); x < 180; x += 29) fb.hl(x, y + ((x >> 3) & 1), 7, C.slate); }
}
