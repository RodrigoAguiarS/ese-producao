// Folha de modelo do Capítulo 4 (?sheet=6): Thessa com a túnica vinho (lado, passo, frente, costas, escudo empunhado, poses novas),
// retratos e expressões, escudo-torre, lança, símbolo dos guardiões × sol do escudo, luz de prata, cipó de seiva, guarda da muralha,
// Rasgado escalando, figuras pequenas dos quatro, janela de grupo com HP/MP e ficha de personagem.
import { FB, C, LUT, makeOut } from './px.js';
import { text } from './font.js';
import { POSE } from './chars.js';
import { POSE3 } from './ceu.js';
import { thessa, thessaFront, thessaPortrait, EXPR4, POSE4, shieldSprite, sunRing, silverCurtain, vine, sapArrow, guard, tiny4, rasgadoClimb, partyWin4, statCard } from './muralha.js';
const fb = new FB(), out = makeOut(document.getElementById('c'));
function render() {
  fb.gradV(0, 0, 180, 320, [C.dnavy, C.night, C.night, C.ink]);
  text(fb, 'CAP. 4 · THESSA E A MURALHA', 4, 3, C.pale, C.ink);
  const row1 = [[POSE.idle], [POSE.walk(1)], ['front'], ['back'], ['hold'], [POSE4.bar, 'back', 1.57]];
  const row2 = [[POSE4.brace, 'hold'], [POSE4.raise, 'hold'], [POSE4.point, 'back', 2.4, 1], [POSE4.kneelTouch], [POSE3.strap], [POSE.idle, 'back', 3.0, 1, true]];
  [row1, row2].forEach((row, r) => { const y = 50 + r * 40; fb.rect(0, y + 1, 180, 1, C.navy);
    row.forEach(([p, s, l, lh, fl], i) => { const x = 18 + i * 29;
      if (typeof p === 'string') thessaFront(fb, x, y, p === 'hold' ? 'front' : p, { shield: p === 'hold' ? 'hold' : undefined, lance: p === 'hold' ? 3.0 : undefined, t: .3 });
      else thessa(fb, x, y, p, !!fl, { shield: s, lance: l, lanceHand: lh, t: .3 }); }); });
  ['firme', 'contida', 'desvia', 'ordem', 'alerta'].forEach((e, i) => thessaPortrait(fb, 4 + i * 35, 98, e));
  thessaPortrait(fb, 4, 134, 'firme', 32, { silhouette: true }); text(fb, 'fora de quadro', 40, 146, C.pale, C.ink);
  shieldSprite(fb, 130, 150, 22, 34, { sun: 4.5 });
  sunRing(fb, 160, 150, 6, { kind: 'stone', flame: true });
  text(fb, 'escudo · símbolo', 112, 172, C.pale, C.ink);
  guard(fb, 20, 214, POSE.idle); guard(fb, 44, 214, POSE.run(1), true, { spear: 2.2 });
  rasgadoClimb(fb, 64, 196, .3, 24, 2); rasgadoClimb(fb, 86, 200, .5, 14, 3);
  silverCurtain(fb, 106, 178, 40, 5, 1, .4); thessa(fb, 106, 214, POSE4.raise, false, { shield: 'hold', glow: 1, t: .4 });
  vine(fb, 128, 214, 150, 180, 1, .3); sapArrow(fb, 152, 192, 166, 182);
  ['kael', 'nara', 'iros', 'thessa', 'guarda'].forEach((w, i) => tiny4(fb, 112 + i * 13, 236, w, i, { ember: w === 'kael' }));
  partyWin4(fb, .2, 4, 224, [['KAEL', 40, 40, 12, 20], ['NARA', 32, 32, 16, 20], ['IROS', 28, 28, 20, 24], ['THESSA', 44, 44, 18, 18]], { active: 3 });
  statCard(fb, .4, 4, 264);
  text(fb, 'túnica vinho · sol em mostarda', 112, 256, C.pale, C.ink);
  out.present(fb, LUT.full); out.show();
}
window.render = render; window.DUR = 1; render(); window.READY = true;
