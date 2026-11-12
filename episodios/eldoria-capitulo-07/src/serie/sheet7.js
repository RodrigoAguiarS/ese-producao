// Folhas de modelo do Capítulo 7: ?sheet=11 (Aurin: lado em 5 poses, frente e costas, retratos na paleta cheia e na da memória, figura pequena,
// a espada antes da brasa, a estátua do monumento) e ?sheet=12 (a tabela da memória, o friso, a porta dos guardiões, a lanterna de Ignira,
// a linha da fronteira, a primeira Chama, o Avesso de cabeça para baixo em meia resolução).
import { FB, W, H, C, LUT, T, RGB, makeOut, bayer, lerp } from './px.js';
import { text } from './font.js';
import { aurinSide, aurinFront, aurinPortrait, aurinTiny, AURIN_POSE, VIGIL, RAISE_BACK, oldSword, statue, pedestal, MEM, LUT_MEM, half, skyInverted, frontier, firstFlame, lantern, guardianDoor, frieze } from './aurin.js';
import { igniraBig } from './chars.js';
const fb = new FB(), out = makeOut(document.getElementById('c')), S = +new URLSearchParams(location.search).get('sheet');
function sheet11(t) {
  fb.gradV(0, 0, W, H, [C.dnavy, C.night, C.ink]);
  text(fb, 'CAP. 7 · AURIN', 4, 3, C.pale, C.ink);
  fb.rect(0, 14, W, 46, C.slate);
  ['idle', 'vigil', 'look', 'raise', 'plant'].forEach((p, i) => aurinSide(fb, 18 + i * 34, 56, AURIN_POSE[p], false, { t }));
  text(fb, 'lado: pose, vigília, olhar, erguer, cravar', 4, 16, C.white, C.ink);
  fb.rect(0, 62, W, 56, C.slate);
  aurinFront(fb, 28, 112, 'front', { ...VIGIL, t }); aurinFront(fb, 70, 112, 'back', { t }); aurinFront(fb, 112, 112, 'back', { ...RAISE_BACK, t }); aurinSide(fb, 150, 112, AURIN_POSE.idle, true, { t });
  text(fb, 'frente · costas · erguer · espelho', 4, 64, C.white, C.ink);
  // retratos: paleta cheia (3 expressões) e paleta da memória
  ['serena', 'decidida', 'triste'].forEach((e, i) => aurinPortrait(fb, 6 + i * 36, 124, e));
  aurinPortrait(fb, 116, 124, 'serena', 32, { map: MEM }); text(fb, 'memória', 150, 140, C.silver, C.ink);
  // figuras pequenas e a espada antes da brasa (engaste vazio) × depois (a brasa)
  fb.rect(0, 162, W, 28, C.slate); for (let i = 0; i < 4; i++) aurinTiny(fb, 14 + i * 16, 186, t + i * .2, { raise: i === 3 });
  const A = new FB(180, 320); igniraBig(A, 0, 0, t); // (só para conferir que a escala grande da série continua a mesma)
  oldSword(fb, 100, 170, 0, { len: 16 }); oldSword(fb, 120, 170, 0, { len: 16, ember: 1 }); text(fb, 'antes · depois', 92, 178, C.pale, C.ink);
  // a estátua (2×) sobre o pedestal com o nome
  fb.rect(0, 192, W, 128, C.night); statue(fb, 54, 300, t); pedestal(fb, 54, 300, 64, 18, 'AURIN');
  aurinFront(fb, 136, 300, 'front', { ...VIGIL, t, map: null }); text(fb, 'estátua 2× · Aurin 1×', 92, 196, C.pale, C.ink);
}
function sheet12(t) {
  fb.gradV(0, 0, W, H, [C.dnavy, C.night, C.ink]);
  text(fb, 'CAP. 7 · MEMÓRIA, TEMPLO, CRIPTA', 4, 3, C.pale, C.ink);
  // paleta: cheia × memória (o vermelho e o ouro sobrevivem)
  for (let i = 0; i < 42; i++) { fb.rect(4 + (i % 21) * 8, 14 + Math.floor(i / 21) * 7, 7, 6, i); fb.rect(4 + (i % 21) * 8, 30 + Math.floor(i / 21) * 7, 7, 6, MEM[i]); }
  text(fb, 'cheia / memória', 4, 45, C.silver, C.ink);
  // friso: os quatro painéis
  for (let i = 0; i < 4; i++) frieze(fb, 4 + i * 44, 56, 42, 40, i, t);
  // a porta dos guardiões e a lanterna
  fb.rect(0, 100, W, 96, C.stoneD); guardianDoor(fb, 50, 112, 68, 80, t, { hi: 3 });
  fb.rect(96, 100, 84, 96, C.slate); for (let y = 100; y < 196; y++) for (let x = 96; x < 180; x++) if ((x + y) % 9 === 0) fb.px(x, y, C.stoneD);
  lantern(fb, 138, 140, 30, 1); igniraBig(fb, 138, 132, t, { len: 26, lit: 1, ember: 1, up: true });
  // a memória em meia resolução: o Avesso de cabeça para baixo, Aurin, a fronteira e a primeira Chama
  const M = new FB(90, 60); M.gradV(0, 0, 90, 60, [C.night, C.dnavy, C.navy]); skyInverted(M, 26, t, { top: 0 });
  for (let x = 0; x < 90; x++) { const h = 44 + Math.round(Math.abs((x % 30) - 15) * .5); for (let y = h; y < 60; y++) M.px(x, y, y === h ? C.stone : C.stoneD); }
  aurinTiny(M, 46, 50, t); frontier(M, 45, 32, 30, .8, t);
  const D = new FB(180, 120); for (let y = 0; y < 120; y++) for (let x = 0; x < 180; x++) D.d[y * 180 + x] = M.d[(y >> 1) * 90 + (x >> 1)];
  fb.blit(D, 0, 198); text(fb, 'memória 90×160 dobrada', 4, 200, C.white, C.ink);
  firstFlame(fb, 160, 300, t, 1);
  return [198, 318];
}
function render(t = 0) { const mem = S >= 12 ? sheet12(t) : (sheet11(t), null);
  if (mem) out.present(fb, LUT.full, LUT_MEM, (x, y) => y >= mem[0] && y < mem[1] && x < 150 && y > 210); else out.present(fb, LUT.full); out.show(); }
window.render = render; window.DUR = 1; render(.3); window.READY = true;
