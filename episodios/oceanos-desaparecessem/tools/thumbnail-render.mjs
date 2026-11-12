import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const P=process.cwd(),LIB=process.env.LEMO_OPUSCAR_HOME;
const {openDemo,closeServer}=await import(pathToFileURL(path.join(LIB,'core/render/page.mjs')).href);
const {browser,page}=await openDemo(P,{w:1080,h:1920});
try{
 await page.goto(new URL('thumbnail.html',page.url()).href);
 await page.waitForFunction(()=>window.READY===true);
 await page.evaluate(()=>render());
 await page.screenshot({path:path.join(P,'validation/thumbnail-render.png')});
 fs.writeFileSync(path.join(P,'validation/thumbnail-layout.json'),JSON.stringify(await page.evaluate(()=>THUMBNAIL),null,2));
}finally{await browser.close();closeServer();}
