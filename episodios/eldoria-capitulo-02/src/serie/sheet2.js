// Folha de modelo do grupo (Capítulo 2): ?sheet=3 adereços e poses de Kael, Nara e Iros; ?sheet=4 expressões, lobo sombrio, círculo rúnico.
import { FB, C, LUT, makeOut } from './px.js';
import { text } from './font.js';
import { portrait, POSE, EXPR } from './chars.js';
import { hero, heroFront, POSE2, wolfSide, wolfFront, runeCircle, arrow, pawPrint } from './grupo.js';
const qs = new URLSearchParams(location.search), page = +qs.get('sheet');
const fb = new FB(), out = makeOut(document.getElementById('c'));
function render() {
  fb.gradV(0, 0, 180, 320, [C.dnavy, C.night, C.night, C.ink]);
  if (page === 3) {
    text(fb, 'GRUPO · CAP. 2 (adereços e poses)', 4, 3, C.goldL, C.ink);
    const rows = [
      ['KAEL', 'kael', [[POSE.idle, {}], [POSE.walk(1), {}], ['front'], ['back'], [POSE2.gripGlove, {}], [POSE2.guard, { lit: 1 }]]],
      ['', 'kael', [[POSE2.slashUp, { lit: 1 }], [POSE2.slash, { lit: 1 }], [POSE2.give, {}], [POSE2.wave, {}], [POSE.run(1), {}], [POSE.walk(3), {}, true]]],
      ['NARA', 'nara', [[POSE2.bowIdle, {}], [POSE.walk(1), { bowOn: 1 }], ['front', { bowOn: 1 }], ['back', { bowOn: 1 }], [POSE2.aim, {}], [POSE2.loose, {}]]],
      ['', 'nara', [[POSE2.crouchAim, {}], [POSE2.aim, { litArrow: 1 }], [POSE.run(1), { bowOn: 1 }], [POSE2.bowIdle, {}, true]]],
      ['IROS', 'iros', [[POSE.idle, {}], [POSE.walk(1), {}], ['front'], ['back'], [POSE2.cast, { t: .2 }], [POSE2.castLow, { t: .4 }]]],
      ['', 'iros', [[POSE2.study, { t: .1 }], [POSE.run(1), {}], [POSE2.cast, { t: .6 }, true]]],
    ];
    rows.forEach(([name, who, cells], r) => { const y = 50 + r * 44; fb.rect(0, y + 1, 180, 1, C.navy); if (name) text(fb, name, 4, y - 34, C.white, C.ink);
      cells.forEach((c, i) => { const x = 30 + i * 26;
        if (typeof c[0] === 'string') heroFront(fb, x, y, who, c[0], { ...(c[1] || {}), t: .3 });
        else hero(fb, x, y, who, c[0], !!c[2], { ...c[1], t: c[1].t ?? .3 }); }); });
    arrow(fb, 120, 300, 150, 300); arrow(fb, 120, 308, 150, 308, 1); text(fb, 'flechas: comum / rúnica', 4, 300, C.pale, C.ink);
  } else {
    text(fb, 'NARA E IROS · EXPRESSÕES', 4, 3, C.goldL, C.ink);
    const ex = ['neutro', 'preocupado', 'decidido', 'espanto', 'sorriso'];
    ex.forEach((e, i) => { portrait(fb, 4 + i * 35, 14, 'nara', e); portrait(fb, 4 + i * 35, 50, 'iros', e); });
    fb.gradV(0, 86, 180, 234, [C.dgreen, C.teal, C.dgreen]); text(fb, 'LOBO SOMBRIO', 4, 88, C.goldL, C.ink);
    wolfSide(fb, 52, 160, .3, .8, { flip: true, pose: 'stand' }); wolfSide(fb, 135, 160, .5, .8, { pose: 'snarl' });
    wolfSide(fb, 52, 226, .7, .7, { pose: 'howl' }); wolfSide(fb, 135, 226, .9, .7, { pose: 'pinned' }); runeCircle(fb, 135, 226, 34, 6, .9, 1);
    wolfFront(fb, 60, 268, .62, .4, { snarl: 1 }); pawPrint(fb, 140, 300, 1.4, 1);
    text(fb, 'pegada', 128, 280, C.pale, C.ink);
  }
  out.present(fb, LUT.full); out.show();
}
window.render = render; window.DUR = 1; render(); window.READY = true;
