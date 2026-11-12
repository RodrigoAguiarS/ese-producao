// Camada de marcas (Canvas 2D): rótulos ancorados em pontos 3D, cotas em perspectiva, linhas sobre a superfície,
// legendas e etiqueta de modelo. Tudo que segue o mundo é projetado a cada quadro; só legendas ficam em espaço de tela.
import * as THREE from 'three';
import { clamp, seg, ss, eo } from '/core/lib.js';

const INK = '#f1efe9', DIM = 'rgba(241,239,233,.62)', ACC = '#ff6b3d', LINE = 'rgba(241,239,233,.78)';
const SANS = '"Inter", system-ui, sans-serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
export const SAFE = { x0: 58, x1: 960, y0: 250, y1: 1440 };

export class Marks {
  constructor(cv, camera, W, H) {
    this.cv = cv; this.g = cv.getContext('2d'); this.cam = camera; this.W = W; this.H = H; this.texts = []; this.v = new THREE.Vector3();
  }
  scrim() { const g = this.g, gr = g.createLinearGradient(0, 1150, 0, 1500); gr.addColorStop(0, 'rgba(8,9,11,0)'); gr.addColorStop(1, 'rgba(8,9,11,.5)'); g.fillStyle = gr; g.fillRect(0, 1150, this.W, this.H - 1150); }
  begin() { this.texts = []; this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, this.W, this.H); this.g.globalAlpha = 1; }
  proj(p) { this.v.copy(p).project(this.cam); return [(this.v.x + 1) / 2 * this.W, (1 - this.v.y) / 2 * this.H, this.v.z]; }
  // 1 quando a superfície voltada para a câmera, 0 quando de costas
  facing(pos, nrm) {
    if (!nrm) return 1;
    const d = this.cam.position.clone().sub(pos).normalize().dot(nrm);
    return ss(clamp((d - .04) / .16));
  }
  fade(t, a, d = .3) { return ss(seg(t, a, a + d)); }

  // rótulo: ponto na peça, fio que cresce, texto que desliza 10 px; some antes das peças voltarem a se mexer.
  // O lado (direita ou esquerda) e a altura saem do próprio ponto, para o fio ficar curto e não cruzar os outros.
  label(t, o) {
    const { t0, t1, id, idx, name, spec, anchor } = o, g = this.g;
    const dl = eo(seg(t, t0, t0 + .4)), tx = this.fade(t, t0 + .2, .32), out = 1 - this.fade(t, t1 - .3, .3);
    if (dl <= 0 || out <= 0) return;
    const { pos, nrm } = anchor(); const vis = this.facing(pos, nrm);
    const [ax, ay] = this.proj(pos);
    g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    g.font = `500 34px ${SANS}`; const wN = g.measureText(name).width; g.font = `500 24px ${MONO}`; const wI = g.measureText(idx).width;
    g.font = `400 24px ${MONO}`; const wS = spec ? g.measureText(spec).width : 0;
    const w = wI + 16 + Math.max(wN, wS), pw = w + 28;
    const right = o.side ? o.side === 'r' : ax < 520;
    const px = Math.max(SAFE.x0, Math.min(SAFE.x1 - pw, right ? ax + 70 : ax - 70 - pw));   // sempre dentro de x 58–960
    const ly = clamp(ay + (o.dy ?? -80), 330, 1230), lx = px + 14, ph = spec ? 96 : 60;
    const a0 = out * vis;
    g.globalAlpha = a0;
    g.fillStyle = INK; g.beginPath(); g.arc(ax, ay, 4, 0, 7); g.fill();
    g.strokeStyle = 'rgba(241,239,233,.38)'; g.lineWidth = 1.2; g.beginPath(); g.arc(ax, ay, 4 + 7 * dl, 0, 7); g.stroke();
    const ex = right ? px - 22 : px + pw + 22, ey = ly - 8 + 4, endX = right ? px : px + pw;
    const s1 = Math.hypot(ex - ax, ey - ay), s2 = Math.abs(endX - ex), len = (s1 + s2) * dl;
    g.strokeStyle = LINE; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay);
    if (len <= s1) g.lineTo(ax + (ex - ax) * len / s1, ay + (ey - ay) * len / s1); else { g.lineTo(ex, ey); g.lineTo(ex + Math.sign(endX - ex) * (len - s1), ey); }
    g.stroke();
    if (tx > 0) {
      const dx = (1 - tx) * 10 * (right ? 1 : -1); g.globalAlpha = a0 * tx;
      g.fillStyle = 'rgba(13,14,16,.70)'; this.round(px + dx, ly - 44, pw, ph, 8); g.fill();
      g.fillStyle = ACC; g.font = `500 24px ${MONO}`; g.fillText(idx, lx + dx, ly - 8);
      g.fillStyle = INK; g.font = `500 34px ${SANS}`; g.fillText(name, lx + wI + 16 + dx, ly);
      if (spec) { g.fillStyle = DIM; g.font = `400 24px ${MONO}`; g.fillText(spec, lx + wI + 16 + dx, ly + 34); }
      if (tx > .99 && out > .99 && vis > .99) this.texts.push({ id, text: name + (spec ? ' ' + spec : ''), x0: px, y0: ly - 44, x1: px + pw, y1: ly - 44 + ph });
    }
    g.restore();
  }
  round(x, y, w, h, r) { const g = this.g; g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // linha sobre a superfície de uma esfera: pontos [{pos, nrm}], só os trechos voltados para a câmera
  surfaceLine(pts, { color = INK, width = 2, alpha = 1, dash = null, phase = 0, grow = 1 } = {}) {
    const g = this.g; g.save(); g.strokeStyle = color; g.lineWidth = width; if (dash) { g.setLineDash(dash); g.lineDashOffset = -phase; }
    const n = Math.max(2, Math.floor(pts.length * grow)); let open = false;
    for (let i = 0; i < n; i++) {
      const p = pts[i], vis = this.facing(p.pos, p.nrm);
      if (vis < .5) { if (open) { g.stroke(); open = false; } continue; }
      const [x, y] = this.proj(p.pos);
      g.globalAlpha = alpha * vis;
      if (!open) { g.beginPath(); g.moveTo(x, y); open = true; } else g.lineTo(x, y);
    }
    if (open) g.stroke(); g.restore();
  }

  // cota em perspectiva entre dois pontos 3D, com traços de extremidade e placa escura sob o texto
  dimension(t, o) {
    const { t0, t1, A, B, text, sub, id, ext = [], flip = false, minLen = 0 } = o, g = this.g;
    const k = eo(seg(t, t0, t0 + .6)), out = 1 - this.fade(t, t1 - .3, .3); if (k <= 0 || out <= 0) return;
    const a = this.proj(A), b = this.proj(B); let mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    g.save(); g.globalAlpha = out; g.strokeStyle = ACC; g.fillStyle = ACC; g.lineWidth = 2;
    for (const [P, Q] of ext) { const p = this.proj(P), q = this.proj(Q); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k); g.stroke(); }
    g.beginPath(); g.moveTo(mx + (a[0] - mx) * k, my + (a[1] - my) * k); g.lineTo(mx + (b[0] - mx) * k, my + (b[1] - my) * k); g.stroke();
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const p of [a, b]) { g.save(); g.translate(p[0], p[1]); g.rotate(ang - Math.PI / 4); g.beginPath(); g.moveTo(-8 * k, 0); g.lineTo(8 * k, 0); g.stroke(); g.restore(); g.beginPath(); g.arc(p[0], p[1], 3 * k, 0, 7); g.fill(); }
    const tA = this.fade(t, t0 + .4, .3);
    if (tA > 0) {
      let ra = ang; if (ra > Math.PI / 2) ra -= Math.PI; if (ra < -Math.PI / 2) ra += Math.PI;
      g.save(); g.translate(mx, my); g.rotate(ra); g.globalAlpha = out * tA; g.textAlign = 'center'; g.font = `500 30px ${MONO}`;
      const w = Math.max(g.measureText(text).width, sub ? (g.font = `400 24px ${MONO}`, g.measureText(sub).width) : 0); g.font = `500 30px ${MONO}`;
      const dy = flip ? 52 : -16;
      g.fillStyle = 'rgba(13,14,16,.74)'; this.round(-w / 2 - 14, dy - 34 - (sub ? 34 : 0), w + 28, 46 + (sub ? 34 : 0), 8); g.fill();
      g.fillStyle = INK; g.fillText(text, 0, dy);
      if (sub) { g.font = `400 24px ${MONO}`; g.fillStyle = DIM; g.fillText(sub, 0, dy - 38); }
      g.restore();
      if (tA > .99 && out > .99) this.texts.push({ id, text: (sub ? sub + ' ' : '') + text, x0: mx - w / 2 - 14, y0: my - 90, x1: mx + w / 2 + 14, y1: my + 70 });
    }
    g.restore();
  }

  tag(t, o) {   // etiqueta fixa (ex.: "modelo esquemático")
    const { t0, t1, id, text, x, y } = o, g = this.g, a = Math.min(this.fade(t, t0, .4), 1 - this.fade(t, t1 - .4, .4)); if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.font = `400 22px ${MONO}`; const w = g.measureText(text).width;
    g.fillStyle = 'rgba(13,14,16,.6)'; this.round(x - 12, y - 28, w + 24, 42, 8); g.fill(); g.fillStyle = DIM; g.fillText(text, x, y); g.restore();
    if (a > .99) this.texts.push({ id, text, x0: x - 12, y0: y - 28, x1: x + w + 12, y1: y + 14 });
  }

  // legenda: faixa centrada, sem caixa, sombra suave; no máximo duas linhas
  subtitle(t, cues, hideAfter = 1e9) {
    const g = this.g; const out = [];
    for (const c of cues) {
      const t1 = Math.min(c.t1, hideAfter); if (t < c.t0 || t > t1) continue;
      const k = Math.min(this.fade(t, c.t0, .12), 1 - this.fade(t, t1 - .12, .12));
      g.save(); g.font = `500 38px ${SANS}`; g.textAlign = 'center'; g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 16; g.fillStyle = INK; g.globalAlpha = k;
      const lines = this.wrap(c.text, 880); if (lines.length > 2) throw Error('Legenda com mais de duas linhas: ' + c.id);
      const y = lines.length === 1 ? 1385 : 1345;
      lines.forEach((s, i) => g.fillText(s, 509, y + i * 50));
      let w = 0; for (const s of lines) w = Math.max(w, g.measureText(s).width);
      out.push({ id: c.id, lines, width: w, x0: 509 - w / 2, x1: 509 + w / 2, y0: y - 40, y1: y + (lines.length - 1) * 50 + 14, size: 38 });
      g.restore();
    }
    return out;
  }
  wrap(text, maxW) {
    const g = this.g; g.save(); g.font = `500 38px ${SANS}`; const words = text.split(' '); const lines = []; let cur = '';
    for (const w of words) { const test = cur ? cur + ' ' + w : w; if (g.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; }
    if (cur) lines.push(cur); g.restore();
    if (lines.length === 2) {   // balanceia: evita linha final de uma palavra
      const a = lines[0].split(' '), b = lines[1].split(' ');
      if (b.length === 1 && a.length > 2) { b.unshift(a.pop()); lines[0] = a.join(' '); lines[1] = b.join(' '); }
    }
    return lines;
  }
}
