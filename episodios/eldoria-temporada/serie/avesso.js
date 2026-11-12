// avesso.js — referência visual da série acrescentada no Capítulo 5 (não altera os módulos anteriores): o AVESSO (céu de sangue escuro,
// chão de vidro negro, árvores mortas, reflexos que atrasam, construções torcidas), a inversão de paleta da travessia (o ouro fica isento),
// a janela da fenda estável, o Rasgado que se levanta do vidro, a cúpula dourada de Ignira, a silhueta imóvel, figuras pequenas de frente
// e de costas dos quatro, e as janelas de interface do capítulo (leitura do astrolábio, SEPARAÇÃO). Tudo em índices da paleta da série.
import { FB, W, H, T, C, RGB, RED_RAMP, PROTECT, NPAL, lum, lutFrom, bayer, bayer8, hash, vnoise, clamp, lerp, lin, ss, eo, eio, mod, step, DARK, LIGHT } from './px.js';
import { text, measure } from './font.js';
import { frame, SKIN } from './ui.js';
import { rasgado } from './chars.js';

// —— inversão de luminância por índice (travessia): cada cor vira a cor da paleta de luminância oposta; o ouro (38–41) é isento ——
export const INV = new Uint8Array(256).map((_, i) => i);
{ const L = RGB.map(lum);
  for (let i = 0; i < 38; i++) { let best = i, bd = 1e9; const tg = 255 - L[i];
    for (let j = 0; j < 38; j++) { const dc = Math.hypot(RGB[j][0] - RGB[i][0], RGB[j][1] - RGB[i][1], RGB[j][2] - RGB[i][2]), d = Math.abs(L[j] - tg) + dc * .06; if (d < bd) { bd = d; best = j; } }
    INV[i] = best; } }
// tabelas de cor por degraus entre a paleta normal (0) e a invertida (4); o ouro nunca muda
const mix = (a, b, q) => a.map((v, k) => v + (b[k] - v) * q);
// o negativo do Avesso: a luminância invertida escrita na rampa de sangue (preto → vermelho → rosa pálido); o ouro é isento
const negRed = i => { const q = clamp((255 - lum(RGB[i])) / 255, 0, .999) * (RED_RAMP.length - 1), a = Math.floor(q); return mix(RED_RAMP[a], RED_RAMP[Math.min(RED_RAMP.length - 1, a + 1)], q - a); };
export const FLIP = [0, 1, 2, 3, 4].map(n => lutFrom(i => PROTECT.has(i) ? RGB[i] : mix(RGB[i], negRed(i), n / 4)));
export const REFL = new Uint8Array(256).map((_, i) => i);   // cor refletida no vidro: escurece e esfria (o vermelho vira ameixa/noite)
for (let i = 0; i < 38; i++) REFL[i] = DARK[i];
[[22, 26], [23, 22], [24, 23], [25, 23], [30, 22], [31, 16], [18, 15], [17, 15], [6, 3], [7, 4], [5, 3], [4, 2], [8, 9], [9, 10]].forEach(([a, b]) => REFL[a] = b);
const rim = (c, k = 1) => { for (let n = 0; n < k; n++) c = LIGHT[c]; return c; };

// ================= céu do Avesso =================
const AVSKY = [C.ink, C.night, C.plum, C.dred, C.red, C.hot];
export function avSky(fb, y0, y1, t, o = {}) {   // y0..y1 em tela; wy0 = altura do mundo no topo; yH = horizonte do mundo; drift = deslocamento lateral das nuvens (ao contrário)
  const wy0 = o.wy0 ?? 0, yH = o.yH ?? 150, dx = o.dx ?? 0;
  const [kx0, ky0, kx1, ky1] = fb.clip;
  for (let y = Math.max(ky0, y0); y < Math.min(ky1, y1); y++) { const wy = wy0 + (y - y0), v = clamp(wy / yH, 0, 1), q = Math.pow(v, 1.15) * (AVSKY.length - 1), a = Math.floor(q);
    for (let x = kx0; x < kx1; x++) {
      let c = AVSKY[bayer8(x, wy) < q - a ? Math.min(AVSKY.length - 1, a + 1) : a];
      const cn = vnoise((x + dx - t * 2.2) * .028, 3 + Math.floor(wy / 9)) * .6 + vnoise((x + dx * .5 - t * 1.1) * .06, 9 + Math.floor(wy / 5)) * .4;   // nuvens: faixas que correm para trás
      const band = Math.sin(wy * .11 + cn * 4.2);
      if (band > .5 && v > .08 && v < .92 && bayer(x, wy) < (band - .5) * 1.3) c = DARK[c];
      else if (band < -.4 && v > .18 && bayer(x, wy) < (-.4 - band) * 1.5) c = LIGHT[c];
      fb.px(x, y, c); } }
}
// estilhaços de vidro que flutuam para cima (losangos de 1–3 px), determinísticos
export function shards(fb, t, y0, y1, n = 30, seed = 1) {
  for (let i = 0; i < n; i++) { const ph = mod(t * (.012 + hash(i, seed) * .02) + hash(i, seed + 1), 1), X = Math.round(hash(i, seed + 2) * W + Math.sin(t * .8 + i) * 2), Y = Math.round(lerp(y1, y0, ph)), s = 1 + Math.floor(hash(i, seed + 3) * 2.4);
    if (bayer(X, Y) > .9 - Math.sin(ph * Math.PI) * .9) continue; const c = hash(i, seed + 4) < .35 ? C.pale : C.steel;
    fb.px(X, Y, c); if (s > 1) { fb.px(X, Y - 1, c); fb.px(X, Y + 1, C.slate); fb.px(X - 1, Y, C.slate); fb.px(X + 1, Y, C.slate); } if (s > 2) fb.px(X, Y - 2, C.white); }
}

// ================= vidro negro =================
const GN = 128, FX = new Float32Array(GN * GN), FZ = new Float32Array(GN * GN), FS = new Float32Array(GN * GN), FF = new Float32Array(GN * GN);
for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) { const k = i * GN + j; FX[k] = .15 + hash(i, j, 1) * .7; FZ[k] = .15 + hash(i, j, 2) * .7; FS[k] = hash(i, j, 3); FF[k] = hash(i, j, 4); }
const GLASS = [C.ink, C.night, C.dnavy, C.navy];
// placa de vidro por pixel (Voronoi em perspectiva); devolve índice de cor. safe(id) = placa firme (as outras têm trincas em estrela)
export function glassFloor(fb, y0, y1, camX, t, o = {}) {
  const [kx0, ky0, kx1, ky1] = fb.clip, hz = o.horizon ?? y0, span = o.span ?? (y1 - y0 + 1), ymin = Math.max(ky0, y0), ymax = Math.min(ky1, y1), glowRows = o.glow ?? 16, zoff = o.zoff ?? 0;
  for (let y = ymin; y < ymax; y++) {
    const d = clamp((y - hz + 1) / span, .002, 6), Z = 1 / (d * 1.7 + .08), V = Z * .75 + zoff, cz = Math.floor(V);
    for (let x = kx0; x < kx1; x++) {
      const X = (x - 90 + camX) * Z * .05, cx = Math.floor(X); let d1 = 9, d2 = 9, id = 0, fl = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = cx + i, gz = cz + j, k = (gx & 127) * GN + (gz & 127), dd = Math.hypot(X - (gx + FX[k]), (V - (gz + FZ[k])) * 1.15);
        if (dd < d1) { d2 = d1; d1 = dd; id = FS[k]; fl = FF[k]; } else if (dd < d2) d2 = dd; }
      const e = d2 - d1; let c;
      const sh = clamp(.16 + .42 * Math.pow(1 - clamp(d, 0, 1), 1.6) + (id - .5) * .16, 0, .99), q = sh * (GLASS.length - 1), a = Math.floor(q);
      c = GLASS[bayer(x, y) < q - a ? Math.min(GLASS.length - 1, a + 1) : a];
      if (e < .045) c = fl < .5 ? (bayer(x, y) < (d > 1.2 ? .25 : .6) ? C.steel : C.slate) : (bayer(x, y) < .5 ? LIGHT[c] : c);   // junta: clara e trincada nas placas fracas, discreta nas firmes
      else if (e < .08 && fl < .5) c = DARK[c];
      else if (fl < .3) { const r = Math.hypot(X - (cx + .5), V - (cz + .5)); if (e > .2 && Math.abs(Math.sin(Math.atan2(V - cz - .5, X - cx - .5) * 3 + id * 9)) < .11 && r < .6) c = C.slate; }   // trincas em estrela das placas fracas
      else if (id > .86 && e > .3 && bayer8(x, y) < .22) c = LIGHT[LIGHT[c]];                                  // brilho de vidro polido
      if (y < hz + glowRows) { const gq = 1 - (y - hz) / glowRows; if (bayer8(x, y) < gq * .85) c = bayer(x + 1, y) < .55 ? C.plum : C.dred; }   // o céu refletido no horizonte
      fb.px(x, y, c); } }
}
// placa fraca (para o cipó da Nara): devolve true quando a coluna x,y cai numa placa de trinca (ver glassFloor); usada só para decidir o caminho
export function isWeak(x, y, hz, span, camX) { const d = clamp((y - hz + 1) / span, .002, 1.3), Z = 1 / (d * 1.7 + .08), V = Z * .75, X = (x - 90 + camX) * Z * .05; let d1 = 9, fl = 1; const cx = Math.floor(X), cz = Math.floor(V);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = cx + i, gz = cz + j, k = (gx & 127) * GN + (gz & 127), dd = Math.hypot(X - (gx + FX[k]), (V - (gz + FZ[k])) * 1.15); if (dd < d1) { d1 = dd; fl = FF[k]; } } return fl < .3; }

// reflexo por degraus de índice: desenha o sprite (draw(F, x, y) com a base em (x, y)) em um buffer, vira de ponta-cabeça e cola abaixo do chão com
// dissolução Bayer e borda que treme; lag deixa o reflexo atrasar (o chamador passa o tempo atrasado ao próprio draw)
const RTMP = new FB(80, 100);
export function reflectDraw(fb, x, yb, draw, o = {}) {
  const w = o.w ?? 60, h = o.h ?? 60, depth = Math.min(o.depth ?? 30, h), t = o.t ?? 0, str = o.str ?? .8, ox = Math.round(w / 2), oy = h - 1;
  RTMP.d.fill(T); draw(RTMP, ox, oy);
  for (let j = 0; j < depth; j++) { const sy = oy - j, dy = yb + 1 + Math.round(j * (o.sq ?? .85)); const f = (1 - j / depth) * str, wob = Math.round(Math.sin(j * .9 + t * 6) * (o.wob ?? .8));
    for (let i = 0; i < w; i++) { const c = RTMP.d[sy * RTMP.w + i]; if (c === T) continue; if (bayer(i + x, dy) >= f) continue; fb.px(x - ox + i + wob, dy, REFL[c]); } }
}
// espelho do horizonte inteiro (o que está acima de yl é refletido em y > yl, com fade e uma ondulação), antes de desenhar os sprites
export function mirrorBand(fb, yl, depth, str = .45, t = 0) {
  for (let j = 1; j <= depth; j++) { const sy = yl - j * 1.6, dy = yl + j, f = (1 - j / depth) * str; if (sy < 0) break;
    for (let x = 0; x < W; x++) { const xx = x + Math.round(Math.sin(j * .7 + t * 2.5) * .9), c = fb.get(xx, Math.round(sy)); if (c === T || bayer(x, dy) >= f) continue; fb.px(x, dy, REFL[c]); } }
}

// ================= árvores mortas =================
export function deadTree(fb, x, yb, h, seed = 0, t = 0, o = {}) {
  const base = Math.max(2, Math.round(h * .045)), trunk = C.night, shade = C.ink, lit = o.lit ?? C.plum;
  const seg = (x0, y0, x1, y1, w0, w1, d) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) { const q = i / n, X = lerp(x0, x1, q), Y = lerp(y0, y1, q), w = lerp(w0, w1, q); for (let k = -Math.floor(w / 2); k <= Math.floor(w / 2); k++) fb.px(X + k, Y, k <= -Math.floor(w / 2) && w >= 3 ? lit : k >= Math.floor(w / 2) && w >= 2 ? shade : trunk); } };
  const rec = (x0, y0, ang, len, w, d) => { if (d > 4 || len < 3) return; const bend = (hash(seed, d * 7 + Math.floor(len)) - .5) * .55, x1 = x0 + Math.sin(ang + bend) * len, y1 = y0 - Math.cos(ang + bend) * len;
    seg(x0, y0, x1, y1, w, Math.max(1, w - 1.3), d);
    const n = d < 2 ? 2 : 2, sp = .42 + hash(seed, d) * .5; rec(x1, y1, ang + bend - sp, len * (.64 + hash(seed, d + 5) * .12), Math.max(1, w - 1.3), d + 1); rec(x1, y1, ang + bend + sp * .9, len * (.6 + hash(seed, d + 9) * .14), Math.max(1, w - 1.3), d + 1);
    if (d === 1 && hash(seed, 77 + Math.floor(len)) < .5) fb.px(x1 + 1, y1 + 3 + Math.round(Math.sin(t * 1.5 + seed) * .6), C.steel); };   // um fio de vidro pendurado
  rec(x, yb, (hash(seed, 1) - .5) * .12, h * .46, base + 1, 0);
  for (let i = -base; i <= base + 1; i++) { fb.px(x + i, yb, shade); fb.px(x + i, yb - 1, trunk); }   // raízes
}

// ================= a Muralha torcida (a de Pedrarrubra, do lado de dentro) =================
export function twistedWall(fb, x, yb, w, h, t, o = {}) {   // x = centro, yb = base; a silhueta é a da muralha: ameias, torre do portão, estandartes, mas esticada e escorrendo
  const seed = o.seed ?? 3, lean = o.lean ?? .35, drip = o.drip ?? 1;
  for (let i = -Math.floor(w / 2); i <= Math.floor(w / 2); i++) { const u = i / (w / 2), X = x + i;
    let top = h * (.55 + .12 * Math.sin(u * 3 + seed)) + (Math.abs(u) < .22 ? h * .45 : 0) + (mod(i + 40, 9) < 5 ? h * .1 : 0);   // torre do portão no meio; ameias
    top += Math.sin(u * 9 + t * .9 + seed) * 1.2;
    for (let j = 0; j < top; j++) { const Y = yb - j, shear = Math.round(j * lean * u * .22 * Math.sin(j * .05 + seed)), c = j > top - 2 ? C.rose : j > top - 4 ? C.violet : bayer(X, Y) < .12 + j / top * .2 ? C.night : C.ink;
      fb.px(X + shear, Y, j % 6 === 0 ? DARK[c] : c); }
    if (drip && hash(i, seed, 5) < .22 && mod(i + 40, 9) < 5) { const len = 4 + hash(i, seed, 6) * h * .35, ph = Math.sin(t * .5 + i) * 1.5; for (let j = 0; j < len; j++) fb.px(X, yb - top + 2 + j + ph, j > len - 3 ? C.steel : j % 5 === 0 ? C.slate : C.night); }   // gotas de vidro escorrendo das ameias
  }
  const tw = Math.round(w * .11); for (let k = 0; k < 3; k++) fb.px(x - tw + k * tw, Math.round(yb - h * (.8 - k * .06)), C.dred);   // seteiras acesas
}

// ================= o Rasgado se levantando do vidro =================
export function rasgadoRise(fb, x, yb, t, k, size = 24, seed = 0, o = {}) {   // k: 0 (no vidro) → 1 (de pé); a parte abaixo do chão fica recortada
  if (k <= 0) return; const f = eo(clamp(k, 0, 1)), off = Math.round(size * (1 - f)); fb.setClip(0, 0, W, yb + 1);
  rasgado(fb, x, yb + off, t, size, seed, { flip: o.flip, lunge: o.lunge, dissolve: o.dissolve, spark: o.spark }); fb.noClip();
  if (k < 1.2) ripple(fb, x, yb, clamp(k, 0, 1), size * .5, .32, o.flip ? 1 : 0);
}
// anel de ondulação no vidro: elipses concêntricas em dither que se abrem e somem
export function ripple(fb, cx, cy, q, R, ry = .32, a = 0) {
  if (q <= 0 || q >= 1) return; for (let n = 0; n < 3; n++) { const r = R * (q * 1.4 - n * .22); if (r <= 1) continue; const fade = (1 - q) * (1 - n * .3);
    for (let ang = 0; ang < 6.283; ang += .5 / Math.max(2, r * .35)) { const X = Math.round(cx + Math.cos(ang) * r), Y = Math.round(cy + Math.sin(ang) * r * ry); if (bayer(X, Y) < fade) fb.px(X, Y, n === 0 ? C.pale : n === 1 ? C.steel : C.slate); } }
}

// ================= janela da fenda estável (recorte de outro buffer) =================
// src = FB com o mundo de dentro; (cx, yTop..yBot) = eixo da fresta; hw = meia-largura máxima; k = abertura 0..1; dx, dy = paralaxe da vista
export function portal(fb, src, cx, yTop, yBot, hw, k, t, o = {}) {
  if (k <= 0) return; const fr = step(t, 10), tint = o.tint ?? null;
  for (let y = yTop; y <= yBot; y++) { const v = (y - yTop) / (yBot - yTop), w = Math.round(hw * k * Math.pow(Math.sin(Math.PI * clamp(v, 0, 1)), o.prof ?? .55)); if (w < 0) continue;
    for (let i = -w; i <= w; i++) { const X = cx + i, e = w - Math.abs(i); let c = src.get(X + (o.dx ?? 0), y + (o.dy ?? 0)); if (c === T) c = C.ink; if (tint) c = tint[c];
      if (e === 0) c = (o.edge ?? [C.white, C.rose])[fr % 2]; else if (e === 1) c = o.edge2 ?? C.hot; else if (e === 2 && bayer(X, y) < .5) c = o.edge3 ?? C.red;
      fb.px(X, y, c); } }
  if (o.glow !== false) fb.glow(cx, (yTop + yBot) / 2, 3, hw * 1.7 * k, o.glowTable ?? LIGHT, null, (yBot - yTop) / (2 * hw));
}
// a janela da fenda como máscara (mesma forma de portal): true se (x, y) cai dentro
export function inPortal(x, y, cx, yTop, yBot, hw, k, prof = .55) { if (y < yTop || y > yBot) return false; const v = (y - yTop) / (yBot - yTop), w = Math.round(hw * k * Math.pow(Math.sin(Math.PI * clamp(v, 0, 1)), prof)); return Math.abs(x - cx) <= w; }
// plano de inversão: tudo à direita de xp (ou à esquerda, side = -1), dentro da faixa y0..y1, passa pela tabela INV (o ouro é isento)
export function invertPlane(fb, xp, y0, y1, side = 1) { for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, side > 0 ? xp : 0); x < Math.min(W, side > 0 ? W : xp); x++) { const c = fb.d[y * W + x]; if (c !== T) fb.d[y * W + x] = INV[c]; } }

// ================= cúpula dourada de Ignira (cravada no vidro) =================
// (cx, cy) = onde a ponta toca o chão; r = raio no chão; k = 0..1 de abertura; usa o ouro porque é a luz da Chama
export function dome(fb, cx, cy, r, k, t, o = {}) {
  if (k <= 0) return; const R = r * eo(Math.min(k, 1)), ry = o.ry ?? .3, fr = step(t, 15), fade = o.fade ?? 1;
  for (let ang = 0; ang < 6.283; ang += .04) { const X = Math.round(cx + Math.cos(ang) * R), Y = Math.round(cy + Math.sin(ang) * R * ry);
    if (bayer(X, Y) < fade) { fb.px(X, Y, C.goldW); fb.px(X, Y + 1, C.goldL); if (mod(Math.floor(ang * 12) + fr, 3) === 0) fb.px(X, Y + 2, C.gold); } }
  const Hh = R * .92;   // a calota: arco vertical que sobe e a casca em xadrez fina
  for (let ang = 0; ang <= Math.PI; ang += .03) { const X = Math.round(cx + Math.cos(ang) * R), Y = Math.round(cy - Math.sin(ang) * Hh); if (bayer(X, Y) < fade) fb.px(X, Y, C.goldL); }
  for (let y = -Math.ceil(Hh); y <= 0; y++) for (let x = -Math.ceil(R); x <= Math.ceil(R); x++) { if ((x * x) / (R * R + 1) + (y * y) / (Hh * Hh + 1) > 1) continue; const X = Math.round(cx + x), Y = Math.round(cy + y);
    if (mod(X + Y + fr, 4) === 0 && bayer8(X, Y) < .3 * fade) fb.px(X, Y, C.goldD); }
  // luz do chão: a rampa dourada dentro do anel
  for (let y = 0; y <= Math.ceil(R * ry); y++) for (let x = -Math.ceil(R); x <= Math.ceil(R); x++) { if ((x * x) / (R * R + 1) + (y * y) / ((R * ry) * (R * ry) + 1) > 1) continue; const X = Math.round(cx + x), Y = Math.round(cy + y);
    if (bayer(X, Y) < .28 * fade) fb.px(X, Y, C.goldD); }
}

// ================= a silhueta imóvel (gancho do Cap. 6): sem coroa, rosto nem olhos; contorno parado enquanto tudo treme =================
export function silhouette(fb, x, yb, h, t, o = {}) {
  const c = o.c ?? C.ink, e = o.e ?? C.night;
  for (let j = 0; j < h; j++) { const v = j / h, half = v > .9 ? 1.2 : v > .8 ? .8 : v > .7 ? 3 : 3 - (.7 - v) * 1.2 + (.7 - v) * (h / 24) * 3.4; const Y = Math.round(yb - j);
    for (let i = -Math.ceil(half); i <= Math.ceil(half); i++) { const a = Math.abs(i); if (a > half + .2) continue; fb.px(x + i, Y, a >= half - .4 && v > .15 ? e : c); } }
}

// ================= figuras pequenas de frente / de costas (overworld, travessia): ~12 px =================
export function tinyFront(fb, x, y, who, fr = 0, o = {}) {   // (x, y) = pés; fr = quadro de passo; back = de costas
  const S = new FB(13, 18), P = (X, Y, c) => S.px(X, Y, c), back = !!o.back, tall = who === 'iros' ? 2 : 0, cx = 6, top = 1;
  const D = { kael: { hair: C.dbrown, hl: C.brown, skin: C.skin, top: C.teal, topL: C.tealL, bot: C.slate }, nara: { hair: C.dgreen, hl: C.green, skin: C.skin, top: C.tan, topL: C.sand, bot: C.dbrown },
    iros: { hair: C.red, hl: C.orange, skin: C.skinL, top: C.navy, topL: C.dnavy, bot: C.dnavy }, thessa: { hair: C.ink, hl: C.night, skin: C.skinD, top: C.silver, topL: C.white, bot: C.dred } }[who];
  const y0 = top + tall * 0;
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 4; j++) P(cx + i, y0 + j, j === 0 || Math.abs(i) === 2 && j < 2 ? D.hair : D.skin);   // cabeça
  if (!back) { P(cx - 1, y0 + 2, C.ink); P(cx + 1, y0 + 2, C.ink); } else for (let i = -2; i <= 2; i++) for (let j = 0; j < 4; j++) P(cx + i, y0 + j, j < 3 ? D.hair : D.skin);
  if (who === 'kael') { P(cx - 1, y0 - 1, D.hair); P(cx + 1, y0 - 1, D.hair); P(cx, y0 - 2, D.hair); if (!back) { P(cx - 2, y0 + 1, C.bronze); P(cx - 1, y0 + 1, C.bronze); P(cx + 1, y0 + 1, C.bronze); P(cx + 2, y0 + 1, C.bronze); } }
  if (who === 'nara') { for (let i = -2; i <= 2; i++) P(cx + i, y0 - 1, D.hair); P(cx, y0 - 2, C.white); P(cx - 2, y0 + 3, D.hair); P(cx + 2, y0 + 3, D.hair); }
  if (who === 'iros') { P(cx, y0 - 1, D.hl); P(cx + 1, y0 - 2, D.hl); P(cx + 2, y0 - 1, D.hl); if (!back) { P(cx - 1, y0 + 1, C.silver); P(cx + 1, y0 + 1, C.silver); } }
  if (who === 'thessa') { for (let i = -2; i <= 2; i++) P(cx + i, y0 - 1, D.hair); if (back) for (let j = 4; j < 10; j++) P(cx, y0 + j, D.hair); else P(cx + 3, y0 + 3, D.hair); }
  const bt = y0 + 4, bh = 5 + tall - (o.crouch ? 2 : 0);   // corpo
  for (let j = 0; j < bh; j++) for (let i = -2 - (who === 'iros' && j > 3 ? 1 : 0); i <= 2 + (who === 'iros' && j > 3 ? 1 : 0); i++) P(cx + i, bt + j, i < 0 ? D.topL : D.top);
  if (who === 'kael') { P(cx - 3, bt + 1, C.tan); P(cx - 3, bt + 2, C.sand); if (back) P(cx + 2, bt - 1, C.goldL); for (let i = -2; i <= 2; i++) P(cx + i, bt + 3, C.brown); }
  if (who === 'nara') { P(cx - 3, bt, C.dgreen); P(cx - 3, bt + 1, C.green); P(cx + 3, bt + 1, C.brown); P(cx + 3, bt + 2, C.brown); P(cx + 3, bt + 3, C.brown); }
  if (who === 'iros') { if (back) { for (const [a, b] of [[-1, 0], [0, -1], [1, 0], [0, 1], [0, 0]]) P(cx + a, bt + 1 + b, C.bronze); } else { P(cx - 1, bt + 1, C.silver); P(cx + 1, bt + 3, C.white); P(cx, bt + 5, C.silver); } }
  if (who === 'thessa') { if (back) { for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) P(cx + i, bt - 1 + j, i === -2 || i === 2 || j === 5 ? C.slate : C.steel); P(cx, bt + 1, C.mustard); P(cx, bt + 2, C.mustard); P(cx - 1, bt + 2, C.mustard); P(cx + 1, bt + 2, C.mustard); P(cx, bt + 3, C.mustard); } else { P(cx - 3, bt, C.silver); P(cx + 3, bt - 2, C.silver); for (let j = -2; j < 4; j++) P(cx + 3, bt + j, C.steel); } for (let i = -2; i <= 2; i++) P(cx + i, bt + bh - 1, D.bot); }
  if (o.point) { const [dx, dy] = o.point, sx = cx + (dx >= 0 ? 3 : -3); for (let k = 0; k <= 4; k++) P(sx + Math.round(dx * k), bt + Math.round(dy * k), k === 4 ? D.skin : D.topL); }
  const ly = bt + bh, st = o.crouch ? 0 : fr % 2;
  if (st) { P(cx - 2, ly, D.bot); P(cx + 1, ly, D.bot); P(cx - 2, ly + 1, C.dbrown); P(cx + 1, ly + 1, C.dbrown); } else { P(cx - 1, ly, D.bot); P(cx + 2, ly, D.bot); P(cx - 1, ly + 1, C.dbrown); P(cx + 2, ly + 1, C.dbrown); }
  const O = new FB(15, 20); for (let j = 0; j < 18; j++) for (let i = 0; i < 13; i++) { const c = S.d[j * 13 + i]; if (c !== T) O.px(i + 1, j + 1, c); }
  const src = O.d.slice(); for (let j = 0; j < 20; j++) for (let i = 0; i < 15; i++) { if (src[j * 15 + i] !== T) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const xx = i + a, yy = j + b; return xx >= 0 && yy >= 0 && xx < 15 && yy < 20 && src[yy * 15 + xx] !== T; })) O.d[j * 15 + i] = C.ink; }
  fb.blit(O, x - 7, y - (ly + 2) - 1, false, o.map || null);
  if (who === 'kael' && back) { const e = [x - 7 + 1 + cx + 2, y - (ly + 2) - 1 + 1 + bt - 1]; return { ember: e }; }
  return {};
}

// ================= o primeiro passo: bota de Kael em close (perfil), pousando no vidro =================
export function bootClose(fb, cx, yg, t, lift = 0, o = {}) {   // (cx, yg) = ponta da sola; lift = altura da sola acima do vidro; q = anel de ondulação 0..1
  const L = lift, Y = yg - L, dr = (X, y, c) => fb.px(cx + X, y, c);
  // perna (calça cinza-escura) saindo do alto do quadro, cano da bota, bota (couro) com cadarços; virada para a direita
  for (let y = 0; y < Y - 30; y++) for (let i = -9; i <= 9; i++) { const c = i < -5 ? C.ink : i > 5 ? C.night : (mod(y + Math.floor(i / 3), 9) === 0 ? C.night : C.dnavy); dr(i - 4, y, bayer(cx + i, y) < .2 ? DARK[c] : c); }
  for (let y = Y - 30; y < Y - 10; y++) for (let i = -11; i <= 8; i++) { const v = (y - (Y - 30)) / 20, e = i + 4, c = i < -8 ? C.umber : i < -3 ? C.dbrown : i < 3 ? C.brown : C.tan; dr(i - 3 + Math.round(v * 2), y, i === -11 || i === 8 ? C.ink : c); }
  for (let i = -11; i <= 8; i++) dr(i - 3, Y - 31, C.ink);
  for (let k = 0; k < 4; k++) { const yy = Y - 28 + k * 4; for (let i = 2; i <= 6; i++) dr(i - 3, yy, k % 2 ? C.sand : C.tan); }   // cadarço
  for (let y = Y - 10; y < Y - 2; y++) for (let i = -12; i <= 21; i++) { const v = (y - (Y - 10)) / 8, front = i > 8 ? (i - 8) / 13 : 0; if (front > 0 && v < front * .9) continue; const c = i < -6 ? C.umber : i < 4 ? C.dbrown : i < 14 ? C.brown : C.tan; dr(i - 3, y, i === -12 || (v > .9) ? C.ink : c); }
  for (let i = -12; i <= 21; i++) { dr(i - 3, Y - 2, C.ink); dr(i - 3, Y - 1, C.slate); dr(i - 3, Y, i % 4 === 0 ? C.night : C.ink); }                   // sola com ressaltos
  dr(21 - 3, Y - 8, C.tan);
  // reflexo (vidro): a mesma bota de cabeça para baixo, escura e com o aro da luz, até a ponta tocar
  for (let j = 0; j < 22; j++) { const sy = Y - j, dy = yg + 1 + j + Math.round(L * .9); const f = (1 - j / 22) * .6; for (let i = -12; i <= 21; i++) { const c = fb.get(cx + i - 3, sy); if (c === T || bayer(cx + i, dy) >= f) continue; fb.px(cx + i - 3, dy, REFL[c]); } }
  if (o.q > 0) ripple(fb, cx + 12, yg + 3, o.q, 48, .22);
}

// ================= janelas de interface do capítulo =================
const circ = (fb, cx, cy, r, a0, a1, c, tick = 0) => { for (let a = a0; a < a1; a += .6 / Math.max(3, r)) fb.px(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), c); };
// janela de LEITURA do astrolábio (cena 3): dois conjuntos de anéis (azul = Eldoria, vermelho = Avesso) que giram e coincidem; ph 0..1 = quanto já coincidiram
export function readWin(fb, t, x, y, ph, o = {}) {
  frame(fb, x, y, 104, 74); const cx = x + 52, cy = y + 33;
  const lock = ph >= 1, ang = (i, s) => t * s * (1 - clamp(ph, 0, 1)) + i * 1.3 + (lock ? 0 : 0);
  for (let i = 0; i < 3; i++) { const r = 8 + i * 7, aB = ang(i, 1.4 + i * .5) + 0, aR = lock ? aB : ang(i, -1.1 - i * .6) + (1 - ph) * (2.4 + i);   // o vermelho gira ao contrário e converge
    circ(fb, cx, cy, r, 0, 6.283, i === 1 ? C.blue : C.navy);
    for (let k = 0; k < 4; k++) { const a = aB + k * 1.571; fb.px(Math.round(cx + Math.cos(a) * (r + 1)), Math.round(cy + Math.sin(a) * (r + 1)), C.sky); fb.px(Math.round(cx + Math.cos(a) * (r - 1)), Math.round(cy + Math.sin(a) * (r - 1)), C.pale); }
    if (!lock || step(t, 8) % 2) circ(fb, cx, cy, r + .6, 0, 6.283, lock ? C.white : i === 1 ? C.red : C.dred);
    for (let k = 0; k < 4; k++) { const a = aR + k * 1.571 + .35; fb.px(Math.round(cx + Math.cos(a) * (r + 1)), Math.round(cy + Math.sin(a) * (r + 1)), lock ? C.white : C.hot); fb.px(Math.round(cx + Math.cos(a) * (r - 1)), Math.round(cy + Math.sin(a) * (r - 1)), lock ? C.white : C.rose); } }
  fb.px(cx, cy, lock ? C.white : C.pale);
  text(fb, 'LEITURA', x + 7, y + 5, C.pale, C.ink);
  if (!lock) { text(fb, 'ELDORIA', x + 7, y + 61, C.sky, C.ink); text(fb, 'AVESSO', x + 66, y + 61, C.hot, C.ink); }
  else text(fb, 'COINCIDEM', x + 52 - Math.round(measure('COINCIDEM') / 2), y + 61, step(t, 6) % 2 ? C.white : C.pale, C.ink);
}
// janela SEPARAÇÃO (cena 11): barra de blocos sem números; n blocos acesos (vermelhos), o último pisca
export function sepWin(fb, t, x, y, n = 1) {
  frame(fb, x, y, 104, 34, SKIN.stone); text(fb, 'SEPARAÇÃO', x + 7, y + 6, C.white, C.ink);
  for (let i = 0; i < 5; i++) { const bx = x + 8 + i * 18; fb.rect(bx, y + 18, 15, 9, C.ink); fb.rect(bx + 1, y + 19, 13, 7, C.night);
    if (i < n) { const blink = i === n - 1 && step(t, 4) % 2; if (!blink) { fb.rect(bx + 1, y + 19, 13, 7, C.red); fb.rect(bx + 1, y + 19, 13, 2, C.hot); fb.rect(bx + 1, y + 25, 13, 1, C.dred); } } }
}

// desenha um sprite (draw(F)) em buffer próprio e cola em fb; inside(x, y) → true: o pixel passa pela tabela INV (o ouro é isento). Usado na travessia:
// só o corpo que está dentro da fresta inverte, o fundo não.
const STMP = new FB();
export function drawSplit(fb, draw, inside, o = {}) {
  STMP.d.fill(T); draw(STMP); const x0 = o.x0 ?? 0, x1 = o.x1 ?? W, y0 = o.y0 ?? 0, y1 = o.y1 ?? H;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = STMP.d[y * W + x]; if (c === T) continue; if (o.clip && !o.clip(x, y)) continue; fb.px(x, y, inside(x, y) ? INV[c] : c); }
}
