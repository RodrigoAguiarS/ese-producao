// Interface original da série: janelas de 3 camadas, caixa de diálogo (= legenda), HUD, cursor de mão, lista de arquivos.
import { C, SCALE, seg, ease } from './px.js';
import { text, measure, wrapPx, LINE } from './font.js';

// registro de textos visíveis (para window.TEXTS / readcheck), em pixels do vídeo
export const REG = { list: [] };
export function report(id, str, box) {
  if (box.y1 < 0 || box.y0 > 320 || box.x1 < 0 || box.x0 > 180) return;       // fora do quadro: não é texto visível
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
export function dialog(fb, cue, t, skin = 'blue', col = null) {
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
  if (cue.words?.length) { const ws=cue.text.split(/\s+/); const n=cue.words.filter(w=>t>=w.start).length; shown=ws.slice(0,n).join(' ').length; if(t>=cue.speech_end-.06) shown=total; }
  const full = cue.text.toUpperCase();
  let used = 0;
  const ty = y + 7;
  lines.forEach((ln, i) => {
    const take = Math.max(0, Math.min(ln.length, shown - used));
    if (take > 0) text(fb, ln.slice(0, take), DLG.x + 9, ty + i * LINE, col ?? s.txt, s.sh);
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

// HUD de jogo da Parte 2 (janela de duas linhas, y 46..76): ♥♥♥ ¢ relógio / SEGREDOS n/5 / ATENÇÃO ●●○ (pontos em vermelho vivo 26, nunca coral)
export function hud(fb, o) {
  const x = 10, y = 46 + (o.dy || 0), w = 160, h = 30;
  const s = win(fb, x, y, w, h, o.skin || 'blue');
  for (let i = 0; i < 3; i++) text(fb, '♥', x + 8 + i * 7, y + 5, i < (o.hearts ?? 3) ? C.red : C.nslate, C.ink);
  const coin = '¢ ' + (o.coins || '0120');
  const b1 = text(fb, coin, x + 46, y + 5, C.gold, s.sh);
  report('hud-coin-' + coin, coin, b1);
  const clock = o.clock || '23:40';
  const cw = measure(clock);
  const b2 = text(fb, clock, x + w - 9 - cw, y + 5, o.clockCol ?? C.white, s.sh);
  report('hud-clock-' + clock, clock, b2);
  const sec = 'SEGREDOS ' + (o.secrets ?? 0) + '/5';
  const flash = o.secretFlash ? (Math.floor(o.t * 15) & 1) : 0;
  const b3 = text(fb, sec, x + 8, y + 17, flash ? C.yellow : C.white, s.sh);
  report('hud-secrets-' + sec, sec, b3);
  const n = o.attn ?? 0, dots = 3, dw = dots * 8;
  const lab = 'ATENÇÃO';
  const lw = measure(lab);
  const bx = x + w - 9 - dw;
  const b4 = text(fb, lab, bx - lw - 3, y + 17, n > 0 ? C.hotred : C.steel, s.sh);
  report('hud-attn', lab, b4);
  for (let i = 0; i < dots; i++) { const on = i < n; const blink = on && i === n - 1 && o.attnFlash && (Math.floor(o.t * 15) & 1); text(fb, '●', bx + i * 8, y + 17, on ? (blink ? C.white : C.hotred) : C.steel, C.ink); }
}

// caixa de fala de NPC/Beto com retrato 32x32 (faixa superior, abaixo da HUD): digita a ~24 caracteres/s
export const TALK = { x: 10, y: 80, w: 160, h: 44 };
export function talk(fb, who, name, str, t, t0, t1, opt = {}) {
  if (t < t0 || t >= t1) return false;
  const slide = Math.round(10 * (1 - ease.o(seg(t, t0, t0 + .18)))), y = TALK.y - slide;
  const s = win(fb, TALK.x, y, TALK.w, TALK.h, opt.skin || 'blue');
  const px = TALK.x + 7, py = y + 6;
  fb.rect(px - 1, py - 1, 34, 34, C.ink); fb.blit(who, px, py);
  const nb = text(fb, name, TALK.x + 46, y + 7, C.yellow, s.sh); report('talk-name-' + name, name, nb);
  const lines = wrapPx(str, 110);
  const shown = Math.floor(Math.max(0, t - t0 - .12) * 24);
  let used = 0;
  lines.forEach((ln, i) => { const take = Math.max(0, Math.min(ln.length, shown - used)); if (take > 0) text(fb, ln.slice(0, take), TALK.x + 46, y + 18 + i * 10, opt.col ?? C.white, s.sh);
    report('talk-' + name + i, ln, { x0: TALK.x + 46, y0: y + 16, x1: TALK.x + 46 + measure(ln), y1: y + 26 + i * 10 }); used += ln.length + 1; });
  if (shown >= str.length && (Math.floor(t * 3.75) & 1) === 0) text(fb, '▼', TALK.x + TALK.w - 14, y + TALK.h - 13, C.white, s.sh);
  return true;
}
export const talkBlips = (str, t0) => Array.from({ length: Math.ceil(str.length / 3) }, (_, k) => +(t0 + .12 + k * 3 / 24).toFixed(3));

// janela de item obtido (descrição de item, STYLE §8 "game UI as narration")
export function itemWin(fb, t, t0, t1, title, name, desc, id, ytop = 84) {
  if (t < t0 || t >= t1) return false;
  const slide = Math.round(12 * (1 - ease.o(seg(t, t0, t0 + .22)))), y = ytop - slide, x = 10, w = 160, h = 50;
  const s = win(fb, x, y, w, h, 'blue');
  report(id + "a", title, text(fb, title, x + 9, y + 7, C.yellow, s.sh));
  report(id + 'b', name, text(fb, name, x + 9, y + 19, C.white, s.sh));
  report(id + 'c', desc, text(fb, desc, x + 9, y + 31, C.silver, s.sh));
  return true;
}

// chip do ARQUIVO 01 (memória da Parte 1): janela fina, texto ciano porque o arquivo "salvo amanhã" é o impossível
export function fileChip(fb, t, y = 150, glow = false) {
  const x = 10, w = 160, h = 20;
  const s = win(fb, x, y, w, h, 'night');
  const b1 = text(fb, 'ARQUIVO 01', x + 9, y + 6, C.white, s.sh); report('chip1', 'ARQUIVO 01', b1);
  const on = glow && (Math.floor(t * 7.5) & 1);
  const lab = 'SALVO: AMANHÃ';
  const b2 = text(fb, lab, x + w - 9 - measure(lab), y + 6, on ? C.cyan3 : C.cyan, s.sh); report('chip2', lab, b2);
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


// Parte 3: janela de voz de rádio com retrato (Marina): retrato 32x32, nome, rótulo e barras que pulsam enquanto fala
export function voiceWin(fb, t, t0, t1, spr, name, sub, subCol, id, live = true) {
  if (t < t0 || t >= t1) return false;
  const slide = Math.round(10 * (1 - ease.o(seg(t, t0, t0 + .2)))), y = 80 - slide, x = 10, w = 160, h = 44;
  const s = win(fb, x, y, w, h, 'night');
  fb.rect(x + 6, y + 5, 34, 34, C.ink); fb.blit(spr, x + 7, y + 6);
  report(id + 'n', name, text(fb, name, x + 46, y + 8, C.yellow, s.sh));
  report(id + 's', sub, text(fb, sub, x + 46, y + 20, subCol, s.sh));
  const nb = Math.floor(t * 8) % 5; for (let i = 0; i < 5; i++) fb.rect(x + 46 + i * 5, y + 36 - ((live && i === nb) ? 6 : 2), 3, (live && i === nb) ? 6 : 2, subCol);
  return true;
}

// Parte 3: cartão de arquivo (memória): retrato de Beto, nome, porcentagem e a linha ciano
export function fileCard(fb, t, t0, t1, spr, l1, l2, l3, id) {
  if (t < t0 || t >= t1) return false;
  const slide = Math.round(12 * (1 - ease.o(seg(t, t0, t0 + .22)))), y = 80 - slide, x = 10, w = 160, h = 58;
  const s = win(fb, x, y, w, h, 'night');
  fb.rect(x + 6, y + 5, 34, 34, C.cyan2); fb.rect(x + 7, y + 6, 32, 32, C.ink); fb.blit(spr, x + 7, y + 6);
  report(id + 'a', l1, text(fb, l1, x + 48, y + 10, C.white, s.sh));
  report(id + 'b', l2, text(fb, l2, x + 48, y + 24, C.gold, s.sh));
  const on = Math.floor(t * 7.5) & 1;
  report(id + 'c', l3, text(fb, l3, x + 9, y + 44, on ? C.cyan3 : C.cyan, s.sh));
  return true;
}

// Parte 3: janela de salvar (ARQUIVO 01 x ARQUIVO NOVO); rows = [{label, sub, subCol, t0}], devolve as linhas y das opções
export function saveMenu(fb, t, t0, rows, sel, selFlash) {
  if (t < t0) return null;
  const slide = Math.round(12 * (1 - ease.o(seg(t, t0, t0 + .22)))), y = 82 - slide, x = 10, w = 160, h = 66;
  const s = win(fb, x, y, w, h, 'blue');
  report('menu-t', 'SALVAR JOGO', text(fb, 'SALVAR JOGO', x + 9, y + 8, C.yellow, s.sh));
  const ys = [];
  rows.forEach((r, i) => {
    const ry = y + 22 + i * 20; ys.push(ry);
    if (t < r.t0) return;
    const on = i === sel && selFlash && (Math.floor(t * 12) & 1);
    report('menu-' + i, r.label, text(fb, r.label, x + 28, ry, on ? C.yellow : (i === sel ? C.white : C.silver), s.sh));
    report('menu-s' + i, r.sub, text(fb, r.sub, x + 28, ry + 9, r.subCol, s.sh));
  });
  return { x, ys };
}


// relata só se o texto está inteiro dentro do quadro (e dentro das zonas seguras de leitura); evita contar texto parcial que entra rolando
export function reportFull(id, str, box) {
  if (box.x0 < 10 || box.x1 > 170 || box.y0 < 44 || box.y1 > 238) return;
  report(id, str, box);
}

// Missão 01: HUD da Parte 1 (♥ ¢ relógio) com uma linha de OBJETIVO embaixo (a interface só acrescenta, nunca troca de linguagem)
export function hudM(fb, o) {
  const x = 10, y = 46 + (o.dy || 0), w = 160, h = 30;
  const s = win(fb, x, y, w, h, o.skin || 'blue');
  for (let i = 0; i < 3; i++) text(fb, '♥', x + 8 + i * 7, y + 5, i < (o.hearts ?? 3) ? C.red : C.nslate, C.ink);
  const coin = '¢ ' + (o.coins || '0120');
  const flash = o.coinFlash && (Math.floor(o.t * 12) & 1);
  report('hud-coin-' + coin, coin, text(fb, coin, x + 46, y + 5, flash ? C.white : C.gold, s.sh));
  const clock = o.clock || '22:12', cw = measure(clock);
  report('hud-clock-' + clock, clock, text(fb, clock, x + w - 9 - cw, y + 5, o.clockCol ?? C.white, s.sh));
  if (o.obj) {
    const blink = o.objAlert && (Math.floor(o.t * 6) & 1);
    text(fb, '▶', x + 8, y + 17, o.objCol ?? C.yellow, s.sh);
    report('hud-obj-' + o.obj, o.obj, text(fb, o.obj, x + 18, y + 17, blink ? C.white : (o.objCol ?? C.yellow), s.sh));
  }
}

// janela de missão (aceitar/recusar) com cursor: rows = [{label, col}], sel = linha marcada
export function missionWin(fb, t, t0, title, sub, reward, sel, selFlash, still) {
  if (t < t0) return null;
  const slide = Math.round(14 * (1 - ease.o(seg(t, t0, t0 + .25)))), x = 10, w = 160, h = 66, y = 80 - slide;
  const s = win(fb, x, y, w, h, 'blue');
  report('mis-t', title, text(fb, title, x + 9, y + 7, C.yellow, s.sh));
  report('mis-n', sub, text(fb, sub, x + 9, y + 18, C.white, s.sh));
  report('mis-r', reward, text(fb, reward, x + 9, y + 29, C.gold, s.sh));
  const rows = ['ACEITAR', 'RECUSAR'], ys = [y + 43, y + 43];
  const xs = [x + 26, x + 92];
  rows.forEach((r, i) => { const on = i === sel && selFlash && (Math.floor(t * 12) & 1); report('mis-' + i, r, text(fb, r, xs[i], y + 44, on ? C.yellow : (i === sel ? C.white : C.steel), s.sh)); });
  hand(fb, xs[sel] - 17, y + 44, t, still);
  return { x, y };
}
