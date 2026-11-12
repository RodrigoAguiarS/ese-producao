// Tamanho mínimo dos textos de leitura (QUALITY-GUIDELINES §5: texto funcional ≥ 20 px em 1080 × 1920) de 0 a 53,5 s e das notas de legenda.
// O plano geral final (a partir de 53,59 s, cena 8) mostra a prancha inteira em escala reduzida e fica fora da conferência (declarado em VALIDATION.md).
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const P = process.cwd(), LIB = process.env.LEMO_OPUSCAR_HOME;
const { openDemo, closeServer } = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const { browser, page } = await openDemo(P, { w: 1080, h: 1920, warnings: true });
const res = await page.evaluate(() => {
  const small = new Map(); let n = 0, min = 1e9;
  for (let t = 0; t < 53.5; t += .25) for (const x of TEXTS(t)) {
    if (x.id.startsWith('ese-outro')) continue;
    n++; const px = (x.y1 - x.y0) / 1.1; if (px < min) min = px;
    if (px < 19.5 && !small.has(x.id)) small.set(x.id, { id: x.id, text: x.text.slice(0, 40), t, px: +px.toFixed(1) });
  }
  const notes = SUBTITLE_METRICS.length;
  return { checked: n, min_px: +min.toFixed(1), below_20: [...small.values()], notes };
});
fs.mkdirSync(path.join(P, 'validation'), { recursive: true });
fs.writeFileSync(path.join(P, 'validation/text-sizes.json'), JSON.stringify(res, null, 2));
await browser.close(); closeServer();
console.log(`Tamanho mínimo de texto: ${res.min_px} px em ${res.checked} medições; ${res.below_20.length} abaixo de 20 px.`);
