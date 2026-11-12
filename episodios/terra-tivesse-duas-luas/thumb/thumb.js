// Thumbnail do episódio: composição própria com o engine e a geometria do filme (sem alterar src/).
// Momento retratado: abertura do vídeo (cena 1) — a LUA II travada pelo HUD, com a Terra (costa atlântica) e a Lua escaneadas.
import { Holo, drawPad, makeCamera } from '../src/engine/holo.js';
import * as U from '../src/engine/hud.js';
import * as G from '../src/geo.js';

const M = await (await fetch('../episode.json')).json();
const W = M.params.width, H = M.params.height;
const C = document.querySelector('#c'); C.width = W; C.height = H;
const g = C.getContext('2d');
const COAST = (await (await fetch('../assets/coast.json')).json()).lines;
await Promise.all([document.fonts.load('400 120px Rajdhani'), document.fonts.load('600 40px Rajdhani')]);
const logo = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '/assets/branding/logo-ese.png'; });

const TH = U.theme(262, 86), TAU = Math.PI * 2;
const c = [0, .78, 0], rE = .19, rM = .058, a2 = 1 / 2.1356, a1 = 1;
const cam = { target: [.02, .8, .1], yaw: .62, pitch: .3, dist: 2.05, fov: .7, cx: W * .43, cy: H * .62 };
// posições: LUA II à frente (perto da câmera), LUA atrás à esquerda — mesma razão de órbitas do filme
const f2 = .42, f1 = 3.75;
const m2 = [c[0] + a2 * Math.cos(f2), c[1] + .02, c[2] + a2 * Math.sin(f2)];
const m1 = [c[0] + a1 * Math.cos(f1), c[1] - .03, c[2] + a1 * Math.sin(f1)];
const grid = G.piece('grid'), cst = G.piece('coast'), p2 = G.piece('m2'), p1 = G.piece('m1'), o1 = G.piece('o1', { box: false }), o2 = G.piece('o2', { box: false });
G.sphere(grid, c, rE, { lat: 9, lon: 16, seg: 56, rot: .55 }); G.coast(cst, c, rE, COAST, .55);
G.moonBody(p2, m2, rM, .4); G.moonBody(p1, m1, rM, 1.7);
const ring = (p, a, ticks) => { const pts = []; for (let k = 0; k < 200; k++) { const f = TAU * k / 200; pts.push([c[0] + a * Math.cos(f), c[1], c[2] + a * Math.sin(f)]); } G.poly(p, pts, true); for (let k = 0; k < ticks; k++) { const f = TAU * k / ticks; G.poly(p, [[c[0] + a * .97 * Math.cos(f), c[1], c[2] + a * .97 * Math.sin(f)], [c[0] + a * 1.03 * Math.cos(f), c[1], c[2] + a * 1.03 * Math.sin(f)]]); } };
ring(o1, a1, 48); ring(o2, a2, 32);
const model = G.model([{ id: 'earth', anchor: c, pieces: [grid, cst] }, { id: 'm2', anchor: m2, pieces: [p2] }, { id: 'm1', anchor: m1, pieces: [p1] }, { id: 'orb', anchor: c, pieces: [o1, o2] }]);

function render() {
  const H1 = new Holo(W, H);
  U.background(g, W, H, TH, { cx: cam.cx, cy: cam.cy });
  drawPad(g, cam, W, H, { hue: TH.hue, rot: .4, y: 0 });
  H1.draw(g, model, cam, { hue: TH.hue, only: ['earth', 'm1', 'orb'], glow: 1.15 });
  const info = H1.draw(g, model, cam, { hue: TH.hue, only: ['m2'], flash: { m2: 1 }, glow: 1.4, lineWidth: 1.8 });
  U.vignette(g, W, H, .55);
  U.chrome(g, W, H, TH, { alpha: .8 });
  U.targetBox(g, TH, info.bbox.m2, 1, { lockK: 1, pad: 30 });
  // texto: "E SE" em destaque + título do vídeo (episode.json), sobre placa escura (texto nunca em cima do wireframe)
  const title = M.title.trim(), rest = (/^e se\b/i.test(title) ? title.slice(4) : title).trim().toUpperCase(), lead = 'E SE';
  g.save(); g.letterSpacing = '8px';
  const maxW = W * .78; let fs = 112, lines;
  const fit = n => { for (fs = 112; fs >= 64; fs -= 2) { g.font = `600 ${fs}px Rajdhani`; lines = U.wrap(g, rest, maxW); if (lines.length <= n && lines.every(l => g.measureText(l).width <= maxW)) return true; } return false; };
  if (!fit(2)) fit(3);   // menos linhas primeiro; o título nunca é reescrito
  const big = 180, lh = Math.round(fs * 1.08), ph = 40 + big * .78 + 34 + lines.length * lh + 26;
  g.font = `600 ${big}px Rajdhani`; let pw = g.measureText(lead).width;
  g.font = `600 ${fs}px Rajdhani`; for (const l of lines) pw = Math.max(pw, g.measureText(l).width);
  pw += 90; const px = (W - pw) / 2, py = 290;
  U.plate(g, TH, px, py, pw, ph, 1, { op: .8 });
  g.globalCompositeOperation = 'lighter'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `600 ${big}px Rajdhani`; g.fillStyle = TH.hi(.98); g.shadowColor = TH.line(.95); g.shadowBlur = 30; g.fillText(lead, W / 2 + 4, py + 40 + big * .78);
  g.shadowBlur = 0; g.font = `600 ${fs}px Rajdhani`; g.fillStyle = TH.hi(.95);
  lines.forEach((l, i) => g.fillText(l, W / 2 + 4, py + 40 + big * .78 + 34 + (i + 1) * lh - lh * .2));
  g.restore();
  const shown = `${lead} ${lines.join(' ')}`;
  // logo oficial: canto inferior direito, 15% da largura, margem de 5%
  const lw = Math.round(W * .15), m = Math.round(W * .05);
  g.drawImage(logo, W - m - lw, H - m - lw, lw, lw);
  window.THUMB = { title: { x: px, y: py, w: pw, h: ph }, logo: { x: W - m - lw, y: H - m - lw, w: lw, h: lw }, text: shown, episode_title: title, words: shown.split(/\s+/).filter(Boolean), m2: info.bbox.m2, earth: info.anchor.earth };
}
render();
window.render = () => {};
window.READY = true;
