// Folha de modelo do Capítulo 10: ?sheet=15 (o desfecho): Aurin presente, na paleta cheia (de frente, de lado com a mão erguida, de costas
// com a mão erguida, retrato); o Arauto com a mão espelhada, rachando e se partindo; Ignira com e sem a brasa (pequena e grande, a brasa
// deslizando); Kael segurando Ignira apagada; o anel aceso em três degraus e a linha fina que fica; a janela de ITENS; o retrato grande;
// o céu do amanhecer (sem os índices do ouro); as expressões novas.
import { FB, W, H, C, LUT, ECLIPSE_STEPS, LIGHT, T, makeOut } from './px.js';
import { text } from './font.js';
import { portrait, POSE, swordSmall } from './chars.js';
import { arauto, applyReveal } from './coroa.js';
import { aurinFront, aurinSide, aurinPortrait, oldSword } from './aurin.js';
import { floorSign, bloodSky, roundWindow } from './santuario.js';
import { kaelHold, bladeBig, goldRing, arautoHand, arautoCrack, itemWin, bigPortraitWin, dawnSky, EXPR10 } from './desfecho.js';
const fb = new FB(), out = makeOut(document.getElementById('c')), MASK = new Uint8Array(W * H);
function sheet15(t) {
  fb.gradV(0, 0, W, H, [C.dnavy, C.night, C.ink]);
  text(fb, 'CAP. 10 · A ÚLTIMA CHAMA', 4, 3, C.pale, C.ink);
  // Aurin na paleta cheia (presente): de frente, de lado com a mão erguida, de costas com a mão erguida; retrato
  fb.rect(2, 13, 120, 46, C.stoneL);
  aurinFront(fb, 18, 56, 'front', { t: 0, wind: 0 });
  aurinSide(fb, 48, 56, { lean: -.04, th: [.1, -.08], kn: [0, 0], sh: [1.85, .15], el: [.05, .2] }, true, { t: 0, sword: false, wind: 0 });
  aurinFront(fb, 78, 56, 'back', { t: 0, arms: [2.6, .18], el: [.25, .2], wind: 0 });
  aurinPortrait(fb, 92, 18, EXPR10.paz, 32);
  text(fb, 'Aurin presente · sem espada', 4, 60, C.silver, C.ink);
  // o Arauto: a mão espelhada (gesto com atraso) e o vidro rachando
  fb.rect(124, 13, 54, 58, C.ink); for (let y = 13; y < 71; y++) for (let x = 124; x < 178; x++) fb.px(x, y, bloodSky((x - 151) / 27, (y - 42) / 29, 0, x, y));
  MASK.fill(0); arauto(fb, 151, 40, 13, 0, { n: 4, mask: MASK, bottom: 71, fade: 6 }); arautoHand(fb, MASK, 151, 40, 13, -1, 1, 0); arautoCrack(fb, 151, 40, 13, .35, 0);
  text(fb, 'reflexo', 136, 72, C.silver, C.ink);
  // Ignira: com a brasa (série) e sem ela; grande com a brasa deslizando; Kael com Ignira apagada
  fb.rect(2, 82, 176, 60, C.slate);
  swordSmall(fb, 12, 100, Math.PI, 1); oldSword(fb, 26, 100, Math.PI, { len: 13, ember: 0 });
  bladeBig(fb, 44, 92, Math.PI / 2, 60, { lit: 1, ember: 1 }); bladeBig(fb, 44, 112, Math.PI / 2, 60, { slide: .5 }); bladeBig(fb, 44, 132, Math.PI / 2, 60, { sun: .6 });
  kaelHold(fb, 132, 138, { ...POSE.idle, sh: [.6, -.1], el: [.5, .2], item: { k: 'sword', a: .35 } }, false, { ember: false });
  kaelHold(fb, 160, 138, { ...POSE.idle, sh: [.6, -.1], el: [.5, .2], item: { k: 'sword', a: .35 } }, false, { lit: 1 });
  text(fb, 'com · sem a brasa · deslizando · sol', 4, 143, C.silver, C.ink);
  // o anel: o sinal gravado, o ouro se fechando, aceso inteiro, a linha fina que fica (centro vazio)
  fb.rect(2, 154, 176, 50, C.stoneL);
  for (const [i, k, thin] of [[0, 0, 0], [1, .25, 0], [2, 1, 0], [3, 1, 1]]) { const cx = 24 + i * 44; floorSign(fb, cx, 178, 11, .6, { flame: false }); if (k > 0) goldRing(fb, cx, 178, 11, .6, k, 0, { thin: !!thin }); }
  text(fb, 'sinal · fechando · aceso · fica', 4, 205, C.silver, C.ink);
  // a janela de ITENS, o retrato grande e o céu do amanhecer
  itemWin(fb, 0, 2, 232, 92, [{ name: 'REGISTRO', icon: null }, { name: 'ESCUDO', icon: null }, { name: 'BRASA', icon: null }], 1, { title: 'ITENS', bob: false });
  bigPortraitWin(fb, 100, 216, 'kael', EXPR10.recusa);
  const S = new FB(); dawnSky(S, 0, 40, .6, 0, { sx: 30 }); for (let y = 0; y < 40; y++) for (let x = 0; x < 92; x++) fb.px(x + 2, y + 280, S.get(x, y));
  portrait(fb, 100, 292, 'kael', EXPR10.alivio); portrait(fb, 136, 292, 'kael', EXPR10.culpa);
  out.present(fb, LUT.full); out.post(u32 => applyReveal(u32, fb.d, MASK, LUT.full, 4)); out.show();
}
sheet15(0); window.READY = true; window.render = sheet15; window.DUR = 1; window.EV = []; window.TEXTS = () => []; window.SUBS = [];
