// Elementos novos da Parte 2 (permitidos pelo PLANO): retratos 32×32 de Beto, Marina, Dona Cida e Seu Tonico; moto "Gaivota"; figurantes com paletas trocadas.
import { FB, C, T, sprite, outlined, bayer } from './px.js';
import { PEOPLE } from './sprites.js';

const cache = new Map();
const memo = (k, fn) => { if (!cache.has(k)) cache.set(k, fn()); return cache.get(k); };

// ---------- figurantes (mesma rig, paletas trocadas; nenhum usa coral nem ciano) ----------
Object.assign(PEOPLE, {
  fig1: { skin: C.skin, skin2: C.skin2, hair: C.dbrown, hl: C.brown, style: 'cap', cap: C.sky, top: C.yellow, bottom: C.slate, shoes: C.ink },
  fig2: { skin: C.clay, skin2: C.brown, hair: C.ink, hl: C.night, style: 'bun', top: C.magenta, bottom: C.nslate, shoes: C.tan },
  fig3: { skin: C.skin2, skin2: C.clay, hair: C.ink, hl: C.night, style: 'cap', cap: C.green, top: C.white, bottom: C.teal, shoes: C.white },
  fig4: { skin: C.skin, skin2: C.skin2, hair: C.brown, hl: C.clay, style: 'cap', cap: C.plum, top: C.orange, bottom: C.dbrown, shoes: C.ink },
});

// ---------- retratos 32×32 (3/4, rosto base + olhos/boca por cima; piscada e fala) ----------
function ring(s, cx, cy, r, c) { for (let a = 0; a < 40; a++) { const an = a / 40 * 2 * Math.PI; s.px(cx + Math.round(Math.cos(an) * r), cy + Math.round(Math.sin(an) * r), c); } }

function face(s, o, blink, talk) {
  // fundo com dither
  s.rect(0, 0, 32, 32, o.bg); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (bayer(x, y) < 4) s.px(x, y, o.bg2);
  // ombros / roupa
  s.rect(3, 25, 26, 7, o.top); s.rect(3, 25, 26, 1, o.topLight || o.top); s.rect(22, 26, 7, 6, o.topShade || o.top);
  // pescoço
  s.rect(13, 20, 6, 6, o.skin2);
  // cabeça (elipse, luz do alto-esquerdo)
  s.ell(16, 13, 8, 10, o.skin); s.ell(19, 14, 5, 9, o.skin2); s.ell(15, 12, 6, 8, o.skin);
  s.rect(7, 12, 1, 4, o.skin); // orelha esquerda
  s.rect(24, 12, 1, 4, o.skin2);
  // olhos
  const eye = (x, y, big) => { s.rect(x, y, big ? 3 : 2, 2, C.white); s.px(x + (big ? 2 : 1), y, C.ink); s.px(x + (big ? 2 : 1), y + 1, C.ink); if (o.cyanEyes) { s.px(x + (big ? 2 : 1), y, C.cyan); s.px(x + (big ? 2 : 1), y + 1, C.cyan); } };
  if (blink) { s.hl(11, 14, 3, C.ink); s.hl(19, 14, 2, C.ink); } else { eye(11, 13, true); eye(19, 13, false); }
  // sobrancelhas, nariz
  s.hl(10, 11, 4, o.brow ?? C.ink); s.hl(19, 11, 3, o.brow ?? C.ink);
  s.px(16, 16, o.skin2); s.px(17, 17, o.skin2); s.px(16, 17, o.skin2);
  // boca
  if (talk) { s.rect(14, 19, 5, 2, C.ink); s.rect(15, 20, 3, 1, C.crimson); }
  else { s.hl(14, 19, 5, C.ink); s.px(13, 18, C.ink); s.px(19, 18, C.ink); }
}

const DRAW = {
  beto(s, blink, talk) {
    face(s, { bg: C.nslate, bg2: C.night, skin: C.skin, skin2: C.skin2, top: C.white, topLight: C.white, topShade: C.silver }, blink, talk);
    s.rect(3, 28, 26, 2, C.sky);                                   // faixa azul-céu da camiseta
    s.rect(2, 26, 9, 6, C.coral); s.rect(2, 26, 9, 1, C.coral3); s.rect(8, 27, 3, 5, C.coral2);   // casaco coral no ombro (fio de Beto)
    // 3 espetos
    s.rect(9, 4, 15, 4, C.ink); s.rect(8, 7, 3, 7, C.ink); s.rect(13, 6, 8, 3, C.ink); s.rect(21, 7, 4, 3, C.ink);
    [[9, 3], [14, 4], [19, 3]].forEach(([x, h]) => { for (let j = 0; j < h; j++) s.rect(x + (j > 1 ? 1 : 0), 3 - j, 3 - (j > 1 ? 1 : 0) - (j > 2 ? 1 : 0), 1, C.ink); });
    s.px(11, 5, C.night); s.px(16, 3, C.night);
  },
  marina(s, blink, talk) {
    face(s, { bg: C.slate, bg2: C.nslate, skin: C.skin, skin2: C.skin2, top: C.teal, topLight: C.blue, topShade: C.dgreen }, blink, talk);
    s.rect(3, 25, 5, 7, C.blue); s.rect(24, 25, 5, 7, C.blue);       // lapelas
    s.rect(19, 27, 7, 5, C.yellow); s.rect(19, 27, 7, 1, C.gold); s.hl(20, 29, 4, C.ink); s.hl(20, 30, 3, C.ink);   // crachá amarelo
    // bob preto, franja reta
    s.rect(6, 3, 20, 7, C.ink); s.rect(5, 8, 4, 15, C.ink); s.rect(23, 8, 4, 15, C.ink); s.rect(9, 8, 14, 2, C.ink); s.px(10, 4, C.night); s.px(11, 4, C.night); s.px(15, 3, C.night);
    // óculos redondos
    ring(s, 12, 14, 3, C.silver); ring(s, 20, 14, 3, C.silver); s.hl(15, 14, 2, C.silver); s.px(8, 14, C.silver);
  },
  cida(s, blink, talk) {
    face(s, { bg: C.dgreen, bg2: C.teal, skin: C.clay, skin2: C.brown, top: C.green, topLight: C.mgreen, topShade: C.mgreen, brow: C.dbrown }, blink, talk);
    s.rect(9, 27, 14, 5, C.yellow); s.rect(9, 27, 14, 1, C.gold); s.rect(12, 25, 2, 3, C.yellow); s.rect(19, 25, 2, 3, C.yellow);   // avental
    s.rect(7, 4, 18, 7, C.steel); s.rect(6, 9, 3, 6, C.steel); s.rect(24, 9, 3, 6, C.steel); s.disc(7, 3, 3, C.steel); s.px(6, 1, C.silver); s.px(7, 2, C.silver);   // coque grisalho
    s.rect(7, 8, 18, 2, C.yellow); s.px(8, 9, C.gold);                // lenço
    s.px(10, 20, C.crimson);
  },
  tonico(s, blink, talk, cyanEyes) {
    face(s, { bg: C.nslate, bg2: C.slate, skin: C.skin2, skin2: C.clay, top: C.slate, topLight: C.steel, topShade: C.nslate, cyanEyes }, blink, talk);
    s.rect(6, 3, 21, 4, C.sand); s.rect(4, 7, 25, 2, C.tan); s.rect(4, 8, 25, 1, C.clay); s.rect(10, 1, 13, 3, C.sand); s.rect(10, 6, 13, 1, C.brown);   // chapéu de palha
    s.rect(8, 15, 17, 8, C.silver); s.rect(8, 15, 17, 1, C.steel); s.rect(11, 18, 11, 1, C.skin2); s.rect(13, 19, 7, 1, C.silver);   // barba
    if (talk) { s.rect(14, 19, 5, 2, C.ink); }
  },
};

// retrato 32×32 pronto (com cache); expr: {blink, talk, cyanEyes}
export function portrait(name, expr = {}) {
  const key = 'por' + name + (expr.blink ? 'b' : '') + (expr.talk ? 't' : '') + (expr.cyanEyes ? 'c' : '');
  return memo(key, () => sprite(32, 32, s => DRAW[name](s, !!expr.blink, !!expr.talk, !!expr.cyanEyes)));
}

// moto "Gaivota" (vermelha 8), vista lateral, frente à direita, com piloto de figurante; f = quadro da roda
export function moto(f = 0) {
  return memo('moto' + (f & 3), () => outlined(sprite(40, 38, s => {
    const o = 14;
    s.rect(6, o + 10, 26, 3, C.red); s.rect(6, o + 10, 26, 1, C.hotred); s.rect(22, o + 6, 10, 4, C.red); s.rect(24, o + 6, 8, 1, C.white);
    s.rect(10, o + 8, 12, 2, C.ink); s.rect(2, o + 9, 6, 2, C.crimson); s.rect(33, o + 8, 2, 4, C.silver); s.rect(33, o + 4, 5, 1, C.steel); s.px(36, o + 11, C.yellow);
    for (const wx of [8, 30]) { s.disc(wx, o + 17, 5, C.ink); s.disc(wx, o + 17, 3, C.silver); s.px(wx, o + 17, C.slate); s.px(wx + ((f & 1) ? 2 : -2), o + 16 + (f >> 1 & 1) * 2, C.white); }
    s.rect(7, o + 14, 24, 2, C.red);
    // piloto (figurante): tronco azul, cabeça, capacete escuro
    s.rect(14, o - 4, 8, 9, C.blue); s.rect(16, o - 10, 6, 6, C.skin); s.rect(15, o - 11, 8, 3, C.dbrown); s.rect(21, o + 5, 4, 3, C.blue);
  })));
}
