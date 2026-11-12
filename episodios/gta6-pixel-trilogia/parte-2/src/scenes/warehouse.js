// Cena 5 — galpão do Estúdio Maré Alta (Porto): travelling lateral para a esquerda por prateleiras de fitas, mesa com o crachá amarelo
// de MARINA VAZ e a placa do estúdio. Mundo: wx 0..700; câmera em inteiros.
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

const hash = (a, b) => { let h = Math.imul(a * 374761393 + b * 668265263, 1274126177); h = (h ^ (h >>> 13)) >>> 0; return h / 4294967296; };
export const WH = { deskX: 372, signX: 270, shelfX: 440, floor: 172 };
const TAPE = [C.steel, C.slate, C.sand, C.tan, C.brown, C.silver, C.clay, C.nslate];

function tape(fb, x, y, k, glow) {              // fita cassete lateral (8×5)
  fb.rect(x, y, 8, 5, C.ink); fb.rect(x + 1, y + 1, 6, 3, TAPE[k % TAPE.length]); fb.px(x + 2, y + 2, C.ink); fb.px(x + 5, y + 2, C.ink);
  if (glow) { fb.frame(x - 1, y - 1, 10, 7, C.white); }
}

export function drawWarehouse(fb, t, o) {
  const cam = Math.round(o.cam), sx = wx => wx - cam;
  // parede de chapa ondulada (ferrugem/marrom escuro) com colunas, vigas e janelas altas de lua
  fb.rect(0, 0, 180, 188, C.dbrown);
  const pk = cam; for (let x = 0; x < 180; x++) { const u = x + pk; if (u % 6 < 2) fb.vl(x, 0, 188, C.ink); else if (u % 6 === 2) fb.vl(x, 0, 188, C.brown); }
  fb.dith(0, 78, 180, 40, C.ink, C.dbrown, 6);
  for (let wx = 40; wx < 760; wx += 190) { const x = sx(wx); if (x > -40 && x < 190) { fb.rect(x - 1, 84, 30, 34, C.ink); fb.rect(x, 85, 28, 32, C.nslate); fb.rect(x + 13, 85, 2, 32, C.ink); fb.rect(x, 100, 28, 2, C.ink); fb.px(x + 6, 90, C.silver); fb.px(x + 20, 108, C.silver);
      // feixe de luz inclinado (tabuleiro 50 % com borda de 25 %)
      for (let j = 0; j < 90; j++) for (let i = 0; i < 28 + j * .3; i++) { const xx = x + 6 + Math.round(j * .55) + i - 14, yy = 117 + j; if (xx >= 0 && xx < 180 && yy < 190) { const edge = i < 2 || i > 26 + j * .3; if (bayer(xx, yy) < (edge ? 4 : 8)) { const g = fb.get(xx, yy); const up = { [C.dbrown]: C.brown, [C.ink]: C.night, [C.brown]: C.clay }[g]; if (up != null) fb.px(xx, yy, up); } } } } }
  for (let wx = 0; wx < 760; wx += 120) { const x = sx(wx); if (x > -10 && x < 190) { fb.rect(x, 78, 6, 110, C.rust); fb.rect(x, 78, 2, 110, C.orange); fb.rect(x + 4, 78, 2, 110, C.crimson); } }
  fb.rect(0, 80, 180, 5, C.rust); fb.rect(0, 80, 180, 1, C.orange);
  // chão de concreto com poças
  fb.rect(0, 172, 180, 150, C.nslate); fb.dith(0, 172, 180, 40, C.slate, C.nslate, 5);
  for (let wx = 0; wx < 760; wx += 53) { const x = sx(wx + 11); if (x > -30 && x < 190) { fb.ell(x + 8, 176 + (wx % 3) * 4, 10, 2, C.slate); fb.hl(x + 3, 176 + (wx % 3) * 4, 6, C.steel); } }
  for (let x = 0; x < 180; x++) { const u = x + cam; if (u % 40 === 0) fb.vl(x, 172, 30, C.night); }
  // prateleiras de fitas (esquerda e direita da mesa)
  const shelf = (wx, n) => { for (let lv = 0; lv < 3; lv++) { const y = 104 + lv * 22; const x0 = sx(wx); if (x0 > -170 && x0 < 190) { fb.rect(x0, y + 11, n * 10 + 4, 3, C.brown); fb.rect(x0, y + 14, n * 10 + 4, 1, C.ink); for (let i = 0; i < n; i++) tape(fb, x0 + 2 + i * 10, y + 6, i * 3 + lv + hash(wx, i) * 5 | 0, o.glowTape && lv === 1 && i === 5 && wx === WH.shelfX); } fb.rect(x0 - 2, 96, 3, 86, C.brown); fb.rect(x0 + n * 10 + 3, 96, 3, 86, C.brown); } };
  shelf(WH.shelfX, 15); shelf(100, 12);
  // porta do estúdio de controle e placa luminosa (ESTÚDIO / MARÉ ALTA)
  const dx = sx(WH.signX);
  if (dx > -80 && dx < 200) {
    fb.rect(dx + 8, 120, 40, 54, C.ink); fb.rect(dx + 10, 122, 36, 52, C.slate); fb.rect(dx + 14, 126, 12, 20, C.nslate); fb.rect(dx + 30, 126, 12, 20, C.nslate); fb.rect(dx + 14, 150, 12, 20, C.nslate); fb.rect(dx + 30, 150, 12, 20, C.nslate); fb.rect(dx + 26, 146, 3, 8, C.gold);
    fb.rect(dx + 2, 96, 56, 22, C.ink); fb.rect(dx + 3, 97, 54, 20, o.signOn ? C.blue : C.night);
    const on = o.signOn && ((Math.floor(t * 5) % 7) !== 0);
    report('sign1', 'ESTÚDIO', text(fb, 'ESTÚDIO', dx + 30 - (measure('ESTÚDIO') >> 1), 100, on ? C.yellow : C.steel, C.ink));
    report('sign2', 'MARÉ ALTA', text(fb, 'MARÉ ALTA', dx + 30 - (measure('MARÉ ALTA') >> 1), 108, on ? C.white : C.steel, C.ink));
  }
  // mesa com o crachá amarelo e um gravador
  const mx = sx(WH.deskX);
  if (mx > -70 && mx < 200) {
    fb.rect(mx, 148, 60, 5, C.brown); fb.rect(mx, 148, 60, 1, C.clay); fb.rect(mx + 3, 153, 4, 20, C.dbrown); fb.rect(mx + 53, 153, 4, 20, C.dbrown); fb.rect(mx + 3, 160, 54, 2, C.dbrown);
    fb.rect(mx + 36, 140, 18, 8, C.slate); fb.rect(mx + 36, 140, 18, 1, C.steel); fb.disc(mx + 41, 144, 2, C.ink); fb.disc(mx + 49, 144, 2, C.ink); fb.px(mx + 41, 144, C.silver); fb.px(mx + 49, 144, C.silver);
    if (!o.badgeUp || o.badgeUp < 1) {                                            // crachá em cima da mesa (pisca)
      const lift = Math.round((o.badgeUp || 0) * 24), bx = mx + 14, by = 142 - lift;
      fb.rect(bx, by, 14, 7, C.ink); fb.rect(bx + 1, by + 1, 12, 5, C.yellow); fb.rect(bx + 1, by + 1, 12, 1, C.gold); fb.hl(bx + 3, by + 3, 7, C.ink); fb.hl(bx + 3, by + 5, 5, C.ink); fb.px(bx + 7, by - 1, C.silver);
      if (!o.badgeUp && (Math.floor(t * 4) & 1)) { fb.px(bx - 2, by - 2, C.white); fb.px(bx + 16, by + 2, C.white); }
    }
  }
  // lâmpadas penduradas com halo dither e poeira
  for (const lw of [200, 420, 620]) { const x = sx(lw); if (x > -20 && x < 200) { fb.vl(x, 80, 20, C.ink); fb.rect(x - 4, 100, 9, 4, C.steel); fb.rect(x - 3, 104, 7, 2, C.yellow); } }
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  for (const lw of [200, 420, 620]) { const x = sx(lw); if (x > -40 && x < 220) for (let k = 0; k < 3; k++) for (let y = -4 - k * 4; y <= 40 + k * 7; y++) for (let xx = -14 - k * 6; xx <= 14 + k * 6; xx++) if (xx * xx / (14 + k * 6) ** 2 + (y - 18) * (y - 18) / (24 + k * 7) ** 2 <= 1 && bayer(x + xx, 106 + y) < [3, 2, 1][k]) { const g = fb.get(x + xx, 106 + y); const up = { [C.dbrown]: C.brown, [C.ink]: C.night, [C.nslate]: C.slate, [C.slate]: C.steel, [C.brown]: C.clay, [C.rust]: C.orange }[g]; if (up != null) fb.px(x + xx, 106 + y, up); } }
  const rd = mulberry(31); for (let i = 0; i < 26; i++) { const x = Math.floor(rd() * 180), y = 84 + Math.floor(rd() * 90), yy = y + Math.round(Math.sin(t * 1.3 + i) * 3); if ((i + Math.floor(t * 3)) % 3) fb.px(mod(x - cam * .3 + Math.round(Math.cos(t + i) * 2), 180), yy, C.silver); }
  // Beto (de lado, andando para a esquerda)
  fb.blit(person('beto', o.walking ? { pose: 'walk', f: Math.floor(t * 10) % 4 } : { pose: 'stand', breath: Math.floor(t * 1.6) & 1 }), Math.round(o.bx - cam) - 21, WH.floor - 44, true, o.sprLut);
}
