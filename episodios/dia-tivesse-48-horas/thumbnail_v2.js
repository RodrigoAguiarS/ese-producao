// Thumbnail 1080×1920 (Tilt-Shift Miniature): recomposição da cena 7, a noite longa (cidade acesa, lente tilt-shift, faixa de luz do horizonte).
// Base: quadro real da página do episódio (src/main.js, render(65.2)), gerado por core/render/still.mjs em tools/thumbnail_v2.mjs. Não altera src/ nem etapas do vídeo.
const W = 1080, H = 1920;
const M = await (await fetch('episode.json')).json(), TITLE = M.title;   // "E se o dia tivesse 48 horas?"
await document.fonts.load('600 100px "Barlow Condensed"');
const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const [base, logo] = await Promise.all([load('./stills/thumb-base_65.2.jpg'), load('/assets/branding/logo-ese.png')]);
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
const probe = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
const px1 = (x, y) => { probe.drawImage(base, x, y, 1, 1, 0, 0, 1, 1); const d = probe.getImageData(0, 0, 1, 1).data; return `rgb(${d[0]},${d[1]},${d[2]})`; };
const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0a1430'); bg.addColorStop(.55, px1(540, 1460)); bg.addColorStop(1, px1(540, 1850));
g.fillStyle = bg; g.fillRect(0, 0, W, H);
// ---- quadro real recortado (cidade acesa e faixa de luz), sem o relógio nem a legenda do filme; bordas suavizadas
const sx = 20, sy = 480, sw = 786, sh = 670, dx = 0, dy = 752;
const off = Object.assign(document.createElement('canvas'), { width: sw, height: sh }), o = off.getContext('2d');
o.drawImage(base, sx, sy, sw, sh, 0, 0, sw, sh); o.globalCompositeOperation = 'destination-out';
for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 0, 80, 0, 0, sw, 80], [0, sh, 0, sh - 80, 0, sh - 80, sw, 80], [sw, 0, sw - 90, 0, sw - 90, 0, 90, sh]]) { const gr = o.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(rx, ry, rw, rh); }
g.drawImage(off, dx, dy);
// ---- texto (zona segura y ≥ 250): "E SE" em amarelo do filme; resto em branco com sombra
const px = 64, YEL = '#ffd23a'; g.textBaseline = 'alphabetic';
const shadowed = (txt, x, y, font, fill, ls = '0px') => { g.save(); g.font = font; g.letterSpacing = ls; g.shadowColor = 'rgba(0,0,10,.75)'; g.shadowBlur = 18; g.shadowOffsetY = 4; g.fillStyle = fill; g.fillText(txt, x, y); g.restore(); };
shadowed('E SE', px, 262 + 175, '600 250px "Barlow Condensed"', YEL, '4px');
g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(px, 470, W - 2 * px, 5);
const lines = ['O DIA TIVESSE', '48 HORAS?'];
let y = 612;
for (const ln of lines) { let sz = 150; g.save(); g.font = `600 ${sz}px "Barlow Condensed"`; while (g.measureText(ln).width > W - 2 * px && sz > 40) { sz -= 2; g.font = `600 ${sz}px "Barlow Condensed"`; } g.restore(); shadowed(ln, px, y, `600 ${sz}px "Barlow Condensed"`, '#ffffff'); y += 138; }
// ---- logo oficial
const LS = Math.round(W * .15), LX = W - LS - Math.round(W * .12), LY = Math.round(H * .64);
g.drawImage(logo, LX, LY, LS, LS);
window.LAYOUT = { width: W, height: H, moment: 'cena 7, a noite longa: cidade acesa e faixa de luz do horizonte (render 65.2)', title: TITLE, text: ['E SE', ...lines], logo: { x: LX, y: LY, w: LS, h: LS }, subject: [dx, dy, dx + sw, dy + sh] };
window.READY = true;
