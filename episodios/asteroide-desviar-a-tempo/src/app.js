// Página do episódio (contrato: READY, render(t), DUR, EV, TEXTS). Cada quadro é Canvas 2D (parede, lousas, giz,
// apagada, luz da janela) e depois um passe WebGL2 (desfoque de câmera, vinheta, grade). render(t) depende só de t.
// Adaptado do compositor do estilo Chalkboard para o vertical 1080 × 1920: sem faixa molhada nem grades pintadas;
// a câmera é dada direto em pixels por unidade; legenda pt-BR numa placa suave; vinheta oficial E SE...? por cima.
import { clamp, lerp } from '/core/lib.js';
import { EseOutro } from '/core/branding/ese-outro/ese-outro.js';
import { bake, drawStroke, rng, COLORS } from './chalk.js';
import { installDeposit, grainTile } from './r2d.js';
import { Post } from './post.js';
import { loadSvgFont } from './hand.js';
import { bakeWall, bakeSlate, WALL, PW, BH, BW } from './stage.js';
import { build } from './film.js';

const Q = new URLSearchParams(location.search), W = innerWidth || 1080, H = innerHeight || 1920;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const TL = await (await fetch('timeline.json')).json();
const OC = await (await fetch('outro.json')).json();
await loadSvgFont('assets/fonts/EMSTech.svg');
installDeposit();

const F = build(TL, W, H);
for (const s of F.S) bake(s, s.o.R || 2);

// ───────── imagens fixas
const WALLI = bakeWall();
const BACK = bakeSlate(PW + 140, BH, 61), FR = bakeSlate(PW, BH, 71, true), FL = bakeSlate(PW, BH, 81, true);
const TILE = grainTile();
const post = new Post(cv, W, H);
const main = new OffscreenCanvas(W, H), mx = main.getContext('2d');
const la = new OffscreenCanvas(W, H), lx = la.getContext('2d');
const PAT = mx.createPattern(TILE, 'repeat');
const view = c => ({ ...c, m: [c.s, 0, 0, c.s, W / 2 - c.cx * c.s, H / 2 - c.cy * c.s], toScreen: (x, y) => [W / 2 + (x - c.cx) * c.s, H / 2 + (y - c.cy) * c.s] });

// a sala além da parede assada (só aparece no plano largo vertical): parede, rodapé verde, piso de madeira e forro
function room(ctx) {
  const X0 = -9000, X1 = 15400;
  ctx.fillStyle = '#d4d0c4'; ctx.fillRect(X0, -9000, X1 - X0, 9000 - 3150);
  ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(X0, -3170, X1 - X0, 24);
  ctx.fillStyle = '#bdb8a8'; ctx.fillRect(X0, -3150, X1 - X0, 2380 + 3150);
  ctx.fillStyle = '#56705f'; ctx.fillRect(X0, 2380, X1 - X0, 3700 - 2380);
  ctx.fillStyle = 'rgba(30,40,34,.5)'; ctx.fillRect(X0, 2374, X1 - X0, 10);
  ctx.fillStyle = '#2e2620'; ctx.fillRect(X0, 3700, X1 - X0, 9000);
  ctx.fillStyle = '#5a4634'; ctx.fillRect(X0, 3700, X1 - X0, 60);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(0,0,0,${.12 + (i % 3) * .04})`; ctx.fillRect(X0, 3760 + i * 380, X1 - X0, 6); }
}

function drawGrains(ctx, t, v, x, y, color, w) {              // a frente do giz: só grãos, sem brilho (STYLE §9)
  const [sx, sy] = v.toScreen(x, y), col = COLORS[color] || COLORS.white, R = rng(Math.floor(t * 240) * 7 + 3), r = Math.max(4, w * v.s * 1.5);
  for (let i = 0; i < 6; i++) {
    const a = R() * 6.28, d = Math.pow(R(), .7) * r * 1.2, z = .8 + R() * 1.4;
    ctx.fillStyle = `rgba(${Math.round(col[0] * 255)},${Math.round(col[1] * 255)},${Math.round(col[2] * 255)},${.4 + R() * .45})`;
    ctx.fillRect(sx + Math.cos(a) * d - z / 2, sy + Math.sin(a) * d - z / 2, z, z);
  }
}

function drawWipeHaze(t) {
  const w = F.wipe; if (t <= w.t0) return null;
  const P = w.path, n = Math.max(2, Math.round(P.length * clamp((t - w.t0) / (w.t1 - w.t0))));
  const p = new Path2D(); P.slice(0, n).forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
  return p;
}

function frame(t) {
  const c = F.camAt(t), v = view(c), ox = F.slideX(t);
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.globalCompositeOperation = 'source-over'; mx.globalAlpha = 1; mx.filter = 'none';
  mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H);
  mx.setTransform(...v.m); mx.imageSmoothingQuality = 'high';
  if (c.s < .5) room(mx);
  mx.drawImage(WALLI.cv, WALL[0], WALL[1], WALL[2], WALL[3]);
  if (ox > 1) {                                                // lousa de trás, só vista depois que o painel anda
    mx.drawImage(BACK.cv, -BACK.m, 0, BACK.cv.width, BH);
    for (const s of F.S) if (s.layer === 'BK' && t > s.t0) drawStroke(mx, s, t);
  }
  mx.drawImage(FR.cv, PW - FR.m, 0, FR.cv.width, BH);
  if (ox > 1) { const g = mx.createLinearGradient(ox - 60, 0, ox, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); mx.fillStyle = g; mx.fillRect(ox - 60, 0, 60, BH); }
  mx.drawImage(FL.cv, ox - FL.m, 0, FL.cv.width, BH);
  // giz do painel da frente: os traços mantidos direto; os apagados numa camada própria
  lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, W, H); lx.filter = 'none'; lx.globalCompositeOperation = 'source-over';
  lx.setTransform(v.m[0], 0, 0, v.m[3], v.m[4] + ox * v.s, v.m[5]);
  const hp = drawWipeHaze(t);
  for (const s of F.S) if (s.layer === 'FL' && s.phase === 'pre' && (!hp || s.wiped) && t > s.t0) drawStroke(lx, s, t);
  if (hp) {
    lx.globalCompositeOperation = 'destination-out'; lx.filter = `blur(${Math.max(1, 16 * v.s)}px)`; lx.lineCap = 'round'; lx.lineJoin = 'round'; lx.lineWidth = F.wipe.w; lx.strokeStyle = '#000';
    lx.stroke(hp); lx.globalCompositeOperation = 'source-over'; lx.filter = 'none';
    for (const s of F.S) if (s.layer === 'FL' && s.phase === 'pre' && !s.wiped && t > s.t0) drawStroke(lx, s, t);   // o apagador contornou o que ficou
  }
  mx.setTransform(1, 0, 0, 1, 0, 0); mx.drawImage(la, 0, 0);
  if (hp) {                                                    // a névoa fina e uniforme que a passada deixa
    mx.save(); mx.setTransform(v.m[0], 0, 0, v.m[3], v.m[4] + ox * v.s, v.m[5]); mx.filter = `blur(${Math.max(1, 12 * v.s)}px)`;
    mx.strokeStyle = 'rgba(160,176,168,.024)'; mx.lineCap = 'round'; mx.lineJoin = 'round'; mx.lineWidth = F.wipe.w * .9; mx.stroke(hp); mx.restore();
  }
  mx.setTransform(v.m[0], 0, 0, v.m[3], v.m[4] + ox * v.s, v.m[5]);
  for (const s of F.S) if (s.layer === 'FL' && s.phase === 'post' && t > s.t0) drawStroke(mx, s, t);
  mx.setTransform(...v.m);
  if (v.s > .6) {                                              // micro grão da ardósia onde pode ser visto
    mx.save(); mx.beginPath(); mx.rect(0, 0, BW, BH); mx.clip();
    PAT.setTransform(new DOMMatrix([.25, 0, 0, .25, 0, 0])); mx.globalCompositeOperation = 'soft-light'; mx.globalAlpha = Math.min(.2, (v.s - .6) * .3);
    mx.fillStyle = PAT; mx.fillRect(0, 0, BW, BH); mx.restore();
  }
  // luz da manhã pelas janelas da esquerda: queda suave e uma mancha inclinada embaixo à esquerda
  mx.save(); mx.setTransform(...v.m);
  const lg = mx.createLinearGradient(-1500, 0, 7900, 0); lg.addColorStop(0, 'rgb(255,250,240)'); lg.addColorStop(.45, 'rgb(236,236,232)'); lg.addColorStop(1, 'rgb(196,198,200)');
  mx.globalCompositeOperation = 'multiply'; mx.fillStyle = lg; mx.fillRect(-9000, -9000, 24400, 18000);
  mx.globalCompositeOperation = 'screen'; mx.filter = `blur(${Math.max(3, 40 * v.s)}px)`;
  const pane = (x, y, w, h, a) => { mx.fillStyle = `rgba(255,212,150,${a})`; mx.beginPath(); mx.moveTo(x, y); mx.lineTo(x + w, y + w * .28); mx.lineTo(x + w, y + w * .28 + h); mx.lineTo(x, y + h); mx.closePath(); mx.fill(); };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) pane(-260 + i * 400, 1060 + j * 330 + i * 400 * .28, 360, 300, .06 - i * .016);
  mx.restore();
  mx.setTransform(1, 0, 0, 1, 0, 0);
  for (const s of F.S) {
    if (t <= s.t0 || t >= s.t1) continue;
    const p = s.at(s.prog(t) * s.len), o = s.layer === 'FL' ? ox : 0;
    drawGrains(mx, t, v, p[0] + o, p[1], s.color, Math.min(s.w, 9));
  }
  return c;
}

// ───────── legenda: a fala em pt-BR numa placa escura suave, acima da zona inferior do Shorts (base ≤ 1420)
await document.fonts.load('600 42px Sub');
const sc = document.getElementById('s'); sc.width = W; sc.height = H; const sx = sc.getContext('2d');
const SZ = 42, LH = 54, BOT = 1420, MAXW = 900;
const NOSUBS = Q.has('nosubs');
const subAt = t => F.SUBS.find(q => t >= q.t0 && t < q.t1);
const wrap = txt => { sx.font = `600 ${SZ}px Sub`; const out = []; let cur = ''; for (const w of txt.split(' ')) { const tr = cur ? cur + ' ' + w : w; if (sx.measureText(tr).width > MAXW && cur) { out.push(cur); cur = w; } else cur = tr; } if (cur) out.push(cur); return out; };
const WR = new Map(F.SUBS.map(q => [q.id, wrap(q.text)]));
function subtitle(t) {
  sx.clearRect(0, 0, W, H); if (NOSUBS) return;
  const q = subAt(t); if (!q || t >= TL.outro.t0 + .3) return;
  const lines = WR.get(q.id), a = Math.min(1, (t - q.t0) / .12, (q.t1 - t) / .12);
  sx.font = `600 ${SZ}px Sub`; const w = Math.max(...lines.map(l => sx.measureText(l).width)) + 52, h = lines.length * LH + 26, x0 = (W - w) / 2, y0 = BOT - h;
  sx.globalAlpha = a * .64; sx.fillStyle = '#0a0f0c'; sx.beginPath(); sx.roundRect(x0, y0, w, h, 14); sx.fill();
  sx.globalAlpha = a; sx.textAlign = 'center'; sx.textBaseline = 'alphabetic'; sx.fillStyle = '#f3efe4';
  lines.forEach((l, i) => sx.fillText(l, W / 2, y0 + 13 + LH * (i + 1) - 13));
  sx.globalAlpha = 1;
}

// ───────── vinheta oficial E SE...? (camada própria, z-index 1000), dentro da duração total
const voiceEnd = Math.max(...TL.cues.map(c => c.speech_end));
const outro = await EseOutro.mount({ total: TL.duration, config: OC, voiceEnd });
const shotOf = t => F.camAt(t).shot;
window.render = t => {
  const c = frame(t);
  const tp = t - .5 / 30, pc = shotOf(tp) === c.shot ? F.camAt(tp) : c, k = pc.s / c.s;
  const bl = [k, 0, 0, 0, k, 0, W / 2 - k * W / 2 + pc.s * (c.cx - pc.cx), H / 2 - k * H / 2 + pc.s * (c.cy - pc.cy), 1];
  post.draw(main, bl, t, .3);
  subtitle(t);
  outro.render(t);
};
const boardTexts = t => {
  const c = F.camAt(t), v = view(c), ox = F.slideX(t), out = [];
  if (c.s < .5) return out;                                    // no plano largo final a lousa é imagem, não leitura
  for (const q of F.TX) {
    if (t < q.t0 || t >= q.t1) continue;
    const o = q.layer === 'FL' ? ox : 0, [a, b] = v.toScreen(q.box[0] + o, q.box[1]), [d, e] = v.toScreen(q.box[2] + o, q.box[3]);
    if (d < 0 || a > W || e < 0 || b > H) continue;              // fora do quadro
    out.push({ id: q.id, text: q.text, x0: a, y0: b, x1: d, y1: e });
  }
  return out;
};
window.DUR = TL.duration;
window.EV = [...F.EV, ...outro.events()].sort((a, b) => a.t - b.t);
window.OUTRO_LAYOUT = outro.layout();
window.TEXTS = t => (t >= TL.outro.t0 ? outro.texts(t) : [...boardTexts(t), ...outro.texts(t)]);
window.F = F;
window.render(+(Q.get('t') || 0));
window.READY = true;
