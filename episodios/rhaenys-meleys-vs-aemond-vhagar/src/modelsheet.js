// Folha de modelos: dragões na mesma câmera (escala honesta), closes e retratos das duas personagens.
import { camera, basis, W, H, norm } from './m3.js';
import { MELEYS, VHAGAR, dragonDraw } from './dragon.js';
import { portrait, RHAENYS, AEMOND } from './portrait.js';
export const DUR = 4;
const L = norm([-.62, .62, .48]);
const POSE = { flap: .34, fold: .28, lag: .15, neckLift: .35, neckCurve: -.1, headPitch: -.12, jaw: .22, tailWave: .08, reach: .15, wavePh: .9 };
const row = (g, e, def, cam, root, pose) => {
  const { items } = dragonDraw(def, { root, pose }, cam, L, null, {});
  items.sort((a, b) => b.z - a.z);
  for (const it of items) it.draw(g, e);
};
const panel = (g, x, y, w, h, bg, fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = bg; g.fillRect(x, y, w, h); fn(); g.restore(); g.strokeStyle = '#fff6'; g.lineWidth = 2; g.strokeRect(x, y, w, h); };
export function draw(t, g, e, ov) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#31407f'); gr.addColorStop(.55, '#9a7fa8'); gr.addColorStop(1, '#f0b97c');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.save(); g.translate(0, -420);
  const c1 = camera([0, 10, 340], [10, 10, 0], 40);
  row(g, e, VHAGAR, c1, { p: [-5, 80, -20], ...basis(Math.PI, 0, 0) }, { ...POSE, flap: .45, jaw: .12 });
  row(g, e, MELEYS, c1, { p: [25, -22, -20], ...basis(0, .08, 0) }, POSE);
  g.restore();
  g.fillStyle = '#fff'; g.font = '700 34px "Barlow SC", sans-serif'; g.fillText('MESMA CÂMERA · MESMA ESCALA', 44, 66);
  panel(g, 30, 780, 500, 530, '#8cb0d4', () => {
    g.translate(-260, 75);
    row(g, null, MELEYS, camera([18, 10, 36], [13.5, 7.5, 0], 26), { p: [0, 0, 0], ...basis(0, .02, -.1) }, { ...POSE, flap: .2, jaw: .55, neckLift: .3, headPitch: -.05 });
  });
  panel(g, 550, 780, 500, 530, '#7a6752', () => {
    g.translate(260, 75);
    row(g, null, VHAGAR, camera([74, 34, 125], [56, 19, 0], 26), { p: [0, 0, 0], ...basis(0, 0, .05) }, { ...POSE, flap: .3, jaw: .6, neckLift: .32, headPitch: -.08 });
  });
  panel(g, 30, 1330, 500, 560, '#44518a', () => { g.translate(280, 1570); g.scale(1.55, 1.55); portrait(g, RHAENYS, { expr: 'resolve', wind: .4, ph: .3 }); });
  panel(g, 550, 1330, 500, 560, '#3a3050', () => { g.translate(800, 1570); g.scale(-1.55, 1.55); portrait(g, AEMOND, { expr: 'cold', wind: .25, ph: .6 }); });
}
