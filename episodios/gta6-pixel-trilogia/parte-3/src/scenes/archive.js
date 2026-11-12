// Cena 4 — a Sala do Arquivo 00: quadro fixo, a interface ocupa o terço de cima (cartão do arquivo e retrato de Marina). Estantes de fitas à direita,
// mesa com monitores e o rádio que dá voz a Marina à esquerda; Beto de pé entre os dois, olhando para o rádio.
import { FB, C, bayer, mulberry, mod, seg, ease, applyLUT } from '../shared/px.js';
import { person } from '../shared/sprites.js';

const TAPE = [C.red, C.sky, C.yellow, C.mgreen, C.magenta, C.silver, C.orange, C.teal];
export function drawArchive(fb, t, o) {
  // paredes e piso
  fb.rect(0, 0, 180, 172, C.nslate); for (let x = 0; x < 180; x += 18) fb.rect(x, 0, 2, 172, C.night); fb.dith(0, 0, 180, 40, C.night, C.nslate, 8);
  fb.rect(0, 160, 180, 12, C.slate); fb.rect(0, 160, 180, 1, C.steel);
  fb.rect(0, 172, 180, 148, C.slate); fb.dith(0, 172, 180, 70, C.nslate, C.slate, 5);
  for (let y = 172; y < 320; y += 12) fb.hl(0, y, 180, C.nslate); for (let y = 172; y < 320; y += 12) for (let x = ((y - 172) / 12 & 1) * 18; x < 180; x += 36) fb.vl(x, y, 12, C.nslate);
  // estantes de fitas (direita): 4 prateleiras, caixas de fita em cores variadas
  fb.rect(110, 78, 68, 94, C.dbrown); fb.rect(112, 80, 64, 90, C.ink);
  for (let r = 0; r < 4; r++) { const y = 82 + r * 22; fb.rect(112, y + 18, 64, 3, C.brown); fb.rect(112, y + 18, 64, 1, C.clay);
    for (let i = 0; i < 9; i++) { const h = 13 + ((i * 5 + r * 3) % 5), c = TAPE[(i + r * 3) % TAPE.length]; fb.rect(114 + i * 7, y + 18 - h, 6, h, c); fb.rect(114 + i * 7, y + 18 - h, 6, 2, C.white === c ? C.silver : C.silver); fb.rect(116 + i * 7, y + 18 - h + 4, 2, 4, C.ink); } }
  // mesa comprida à esquerda, com dois monitores de tubo e o rádio
  fb.rect(2, 150, 86, 5, C.brown); fb.rect(2, 150, 86, 1, C.clay); fb.rect(4, 155, 3, 17, C.dbrown); fb.rect(82, 155, 3, 17, C.dbrown); fb.rect(8, 158, 70, 10, C.ink);
  // monitor grande: tela escura com a linha de varredura e pontos ciano (o arquivo dorme ali)
  fb.rect(10, 112, 38, 38, C.slate); fb.rect(10, 112, 38, 2, C.steel); fb.rect(12, 114, 34, 28, C.ink); fb.rect(16, 142, 26, 4, C.nslate);
  for (let y = 116; y < 140; y++) for (let x = 14; x < 44; x++) { const sc = ((y + Math.floor(t * 10)) % 7) === 0; fb.px(x, y, sc ? C.nslate : (bayer(x, y) < 3 ? C.night : C.ink)); }
  // monitor menor
  fb.rect(54, 126, 22, 24, C.slate); fb.rect(54, 126, 22, 2, C.steel); fb.rect(56, 128, 18, 15, C.ink); fb.rect(58, 144, 14, 3, C.nslate);
  // rádio (caixa com dial e antena), à frente do monitor pequeno
  fb.rect(50, 138, 30, 12, C.dbrown); fb.rect(50, 138, 30, 2, C.clay); fb.rect(53, 141, 10, 7, C.ink); for (let i = 0; i < 4; i++) fb.hl(54, 142 + i * 2, 8, C.nslate);
  fb.disc(70, 144, 4, C.silver); fb.disc(70, 144, 2, C.steel); fb.px(74, 141, C.red);
  fb.line(76, 138, 84, 118, C.steel);
  applyLUT(fb, 0, 0, 180, 320, o.lut);
  // depois da LUT: pontos ciano no monitor grande, brilho do rádio e anéis de luz enquanto Marina fala
  const rs = mulberry(33); for (let i = 0; i < 26; i++) { const x = 16 + Math.floor(rs() * 26), y = 118 + Math.floor(rs() * 20); if ((i + Math.floor(t * 6)) % 4) fb.px(x, y, i % 3 ? C.cyan2 : C.cyan); }
  if (o.talk) {
    const f = Math.floor(t * 9) & 3;
    for (let k = 0; k < 3; k++) for (let y = -14 - k * 4; y <= 14 + k * 4; y++) for (let x = -26 - k * 5; x <= 26 + k * 5; x++) if ((x * x) / (26 + k * 5) ** 2 + (y * y) / (14 + k * 4) ** 2 <= 1 && bayer(65 + x, 144 + y) < [3, 2, 1][k]) { const g = fb.get(65 + x, 144 + y); if (g !== C.cyan && g !== C.ink) fb.px(65 + x, 144 + y, k ? C.cyan2 : C.cyan); }
    for (let i = 0; i < 4; i++) fb.rect(55 + i * 2, 148 - ((f === i) ? 5 : 2), 1, (f === i) ? 5 : 2, C.cyan3);
    fb.px(84, 117, (Math.floor(t * 8) & 1) ? C.cyan3 : C.cyan);
  } else { fb.px(74, 141, C.crimson); }
  // Beto olhando para o rádio (de lado, para a esquerda), respirando
  fb.blit(person('beto', { pose: 'stand', breath: Math.floor(t * 1.5) & 1 }), 98 - 21, 173 - 44, true, o.sprLut);
}
