// Camada 2D: relógio de time-lapse (velocímetro do tema, STYLE §4) e legendas como placa de logradouro do lugar.
// Retorna os textos visíveis (exceto legendas, conferidas pelo .srt) para o readcheck.
const SAFE = { l: 58, r: 1022, top: 252, bottom: 1440 };

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrapN(g, text, maxW) {
  const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  return lines;
}
const fmtRate = r => r >= 1.5 ? `×${Math.round(r).toLocaleString('pt-BR')} TIME-LAPSE` : '×1 TEMPO REAL';

export function drawHud(g, W, H, f, T, world) {
  g.clearRect(0, 0, W, H);
  const out = [...world];
  const t = f.t, fadeOut = 1 - Math.min(1, Math.max(0, (t - (T.outro.t0 - .6)) / .6));
  // —— relógio ——
  if (fadeOut > 0) {
    g.save(); g.globalAlpha = fadeOut;
    const hh = f.h % 48, day = f.h >= 48 ? 2 : 1, HH = Math.floor(hh), MM = Math.floor((hh - HH) * 60);
    const x = SAFE.l, y = SAFE.top + 8, w = 392, h = 150;
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 4;
    g.fillStyle = 'rgba(24,28,34,.82)'; rr(g, x, y, w, h, 16); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; rr(g, x + 7, y + 7, w - 14, h - 14, 11); g.stroke();
    g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    g.font = '600 26px "Barlow Condensed"'; g.fillText(`DIA ${day}`, x + 24, y + 44);
    g.font = '600 74px "JetBrains Mono"'; const clock = `${String(HH).padStart(2, '0')}:${String(MM).padStart(2, '0')}`;
    g.fillText(clock, x + 22, y + 104);
    const cw = g.measureText(clock).width;
    g.font = '500 30px "JetBrains Mono"'; g.fillStyle = 'rgba(255,255,255,.72)'; g.fillText('/48:00', x + 30 + cw, y + 104);
    // barra do dia: posição do Sol (12–36 h = claro)
    const bx = x + 24, by = y + 120, bw = w - 48;
    g.fillStyle = '#2f3b52'; g.fillRect(bx, by, bw, 8); g.fillStyle = '#f3c14e'; g.fillRect(bx + bw * 12 / 48, by, bw * 24 / 48, 8);
    g.fillStyle = '#fff'; g.fillRect(bx + bw * hh / 48 - 2, by - 5, 4, 18);
    const lab = fmtRate(f.label), real = f.label < 1.5;
    g.font = '600 34px "JetBrains Mono"';
    const lw = g.measureText(lab).width + 36, ly = y + h + 12;
    g.fillStyle = real ? '#1f8a4c' : '#e39b1b'; rr(g, x, ly, lw, 50, 10); g.fill();
    g.fillStyle = real ? '#fff' : '#1b1408'; g.fillText(lab, x + 18, ly + 37);
    g.restore();
    out.push({ id: 'velocidade', text: lab, x0: x, y0: ly, x1: x + lw, y1: ly + 50 });
  }
  // —— legenda (placa azul-cobalto de logradouro) ——
  const c = T.cues.find(c => c.display === 'subtitle' && t >= c.t0 && t < c.t1);
  if (c) {
    const a = Math.min(1, (t - c.t0) / .12, (c.t1 - t) / .12);
    g.save(); g.globalAlpha = a;
    let fs = 54, lines;
    for (fs of [54, 50, 46]) { g.font = `600 ${fs}px "Barlow Condensed"`; lines = wrapN(g, c.text, 860); if (lines.length <= 2) break; }
    const lh = Math.round(fs * 1.15), ph = lines.length * lh + 44;
    const pw = Math.min(944, Math.max(...lines.map(l => g.measureText(l).width)) + 92);
    const px = (W - pw) / 2, py = SAFE.bottom - 24 - ph;
    g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 22; g.shadowOffsetY = 5;
    g.fillStyle = '#1c4f9e'; rr(g, px, py, pw, ph, 18); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = '#fff'; g.lineWidth = 4; rr(g, px + 9, py + 9, pw - 18, ph - 18, 12); g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, W / 2, py + 22 + lh * (i + .5) + 2));
    g.restore();
  }
  return out;
}
