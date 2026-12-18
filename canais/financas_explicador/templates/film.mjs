const response = await fetch('film-data.json');
if (!response.ok) throw new Error('film-data.json indisponível');
const data = await response.json();
const { timeline: TL, visual: V, captions: C } = data;
const canvas = document.getElementById('film');
const g = canvas.getContext('2d', { alpha: false });
const W = 1080, H = 1920, LEFT = 84, RIGHT = 900, CENTER = (LEFT + RIGHT) / 2;
const FONT = 'Arial, sans-serif';
let boxes = [];
const clamp = x => Math.max(0, Math.min(1, x));
const ease = x => 1 - Math.pow(1 - clamp(x), 3);
const money = value => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(value);

function font(size, weight = 600) { g.font = weight + ' ' + size + 'px ' + FONT; }
function text(value, x, y, size, color = V.foreground, align = 'left', id = null, weight = 600) {
  value = String(value);
  font(size, weight);
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillStyle = color;
  g.fillText(value, x, y);
  if (id) {
    const width = g.measureText(value).width;
    const x0 = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
    boxes.push({ id, text: value, x0, y0: y - size, x1: x0 + width, y1: y + size * .2 });
  }
}
function wrap(value, size, width) {
  font(size);
  const rows = [];
  let row = '';
  for (const word of String(value).split(/\s+/)) {
    const candidate = row ? row + ' ' + word : word;
    if (g.measureText(candidate).width > width && row) {
      rows.push(row);
      row = word;
    } else row = candidate;
  }
  if (row) rows.push(row);
  return rows;
}
function paragraph(value, x, y, size, width, color, id, center = false) {
  const rows = wrap(value, size, width);
  rows.forEach((row, i) => text(row, x, y + i * size * 1.2, size, color,
    center ? 'center' : 'left', id + ':' + i));
  return rows.length * size * 1.2;
}
function roundRect(x, y, width, height, radius, fill) {
  g.beginPath();
  g.roundRect(x, y, width, height, radius);
  g.fillStyle = fill;
  g.fill();
}
function line(x0, y0, x1, y1, color, width = 2) {
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.lineWidth = width;
  g.strokeStyle = color;
  g.stroke();
}
function heading(scene, t) {
  const item = scene.visual;
  const elapsed = t - scene.t0;
  const u = ease(elapsed / .42);
  g.save();
  g.globalAlpha = clamp(elapsed / .18);
  if (item.title) paragraph(item.title, LEFT, 540 + 12 * (1 - u), 64, RIGHT - LEFT,
    V.foreground, scene.id + ':heading');
  g.restore();
}
function barChart(scene, t) {
  const item = scene.visual;
  const values = item.data.map(d => d.value);
  const low = Math.min(0, ...values), high = Math.max(0, ...values);
  const range = high - low || 1;
  const x0 = 360, span = 420, zero = x0 + (0 - low) / range * span;
  const progress = ease((t - scene.t0 - .12) / 1.1);
  const step = Math.min(125, 570 / item.data.length);
  item.data.forEach((point, i) => {
    const y = 720 + i * step;
    paragraph(point.label, LEFT, y + 30, 32, 254, '#B9B8B4', scene.id + ':label:' + i);
    const end = x0 + (point.value - low) / range * span;
    const extent = (end - zero) * progress;
    roundRect(Math.min(zero, zero + extent), y + 2, Math.max(1, Math.abs(extent)), 44, 7,
      i === item.data.length - 1 ? V.accent : '#786947');
    const value = item.unit === 'R$' ? 'R$ ' + money(point.value)
      : money(point.value) + (item.unit === '%' ? '%' : ' ' + item.unit);
    text(value, RIGHT, y + 83, 36,
      V.foreground, 'right', scene.id + ':value:' + i);
  });
  const y1 = 720 + (item.data.length - 1) * step + 48;
  line(zero, 708, zero, y1, '#393B43');
}
function lineChart(scene, t) {
  const item = scene.visual;
  const points = item.data;
  const min = Math.min(0, ...points.map(p => p.value));
  const max = Math.max(1, ...points.map(p => p.value));
  const x0 = 150, y0 = 1080, width = 660, height = 330;
  const progress = ease((t - scene.t0 - .1) / 1.3);
  text(item.unit, LEFT, 690, 30, '#B9B8B4', 'left', scene.id + ':unit');
  for (let i = 0; i <= 3; i++) line(x0, y0 - height * i / 3, x0 + width, y0 - height * i / 3, '#272A31');
  const xy = points.map((p, i) => [x0 + width * i / (points.length - 1), y0 - (p.value - min) / (max - min) * height]);
  g.save();
  g.beginPath();
  g.rect(x0 - 14, y0 - height - 14, (width + 28) * progress, height + 28);
  g.clip();
  g.beginPath();
  xy.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.strokeStyle = V.accent;
  g.lineWidth = 7;
  g.stroke();
  xy.forEach(([x, y]) => {
    g.beginPath();
    g.arc(x, y, 9, 0, Math.PI * 2);
    g.fillStyle = V.accent;
    g.fill();
  });
  g.restore();
  points.forEach((point, i) => {
    const [x, y] = xy[i];
    text(money(point.value), x, Math.max(700, y - 24), 30, V.foreground, 'center', scene.id + ':value:' + i);
    text(point.label, x, y0 + 54, 28, '#B9B8B4', 'center', scene.id + ':label:' + i);
  });
}
function diagram(scene, t) {
  const item = scene.visual;
  const nodes = item.data.length ? item.data : [{ label: 'Capital' }, { label: 'Juros' }, { label: 'Novo saldo' }];
  const progress = ease((t - scene.t0) / .75);
  nodes.forEach((node, i) => {
    const cols = Math.min(3, nodes.length);
    const x = 216 + (i % cols) * 270, y = 830 + Math.floor(i / cols) * 230;
    if (i % cols) line(x - 186, y - 5, x - 80, y - 5, '#786947', 4);
    g.beginPath();
    g.arc(x, y, 72 * (.85 + .15 * progress), 0, Math.PI * 2);
    g.fillStyle = i === nodes.length - 1 ? V.accent : '#292A2F';
    g.fill();
    text(String(i + 1), x, y + 19, 54, i === nodes.length - 1 ? V.background : V.foreground, 'center');
    const rows = wrap(node.label, 32, 240);
    rows.forEach((row, j) => text(row, x, y + 124 + j * 39, 32, V.foreground, 'center',
      scene.id + ':node:' + i + ':' + j));
  });
}
function animatedText(scene, t) {
  const item = scene.visual;
  const u = ease((t - scene.t0) / .65);
  if (item.data.length) {
    item.data.forEach((point, i) => {
      const y = 790 + i * 100;
      roundRect(LEFT, y - 37, 8, 44, 4, V.accent);
      text(point.label, LEFT + 34 + (1 - u) * 12, y, 44, V.foreground, 'left', scene.id + ':item:' + i);
    });
  } else {
    line(LEFT, 840, LEFT + (RIGHT - LEFT) * u, 840, V.accent, 9);
  }
}
function subtitleState(t) {
  const cue = TL.cues.find(cue => t >= cue.t0 && t < cue.t1);
  if (!cue) return null;
  const active = cue.words.findIndex(word => t >= word.start && t < word.end);
  return { id: cue.id, words: cue.words.map(w => w.word), active };
}
function subtitles(t) {
  const state = subtitleState(t);
  if (!state) return;
  let size = 62, rows;
  for (;;) {
    font(size, 700);
    rows = [[]];
    state.words.forEach((word, index) => {
      const row = rows[rows.length - 1];
      const width = row.reduce((sum, p) => sum + g.measureText(p.word).width + 20, 0);
      if (row.length && width + g.measureText(word).width > RIGHT - LEFT) rows.push([]);
      rows[rows.length - 1].push({ word, index });
    });
    if (rows.length <= 2 || size <= 42) break;
    size -= 2;
  }
  if (rows.length > 2) throw new Error('Bloco de legenda não cabe na área segura');
  const height = rows.length * (size + 22) + 32;
  const y0 = 1500 - height;
  roundRect(LEFT - 20, y0, RIGHT - LEFT + 40, height, 18, 'rgba(5,6,9,.88)');
  rows.forEach((row, r) => {
    font(size, 700);
    const width = row.reduce((sum, p) => sum + g.measureText(p.word).width, 0) + (row.length - 1) * 20;
    let x = CENTER - width / 2;
    const y = y0 + 24 + size + r * (size + 22);
    row.forEach(part => {
      const w = g.measureText(part.word).width;
      if (part.index === state.active) roundRect(x - 7, y - size - 3, w + 14, size + 15, 8, C.active_word_color);
      text(part.word, x, y, size, part.index === state.active ? V.background : C.text_color,
        'left', null, 700);
      x += w + 20;
    });
  });
}
function render(t) {
  if (!Number.isFinite(t)) throw new Error('Tempo inválido');
  boxes = [];
  g.globalAlpha = 1;
  g.fillStyle = V.background;
  g.fillRect(0, 0, W, H);
  const gradient = g.createRadialGradient(230, 680, 40, 230, 680, 1000);
  gradient.addColorStop(0, '#191B22');
  gradient.addColorStop(1, V.background);
  g.fillStyle = gradient;
  g.fillRect(0, 0, W, H);
  paragraph(data.title, LEFT, 290, 40, RIGHT - LEFT, '#B9B8B4', 'topic');
  line(LEFT, 390, RIGHT, 390, '#34322C');
  const scene = TL.scenes.find(s => t >= s.t0 && t < s.t1) || TL.scenes[TL.scenes.length - 1];
  heading(scene, t);
  if (scene.visual.type === 'bar_chart' || scene.visual.type === 'comparison') barChart(scene, t);
  else if (scene.visual.type === 'line_chart') lineChart(scene, t);
  else if (scene.visual.type === 'simple_diagram') diagram(scene, t);
  else animatedText(scene, t);
  if (scene.visual.caption) paragraph(scene.visual.caption, LEFT, 1200, 30, RIGHT - LEFT,
    '#B9B8B4', scene.id + ':caption');
  if (scene.visual.illustrative) text('EXEMPLO HIPOTÉTICO', LEFT, 1282, 27, V.accent, 'left', scene.id + ':example');
  subtitles(t);
}

await document.fonts.ready;
window.DUR = TL.duration;
window.render = render;
window.TEXTS = () => boxes;
window.SUBTITLE_STATE = subtitleState;
window.FILM_CONTRACT = { channel: 'financas_explicador', logo: false, openingSting: false, burnIn: true };
render(0);
window.READY = true;
