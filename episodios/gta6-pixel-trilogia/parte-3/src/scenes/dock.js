// Cena 1 — o cais ao fim da noite: Seu Tonico entrega a chave da Ilha Silêncio a Beto; o barco "Maria Luz" amarrado ao fundo.
// Também exporta o barco (sprite lateral, proa à direita) usado na travessia da cena 2.
import { FB, C, T, bayer, mulberry, mod, seg, ease, applyLUT, sprite, outlined } from '../shared/px.js';
import { person } from '../shared/sprites.js';
import { text, measure } from '../shared/font.js';
import { report } from '../shared/ui.js';

export const HZ = 112;
const cache = new Map();
const memo = (k, fn) => { if (!cache.has(k)) cache.set(k, fn()); return cache.get(k); };

// barco de pesca "Maria Luz": casco branco com faixa azul, cabine areia com telhado vermelho, mastro e lanterna amarela
export function boat() {
  return memo('boat', () => outlined(sprite(86, 40, s => {
    s.rect(4, 24, 66, 12, C.white); s.tri(70, 24, 84, 24, 70, 36, C.white);
    s.rect(4, 24, 80, 1, C.silver); s.rect(70, 25, 12, 1, C.silver);
    s.rect(4, 32, 66, 4, C.blue); s.tri(70, 32, 77, 32, 70, 36, C.blue);
    s.rect(2, 26, 3, 10, C.white); s.rect(2, 32, 3, 4, C.blue);
    s.rect(20, 11, 24, 13, C.sand); s.rect(20, 11, 24, 2, C.tan); s.rect(20, 22, 24, 2, C.tan);
    s.rect(18, 8, 28, 3, C.red); s.rect(18, 8, 28, 1, C.hotred);
    s.rect(24, 14, 6, 6, C.sky); s.rect(34, 14, 6, 6, C.sky); s.px(24, 14, C.white); s.px(34, 14, C.white);
    s.rect(55, 5, 2, 19, C.brown); s.rect(52, 2, 8, 3, C.yellow); s.rect(53, 3, 6, 1, C.white);
    s.rect(60, 18, 8, 6, C.dbrown); s.rect(60, 18, 8, 1, C.clay);
  })));
}

export function keySprite() {
  return memo('key', () => outlined(sprite(13, 7, s => {
    s.disc(3, 3, 3, C.gold); s.disc(3, 3, 1, C.ink); s.px(1, 1, C.yellow);
    s.rect(6, 3, 6, 2, C.gold); s.rect(6, 3, 6, 1, C.yellow); s.rect(10, 5, 2, 2, C.gold); s.rect(8, 5, 1, 2, C.gold);
    s.px(6, 2, C.cyan);   // a chave da ilha tem um brilho ciano (o impossível)
  })));
}

// o cais: céu pré-alvorada, mar, barco ao fundo, tábuas do píer e estacas
export function drawDock(fb, t, o) {
  fb.vgrad(0, 0, 180, HZ, [C.ink, C.night, C.nslate, C.blue]);
  const r = mulberry(5); for (let i = 0; i < 46; i++) { const x = Math.floor(r() * 180), y = Math.floor(r() * 100); if ((i + Math.floor(t * 2)) % 6) fb.px(x, y, i % 4 ? C.silver : C.white); }
  fb.dith(0, HZ - 14, 180, 14, C.plum, C.blue, 5);                          // primeiro rastro quente do alvorecer
  fb.rect(0, HZ, 180, 1, C.slate);
  for (let y = HZ + 1; y < 150; y++) for (let x = 0; x < 180; x++) { const k = (y - HZ) / 38; let c = bayer(x, y) < 5 + k * 5 ? C.night : C.nslate; if (((x * 2 + y * 5 + Math.floor(t * 5) * (y & 1 ? 2 : -2)) & 31) === 0) c = C.steel; fb.px(x, y, c); }
  // barco amarrado, balançando 1 px
  const bob = Math.floor(t * 2.4) & 1;
  fb.blit(boat(), 6, 112 + bob, false, null);
  const nm = 'MARIA LUZ'; report('boat1', nm, text(fb, nm, 26, 137 + bob, C.blue, null));
  // píer
  fb.rect(0, 150, 180, 170, C.brown); for (let y = 150; y < 320; y += 6) fb.hl(0, y, 180, C.dbrown); for (let y = 150; y < 320; y += 6) for (let x = ((y - 150) / 6 & 1) * 11; x < 180; x += 37) fb.vl(x, y, 6, C.dbrown);
  fb.rect(0, 148, 180, 3, C.clay); fb.dith(0, 152, 180, 40, C.dbrown, C.brown, 3);
  for (let x = 4; x < 180; x += 30) { fb.rect(x, 134, 3, 16, C.dbrown); fb.rect(x - 1, 132, 5, 3, C.brown); } fb.hl(0, 136, 180, C.brown);
  fb.rect(86, 133, 3, 2, C.tan); fb.line(24, 140, 86, 134, C.tan);                // a corda do barco
  fb.rect(158, 98, 3, 52, C.slate); fb.rect(154, 96, 11, 3, C.steel); fb.rect(156, 98, 7, 2, C.yellow);   // poste de luz
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  for (let k = 0; k < 3; k++) for (let y = -22 - k * 4; y <= 34 + k * 4; y++) for (let x = -26 - k * 5; x <= 26 + k * 5; x++) { const g = fb.get(159 + x, 100 + y); if (g !== T && (x * x) / (26 + k * 5) ** 2 + (y * y) / (30 + k * 4) ** 2 <= 1 && bayer(159 + x, 100 + y) < [4, 2, 1][k]) { const up = { [C.nslate]: C.slate, [C.night]: C.nslate, [C.brown]: C.clay, [C.dbrown]: C.brown, [C.ink]: C.night, [C.slate]: C.steel, [C.blue]: C.sky, [C.steel]: C.silver, [C.clay]: C.tan, [C.plum]: C.magenta }[g]; if (up != null) fb.px(159 + x, 100 + y, up); } }
  fb.rect(158, 98, 3, 52, C.steel); fb.rect(154, 96, 11, 3, C.silver); fb.rect(156, 98, 7, 2, C.yellow);
  // personagens
  const L = o.sprLut, fy = 173;
  const tonico = person('tonico', { pose: 'stand', head: 'front', cyanEyes: !!o.cyanEyes, breath: Math.floor(t * 1.6) & 1 });
  fb.blit(tonico, 126 - 21, fy - 44, true, L);
  const bx = Math.round(o.betoX), walking = !!o.walking;
  fb.blit(person('beto', walking ? { pose: 'walk', f: Math.floor(t * 10) % 4 } : { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), bx - 21, fy - 44, false, L);
  // a chave: do punho de Tonico para a mão de Beto, com brilho ciano (protegido)
  if (o.key && o.key.vis) {
    const k = o.key, x = Math.round(k.x), y = Math.round(k.y);
    fb.blit(keySprite(), x - 6, y - 3, false, null);
    if (Math.floor(t * 7.5) & 1) { fb.px(x - 7, y - 4, C.cyan3); fb.px(x + 7, y + 4, C.cyan3); }
  }
}
