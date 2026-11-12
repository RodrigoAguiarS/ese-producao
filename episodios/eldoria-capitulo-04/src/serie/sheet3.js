// Folha de modelo do Capítulo 3 (?sheet=5): Iros com as estrelas prateadas do manto, poses novas, retratos, astrolábio, telescópio,
// RELÓGIO DO CÉU em quatro horas, figuras pequenas, Rasgados nos três tamanhos e a fenda.
import { FB, C, LUT, makeOut } from './px.js';
import { text } from './font.js';
import { portrait, POSE, rasgado } from './chars.js';
import { hero, POSE2 } from './grupo.js';
import { iros, irosFront, irosPortrait, EXPR3, POSE3, astrolabe, telescope, skyClock, tiny, fenda } from './ceu.js';
const fb = new FB(), out = makeOut(document.getElementById('c'));
function render() {
  fb.gradV(0, 0, 180, 320, [C.dnavy, C.night, C.night, C.ink]);
  text(fb, 'CAP. 3 · IROS E O CÉU', 4, 3, C.goldL, C.ink);
  const row1 = [[POSE.idle], [POSE.walk(1)], ['front'], ['back'], [POSE2.cast, 1], [POSE3.climb(1)]];
  const row2 = [[POSE3.crank(1)], [POSE3.strap], [POSE3.point], [POSE.run(1)], [POSE3.fall], [POSE.idle, 0, true]];
  [row1, row2].forEach((row, r) => { const y = 52 + r * 42; fb.rect(0, y + 1, 180, 1, C.navy);
    row.forEach(([p, g, fl], i) => { const x = 22 + i * 27; if (typeof p === 'string') irosFront(fb, x, y, p, { t: .3 }); else iros(fb, x, y, p, !!fl, { t: .3, glow: g ? 1 : 0 }); }); });
  ['neutro', 'agitado', 'espanto', 'preocupado', 'decidido'].forEach((e, i) => irosPortrait(fb, 4 + i * 35, 100, EXPR3[e] || e));
  portrait(fb, 4, 136, 'nara', EXPR3.ironico); text(fb, 'Nara irônica', 40, 148, C.pale, C.ink);
  hero(fb, 130, 168, 'nara', POSE3.leap, false, { bowOn: 1 }); hero(fb, 158, 168, 'nara', POSE3.shield, false, {});
  astrolabe(fb, 34, 206, 26, .4, { rings: [.35, -.5, .9], glow: 1 });
  telescope(fb, 90, 206, .5, 46, 1, { lens: .5 });
  [.15, .6, .92, 1.3].forEach((ph, i) => skyClock(fb, .3, 4 + i * 44, 236, ph, { pips: ph > .8 && ph < 1 ? 2 : undefined }));
  ['kael', 'nara', 'iros'].forEach((w, i) => tiny(fb, 132 + i * 14, 222, w, i, { ember: w === 'kael' }));
  rasgado(fb, 22, 312, .2, 14, 1, { flip: true }); rasgado(fb, 54, 312, .4, 24, 2, { flip: true }); rasgado(fb, 100, 312, .6, 40, 3, { flip: true });
  fenda(fb, 150, 312, 40, .3, 1, 2);
  text(fb, 'pequeno · comum · grande', 4, 268, C.pale, C.ink);
  out.present(fb, LUT.full); out.show();
}
window.render = render; window.DUR = 1; render(); window.READY = true;
