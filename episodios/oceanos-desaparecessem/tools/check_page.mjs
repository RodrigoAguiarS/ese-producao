// Verificações de página: determinismo (ordem direta e inversa), fontes, legendas, mapa, vinheta. Gera validation/page-checks.json.
// Determinismo: as camadas 2D (marcas, vinheta) devem ser idênticas bit a bit; a camada WebGL pode variar ±1/255 em pouquíssimos
// pixels por arredondamento da GPU (medido e registrado); o estado visual em si é função pura de t.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const P = process.cwd(), LIB = process.env.LEMO_OPUSCAR_HOME;
const { openDemo, closeServer } = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const { browser, page } = await openDemo(P, { w: 1080, h: 1920, warnings: true });
const times = [1.0, 2.4, 5.0, 11.0, 18.8, 26.0, 34.0, 41.5, 46.4, 50.2, 54.5, 62.5];
const det = await page.evaluate(async times => {
  const W = 1080, H = 1920, c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const x2 = c2.getContext('2d', { willReadFrequently: true });
  const canv = [...document.querySelectorAll('canvas')].filter(c => c !== c2);
  const gl = document.querySelector('#gl');
  const lay = canv.filter(c => c !== gl);
  const grab = t => { render(t); x2.clearRect(0, 0, W, H); x2.drawImage(gl, 0, 0); return { px: x2.getImageData(0, 0, W, H).data.slice(), layers: lay.map(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.slice()) }; };
  for (let i = 0; i < 10; i++) { render(1.0); for (const c of lay) c.getContext('2d').getImageData(0, 0, 4, 4); }   // aquece as leituras: o Chrome troca a tela 2D de GPU para software após várias leituras, o que muda o antialiasing do texto
  const first = {};
  for (const t of times) first[t] = grab(t);
  const out = [];
  for (const t of [...times].reverse()) {
    const b = grab(t), a = first[t]; let n = 0, mx = 0;
    for (let i = 0; i < a.px.length; i += 4) { const d = Math.max(Math.abs(a.px[i] - b.px[i]), Math.abs(a.px[i + 1] - b.px[i + 1]), Math.abs(a.px[i + 2] - b.px[i + 2])); if (d) { n++; if (d > mx) mx = d; } }
    let layers_equal = true; a.layers.forEach((L, k) => { const M = b.layers[k]; for (let i = 0; i < L.length; i++) if (L[i] !== M[i]) { layers_equal = false; break; } });
    out.push({ t, gl_differing_px: n, gl_differing_fraction: n / (W * H), gl_max_diff: mx, layers2d_identical: layers_equal, ok: layers_equal && mx <= 2 && n / (W * H) < .001 });
  }
  return out;
}, times);
const info = await page.evaluate(() => ({
  fonts: ['Inter', 'JetBrains Mono'].map(name => ({ name, loaded: document.fonts.check(`500 30px "${name}"`) })),
  science: SCIENCE, outro: OUTRO_INFO, subtitles: SUBTITLE_METRICS,
  map: (() => { const m = MAPCHECK(); return { min: m.min, max: m.max }; })(),
  webgl: (() => { const c = document.createElement('canvas'), g = c.getContext('webgl2'); const e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a'; })()
}));
const result = { determinism: det, determinism_note: 'WebGL pode variar ±1/255 em < 0,1 % dos pixels entre repetições (arredondamento da GPU); camadas 2D idênticas.', fonts: info.fonts, science: info.science, outro: info.outro, subtitles: info.subtitles, map: info.map, webgl: info.webgl };
fs.mkdirSync(path.join(P, 'validation'), { recursive: true });
fs.writeFileSync(path.join(P, 'validation/page-checks.json'), JSON.stringify(result, null, 2));
await browser.close(); closeServer();
if (!det.every(x => x.ok) || !info.fonts.every(x => x.loaded)) { console.error('Determinismo fora da tolerância ou fonte ausente', JSON.stringify(det.filter(x => !x.ok))); process.exit(1); }
const worst = Math.max(...det.map(x => x.gl_max_diff)), fr = Math.max(...det.map(x => x.gl_differing_fraction));
console.log(`Determinismo em ${det.length} quadros e ordem inversa: 2D idêntico; WebGL com diferença máx. ${worst}/255 em até ${(fr * 100).toFixed(4)} % dos pixels; centro do mapa entre ${info.map.min.toFixed(1)}° e ${info.map.max.toFixed(1)}°.`);
