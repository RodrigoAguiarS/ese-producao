// Gera src/earth_curve.json: excentricidade final da órbita da Terra (heliocêntrica) depois de uma passagem de um buraco negro de 10 M☉ a 50 km/s,
// em função da maior aproximação ao Sol (q). Usa a mesma integração N-corpos de src/sim.js (plana, esquemática). Determinístico.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), LIB = process.env.LEMO_OPUSCAR_HOME;
const src = fs.readFileSync(path.join(here, '../src/sim.js'), 'utf8').replace("'/core/lib.js'", `'${pathToFileURL(path.join(LIB, 'core/lib.js')).href}'`);
const tmp = path.join(here, '../sources/_sim_tmp.mjs'); fs.mkdirSync(path.dirname(tmp), { recursive: true }); fs.writeFileSync(tmp, src);
const { runScenario } = await import(pathToFileURL(tmp).href);
const rows = [];
for (const b of [1.0, 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 23, 32, 45, 64]) {
  const D0 = Math.max(40, b * 6), tMax = 2 * D0 / 10.54 + 8;
  const r = runScenario({ b, mass: 10, v: 50, dir: -Math.PI / 2, D0, tMax, ds: tMax / 400, seed: 11, dt: 0.001 });
  const s = (r.nf - 1) * r.ds, el = r.elements(3, s), pe = r.peri();
  rows.push({ b, q: +pe.q.toFixed(3), e: +Math.min(el.e, 1.5).toFixed(4), a: el.a > 0 ? +el.a.toFixed(3) : null, open: el.e >= 1 || el.a <= 0 });
}
// resíduo angular heliocêntrico de Urano e Netuno (arcmin) na passagem distante (b = 300 UA) em relação ao mesmo sistema sem o intruso
{
  const base = { b: 300, mass: 10, v: 50, dir: -Math.PI / 2, D0: 1500, tMax: 320, ds: 0.5, seed: 11, dt: 0.002 };
  const A = runScenario(base), B = runScenario({ ...base, mass: 1e-9 }), res = [];
  for (let s = 0; s <= 320; s += 4) {
    const row = [s];
    for (const i of [7, 8]) { const a = A.helio(i, s), b = B.helio(i, s); let d = Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]); d = Math.atan2(Math.sin(d), Math.cos(d)); row.push(+(d * 10800 / Math.PI).toFixed(3)); }
    res.push(row);
  }
  fs.writeFileSync(path.join(here, '../src/resid_a.json'), JSON.stringify({ note: 'Desvio angular heliocêntrico [t anos, Urano, Netuno] em arcmin: passagem distante (b=300 UA, q~297 UA) menos o sistema sem o intruso. Esquema ilustrativo.', rows: res }));
}
fs.writeFileSync(path.join(here, '../src/earth_curve.json'), JSON.stringify({ note: 'Excentricidade final da Terra versus periélio do buraco negro (M=10 M☉, v=50 km/s, plano único, seed 11). Esquema ilustrativo.', rows }, null, 1));
fs.unlinkSync(tmp);
console.log(rows.map(r => `q=${r.q} e=${r.e}${r.open ? ' aberta' : ''}`).join('\n'));
