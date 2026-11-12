// Verificações de página: determinismo (ordem direta e inversa), escala inteira x6 sem suavização, paleta indexada, legendas e vinheta.
// Gera validation/page-checks.json.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const P = process.cwd(), LIB = process.env.LEMO_OPUSCAR_HOME;
const { openDemo, closeServer } = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const { browser, page } = await openDemo(P, { w: 1080, h: 1920, warnings: true });
const times = [1.0, 3.0, 5.0, 7.5, 9.5, 12.5, 15.0, 17.5, 21.0, 23.0, 24.5, 27.0, 31.5, 34.5, 36.5, 40.5, 43.0, 46.0, 48.5, 51.5, 54.5, 58.0, 60.0, 62.5, 64.5, 67.0, 70.0, 74.0, 78.0, 80.5];
const det = await page.evaluate(async times => {
  const W = 1080, H = 1920, c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const x2 = c2.getContext('2d', { willReadFrequently: true });
  const game = document.querySelector('#game');
  const lay = [...document.querySelectorAll('canvas')].filter(c => c !== game && c !== c2);
  const grab = t => { render(t); x2.clearRect(0, 0, W, H); x2.drawImage(game, 0, 0); return { px: x2.getImageData(0, 0, W, H).data.slice(), layers: lay.map(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.slice()) }; };
  const first = {};
  for (const t of times) first[t] = grab(t);
  const out = [];
  for (const t of [...times].reverse()) {
    const b = grab(t), a = first[t]; let n = 0;
    for (let i = 0; i < a.px.length; i += 4) { if (a.px[i] !== b.px[i] || a.px[i + 1] !== b.px[i + 1] || a.px[i + 2] !== b.px[i + 2]) n++; }
    let layers_equal = true; a.layers.forEach((L, k) => { const M = b.layers[k]; for (let i = 0; i < L.length; i++) if (L[i] !== M[i]) { layers_equal = false; break; } });
    out.push({ t, differing_px: n, layers2d_identical: layers_equal, ok: n === 0 && layers_equal });
  }
  return out;
}, times);
// escala inteira x6 (blocos 6x6 uniformes) e paleta de 36 cores, medidos no canvas do jogo
const pal = ['#be4a2f', '#d77643', '#ead4aa', '#e4a672', '#b86f50', '#733e39', '#3e2731', '#a22633', '#e43b44', '#f77622', '#feae34', '#fee761', '#63c74d', '#3e8948', '#265c42', '#193c3e', '#124e89', '#0099db', '#2ce8f5', '#ffffff', '#c0cbdc', '#8b9bb4', '#5a6988', '#3a4466', '#262b44', '#181425', '#ff0044', '#68386c', '#b55088', '#f6757a', '#e8b796', '#c28569', '#c9475a', '#ffb0a8', '#1aa3c4', '#b4fbff'];
const px = await page.evaluate(async ({ times, pal }) => {
  const set = new Set(pal.map(h => (parseInt(h.slice(1, 3), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(5, 7), 16)));
  const game = document.querySelector('#game'), c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const x = c.getContext('2d', { willReadFrequently: true });
  const res = [];
  for (const t of times) {
    render(t); x.clearRect(0, 0, 1080, 1920); x.drawImage(game, 0, 0); const d = x.getImageData(0, 0, 1080, 1920).data;
    let badBlocks = 0, offPalette = 0, used = new Set();
    for (let by = 0; by < 320; by++) for (let bx = 0; bx < 180; bx++) {
      const i0 = ((by * 6) * 1080 + bx * 6) * 4, r = d[i0], g = d[i0 + 1], b = d[i0 + 2];
      used.add((r << 16) | (g << 8) | b); if (!set.has((r << 16) | (g << 8) | b)) offPalette++;
      let uniform = true; for (let k = 0; k < 6 && uniform; k++) for (let j = 0; j < 6; j++) { const i = (((by * 6 + k) * 1080) + bx * 6 + j) * 4; if (d[i] !== r || d[i + 1] !== g || d[i + 2] !== b) { uniform = false; break; } }
      if (!uniform) badBlocks++;
    }
    res.push({ t, blocks: 180 * 320, non_uniform_blocks: badBlocks, off_palette_blocks: offPalette, colors_used: used.size });
  }
  return res;
}, { times: times.filter(t => t < 82), pal });
const info = await page.evaluate(() => PAGE_INFO());
const result = { determinism: det, scale_and_palette: px, info };
fs.mkdirSync(path.join(P, 'validation'), { recursive: true });
fs.writeFileSync(path.join(P, 'validation/page-checks.json'), JSON.stringify(result, null, 2));
await browser.close(); closeServer();
const badPx = px.filter(x => x.non_uniform_blocks || x.off_palette_blocks);
if (!det.every(x => x.ok) || badPx.length) { console.error('Determinismo/escala/paleta fora do esperado', JSON.stringify([...det.filter(x => !x.ok), ...badPx])); process.exit(1); }
console.log(`Determinismo em ${det.length} quadros (ordem inversa): idêntico; ${px.length} quadros com blocos 6×6 uniformes e só cores da paleta (máx. ${Math.max(...px.map(x => x.colors_used))} cores).`);
