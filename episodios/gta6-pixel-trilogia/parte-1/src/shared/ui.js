// Interface original da série: janelas de 3 camadas, caixa de diálogo (= legenda), HUD, cursor de mão, lista de arquivos.
import { C, SCALE, seg, ease } from './px.js';
import { text, measure, wrapPx, LINE } from './font.js';

// registro de textos visíveis (para window.TEXTS / readcheck), em pixels do vídeo
export const REG = { list: [] };
export function report(id, str, box) {
  REG.list.push({ id, text: str, x0: box.x0 * SCALE, y0: box.y0 * SCALE, x1: box.x1 * SCALE, y1: box.y1 * SCALE });
}

export const SKIN = {
  blue: { fill: [C.blue, C.nslate, C.night], b1: C.ink, b2: C.white, b3: C.silver, txt: C.white, sh: C.night },
  warm: { fill: [C.brown, C.dbrown, C.ink], b1: C.ink, b2: C.sand, b3: C.tan, txt: C.sand, sh: C.ink },
  night: { fill: [C.nslate, C.night, C.ink], b1: C.ink, b2: C.silver, b3: C.steel, txt: C.white, sh: C.ink },
};

// janela de 3 camadas (tinta / branco / prata) com cantos de 2 px e preenchimento dithered
export function win(fb, x, y, w, h, skin = 'blue') {
  const s = SKIN[skin];
  const r = (xx, yy, ww, hh, c) => fb.rect(xx, yy, ww, hh, c);
  r(x + 2, y, w - 4, h, s.b1); r(x, y + 2, w, h - 4, s.b1); r(x + 1, y + 1, w - 2, h - 2, s.b1);
  r(x + 3, y + 1, w - 6, h - 2, s.b2); r(x + 1, y + 3, w - 2, h - 6, s.b2); r(x + 2, y + 2, w - 4, h - 4, s.b2);
  r(x + 4, y + 2, w - 8, h - 4, s.b3); r(x + 2, y + 4, w - 4, h - 8, s.b3); r(x + 3, y + 3, w - 6, h - 6, s.b3);
  fb.vgrad(x + 4, y + 4, w - 8, h - 8, s.fill);
  fb.rect(x + 4, y + 4, 1, 1, s.b3);
  return s;
}

// caixa de diálogo = legenda: x 10..160, y 176..236. Digita com a voz; ▼ pisca ao terminar.
export const DLG = { x: 10, y: 176, w: 150, h: 60 };
export function dialog(fb, cue, t, skin = 'blue') {
  if (!cue || t < cue.t0 || t >= cue.t1) return null;
  const slide = Math.round(8 * (1 - ease.o(seg(t, cue.t0, cue.t0 + 0.16))));
  const y = DLG.y + slide;
  const lines = wrapPx(cue.text.toUpperCase(), DLG.w - 18);
  if (lines.length > 5) throw new Error('Fala não cabe na caixa: ' + cue.id);
  const bh = Math.max(36, lines.length * LINE + 14);
  const s = win(fb, DLG.x, y, DLG.w, bh, skin);
  const total = cue.text.length;
  const k = seg(t, cue.t0 + 0.05, cue.speech_end - 0.12);
  let shown = Math.ceil(k * total);
  const full = cue.text.toUpperCase();
  let used = 0;
  const ty = y + 7;
  lines.forEach((ln, i) => {
    const take = Math.max(0, Math.min(ln.length, shown - used));
    if (take > 0) text(fb, ln.slice(0, take), DLG.x + 9, ty + i * LINE, s.txt, s.sh);
    used += ln.length + 1;
  });
  if (k >= 1 && Math.floor(t * 3.75) % 2 === 0) text(fb, '▼', DLG.x + DLG.w - 14, y + bh - 13, C.white, s.sh);
  return { x: DLG.x, y, lines };
}

// mão apontando para a direita; bob de 1 px a ~4 passos/s; parada quando hesita
export function hand(fb, x, y, t, still = false) {
  const b = still ? 0 : (Math.floor(t * 4) % 2);
  const px = (a, c) => fb.px(x + a[0] + b, y + a[1], c);
  // palma/dedos: ponteiro "dedo apontando"
  fb.rect(x - 1 + b, y + 1, 7, 3, C.ink);
  fb.rect(x + b, y + 2, 5, 1, C.white); fb.rect(x + b, y + 1, 4, 1, C.white); fb.rect(x + b + 1, y + 3, 4, 1, C.skin);
  fb.px(x + b + 5, y + 2, C.white); fb.px(x + b + 6, y + 2, C.ink);
  fb.rect(x + b, y + 4, 3, 1, C.ink); fb.px(x + b - 1, y + 2, C.ink);
}

// HUD de jogo (janela fina no topo, y 46..64): ♥♥♥, ¢ moedas, relógio
export function hud(fb, o) {
  const x = 10, y = 46 + (o.dy || 0), w = 160, h = 18;
  const s = win(fb, x, y, w, h, o.skin || 'blue');
  for (let i = 0; i < 3; i++) text(fb, '♥', x + 8 + i * 7, y + 5, i < (o.hearts ?? 3) ? C.red : C.nslate, C.ink);
  const coin = '¢ ' + (o.coins || '0120');
  const b1 = text(fb, coin, x + 46, y + 5, C.gold, s.sh);
  report('hud-coin-' + coin, coin, b1);
  const clock = o.clock || '16:20';
  const cw = measure(clock);
  const b2 = text(fb, clock, x + w - 9 - cw, y + 5, o.clockCol ?? C.white, s.sh);
  report('hud-clock-' + clock, clock, b2);
}

// janela de sistema fina (mensagem no topo): devolve a caixa
export function sysWin(fb, str, x, y, w, skin = 'blue', col = C.white, id = 'sys') {
  const s = win(fb, x, y, w, 17, skin);
  const tw = measure(str);
  const b = text(fb, str, x + Math.floor((w - tw) / 2), y + 5, col, s.sh);
  report(id + '-' + str, str, b);
}

// mini-janela com título e linhas
export function listWin(fb, x, y, w, title, rows, skin = 'blue') {
  const h = 14 + rows.length * 12;
  const s = win(fb, x, y, w, h, skin);
  if (title) { const b = text(fb, title, x + 8, y + 6, C.yellow, s.sh); report('t-' + title, title, b); }
  rows.forEach((r, i) => {
    const ry = y + 8 + (title ? 9 : 0) + i * 12 - (title ? 0 : 0);
  });
  return { s, h };
}
