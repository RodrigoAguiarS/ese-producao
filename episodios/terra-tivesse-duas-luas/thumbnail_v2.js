// Thumbnail 1080×1920 (Sci-fi Hologram HUD): recomposição da cena 2, a maré: a Terra com os bojos exagerados e a LUA II puxando (seta tracejada).
// Base: quadro real da página do episódio (src/main.js, render(15.2)), gerado por core/render/still.mjs em tools/thumbnail_v2.mjs. Não altera src/ nem etapas do vídeo.
const W = 1080, H = 1920;
const M = await (await fetch('episode.json')).json(), TITLE = M.title;   // "E se a Terra tivesse 2 luas?"
await document.fonts.load('600 100px "Rajdhani"');
const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const [base, logo] = await Promise.all([load('./stills/thumb-base_15.2.jpg'), load('/assets/branding/logo-ese.png')]);
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
const probe = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); probe.drawImage(base, 540, 1700, 1, 1, 0, 0, 1, 1);
const [r0, g0, b0] = probe.getImageData(0, 0, 1, 1).data, BG = `rgb(${r0},${g0},${b0})`;
g.fillStyle = BG; g.fillRect(0, 0, W, H);
// ---- quadro real recortado (Terra com bojos de maré + LUA II + seta), sem painéis HUD nem legenda; bordas suavizadas
const sx = 335, sy = 565, sw = 725, sh = 480, sc = 1.07, dx = 10, dy = 800, bw = sw * sc, bh = sh * sc;
const off = Object.assign(document.createElement('canvas'), { width: sw, height: sh }), o = off.getContext('2d');
o.drawImage(base, sx, sy, sw, sh, 0, 0, sw, sh); o.globalCompositeOperation = 'destination-out';
for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 0, 60, 0, 0, sw, 60], [0, sh, 0, sh - 60, 0, sh - 60, sw, 60], [0, 0, 60, 0, 0, 0, 60, sh], [sw, 0, sw - 60, 0, sw - 60, 0, 60, sh]]) { const gr = o.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(rx, ry, rw, rh); }
g.drawImage(off, dx, dy, bw, bh);
// ---- texto (zona segura y ≥ 250): "E SE" brilhante; resto em branco-lavanda, com brilho violeta
const px = 64, LAV = '#e6dcff'; g.textBaseline = 'alphabetic';
const glow = (txt, x, y, font, fill, ls = '0px', blur = 26) => { g.save(); g.font = font; g.letterSpacing = ls; g.shadowColor = 'rgba(150,100,255,.9)'; g.shadowBlur = blur; g.fillStyle = fill; g.fillText(txt, x, y); g.fillText(txt, x, y); g.restore(); };
glow('E SE', px, 262 + 175, '600 250px "Rajdhani"', '#ffffff', '10px', 34);
g.fillStyle = 'rgba(160,120,255,.6)'; g.fillRect(px, 470, W - 2 * px, 3);
const lines = ['A TERRA', 'TIVESSE 2 LUAS?'];
let y = 612;
for (const ln of lines) { let sz = 150; g.save(); g.font = `600 ${sz}px "Rajdhani"`; g.letterSpacing = '4px'; while (g.measureText(ln).width > W - 2 * px && sz > 40) { sz -= 2; g.font = `600 ${sz}px "Rajdhani"`; } g.restore(); glow(ln, px, y, `600 ${sz}px "Rajdhani"`, LAV, '4px', 20); y += 138; }
// ---- logo oficial
const LS = Math.round(W * .15), LX = W - LS - Math.round(W * .12), LY = Math.round(H * .64);
g.drawImage(logo, LX, LY, LS, LS);
window.LAYOUT = { width: W, height: H, moment: 'cena 2, a maré: Terra com bojos exagerados e a LUA II puxando (render 15.2)', title: TITLE, text: ['E SE', ...lines], logo: { x: LX, y: LY, w: LS, h: LS }, subject: [dx, dy, dx + bw, dy + bh] };
window.READY = true;
