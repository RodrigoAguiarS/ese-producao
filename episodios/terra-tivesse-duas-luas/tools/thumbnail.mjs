// Renderiza thumb/index.html (composição própria com o código do episódio) → thumbnail.jpg no formato do vídeo.
// Uso: node tools/thumbnail.mjs   (a partir da pasta do episódio ou com o caminho dela como argumento)
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';

const EP = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
let root = EP; while (!fs.existsSync(path.join(root, 'config/ambiente.local.json'))) root = path.dirname(root);
const ENV = JSON.parse(fs.readFileSync(path.join(root, 'config/ambiente.local.json'), 'utf8').replace(/^﻿/, ''));
const LIB = process.env.LEMO_OPUSCAR_HOME || ENV.lemo_root;
const M = JSON.parse(fs.readFileSync(path.join(EP, 'episode.json'), 'utf8'));
const { openDemo, closeServer } = await import(pathToFileURL(path.join(LIB, 'core/render/page.mjs')).href);
const w = M.params.width, h = M.params.height;
const { browser, page } = await openDemo(EP, { w, h, warnings: true });   // abre o episódio (servidor monta a pasta em /@film/)
await page.goto(page.url().replace(/index\.html.*$/, 'thumb/index.html'));
await page.waitForFunction('window.READY === true', null, { timeout: 60000 });
await page.screenshot({ path: path.join(EP, 'thumbnail.jpg'), type: 'jpeg', quality: 95 });
const meta = await page.evaluate(() => window.THUMB);
fs.writeFileSync(path.join(EP, 'validation/thumbnail-layout.json'), JSON.stringify({ width: w, height: h, ...meta }, null, 2));
await browser.close(); closeServer();
console.log('thumbnail.jpg', w + 'x' + h, JSON.stringify(meta.logo), meta.words.join(' '));
