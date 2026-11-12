// Cor protegida medida no framebuffer (índices, não cores do JPEG): em cada instante pedido, lista os pixels com índices 38–41 e,
// no geral noturno final, confere que todos estão na brasa de Ignira (posição devolvida pela página). Uso: node goldcheck.mjs <lib> <episódio> t1 t2 ...
const [lib, dir, ...ts] = process.argv.slice(2);
import { pathToFileURL } from 'url'; import path from 'path';
const { openDemo, closeServer } = await import(pathToFileURL(path.join(lib, 'core/render/page.mjs')).href);
const { browser, page } = await openDemo(dir, { w: 1080, h: 1920 });
const out = [];
for (const t of ts.map(Number)) { const r = await page.evaluate(t => { window.render(t); return { gold: window.GOLDPX(), ember: window.EMBER }; }, t); out.push({ t, count: r.gold.length, ember: r.ember, sample: r.gold.slice(0, 12), bbox: r.gold.length ? [Math.min(...r.gold.map(p => p[0])), Math.min(...r.gold.map(p => p[1])), Math.max(...r.gold.map(p => p[0])), Math.max(...r.gold.map(p => p[1]))] : null }); }
console.log(JSON.stringify(out)); await browser.close(); closeServer();
