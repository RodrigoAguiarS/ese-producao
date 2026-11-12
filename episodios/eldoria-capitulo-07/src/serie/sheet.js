// Folha de modelo da série (?sheet=1 heróis e criaturas; ?sheet=2 retratos, poses de Kael, paleta). Referência reutilizável.
import { FB, C, LUT, RGB, NPAL, PROTECT, makeOut } from './px.js';
import { text } from './font.js';
import { frame } from './ui.js';
import { drawSide, drawFront, portrait, rasgado, igniraBig, POSE, SPEC, EXPR } from './chars.js';
const qs = new URLSearchParams(location.search), page = +qs.get('sheet');
const fb = new FB(), out = makeOut(document.getElementById('c'));
function bg() { fb.gradV(0, 0, 180, 320, [C.dnavy, C.night, C.night, C.ink]); }
function render() {
  bg();
  if (page === 1) {
    text(fb, 'ELDORIA · HERÓIS (lado/frente/costas)', 4, 3, C.goldL, C.ink);
    const who = ['kael', 'nara', 'iros', 'thessa', 'odrin', 'lia'];
    who.forEach((w, i) => { const y = 46 + i * 42; fb.rect(0, y + 1, 180, 1, C.navy);
      text(fb, SPEC[w].name, 4, y - 30, C.white, C.ink);
      drawSide(fb, 52, y, w, POSE.idle); drawSide(fb, 76, y, w, POSE.walk(1)); drawFront(fb, 102, y, w, 'front'); drawFront(fb, 126, y, w, 'back'); drawSide(fb, 152, y, w, POSE.idle, true); });
    text(fb, 'RASGADOS', 4, 296 - 30, C.white, C.ink);
    rasgado(fb, 40, 300, 0, 14, 1); rasgado(fb, 70, 300, .3, 24, 2); rasgado(fb, 110, 300, .6, 24, 3, { flip: true });
    igniraBig(fb, 150, 262, 0, { len: 30, ember: 1 });
  } else {
    text(fb, 'RETRATOS 32×32', 4, 3, C.goldL, C.ink);
    const ex = ['neutro', 'preocupado', 'decidido', 'espanto', 'dor'];
    ex.forEach((e, i) => { portrait(fb, 4 + i * 35, 14, 'kael', e); });
    ['nara', 'iros', 'thessa', 'odrin', 'lia'].forEach((w, i) => portrait(fb, 4 + i * 35, 52, w, 'neutro'));
    text(fb, 'KAEL · POSES', 4, 90, C.goldL, C.ink);
    const ps = [POSE.hammerUp, POSE.hammerDown, POSE.swing, POSE.hurt, POSE.protect, POSE.kneel, POSE.limp(1), POSE.lookUp, POSE.reach, POSE.raise, POSE.holdSword, POSE.run(0)];
    ps.forEach((p, i) => drawSide(fb, 16 + (i % 6) * 29, 140 + Math.floor(i / 6) * 44, 'kael', p));
    text(fb, 'PALETA (38-41 OURO PROTEGIDO)', 4, 196, C.goldL, C.ink);
    for (let i = 0; i < NPAL; i++) { const x = 4 + (i % 14) * 12, y = 208 + Math.floor(i / 14) * 12; fb.rect(x, y, 11, 11, i); if (PROTECT.has(i)) fb.rect(x, y + 10, 11, 1, C.white); }
    portrait(fb, 60, 250, 'kael', 'espanto', 64);
  }
  out.present(fb, LUT.full); out.show();
}
window.render = render; window.DUR = 1; render(); window.READY = true;
