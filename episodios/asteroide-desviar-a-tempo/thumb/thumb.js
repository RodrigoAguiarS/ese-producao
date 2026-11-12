// thumbnail.jpg (1080 × 1920): recomposição do momento da cena 4 com o motor de giz do episódio — a rocha, o empurrão
// laranja e a rota desviada passando ao lado da Terra — sob "E SE" + o título inteiro escritos a giz na fonte do filme.
// Logo oficial E SE...? lido de /assets/branding/logo-ese.png sem alteração, 15 % da largura, x = W − logo − 12 % W, y = 64 % H.
import { bake, drawStroke, Stroke, catmull, n1, arc } from '../src/chalk.js';
import { installDeposit } from '../src/r2d.js';
import { Post } from '../src/post.js';
import { loadSvgFont, writeLatin, writeChar } from '../src/hand.js';
import { bakeWall, bakeSlate, WALL, PW, BH } from '../src/stage.js';

const W = 1080, H = 1920;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const ov = document.getElementById('s'); ov.width = W; ov.height = H;
await loadSvgFont('assets/fonts/EMSTech.svg');
installDeposit();
const M = await (await fetch('episode.json')).json();
const logo = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '/assets/branding/logo-ese.png'; });

// câmera fixa: lousa do painel da frente, borda de cima a 120 px da tela; coordenadas de tela → mundo
const OX = 160, OY = -120, wx = x => x + OX, wy = y => y + OY;
const S = [];
const L = (pts, o = {}) => { const s = new Stroke(o.smooth ? catmull(pts.map(([x, y]) => [wx(x), wy(y)]), 10) : pts.map(([x, y]) => [wx(x), wy(y)]), { kind: 'write', w: 8, color: 'white', taper: .18, taperLen: .2, land: .6, skip: .12, endSpecks: true, specks: .6, wob: 1.4, ...o }); s.t0 = 0; s.t1 = 1; S.push(s); return s; };
const say = (txt, x, by, cap, o = {}) => {
  let X = wx(x), i = 0;
  for (const ch of [...txt]) {
    const s = writeLatin(ch, X, wy(by), cap, 0, { lspeed: 60, seed: (o.seed ?? 1) * 17 + (++i), lw: o.lw, color: o.color });
    for (const st of s) { st.t0 = 0; st.t1 = 1; S.push(st); } X = s.x;
  }
  return X - OX;
};
const width = (txt, cap) => { let X = 0; for (const ch of [...txt]) X = writeLatin(ch, X, 0, cap, 0, {}).x; return X; };

// texto: "E SE" em destaque + o resto do título, sem reescrever (o título já começa com "E se")
const title = M.title, rest = title.replace(/^E se\s+/i, '');
const CAP_ES = 196, CAP_T = 64, MAXW = 900, X0 = 96;
const yES = 470; const xES1 = say('E SE', X0, yES, CAP_ES, { seed: 3, lw: .1 });
const lines = []; let cur = '';
for (const w of rest.split(' ')) { const tr = cur ? cur + ' ' + w : w; if (width(tr, CAP_T) > MAXW && cur) { lines.push(cur); cur = w; } else cur = tr; }
lines.push(cur);
let by = 600; const tb = [X0, yES - CAP_ES - 10, xES1, 0];
lines.forEach((ln, k) => { const xe = say(ln, X0 + 4, by, CAP_T, { seed: 10 + k, lw: .11 }); tb[2] = Math.max(tb[2], xe); by += 90; });
tb[3] = by - 90 + 30;

// assunto: rocha com uma cratera, empurrão laranja, rota de colisão tracejada e a rota desviada passando acima da Terra
const AST = [300, 1150, 138];
{ const n = 26, p = []; for (let i = 0; i <= n; i++) { const a = -2 + i / n * Math.PI * 2, k = 1 + .16 * (n1(i * .55, 23) - .5) * 2 + .06 * Math.sin(3 * a + 23); p.push([AST[0] + Math.cos(a) * AST[2] * k, AST[1] + Math.sin(a) * AST[2] * k * .84]); }
  p.push([(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]); L(catmull(p, 4), { w: 10, taper: .08 }); }
{ const s = arc(wx(AST[0] + 60), wy(AST[1] + 52), 24, -2.2, -2.2 + 6.4, { kind: 'write', w: 6, color: 'white', ry: 18, seed: 12 }); s.t0 = 0; s.t1 = 1; S.push(s); }
const EARTH = [612, 1330, 88];
{ const s = arc(wx(EARTH[0]), wy(EARTH[1]), EARTH[2], -2.2, -2.2 + 6.4, { kind: 'write', w: 9, color: 'white', seed: 14 }); s.t0 = 0; s.t1 = 1; S.push(s); }
const dash = (p0, p1, n, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n, b = (i + .55) / n; L([[p0[0] + (p1[0] - p0[0]) * a, p0[1] + (p1[1] - p0[1]) * a], [p0[0] + (p1[0] - p0[0]) * b, p0[1] + (p1[1] - p0[1]) * b]], { w: 6, taper: .05, ...o }); } };
dash([420, 1220], [540, 1290], 4, { w: 5 });                          // a rota de colisão
dash([440, 1080], [770, 1175], 7);                                     // a rota desviada, acima da Terra
const tip = [190, 1262], from = [118, 1352];
L([from, tip], { color: 'orange', w: 11 });
{ const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]), z = 36; L([[tip[0] + Math.cos(a + 2.55) * z, tip[1] + Math.sin(a + 2.55) * z], tip, [tip[0] + Math.cos(a - 2.55) * z, tip[1] + Math.sin(a - 2.55) * z]], { color: 'orange', w: 10, taper: .1 }); }
for (const s of S) bake(s, 2);

// quadro: parede, painel e giz (mesmo compositor do filme, sem animação), passe de pós, e o logo por cima
const main = new OffscreenCanvas(W, H), mx = main.getContext('2d');
const WALLI = bakeWall(), FL = bakeSlate(PW, BH, 81, true), FR = bakeSlate(PW, BH, 71, true);
const s = 1, m = [s, 0, 0, s, -OX, -OY];
mx.fillStyle = '#000'; mx.fillRect(0, 0, W, H); mx.setTransform(...m);
mx.drawImage(WALLI.cv, WALL[0], WALL[1], WALL[2], WALL[3]);
mx.drawImage(FR.cv, PW - FR.m, 0, FR.cv.width, BH); mx.drawImage(FL.cv, -FL.m, 0, FL.cv.width, BH);
for (const st of S) drawStroke(mx, st, 2);
const lg = mx.createLinearGradient(-1500, 0, 7900, 0); lg.addColorStop(0, 'rgb(255,250,240)'); lg.addColorStop(.45, 'rgb(236,236,232)'); lg.addColorStop(1, 'rgb(196,198,200)');
mx.globalCompositeOperation = 'multiply'; mx.fillStyle = lg; mx.fillRect(-1500, -1500, 9400, 4900); mx.globalCompositeOperation = 'source-over';
new Post(cv, W, H).draw(main, [1, 0, 0, 0, 1, 0, 0, 0, 1], 0, .3);
const LW = Math.round(W * .15), LX = W - LW - Math.round(W * .12), LY = Math.round(H * .64);
const g = ov.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(logo, LX, LY, LW, LW);
window.LAYOUT = { logo: { x: LX, y: LY, w: LW, h: LW }, text: ['E SE', ...lines], title, textBox: tb.map(Math.round),
  subject: [AST[0] - AST[2] * 1.2, AST[1] - AST[2], EARTH[0] + EARTH[2], EARTH[1] + EARTH[2] + 10].map(Math.round),
  moment: 'cena 4 (a apagada e o DESVIAR): a rocha, o empurrão laranja, a rota de colisão tracejada e a rota desviada passando acima da Terra' };
window.READY = true;
