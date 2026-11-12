// Boletim especial "E SE?" — composição, câmera e animação originais deste episódio.
// Estilo: Broadcast News Package (STYLE.md), adaptado ao vertical 1080×1920. Tudo é função de t.
export const W = 1080, H = 1920;
const COL = { ink: '#121417', ink2: '#1B1E23', ink3: '#22262C', acc: '#27D3C3', accL: '#62E6D8', accD: '#14A89A', gold: '#D4B064', paper: '#F4F1E8', alarm: '#FE6B3D', olive: '#6E5A1E' };
const M = 64, CX1 = 1016, SX = 960, STRAP_Y = 1370, OFFS = 56, LEAD = .3;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const ei = t => Math.pow(clamp(t), 3);
const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w ]/g, '').trim().toLowerCase();

let T, MAP, CO2, IM, S = [], CUE, TB = [];
const STING = { a: 4.8, b: 6.3 };
export function frameTexts() { return TB; }
const reg = (id, text, x0, y0, x1, y1) => TB.push({ id, text, x0, y0, x1, y1 });
const cueT = id => CUE[id];
const wt = (id, w) => { const c = CUE[id]; const m = (c.words || []).find(x => norm(x.word).includes(norm(w))); return m ? c.t0 + m.start - (c.words[0]?.start || 0) : c.t0; };
const cut = id => { const t = cueT(id).t0; return Math.round((Math.floor((t - .05 - STING.b) / .5) * .5 + STING.b) * 30) / 30; };

// —— tipografia ——
function text(g, s, x, y, o = {}) {
  const { size = 40, font = 'BC', fill = COL.paper, align = 'left', stroke = 0, track = 0, alpha = 1, base = 'alphabetic' } = o;
  g.save(); g.globalAlpha *= alpha; g.font = `${size}px "${font}"`; g.letterSpacing = `${track}px`; g.fillStyle = fill; g.textAlign = align; g.textBaseline = base;
  if (stroke) { g.strokeStyle = fill; g.lineWidth = stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillText(s, x, y); g.restore();
}
function measure(g, s, size, font = 'BC', track = 0) { g.save(); g.font = `${size}px "${font}"`; g.letterSpacing = `${track}px`; const m = g.measureText(s).width; g.restore(); return m; }
const bold = (size, fill = COL.paper, extra = {}) => ({ size, fill, stroke: size * .05, ...extra });
function bilingual(g, pt, en, x, y, o = {}) { const { size = 56, fill = COL.ink, enFill = COL.olive, enSize = size * .54, gap = size * .78 } = o; text(g, pt, x, y, bold(size, fill)); text(g, en, x, y + gap, { size: enSize, fill: enFill, track: .5 }); }
function eyebrow(g, s, x, y, o = {}) { text(g, s, x, y, { size: 26, font: 'Mono', fill: COL.gold, track: 3, ...o }); }
const rrect = (g, x, y, w, h, r = 6) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// —— peças do pacote ——
function brandPlate(g, cx, cy, sc = 1, a = 1, letters = 1, sub = true) {
  g.save(); g.translate(cx, cy); g.scale(sc, sc); g.globalAlpha *= a;
  const w = 520, h = 180, sk = 36;
  const grad = g.createLinearGradient(0, -h / 2, 0, h / 2); grad.addColorStop(0, COL.accL); grad.addColorStop(1, COL.accD);
  g.beginPath(); g.moveTo(-w / 2 + sk, -h / 2); g.lineTo(w / 2 + sk, -h / 2); g.lineTo(w / 2 - sk, h / 2); g.lineTo(-w / 2 - sk, h / 2); g.closePath(); g.fillStyle = grad; g.fill();
  g.fillStyle = COL.ink; g.beginPath(); g.moveTo(-w / 2 + sk, -h / 2); g.lineTo(-w / 2 + sk + 16, -h / 2); g.lineTo(-w / 2 - sk + 16, h / 2); g.lineTo(-w / 2 - sk, h / 2); g.closePath(); g.fill();
  g.fillStyle = COL.gold; g.beginPath(); g.moveTo(-w / 2 + sk + 26, -h / 2); g.lineTo(-w / 2 + sk + 34, -h / 2); g.lineTo(-w / 2 - sk + 34, h / 2); g.lineTo(-w / 2 - sk + 26, h / 2); g.closePath(); g.fill();
  const name = 'E SE?'; const chars = [...name]; const size = 142; let wid = 0; g.font = `${size}px "BC"`; g.letterSpacing = '2px'; for (const c of chars) wid += g.measureText(c).width;
  let x = -wid / 2 + 14; chars.forEach((c, i) => { const p = seg(letters * chars.length, i, i + 1); if (p <= 0) return; text(g, c, x, 54 - 34 * (1 - ei(p)), bold(size, COL.ink, { alpha: p, track: 2 })); x += g.measureText(c).width; });
  g.restore();
}
function bug(g) { brandPlate(g, 905, 214, .327); text(g, 'BOLETIM ESPECIAL', 905, 264, { size: 22, font: 'Mono', fill: COL.paper, track: 2, align: 'center' }); }
function stamp(g, t, at, txt, en, x, y, rot = -.13, col = COL.acc, size = 66) {
  const p = seg(t, at, at + .16); if (p <= 0) return;
  g.save(); g.translate(x, y); g.rotate(rot); const s = lerp(1.9, 1, eo(p)); g.scale(s, s); g.globalAlpha *= p;
  const w = Math.max(measure(g, txt, size), en ? measure(g, en, size * .4, 'Mono') : 0) + 54, h = en ? size * 1.85 : size * 1.5;
  g.strokeStyle = col; g.lineWidth = 5; rrect(g, -w / 2, -h / 2, w, h, 4); g.stroke(); g.lineWidth = 2; rrect(g, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 3); g.stroke();
  text(g, txt, 0, en ? size * .1 : size * .36, bold(size, col, { align: 'center' })); if (en) text(g, en, 0, size * .68, { size: size * .38, font: 'Mono', fill: col, align: 'center', track: 2 }); g.restore();
  const rp = seg(t, at + .05, at + .5); if (rp > 0 && rp < 1) { g.save(); g.globalAlpha *= (1 - rp) * .5; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 220 * eo(rp), 90 * eo(rp), rot, 0, 7); g.stroke(); g.restore(); }
}
function tag(g, s, x, y, col = COL.ink, fg = COL.paper, w) { const size = 23; const tw = w || measure(g, s, size, 'Mono', 2) + 26; g.fillStyle = col; rrect(g, x, y, tw, 46, 3); g.fill(); text(g, s, x + 13, y + 31, { size, font: 'Mono', fill: fg, track: 2 }); return tw; }
function ring(g, x, y, r, a, col = COL.alarm, lw = 4) { g.save(); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); }
function tick(g, x, y, s, col) { g.save(); g.strokeStyle = col; g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * .25, y + s * .7); g.lineTo(x + s, y - s * .7); g.stroke(); g.restore(); }
function cross(g, x, y, s, col) { g.save(); g.strokeStyle = col; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); g.restore(); }
function flipTile(g, x, y, w, h, oldCh, newCh, p, size = h * .72) {
  const hinge = y + h / 2;
  const face = (ch, clipTop, sy = 1) => { g.save(); g.beginPath(); if (clipTop) g.rect(x, y, w, h / 2); else g.rect(x, hinge, w, h / 2); g.clip(); g.translate(0, hinge); g.scale(1, sy); g.translate(0, -hinge); g.fillStyle = COL.ink3; rrect(g, x, y, w, h, 6); g.fill(); text(g, ch, x + w / 2, y + h / 2 + size * .36, bold(size, COL.paper, { align: 'center' })); g.restore(); };
  p = clamp(p);
  face(newCh, true); face(p >= 1 ? newCh : oldCh, false);
  if (p > 0 && p < .5) face(oldCh, true, 1 - p * 2); else if (p >= .5 && p < 1) face(newCh, false, p * 2 - 1);
  g.fillStyle = COL.ink; g.fillRect(x, hinge - 1.5, w, 3);
}
function flapBoard(g, x, y, oldS, newS, t, at, tw, th, step = .09) {
  const n = Math.max(oldS.length, newS.length);
  for (let i = 0; i < n; i++) { const a = oldS[i] ?? ' ', b = newS[i] ?? ' '; flipTile(g, x + i * (tw + 8), y, tw, th, a, b, seg(t, at + i * step, at + i * step + .34)); }
}
function drawPlate(g, name, x, y, w, h, u, o = {}) {
  const { from = { s: 1.1, x: .5, y: .5 }, to = { s: 1.2, x: .5, y: .5 }, fg = null, fgPar = 1.5, clouds = 0, cloudsSpeed = 18, t = 0 } = o;
  if (w === W && h === H) { y = -OFFS; h = H + OFFS * 2; }
  const im = IM[name], k = ss(u), s = lerp(from.s, to.s, k), fx = lerp(from.x, to.x, k), fy = lerp(from.y, to.y, k);
  const baseS = Math.max(w / im.width, h / im.height) * s, dw = im.width * baseS, dh = im.height * baseS, dx = x + (w - dw) * fx, dy = y + (h - dh) * fy;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.drawImage(im, dx, dy, dw, dh);
  if (clouds > 0) { const c = IM.clouds, off = ((t * cloudsSpeed) % c.width); g.globalAlpha = clouds; g.drawImage(c, -off + x, y, c.width, h); g.drawImage(c, c.width - off + x, y, c.width, h); g.globalAlpha = 1; }
  if (fg) { const f = IM[fg], ps = baseS * lerp(1, fgPar * .94, k * .5) * 1; const pw = f.width * baseS * 1.04, ph = f.height * baseS * 1.04; g.drawImage(f, x + (w - pw) * lerp(.5, fx, .7), y + (h - ph) * lerp(.5, fy + (fy - .5) * fgPar, .5), pw, ph); }
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = .07; const gi = IM['grain' + (Math.floor(t * 12) % 6)]; for (let yy = y; yy < y + h; yy += 512) for (let xx = x; xx < x + w; xx += 512) g.drawImage(gi, xx, yy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.restore();
}
function inkGradient(g, x = 0, y = 0, w = W, h = H) { if (h === H) { y = -OFFS; h = H + OFFS * 2; } const a = g.createLinearGradient(0, y, 0, y + h); a.addColorStop(0, 'rgba(14,16,19,.82)'); a.addColorStop(.2, 'rgba(14,16,19,.26)'); a.addColorStop(.62, 'rgba(14,16,19,.1)'); a.addColorStop(1, 'rgba(14,16,19,.86)'); g.fillStyle = a; g.fillRect(x, y, w, h); }

// —— tarja, marca, etiquetas ——
function strapDraw(g, s, t) {
  const list = s.strap; if (!list) return; let i = -1; for (let k = 0; k < list.length; k++) if (t >= list[k].at) i = k; if (i < 0) return;
  const e = list[i], prev = list[i - 1], p = ss(seg(t, e.at, e.at + .32)), w = SX - M, y0 = STRAP_Y;
  const flash = (prev && prev.tab[0] !== e.tab[0]) ? 1 - seg(t, e.at, e.at + .2) : 0;
  const tabLabel = e.tab.join(' · '), tw = measure(g, tabLabel, 30, 'BC', 1) + 40;
  g.fillStyle = flash > 0 ? COL.paper : (e.alarm ? COL.alarm : COL.acc); g.fillRect(M, y0, tw, 52); text(g, tabLabel, M + 20, y0 + 38, { size: 30, fill: COL.ink, track: 1 });
  g.fillStyle = COL.paper; g.fillRect(M, y0 + 52, w - 96, 138); g.fillStyle = COL.ink; g.fillRect(M + w - 96, y0 + 52, 96, 138); g.fillStyle = COL.acc; g.fillRect(M + w - 96, y0 + 52, 5, 138); text(g, s.day || '', M + w - 48, y0 + 130, { size: 21, font: 'Mono', fill: COL.gold, align: 'center' });
  const hx = M + 26, hy = y0 + 118;
  g.save(); g.beginPath(); g.rect(M, y0 + 52, w - 96, 138); g.clip();
  if (prev && p < 1) { g.translate(0, -138 * p); bilingual(g, prev.h, prev.e, hx, hy, { size: 58, enSize: 30, gap: 50 }); g.translate(0, 138); bilingual(g, e.h, e.e, hx, hy, { size: 58, enSize: 30, gap: 50 }); } else bilingual(g, e.h, e.e, hx, hy, { size: 58, enSize: 30, gap: 50 });
  g.restore();
  if (e.src) { text(g, 'FONTE: ' + e.src, SX, y0 + 228, { size: 22, font: 'Mono', fill: COL.gold, align: 'right', alpha: .9, track: 1 }); }
  reg('strap:' + e.h, e.h, hx, y0 + 62, hx + measure(g, e.h, 58), y0 + 130);
}
function corner(g, s, t) { let x = M; const w1 = tag(g, 'CENÁRIO HIPOTÉTICO', x, 176, COL.ink, COL.paper); if (s.tag) { const flip = Math.min(1, seg(t, s.t0, s.t0 + .2)); g.save(); g.globalAlpha *= flip; tag(g, s.tag, x, 232, COL.ink, COL.gold); g.restore(); } }

// —— setup e tabela de planos ——
export function setup(t, map, co2, im, g) {
  T = t; MAP = map; CO2 = co2; IM = im; CUE = Object.fromEntries(T.cues.map(c => [c.id, c])); TB = [];
  const B = T.scenes.map(s => s.t0), B1 = T.scenes.map(s => s.t1);
  STING.a = T.tempo.sting_start; STING.b = T.tempo.sting_end;
  const shots = [
    { id: '1a', t0: 0, t1: STING.a, in: 'cut', draw: shot1a, tag: 'SIMULAÇÃO · TELE 600 MM', noBug: true },
    { id: 'st', t0: STING.a, t1: STING.b, in: 'flash', draw: shotSting, noPack: true, tag: 'SIMULAÇÃO' },
    { id: '1c', t0: STING.b, t1: B[1], in: 'band', draw: shotSpec, day: 'T+04', strap: [{ at: STING.b, tab: ['ÚLTIMA HORA', 'BREAKING'], alarm: true, h: 'NAVE DO TAMANHO DO BRASIL', e: 'CRAFT THE SIZE OF BRAZIL', src: 'ESA · CÁLCULO DO EPISÓDIO' }] },
    { id: '2a', t0: B[1], t1: cut('S02B'), in: 'band', draw: shotFeeds, tag: 'SIMULAÇÃO', day: 'T+11', strap: [{ at: B[1], tab: ['AO VIVO', 'LIVE'], alarm: true, h: 'A IMAGEM CORRE O MUNDO', e: 'THE IMAGE RACES ROUND THE WORLD', src: 'ITU 2025 · SIMULAÇÃO' }] },
    { id: '2b', t0: cut('S02B'), t1: B[2], in: 'cut', draw: shotCrowd, tag: 'SIMULAÇÃO', day: 'T+16', strap: [{ at: cut('S02B'), tab: ['AO VIVO', 'LIVE'], alarm: true, h: 'O MESMO CÉU EM TODO LUGAR', e: 'THE SAME SKY EVERYWHERE', src: 'CÁLCULO DO EPISÓDIO · NASA' }] },
    { id: '3a', t0: B[2], t1: cut('S03B'), in: 'band', draw: shotStudio, tag: 'ILUSTRAÇÃO', day: 'H+2', strap: [{ at: B[2], tab: ['PERFIL', 'PROFILE'], h: 'PAINEL AO VIVO', e: 'LIVE PANEL OF EXPERTS', src: 'CENA ILUSTRATIVA' }] },
    { id: '3b', t0: cut('S03B'), t1: B[3], in: 'cut', draw: shotRundown, day: 'H+2', strap: [{ at: cut('S03B'), tab: ['ANÁLISE', 'ANALYSIS'], h: 'TRÊS HIPÓTESES NA MESA', e: 'THREE THEORIES ON THE TABLE', src: 'BOLETIM E SE?' }] },
    { id: '4a', t0: B[3], t1: cut('S04B'), in: 'band', draw: shotCommand, tag: 'ILUSTRAÇÃO', day: 'H+6', strap: [{ at: B[3], tab: ['GOVERNOS', 'GOVERNMENTS'], alarm: true, h: 'ALERTA MÁXIMO', e: 'HIGHEST ALERT', src: 'SIMULAÇÃO' }] },
    { id: '4b', t0: cut('S04B'), t1: B[4], in: 'cut', draw: shotMapDoc, tag: 'MAPA ESQUEMÁTICO', day: 'H+9', strap: [{ at: cut('S04B'), tab: ['GOVERNOS', 'GOVERNMENTS'], h: 'O PROTOCOLO FALA EM SINAIS', e: 'THE PROTOCOL SPEAKS OF SIGNALS', src: 'IAA · DECLARAÇÃO DE 1989' }] },
    { id: '5a', t0: B[4], t1: B[5], in: 'band', draw: shotSilence, tag: 'SIMULAÇÃO · VISTA DE ÓRBITA', day: 'DIA 9', strap: [{ at: B[4], tab: ['SILÊNCIO', 'SILENCE'], h: 'NENHUM SINAL ATÉ AGORA', e: 'NO SIGNAL SO FAR', src: 'SIMULAÇÃO' }] },
    { id: '6a', t0: B[5], t1: cut('S06B'), in: 'band', draw: shotMarket, tag: 'SIMULAÇÃO', day: 'DIA 9', strap: [{ at: B[5], tab: ['MERCADOS', 'MARKETS'], alarm: true, h: 'BOLSAS EM QUEDA LIVRE', e: 'MARKETS IN FREE FALL', src: 'REGRA: CBOE · QUEDA: FICÇÃO' }] },
    { id: '6b', t0: cut('S06B'), t1: cut('S06C'), in: 'cut', draw: shotSociety, tag: 'ILUSTRAÇÃO', day: 'DIA 10', strap: [{ at: cut('S06B'), tab: ['SOCIEDADE', 'SOCIETY'], h: 'ROTINA COLAPSA', e: 'ROUTINE COLLAPSES', src: 'SIMULAÇÃO' }] },
    { id: '6c', t0: cut('S06C'), t1: B[6], in: 'cut', draw: shotFaith, day: 'DIA 10', strap: [{ at: cut('S06C'), tab: ['SOCIEDADE', 'SOCIETY'], h: 'FÉ RESISTE, SUGERE PESQUISA', e: 'FAITH HOLDS, A SURVEY SUGGESTS', src: 'PESQUISA ETI · T. PETERS' }] },
    { id: '7a', t0: B[6], t1: cut('S07B'), in: 'band', draw: shotAntenna, tag: 'SIMULAÇÃO', day: 'DIA 11', strap: [{ at: B[6], tab: ['SINAL', 'SIGNAL'], alarm: true, h: 'UM PULSO VEM DA NAVE', e: 'A PULSE FROM THE CRAFT', src: 'SIMULAÇÃO' }] },
    { id: '7b', t0: cut('S07B'), t1: B[7], in: 'cut', draw: shotPrimes, day: 'DIA 11', strap: [{ at: cut('S07B'), tab: ['SINAL', 'SIGNAL'], alarm: true, h: 'A NAVE COMEÇA A CONTAR', e: 'THE CRAFT STARTS COUNTING', src: 'SIMULAÇÃO' }] },
    { id: '8a', t0: B[7], t1: cut('S08B'), in: 'band', draw: shotGrid, tag: 'SIMULAÇÃO', day: 'DIA 13', strap: [{ at: B[7], tab: ['DECIFRAÇÃO', 'DECODE'], h: 'GRADE DE PRIMOS', e: 'A GRID OF PRIME NUMBERS', src: 'ARECIBO: SETI INSTITUTE' }] },
    { id: '8b', t0: cut('S08B'), t1: cut('S08C'), in: 'cut', draw: shotPercent, tag: 'SIMULAÇÃO', day: 'DIA 16', strap: [{ at: cut('S08B'), tab: ['DECIFRAÇÃO', 'DECODE'], h: 'MENSAGEM 12% TRADUZIDA', e: 'MESSAGE 12% DECODED', src: 'SIMULAÇÃO' }] },
    { id: '8c', t0: cut('S08C'), t1: B[8], in: 'cut', draw: shotReveal, tag: 'SIMULAÇÃO', day: 'DIA 17', strap: [{ at: cut('S08C'), tab: ['DECIFRAÇÃO', 'DECODE'], h: 'MENSAGEM 12% TRADUZIDA', e: 'MESSAGE 12% DECODED', src: 'SIMULAÇÃO' }] },
    { id: '9a', t0: B[8], t1: B[9], in: 'band', draw: shotChart, day: 'DIA 18', strap: [{ at: B[8], tab: ['DADOS REAIS', 'REAL DATA'], h: 'É O AR DA TERRA', e: 'IT IS EARTH’S AIR', src: 'NOAA GML · MAUNA LOA' }, { at: Math.max(wt('S09C', 'curva') - .1, B[8] + 7), tab: ['O AVISO', 'THE WARNING'], alarm: true, h: 'NÃO ERA UM ATAQUE', e: 'IT WAS NEVER AN ATTACK', src: 'DEPOIS DE 2025: FICÇÃO' }] },
    { id: '10a', t0: B[9], t1: cut('S10B'), in: 'band', draw: shotClose, day: 'DIA 18' },
    { id: '10b', t0: cut('S10B'), t1: T.duration, in: 'slant', draw: shotFinal, tag: 'SIMULAÇÃO' },
  ];
  S = shots;
}

function idx(t) { for (let i = S.length - 1; i >= 0; i--) if (t >= S[i].t0) return i; return 0; }
function drawShot(g, s, t) {
  const lead = s.in === 'band' ? LEAD : 0; g.save(); const u = t - s.t0 + lead; g.save(); g.translate(0, OFFS); s.draw(g, u, t + lead, s); g.restore();
  if (!s.noPack) { if (!s.noBug) bug(g); corner(g, s, t + lead); strapDraw(g, s, t + lead); }
  g.restore();
}
function band(g, x) { g.fillStyle = COL.acc; g.fillRect(x, 0, 84, H); g.fillStyle = COL.ink; g.fillRect(x + 84, 0, 5, H); g.fillStyle = COL.gold; g.fillRect(x + 89, 0, 14, H); }
export function drawFilm(g, t) {
  TB = []; g.fillStyle = COL.ink; g.fillRect(0, 0, W, H);
  const tr = S.find(s => (s.in === 'band' || s.in === 'slant') && t >= s.t0 - .15 && t < s.t0 + .15);
  if (tr) {
    const j = S.indexOf(tr), p = ss((t - (tr.t0 - .15)) / .3), x = lerp(-110, W + 10, p);
    if (tr.in === 'slant') { const sk = 420, poly = (a, b) => { g.beginPath(); g.moveTo(a - sk, H); g.lineTo(a + sk, 0); g.lineTo(b + sk, 0); g.lineTo(b - sk, H); g.closePath(); g.clip(); }; g.save(); poly(x + 40, W + 500); drawShot(g, S[j - 1], t); g.restore(); g.save(); poly(-520, x); drawShot(g, tr, t); g.restore(); g.save(); g.translate(x, H / 2); g.transform(1, 0, -sk / (H / 2) * .5, 1, 0, 0); g.translate(-x, -H / 2); band(g, x - 40); g.restore(); }
    else { g.save(); g.beginPath(); g.rect(x, 0, W - x, H); g.clip(); drawShot(g, S[j - 1], t); g.restore(); g.save(); g.beginPath(); g.rect(0, 0, x, H); g.clip(); drawShot(g, tr, t); g.restore(); band(g, x); }
  } else drawShot(g, S[idx(t)], t);
}

// —— planos ——
function shake(g, t, at, dur = .3, amp = 9) { const p = seg(t, at, at + dur); if (p > 0 && p < 1) { g.translate(Math.sin(t * 95) * amp * (1 - p), Math.cos(t * 83) * amp * (1 - p)); } }
function shot1a(g, u, t, s) {
  drawPlate(g, 'dawn_bg', 0, 0, W, H, u / STING.a, { from: { s: 1.34, x: .55, y: .33 }, to: { s: 1.05, x: .52, y: .55 }, fg: 'dawn_fg', fgPar: 1.2, clouds: .14, t });
  inkGradient(g, 0, 0, W, H);
  const liveAt = .15; if (u > liveAt) { const a = seg(u, liveAt, liveAt + .2); g.save(); g.globalAlpha *= a; tag(g, 'AO VIVO · LIVE', M, 288, COL.alarm, COL.ink); g.restore(); }
  eyebrow(g, 'SINAL DE TRANSMISSÃO · 06:12', M, 372, { alpha: seg(u, .55, .9) });
  const k = .5 + .5 * Math.sin(t * 4); g.save(); g.globalAlpha = .4 + .4 * k; g.fillStyle = COL.alarm; g.beginPath(); g.arc(M + 8, 266, 9, 0, 7); g.fill(); g.restore();
}
function shotSting(g, u, t, s) {
  // A imagem da nave continua sob o sting: nenhum quadro de tinta pura na abertura ou no voo para o selo.
  drawPlate(g, 'dawn_bg', 0, 0, W, H, 1, { from: { s: 1.05, x: .52, y: .55 }, to: { s: 1.05, x: .52, y: .55 }, t });
  g.fillStyle = `rgba(18,20,23,${lerp(.42, .62, seg(u, .1, .6))})`; g.fillRect(0, -OFFS, W, H + OFFS * 2); const cy = 860;
  const sl = (t0, x0) => { const p = eo(seg(u, t0, t0 + .12)); if (p <= 0) return; g.save(); g.translate(0, cy); g.fillStyle = COL.acc; g.globalAlpha = 1 - seg(u, t0 + .1, t0 + .4); g.beginPath(); g.moveTo(x0 - 40, -320 * p); g.lineTo(x0 + 40, -320 * p); g.lineTo(x0 - 180 * p + 40, 320); g.lineTo(x0 - 180 * p - 40, 320); g.closePath(); g.fill(); g.restore(); };
  sl(.04, 720); sl(.1, 420);
  const slam = seg(u, .16, .42), fly = ss(seg(u, 1.12, 1.45));
  if (slam > 0) {
    const scIn = lerp(2.4, 1, back(slam, 2.2)), sc = lerp(scIn, .327, fly), x = lerp(540, 905, fly), y = lerp(cy, 214, fly);
    if (slam > .55) ring(g, 540, cy, 220 + 460 * eo(seg(u, .34, .8)), (1 - seg(u, .34, .8)) * .55, COL.acc, 5);
    g.save(); if (slam >= 1) shake(g, u, .42, .24, 14); brandPlate(g, x, y, sc, 1, seg(u, .44, .72)); g.restore();
    text(g, 'BOLETIM ESPECIAL', x, y + 150 * sc, { size: 44 * Math.max(sc, .5) + 4, fill: COL.paper, stroke: 1, align: 'center', alpha: seg(u, .5, .75) * (1 - fly), track: 2 });
  }
  text(g, 'EDIÇÃO EXTRAORDINÁRIA · SPECIAL EDITION', 540, cy + 300, { size: 26, font: 'Mono', fill: COL.gold, align: 'center', track: 3, alpha: seg(u, .55, .8) * (1 - fly) });
  corner(g, s, t);
  const gl = seg(u, .85, 1.1); if (gl > 0 && gl < 1) { const gx = lerp(250, 830, gl); const a = g.createLinearGradient(gx - 70, 0, gx + 70, 0); a.addColorStop(0, 'rgba(244,241,232,0)'); a.addColorStop(.5, 'rgba(244,241,232,.5)'); a.addColorStop(1, 'rgba(244,241,232,0)'); g.fillStyle = a; g.fillRect(gx - 70, cy - 100, 140, 200); }
}
function card(g, x, y, w, h, topAcc = true) { g.fillStyle = COL.ink2; rrect(g, x, y, w, h, 4); g.fill(); if (topAcc) { g.fillStyle = COL.acc; g.fillRect(x, y, w, 5); } }
function barRow(g, y, label, sub, val, fullW, fill, p, xStart = M) {
  text(g, label, xStart, y, bold(44)); text(g, sub, CX1, y, { size: 38, align: 'right', fill: COL.gold, stroke: .5 });
  const w = fullW * ss(p); g.fillStyle = COL.ink3; g.fillRect(xStart, y + 16, fullW, 42); g.fillStyle = fill; g.fillRect(xStart, y + 16, w, 42);
}
function shotSpec(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2); eyebrow(g, 'T+00:04 · OBJETO 1 · SIMULAÇÃO', M, 348, { alpha: seg(u, .05, .3) });
  const p = eo(seg(u, .05, .4)); g.save(); g.beginPath(); g.rect(M, 372, 900, 130); g.clip(); text(g, 'OBJETO 1', M, 488 + 150 * (1 - p), bold(130)); g.restore(); reg('spec', 'OBJETO 1', M, 372, M + 540, 500);
  stamp(g, u, 1.05, 'NÃO IDENTIFICADO', 'UNIDENTIFIED', 780, 442, -.09, COL.alarm, 44);
  card(g, M, 540, 952, 300);
  barRow(g, 618, 'BRASIL', 'CERCA DE 4.300 KM', 1, 900, COL.paper, seg(u, 1.3, 1.9), M + 26);
  barRow(g, 748, 'OBJETO 1', 'CERCA DE 4.300 KM', 1, 900, COL.acc, seg(u, 1.7, 2.3), M + 26);
  card(g, M, 866, 952, 340);
  eyebrow(g, 'ALTITUDE · ÓRBITA GEOESTACIONÁRIA', M + 26, 926, { alpha: seg(u, 2, 2.3) });
  const k = eo(seg(u, 2.1, 2.9)); const km = Math.round(35786 * k).toLocaleString('pt-BR'); text(g, km + ' KM', M + 26, 1062, bold(148, COL.acc)); reg('alt', '35.786 KM', M + 26, 940, M + 620, 1070);
  text(g, 'PARADA SOBRE O MESMO PONTO', M + 26, 1124, { size: 44, fill: COL.paper, stroke: 1, alpha: seg(u, 3, 3.4) });
  text(g, 'HOLDS OVER ONE POINT ON EARTH', M + 26, 1168, { size: 28, fill: COL.gold, alpha: seg(u, 3.2, 3.6), track: 1 });
}
const FEEDS = [['SÃO PAULO', 'dawn_bg', [.52, .5], [1.5, 1.68]], ['LAGOS', 'street_bg', [.6, .5], [1.4, 1.5]], ['ATLÂNTICO NORTE', 'sea_bg', [.2, .55], [1.7, 1.55]], ['SAARA', 'dunes_bg', [.5, .4], [1.5, 1.7]], ['ANDES', 'peaks_bg', [.42, .3], [1.5, 1.34]], ['ÓRBITA', 'orbit_bg', [.62, .2], [1.45, 1.6]]];
function shotFeeds(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2);
  eyebrow(g, 'T+00:11 · ALCANCE DA IMAGEM · SIMULAÇÃO', M, 340, { alpha: seg(u, 0, .3) });
  flapBoard(g, M, 366, '0000', '6,0 ', u, .35, 148, 180); text(g, 'BILHÕES', M + 4 * 156 + 16, 460, bold(58, COL.acc)); text(g, 'CONECTADOS · ONLINE', M + 4 * 156 + 16, 510, { size: 26, fill: COL.gold, track: 1 }); reg('flap', '6,0 BILHÕES CONECTADOS', M, 366, M + 960, 546);
  const cw = 472, ch = 228, gx = 8, top = 566;
  FEEDS.forEach(([n, pl, f, sc], i) => { const x = M + (i % 2) * (cw + gx), y = top + Math.floor(i / 2) * (ch + gx); const at = i * .22 + .25, p = ss(seg(u, at, at + .3)); g.save(); g.beginPath(); g.rect(x, y + (ch * (1 - p)), cw, ch * p); g.clip(); drawPlate(g, pl, x, y, cw, ch, (u + i) / 6, { from: { s: sc[0], x: f[0], y: f[1] }, to: { s: sc[1], x: f[0] + (i % 2 ? .02 : -.02), y: f[1] + (i % 3 ? .02 : -.02) }, t }); g.strokeStyle = COL.acc; g.lineWidth = 2; g.strokeRect(x, y, cw, ch); tag(g, n, x + 8, y + ch - 54, COL.ink, COL.paper); g.fillStyle = COL.alarm; g.beginPath(); g.arc(x + cw - 24, y + 24, 9, 0, 7); g.fill(); g.restore(); });
}
function shotCrowd(g, u, t, s) {
  drawPlate(g, 'street_bg', 0, 0, W, H, u / 7, { from: { s: 1.06, x: .4, y: .62 }, to: { s: 1.2, x: .38, y: .56 }, fg: 'street_fg', fgPar: 1.5, t }); inkGradient(g);
  const y = 610, x0 = M, w = 952, n = 13.3, r = w / n / 2;
  card(g, x0, y, w, 312); eyebrow(g, 'ESCALA CALCULADA · 6,9°', x0 + 26, y + 58);
  const p = ss(seg(u, .9, 1.7)); g.fillStyle = COL.acc; g.fillRect(x0 + 26, y + 104, (w - 52) * p, 46);
  text(g, 'A NAVE', x0 + 26, y + 94, { size: 26, font: 'Mono', fill: COL.paper, track: 2 });
  for (let i = 0; i < 13; i++) { const at = 1.3 + i * .085, q = eo(seg(u, at, at + .22)); if (q <= 0) continue; g.fillStyle = COL.paper; g.beginPath(); g.arc(x0 + 26 + r + i * 2 * r * (w - 52) / w, y + 200, r * .9 * q, 0, 7); g.fill(); }
  text(g, 'MAIS DE 10 LUAS ENFILEIRADAS', x0 + 26, y + 286, bold(52, COL.paper, { alpha: seg(u, 1.7, 2) })); reg('luas', 'MAIS DE 10 LUAS ENFILEIRADAS', x0 + 26, y + 220, x0 + w, y + 280);
}
function silhouette(g, cx, cy, s, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy - s * 1.15, s * .55, s * .68, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - s * 1.2, cy + s * 1.7); g.bezierCurveTo(cx - s * 1.2, cy + s * .2, cx - s * .4, cy - s * .15, cx, cy - s * .15); g.bezierCurveTo(cx + s * .4, cy - s * .15, cx + s * 1.2, cy + s * .2, cx + s * 1.2, cy + s * 1.7); g.closePath(); g.fill(); }
function shotStudio(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2);
  // bancada: gráfico plano
  card(g, M, 306, 952, 496); const wx = M + 18, wy = 324, cw = 296, chh = 172; [['dawn_bg', [.5, .5]], ['sea_bg', [.2, .5]], ['orbit_bg', [.5, .42]], ['peaks_bg', [.3, .3]], ['dunes_bg', [.4, .4]], ['antenna_bg', [.5, .24]]].forEach(([pl, f], i) => { const x = wx + (i % 3) * (cw + 8), y = wy + Math.floor(i / 3) * (chh + 8), at = .1 + i * .12, p = ss(seg(u, at, at + .3)); g.save(); g.globalAlpha *= p; drawPlate(g, pl, x, y, cw, chh, (u + i) / 8, { from: { s: 1.4, x: f[0], y: f[1] }, to: { s: 1.5, x: f[0], y: f[1] }, t }); g.restore(); });
  const dy = 690; g.fillStyle = COL.ink3; g.beginPath(); g.moveTo(M, 802); g.lineTo(M + 60, dy); g.lineTo(CX1 - 60, dy); g.lineTo(CX1, 802); g.closePath(); g.fill(); g.fillStyle = COL.acc; g.fillRect(M + 60, dy, CX1 - M - 120, 5); brandPlate(g, 540, 752, .34, 1);
  // especialista: silhueta sem rosto
  card(g, M, 824, 952, 408, false); g.save(); g.beginPath(); g.rect(M, 824, 952, 408); g.clip(); const grad = g.createRadialGradient(330, 1020, 40, 330, 1020, 520); grad.addColorStop(0, '#39404B'); grad.addColorStop(1, COL.ink2); g.fillStyle = grad; g.fillRect(M, 824, 952, 408); for (let i = 0; i < 26; i++) { const x = 560 + i * 16, h = 60 + 150 * (.5 + .5 * Math.sin(i * 1.3 + t * 5)) * seg(u, .4, .9); g.fillStyle = i % 4 ? COL.accD : COL.acc; g.fillRect(x, 1030 - h / 2, 8, h); } silhouette(g, 330, 1050, 150, '#0C0E10'); g.restore();
  text(g, 'ESPECIALISTA', M + 26, 1214, { size: 34, fill: COL.paper, stroke: 1 }); eyebrow(g, 'SEM IDENTIDADE REAL · FIGURA GENÉRICA', M + 240, 1214, { size: 22 });
}
const ROWS = [['01', 'CONTATO', 'CONTACT'], ['02', 'INVASÃO', 'INVASION'], ['03', 'OBSERVAÇÃO', 'OBSERVATION']];
function rundown(g, u, t, close = false) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2);
  const rowH = close ? 276 : 200, gap = close ? 26 : 18, top = 448, x = M, w = 952;
  card(g, M, 298, 400, 130, false); text(g, close ? 'DIA 18' : 'DIA 1', M + 24, 384, bold(84, COL.acc)); eyebrow(g, close ? 'RESPOSTA' : 'HIPÓTESES', M + 24, 416, { size: 23 });
  text(g, 'O QUE É?', M + 430, 384, bold(92)); text(g, 'WHAT IS IT?', M + 430, 424, { size: 30, fill: COL.gold, track: 1 });
  ROWS.forEach(([n, pt, en], i) => {
    const y = top + i * (rowH + gap), at = close ? 0 : i * .5 + .05, p = close ? 1 : back(seg(u, at, at + .34));
    g.save(); g.translate(0, (1 - clamp(p)) * 60); g.globalAlpha *= clamp(p);
    g.fillStyle = COL.ink2; g.fillRect(x, y, w, rowH); g.fillStyle = COL.acc; g.fillRect(x, y, 142, rowH); text(g, n, x + 71, y + rowH / 2 + 36, bold(100, COL.ink, { align: 'center' }));
    text(g, pt, x + 172, y + rowH / 2 + 4, bold(close ? 112 : 92)); text(g, en, x + 172, y + rowH / 2 + 58, { size: 34, fill: COL.gold, track: 2 });
    if (close) { const ta = .55 + i * .55, q = seg(u, ta, ta + .14); if (q > 0) { g.save(); g.globalAlpha *= q; const cx = x + w - 90, cy = y + rowH / 2; if (i === 1) cross(g, cx, cy, 42, COL.alarm); else tick(g, cx, cy, 44, COL.acc); g.restore(); } }
    g.restore();
    if (close ? false : p >= 1) reg('row' + i, pt, x + 172, y + 30, x + 900, y + 170);
  });
}
function shotRundown(g, u, t) { rundown(g, u, t); }
function drawMapView(g, x, y, w, h, v, o = {}) {
  const { line = COL.paper, alpha = .78 } = o; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = COL.ink2; g.fillRect(x, y, w, h);
  const px = (lon, lat) => [x + w / 2 + (lon - v.lon) * v.k, y + h / 2 + (v.lat - lat) * v.k * 1.08];
  g.strokeStyle = COL.gold; g.globalAlpha = .13; g.lineWidth = 1; for (let la = -60; la <= 60; la += 20) { const [ax, ay] = px(-180, la), [bx] = px(40, la); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, ay); g.stroke(); } for (let lo = -100; lo <= 40; lo += 20) { const [ax, ay] = px(lo, 70), [, by] = px(lo, -60); g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, by); g.stroke(); }
  g.globalAlpha = alpha; g.strokeStyle = line; g.lineWidth = 2.6; g.lineJoin = 'round';
  for (const r of MAP.rings) { g.beginPath(); r.forEach((q, i) => { const [a, b] = px(q[0], q[1]); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.stroke(); }
  g.restore(); return px;
}
const placeDot = (g, x, y, label, col = COL.acc, r = 8, side = 1) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); text(g, label, x + side * 16, y + 9, { size: 28, font: 'Mono', fill: COL.paper, track: 1, align: side > 0 ? 'left' : 'right' }); };
function shotCommand(g, u, t, s) {
  g.fillStyle = '#0F1216'; g.fillRect(0, -OFFS, W, H + OFFS * 2); shake(g, u, 1.15, .22, 7);
  const wx = M + 30, wy = 320, ww = 892, wh = 560; const px = drawMapView(g, wx, wy, ww, wh, { lon: -34, lat: 18, k: 8.2 }, { alpha: .55 });
  g.strokeStyle = COL.acc; g.lineWidth = 3; g.setLineDash([16, 12]); g.beginPath(); const [ex0, ey] = px(-100, 0), [ex1] = px(38, 0); g.moveTo(ex0, ey); g.lineTo(ex1, ey); g.stroke(); g.setLineDash([]);
  const [sx, sy] = px(-30, 0); const beat = seg(u, 0, 2.2); g.fillStyle = COL.alarm; g.beginPath(); g.ellipse(sx, sy, 56, 11, 0, 0, 7); g.fill(); ring(g, sx, sy, 30 + 90 * ((u * 1.6) % 1), 1 - ((u * 1.6) % 1), COL.alarm, 3); placeDot(g, sx + 74, sy - 26, 'OBJETO 1', COL.alarm, 0.1, 1);
  // consoles planos em perspectiva
  for (let r = 0; r < 3; r++) { const yy = 980 + r * 118, h = 92 + r * 8, pad = 90 - r * 40; g.fillStyle = r === 2 ? '#0A0C0F' : '#14181E'; g.fillRect(pad, yy, W - 2 * pad, h); for (let i = 0; i < 4 + r; i++) { const cx = pad + 70 + i * ((W - 2 * pad - 140) / Math.max(1, 3 + r)); g.fillStyle = COL.ink3; g.fillRect(cx - 44, yy + 4, 88, 30); g.fillStyle = i % 2 ? COL.accD : COL.alarm; g.globalAlpha = .55 + .4 * Math.sin(t * 7 + i * 2 + r); g.fillRect(cx - 34, yy + 10, 68, 10); g.globalAlpha = 1; silhouette(g, cx, yy + 84, 26 + r * 8, '#050608'); } }
  stamp(g, u, 1.15, 'ALERTA MÁXIMO', 'HIGHEST ALERT', 540, 660, -.09, COL.alarm, 72); eyebrow(g, 'H+06 · SALA DE COMANDO GENÉRICA · SIMULAÇÃO', M + 30, 300, { size: 22 });
}
function doc(g, cx, cy, sc, rot, tickA, tickB, a = 1) {
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc); g.globalAlpha *= a; const w = 380, h = 490;
  g.fillStyle = COL.paper; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = COL.ink; g.fillRect(-w / 2, -h / 2, w, 70); text(g, 'DECLARAÇÃO · 1989', -w / 2 + 18, -h / 2 + 46, { size: 34, fill: COL.paper, stroke: .5 });
  for (let i = 0; i < 3; i++) { g.fillStyle = '#C9C4B4'; g.fillRect(-w / 2 + 22, -h / 2 + 100 + i * 26, w - 44 - i * 40, 11); }
  const row = (y, label, en, ok, p, col) => { g.strokeStyle = COL.ink; g.lineWidth = 4; g.strokeRect(-w / 2 + 26, y - 30, 44, 44); if (p > 0) { g.save(); g.globalAlpha *= p; if (ok) tick(g, -w / 2 + 48, y - 8, 17, COL.accD); else cross(g, -w / 2 + 48, y - 8, 17, COL.alarm); g.restore(); } text(g, label, -w / 2 + 90, y + 4, bold(56, COL.ink)); text(g, en, -w / 2 + 92, y + 36, { size: 24, fill: COL.olive, track: 1 }); };
  row(100, 'SINAL', 'SIGNAL', true, tickA, COL.acc); row(206, 'NAVE', 'CRAFT', false, tickB, COL.alarm); g.restore();
}
function shotMapDoc(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2);
  const k = seg(u, 0, 2.2), v = { lon: lerp(-58, -44, ss(k)), lat: lerp(38, 28, ss(k)), k: lerp(10.4, 8.6, ss(k)) }, mx = M, my = 310, mw = 952, mh = 930;
  const px = drawMapView(g, mx, my, mw, mh, v); const ny = px(-74, 40.7); ring(g, ny[0], ny[1], 18 + 110 * ((u * .9) % 1), (1 - ((u * .9) % 1)) * .9, COL.acc, 3); placeDot(g, ny[0], ny[1], 'NOVA YORK', COL.acc, 11, 1); text(g, 'ONU · CONSULTA', ny[0] + 16, ny[1] + 44, { size: 26, font: 'Mono', fill: COL.gold, track: 1 });
  const targets = [[-48, -15.8, 'BRASÍLIA'], [-9.1, 38.7, 'LISBOA'], [3.4, 6.5, 'LAGOS']];
  targets.forEach(([lo, la, n], i) => { const [x, y] = px(lo, la); const at = .35 + i * .4; if (u > at + .5) placeDot(g, x, y, n, COL.gold, 8, x > 700 ? -1 : 1); const p = seg(u, at, at + .55); if (p > 0 && p < 1) { const q = eo(p); const cx = lerp(ny[0], x, q), cy = lerp(ny[1], y, q) - Math.sin(q * 3.14) * 170; doc(g, cx, cy, lerp(.08, .25, q), (1 - q) * .8 + .1, 0, 0); } });
  const grow = ss(seg(u, 2.5, 3.2)); if (grow > 0) { g.fillStyle = `rgba(18,20,23,${.72 * grow})`; g.fillRect(0, -OFFS, W, H + OFFS * 2); const a1 = seg(t, wt('S04B', 'sinais'), wt('S04B', 'sinais') + .14), a2 = seg(t, wt('S04B', 'naves'), wt('S04B', 'naves') + .14); doc(g, lerp(ny[0], 540, grow), lerp(ny[1], 770, grow), lerp(.2, 1.55, grow), lerp(.4, -.03, grow), a1, a2, grow); reg('doc', 'SINAL NAVE', 200, 360, 880, 1160); }
}
function shotSilence(g, u, t, s) {
  drawPlate(g, 'orbit_bg', 0, 0, W, H, u / 12, { from: { s: 1.2, x: .54, y: .46 }, to: { s: 1.06, x: .5, y: .5 }, t }); inkGradient(g, 0, 0, W, H);
  const a = wt('S05C', '1'), b = wt('S05C', '9'); eyebrow(g, 'CONTAGEM DE DIAS', M, 1012, { alpha: seg(u, .8, 1.2) });
  const days = t < a ? ['00', '01', a] : t < b ? ['01', '09', b] : ['09', '09', b]; flapBoard(g, M, 1034, days[0], days[1], t, days[2], 118, 160, .1); text(g, 'DIAS', M + 2 * 126 + 14, 1148, bold(66, COL.acc)); reg('days', 'DIAS DE SILÊNCIO', M, 1034, M + 480, 1194);
  const cx = 640, cw = 376; card(g, cx, 1010, cw, 112, false); eyebrow(g, 'RÁDIO', cx + 18, 1048, { size: 23 }); text(g, 'NENHUM SINAL', cx + 18, 1098, bold(44, COL.paper)); card(g, cx, 1130, cw, 112, false); eyebrow(g, 'MARÉS', cx + 18, 1168, { size: 23 }); text(g, 'SEM MUDANÇA', cx + 18, 1218, bold(44, COL.paper));
}
function shotMarket(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2); shake(g, u, 1.3, .2, 7); eyebrow(g, 'DIA 9 · ÍNDICE DE AÇÕES · SIMULAÇÃO', M, 342);
  text(g, 'S&P 500', M, 438, bold(92)); flapBoard(g, M, 480, ' 0,0%', '-7,0%', u, .35, 164, 220, .08); reg('sp', 'S&P 500 −7,0%', M, 380, M + 900, 700);
  const n = 18, base = 800, w = 952 / n; for (let i = 0; i < n; i++) { const r = mulberry(i * 91)(), target = (.25 + i / n) * 150 + r * 90, p = ss(seg(u, .2 + i * .06, .6 + i * .06)); g.fillStyle = i > 13 ? COL.alarm : COL.acc; g.fillRect(M + i * w + 3, base, w - 6, target * p); }
  g.strokeStyle = COL.gold; g.lineWidth = 3; g.setLineDash([14, 10]); const refY = base + 170; g.beginPath(); g.moveTo(M, refY); g.lineTo(CX1, refY); g.stroke(); g.setLineDash([]); text(g, 'LIMITE: −7% · PARADA DE 15 MIN', M, refY + 62, { size: 30, font: 'Mono', fill: COL.gold, track: 1 });
  stamp(g, u, 1.3, 'PREGÃO SUSPENSO', 'TRADING HALTED', 540, 1160, -.08, COL.alarm, 68);
}
function shotSociety(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2);
  // prateleiras
  const ty = 306; card(g, M, ty, 952, 448, false); text(g, 'MERCADOS ESVAZIAM', M + 26, ty + 56, bold(46)); const rr = mulberry(77);
  for (let s2 = 0; s2 < 4; s2++) { const y = ty + 100 + s2 * 86; g.fillStyle = COL.ink3; g.fillRect(M + 26, y + 68, 900, 8); for (let i = 0; i < 22; i++) { const x = M + 34 + i * 40, r = rr(), leave = r * 1.9 + .1, a = 1 - seg(u, leave, leave + .25); if (a <= 0) continue; g.globalAlpha = a; g.fillStyle = i % 3 ? COL.paper : COL.acc; g.fillRect(x, y + 8 + (1 - a) * 30, 30, 60); g.globalAlpha = 1; } }
  // templos: arcos genéricos
  const by = 772; card(g, M, by, 952, 460, false); text(g, 'TEMPLOS LOTAM', M + 26, by + 56, bold(46)); for (let i = 0; i < 3; i++) { const cx = 240 + i * 300, y = by + 370, r2 = 118; g.fillStyle = COL.ink3; g.beginPath(); g.moveTo(cx - r2, y); g.lineTo(cx - r2, y - 150); g.arc(cx, y - 150, r2, 3.14159, 0); g.lineTo(cx + r2, y); g.closePath(); g.fill(); g.fillStyle = '#E5DFCC'; g.beginPath(); g.moveTo(cx - 46, y); g.lineTo(cx - 46, y - 110); g.arc(cx, y - 110, 46, 3.14159, 0); g.lineTo(cx + 46, y); g.closePath(); g.fill(); }
  const pr = mulberry(14); for (let i = 0; i < 90; i++) { const a = pr(), b = pr(), c = pr(), at = a * 1.7 + .1, p = ease1(seg(u, at, at + .5)); if (p <= 0) continue; const tx = 130 + b * 820, ty2 = by + 372 + c * 70; g.fillStyle = COL.gold; g.globalAlpha = p; g.beginPath(); g.arc(tx, ty2, 7 + c * 9, 0, 7); g.fill(); g.globalAlpha = 1; }
}
const ease1 = t => t * t * (3 - 2 * t);
function shotFaith(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2);
  card(g, M, 340, 952, 840); eyebrow(g, 'PESQUISA ETI · AUTODECLARADA · T. PETERS', M + 28, 410, { size: 24 });
  const lines = ['A MAIORIA', 'DOS FIÉIS', 'NÃO TEME', 'PERDER A FÉ']; lines.forEach((l, i) => { const p = eo(seg(u, .05 + i * .14, .4 + i * .14)); g.save(); g.beginPath(); g.rect(M + 26, 440 + i * 170, 900, 164); g.clip(); text(g, l, M + 28, 590 + i * 170 + 170 * (1 - p), bold(164, i === 3 ? COL.acc : COL.paper)); g.restore(); });
  reg('faith', 'A MAIORIA DOS FIÉIS NÃO TEME PERDER A FÉ', M + 26, 440, M + 900, 1120);
  text(g, 'PESQUISA SUGERE · NÃO É CONSENSO', M + 28, 1140, { size: 26, font: 'Mono', fill: COL.gold, alpha: seg(u, .9, 1.2), track: 1 });
}
function shotAntenna(g, u, t, s) {
  const d = T.scenes[6].t1 - s.t0; drawPlate(g, 'antenna_bg', 0, 0, W, H, u / Math.max(d, .1), { from: { s: 1.05, x: .5, y: .8 }, to: { s: 1.05, x: .5, y: .3 }, t }); inkGradient(g, 0, 0, W, H);
  const px = 540, top = 340, bottom = 1180, cyc = ((u * 1.1) % 1); for (let k = 0; k < 3; k++) { const p = (cyc + k / 3) % 1; g.strokeStyle = COL.alarm; g.globalAlpha = (1 - p) * .85; g.lineWidth = 4; g.beginPath(); g.ellipse(px, lerp(top, bottom, p), 40 + 150 * p, 12 + 30 * p, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  card(g, M, 350, 952, 80, false); g.strokeStyle = COL.alarm; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < 900; x += 3) { const q = t * 7 + x / 34, v = Math.sin(q) * Math.exp(-((Math.sin(q * .15 + 1) + 1) * 1.2)) * 30 + Math.sin(q * 6) * 3; const xx = M + 26 + x, yy = 390 + v; if (x) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke();
  tag(g, 'PULSO DETECTADO · PULSE', M, 278, COL.alarm, COL.ink);
}
function shotPrimes(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2);
  const list = [['dois', '2'], ['três', '3'], ['cinco', '5'], ['sete', '7'], ['onze', '11']]; let times = list.map(([w], i) => { const c = CUE.S07B, v = wt('S07B', w); return v === c.t0 && i > 0 ? c.t0 + (c.speech_end - c.t0) * i / 5 : v; });
  let cur = 0; times.forEach((tt, i) => { if (t >= tt) cur = i; });
  eyebrow(g, 'DIA 11 · 03:14 · SINAL · SIMULAÇÃO', M, 340); const ev = wt('S07C', 'numeros');
  list.forEach(([w, n], i) => { const y = 460 + 0, x = M + i * 188, lit = t >= times[i], at = times[i]; g.fillStyle = lit ? COL.acc : COL.ink3; rrect(g, x, y - 76, 170, 110, 4); g.fill(); text(g, n, x + 85, y, bold(86, lit ? COL.ink : '#454B55', { align: 'center' })); });
  const n = list[cur][1]; const at = times[cur], k = eo(seg(t, at, at + .2)); const big = (t < ev) ? 720 : 0; if (big) { text(g, n, 540, 1040, bold(lerp(620, 520, k), COL.paper, { align: 'center', alpha: k })); for (let i = 0; i < 28; i++) { const lit = i < +n && t >= at; g.fillStyle = lit ? COL.alarm : COL.ink3; g.fillRect(M + i * 34, 1166, 26, 40); } } else { const q = eo(seg(t, ev, ev + .3)); text(g, 'NÚMEROS', 540, 800, bold(176, COL.acc, { align: 'center', alpha: q })); text(g, 'PRIMOS', 540, 970, bold(176, COL.acc, { align: 'center', alpha: q })); text(g, 'ALGUÉM ESTÁ CONTANDO', 540, 1110, { size: 58, fill: COL.paper, stroke: 1.4, align: 'center', alpha: seg(t, ev + .3, ev + .7) }); reg('primos', 'ALGUÉM ESTÁ CONTANDO', 80, 700, 1000, 1130); }
}
const GRID = { cols: 41, rows: 59 };
function shotGrid(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2); eyebrow(g, 'DIA 13 · LEITURA DO SINAL · SIMULAÇÃO', M, 340);
  const area = { x: M + 20, y: 366, w: 912, h: 820 }, cw = area.w / GRID.cols, ch = area.h / GRID.rows, r = mulberry(5); const zoom = lerp(1.35, 1, ss(seg(u, 0, 2.2)));
  g.save(); g.beginPath(); g.rect(area.x, area.y, area.w, area.h); g.clip(); g.translate(540, 776); g.scale(zoom, zoom); g.translate(-540, -776);
  for (let j = 0; j < GRID.rows; j++) for (let i = 0; i < GRID.cols; i++) { const a = r(), b = r(); const on = b > .55; const settle = ss(seg(u, a * .8, a * .8 + .45)); const x = lerp(area.x + a * (area.w - cw), area.x + i * cw, settle), y = lerp(area.y + b * (area.h - ch), area.y + j * ch, settle); g.fillStyle = on ? COL.accL : COL.ink3; g.globalAlpha = on ? .75 : .5; g.fillRect(x, y, cw - 3, ch - 3); } g.restore(); g.globalAlpha = 1;
  card(g, M, 1196, 952, 76, false); text(g, '41 × 59 = 2.419 BITS', M + 26, 1248, bold(44, COL.acc)); text(g, 'ARECIBO, 1974: 23 × 73', CX1 - 26, 1248, { size: 34, font: 'Mono', fill: COL.gold, align: 'right', track: 1 }); reg('grid', '41 × 59 = 2.419 BITS', M + 26, 1200, CX1, 1262);
}
function shotPercent(g, u, t) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2); eyebrow(g, 'DIA 16 · TRADUÇÃO · SIMULAÇÃO', M, 340);
  flapBoard(g, M + 90, 460, '00%', '12%', u, .15, 250, 360, .1); reg('p12', '12%', M + 90, 460, M + 860, 820);
  const b0 = 920, w = 952, p = ss(seg(u, .3, .9)); g.fillStyle = COL.ink3; g.fillRect(M, b0, w, 90); g.fillStyle = COL.acc; g.fillRect(M, b0, w * .12 * p, 90); text(g, 'TRADUZIDO', M, b0 + 136, { size: 40, stroke: 1, fill: COL.acc }); text(g, '88% AINDA ILEGÍVEL', CX1, b0 + 136, { size: 40, stroke: .5, align: 'right', fill: COL.gold });
}
const PL = [[.05, .85], [.25, .79], [.45, .71], [.65, .56], [.8, .4], [.93, .17]];
const cf = x => { for (let i = 1; i < PL.length; i++) { const [a, v] = PL[i - 1], [b, w] = PL[i]; if (x <= b) return lerp(v, w, (x - a) / (b - a)); } return PL[PL.length - 1][1]; };
function shotReveal(g, u, t) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2); eyebrow(g, 'DIA 17 · TRECHO TRADUZIDO · SIMULAÇÃO', M, 340); const r = mulberry(5), area = { x: M + 20, y: 366, w: 912, h: 820 }, cw = area.w / GRID.cols, ch = area.h / GRID.rows;
  for (let j = 0; j < GRID.rows; j++) for (let i = 0; i < GRID.cols; i++) { r(); r(); const x = i / (GRID.cols - 1), y = j / (GRID.rows - 1); const axis = (j === GRID.rows - 4) || (i === 3), curve = Math.abs(y - cf(x)) < .018; const reveal = seg(u, .2 + x * 1.6, .4 + x * 1.6); const on = (axis && u > .1) || (curve && reveal > 0); g.fillStyle = on ? (curve ? COL.acc : COL.gold) : COL.ink3; g.globalAlpha = on ? (curve ? reveal : .9) : .35; g.fillRect(area.x + i * cw, area.y + j * ch, cw - 3, ch - 3); } g.globalAlpha = 1;
  text(g, 'NÓS O CONHECEMOS', 540, 712, bold(116, COL.paper, { align: 'center', alpha: seg(u, 1.4, 1.8) })); reg('rev', 'NÓS O CONHECEMOS', 90, 620, 990, 730);
}
function shotChart(g, u, t, s) {
  g.fillStyle = COL.ink; g.fillRect(0, -OFFS, W, H + OFFS * 2);
  const tCross = wt('S09C', 'cruza'); const tEnd = wt('S09C', 'acaba'); const tAv = wt('S09D', 'aviso');
  g.save(); shake(g, t, tCross, .34, 14);
  const ax = M + 26, ay = 1240, aw = 900, ah = 790, yr0 = 1959, yrR = 2025, yrE = 2150, ppm0 = 260, ppmTop = 640; const X = y => ax + (y - yr0) / (yrE - yr0) * aw, Y = p => ay - (p - ppm0) / (ppmTop - ppm0) * ah;
  eyebrow(g, 'DIA 18 · DADOS DE CO₂ · MAUNA LOA', M, 340);
  g.strokeStyle = COL.ink3; g.lineWidth = 2; for (const p of [300, 400, 500, 600]) { const y = Y(p); g.beginPath(); g.moveTo(ax, y); g.lineTo(ax + aw, y); g.stroke(); text(g, String(p), ax + 6, y - 6, { size: 25, font: 'Mono', fill: '#7D8290' }); }
  g.strokeStyle = COL.gold; g.lineWidth = 3; g.setLineDash([16, 12]); g.beginPath(); g.moveTo(ax, Y(280)); g.lineTo(ax + aw, Y(280)); g.stroke(); g.setLineDash([]); text(g, 'CERCA DE 280 · ANTES DA INDÚSTRIA', ax + 120, Y(280) - 14, { size: 26, font: 'Mono', fill: COL.gold, track: 1, alpha: seg(t, CUE.S09B.t0, CUE.S09B.t0 + .5) });
  const threshY = Y(558); const thA = seg(t, CUE.S09C.t0 + .2, CUE.S09C.t0 + .7); if (thA > 0) { g.save(); g.globalAlpha = thA; g.strokeStyle = COL.alarm; g.lineWidth = 4; g.setLineDash([18, 12]); g.beginPath(); g.moveTo(ax, threshY); g.lineTo(ax + aw, threshY); g.stroke(); g.setLineDash([]); text(g, 'A LINHA · THE LINE', ax + 8, threshY - 16, { size: 28, font: 'Mono', fill: COL.alarm, track: 2 }); text(g, 'FICÇÃO DO CENÁRIO', ax + 8, threshY + 36, { size: 24, font: 'Mono', fill: COL.alarm, track: 2 }); g.restore(); }
  text(g, 'REAL · NOAA', X(2025) - 12, ay + 40, { size: 25, font: 'Mono', fill: COL.paper, align: 'right', alpha: seg(t, CUE.S09B.t0, CUE.S09B.t0 + .4) }); text(g, 'DEPOIS DE 2025: FICÇÃO', X(2025) + 14, ay + 40, { size: 25, font: 'Mono', fill: COL.accL, alpha: seg(t, CUE.S09C.t0, CUE.S09C.t0 + .4) });
  // real: um ano por passo
  const tA = CUE.S09A.t0 + .6, tB = CUE.S09B.speech_end - .25; const stepF = Math.max(0, Math.floor((t - tA) / (tB - tA) * (CO2.length - 1))), last = Math.min(CO2.length - 1, stepF);
  g.strokeStyle = COL.paper; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); CO2.slice(0, last + 1).forEach(([y, p], i) => { i ? g.lineTo(X(y), Y(p)) : g.moveTo(X(y), Y(p)); }); g.stroke();
  const [hy, hp] = CO2[last]; if (t >= tA) { ring(g, X(hy), Y(hp), 16, .7, COL.paper, 2); g.fillStyle = COL.paper; g.beginPath(); g.arc(X(hy), Y(hp), 11, 0, 7); g.fill(); }
  if (t >= tA) { g.fillStyle = COL.ink2; const bx = M + 26; rrect(g, bx, 372, 500, 142, 5); g.fill(); text(g, String(Math.round(hp)) + ' ppm', bx + 22, 472, bold(102, COL.paper)); text(g, hy + ' · CO₂', bx + 380, 472, { size: 30, font: 'Mono', fill: COL.gold }); }
  // ficção: sobe, cruza, acaba
  const tF0 = CUE.S09C.t0 + .05; if (t > tF0) { const span = (y2p => Math.max(0, Math.min(1, (t - tF0) / (tEnd - tF0))))(); const yr = lerp(yrR, yrE - 6, span), p = (y => 427.35 + Math.pow((y - yrR) / (yrE - 6 - yrR), 1.5) * (612 - 427.35))(yr); g.strokeStyle = t >= tCross ? COL.alarm : COL.acc; g.lineWidth = 7; g.beginPath(); const steps = 60; for (let i = 0; i <= steps; i++) { const y = lerp(yrR, yr, i / steps), pp = 427.35 + Math.pow((y - yrR) / (yrE - 6 - yrR), 1.5) * (612 - 427.35); if (i) g.lineTo(X(y), Y(pp)); else g.moveTo(X(y), Y(pp)); } g.stroke(); if (t >= tEnd) { const px = X(yr), py = Y(p); g.fillStyle = COL.alarm; g.beginPath(); g.arc(px, py, 14, 0, 7); g.fill(); text(g, 'FIM DA CURVA', px - 18, py - 24, { size: 34, fill: COL.alarm, stroke: 1, align: 'right' }); } }
  const rp = seg(t, tCross, tCross + .55); if (rp > 0 && rp < 1) { ring(g, X(2096), threshY, 40 + 340 * eo(rp), 1 - rp, COL.alarm, 6); g.fillStyle = COL.alarm; g.globalAlpha = (1 - rp) * .22; g.fillRect(0, -OFFS, W, H + OFFS * 2); g.globalAlpha = 1; }
  g.restore();
  stamp(g, t, tAv, 'AVISO', 'THE WARNING', 700, 640, -.1, COL.alarm, 130);
}
function shotClose(g, u, t) { rundown(g, u, t, true); }
function shotFinal(g, u, t, s) {
  const d = T.outro.t0 - s.t0; drawPlate(g, 'orbit_bg', 0, 0, W, H, u / Math.max(d, 1), { from: { s: 1.06, x: .45, y: .55 }, to: { s: 1.22, x: .55, y: .45 }, t }); inkGradient(g, 0, 0, W, H); eyebrow(g, 'BOLETIM ESPECIAL · SIMULAÇÃO', M, 340, { alpha: seg(u, 0, .4) });
}

// —— eventos para a mixagem ——
export function makeEvents() {
  const ev = [];
  const add = (t, type, extra = {}) => ev.push({ t: +t.toFixed(4), type, ...extra });
  S.forEach((s, i) => { if (i && (s.in === 'band' || s.in === 'slant')) add(s.t0 - .12, 'whoosh'); if (s.in === 'cut' && i) add(s.t0, 'timp', { n: i }); });
  add(0, 'wind', { dur: STING.a }); add(STING.a + .04, 'slash'); add(STING.a + .16, 'tutti');
  add(STING.a + .85, 'glock', { n: 74 });
  const base = s => s.t0 - (s.in === 'band' ? LEAD : 0);
  const s1 = base(S[2]); [1.05].forEach(d => add(s1 + d, 'stamp'));
  const flap = (t0, n, step = .09) => { for (let i = 0; i < n; i++) add(t0 + i * step, 'flap'); };
  const f = id => S.find(x => x.id === id);
  flap(base(f('2a')) + .35, 4);
  FEEDS.forEach((_, i) => add(base(f('2a')) + i * .22 + .25, 'glock', { n: 62 + [0, 3, 7, 10, 12, 15][i] }));
  for (let i = 0; i < 13; i++) add(f('2b').t0 + 1.3 + i * .085, 'tick');
  ROWS.forEach((_, i) => add(f('3b').t0 + i * .5 + .05, 'glock', { n: [69, 72, 76][i] }));
  add(base(f('4a')) + 1.15, 'stamp');
  const b4 = f('4b').t0; [0.35, .75, 1.15].forEach(d => { add(b4 + d, 'paper'); add(b4 + d + .5, 'sonar'); }); add(b4 + 2.5, 'paper'); add(wt('S04B', 'sinais'), 'tick'); add(wt('S04B', 'naves'), 'tick');
  add(wt('S05C', '1'), 'flap'); add(wt('S05C', '1') + .1, 'flap'); add(wt('S05C', '9'), 'flap'); add(wt('S05C', '9') + .1, 'flap');
  flap(base(f('6a')) + .35, 5, .08); add(base(f('6a')) + 1.3, 'stamp');
  ['dois', 'três', 'cinco', 'sete', 'onze'].forEach(w => add(wt('S07B', w), 'pulse'));
  for (let i = 0; i < 3; i++) add(base(f('7a')) + .1 + i * .9, 'sonar');
  flap(f('8b').t0 + .15, 3, .1); for (let i = 0; i < 18; i++) add(base(f('8a')) + i * .12, 'teletype');
  add(wt('S09C', 'cruza'), 'cross'); add(wt('S09D', 'aviso'), 'stamp', { big: 1 });
  [0, 1, 2].forEach(i => add(base(f('10a')) + .55 + i * .55, 'tick', { glock: 1, n: [76, 81, 88][i] }));
  return ev;
}
