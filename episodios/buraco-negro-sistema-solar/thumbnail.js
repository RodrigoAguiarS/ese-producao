// Thumbnail 1080×1920 (Blueprint): recomposição da cena 5, a carta celeste com o céu curvado e o anel de Einstein (o corpo escuro que só aparece pela luz que ele curva).
// Base: quadro real da página do episódio (src/main.js, render(33.5)), gerado por core/render/still.mjs em tools/thumbnail.mjs. Não altera src/ nem etapas do vídeo.
const W = 1080, H = 1920;
const M = await (await fetch('episode.json')).json(), TITLE = M.title;   // "E se um buraco negro atravessasse o Sistema Solar?"
await document.fonts.load("700 100px B612"); await document.fonts.load("100px Architects");
const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const [base, logo] = await Promise.all([load('./stills/thumb-base_33.5.jpg'), load('/assets/branding/logo-ese.png')]);
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
const probe = Object.assign(document.createElement('canvas'), { width: 8, height: 8 }).getContext('2d', { willReadFrequently: true }); probe.drawImage(base, 40, 1790, 120, 120, 0, 0, 8, 8);
const px8 = probe.getImageData(0, 0, 8, 8).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < 64; i++) { r += px8[i * 4]; gg += px8[i * 4 + 1]; b += px8[i * 4 + 2]; }
const BG = `rgb(${Math.round(r / 64)},${Math.round(gg / 64)},${Math.round(b / 64)})`;   // azul do papel, médio do próprio quadro
g.fillStyle = BG; g.fillRect(0, 0, W, H);
// ---- quadro real recortado (carta celeste + legenda do anel), sem cabeçalho e sem nota; bordas suavizadas
const sx = 240, sy = 290, sw = 600, sh = 600, sc = 1.08, dx = 30, dy = 788, bw = sw * sc, bh = sh * sc;
const off = Object.assign(document.createElement('canvas'), { width: sw, height: sh }), o = off.getContext('2d');
o.drawImage(base, sx, sy, sw, sh, 0, 0, sw, sh); o.globalCompositeOperation = 'destination-out';
for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 0, 30, 0, 0, sw, 30], [0, sh, 0, sh - 30, 0, sh - 30, sw, 30], [0, 0, 30, 0, 0, 0, 30, sh], [sw, 0, sw - 30, 0, sw - 30, 0, 30, sh]]) { const gr = o.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(rx, ry, rw, rh); }
g.drawImage(off, dx, dy, bw, bh);
// ---- texto (zona segura y ≥ 250): traço branco de prancha; "E SE" na letra manual do estilo, título em B612 Bold
const px = 62, WHITE = '#f4f9ff'; g.textBaseline = 'alphabetic';
g.save(); g.font = "230px Architects"; g.letterSpacing = '4px'; g.shadowColor = 'rgba(0,20,70,.55)'; g.shadowBlur = 6; g.shadowOffsetY = 4; g.fillStyle = WHITE; g.fillText('E SE', px, 262 + 165); g.restore();
g.save(); g.strokeStyle = 'rgba(235,245,255,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, 458); g.lineTo(W - px, 458); g.moveTo(px, 468); g.lineTo(W - px, 468); g.stroke(); g.restore();
const lines = ['UM BURACO NEGRO', 'ATRAVESSASSE O', 'SISTEMA SOLAR?'];
let y = 556;
for (const ln of lines) { let sz = 88; g.save(); g.font = `700 ${sz}px B612`; while (g.measureText(ln).width > W - 2 * px && sz > 40) { sz -= 2; g.font = `700 ${sz}px B612`; } g.restore();
  g.save(); g.font = `700 ${sz}px B612`; g.shadowColor = 'rgba(0,20,70,.5)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = WHITE; g.fillText(ln, px, y); g.restore(); y += 98; }
// ---- logo oficial
const LS = Math.round(W * .15), LX = W - LS - Math.round(W * .12), LY = Math.round(H * .64);
g.drawImage(logo, LX, LY, LS, LS);
window.LAYOUT = { width: W, height: H, moment: 'cena 5, a carta celeste com o céu curvado e o anel de Einstein (render 33.5)', title: TITLE, text: ['E SE', ...lines], logo: { x: LX, y: LY, w: LS, h: LS }, subject: [dx, dy, dx + bw, dy + bh] };
window.READY = true;
