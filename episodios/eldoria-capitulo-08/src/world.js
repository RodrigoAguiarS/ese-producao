// world.js — cenários do Capítulo 8 (composição própria). Identidade da cripta vinda do Cap. 7: abóbada de pedra escura, parede com
// nichos vazios, piso de lajes em perspectiva, o feixe de luz da escada e a estátua de Aurin no pedestal. Os registros, os pedaços
// daquela noite e o mapa são desenhados em tinta sépia; a colina à noite e as montanhas do norte fecham o capítulo.
import { FB, W, H, T, C, LIGHT, DARK, bayer, bayer8, hash, clamp, lerp, lin, ss, eo, mod, step } from './serie/px.js';
import { sunRing } from './serie/muralha.js';
import { glyphs } from './serie/aurin.js';
import { INK, sunInk, parchment, inkGlyphs, inkLines, hooded, markerStone, tornRect, tornFringe, scrollCase } from './serie/registros.js';

const CACHE = {};
export function once(key, w, h, fn) { if (!CACHE[key]) { const f = new FB(w, h); fn(f); CACHE[key] = f; } return CACHE[key]; }
export function layer(fb, src, ox, oy, wrapX = false) {   // copia um buffer grande deslocado (câmera em pixels inteiros)
  ox = Math.round(ox); oy = Math.round(oy);
  for (let y = 0; y < H; y++) { const sy = y + oy; if (sy < 0 || sy >= src.h) continue;
    for (let x = 0; x < W; x++) { let sx = x + ox; if (wrapX) sx = mod(sx, src.w); else if (sx < 0 || sx >= src.w) continue; const c = src.d[sy * src.w + sx]; if (c !== T) fb.d[y * W + x] = c; } }
}
const n2 = (x, y, s = 0) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return lerp(lerp(a, b, u), lerp(c, d, u), v); };
const fbm = (x, y, s = 0) => n2(x, y, s) * .6 + n2(x * 2.1, y * 2.1, s + 1) * .3 + n2(x * 4.3, y * 4.3, s + 2) * .1;
function masonry(f, x0, y0, w, h, cols, bw = 12, bh = 7, seed = 1) {   // blocos com junta, face em 2 tons e lascas; cols = [junta, escuro, médio, claro]
  for (let y = y0; y < y0 + h; y++) { const row = Math.floor((y - y0) / bh), off = row % 2 ? Math.floor(bw / 2) : 0;
    for (let x = x0; x < x0 + w; x++) { const lx = mod(x - x0 + off, bw), ly = mod(y - y0, bh), id = Math.floor((x - x0 + off) / bw);
      let c = lx === 0 || ly === 0 ? cols[0] : ly === 1 || lx === 1 ? cols[3] : hash(id, row, seed) < .3 ? cols[1] : cols[2];
      if (c !== cols[0] && hash(x, y, seed + 7) < .04) c = cols[1]; f.px(x, y, c); } }
}
function niche(f, cx, yTop, w = 20, h = 46) {   // nicho em arco, vazio, com soleira clara
  for (let y = yTop - Math.round(w / 2); y < yTop + h; y++) for (let x = cx - w / 2; x < cx + w / 2; x++) { const dy = y - yTop;
    if (dy < 0 && Math.hypot(x - cx + .5, dy) > w / 2) continue; f.px(x, y, (x - cx + w / 2) < 2 || dy < -w / 2 + 2 ? C.night : C.ink); }
  for (let x = cx - w / 2 - 1; x <= cx + w / 2; x++) { f.px(x, yTop + h, C.slate); f.px(x, yTop + h + 1, C.ink); }
}

// ================= a cripta (mundo 300 × 440): abóbada, parede com nichos, estátua no pedestal (desenhada em film.js), piso, escada =================
export const ROOM = { w: 300, h: 440, floor: 304, statueX: 196, stairX: 34 };
export function cryptRoom(fb, camX, camY) {
  const room = once('cryptRoom', ROOM.w, ROOM.h, f => {
    f.clear(C.ink);
    // abóbada: nervuras de pedra em arco, escuras, com fiadas
    for (let y = 0; y < 210; y++) for (let x = 0; x < ROOM.w; x++) { const bay = mod(x, 100), u = (bay - 50) / 50, arch = 40 + Math.sqrt(Math.max(0, 1 - u * u)) * 150;
      const rib = Math.abs(bay - 50) > 46 || Math.abs(y - (210 - Math.sqrt(Math.max(0, 1 - u * u)) * 170)) < 2;
      f.px(x, y, rib ? (bay < 50 ? C.slate : C.night) : mod(y + Math.round(Math.abs(u) * 9), 9) === 0 ? C.ink : y < arch * .6 ? C.ink : C.night); }
    // parede do fundo com nichos vazios
    masonry(f, 0, 196, ROOM.w, 108, [C.ink, C.ink, C.night, C.dnavy], 12, 8, 21);
    for (const nx of [20, 66, 112, 252, 288]) niche(f, nx, 226);
    // piso de lajes em perspectiva
    for (let y = ROOM.floor; y < ROOM.h; y++) for (let x = 0; x < ROOM.w; x++) { const d = (y - ROOM.floor + 6) / 140, X = (x - 150) / (0.4 + d);
      f.px(x, y, mod(Math.round(X / 8), 4) === 0 || mod(Math.round(d * 60), 7) === 0 ? C.ink : (Math.floor(d * 9) % 2 ? C.night : C.slate)); }
    // a abertura da escada (alto à esquerda) e o feixe de luz do dia entrando (xadrez 50 % com borda 25 %)
    for (let y = 96; y < 112; y++) for (let x = ROOM.stairX - 16; x < ROOM.stairX + 16; x++) f.px(x, y, bayer(x, y) < .5 ? C.slate : C.steel);
    for (let y = 112; y < 330; y++) { const cx = ROOM.stairX + (y - 112) * .22, half = 7 + (y - 112) * .05;
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) { if (x < 0 || x >= ROOM.w) continue; const e = Math.abs(x - cx) > half - 2;
        if (((x + y) & 1) === 0 && (!e || ((x >> 1) + (y >> 1)) % 2 === 0)) f.d[y * ROOM.w + x] = LIGHT[f.d[y * ROOM.w + x]]; } }
    // raízes que descem da abóbada
    for (const [rx, len, sd] of [[86, 60, 1], [150, 40, 2], [236, 70, 3]]) { let X = rx; for (let y = 0; y < len; y++) { X += hash(y >> 2, sd, 31) < .5 ? 0 : (hash(y, sd) < .5 ? -1 : 1) * (y % 3 === 0 ? 1 : 0); f.px(X, y + 150, C.dbrown); if (y % 5 === 0) f.px(X + 1, y + 150, C.umber); } }
  });
  layer(fb, room, camX, camY);
}
// o nicho aberto (cena 2 em diante): o fundo deslizou para baixo; o estojo de pedra com os rolos
export function openNiche(fb, sx, sy, k, rolls = 4) {   // (sx, sy) = topo do arco em tela; k = 0..1 do painel descendo
  const drop = Math.round(k * 34);
  for (let y = 0; y < 34 - drop; y++) for (let x = -8; x <= 8; x++) fb.px(sx + x, sy + 8 + drop + y, y === 0 ? C.stoneL : Math.abs(x) === 8 ? C.ink : (x + y) % 7 === 0 ? C.stoneD : C.stone);
  if (k > .5) scrollCase(fb, sx - 8, sy + 26, 17, 10, { rolls });
}

// ================= CENA 2: a parede de nichos (mundo 420 de largura; câmera para a direita) =================
export const S2 = { w: 420, niche: 330, nicheTop: 100, floor: 184 };
export function nicheWall(fb, t, camX) {
  const wall = once('nicheWall', S2.w, H, f => {
    f.clear(C.ink);
    masonry(f, 0, 40, S2.w, 146, [C.ink, C.ink, C.night, C.dnavy], 12, 8, 33);
    for (let i = 0; i < 6; i++) niche(f, 42 + i * 58 + (i === 5 ? 0 : 0), S2.nicheTop, 20, 46);
    glyphs(f, S2.niche - 30, S2.nicheTop + 54, 12, { seed: 11 });   // a mesma fileira de glifos da porta dos guardiões, sob o nicho
    for (let y = S2.floor; y < H; y++) for (let x = 0; x < S2.w; x++) f.px(x, y, y === S2.floor ? C.slate : (y - S2.floor) % 9 === 0 || mod(x + (y >> 3) * 5, 23) === 0 ? C.ink : C.night);
    for (let y = 0; y < 40; y++) for (let x = 0; x < S2.w; x++) f.px(x, y, y === 39 ? C.slate : bayer(x, y) < .15 ? C.night : C.ink);
  });
  layer(fb, wall, camX, 0);
}
export function nicheFront(fb, t, camX) {   // primeiro plano: colunas partidas e raízes passando mais rápido (parallax 1,5)
  for (const [wx, h, w] of [[120, 120, 14], [300, 90, 12], [470, 140, 16]]) { const x0 = Math.round(wx - camX * 1.5);
    for (let y = H - h; y < H; y++) for (let x = -w / 2; x <= w / 2; x++) fb.px(x0 + x, y, Math.abs(x) >= w / 2 - .5 ? C.ink : x < -w / 4 ? C.slate : C.night);
    for (let x = -w / 2 - 1; x <= w / 2 + 1; x++) if (hash(x, wx, 41) < .6) fb.px(x0 + x, H - h - 1, C.night); }
}

// ================= CENAS 2–3: a folha do registro (180 × 700, tinta sépia nativa) =================
export const PAGE = { h: 700, sign: { x: 90, y: 470, r: 9 }, moon: [126, 70], brazier: [90, 196] };
export function recordPage(fb, camY, t) {
  const pg = once('recordPage', W, PAGE.h, f => {
    f.clear(C.ink);
    parchment(f, 6, 0, 168, PAGE.h, 7);
    inkGlyphs(f, 22, 16, 34, 3, C.umber);
    // a lua vermelha (pigmento) sobre as montanhas do norte
    const [mx, my] = PAGE.moon; f.disc(mx, my, 13, C.dred); f.disc(mx, my, 11, C.red); for (let k = 0; k < 9; k++) f.px(mx - 6 + Math.round(hash(k, 51) * 12), my - 6 + Math.round(hash(k, 52) * 12), C.dred);
    for (let x = 14; x < 168; x++) { const m = 112 - Math.round(Math.abs(mod(x * 1.3, 52) - 26) * 1.15) - Math.round(hash(Math.floor(x / 8), 53) * 4); f.px(x, m, C.umber); f.px(x, m + 1, C.dbrown);
      if (hash(x, 54) < .35) for (let j = 2; j < 8; j += 2) f.px(x + (j >> 1), m + j, C.brown); }
    for (let x = 14; x < 168; x++) f.px(x, 122, x % 3 ? C.dbrown : C.brown);
    // o braseiro do Santuário com a Chama desenhada — e riscada
    const [bx, by] = PAGE.brazier;
    for (let j = 0; j < 18; j++) { const hw = j < 6 ? 22 - j : 10 - (j - 6) * .3; for (let i = -Math.round(hw); i <= Math.round(hw); i++) f.px(bx + i, by + j, Math.abs(i) >= Math.round(hw) - 1 || j === 0 ? C.umber : j < 6 ? C.tan : C.brown); }
    for (let i = -16; i <= 16; i++) f.px(bx + i, by + 18, C.umber);
    for (let j = 0; j < 30; j++) { const hw = Math.sin((j / 30) * Math.PI) * 9 * (1 - j / 46); for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) if (Math.abs(i) >= hw - 1.2) f.px(bx + i + Math.round(Math.sin(j * .35) * 2), by - 2 - j, C.dbrown); }
    for (let k = -1; k <= 1; k++) { f.line(bx - 22, by - 34 + k, bx + 22, by + 6 + k, C.umber); f.line(bx + 22, by - 34 + k, bx - 22, by + 6 + k, C.umber); }
    sunInk(f, 36, 168, 6, { flame: true });
    inkLines(f, 20, 236, 140, 9, 11);
    inkLines(f, 20, 316, 140, 6, 41);
    // assinaturas: quatro sinais dos guardiões com a chama e, embaixo, um maior, de centro vazio
    for (let k = 0; k < 4; k++) { sunInk(f, 33 + k * 38, 404, 7, { flame: true }); inkGlyphs(f, 22 + k * 38, 424, 5, 70 + k, C.dbrown); }
    const s = PAGE.sign; sunInk(f, s.x, s.y, s.r, { flame: false }); inkGlyphs(f, s.x - 12, s.y + 26, 6, 99, C.dbrown);
    inkLines(f, 20, 540, 140, 8, 81);
  });
  layer(fb, pg, 0, camY);
}

// ================= CENA 3: o escudo de Thessa em close (o mesmo sol, na mesma posição da folha) =================
export function shieldClose(fb, t, sx, sy, r) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fb.px(x, y, x < 30 || x > 150 ? (bayer(x >> 1, y >> 1) < .3 ? C.night : C.ink) : C.ink);
  // ombreira e braço de Thessa (aço sobre vinho) atrás do escudo, à esquerda
  for (let y = 30; y < 260; y++) for (let x = 0; x < 34; x++) { const u = x / 34; fb.px(x, y, y < 70 ? (u > .7 ? C.silver : u > .3 ? C.steel : C.slate) : u > .8 ? C.dred : C.plum); }
  return { cx: sx, cy: Math.round(sy + 200 * .1 + 0), w: 104, h: 210 };
}

// ================= CENA 6: o chão de pedra visto de cima e os pedaços da folha =================
export function floorTop(fb, t) {
  const fl = once('floorTop', W, H, f => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const bx = Math.floor((x + (Math.floor(y / 26) % 2) * 17) / 34), by = Math.floor(y / 26);
    const e = mod(x + (Math.floor(y / 26) % 2) * 17, 34) === 0 || mod(y, 26) === 0; f.px(x, y, e ? C.ink : hash(bx, by, 71) < .5 ? (bayer(x, y) < .2 ? C.slate : C.night) : C.night); } });
  layer(fb, fl, 0, 0);
}
// a folha daquela noite (160 × 136 em tela): quatro pedaços e um buraco no centro. Cada pedaço é desenhado com a paleta normal e
// passado pela tabela de tinta (INK). Região de cada pixel: 0 lua, 1 trilha, 2 mãos, 3 braseiro, 4 o rasgo (o pedaço que falta).
export const NIGHT = { x: 10, y: 46, w: 160, h: 136, hole: [90, 112, 25] };
export function nightRegion(x, y) {
  const { x: x0, y: y0, w, h, hole } = NIGHT; if (x < x0 || y < y0 || x >= x0 + w || y >= y0 + h) return -1;
  const [hx, hy, hr] = hole, a = Math.atan2(y - hy, x - hx), rr = hr * (.82 + .3 * n2(a * 3 + 4, 1, 81) + .12 * hash(Math.round(a * 30), 82));
  if (Math.hypot(x - hx, (y - hy) * 1.05) < rr) return 4;
  const vx = 90 + Math.round((n2(y / 9, 0, 83) - .5) * 10), hy1 = 104 + Math.round((n2(x / 9, 1, 84) - .5) * 10), hy2 = 124 + Math.round((n2(x / 9, 2, 85) - .5) * 10);
  if (x < vx) return y < hy1 ? 0 : 2; return y < hy2 ? 1 : 3;
}
export function nightPieces(fb, t, arrive, cfg) {   // arrive[i] = 0..1 (deslize de chegada); cfg.flame 0..1 (Chama baixando), cfg.smoke 0..1
  const { x: x0, y: y0, w, h } = NIGHT, P = new FB(W, H);
  // conteúdo (paleta normal; vira tinta depois): céu, lua, montanhas, trilha, figuras, sinal, mãos, braseiro
  parchment(P, x0, y0, w, h, 17);
  const [mx, my] = [40, 68]; P.disc(mx, my, 13, C.dred); P.disc(mx, my, 11, C.red); P.px(mx - 3, my - 2, C.dred); P.px(mx + 2, my + 3, C.dred);
  for (let x = x0; x < x0 + 80; x++) { const m = 98 - Math.round(Math.abs(mod(x * 1.6, 40) - 20) * .9); P.px(x, m, C.ink); P.px(x, m + 1, C.umber); if (hash(x, 86) < .5) for (let j = 3; j < 9; j += 2) P.px(x + (j >> 1), m + j, C.brown); }
  // trilha subindo (pedaço 1) com três encapuzados sem rosto
  const trail = k => [Math.round(100 + k * 1.15), Math.round(122 - k * 1.05 + Math.sin(k * .25) * 3)];
  for (let k = 0; k < 62; k++) { const [X, Y] = trail(k); P.px(X, Y, C.dbrown); P.px(X, Y + 1, C.dbrown); if (k % 3 === 0) P.px(X + 1, Y + 2, C.brown); }
  for (let x = 100; x < 170; x++) { const m = 74 - Math.round(Math.abs(mod(x * 1.4, 46) - 23) * 1.0); if (m > 48) { P.px(x, m, C.umber); P.px(x, m + 1, C.dbrown); } }
  const fr = step(t, 4); [0, 1, 2].forEach(i => { const k = Math.round(clamp(.15 + i * .25 + (t % 8) * .012, 0, 1) * 56), [X, Y] = trail(k); hooded(P, X, Y - 1, fr + i, { h: 18, col: C.ink, lit: C.umber }); });
  // mãos em círculo sobre o sinal dos guardiões desenhado na pedra (pedaço 2)
  sunInk(P, 48, 152, 8, { flame: true });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3, R = 27, hx = Math.round(48 + Math.cos(a) * R), hy = Math.round(152 + Math.sin(a) * R * .62), dx = -Math.cos(a), dy = -Math.sin(a) * .62;
    for (let j = 0; j < 8; j++) for (let w = -1; w <= 1; w++) P.px(Math.round(hx - dx * j - dy * w * 2), Math.round(hy - dy * j + dx * w * 2), C.umber);   // antebraço
    P.disc(hx, hy, 3, C.ink); P.disc(hx, hy, 2, C.umber); for (let f = -1; f <= 1; f++) P.px(Math.round(hx + dx * 4 - dy * f * 2), Math.round(hy + dy * 4 + dx * f * 2), C.ink); }
  // o braseiro do Santuário, sozinho, com a Chama baixando e a fumaça subindo (pedaço 3)
  const bx = 134, by = 162, fl = cfg.flame ?? 1;
  for (let j = 0; j < 14; j++) { const hw = j < 5 ? 19 - j : 9 - (j - 5) * .3; for (let i = -Math.round(hw); i <= Math.round(hw); i++) P.px(bx + i, by + j, Math.abs(i) >= Math.round(hw) - 1 || j === 0 ? C.ink : j < 5 ? C.tan : C.brown); }
  for (let i = -14; i <= 14; i++) { P.px(bx + i, by + 14, C.ink); P.px(bx + i, by + 15, C.umber); }
  const fh = Math.round(24 * fl); for (let j = 0; j < fh; j++) { const hw = Math.sin((j / Math.max(1, fh)) * Math.PI) * 7 * fl + .5; for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) if (Math.abs(i) >= hw - 1.5 || (j < fh * .5 && Math.abs(i) < hw * .3)) P.px(bx + i + Math.round(Math.sin(j * .4 + t * 6) * fl), by - 1 - j, C.umber); }
  const sm = cfg.smoke ?? 0; if (sm > 0) for (let j = 0; j < Math.round(sm * 40); j++) { const X = Math.round(bx + Math.sin(j * .25 + t * 1.5) * (2 + j * .14)), Y = by - 3 - j; if (Y > NIGHT.y + 76) { P.px(X, Y, C.umber); if (j % 3) P.px(X + 1, Y, C.dbrown); } }
  for (let i = 0; i < P.d.length; i++) if (P.d[i] !== T) P.d[i] = INK[P.d[i]];
  // compõe cada pedaço com o deslize de chegada e a borda rasgada; o 4 (o centro) nunca chega
  const from = [[-90, -40], [90, -50], [-90, 60], [90, 70]];
  for (let r = 0; r < 4; r++) { const a = arrive[r] || 0; if (a <= 0) continue; const q = eo(a), dx = Math.round(from[r][0] * (1 - q)), dy = Math.round(from[r][1] * (1 - q));
    for (let y = y0 - 4; y < y0 + h + 4; y++) for (let x = x0 - 4; x < x0 + w + 4; x++) { const reg = nightRegion(x, y); if (reg !== r) continue; const X = x + dx, Y = y + dy, c = P.get(x, y); if (c === T) continue;
      const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => nightRegion(x + u, y + v) !== r);
      fb.px(X, Y, edge ? (hash(x, y, 87) < .5 ? C.sand : C.tan) : c); }
    if (a < 1) for (let y = y0; y < y0 + h; y += 2) for (let x = x0; x < x0 + w; x += 2) if (nightRegion(x, y) === r && hash(x, y, 88) < .04) fb.px(x + dx + 2, y + dy + 3, C.ink); }
}
export function holeFringe(fb) {   // a borda rasgada do buraco (fibras do papel) por cima do chão
  for (let y = NIGHT.y; y < NIGHT.y + NIGHT.h; y++) for (let x = NIGHT.x; x < NIGHT.x + NIGHT.w; x++) { if (nightRegion(x, y) !== 4) continue;
    fb.px(x, y, C.ink); if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => nightRegion(x + u, y + v) !== 4)) fb.px(x, y, hash(x, y, 89) < .5 ? C.tan : C.brown); }
}

// ================= CENA 9: o mapa da trilha dos guardiões (180 × 600, tinta sépia nativa) =================
export const MAP = { h: 600, marks: [[78, 548], [100, 506], [72, 462], [96, 416], [124, 372], [98, 322], [70, 276], [94, 226], [118, 178], [92, 128]], shrine: [90, 72] };
export function routeMap(fb, camY, lit) {   // lit = quantas marcas já acenderam
  const mp = once('routeMap', W, MAP.h, f => {
    f.clear(C.ink); parchment(f, 6, 0, 168, MAP.h, 23);
    // montanhas do norte em tinta: picos com contorno e hachura só na encosta direita (sombra), mais juntos no alto
    const peaks = []; for (let k = 0; k < 22; k++) { const side = k % 2 ? 1 : -1; peaks.push([22 + hash(k, 91) * 136, 110 + k * 22 + hash(k, 92) * 14, 18 + (22 - k) * 1.3 + hash(k, 93) * 12]); }
    for (const [cx, by, hh] of peaks) { const hw = hh * .9;
      for (let x = -hw; x <= hw; x++) { const X = Math.round(cx + x); if (X < 9 || X > 170) continue; const top = Math.round(by - hh * (1 - Math.abs(x) / hw));
        for (let y = top + 1; y <= by; y++) f.px(X, y, x > 0 && (y + X) % 3 === 0 ? C.brown : C.sand);   // a face apaga o que está atrás
        f.px(X, top, C.umber); if (Math.abs(x) < 3 && hh > 30) f.px(X, top + 1, C.dbrown); } }
    // rio e vale (embaixo) e o templo da colina com o sinal (o começo)
    for (let y = 560; y < 600; y++) for (let x = 6; x < 174; x++) if (Math.abs(x - 40 - Math.sin(y * .08) * 6) < 2) f.px(x, y, C.brown);
    sunInk(f, 78, 572, 5, { flame: true });
    // a trilha tracejada (2 px) ligando as marcas
    const seg = (x0, y0, x1, y1, bend) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 1.5); for (let k = 1; k < n; k++) { const q = k / n; if (Math.floor(k / 3) % 2) continue;
      const X = Math.round(lerp(x0, x1, q) + Math.sin(q * Math.PI) * bend), Y = Math.round(lerp(y0, y1, q)); f.px(X, Y, C.dbrown); f.px(X + 1, Y, C.dbrown); } };
    for (let i = 0; i < MAP.marks.length - 1; i++) seg(...MAP.marks[i], ...MAP.marks[i + 1], i % 2 ? -6 : 6);
    seg(...MAP.marks[MAP.marks.length - 1], MAP.shrine[0], MAP.shrine[1] + 14, 4);
    // o Santuário: o braseiro e o sinal dos guardiões no alto
    const [sx, sy] = MAP.shrine; sunInk(f, sx, sy - 26, 7, { flame: true });
    for (let j = 0; j < 12; j++) { const hw = j < 4 ? 13 - j : 6; for (let i = -hw; i <= hw; i++) f.px(sx + i, sy + j, Math.abs(i) >= hw - 1 || j === 0 ? C.umber : j < 4 ? C.tan : C.brown); }
    inkGlyphs(f, 22, 16, 34, 5, C.umber); inkGlyphs(f, 56, sy + 20, 8, 7, C.dbrown);
  });
  layer(fb, mp, 0, camY);
  MAP.marks.forEach(([x, y], i) => { const Y = y - camY; if (Y < -8 || Y > H + 8) return; const on = i < lit;   // marca: anel com ponto (o sinal em miniatura)
    for (let a = 0; a < 24; a++) { const X = Math.round(x + Math.cos(a / 24 * 6.283) * 3.5), Yy = Math.round(Y + Math.sin(a / 24 * 6.283) * 3.5); fb.px(X, Yy, on ? C.white : C.umber); }
    fb.px(x, Y, on ? C.white : C.dbrown); fb.px(x + 1, Y, on ? C.pale : C.dbrown);
    if (on) fb.glow(x, Y, 5, 11, LIGHT); });
}

// ================= CENA 11: a colina à noite e as montanhas do norte =================
export const NH = { h: 450, group: 200, crest: 192 };
export function nightSky(f, w, h, seed = 1) {
  f.gradV(0, 0, w, h, [C.ink, C.ink, C.night, C.night, C.dnavy, C.navy]);
  for (let i = 0; i < 120; i++) { const X = Math.round(hash(i, seed) * w), Y = Math.round(hash(i, seed + 1) * h * .9); f.px(X, Y, hash(i, seed + 2) < .2 ? C.white : hash(i, seed + 3) < .5 ? C.pale : C.silver); }
}
export function nightHill(fb, t, camY) {
  const nh = once('nightHill', W, NH.h, f => {
    nightSky(f, W, 110, 401);
    // as montanhas do norte (y 8–98 com a câmera no alto): picos com neve pálida em camadas (mais longe = mais claro)
    for (const [base, amp, cols, sd, per] of [[78, 62, [C.slate, C.steel, C.pale, C.white], 1, 70], [90, 44, [C.night, C.slate, C.silver, C.pale], 2, 54], [99, 24, [C.ink, C.night, C.slate, C.steel], 3, 40]]) {
      for (let x = 0; x < W; x++) { const top = Math.round(base - amp * (.55 + .45 * fbm(x / per, sd, 400 + sd)) + Math.abs(mod(x + sd * 13, per) - per / 2) * .6);
        for (let y = top; y < base + 6; y++) { const snow = y - top < (amp > 50 ? 9 : 4) && fbm(x / 6, y / 6, sd) > .35; f.px(x, y, snow ? (x % 7 < 4 ? cols[3] : cols[2]) : (bayer(x, y) < .3 ? cols[1] : cols[0])); } } }
    // o vale escuro entre a colina e as montanhas, com a trilha de marcos subindo (pequenas pedras claras)
    for (let y = 104; y < NH.crest; y++) for (let x = 0; x < W; x++) f.px(x, y, bayer(x, y) < (y - 104) / (NH.crest - 104) * .5 ? C.ink : C.night);
    for (let i = 0; i < 10; i++) { const q = i / 9, X = Math.round(112 + Math.sin(i * 1.4) * 14 - q * 8), Y = Math.round(lerp(NH.crest - 8, 102, Math.pow(q, .8))), big = i < 3;
      f.rect(X, Y - (big ? 3 : 1), big ? 3 : 2, big ? 4 : 2, i < 5 ? C.stone : C.slate); f.px(X, Y - (big ? 4 : 2), C.stoneL); }
    // a crista da colina (capim escuro) onde os quatro estão
    for (let x = 0; x < W; x++) { const g = NH.crest + Math.round(fbm(x / 30, 9, 411) * 5); for (let y = g; y < NH.h; y++) f.px(x, y, y < g + 2 ? C.dgreen : hash(x, y, 412) < .1 ? C.dgreen : C.ink); if (hash(x, 413) < .4) f.px(x, g - 1, C.dgreen); }
  });
  layer(fb, nh, 0, camY);
}
export function crestClose(fb, t) {   // de costas, perto: o céu estrelado sobre uma crista baixa e escura; a pedra-marco à direita
  const cc = once('crestClose', W, H, f => {
    nightSky(f, W, 200, 421);
    for (let x = 0; x < W; x++) { const top = 150 + Math.round(fbm(x / 40, 1, 422) * 14); for (let y = top; y < 200; y++) f.px(x, y, y < top + 1 ? C.slate : bayer(x, y) < .25 ? C.night : C.ink); }
    for (let y = 186; y < H; y++) for (let x = 0; x < W; x++) f.px(x, y, y < 188 ? C.dgreen : hash(x, y, 423) < .12 ? C.dgreen : C.ink);
    for (let x = 0; x < W; x++) { const hh = 2 + Math.round(hash(x, 424) * 4); if (hash(Math.floor(x / 2), 425) < .5) for (let k = 0; k < hh; k++) f.px(x, 186 - k, k > hh - 2 ? C.green : C.dgreen); }
  });
  layer(fb, cc, 0, 0);
}
export { markerStone };

// —— desgaste do escudo em close: arranhões, mossas e um aro mais grosso (aço, nunca ouro) ——
export function shieldWear(fb, cx, cy, w, h) {
  const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
  for (let k = 0; k < 26; k++) { const sx = x0 + 6 + Math.round(hash(k, 501) * (w - 12)), sy = y0 + 6 + Math.round(hash(k, 502) * (h - 12)), L = 3 + Math.round(hash(k, 503) * 9);
    if (Math.hypot(sx - cx, sy - (cy - h * .1)) < 18) continue; for (let i = 0; i < L; i++) { const X = sx + i, Y = sy + Math.round(i * (hash(k, 504) - .5)); const c = fb.get(X, Y); if (c !== T && c !== C.ink) fb.px(X, Y, i % 3 ? C.white : c === C.slate ? C.steel : C.slate); } }
  for (let j = 3; j < h - 3; j++) for (const i of [3, w - 4]) { fb.px(x0 + i, y0 + j, i < w / 2 ? C.silver : C.slate); }
  for (const [u, v] of [[.15, .06], [.85, .06], [.15, .94], [.85, .94], [.5, .04], [.5, .96]]) { const X = x0 + Math.round(u * (w - 1)), Y = y0 + Math.round(v * (h - 1)); fb.disc(X, Y, 2, C.ink); fb.disc(X, Y, 1.4, C.steel); fb.px(X - 1, Y - 1, C.white); }
}
// —— a manopla de Thessa (placas de aço articuladas, dedos juntos) sobre a manga vinho; (x, y) = ponta dos dedos à esquerda ——
export function gauntlet(fb, x, y) {
  for (let j = -14; j <= 14; j++) for (let i = 30; i < 200; i++) fb.px(x + i, y + j + Math.round((i - 30) * .08), Math.abs(j) > 12 ? C.ink : j < -6 ? C.red : j < 4 ? C.dred : C.plum);   // manga vinho
  for (let j = -13; j <= 13; j++) for (let i = 18; i < 36; i++) fb.px(x + i, y + j, Math.abs(j) === 13 || i === 18 ? C.ink : j < -5 ? C.white : j < 5 ? C.silver : C.steel);   // punho
  for (let f = 0; f < 4; f++) { const fy = y - 10 + f * 6, L = 18 - Math.abs(f - 1.5) * 2;
    for (let i = 0; i < L; i++) for (let j = 0; j < 5; j++) { const X = x + 18 - L + i, Y = fy + j, seg = i % 6 === 0;
      fb.px(X, Y, j === 0 || j === 4 || i === 0 || seg ? C.ink : j === 1 ? C.white : j === 2 ? C.silver : C.steel); } }
  for (let j = -11; j <= 11; j++) for (let i = 14; i < 20; i++) fb.px(x + i, y + j, i === 14 ? C.ink : C.slate);
}
