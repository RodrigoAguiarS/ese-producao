// Fonte pixel própria da série: caixa alta, largura variável, cap 7 px, sombra de 1 px. Acentos desenhados por cima; cedilha por baixo.
const G = {};
const def = (ch, rows) => { G[ch] = { w: rows[0].length, r: rows }; };
const A = (ch, s) => def(ch, s.split(' '));
A('A', '01110 10001 10001 11111 10001 10001 10001'); A('B', '11110 10001 10001 11110 10001 10001 11110');
A('C', '01110 10001 10000 10000 10000 10001 01110'); A('D', '11110 10001 10001 10001 10001 10001 11110');
A('E', '11111 10000 10000 11110 10000 10000 11111'); A('F', '11111 10000 10000 11110 10000 10000 10000');
A('G', '01110 10001 10000 10111 10001 10001 01111'); A('H', '10001 10001 10001 11111 10001 10001 10001');
A('I', '111 010 010 010 010 010 111'); A('J', '00111 00010 00010 00010 00010 10010 01100');
A('K', '10001 10010 10100 11000 10100 10010 10001'); A('L', '10000 10000 10000 10000 10000 10000 11111');
A('M', '10001 11011 10101 10101 10001 10001 10001'); A('N', '10001 11001 10101 10011 10001 10001 10001');
A('O', '01110 10001 10001 10001 10001 10001 01110'); A('P', '11110 10001 10001 11110 10000 10000 10000');
A('Q', '01110 10001 10001 10001 10101 10010 01101'); A('R', '11110 10001 10001 11110 10100 10010 10001');
A('S', '01111 10000 10000 01110 00001 00001 11110'); A('T', '11111 00100 00100 00100 00100 00100 00100');
A('U', '10001 10001 10001 10001 10001 10001 01110'); A('V', '10001 10001 10001 10001 10001 01010 00100');
A('W', '10001 10001 10001 10101 10101 11011 10001'); A('X', '10001 10001 01010 00100 01010 10001 10001');
A('Y', '10001 10001 01010 00100 00100 00100 00100'); A('Z', '11111 00001 00010 00100 01000 10000 11111');
A('0', '01110 10001 10011 10101 11001 10001 01110'); A('1', '010 110 010 010 010 010 111');
A('2', '01110 10001 00001 00010 00100 01000 11111'); A('3', '11110 00001 00001 01110 00001 00001 11110');
A('4', '00010 00110 01010 10010 11111 00010 00010'); A('5', '11111 10000 11110 00001 00001 10001 01110');
A('6', '00110 01000 10000 11110 10001 10001 01110'); A('7', '11111 00001 00010 00100 01000 01000 01000');
A('8', '01110 10001 10001 01110 10001 10001 01110'); A('9', '01110 10001 10001 01111 00001 00010 01100');
A(' ', '00 00 00 00 00 00 00'); A('.', '0 0 0 0 0 0 1'); A(',', '00 00 00 00 00 01 10'); A(':', '0 0 1 0 0 1 0'); A(';', '00 00 01 00 00 01 10');
A('!', '1 1 1 1 1 0 1'); A('?', '01110 10001 00001 00110 00100 00000 00100'); A('-', '000 000 000 111 000 000 000'); A('–', '0000 0000 0000 1111 0000 0000 0000');
A('…', '00000 00000 00000 00000 00000 00000 10101'); A('%', '11001 11010 00010 00100 01000 01011 10011'); A('/', '00001 00010 00010 00100 01000 01000 10000');
A('(', '001 010 100 100 100 010 001'); A(')', '100 010 001 001 001 010 100'); A('\'', '1 1 0 0 0 0 0'); A('"', '101 101 000 000 000 000 000');
A('+', '00000 00100 00100 11111 00100 00100 00000'); A('=', '00000 00000 11111 00000 11111 00000 00000'); A('*', '00000 10101 01110 11111 01110 10101 00000');
A('>', '10000 01000 00100 00010 00100 01000 10000'); A('<', '00001 00010 00100 01000 00100 00010 00001'); A('_', '00000 00000 00000 00000 00000 00000 11111');
A('#', '01010 11111 01010 01010 01010 11111 01010'); A('&', '01100 10010 10100 01000 10101 10010 01101'); A('@', '01110 10001 10111 10101 10110 10000 01110');
// símbolos de jogo
A('♥', '01010 11111 11111 11111 01110 00100 00000'); A('¢', '00100 01110 10100 10100 01110 00100 00000'); A('▼', '11111 01110 00100 00000 00000 00000 00000');
A('▶', '1000 1100 1110 1111 1110 1100 1000'); A('♪', '00110 00101 00100 00100 11100 11100 00000'); A('●', '01110 11111 11111 11111 01110 00000 00000');
const ACC = {
  'Á': ['A', 'a'], 'À': ['A', 'g'], 'Â': ['A', 'c'], 'Ã': ['A', 't'], 'É': ['E', 'a'], 'Ê': ['E', 'c'], 'Í': ['I', 'a'], 'Ó': ['O', 'a'], 'Ô': ['O', 'c'], 'Õ': ['O', 't'],
  'Ú': ['U', 'a'], 'Ç': ['C', 'z'],
};
export const LINE = 10;
export function glyph(ch) { return G[ch] || G[ch.toUpperCase()] || G['?']; }
export function measure(s) { let w = 0; for (const ch of s) { const a = ACC[ch]; const g = a ? G[a[0]] : glyph(ch); w += g.w + 1; } return Math.max(0, w - 1); }

// desenha um caractere em (x,y) topo; devolve a largura avançada. put(x,y) chama fb.px com a cor.
function drawCh(put, ch, x, y) {
  const a = ACC[ch]; const g = a ? G[a[0]] : glyph(ch);
  for (let j = 0; j < 7; j++) for (let i = 0; i < g.w; i++) if (g.r[j][i] === '1') put(x + i, y + j);
  if (a) {
    const m = a[1], cx = x + (g.w >> 1);
    if (m === 'a') { put(cx + 1, y - 2); put(cx, y - 1); }
    else if (m === 'g') { put(cx - 1, y - 2); put(cx, y - 1); }
    else if (m === 'c') { put(cx, y - 2); put(cx - 1, y - 1); put(cx + 1, y - 1); }
    else if (m === 't') { put(cx - 2, y - 1); put(cx - 1, y - 2); put(cx, y - 1); put(cx + 1, y - 2); }
    else if (m === 'z') { put(cx, y + 7); put(cx - 1, y + 8); }
  }
  return g.w + 1;
}
// texto com sombra de 1 px (sh = cor da sombra ou null). Devolve a caixa {x0,y0,x1,y1} em pixels do framebuffer.
export function text(fb, s, x, y, col, sh = 25, maxChars = Infinity) {
  let cx = x, n = 0;
  for (const ch of s) {
    if (n++ >= maxChars) break;
    if (sh != null) { const a = ACC[ch]; drawCh((px, py) => fb.px(px + 1, py + 1, sh), ch, cx, y); }
    cx += (ACC[ch] ? G[ACC[ch][0]] : glyph(ch)).w + 1;
  }
  cx = x; n = 0;
  for (const ch of s) { if (n++ >= maxChars) break; cx += drawCh((px, py) => fb.px(px, py, col), ch, cx, y); }
  return { x0: x, y0: y - 2, x1: x + measure(s), y1: y + 8 };
}
// texto grande (ampliação inteira) com contorno de 8 vizinhos e cor por linha (cols[] por linha da fonte)
export function bigText(fb, s, x, y, scale, colsByRow, ink = 25, maxChars = Infinity) {
  let cx, n;
  // desenha em buffer lógico (fonte 1x) e amplia
  const lw = measure(s) + 4, lh = 12; const buf = new Uint8Array(lw * lh);
  cx = 2; n = 0;
  for (const ch of s) { if (n++ >= maxChars) break; cx += drawCh((px, py) => { if (px >= 0 && py >= 0 && px < lw && py + 2 < lh) buf[(py + 2) * lw + px] = 1; }, ch, cx, 0); }
  const put = (X, Y, c) => fb.px(X, Y, c);
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) if (buf[j * lw + i]) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!(dx || dy)) continue;
      for (let a = 0; a < scale; a++) for (let b = 0; b < scale; b++) put(x + (i - 2) * scale + dx * Math.max(1, scale >> 1) + a, y + (j - 2) * scale + dy * Math.max(1, scale >> 1) + b, ink);
    }
  }
  for (let j = 0; j < lh; j++) for (let i = 0; i < lw; i++) if (buf[j * lw + i]) {
    const col = colsByRow[Math.min(colsByRow.length - 1, Math.max(0, j - 2))];
    for (let a = 0; a < scale; a++) for (let b = 0; b < scale; b++) put(x + (i - 2) * scale + a, y + (j - 2) * scale + b, col);
  }
  return { x0: x, y0: y - 2 * scale, x1: x + measure(s) * scale, y1: y + 8 * scale };
}
export function wrap(s, width) {
  const out = []; let cur = '';
  for (const w of s.split(' ')) { if (cur && cur.length + 1 + w.length > width) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  out.push(cur); return out;
}

// quebra por largura em pixels (a fonte tem largura variável)
export function wrapPx(s, maxPx) {
  const out = []; let cur = '';
  for (const w of s.split(' ')) { const t = cur ? cur + ' ' + w : w; if (cur && measure(t) > maxPx) { out.push(cur); cur = w; } else cur = t; }
  out.push(cur); return out;
}
