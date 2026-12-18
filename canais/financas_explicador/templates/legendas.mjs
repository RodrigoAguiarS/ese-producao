// Legendas do canal financas_explicador: blocos de 3–4 palavras, palavra ativa destacada.
// Copiado para src/legendas.mjs do episódio pela etapa film-data. A página do episódio
// (estilo do Lemo, escrita para cada vídeo) só chama estas funções; cores e limites vêm de
// config/legendas.json e config/visual.json, via film-data.json.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export function subtitleState(timeline, t) {
  const cue = timeline.cues.find(item => t >= item.t0 && t < item.t1);
  if (!cue) return null;
  const active = cue.words.findIndex(word => t >= word.start && t < word.end);
  return { id: cue.id, words: cue.words.map(word => word.word), active };
}

function roundRect(g, x, y, w, h, r, fill) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
}

// g: contexto 2D do canvas da página; data: conteúdo de film-data.json; t: segundos.
export function drawSubtitles(g, data, t, family = 'Arial, sans-serif') {
  const state = subtitleState(data.timeline, t);
  if (!state) return null;
  const colors = data.captions;
  const area = data.visual.safe_area;
  const width = data.timeline.width || 1080, height = data.timeline.height || 1920;
  const left = area.left, right = width - area.right;
  const set = size => { g.font = '700 ' + size + 'px ' + family; };
  let size = 62, rows;
  for (;;) {
    set(size);
    rows = [[]];
    state.words.forEach((word, index) => {
      const row = rows[rows.length - 1];
      const used = row.reduce((sum, part) => sum + g.measureText(part.word).width + 20, 0);
      if (row.length && used + g.measureText(word).width > right - left) rows.push([]);
      rows[rows.length - 1].push({ word, index });
    });
    if (rows.length <= 2 || size <= 42) break;
    size -= 2;
  }
  if (rows.length > 2) throw new Error('Bloco de legenda não cabe na área segura');
  const box = rows.length * (size + 22) + 32;
  const bottom = height - area.bottom;
  const y0 = clamp(bottom - box, 0, height);
  roundRect(g, left - 20, y0, right - left + 40, box, 18, 'rgba(5,6,9,.88)');
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  rows.forEach((row, r) => {
    set(size);
    const total = row.reduce((sum, part) => sum + g.measureText(part.word).width, 0) + (row.length - 1) * 20;
    let x = (left + right) / 2 - total / 2;
    const y = y0 + 24 + size + r * (size + 22);
    row.forEach(part => {
      const w = g.measureText(part.word).width;
      const active = part.index === state.active;
      if (active) roundRect(g, x - 7, y - size - 3, w + 14, size + 15, 8, colors.active_word_color);
      g.fillStyle = active ? colors.background_active_text || '#101116' : colors.text_color;
      g.fillText(part.word, x, y);
      x += w + 20;
    });
  });
  return state;
}
