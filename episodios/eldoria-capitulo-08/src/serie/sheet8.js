// Folha de modelo do Capítulo 8: ?sheet=13 (os registros dos guardiões): a tabela de tinta sépia, o sinal dos guardiões com a chama e o de
// centro vazio (tinta) ao lado do sol do escudo de Thessa (mesma geometria), pergaminho com escrita, rolos e estojo, borda rasgada, figuras
// encapuzadas sem rosto, pedra-marco, janela de GRUPO nos quatro degraus de apagar e as expressões novas.
import { FB, W, H, C, LUT, T, makeOut } from './px.js';
import { text } from './font.js';
import { portrait } from './chars.js';
import { thessaPortrait, shieldSprite } from './muralha.js';
import { INK, sunInk, parchment, inkLines, scroll, scrollCase, tornRect, tornFringe, hooded, markerStone, partyWin8, EXPR8 } from './registros.js';
const fb = new FB(), out = makeOut(document.getElementById('c'));
function sheet13(t) {
  fb.gradV(0, 0, W, H, [C.dnavy, C.night, C.ink]);
  text(fb, 'CAP. 8 · OS REGISTROS', 4, 3, C.pale, C.ink);
  // a tabela de tinta: cheia × sépia (o vermelho do pigmento e o ouro ficam)
  for (let i = 0; i < 42; i++) { fb.rect(4 + (i % 21) * 8, 14 + Math.floor(i / 21) * 7, 7, 6, i); fb.rect(4 + (i % 21) * 8, 30 + Math.floor(i / 21) * 7, 7, 6, INK[i]); }
  text(fb, 'cheia / tinta', 4, 45, C.silver, C.ink);
  // os sinais: guardiões (chama) · família de Thessa (centro vazio) · o sol do escudo (mesma geometria)
  parchment(fb, 4, 56, 112, 44, 3);
  sunInk(fb, 24, 78, 9, { flame: true }); sunInk(fb, 62, 78, 9, { flame: false }); shieldSprite(fb, 100, 78 + 21 * .1 * 0 + 2, 26, 40, { sun: 9 });
  text(fb, 'guardiões · família · escudo', 4, 102, C.pale, C.ink);
  // pergaminho com escrita, rolos e o estojo de pedra
  parchment(fb, 122, 56, 54, 56, 5); inkLines(fb, 126, 62, 46, 8, 3);
  scroll(fb, 30, 124, 26); scroll(fb, 72, 124, 26, { open: 1 }); scrollCase(fb, 96, 120, 22, 14, { rolls: 4 });
  // borda rasgada e o rasgo
  const ins = tornRect(128, 118, 46, 30, 4, 3); for (let y = 114; y < 152; y++) for (let x = 124; x < 178; x++) if (ins(x, y)) fb.px(x, y, C.sand); tornFringe(fb, ins, 128, 118, 46, 30);
  for (let y = 126; y < 140; y++) for (let x = 142; x < 160; x++) if (Math.hypot(x - 151, y - 133) < 6 + ((x * 7 + y * 3) % 3)) fb.px(x, y, C.ink);
  // figuras encapuzadas (tinta, sem rosto) e a pedra-marco
  parchment(fb, 4, 154, 92, 34, 9); for (let i = 0; i < 4; i++) hooded(fb, 16 + i * 20, 182, i, { h: 15 });
  fb.rect(100, 154, 76, 34, C.night); markerStone(fb, 118, 186, {}); markerStone(fb, 150, 186, { w: 17, h: 26, r: 4.6 });
  text(fb, 'encapuzados · pedra-marco', 4, 190, C.pale, C.ink);
  // janela de GRUPO: THESSA nos degraus 0–3 e no topo
  [0, 1, 2, 3].forEach(g => partyWin8(fb, t, 2 + (g % 2) * 90, 202 + Math.floor(g / 2) * 50, [['KAEL', 40, 40], ['NARA', 32, 32], ['IROS', 28, 28], ['THESSA', 44, 44]].map(([n, h, m], i) => ({ name: n, hp: h, max: m, grey: n === 'THESSA' ? g : 0, y: i })), { w: 86 }));
  // expressões novas: Kael (raiva, magoado) e Thessa (vergonha, resoluta)
  portrait(fb, 4, 288 - 0, 'kael', EXPR8.raiva, 28); portrait(fb, 36, 288, 'kael', EXPR8.magoado, 28); thessaPortrait(fb, 70, 288, EXPR8.vergonha, 28); thessaPortrait(fb, 102, 288, EXPR8.resoluta, 28);
  text(fb, 'novas', 140, 300, C.pale, C.ink);
}
function render(t = 0) { sheet13(t); out.present(fb, LUT.full); out.show(); }
window.render = render; window.DUR = 1; render(.3); window.READY = true;
