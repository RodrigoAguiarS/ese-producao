// Thumbnail 1080×1920 (Isometric Infographic): recomposição da cena 3 (a cidade e o mar a +26 m). Base: quadro real da página do episódio
// (src/main.js, render(31.14)), gerado por core/render/still.mjs em tools/thumbnail.mjs. Não altera src/ nem nenhuma etapa do vídeo.
const W = 1080, H = 1920;
const M = await (await fetch('episode.json')).json(), TITLE = M.title;   // "E se todo o gelo do planeta derretesse?"
await document.fonts.load("700 100px Bahnschrift"); await document.fonts.load("500 100px Bahnschrift");
const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const [base, logo] = await Promise.all([load('./stills/thumb-base_31.14.jpg'), load('/assets/branding/logo-ese.png')]);
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
const probe = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }); probe.drawImage(base, 540, 120, 1, 1, 0, 0, 1, 1);
const [r0, g0, b0] = probe.getImageData(0, 0, 1, 1).data, BG = `rgb(${r0},${g0},${b0})`, INK = '#262A33', CORAL = '#E0604B';
g.fillStyle = BG; g.fillRect(0, 0, W, H);
// ---- quadro real recortado (cidade + mar), bordas suavizadas
const sx = 0, sy = 640, sw = 900, sh = 800, sc = .82, dx = 0, dy = 772, bw = sw * sc, bh = sh * sc;
const off = Object.assign(document.createElement('canvas'), { width: sw, height: sh }), o = off.getContext('2d');
o.drawImage(base, sx, sy, sw, sh, 0, 0, sw, sh); o.globalCompositeOperation = 'destination-out';
for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 0, 70, 0, 0, sw, 70], [0, sh, 0, sh - 40, 0, sh - 40, sw, 40], [sw, 0, sw - 90, 0, sw - 90, 0, 90, sh]]) { const gr = o.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(rx, ry, rw, rh); }
g.drawImage(off, dx, dy, bw, bh);
// ---- texto (zona segura y ≥ 250). "E SE" em coral (cor de alerta do infográfico); resto em tinta, com halo na cor do fundo
const px = 62; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
const halo = (txt, x, y, font, fill, ls = '0px') => { g.save(); g.font = font; g.letterSpacing = ls; g.strokeStyle = BG; g.lineWidth = 14; g.strokeText(txt, x, y); g.fillStyle = fill; g.fillText(txt, x, y); g.restore(); };
halo('E SE', px, 262 + 150, "700 210px Bahnschrift", CORAL, '6px');
g.fillStyle = INK; g.fillRect(px, 448, W - 2 * px, 5);
const lines = ['TODO O GELO DO', 'PLANETA', 'DERRETESSE?'];
let y = 556;
for (const ln of lines) { let sz = 108; g.save(); g.font = `700 ${sz}px Bahnschrift`; while (g.measureText(ln).width > W - 2 * px && sz > 40) { sz -= 2; g.font = `700 ${sz}px Bahnschrift`; } g.restore(); halo(ln, px, y, `700 ${sz}px Bahnschrift`, INK); y += 94; }
// ---- logo oficial
const LS = Math.round(W * .15), LX = W - LS - Math.round(W * .12), LY = Math.round(H * .64);
g.drawImage(logo, LX, LY, LS, LS);
window.LAYOUT = { width: W, height: H, moment: 'cena 3, a cidade a +26 m do nível do mar (render 31.14)', title: TITLE, text: ['E SE', ...lines], logo: { x: LX, y: LY, w: LS, h: LS }, subject: [dx, dy, dx + bw, dy + bh] };
window.READY = true;
