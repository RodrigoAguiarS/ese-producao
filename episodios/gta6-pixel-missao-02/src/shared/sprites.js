// Rig de pessoa (capsulas simples, 3 tons, luz do alto-esquerdo, contorno global de tinta) + veículos e vegetação originais da série.
import { FB, C, T, sprite, outlined, mulberry } from './px.js';

const cache = new Map();
const memo = (key, fn) => { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); };

export const PEOPLE = {
  beto: { skin: C.skin, skin2: C.skin2, hair: C.ink, hl: C.night, style: 'spikes', top: C.white, stripe: C.sky, bottom: C.blue, shoes: C.white, jacket: true },
  cida: { skin: C.clay, skin2: C.brown, hair: C.steel, hl: C.silver, style: 'bun', top: C.green, bottom: C.mgreen, shoes: C.tan, apron: true, scarf: C.yellow },
  tonico: { skin: C.skin2, skin2: C.clay, hair: C.silver, hl: C.white, style: 'hat', top: C.slate, bottom: C.nslate, shoes: C.dbrown, beard: true },
  zeca: { skin: C.skin, skin2: C.skin2, hair: C.dbrown, hl: C.brown, style: 'cap', cap: C.red, top: C.yellow, bottom: C.slate, shoes: C.ink },
};

// pose: walk(f 0-3) | stand | sit | back | wave | car | fish ; head: side | front | back
export function person(name, o = {}) {
  const base = { ...PEOPLE[name], ...o };
  const key = 'p' + JSON.stringify([name, base.pose, base.f, base.head, base.breath, base.blink, base.arm, base.top, base.hair, base.shoes, base.bottom]);
  return memo(key, () => outlined(sprite(40, 46, s => drawPerson(s, base))));
}

function drawPerson(s, o) {
  const cx = 20, gy = 43;
  const pose = o.pose || 'stand', f = o.f ?? 0;
  const walking = pose === 'walk';
  const seated = pose === 'sit' || pose === 'back' || pose === 'car' || pose === 'fish';
  const swing = walking ? [3, 0, -3, 0][f & 3] : 0;
  const bob = walking && (f & 1) ? 1 : 0;
  const breath = o.breath ? 1 : 0;
  const legH = seated ? 4 : 9;
  const hipY = gy - legH;                     // topo das coxas
  const torsoTop = hipY - 11 - bob;           // 7 linhas de tronco + 4 de bermuda
  const headTop = torsoTop - 8 - breath * 0;  // crânio de 7 linhas + pescoço 1
  const sk = o.skin, sk2 = o.skin2;
  // pernas
  if (!seated) {
    const leg = (dx, c, shoeC, lift) => { for (let j = 0; j < 8; j++) { const x = cx - 1 + Math.round(dx * j / 7); s.rect(x, hipY + j - (j > 5 ? lift : 0), 3, 1, c); }
      s.rect(cx - 1 + dx, gy - 2 - lift, 5, 2, shoeC); s.px(cx + 3 + dx, gy - 3 - lift, shoeC); };
    leg(-swing, sk2, o.shoes === C.white ? C.silver : o.shoes, 0);
    leg(swing, sk, o.shoes, walking && (f === 1 || f === 3) ? 1 : 0);
    s.rect(cx - 4, hipY - 4, 8, 5, o.bottom); s.rect(cx - 4, hipY, 8, 1, C.ink === o.bottom ? C.night : o.bottom === C.blue ? C.night : C.ink); // shorts + dobra
    s.rect(cx + 2, hipY - 4, 2, 4, o.bottom === C.blue ? C.nslate : o.bottom);
  } else if (pose === 'sit' || pose === 'car' || pose === 'fish') {
    if (pose === 'sit') { s.rect(cx - 4, gy - 6, 12, 3, o.bottom); s.rect(cx + 6, gy - 5, 6, 3, sk); s.rect(cx + 10, gy - 4, 4, 2, o.shoes); s.rect(cx - 4, gy - 3, 7, 3, sk2); s.rect(cx - 2, gy - 4, 6, 2, sk); }
    else if (pose === 'fish') { s.rect(cx - 4, gy - 6, 12, 3, o.bottom); s.rect(cx + 6, gy - 3, 3, 5, sk); s.rect(cx + 6, gy + 1, 4, 2, o.shoes); }
    else { s.rect(cx - 4, gy - 4, 8, 4, o.bottom); }
  }
  // tronco
  const hip2 = pose === 'sit' || pose === 'fish' ? gy - 6 : (seated ? gy - 4 : hipY - 4);
  const tt = seated ? hip2 - 7 : torsoTop;
  const tb = 7;                               // altura do tronco
  s.rect(cx - 4, tt, 8, tb, o.top);
  if (o.stripe) s.rect(cx - 4, tt + 3, 8, 2, o.stripe);
  s.rect(cx + 3, tt, 1, tb, C.silver === o.top ? C.steel : (o.top === C.white ? C.silver : o.top));
  if (o.apron) { s.rect(cx - 3, tt + 2, 7, tb - 1, C.yellow); s.rect(cx - 3, tt + tb - 1, 7, 2, C.gold); s.rect(cx + 2, tt + 2, 2, tb - 1, C.gold); }
  if (o.jacket) {
    const jy = hip2 - 1;
    s.rect(cx - 5, jy, 10, 2, C.coral); s.rect(cx - 5, jy + 1, 10, 1, C.coral2);
    const fl = walking ? [-1, -2, -1, 0][f & 3] : (o.breath ? -1 : 0);
    // mangas soltas como cauda (para trás)
    s.rect(cx - 8 + fl, jy + 1, 3, 2, C.coral); s.rect(cx - 9 + fl, jy + 3, 3, 2, C.coral2); s.px(cx - 10 + fl, jy + 5, C.coral);
    s.rect(cx - 6 + fl, jy + 2, 2, 4, C.coral2); s.px(cx - 6 + fl, jy + 6, C.coral);
    s.px(cx - 3, jy - 1, C.coral3);
  }
  // braços
  const sh = tt + 1;
  const arm = (dx, c, sleeve) => { for (let j = 0; j < 7; j++) { const x = cx - 1 + Math.round(dx * j / 6); s.rect(x, sh + j, 2, 1, j < 2 ? sleeve : c); } s.rect(cx - 1 + dx, sh + 7, 2, 2, c); };
  if (pose === 'wave') { for (let j = 0; j < 7; j++) s.rect(cx + 2 + Math.round(j * .4), sh - j + 3, 2, 1, j > 4 ? sk : o.top); s.rect(cx + 4, sh - 5, 3, 3, sk); arm(-1, sk2, o.top); }
  else if (pose === 'car') { arm(5, sk, o.top); }
  else if (pose === 'fish') { arm(7, sk, o.top); }
  else if (pose === 'back') { s.rect(cx - 6, sh, 2, 7, o.top); s.rect(cx + 4, sh, 2, 7, o.top); s.rect(cx - 6, sh + 6, 2, 2, sk); s.rect(cx + 4, sh + 6, 2, 2, sk); }
  else { arm(-swing * .7 | 0, sk2, o.top); arm(swing * .7 | 0, sk, o.top); }
  // cabeça
  const ht = tt - 8;
  s.rect(cx - 1, ht + 7, 3, 2, sk2);                       // pescoço
  const head = o.head || (pose === 'back' ? 'back' : 'side');
  if (head === 'side') {
    s.rect(cx - 4, ht, 9, 8, sk); s.rect(cx - 4, ht + 7, 9, 1, sk2); s.rect(cx + 5, ht + 3, 1, 2, sk);
    s.px(cx + 3, ht + 3, C.ink); if (o.blink) s.px(cx + 3, ht + 3, sk); s.px(cx + 4, ht + 6, sk2); s.px(cx - 1, ht + 4, sk2);
    if (o.beard) { s.rect(cx + 1, ht + 5, 4, 3, o.hair); s.px(cx + 5, ht + 5, o.hair); }
  } else if (head === 'front') {
    s.rect(cx - 4, ht, 9, 8, sk); s.rect(cx - 4, ht + 7, 9, 1, sk2);
    s.px(cx - 2, ht + 3, C.ink); s.px(cx + 2, ht + 3, C.ink); s.px(cx, ht + 5, sk2); s.px(cx - 1, ht + 6, sk2); s.px(cx, ht + 6, sk2); s.px(cx + 1, ht + 6, sk2);
    if (o.beard) { s.rect(cx - 4, ht + 5, 9, 3, o.hair); s.rect(cx - 1, ht + 5, 3, 1, sk2); }
    if (o.cyanEyes) { s.px(cx - 2, ht + 3, C.cyan); s.px(cx + 2, ht + 3, C.cyan); }
  } else { s.rect(cx - 4, ht, 9, 8, o.hair); s.rect(cx - 4, ht + 6, 9, 1, o.hair); s.px(cx - 4, ht + 5, sk2); s.px(cx + 4, ht + 5, sk2); }
  // cabelo / chapéu
  const st = o.style;
  if (st === 'spikes') {
    s.rect(cx - 4, ht - 1, 9, 3, o.hair);
    if (head === 'side') { s.rect(cx - 5, ht + 1, 3, 5, o.hair); s.rect(cx + 1, ht + 1, 4, 1, o.hair); }
    else if (head === 'front') { s.rect(cx - 4, ht + 1, 9, 2, o.hair); }
    // 3 espetos grandes
    [[-4, 3], [-1, 4], [2, 3]].forEach(([dx, h]) => { for (let j = 0; j < h; j++) s.rect(cx + dx + (j > 1 ? 1 : 0) - (dx < 0 ? 0 : 0), ht - 1 - j, 3 - Math.min(2, j > 1 ? 1 : 0) - (j > 2 ? 1 : 0), 1, o.hair); });
    s.px(cx - 2, ht, o.hl); s.px(cx + 1, ht - 2, o.hl);
  } else if (st === 'bun') {
    s.rect(cx - 4, ht - 1, 9, 3, o.hair); s.rect(cx - 5, ht + 1, 3, 5, o.hair); s.disc(cx - 3, ht - 3, 2, o.hair); s.px(cx - 4, ht - 4, o.hl);
    if (o.scarf) s.rect(cx - 4, ht, 9, 1, o.scarf);
  } else if (st === 'hat') {
    s.rect(cx - 7, ht - 1, 15, 2, C.tan); s.rect(cx - 4, ht - 4, 9, 4, C.sand); s.rect(cx - 4, ht - 1, 9, 1, C.brown); s.rect(cx - 7, ht, 15, 1, C.clay);
    s.rect(cx - 4, ht + 1, 2, 4, o.hair);
  } else if (st === 'cap') {
    s.rect(cx - 4, ht - 2, 9, 4, o.cap); s.rect(cx + 2, ht + 1, 6, 2, o.cap); s.rect(cx - 5, ht + 1, 2, 4, o.hair);
  }
  if (o.pose === 'fish') { /* vara */ s.line(cx + 6, tt + 8, cx + 24, tt - 10, C.brown); s.line(cx + 24, tt - 10, cx + 24, tt + 8, C.silver); }
}

// carro conversível lateral (frente à direita). c = cor da lataria, c2 = faixa
export function car(kind, o = {}) {
  const k = { brisa: [C.sky, C.white, C.blue], taxi: [C.yellow, C.gold, C.ink], van: [C.sand, C.green, C.brown], pastel: [C.green, C.sand, C.dgreen], corsario: [C.teal, C.mgreen, C.dgreen], corvo: [C.night, C.red, C.ink] }[kind];
  const spin = o.f ?? 0;
  return memo('car' + kind + spin + (o.driver ? 'd' : ''), () => outlined(sprite(46, 20, s => {
    const [c, c2, sh] = k;
    if (kind === 'van') {
      s.rect(2, 4, 40, 10, c); s.rect(2, 12, 40, 3, sh); s.rect(34, 5, 8, 5, C.sky); s.rect(4, 5, 28, 5, C.silver); s.rect(4, 5, 28, 1, C.white);
      s.rect(2, 8, 40, 2, c2); s.rect(41, 11, 3, 2, C.yellow);
    } else {
      s.rect(2, 8, 42, 6, c); s.rect(2, 12, 42, 3, sh); s.rect(2, 9, 42, 1, c2);
      s.tri(28, 8, 36, 8, 36, 4, C.silver); s.rect(26, 4, 2, 5, c2);       // para-brisa
      s.rect(4, 7, 3, 2, c2); s.rect(40, 10, 4, 3, C.yellow);              // lanterna e farol
      if (kind === 'taxi') { s.rect(18, 2, 8, 3, C.yellow); s.rect(19, 3, 6, 1, C.ink); s.rect(10, 4, 16, 4, c); s.rect(11, 5, 6, 3, C.sky); s.rect(19, 5, 6, 3, C.sky); }
      if (kind === 'brisa') { s.rect(4, 6, 3, 3, C.sand); }
    }
    for (const wx of [10, 34]) { s.disc(wx, 15, 4, C.ink); s.disc(wx, 15, 2, C.silver); s.px(wx, 15, C.slate); s.px(wx + ((spin & 1) ? 1 : -1), 14 + (spin >> 1 & 1), C.white); }
  })));
}

// palmeira (altura h, inclinação lean) — troncos em segmentos, folhas em leque
export function palm(h = 40, lean = 3, seed = 1) {
  return memo(`palm${h}_${lean}_${seed}`, () => outlined(sprite(46, h + 16, s => {
    const rnd = mulberry(seed * 77 + h);
    const bx = 18, by = h + 15;
    let px = bx, py = by;
    for (let j = 0; j < h; j++) { const x = bx + Math.round(lean * Math.pow(j / h, 1.6) * (1)); s.rect(x - 1, by - j, 3, 1, j % 4 < 2 ? C.clay : C.brown); px = x; py = by - j; }
    const top = [px, py];
    const fr = (ang, len, c) => { let x = top[0], y = top[1]; for (let i = 0; i < len; i++) { x += Math.cos(ang); y += Math.sin(ang) + i * i * .012; s.px(x, y, c); s.px(x, y + 1, c === C.green ? C.mgreen : C.dgreen); } };
    [[-3.0, 14], [-2.6, 15], [-2.1, 13], [-0.4, 14], [0.1, 15], [-1.0, 13], [-1.57, 9], [-2.4, 10]].forEach(([a, l], i) => fr(a + (rnd() - .5) * .2, l, i % 2 ? C.green : C.mgreen));
    s.disc(top[0] - 1, top[1] + 2, 1, C.dbrown); s.disc(top[0] + 2, top[1] + 2, 1, C.dbrown);
  })));
}
