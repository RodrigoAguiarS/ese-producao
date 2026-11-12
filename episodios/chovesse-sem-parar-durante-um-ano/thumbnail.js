// Thumbnail 1080×1920 (Isometric Infographic): recomposição da cena 3 (o rio que transborda na cidade). Base: quadro real da página do episódio
// (src/main.js, render(14.02)), gerado por core/render/still.mjs em tools/thumbnail.mjs. Não altera src/ nem nenhuma etapa do vídeo.
const W = 1080, H = 1920;
const M = await (await fetch('episode.json')).json(), TITLE = M.title;   // "E se chovesse sem parar durante um ano?"
await document.fonts.load("700 100px Bahnschrift"); await document.fonts.load("500 100px Bahnschrift");
const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
const [base, logo] = await Promise.all([load('./stills/thumb-base_14.02.jpg'), load('/assets/branding/logo-ese.png')]);
const cv = document.getElementById('c'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
const BG = '#E8EDF0', INK = '#20303F', CORAL = '#1F7FA6';   // BG e INK do filme (src/film.js); destaque em azul-água escurecido para contraste
g.fillStyle = BG; g.fillRect(0, 0, W, H);
// ---- quadro real recortado (cidade + mar), bordas suavizadas
const sx = 0, sy = 520, sw = 1010, sh = 865, sc = .77, dx = 0, dy = 772, bw = sw * sc, bh = sh * sc;
const off = Object.assign(document.createElement('canvas'), { width: sw, height: sh }), o = off.getContext('2d');
o.drawImage(base, sx, sy, sw, sh, 0, 0, sw, sh); o.globalCompositeOperation = 'destination-out';
for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 0, 70, 0, 0, sw, 70], [0, sh, 0, sh - 40, 0, sh - 40, sw, 40], [sw, 0, sw - 60, 0, sw - 60, 0, 60, sh]]) { const gr = o.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = gr; o.fillRect(rx, ry, rw, rh); }
g.drawImage(off, dx, dy, bw, bh);
// ---- texto (zona segura y ≥ 250). "E SE" em coral (cor de alerta do infográfico); resto em tinta, com halo na cor do fundo
const px = 62; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
const halo = (txt, x, y, font, fill, ls = '0px') => { g.save(); g.font = font; g.letterSpacing = ls; g.strokeStyle = BG; g.lineWidth = 14; g.strokeText(txt, x, y); g.fillStyle = fill; g.fillText(txt, x, y); g.restore(); };
halo('E SE', px, 262 + 150, "700 210px Bahnschrift", CORAL, '6px');
g.fillStyle = INK; g.fillRect(px, 448, W - 2 * px, 5);
const lines = ['CHOVESSE SEM PARAR', 'DURANTE UM ANO?'];
let y = 572;
for (const ln of lines) { let sz = 124; g.save(); g.font = `700 ${sz}px Bahnschrift`; while (g.measureText(ln).width > W - 2 * px && sz > 40) { sz -= 2; g.font = `700 ${sz}px Bahnschrift`; } g.restore(); halo(ln, px, y, `700 ${sz}px Bahnschrift`, INK); y += 118; }
// ---- logo oficial
const LS = Math.round(W * .15), LX = W - LS - Math.round(W * .12), LY = Math.round(H * .64);
g.drawImage(logo, LX, LY, LS, LS);
window.LAYOUT = { width: W, height: H, moment: 'cena 2, o rio passa da margem: rua alagada, prédios, pessoas e barcos sob chuva (render 14.02)', title: TITLE, text: ['E SE', ...lines], logo: { x: LX, y: LY, w: LS, h: LS }, subject: [dx, dy, dx + bw, dy + bh] };
window.READY = true;
