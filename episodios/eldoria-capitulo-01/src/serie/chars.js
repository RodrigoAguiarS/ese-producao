// chars.js — referência visual executável dos personagens da série (rig + cabeças + retratos + criaturas + Ignira).
// Rig: membros em cápsula, 3 tons por luz do alto à esquerda, contorno de 1 px em tinta; cabeças desenhadas à mão (ASCII).
import { FB, T, C, DARK, LIGHT, sprFromRows, outline, bayer, hash, clamp, step, mod } from './px.js';

// —— cápsula sombreada (3 tons) ——
const LX = -.6, LY = -.8;
export function capsule(fb, x0, y0, x1, y1, r, [d, m, l], hi = true) {
  const minx = Math.floor(Math.min(x0, x1) - r - 1), maxx = Math.ceil(Math.max(x0, x1) + r + 1), miny = Math.floor(Math.min(y0, y1) - r - 1), maxy = Math.ceil(Math.max(y0, y1) + r + 1);
  const vx = x1 - x0, vy = y1 - y0, L2 = vx * vx + vy * vy || 1e-6;
  for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
    const px = x + .5, py = y + .5; let u = ((px - x0) * vx + (py - y0) * vy) / L2; u = clamp(u, 0, 1);
    const cx = x0 + vx * u, cy = y0 + vy * u, dx = px - cx, dy = py - cy, dd = Math.hypot(dx, dy);
    if (dd > r + .15) continue;
    const s = dd > 1e-3 ? (dx * LX + dy * LY) / Math.max(r, .8) : 0;
    fb.px(x, y, s > .38 && hi ? l : s < -.3 ? d : m);
  }
}
function rot(x, y, len, a) { return [x + Math.sin(a) * len, y + Math.cos(a) * len]; }

// —— cabeças (ASCII). Lado: virado para a direita. Letras: h/H cabelo, s/S/L pele, e olho, g/G óculos de bronze/lente,
//    b barba, w branco, p pena, c capuz, o óculos redondos (Iros), r trança ——
const HEADS = {
  kael: {
    side: [
      '....H..h..',
      '..hHHhhHh.',
      '.hhHHHhhhh',
      'hhhhgggg..',
      'hhhgGGGgs.',
      '.hhhggggs.',
      '.hhsssseL.',
      '..hSssssL.',
      '...SSsss..',
      '....SSs...'],
    front: [
      '..h.HH.h..',
      '.hHhHHhHh.',
      'hhHHHHHHhh',
      'hgGGggGGgh',
      'hgGGggGGgh',
      'hsssssssSh',
      'hseLssesSh',
      '.sssssssS.',
      '.SsssssSS.',
      '..SSSSSS..'],
    back: [
      '..h.HH.h..',
      '.hHhHHhHh.',
      'hhHHHHHHhh',
      'hggggggggh',
      'hhhhhhhhhh',
      'hhhHHhhhhh',
      'hhhhhhhhhh',
      '.hhhhhhhh.',
      '.ShhhhhhS.',
      '..SSSSSS..'],
  },
  odrin: {
    side: [
      '..........',
      '...sssss..',
      '..sLLssss.',
      '.ssLsssss.',
      '.Sssssess.',
      '.SSbsssLs.',
      '.Sbbbbbbs.',
      '..bwwwwbb.',
      '...wwwwb..',
      '....wwb...'],
    front: [
      '..........',
      '..ssssss..',
      '.sLLsssss.',
      '.sLssssss.',
      'Ssesssess.',
      'SsssLsssS.',
      'Sbbbbbbbb.',
      '.bwwwwwwb.',
      '..wwwwww..',
      '...wwww...'],
    back: [
      '..........',
      '..ssssss..',
      '.sLLsssss.',
      '.sLssssss.',
      'Sssssssss.',
      'SssssssSS.',
      'SSsssssSS.',
      '.bSSSSSb..',
      '..wwwwww..',
      '...wwww...'],
  },
  lia: {
    side: [
      '..hhhh..',
      '.hHHHhh.',
      'hhHHhhhs',
      'hhhsssss',
      'rhhssesL',
      'rhSsssss',
      'r.SSsss.',
      'r..SSs..'],
    front: [
      '.hhhhhh.',
      'hHHHHHHh',
      'hhHhhHhh',
      'hsssssSh',
      'hseLsesh',
      'rssssssr',
      'r.SSSS.r',
      'r......r'],
    back: [
      '.hhhhhh.',
      'hHHHHHHh',
      'hhHhhHhh',
      'hhhhhhhh',
      'hhhhhhhh',
      'rhhhhhhr',
      'r.SSSS.r',
      'r......r'],
  },
  nara: {
    side: [
      '..pcccc...',
      '.pcCCCcc..',
      '.ccCCcccc.',
      'cccchhhhc.',
      'ccchhsssc.',
      'ccchssseL.',
      'cc.hSssss.',
      'c...SSss..',
      '....SSs...',
      '..........'],
    front: [
      '...cccc...',
      '.pcCCCCc..',
      'pcCCCCCCc.',
      'ccchhhhccc',
      'cchsssshcc',
      'ccsesseScc',
      'cc.sssSS.c',
      'c..SSSS..c',
      '..........',
      '..........'],
    back: [
      '...cccc...',
      '.pcCCCCc..',
      'pcCCCCCCc.',
      'cccCCCcccc',
      'ccccCcccccc'.slice(0, 10),
      'cccccccccc',
      'cccccccccc',
      'c.cccccc.c',
      '..........',
      '..........'],
  },
  iros: {
    side: [
      '...hhhh...',
      '..hHHHhh..',
      '.hhHHhhhh.',
      'rhhhhssss.',
      'rhhhsssss.',
      '.hhsooooL.',
      '.hhsoeso..',
      '..hSssss..',
      '...SSss...',
      '....SS....'],
    front: [
      '...hhhh...',
      '.hhHHHHhh.',
      'hhHHhhHHhh',
      'hhssssssh.',
      'hssssssssh',
      'hooooooooh',
      'hoeoLoeosh',
      '.sssssssS.',
      '..SsssSS..',
      '...SSSS...'],
    back: [
      '...hhhh...',
      '.hhHHHHhh.',
      'hhHHhhHHhh',
      'hhhhhhhhhh',
      'hhhrrhhhhh',
      'hhhrrhhhhh',
      'hhhhhhhhhh',
      '.ShhhhhhS.',
      '..SSSSSS..',
      '...SSSS...'],
  },
  thessa: {
    side: [
      '...hhhh...',
      '..hHHHhh..',
      '.hhHhhhhs.',
      'hhhhssss..',
      'hhhsssssL.',
      'rhhsssses.',
      'rhhSsssss.',
      'r..SSsss..',
      'r...SSs...',
      'r.........'],
    front: [
      '..hhhhhh..',
      '.hHHHHHHh.',
      'hhHhhhhHhh',
      'hssssssssh',
      'hssssssssh',
      'hsesLsesSh',
      '.sssssssS.',
      '.SsssssSS.',
      '..SSSSSS..',
      '..........'],
    back: [
      '..hhhhhh..',
      '.hHHHHHHh.',
      'hhHhhhhHhh',
      'hhhhhhhhhh',
      'hhhhrrhhhh',
      'hhhhrrhhhh',
      '.hhhrrhhh.',
      '.SSSrrSSS.',
      '....rr....',
      '....rr....'],
  },
};

// —— especificação de cada personagem (cores por índice; ver REFERENCIA-VISUAL.md) ——
export const SPEC = {
  kael: { name: 'KAEL', h: 1, skin: [C.skinS, C.skin, C.skinL], hair: [C.dbrown, C.brown], top: [C.dnavy, C.teal, C.tealL], bottom: [C.night, C.slate, C.steel],
    boots: [C.umber, C.dbrown, C.brown], apron: [C.dbrown, C.brown, C.tan], glove: [C.brown, C.tan, C.sand], gog: [C.bronze, C.pale], legL: 5, torso: 9, arm: 4 },
  odrin: { name: 'ODRIN', h: 1.06, skin: [C.skinS, C.skin, C.skinL], hair: [C.silver, C.white], top: [C.brown, C.tan, C.sand], bottom: [C.night, C.slate, C.steel],
    boots: [C.umber, C.dbrown, C.brown], apron: [C.ink, C.umber, C.dbrown], legL: 5, torso: 10, arm: 4.5, wide: 1.25 },
  lia: { name: 'LIA', h: .66, skin: [C.skinS, C.skin, C.skinL], hair: [C.dbrown, C.brown], top: [C.brown, C.mustard, C.sand], bottom: [C.brown, C.mustard, C.sand],
    boots: [C.umber, C.dbrown, C.brown], dress: true, legL: 3.2, torso: 6, arm: 3 },
  nara: { name: 'NARA', h: 1, skin: [C.skinS, C.skin, C.skinL], hair: [C.ink, C.night], top: [C.brown, C.tan, C.sand], bottom: [C.umber, C.dbrown, C.brown],
    boots: [C.umber, C.dbrown, C.brown], cloak: [C.dgreen, C.green, C.lgreen], legL: 5, torso: 9, arm: 4 },
  iros: { name: 'IROS', h: 1.1, skin: [C.skinS, C.skinL, C.skinL], hair: [C.red, C.orange], top: [C.night, C.dnavy, C.navy], bottom: [C.night, C.dnavy, C.navy],
    boots: [C.umber, C.dbrown, C.brown], robe: true, legL: 5.5, torso: 10, arm: 4.5 },
  thessa: { name: 'THESSA', h: 1.04, skin: [C.umber, C.skinD, C.skinS], hair: [C.ink, C.night], top: [C.steel, C.silver, C.white], bottom: [C.dred, C.red, C.hot],
    boots: [C.slate, C.steel, C.silver], armor: true, legL: 5, torso: 9.5, arm: 4.2 },
};
function headMap(sp, who) {
  return { h: sp.hair[0], H: sp.hair[1], s: sp.skin[1], S: sp.skin[0], L: sp.skin[2], e: C.ink, g: C.bronze, G: C.pale, b: C.silver, w: C.white,
    p: C.white, c: sp.cloak ? sp.cloak[1] : C.green, C: sp.cloak ? sp.cloak[2] : C.lgreen, o: C.silver, r: who === 'lia' ? C.brown : sp.hair[0] };
}
const headCache = {};
function head(who, view) { const k = who + view; if (!headCache[k]) headCache[k] = sprFromRows(HEADS[who][view], headMap(SPEC[who], who)); return headCache[k]; }

// —— poses (ângulos em rad a partir da vertical para baixo; + = para a frente) ——
export const POSE = {
  idle: { lean: 0, th: [.05, -.05], kn: [0, 0], sh: [.12, -.1], el: [.25, .2] },
  walk: f => { const a = [.42, .18, -.3, .18][mod(f, 4)], b = [-.3, .18, .42, .18][mod(f, 4)]; const up = [0, -1, 0, -1][mod(f, 4)];
    return { lean: .05, bob: up, th: [a, b], kn: [mod(f, 4) === 1 ? .5 : .15, mod(f, 4) === 3 ? .5 : .15], sh: [-b * .9, -a * .9], el: [.35, .35] }; },
  limp: f => { const k = mod(f, 4); return { lean: .18, bob: [0, -1, 1, 0][k], th: [[.35, .1, -.15, .05][k], [-.2, .05, .3, .1][k]], kn: [[.1, .6, .2, .3][k], [.15, .2, .1, .5][k]], sh: [.5, -.2], el: [1.2, .3] }; },
  hammerUp: { lean: -.05, th: [.15, -.12], kn: [.1, .05], sh: [2.6, -.15], el: [.4, .3], item: { k: 'hammer', a: 3.4 } },
  hammerDown: { lean: .2, th: [.18, -.1], kn: [.2, .05], sh: [1.2, -.1], el: [.2, .3], item: { k: 'hammer', a: 1.5 } },
  hammerHold: { lean: 0, th: [.05, -.05], kn: [0, 0], sh: [.3, -.1], el: [.6, .2], item: { k: 'hammer', a: .8 } },
  swing: { lean: .35, th: [.6, -.35], kn: [.3, .1], sh: [1.5, -.4], el: [0, .3], item: { k: 'hammer', a: 1.7 } },
  hurt: { lean: -.35, th: [-.15, .2], kn: [.3, .2], sh: [-.6, -.9], el: [.8, .6] },
  protect: { lean: .55, crouch: 5, th: [1.1, .3], kn: [1.9, 1.6], sh: [1.2, .9], el: [1.0, 1.2] },
  kneel: { lean: .25, crouch: 5, th: [1.4, -.2], kn: [1.5, 2.6], sh: [.4, .2], el: [.4, .3] },
  lookUp: { lean: -.12, th: [.05, -.05], kn: [0, 0], sh: [.1, -.1], el: [.2, .2], lookUp: 1 },
  reach: { lean: .2, th: [.3, -.2], kn: [.2, .1], sh: [1.45, .2], el: [.05, .3] },
  raise: { lean: -.05, th: [.15, -.15], kn: [0, 0], sh: [2.9, 2.6], el: [.15, .2], item: { k: 'sword', a: 3.1 } },
  holdSword: { lean: 0, th: [.1, -.1], kn: [0, 0], sh: [.9, .7], el: [1.5, 1.6], item: { k: 'sword', a: 3.05 } },
  bellows: f => ({ lean: .25, th: [.25, -.15], kn: [.15, .1], sh: [1.1 + [0, .25, .4, .25][mod(f, 4)], 1.0 + [0, .25, .4, .25][mod(f, 4)]], el: [.4, .4] }),
  run: f => { const a = [.8, .2, -.6, .2][mod(f, 4)], b = [-.6, .2, .8, .2][mod(f, 4)];
    return { lean: .3, bob: [0, -1, 0, -1][mod(f, 4)], th: [a, b], kn: [mod(f, 4) === 1 ? 1.1 : .4, mod(f, 4) === 3 ? 1.1 : .4], sh: [-b, -a], el: [.9, .9] }; },
  cower: { lean: .1, crouch: 4, th: [.9, .7], kn: [1.8, 1.8], sh: [1.6, 1.5], el: [1.6, 1.6] },
};
export function lerpPose(a, b, f) {
  const o = {}; for (const k of ['lean', 'bob', 'crouch', 'lookUp']) o[k] = (a[k] || 0) + ((b[k] || 0) - (a[k] || 0)) * f;
  for (const k of ['th', 'kn', 'sh', 'el']) o[k] = [0, 1].map(i => a[k][i] + (b[k][i] - a[k][i]) * f);
  o.item = f < .5 ? a.item : b.item; if (a.item && b.item && a.item.k === b.item.k) o.item = { k: a.item.k, a: a.item.a + (b.item.a - a.item.a) * f };
  return o;
}

// —— itens ——
function hammer(fb, x, y, a) {   // cabo + cabeça de ferro
  const [hx, hy] = rot(x, y, 7, a);
  capsule(fb, x, y, hx, hy, .7, [C.dbrown, C.brown, C.tan]);
  const nx = Math.cos(a), ny = -Math.sin(a);
  capsule(fb, hx - nx * 2.2, hy - ny * 2.2, hx + nx * 2.6, hy + ny * 2.6, 1.6, [C.slate, C.steel, C.silver]);
}
export function swordSmall(fb, x, y, a, lit = 0) {   // Ignira em escala de sprite
  const [gx, gy] = rot(x, y, -2, a), [tx, ty] = rot(x, y, 13, a);
  capsule(fb, gx, gy, x, y, .6, [C.ink, C.dbrown, C.brown]);
  capsule(fb, x, y, tx, ty, .9, lit ? [C.gold, C.goldL, C.goldW] : [C.steel, C.silver, C.white]);
  const nx = Math.cos(a), ny = -Math.sin(a);
  fb.line(x - nx * 2.5, y - ny * 2.5, x + nx * 2.5, y + ny * 2.5, C.gold);
  fb.px(x, y, lit ? C.goldW : C.goldL);
}

// —— personagem de lado (virado à direita; flip = à esquerda). (x, y) = ponto entre os pés no chão ——
export function drawSide(fb, x, y, who, pose, flip = false, opt = {}) {
  const sp = SPEC[who], k = sp.h, S = new FB(40, 48), ox = 20, oy = 44;
  const legL = sp.legL * k, torso = sp.torso * k, arm = sp.arm * k, wide = sp.wide || 1;
  const crouch = pose.crouch || 0, bob = pose.bob || 0;
  const hipX = ox, hipY = oy - legL * 2 + crouch + bob;
  const [shX, shY] = rot(hipX, hipY, -torso, pose.lean || 0);
  const dk = c => c.map(v => DARK[v]);
  const leg = (i, cols, bootCols) => {
    const [kx, ky] = rot(hipX + (i ? -1 : 0), hipY, legL, pose.th[i]); const [ax, ay] = rot(kx, ky, legL, pose.th[i] - pose.kn[i]);
    capsule(S, hipX + (i ? -1 : 0), hipY, kx, ky, 1.5 * wide, cols); capsule(S, kx, ky, ax, ay, 1.3 * wide, cols);
    capsule(S, ax - .5, ay - .3, ax + 2.2, ay + .4, 1.1, bootCols);
  };
  const armF = (i, cols) => {
    const sx = shX + (i ? -1 : 1), sy = shY + 1; const [ex, ey] = rot(sx, sy, arm, pose.sh[i]); const [hx, hy] = rot(ex, ey, arm, pose.sh[i] + pose.el[i]);
    capsule(S, sx, sy, ex, ey, 1.25, cols); capsule(S, ex, ey, hx, hy, 1.1, cols);
    const big = who === 'kael' && i === 1 ? 1.9 : 1.2;   // Kael: luva de forja grande na mão esquerda (de trás quando virado à direita)
    capsule(S, hx, hy, hx, hy, big, who === 'kael' && i === 1 ? sp.glove : sp.skin);
    return [hx, hy];
  };
  // ordem: braço de trás, perna de trás, tronco, perna da frente, cabeça, braço da frente
  if (sp.cloak) capsule(S, shX - 2, shY + 1, hipX - 3, hipY + 3, 2.6, dk(sp.cloak));
  if (who === 'iros') { capsule(S, shX - 4, shY + 2, shX - 4, shY + 7, 2.5, [C.dbrown, C.bronze, C.mustard]); S.disc(shX - 4, shY + 4.5, 1, C.dbrown); }
  if (who === 'thessa') { capsule(S, shX - 1, shY + 2, hipX - 1, hipY + 6, 4.2, [C.slate, C.steel, C.silver]); S.disc(shX - 1, shY + 7, 1.6, C.mustard); }
  armF(1, dk(sp.top));
  leg(1, dk(sp.bottom), dk(sp.boots));
  capsule(S, hipX, hipY, shX, shY + 1, 3 * wide, sp.top);
  if (sp.apron) { const [mx, my] = rot(hipX, hipY, -torso * .8, pose.lean || 0); capsule(S, mx + 1.6, my, hipX + 1.8, hipY + 3, 1.6, sp.apron); }
  if (sp.dress || sp.robe) capsule(S, hipX, hipY - 1, hipX + .5, hipY + (sp.robe ? legL * 1.7 : 4), sp.robe ? 3.4 : 3, sp.top);
  if (sp.armor) { capsule(S, shX, shY + 2, shX, shY + 2, 2.4, sp.top); capsule(S, hipX, hipY - 1, hipX, hipY + 3, 3, sp.bottom); }
  leg(0, sp.bottom, sp.boots);
  const H = head(who, 'side'), up = pose.lookUp ? -1 : 0;
  S.blit(H, Math.round(shX - H.w / 2 + 1), Math.round(shY - H.h + 1 + up));
  if (pose.lookUp) S.px(Math.round(shX - H.w / 2 + 1) + 7, Math.round(shY - H.h + 1 + up) + 5, C.ink);
  const [hx, hy] = armF(0, sp.top);
  if (pose.item?.k === 'hammer') hammer(S, hx, hy, pose.item.a);
  if (pose.item?.k === 'sword') swordSmall(S, hx, hy, pose.item.a, opt.lit);
  const O = outline(S);
  if (opt.map) for (let i = 0; i < O.d.length; i++) if (O.d[i] !== T) O.d[i] = opt.map[O.d[i]];
  fb.blit(O, flip ? x - (O.w - ox - 1) : x - ox - 1, y - oy - 1, flip);
  return { headX: flip ? x - (shX - ox) : x + (shX - ox), headY: y - (oy - shY) - H.h };
}

// —— de frente / de costas (simétrico) ——
export function drawFront(fb, x, y, who, view = 'front', o = {}) {
  const sp = SPEC[who], k = sp.h, S = new FB(40, 48), ox = 20, oy = 44;
  const legL = sp.legL * k, torso = sp.torso * k, arm = sp.arm * k, wide = sp.wide || 1;
  const hipY = oy - legL * 2 + (o.crouch || 0), shY = hipY - torso;
  const back = view === 'back', armA = o.arms || [.15, .15], el = o.el || [.15, .15];
  if (sp.cloak && back) capsule(S, ox, shY + 2, ox, hipY + 4, 4.5, sp.cloak);
  for (const s of [-1, 1]) { capsule(S, ox + s * 1.6, hipY, ox + s * 2, oy - 2, 1.5 * wide, s < 0 ? sp.bottom : sp.bottom.map(v => DARK[v])); capsule(S, ox + s * 2, oy - 1.5, ox + s * 2.3, oy - .8, 1.2, sp.boots); }
  capsule(S, ox, hipY, ox, shY + 2, 3.2 * wide, sp.top);
  if (sp.dress || sp.robe) capsule(S, ox, hipY - 1, ox, hipY + (sp.robe ? legL * 1.7 : 4), sp.robe ? 3.8 : 3.4, sp.top);
  if (sp.apron && !back) capsule(S, ox, shY + 4, ox, hipY + 3, 2.2, sp.apron);
  if (sp.apron && back) { S.line(ox - 3, shY + 3, ox + 3, hipY - 1, sp.apron[0]); S.line(ox + 3, shY + 3, ox - 3, hipY - 1, sp.apron[0]); }
  if (who === 'iros' && back) { S.disc(ox, shY + 5, 3.2, C.bronze); S.disc(ox, shY + 5, 2, C.dbrown); S.disc(ox, shY + 5, .8, C.mustard); }
  if (who === 'thessa' && back) { capsule(S, ox, shY + 3, ox, hipY + 3, 4.5, [C.slate, C.steel, C.silver]); S.disc(ox, shY + 7, 2, C.mustard); }
  const hands = [];
  for (const s of [-1, 1]) { const a = armA[s < 0 ? 0 : 1], e = el[s < 0 ? 0 : 1];
    const sx = ox + s * 3.6 * wide, sy = shY + 2, ex = sx + s * Math.sin(a) * arm, ey = sy + Math.cos(a) * arm * (a > 1.6 ? -1 : 1) * (a > 1.6 ? -Math.cos(a) : 1);
    const [ex2, ey2] = [sx + s * Math.sin(a) * arm, sy + Math.cos(a) * arm], [hx, hy] = [ex2 + s * Math.sin(a + e) * arm * (o.inward ? -1 : 1), ey2 + Math.cos(a + e) * arm];
    const cols = (back ? s > 0 : s < 0) ? sp.top : sp.top.map(v => DARK[v]);
    capsule(S, sx, sy, ex2, ey2, 1.25, cols); capsule(S, ex2, ey2, hx, hy, 1.1, cols);
    const glove = who === 'kael' && ((s < 0) !== back);   // luva grande na mão esquerda do personagem
    capsule(S, hx, hy, hx, hy, glove ? 1.9 : 1.2, glove ? sp.glove : sp.skin); hands.push([hx, hy]); }
  const H = head(who, back ? 'back' : 'front');
  S.blit(H, Math.round(ox - H.w / 2), Math.round(shY - H.h + 2));
  const O = outline(S); fb.blit(O, x - ox - 1, y - oy - 1);
  return { hands: hands.map(([a, b]) => [x + a - ox, y + b - oy]), headY: y - (oy - shY) - H.h + 2 };
}

// —— retratos procedurais (busto 3/4 virado à direita): base + olhos/sobrancelhas + boca; tamanho em px ——
// expr: { brow: -1 (preocupado) … +1 (bravo), eye: 0..1 (abertura), wide: 0/1, mouth: 'n'|'o'|'grit'|'smile'|'flat' }
export const EXPR = {
  neutro: { brow: 0, eye: .8, mouth: 'flat' }, preocupado: { brow: -1, eye: .9, mouth: 'n' }, decidido: { brow: .8, eye: .7, mouth: 'grit' },
  espanto: { brow: -.6, eye: 1, wide: 1, mouth: 'o' }, dor: { brow: -.9, eye: .35, mouth: 'grit' }, sorriso: { brow: -.2, eye: .6, mouth: 'smile' },
};
export function portrait(fb, x, y, who, expr = 'neutro', size = 32, bg = true) {
  const sp = SPEC[who], E = typeof expr === 'string' ? EXPR[expr] : expr, s = size / 32;
  const P = new FB(size, size), cx = 15.5 * s, cy = 14.5 * s, R = 9.2 * s;
  if (bg) P.gradV(0, 0, size, size, [C.navy, C.dnavy, C.night]);
  const put = (X, Y, c) => P.px(X, Y, c);
  // ombros e roupa
  for (let Y = Math.floor(23 * s); Y < size; Y++) for (let X = 0; X < size; X++) { const u = (X - 15 * s) / (13 * s), v = (Y - 31 * s) / (9 * s); if (u * u + v * v < 1)
    put(X, Y, u < -.45 ? sp.top[0] : u > .25 ? sp.top[2] : sp.top[1]); }
  if (sp.apron) for (let Y = Math.floor(26 * s); Y < size; Y++) for (let X = Math.floor(13 * s); X < 21 * s; X++) put(X, Y, Y < 27.5 * s ? sp.apron[2] : sp.apron[1]);
  if (sp.cloak) for (let Y = Math.floor(21 * s); Y < size; Y++) for (let X = 0; X < size; X++) { const u = (X - 15 * s) / (15 * s), v = (Y - 33 * s) / (12 * s); if (u * u + v * v < 1 && (u < -.25 || u > .55)) put(X, Y, sp.cloak[u < 0 ? 1 : 2]); }
  // pescoço
  for (let Y = Math.floor(20 * s); Y < 25 * s; Y++) for (let X = Math.floor(13 * s); X < 19 * s; X++) put(X, Y, X < 15 * s ? sp.skin[0] : sp.skin[1]);
  // rosto (oval 3/4)
  for (let Y = 0; Y < size; Y++) for (let X = 0; X < size; X++) { const u = (X + .5 - cx) / (R * .92), v = (Y + .5 - cy) / (R * 1.08), jaw = v > .3 ? (u + .25) * .5 : 0;
    if (u * u + v * v + jaw * jaw * .0 < 1 - Math.max(0, v - .55) * Math.max(0, -u + .2) * 1.8) { const sh = u * LX + v * LY; put(X, Y, sh > .3 ? sp.skin[2] : sh < -.62 ? sp.skin[0] : sp.skin[1]); } }
  hair(P, who, s, cx, cy, R, sp);
  // olhos (direito maior, 3/4)
  const ey = Math.round(cy + 1 * s), eyes = [[cx + .5 * s, 1], [cx + 5.6 * s, .8]];
  for (const [ex, ew] of eyes) {
    const w = Math.max(2, Math.round(3 * s * ew)), h = Math.max(1, Math.round((E.wide ? 3.2 : 2.4) * s * E.eye));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(ex) + i, ey - Math.floor(h / 2) + j, E.wide && (i === 0 || i === w - 1) && j === 0 ? sp.skin[1] : C.white);
    put(Math.round(ex) + w - 1 - (E.wide ? 1 : 0), ey, C.ink); if (h > 1) put(Math.round(ex) + w - 1 - (E.wide ? 1 : 0), ey - 1, C.ink);
    if (s > 1.4) { put(Math.round(ex) + w - 2, ey, C.ink); put(Math.round(ex) + w - 2, ey - 1, C.ink); }
    // sobrancelha: inclinação pelo humor
    const by = ey - Math.ceil(h / 2) - Math.max(1, Math.round(1.3 * s));
    for (let i = -1; i <= w; i++) { const tilt = Math.round(E.brow * (i - w / 2) / Math.max(1, w) * 2 * s * (ex > cx + 2 * s ? 1 : -1)); put(Math.round(ex) + i, by + tilt, sp.hair[0]); if (s > 1.4) put(Math.round(ex) + i, by + tilt + 1, sp.hair[0]); }
  }
  // nariz e boca
  put(Math.round(cx + 6.8 * s), Math.round(cy + 3.6 * s), sp.skin[0]); put(Math.round(cx + 7.2 * s), Math.round(cy + 4.4 * s), sp.skin[0]);
  const mx = Math.round(cx + 3.4 * s), my = Math.round(cy + 6.6 * s), mw = Math.round(3.4 * s);
  const M = { flat: () => { for (let i = 0; i < mw; i++) put(mx + i, my, sp.skin[0]); },
    n: () => { for (let i = 0; i < mw; i++) put(mx + i, my + (i === 0 || i === mw - 1 ? 1 : 0), sp.skin[0]); },
    smile: () => { for (let i = 0; i < mw; i++) put(mx + i, my - (i === 0 || i === mw - 1 ? 1 : 0), sp.skin[0]); },
    o: () => { const r = Math.max(1, Math.round(1.1 * s)); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) put(mx + 1 + i, my + 1 + j, Math.abs(i) === r || Math.abs(j) === r ? sp.skin[0] : C.dred); },
    grit: () => { for (let i = 0; i < mw; i++) { put(mx + i, my, C.white); put(mx + i, my - 1, sp.skin[0]); put(mx + i, my + 1, sp.skin[0]); } } };
  (M[E.mouth] || M.flat)();
  if (who === 'odrin') beard(P, s, cx, cy, sp);
  const O = outline(P); fb.blit(O, x - 1, y - 1);
}
function hair(P, who, s, cx, cy, R, sp) {
  const [d, l] = sp.hair, inHead = (X, Y) => { const u = (X + .5 - cx) / (R * .92), v = (Y + .5 - cy) / (R * 1.08); return u * u + v * v < 1; };
  const A = (X, Y, c) => P.px(X, Y, c);
  const W = P.w;
  for (let Y = 0; Y < W; Y++) for (let X = 0; X < W; X++) {
    const u = (X + .5 - cx) / R, v = (Y + .5 - cy) / R, a = Math.atan2(v, u);
    if (who === 'kael') {   // três mechas grandes para cima e para trás + óculos de bronze na testa
      const cap = v < -.25 + .15 * u && u * u + v * v < 1.25;
      const spike = v < -.6 && v > -1.75 && (() => { for (const [su, sw] of [[-.75, .32], [-.15, .3], [.4, .26]]) { const tip = -1.75 + Math.abs(su) * .35; if (Math.abs(u - su + (v + .6) * .55) < sw * (v - tip) / (-.6 - tip) * 1.0) return 1; } return 0; })();
      const back = u < -.55 && v < .55 && v > -1.0 && u > -1.2 && u * u + v * v < 1.45;
      if (cap || spike || back) A(X, Y, (u + v * .9 < -1.05 || (spike && (X + Y) % 5 === 0)) ? d : (u * LX + v * LY > .7 ? l : d === sp.hair[0] && v < -1 ? l : d));
      if (cap && v > -.75 && v < -.38 && u > -.5) A(X, Y, Math.hypot(u - .22, v + .56) < .16 || Math.hypot(u + .3, v + .58) < .16 ? C.pale : C.bronze);
    } else if (who === 'odrin') { if (u < -.6 && v > -.2 && v < .5 && inHead(X, Y)) A(X, Y, sp.hair[1]); }
    else if (who === 'lia') { const cap = v < -.2 && u * u + v * v < 1.2, side = u < -.4 && v < .7 && v > -.95 && u > -1.15 && u * u + v * v < 1.5; const braid = Math.abs(u + 1.05) < .2 && v > .2 && v < 1.6;
      if (cap || side || braid) A(X, Y, braid && Math.floor(Y / 2) % 2 ? sp.hair[1] : (v < -.75 ? l : d)); }
    else if (who === 'nara') { const hood = u * u + v * v < 1.55 && !(u > -.15 && v > -.45 && inHead(X, Y)); if (hood && v < 1.3) A(X, Y, u * LX + v * LY > .5 ? sp.cloak[2] : u < -.7 ? sp.cloak[0] : sp.cloak[1]);
      if (u > -.15 && v > -.55 && v < -.3 && inHead(X, Y)) A(X, Y, d);
      if (Math.abs(u + .55 + (v + 1.05) * .6) < .1 && v < -.9 && v > -1.7) A(X, Y, C.white); }
    else if (who === 'iros') { const cap = v < -.3 && u * u + v * v < 1.2, bun = Math.hypot(u + .95, v + .55) < .32; if (cap || bun || (u < -.55 && v < .3 && v > -.95 && u > -1.1 && u * u + v * v < 1.4)) A(X, Y, v < -.8 || bun ? l : d);
      const gy = .08, glass = Math.hypot(u - .1, v - gy) < .26 || Math.hypot(u - .68, v - gy) < .22; const rim = glass && !(Math.hypot(u - .1, v - gy) < .17 || Math.hypot(u - .68, v - gy) < .14);
      if (rim) A(X, Y, C.silver); }
    else if (who === 'thessa') { const cap = v < -.3 && u * u + v * v < 1.18, back = u < -.5 && v < .3 && v > -.95 && u > -1.1 && u * u + v * v < 1.4, braid = Math.abs(u + .95 - (v - .3) * .15) < .18 && v > .1 && v < 1.9;
      if (cap || back || braid) A(X, Y, braid && Math.floor(Y / 2) % 2 ? sp.hair[1] : (v < -.8 ? l : d)); }
  }
}
function beard(P, s, cx, cy, sp) { for (let Y = 0; Y < P.h; Y++) for (let X = 0; X < P.w; X++) { const u = (X + .5 - cx) / (9 * s), v = (Y + .5 - cy) / (9 * s);
  if (v > .45 && v < 1.35 && u > -.55 && u < 1 && (u - .2) * (u - .2) * 1.4 + (v - .8) * (v - .8) * 2.2 < .62) P.px(X, Y, (X + Y) % 4 === 0 ? sp.hair[0] : sp.hair[1]); } }

// —— Rasgado: sombra sólida curvada com borda que treme por linha, fiapos subindo, braços longos com garras, olhos vermelho-claro ——
export function rasgado(fb, x, y, t, size = 24, seed = 0, o = {}) {
  const fr = step(t + seed * .37, 10), dis = o.dissolve || 0, f = o.flip ? -1 : 1, lunge = o.lunge || 0, h = size, top = y - h, k = size / 24;
  const put = (X, Y, c) => { if (dis > 0 && hash(X, Y, seed) < dis * 1.15 - .08) { if (o.spark !== false && hash(X, Y, seed + 7) < .1 * (1 - dis)) fb.px(X, Y - Math.round(dis * 10 * hash(X, seed)), C.goldL); return; } fb.px(X, Y, c); };
  for (let Y = Math.floor(top); Y <= y; Y++) {
    const v = (Y - top) / h;
    // perfil: cabeça (0–.28) à frente, corcunda (.2–.6), quadril estreito, pernas
    const jit = Math.round(Math.sin(v * 11 + fr * 1.9 + seed) * .9 * k);
    const cx = x + f * ((.32 - v * .45) * h * .42 + lunge * (1 - v) * 4 * k) + jit;
    let half = v < .3 ? Math.sqrt(Math.max(0, 1 - ((v - .15) / .15) ** 2)) * .23 * h : v < .8 ? (.25 + Math.sin((v - .3) / .5 * Math.PI) * .1) * h : 0;
    if (half > 0) for (let X = Math.round(cx - half); X <= Math.round(cx + half); X++) { const u = (X - cx) / half * f; put(X, Y, u < -.7 && v > .05 ? C.violet : u > .5 ? C.ink : (u < -.3 ? C.plum : C.night)); }
    if (v >= .74) for (const lx of [-.12, .1]) { const X0 = Math.round(x + f * lx * h + jit * .5); put(X0, Y, C.ink); put(X0 + 1, Y, C.night); }
  }
  // braços longos pendendo à frente com garras
  for (const [ax, ph] of [[.18, 0], [.02, 1.3]]) { const sx = x + f * ax * h, sy = top + h * .34, sw = Math.sin(t * 4 + ph + seed) * 1.2 * k + lunge * 6 * k;
    const ex = sx + f * (h * .22 + sw), ey = sy + h * .5; for (let i = 0; i <= 10; i++) { const q = i / 10, X = Math.round(sx + (ex - sx) * q), Y = Math.round(sy + (ey - sy) * q + Math.sin(q * 3) * 2 * k); put(X, Y, C.ink); put(X, Y + 1, C.night); }
    put(Math.round(ex) + f, Math.round(ey) + 1, C.ink); put(Math.round(ex) + 2 * f, Math.round(ey) + 2, C.ink); put(Math.round(ex) - f, Math.round(ey) + 2, C.ink); }
  // fiapos de sombra subindo (deriva determinística)
  for (let i = 0; i < 3; i++) { const ph = ((t * .9 + i * .33 + seed * .1) % 1), X = Math.round(x + f * (i - 1) * 3 * k + Math.sin(ph * 6 + i) * 1.5), Y = Math.round(top + h * .2 - ph * 8 * k); if (bayer(X, Y) < 1 - ph) put(X, Y, ph < .5 ? C.night : C.plum); }
  if (dis < .6) { const ex = Math.round(x + f * (.32 * h * .42 + .1 * h + lunge * 4 * k)), ey = Math.round(top + h * .14); put(ex, ey, C.rose); put(ex - 2 * f, ey, C.rose); if (size > 20) put(ex, ey - 1, C.white); }
}

// —— Ignira grande (cravada no altar ou empunhada): ponta para baixo; (x,y) = centro da guarda ——
export function igniraBig(fb, x, y, t, o = {}) {
  const L = o.len || 46, lit = o.lit || 0, up = o.up ? -1 : 1;
  for (let j = 0; j < L; j++) { const Y = y + (4 + j) * up, half = j > L - 7 ? Math.max(0, (L - j) * .45) : 2.2;
    for (let i = -3; i <= 3; i++) { if (Math.abs(i) > half + .3) continue; const c = i <= -2 ? C.steel : i === -1 ? C.silver : i === 0 ? C.white : i === 1 ? C.silver : C.slate;
      fb.px(x + i, Y, lit > 0 && (Math.abs(i) >= 2 || bayer(x + i, Y) < lit * .5) ? (Math.abs(i) >= 2 ? C.gold : C.goldL) : c); } }
  // guarda (bronze escuro) com a brasa no centro, cabo de couro, pomo
  for (let i = -8; i <= 8; i++) { fb.px(x + i, y, Math.abs(i) > 6 ? C.dbrown : C.bronze); fb.px(x + i, y + up, C.dbrown); if (Math.abs(i) < 7) fb.px(x + i, y - up, C.mustard); }
  for (let j = 1; j <= 9; j++) for (let i = -1; i <= 1; i++) fb.px(x + i, y - (j + 1) * up, (j + i) % 3 === 0 ? C.ink : i < 0 ? C.dbrown : C.brown);
  fb.disc(x, y - 12 * up, 2, C.bronze); fb.px(x - 1, y - 13 * up, C.mustard);
  // brasa protegida: (x, y) é a posição do match cut com a Chama da cena 1
  if (o.ember !== undefined && o.ember > 0) { const e = o.ember; fb.disc(x, y, 1 + e * 1.2, e > .6 ? C.goldL : C.gold); fb.px(x, y, C.goldW); if (e > .5) { fb.px(x - 1, y - 1, C.goldW); } }
}
