// Renderiza thumbnail.jpg (formato do vídeo) com recursos do episódio: quadro real da página (core/render/still.mjs) + thumbnail_v2.html.
// Não toca src/, vídeo, áudio, legendas nem mix. Uso: node tools/thumbnail.mjs [pasta do episódio]
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url'; import { execFileSync } from 'child_process';
import { createRequire } from 'module';
const EP = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
let root = EP; while (!fs.existsSync(path.join(root, 'config/ambiente.local.json'))) root = path.dirname(root);
const ENV = JSON.parse(fs.readFileSync(path.join(root, 'config/ambiente.local.json'), 'utf8').replace(/^﻿/, ''));
const LIB = process.env.LEMO_OPUSCAR_HOME || ENV.lemo_root;
const M = JSON.parse(fs.readFileSync(path.join(EP, 'episode.json'), 'utf8').replace(/^﻿/, ''));
const { chromium } = createRequire(path.join(LIB, 'package.json'))('playwright-core');
const R = f => import(pathToFileURL(path.join(LIB, 'core/render', f)).href);
const T = '15.2', w = M.params.width, h = M.params.height;
execFileSync(process.execPath, [path.join(LIB, 'core/render/still.mjs'), EP, T, '--size', `${w}x${h}`, '--prefix', 'thumb-base_', '--out', path.join(EP, 'stills')], { stdio: 'inherit' });
const { server, ROOT } = await R('page.mjs'), { pageURL } = await R('serve.mjs'), { EXE, ARGS } = await R('browser.mjs');
const { port } = await server(); const base = pageURL(ROOT, port, EP).replace(/index\.html$/, '');
const browser = await chromium.launch({ executablePath: EXE, args: ARGS });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
page.on('pageerror', e => { console.error('[pageerror]', e.message); process.exit(1); });
await page.goto(base + 'thumbnail_v2.html');
await page.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
await page.screenshot({ path: path.join(EP, 'thumbnail.jpg'), type: 'jpeg', quality: 95 });
const lay = await page.evaluate(() => window.LAYOUT);
fs.mkdirSync(path.join(EP, 'validation'), { recursive: true });
fs.writeFileSync(path.join(EP, 'validation/thumbnail-v2-layout.json'), JSON.stringify(lay, null, 2));
console.log('thumbnail.jpg', w + 'x' + h, JSON.stringify(lay.logo), lay.text.join(' / '));
await browser.close(); process.exit(0);
