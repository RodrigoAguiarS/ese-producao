// Folhas de modelo do Capítulo 5: ?sheet=7 (o Avesso: céu, vidro, árvores mortas, Muralha torcida, reflexos, Rasgados que se levantam,
// inversão de paleta, cúpula dourada, silhueta, fenda estável) e ?sheet=8 (figuras pequenas de frente/costas, bota, anel, janelas de interface).
import { FB, C, LUT, makeOut, T, DARK } from './px.js';
import { text } from './font.js';
import { POSE } from './chars.js';
import { hero, heroFront, POSE2 } from './grupo.js';
import { iros } from './ceu.js';
import { thessa } from './muralha.js';
import { INV, FLIP, drawSplit, avSky, shards, glassFloor, reflectDraw, mirrorBand, deadTree, twistedWall, rasgadoRise, ripple, portal, invertPlane, dome, silhouette, tinyFront, bootClose, readWin, sepWin } from './avesso.js';
const fb = new FB(), out = makeOut(document.getElementById('c')), S = +new URLSearchParams(location.search).get('sheet');
const MOD = (draw) => (F, x, y) => draw(F, x, y);
function sheet7(t) {
  fb.gradV(0, 0, 180, 320, [C.night, C.ink, C.ink]);
  // painel 1: o Avesso de dia (horizonte em y 62)
  fb.setClip(0, 12, 180, 112);
  avSky(fb, 12, 74, t, { yH: 50, wy0: 0 }); twistedWall(fb, 118, 74, 120, 44, t, { seed: 3 }); twistedWall(fb, 28, 74, 70, 24, t, { seed: 5, drip: 0 });
  glassFloor(fb, 74, 112, 0, t, { horizon: 74, span: 80, glow: 12 });
  for (const [x, h, s] of [[12, 52, 1], [58, 34, 2], [92, 44, 3], [150, 56, 4], [172, 30, 5]]) { deadTree(fb, x, 76, h, s, t); }
  [[40, 98, 3], [84, 90, 4], [128, 104, 5]].forEach(([x, y, s]) => deadTree(fb, x, y, 26 + s * 6, s + 10, t));
  shards(fb, t, 14, 80, 18, 2); fb.noClip();
  text(fb, 'CAP. 5 · O AVESSO', 4, 3, C.pale, C.ink);
  // painel 2: os quatro no vidro com reflexo atrasado
  fb.rect(0, 112, 180, 50, C.ink); glassFloor(fb, 114, 160, 40, t, { horizon: 100, span: 90, glow: 4 });
  const po = [['kael', POSE2.guard], ['nara', POSE2.bowIdle], ['iros', POSE.lookUp], ['thessa', POSE.idle]];
  po.forEach(([w, p], i) => { const x = 22 + i * 34, y = 150;
    const draw = (F, X, Y) => { if (w === 'thessa') thessa(F, X, Y, p, false, { shield: 'back' }); else if (w === 'iros') iros(F, X, Y, p, false, { t }); else hero(F, X, Y, w, p, false, { bowOn: 1 }); };
    reflectDraw(fb, x, y, draw, { t: t - .35, depth: 22, h: 50 }); draw(fb, x, y); });
  text(fb, 'reflexos atrasam', 4, 154, C.steel, C.ink);
  // painel 3: Rasgados que se levantam; inversão (Kael normal, metade, inteiro); cúpula
  fb.rect(0, 162, 180, 58, C.night); glassFloor(fb, 164, 220, 0, t, { horizon: 150, span: 90, glow: 0 });
  [[16, .25, 14], [38, .6, 24], [66, 1, 24], [92, 1, 40]].forEach(([x, k, s], i) => rasgadoRise(fb, x, 206, t + i, k, s, i + 2, { flip: i % 2 === 0 }));
  [0, 1, 2].forEach(i => { const x = 128 + i * 20; drawSplit(fb, F => hero(F, x, 206, 'kael', POSE2.slashUp, false, { lit: 1 }), (X) => i === 2 || (i === 1 && X > x + 1), { x0: x - 20, x1: x + 20, y0: 160, y1: 222 }); });
  text(fb, 'inversão: ouro intacto', 112, 164, C.pale, C.ink);
  // painel 4: cúpula, silhueta, fenda estável
  fb.rect(0, 220, 180, 100, C.ink); glassFloor(fb, 224, 320, 10, t, { horizon: 200, span: 150, glow: 4 });
  dome(fb, 38, 290, 30, 1, t); hero(fb, 38, 290, 'kael', POSE2.slashUp, false, { lit: 1 });
  const src = new FB(); avSky(src, 0, 320, t, { yH: 240 }); glassFloor(src, 262, 320, 0, t, { horizon: 262, span: 80 }); deadTree(src, 130, 266, 40, 3, t);
  for (let x = 0; x < 180; x++) for (let y = 224; y < 262; y++) { const c = fb.get(x, y); }
  fb.rect(80, 228, 100, 40, C.night); avSky(fb, 228, 262, t, { yH: 34, wy0: 0 }); silhouette(fb, 160, 262, 24, t); text(fb, 'silhueta imóvel', 118, 232, C.steel, C.ink);
  fb.rect(78, 266, 102, 52, C.ink); portal(fb, src, 120, 270, 316, 12, 1, t, { dx: 0, dy: 0 }); text(fb, 'fenda estável', 128, 306, C.pale, C.ink);
}
function sheet8(t) {
  fb.gradV(0, 0, 180, 320, [C.dnavy, C.night, C.night, C.ink]);
  text(fb, 'CAP. 5 · FIGURAS E INTERFACE', 4, 3, C.pale, C.ink);
  ['kael', 'nara', 'iros', 'thessa'].forEach((w, i) => { tinyFront(fb, 14 + i * 20, 32, w, 0); tinyFront(fb, 14 + i * 20, 56, w, 1); tinyFront(fb, 100 + i * 20, 32, w, 0, { back: true }); tinyFront(fb, 100 + i * 20, 56, w, 1, { back: true }); });
  text(fb, 'frente', 4, 62, C.pale, C.ink); text(fb, 'costas', 100, 62, C.pale, C.ink);
  fb.rect(0, 70, 180, 76, C.night); glassFloor(fb, 76, 146, 0, t, { horizon: 66, span: 100, glow: 0 }); bootClose(fb, 52, 118, t, 0, { q: .5 }); bootClose(fb, 140, 100, t, 6, {});
  text(fb, 'bota: pouso e ondulação', 4, 72, C.pale, C.ink);
  fb.rect(0, 148, 180, 12, C.ink); readWin(fb, t, 4, 156, .3); readWin(fb, t, 4, 234, 1);
  sepWin(fb, t, 72, 156, 1); sepWin(fb, t, 72, 194, 3);
  const s2 = new FB(); s2.d.fill(T); ripple(fb, 150, 262, .5, 30); ripple(fb, 150, 290, .25, 30);
  ['kael', 'nara', 'iros', 'thessa'].forEach((w, i) => { fb.rect(112 + i * 16, 300, 15, 18, C.night); });
  const LT = [FLIP[0], FLIP[2], FLIP[4]]; text(fb, 'tabelas 0·2·4', 112, 236, C.pale, C.ink);
}
function render(t = 0) { (S >= 8 ? sheet8 : sheet7)(t); out.present(fb, LUT.full); out.show(); }
window.render = render; window.DUR = 1; render(.3); window.READY = true;
