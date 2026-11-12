// Verificações de página: determinismo (ordem direta e inversa), fontes, notas/legendas, margens laterais dos textos, vinheta.
// A página é toda Canvas 2D: espera-se igualdade exata entre repetições; a tolerância (≤ 2/255 em < 0,1 % dos pixels) cobre só arredondamento do rasterizador.
// Gera validation/page-checks.json.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const P = process.cwd(), LIB = process.env.LEMO_OPUSCAR_HOME;
const { openDemo, closeServer } = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const { browser, page } = await openDemo(P, { w: 1080, h: 1920, warnings: true });
const times = [1.0, 2.4, 6.7, 9.6, 14.5, 20.5, 27.0, 33.0, 35.5, 40.0, 44.5, 50.0, 52.9, 55.0, 59.0, 62.5];
const det = await page.evaluate(async times => {
  const W = 1080, H = 1920, tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const x2 = tmp.getContext('2d', { willReadFrequently: true });
  const canv = [...document.querySelectorAll('canvas')].filter(c => c !== tmp);
  const grab = t => { render(t); x2.clearRect(0, 0, W, H); for (const c of canv) x2.drawImage(c, 0, 0); return x2.getImageData(0, 0, W, H).data.slice(); };
  for (let i = 0; i < 3; i++) grab(1.0);
  const first = {}; for (const t of times) first[t] = grab(t);
  const out = [];
  for (const t of [...times].reverse()) {
    const b = grab(t), a = first[t]; let n = 0, mx = 0;
    for (let i = 0; i < a.length; i += 4) { const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])); if (d) { n++; if (d > mx) mx = d; } }
    out.push({ t, differing_px: n, differing_fraction: n / (W * H), max_diff: mx, ok: mx <= 2 && n / (W * H) < .001 });
  }
  return out;
}, times);
// margens laterais dos textos reportados (≥ 58 px) de 0 a 56,5 s (planos de leitura; o plano geral final mostra a prancha inteira em escala reduzida, sem leitura prevista)
const margins = await page.evaluate(() => {
  const bad = [], seen = new Map(); let n = 0;
  for (let t = 0; t < 56.5; t += .25) for (const x of TEXTS(t)) {
    if (x.id.startsWith('ese-outro')) continue;
    n++; const m = Math.min(x.x0, 1080 - x.x1);
    if (m < 58) { const k = x.id; if (!seen.has(k)) seen.set(k, { id: x.id, text: x.text.slice(0, 40), t, margin: Math.round(m) }); }
  }
  return { checked: n, violations: [...seen.values()] };
});
const info = await page.evaluate(() => ({
  fonts: ['Architects', 'B612'].map(name => ({ name, loaded: document.fonts.check(`400 30px "${name}"`) })),
  science: SCIENCE, outro: OUTRO_INFO, subtitles: SUBTITLE_METRICS, sim: SIMINFO,
  renderer: 'Canvas 2D (sem WebGL)'
}));
const result = { determinism: det, determinism_note: 'Canvas 2D: espera-se igualdade exata; tolerância ≤ 2/255 em < 0,1 % dos pixels.', text_margins: margins, fonts: info.fonts, science: info.science, outro: info.outro, subtitles: info.subtitles, sim: info.sim, renderer: info.renderer };
fs.mkdirSync(path.join(P, 'validation'), { recursive: true });
fs.writeFileSync(path.join(P, 'validation/page-checks.json'), JSON.stringify(result, null, 2));
await browser.close(); closeServer();
if (!det.every(x => x.ok) || !info.fonts.every(x => x.loaded)) { console.error('Determinismo fora da tolerância ou fonte ausente', JSON.stringify(det.filter(x => !x.ok))); process.exit(1); }
console.log(`Determinismo em ${det.length} quadros e ordem inversa: diferença máx. ${Math.max(...det.map(x => x.max_diff))}/255 em até ${(Math.max(...det.map(x => x.differing_fraction)) * 100).toFixed(4)} % dos pixels; ${margins.checked} textos conferidos, ${margins.violations.length} com margem < 58 px.`);
