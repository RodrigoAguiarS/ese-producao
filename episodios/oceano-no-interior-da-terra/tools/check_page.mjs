import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import crypto from 'node:crypto';
const P=process.cwd(),LIB=process.env.LEMO_OPUSCAR_HOME;
const {openDemo,closeServer}=await import(pathToFileURL(path.join(LIB,'core/render/page.mjs')).href);
const {browser,page}=await openDemo(P,{w:1080,h:1920,warnings:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const times=[2.4,10.4,18.7,27,35.2,42,48.7,55,62.5];let first={};
for(const t of times){await page.evaluate(t=>render(t),t);first[t]=sha(await page.screenshot({type:'png'}));}
let matches=[];for(const t of [...times].reverse()){await page.evaluate(t=>render(t),t);matches.push({t,sha256:first[t],ok:first[t]===sha(await page.screenshot({type:'png'}))});}
const info=await page.evaluate(()=>({fonts:['Bodoni Moda','Pinyon Script'].map(name=>({name,loaded:document.fonts.check(`400 50px "${name}"`)})),science:SCIENCE,outro:OUTRO_INFO,subtitles:SUBTITLE_METRICS}));
const result={determinism:matches,fonts:info.fonts,science:info.science,outro:info.outro,subtitles:info.subtitles};
fs.mkdirSync(path.join(P,'validation'),{recursive:true});fs.writeFileSync(path.join(P,'validation/page-checks.json'),JSON.stringify(result,null,2));
await browser.close();closeServer();
if(!matches.every(x=>x.ok)||!info.fonts.every(x=>x.loaded))process.exit(1);
console.log('Determinismo real em 9 frames e ordem inversa; fontes carregadas.');
