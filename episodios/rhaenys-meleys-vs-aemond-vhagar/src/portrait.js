// Retratos 80s em três quartos, olhando para a direita (Aemond é desenhado espelhado: o lado próximo é o do tapa-olho).
// Construção de STYLE §2: rosto de ovo longo, olhos amendoados na metade da cabeça, sobrancelhas longas, nariz em plano de sombra + um traço.
import { cel, path, poly, ribbon, flutter, line, mix, rgba, TAU, LWK } from '/styles/cel-anime-80s/demo/cel.js';

export const RHAENYS = {
  id: 'rhaenys', age: 1,
  skin: { f: '#f0c6ae', s: '#b98076', h: '#ffe6d6', l: '#5a2e2e' },
  hair: { f: '#dfe1ea', s: '#9199b4', h: '#ffffff', l: '#3c4164' },
  eye: { f: '#6d5aa8', s: '#2e2360', h: '#c5b6ff' }, lash: '#2a2036', white: '#fbf7f2',
  metal: { f: '#3f3b52', s: '#23202f', h: '#8b86a8', l: '#100d16' }, accent: { f: '#c8232e', s: '#7a1230', h: '#ff7a64', l: '#3f0a1e' }, trim: { f: '#c98a44', s: '#7a4a22', h: '#ffd993', l: '#3f2010' },
};
export const AEMOND = {
  id: 'aemond', age: 0,
  skin: { f: '#efcfbd', s: '#a98489', h: '#fff0e4', l: '#4e2c34' },
  hair: { f: '#e5e0d2', s: '#8e8796', h: '#fffdf2', l: '#3a3546' },
  eye: { f: '#5e7cc4', s: '#25325f', h: '#bcd0ff' }, lash: '#1e1a28', white: '#f7f4f0',
  metal: { f: '#25232e', s: '#111018', h: '#5f5b72', l: '#07060b' }, accent: { f: '#25232e', s: '#111018', h: '#5f5b72', l: '#07060b' }, trim: { f: '#d4aa52', s: '#7c5a22', h: '#fff0b0', l: '#3a2610' },
};
const EX = {
  resolve: { open: .86, lid: .32, brow: [7, -3, 1], mouth: 'set' },
  scan: { open: .95, lid: .14, brow: [1, -1, 2], mouth: 'closed', look: [.5, -.2] },
  fear: { open: 1.1, lid: -.15, brow: [-6, -5, 4], mouth: 'part', look: [.3, .2] },
  peace: { open: .35, lid: .5, brow: [-3, 1, 2], mouth: 'closed', look: [0, .4] },
  cold: { open: .72, lid: .44, brow: [8, -5, .5], mouth: 'smirk' },
  rage: { open: .9, lid: .3, brow: [11, -6, 0], mouth: 'part' },
};
const FACE = [[-58, -42], [-61, 0], [-60, 34], [-53, 62], [-40, 86], [-20, 104], [6, 113], [23, 106], [36, 92], [44, 76], [47, 62], [52, 44], [54, 30], [48, 17], [51, 0], [52, -42], [16, -64], [-34, -64]];
const NECK = [[-30, 66], [14, 90], [20, 142], [-44, 142]];

function eye(g, P, cx, cy, w, h, far, E) {
  const open = Math.max(0, E.open), lid = E.lid || 0, W2 = w / 2, X = u => cx + u * W2;
  const inY = cy + h * .08, outY = cy - h * .12, topY = cy - h * .5 * open + lid * h * .34, botY = cy + h * .44 * Math.min(1, open + .25);
  const dirO = far ? 1 : -1;   // far = olho do lado do nariz para a direita
  if (open > .08) {
    const WP = path([[X(-dirO), inY, 1], [X(-dirO * .4), topY + h * .06], [X(dirO * .3), topY], [X(dirO), outY, 1], [X(dirO * .45), botY], [X(-dirO * .4), botY - h * .02]], true);
    g.save(); g.clip(WP); g.fillStyle = P.white; g.fill(WP); g.fillStyle = mix(P.white, P.skin.s, .55); g.fillRect(cx - w, topY - 6, w * 2, h * .24 + 6);
    const iw = w * (far ? .17 : .25), ih = h * .47, ix = cx + (E.look?.[0] || 0) * w * .15, iy = cy + h * .08 + (E.look?.[1] || 0) * h * .14;
    const IR = new Path2D(); IR.ellipse(ix, iy, iw, ih, 0, 0, TAU);
    g.fillStyle = P.eye.f; g.fill(IR); g.save(); g.clip(IR); g.fillStyle = P.eye.s; g.fillRect(ix - iw, iy - ih, iw * 2, ih * .95);
    g.fillStyle = P.eye.h; g.beginPath(); g.ellipse(ix, iy + ih * .92, iw, ih * .5, 0, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - iw * .35, iy - ih * .35, iw * .4, ih * .25, -.5, 0, TAU); g.fill(); g.beginPath(); g.arc(ix + iw * .4, iy + ih * .32, iw * .18, 0, TAU); g.fill();
    g.restore();
    line(g, [[X(dirO * .95), outY + h * .12], [X(dirO * .5), botY + 1], [X(dirO * .05), botY + 1.5]], mix(P.skin.l, P.skin.f, .35), 1);
  }
  const t = h * .19;
  if (open > .08) cel(g, [[X(-dirO * 1.03), inY + 1, 1], [X(-dirO * .4), topY + h * .05 - t * .6], [X(dirO * .3), topY - t * .75], [X(dirO * .95), outY - t], [X(dirO * 1.25), outY - t * 2.1, 1], [X(dirO * 1.03), outY + t * .5], [X(dirO * .3), topY + t * .45], [X(-dirO * .4), topY + h * .05 + t * .35], [X(-dirO * .98), inY + t * .6, 1]], { f: P.lash });
  else cel(g, [[X(-dirO), inY, 1], [X(0), cy + h * .22], [X(dirO * 1.05), outY + h * .04], [X(dirO * 1.2), outY - t, 1], [X(dirO), outY + t * .8], [X(0), cy + h * .22 + t * .8], [X(-dirO * .98), inY + t * .5, 1]], { f: P.lash });
}
function brow(g, P, ix, iy, ox, oy, B) { const a = [ix, iy + B[0]], c = [ox, oy + B[1]], m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - B[2]]; cel(g, [[a[0], a[1] - 1.6, 1], [m[0], m[1] - 1.8], [c[0], c[1] - .2, 1], [m[0], m[1] + 1.3], [a[0], a[1] + 1.6, 1]], { f: P.lash }); }

export function portrait(g, P, o = {}) {
  const E = { ...EX[o.expr || 'resolve'], ...(o.E || {}) }, ph = o.ph || 0, wind = o.wind ?? .3;
  const hairSt = { f: P.hair.f, s: P.hair.s, h: P.hair.h, l: P.hair.l, lw: 1.6 };
  const so = k => [-k, -k * .8];
  const rim = o.rim ? { c: o.rim, d: [2.2, -1.6] } : null;
  // cabelo atrás
  if (P.id === 'rhaenys') {
    for (let k = 0; k < 2; k++) { const sp = flutter(-54, -58 + k * 18, Math.PI + .38 - k * .1, 300 - k * 40, 16, 13 * wind + 3, 1, ph * TAU + k, -(30 + k * 30) * wind); cel(g, ribbon(sp, u => Math.pow(1 - u, .75) * 44 + 3), { ...hairSt, so: so(5), rim, clipFn: (gg) => { for (let i = 0; i < 12; i++) { const q = sp[i + 2]; gg.fillStyle = P.hair.s; gg.fillRect(q[0] - 30, q[1] - 2 + i % 2 * 3, 60, 2.5); } } }); }
  } else {
    for (let k = 0; k < 5; k++) { const sp = flutter(-60 + k * 7, -52 + k * 30, Math.PI + .42 - k * .1, 250 - k * 22, 14, 11 * wind + 2, 1, ph * TAU + k * 1.7, -(14 + k * 18) * wind); cel(g, ribbon(sp, u => Math.pow(1 - u, .85) * 42 + 1), { ...hairSt, f: k % 2 ? P.hair.s : P.hair.f, so: so(6), rim }); }
  }
  // armadura e pescoço
  cel(g, poly(NECK), { f: P.skin.f, s: P.skin.s, l: P.skin.l, lw: 1.3, sh: [[[-40, 64], [22, 62], [22, 100], [8, 116], [-22, 104], [-40, 86]]] });
  const a = P.metal, tr = P.trim;
  cel(g, [[-210, 340], [-200, 212], [-146, 158], [-62, 140], [46, 140], [120, 156], [170, 206], [176, 340]], { f: a.f, s: a.s, so: [-30, -8], h: a.h, ho: [7, 5], l: a.l, lw: 2, rim });
  cel(g, [[-205, 214], [-175, 165], [-122, 160], [-86, 200], [-108, 256], [-192, 262]], { f: P.accent.f, s: P.accent.s, so: [-10, -8], h: P.accent.h, ho: [4, 3], l: P.accent.l, lw: 2 });
  // gorjal: placa baixa de metal com friso (não um anel)
  cel(g, [[-70, 150], [-44, 132], [40, 132], [66, 150], [52, 166], [-56, 166]], { f: a.f, s: a.s, so: [-8, -4], h: a.h, ho: [3, 2], l: a.l, lw: 1.6 });
  line(g, [[-58, 156], [0, 150], [56, 156]], tr.f, 2.2);
  for (let i = -1; i <= 1; i++) line(g, [[20 + i * 44, 170], [22 + i * 48, 330]], a.l, 1.3);
  // rosto
  cel(g, FACE, { f: P.skin.f, s: P.skin.s, l: P.skin.l, lw: 1.3, h: P.skin.h, sh: [[[92, 30], [92, 130], [20, 112], [38, 98], [44, 80], [47, 62], [50, 42], [54, 30]]], rim: o.skinRim ? { c: o.skinRim, d: [2, -1] } : null });
  g.fillStyle = rgba('#ff9a9a', .16); g.beginPath(); g.ellipse(-26, 50, 14, 4.5, 0, 0, TAU); g.fill();
  if (P.age) { line(g, [[-44, 42], [-38, 47], [-30, 49]], mix(P.skin.l, P.skin.f, .5), .9); line(g, [[12, 58], [20, 66], [26, 74]], mix(P.skin.l, P.skin.f, .55), .9); }
  g.fillStyle = P.skin.s; g.beginPath(); g.moveTo(40, 42); g.lineTo(44, 52); g.lineTo(37, 55); g.lineTo(37, 49); g.closePath(); g.fill(); line(g, [[36, 56], [43, 54]], P.skin.l, 1.1);
  // boca
  const m = E.mouth, mx = 20, my = 76, lc = P.skin.l;
  if (m === 'part') { const M = path([[mx - 11, my, 1], [mx, my - 2], [mx + 10, my, 1], [mx + 3, my + 8], [mx - 4, my + 8]], true); g.fillStyle = '#5a1a2a'; g.fill(M); g.strokeStyle = lc; g.lineWidth = 1.2; g.stroke(M); }
  else if (m === 'smirk') line(g, [[mx - 11, my + 1], [mx, my], [mx + 9, my - 3]], lc, 1.3);
  else line(g, [[mx - 11, my + 1], [mx - 3, my - .5], [mx + 9, my + 1]], lc, 1.3);
  line(g, [[mx - 4, my + 6.5], [mx + 4, my + 6.5]], mix(lc, P.skin.f, .5), .9);
  // olhos
  eye(g, P, -20, 22, 42, 37, false, E);
  if (P.id === 'aemond') {
    // tapa-olho sobre o olho próximo; cicatriz sai por baixo
    eye(g, P, 36, 20, 24, 34, true, E);
    cel(g, poly([[-46, 2], [-2, 2], [4, 16], [-4, 44], [-40, 46], [-50, 26]]), { f: '#17151d', s: '#0a0910', so: [-6, -5], h: '#55506a', ho: [3, 2], l: '#050409', lw: 1.6 });
    line(g, [[-50, 8], [-90, -24]], '#17151d', 3.4); line(g, [[-2, 6], [52, -28]], '#17151d', 3.4);
    line(g, [[-18, 46], [-16, 58], [-22, 70]], mix(P.skin.l, '#a03a3a', .4), 1.4);
  } else eye(g, P, 36, 20, 24, 34, true, E);
  // sobrancelhas + cabelo da frente
  const B = E.brow;
  if (P.id !== 'aemond') brow(g, P, 2, -6, -42, -2, B); else brow(g, P, 2, -6, -42, -2, [B[0] + 1, B[1], B[2]]);
  brow(g, P, 28, -8, 49, -2, B);
  const cap = P.id === 'rhaenys'
    ? [[-68, 6], [-78, -44], [-58, -88], [-16, -104], [28, -100], [58, -78], [62, -48], [54, -22], [30, -46], [-14, -58], [-50, -38]]
    : [[-74, 22], [-84, -38], [-62, -88], [-20, -106], [26, -102], [58, -80], [66, -46], [58, -2], [36, -36], [-6, -58], [-54, -24]];
  cel(g, cap, { ...hairSt, so: so(9), rim });
  // mechas com pontas irregulares e anel de luz em ziguezague
  const L2 = P.id === 'rhaenys' ? [[-40, -84, -16, -92, -32, -30, 0], [-12, -94, 18, -92, 4, -32, 3], [16, -90, 48, -74, 36, -24, 5], [-68, -60, -38, -82, -58, -8, -4]] : [[-52, -84, -22, -94, -48, -2, -5], [-22, -96, 8, -96, -14, -14, 2], [6, -94, 40, -82, 22, -6, 4], [36, -80, 62, -52, 54, 16, 6], [-72, -54, -48, -74, -68, 26, -6]];
  for (const [x0, y0, x1, y1, tx, ty, b] of L2) {
    const mx2 = (x0 + x1) / 2, my2 = (y0 + y1) / 2, dx = tx - mx2, dy = ty - my2, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    cel(g, [[x0, y0], [x0 + dx * .55 + nx * b, y0 + dy * .55 + ny * b], [tx, ty, 1], [x1 + dx * .5 + nx * b * .7, y1 + dy * .5 + ny * b * .7], [x1, y1]], { ...hairSt, l: mix(P.hair.l, P.hair.s, .4), lw: 1, so: so(5) });
  }
  g.save(); g.fillStyle = mix(P.hair.h, '#ffffff', .35); g.beginPath();
  for (let i = 0; i <= 8; i++) { const a2 = Math.PI * 1.12 + (Math.PI * .72) * i / 8; const xx = -6 + Math.cos(a2) * 60, yy = -12 + Math.sin(a2) * 58 + (i % 2) * 8; g[i ? 'lineTo' : 'moveTo'](xx, yy); }
  for (let i = 8; i >= 0; i--) { const a2 = Math.PI * 1.12 + (Math.PI * .72) * i / 8; const xx = -6 + Math.cos(a2) * 66, yy = -12 + Math.sin(a2) * 66; g.lineTo(xx, yy); }
  g.closePath(); g.fill(); g.restore();
  if (P.id === 'rhaenys') {
    // tranças em coroa
    const band = [[-62, -44], [-44, -78], [-4, -94], [40, -84], [58, -60]];
    for (let i = 0; i < 9; i++) { const k = i / 8, A = i < 8 ? band[Math.floor(k * (band.length - 1))] : band[band.length - 1], B2 = band[Math.min(band.length - 1, Math.floor(k * (band.length - 1)) + 1)], f = k * (band.length - 1) - Math.floor(k * (band.length - 1)); const cx = A[0] + (B2[0] - A[0]) * f, cy = A[1] + (B2[1] - A[1]) * f; cel(g, path([[cx - 10, cy - 4], [cx + 2, cy - 11], [cx + 12, cy - 2], [cx + 2, cy + 8]], true), { f: P.hair.f, s: P.hair.s, so: [-3, -2], l: P.hair.l, lw: 1, h: P.hair.h, ho: [1.5, 1.5] }); }
  }
}
