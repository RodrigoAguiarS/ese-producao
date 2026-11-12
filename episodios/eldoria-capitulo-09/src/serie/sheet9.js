// Folha de modelo do Capítulo 9: ?sheet=14 (o Santuário Frio): o braseiro de pedra branca frio e sob a luz de Ignira, os três degraus,
// a janela de oito raios nos três estados (Eldoria, Avesso, dividida), geada e pingentes, neve, o facho vermelho, o raio e o leque
// dourados, o sinal dos guardiões no piso, o menu da escolha, o retrato de Ignira, Rasgados nos três tamanhos sob as duas tabelas e as
// expressões novas.
import { FB, W, H, C, LUT, ECLIPSE_STEPS, LIGHT, makeOut } from './px.js';
import { text } from './font.js';
import { portrait, rasgado } from './chars.js';
import { thessaPortrait } from './muralha.js';
import { emberPortrait } from './coroa.js';
import { frame } from './ui.js';
import { brazier, steps3, frostTop, icicles, snow, duskSky, bloodSky, roundWindow, redShaft, goldBeam, goldFan, floorSign, choiceMenu, EXPR9 } from './santuario.js';
const fb = new FB(), out = makeOut(document.getElementById('c'));
function sheet14(t) {
  fb.gradV(0, 0, W, H, [C.dnavy, C.night, C.ink]);
  text(fb, 'CAP. 9 · O SANTUÁRIO FRIO', 4, 3, C.pale, C.ink);
  // o braseiro: frio (cinza, geada) e sob a luz de Ignira (só a luz é ouro; a pedra não)
  fb.rect(2, 14, 86, 70, C.slate); steps3(fb, 26, 80, 26); brazier(fb, 26, 65, .8, {});
  steps3(fb, 66, 80, 26); brazier(fb, 66, 65, .8, {}); fb.glow(66, 30, 4, 22, LIGHT, LIGHT); goldBeam(fb, 66, 18, 66, 24, 1, 0, 1);
  text(fb, 'frio · luz de Ignira', 4, 86, C.silver, C.ink);
  // a janela nos três estados
  roundWindow(fb, 112, 34, 15, 1, duskSky); roundWindow(fb, 146, 34, 15, 1, bloodSky); roundWindow(fb, 129, 68, 15, 1, duskSky, { skyB: bloodSky, split: .5 });
  text(fb, 'Eldoria · Avesso', 96, 52, C.silver, C.ink); text(fb, 'dividida', 150, 70, C.silver, C.ink);
  // geada, pingentes e neve
  fb.rect(2, 98, 86, 30, C.stone); fb.rect(2, 98, 86, 6, C.stoneL); frostTop(fb, 2, 87, 98, 1.5, 3); icicles(fb, 4, 86, 104, 12, 5);
  fb.rect(92, 98, 86, 30, C.slate); snow(fb, 2, 40, -40, 20, 3, { y0: 98, y1: 128 }); for (let i = 0; i < 180; i++) { const x = (i * 37) % 180; if (x < 92) fb.px(x, 98 + (i * 13) % 30, C.slate); }
  text(fb, 'geada · pingentes', 4, 130, C.silver, C.ink); text(fb, 'neve', 96, 130, C.silver, C.ink);
  // facho vermelho, raio e leque dourados
  fb.rect(2, 142, 86, 46, C.stoneL); redShaft(fb, 44, 142, 5, 30, 186, 12, 1);
  fb.rect(92, 142, 86, 46, C.stoneD); goldBeam(fb, 172, 150, 140, 170, 1.6, 0, 1); goldFan(fb, 140, 170, Math.PI - .5, Math.PI + .3, 44, 1, 0, 7);
  text(fb, 'facho', 4, 190, C.silver, C.ink); text(fb, 'raio · reflexo', 96, 190, C.silver, C.ink);
  // o sinal dos guardiões no piso e o menu da escolha
  fb.rect(2, 202, 70, 44, C.stoneL); floorSign(fb, 37, 224, 10, .6, {});
  choiceMenu(fb, 0, 76, 206, 102, ['REACENDER', 'LIBERTAR'], .5, { bob: false }); text(fb, 'o cursor para no meio', 78, 232, C.silver, C.ink);
  // Rasgados nos três tamanhos (metade direita da folha passa pela tabela vermelha) e retratos
  fb.rect(2, 252, 176, 34, C.stoneL); rasgado(fb, 20, 284, 0, 14, 1); rasgado(fb, 44, 284, 0, 24, 2); rasgado(fb, 72, 284, 0, 40, 3); rasgado(fb, 110, 284, 0, 14, 1); rasgado(fb, 134, 284, 0, 24, 2); rasgado(fb, 162, 284, 0, 40, 3);
  frame(fb, 2, 288, 38, 38); emberPortrait(fb, 5, 291, 0); portrait(fb, 44, 291, 'kael', EXPR9.duvida); thessaPortrait(fb, 80, 290, EXPR9.dor, 32); portrait(fb, 116, 291, 'nara', EXPR9.espanto);
  out.present(fb, LUT.full, ECLIPSE_STEPS[3], (x, y) => y > 250 && y < 287 && x > 92); out.show();
}
sheet14(0); window.READY = true; window.render = sheet14; window.DUR = 1; window.EV = []; window.TEXTS = () => []; window.SUBS = [];
