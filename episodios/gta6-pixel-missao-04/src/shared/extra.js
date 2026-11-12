// Elementos novos da Parte 2 (permitidos pelo PLANO): retratos 32×32 de Beto, Marina, Dona Cida e Seu Tonico; moto "Gaivota"; figurantes com paletas trocadas.
import { FB, C, T, sprite, outlined, bayer, mod } from './px.js';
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


// ---------- Missão 01: capangas "Corvos" (terno escuro, boné, gravata vermelha), retrato da voz do telefone, maleta, carros vistos de cima ----------
Object.assign(PEOPLE, {
  corvo1: { skin: C.skin, skin2: C.skin2, hair: C.ink, hl: C.night, style: 'cap', cap: C.ink, top: C.nslate, stripe: C.red, bottom: C.night, shoes: C.ink },
  corvo2: { skin: C.skin2, skin2: C.clay, hair: C.ink, hl: C.night, style: 'cap', cap: C.dbrown, top: C.slate, stripe: C.red, bottom: C.night, shoes: C.dbrown },
  corvo3: { skin: C.clay, skin2: C.brown, hair: C.ink, hl: C.night, style: 'cap', cap: C.nslate, top: C.night, stripe: C.hotred, bottom: C.ink, shoes: C.ink },
});

// voz desconhecida: silhueta com interrogação (não é ciano: é só uma voz)
DRAW.voz = (s, blink, talk) => {
  s.rect(0, 0, 32, 32, C.nslate); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (bayer(x, y) < 5) s.px(x, y, C.night);
  s.rect(3, 25, 26, 7, C.ink); s.ell(16, 13, 8, 10, C.ink); s.rect(13, 20, 6, 6, C.ink);
  s.rect(10, 4, 12, 4, C.night); s.hl(11, 5, 6, C.slate);
  // interrogação em branco sobre o rosto escuro
  s.rect(13, 8, 6, 2, C.white); s.rect(18, 10, 2, 4, C.white); s.rect(15, 14, 4, 2, C.white); s.rect(15, 16, 2, 3, C.white); s.rect(15, 21, 2, 2, C.white);
  if (talk) { s.rect(12, 26, 8, 1, C.steel); }
};

export function maleta(open = 0) {
  return memo('maleta' + open, () => outlined(sprite(24, 18, s => {
    s.rect(0, 5, 24, 13, C.nslate); s.rect(0, 5, 24, 2, C.slate); s.rect(0, 16, 24, 2, C.ink);
    s.rect(8, 1, 8, 4, C.slate); s.rect(10, 2, 4, 2, C.ink);                       // alça
    s.rect(3, 9, 3, 3, C.silver); s.rect(18, 9, 3, 3, C.silver); s.px(4, 10, C.white); s.px(19, 10, C.white);   // fechos
    s.rect(11, 8, 2, 4, C.gold);
  })));
}

// carro visto de cima (frente para cima em ang 0), 16 ângulos; rotação por vizinho mais próximo sobre um molde de 9x16
const TOP = { brisa: [C.sky, C.white, C.blue], corvo: [C.night, C.red, C.ink], taxi: [C.yellow, C.gold, C.ink], van: [C.sand, C.green, C.brown], pastel: [C.green, C.sand, C.dgreen], corsario: [C.teal, C.mgreen, C.dgreen] };
function carMold(kind) {
  const [c, c2, sh] = TOP[kind], L = kind === 'van' || kind === 'pastel' ? 20 : 16;
  const m = new FB(11, L, T);
  m.rect(1, 1, 9, L - 2, c); m.rect(1, L - 4, 9, 3, sh); m.rect(2, 0, 7, 1, c); m.rect(2, L - 1, 7, 1, sh);
  m.rect(2, 4, 7, 4, C.sky); m.rect(2, 4, 7, 1, C.white); m.rect(3, L - 6, 5, 2, C.silver);          // para-brisa e vidro traseiro
  m.rect(5, 1, 1, L - 3, c2);                                                                          // faixa central
  m.px(2, 0, C.yellow); m.px(8, 0, C.yellow);                                                         // faróis
  m.px(1, L - 2, C.red); m.px(9, L - 2, C.red);
  if (kind === 'taxi') m.rect(4, 8, 3, 2, C.ink);
  return m;
}
export function carTop(kind, a16 = 0) {
  a16 = mod(a16, 16);
  return memo('top' + kind + a16, () => {
    const m = carMold(kind), ang = a16 / 16 * 2 * Math.PI, ca = Math.cos(ang), sa = Math.sin(ang), R = 14, W2 = R * 2 + 1;
    const o = new FB(W2, W2, T), cx = (m.w - 1) / 2, cy = (m.h - 1) / 2;
    for (let y = 0; y < W2; y++) for (let x = 0; x < W2; x++) {
      const dx = x - R, dy = y - R, sx = Math.round(cx + dx * ca + dy * sa), sy = Math.round(cy - dx * sa + dy * ca);
      if (sx >= 0 && sy >= 0 && sx < m.w && sy < m.h) { const v = m.d[sy * m.w + sx]; if (v !== T) o.d[y * W2 + x] = v; }
    }
    return outlined(o);
  });
}


// ---------- Missão 04: retrato de Zeca (boné vermelho, camisa amarela; olhos ciano = agente do Oráculo), dispositivo, arma, câmera de segurança ----------
DRAW.zeca = (s, blink, talk, cyanEyes) => {
  face(s, { bg: C.nslate, bg2: C.night, skin: C.skin, skin2: C.skin2, top: C.yellow, topLight: C.sand, topShade: C.gold, brow: C.dbrown, cyanEyes }, blink, talk);
  s.rect(6, 3, 21, 5, C.red); s.rect(6, 3, 21, 1, C.hotred); s.rect(5, 7, 24, 2, C.crimson); s.rect(20, 6, 11, 2, C.red);          // boné vermelho com aba
  s.rect(12, 18, 9, 1, C.dbrown); s.px(11, 19, C.dbrown); s.px(21, 19, C.dbrown);                                              // bigode
  s.rect(13, 27, 6, 3, C.ink); s.px(15, 28, C.yellow);                                                                         // crachá de táxi
};
export function device(on = true) {
  return memo('device' + on, () => outlined(sprite(14, 10, s => {
    s.rect(0, 0, 14, 10, C.nslate); s.rect(0, 0, 14, 1, C.steel); s.rect(1, 1, 12, 6, on ? C.cyan2 : C.ink); if (on) { s.rect(2, 2, 10, 1, C.cyan3); s.rect(2, 4, 6, 1, C.cyan); s.rect(2, 5, 8, 1, C.cyan); }
    s.rect(2, 8, 2, 1, C.red); s.rect(10, 8, 2, 1, C.silver);
  })));
}
export function gun() { return memo('gun', () => outlined(sprite(8, 5, s => { s.rect(0, 1, 7, 2, C.steel); s.rect(0, 1, 7, 1, C.silver); s.rect(1, 3, 2, 2, C.slate); s.px(7, 1, C.silver); s.px(3, 2, C.ink); }))); }
export function secCam(a = 1) {          // a: 0 esquerda, 1 frente, 2 direita
  return memo('seccam' + a, () => outlined(sprite(16, 12, s => {
    s.rect(0, 0, 4, 3, C.slate); s.rect(4, 2, 4, 2, C.steel);
    const dx = [-2, 0, 2][a];
    s.rect(5 + dx, 3, 10, 7, C.nslate); s.rect(5 + dx, 3, 10, 1, C.steel); s.rect(11 + dx, 4, 3, 5, C.ink); s.px(12 + dx, 6, C.cyan); s.px(6 + dx, 4, C.red);
  })));
}
