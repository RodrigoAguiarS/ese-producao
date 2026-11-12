// ui.js — janelas, caixa de diálogo, menu com mão-cursor, barra de HP (autoral da série).
import { C, T, bayer, sprFromRows, clamp, eo, step } from './px.js';
import { text, wrap, measure, LINE } from './font.js';

export const SKIN = {
  blue: { o: C.ink, a: C.white, b: C.silver, fill: [C.navy, C.dnavy, C.night], txt: C.white, sh: C.ink },
  gold: { o: C.ink, a: C.goldW, b: C.gold, fill: [C.umber, C.dbrown, C.ink], txt: C.goldL, sh: C.ink },
  stone: { o: C.ink, a: C.stoneL, b: C.stone, fill: [C.slate, C.stoneD, C.ink], txt: C.white, sh: C.ink },
};
// moldura em camadas com cantos arredondados e fundo pontilhado
export function frame(fb, x, y, w, h, skin = SKIN.blue) {
  x = Math.round(x); y = Math.round(y);
  const n = skin.fill.length - 1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const cx = Math.min(i, w - 1 - i), cy = Math.min(j, h - 1 - j);
    if (cx + cy < 2) { if (cx + cy === 1) fb.px(x + i, y + j, skin.o); continue; }   // canto arredondado
    let c;
    if (cx === 0 || cy === 0) c = skin.o;
    else if (cx === 1 || cy === 1) c = (cx === 1 && cy === 1) ? skin.o : skin.a;
    else if (cx === 2 || cy === 2) c = skin.b;
    else { const v = (j - 3) / Math.max(1, h - 7) * n, b = Math.min(n - 1, Math.floor(v)); c = skin.fill[bayer(x + i, y + j) < v - b ? b + 1 : b]; }
    fb.px(x + i, y + j, c);
  }
}
// posição de deslize: entra em 0,3 s (ease-out), sai em 0,2 s
export function slide(t, t0, t1, from, to) {
  if (t < t0) return null; if (t1 !== undefined && t >= t1 + .2) return null;
  let v = Math.round(from + (to - from) * eo(clamp((t - t0) / .3, 0, 1)));
  if (t1 !== undefined && t > t1) v = Math.round(to + (from - to) * clamp((t - t1) / .2, 0, 1));
  return v;
}
// caixa de diálogo: texto quebrado, digitado a cps, ▼ piscando a 3 Hz ao terminar
export function dialog(fb, t, o) {
  const { x, y, w, h, msg, t0, cps = 39, portrait = null, skin = SKIN.blue, pauses = [] } = o;
  frame(fb, x, y, w, h, skin);
  let tx = x + 7;
  if (portrait) { portrait(fb, x + 6, y + Math.round((h - 34) / 2) + 1); tx = x + 6 + 34 + 5; }
  const lines = wrap(msg, x + w - 7 - tx);
  // caracteres digitados até t (pausas: [após n caracteres, segundos])
  let el = Math.max(0, t - t0); let n = 0, total = [...msg.replace(/ /g, ' ')].length;
  for (let k = 0; k < total; k++) { const need = 1 / cps + (pauses.find(p => p[0] === k)?.[1] || 0); if (el >= need) { el -= need; n++; } else break; }
  let left = n; const ty = y + Math.round((h - lines.length * LINE) / 2) + 2;
  lines.forEach((ln, i) => { const len = [...ln].length; text(fb, ln, tx, ty + i * LINE, skin.txt, skin.sh, Math.max(0, left)); left -= len + 1; });
  const done = n >= total;
  if (done && step(t, 3) % 2 === 0) text(fb, '▼', x + w - 12, y + h - 9, skin.txt, skin.sh);
  return { done, lines };
}
// janela de mensagem fina (sistema/batalha), texto centrado
export function message(fb, x, y, w, msg, skin = SKIN.blue) {
  frame(fb, x, y, w, 17, skin);
  text(fb, msg, Math.round(x + (w - measure(msg)) / 2), y + 5, skin.txt, skin.sh);
}
// mão-cursor própria (luva de couro apontando), 8×7
const HAND = sprFromRows([
  '.oooo...',
  'oSSSSooo',
  'oSLLSSSo',
  'oSLLSooo',
  'oSSSSo..',
  'oSSSo...',
  '.ooo....'], { o: C.ink, S: C.tan, L: C.sand });
export function cursor(fb, x, y) { fb.blit(HAND, x, y); }
// menu: itens em coluna; sel = índice; bob = cursor balança 1 px a 4 fps (para quando o personagem hesita)
export function menu(fb, t, x, y, w, items, sel, bob = true, dim = []) {
  const h = 8 + items.length * 11;
  frame(fb, x, y, w, h);
  items.forEach((it, i) => text(fb, it, x + 16, y + 6 + i * 11, dim.includes(i) ? C.steel : C.white, C.ink));
  if (sel !== null && sel >= 0) cursor(fb, x + 4 + (bob ? step(t, 4) % 2 : 0), y + 6 + sel * 11);
  return h;
}
// barra de HP: verde → amarelo → vermelho; pisca quando crítica
export function hpbar(fb, t, x, y, w, hp, max) {
  const f = clamp(hp / max, 0, 1), col = f > .5 ? C.lgreen : f > .2 ? C.mustard : C.hot;
  fb.rect(x, y, w, 4, C.ink); fb.rect(x + 1, y + 1, w - 2, 2, C.night);
  if (!(f <= .2 && step(t, 6) % 2)) fb.rect(x + 1, y + 1, Math.round((w - 2) * f), 2, col);
}
export function status(fb, t, x, y, w, name, hp, max) {
  frame(fb, x, y, w, 25);
  text(fb, name, x + 6, y + 5, C.white, C.ink);
  const s = `${Math.round(hp)}/${max}`, crit = hp / max <= .2;
  text(fb, s, x + w - 6 - measure(s), y + 5, crit && step(t, 6) % 2 ? C.hot : C.white, C.ink);
  hpbar(fb, t, x + 6, y + 16, w - 12, hp, max);
}
