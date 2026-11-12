import fs from 'node:fs';import path from 'node:path';import{pathToFileURL}from'node:url';
const P=process.cwd(),LIB=process.env.LEMO_OPUSCAR_HOME;
const{openDemo,closeServer}=await import(pathToFileURL(path.join(LIB,'core/render/page.mjs')).href);
const{page,browser}=await openDemo(P,{w:1080,h:1920,warnings:true});
const result=await page.evaluate(()=>{
 const info=PAGE_INFO(),times=[0,2,6,9,12,16,19,23,26,29,32,34.4,37,40,44,46,50.8,53,54,56,60,61.7,63.95];
 const game=document.querySelector('#game'),ctx=game.getContext('2d',{willReadFrequently:true});
 const layers=[...document.querySelectorAll('canvas')].filter(c=>c!==game);
 const grab=t=>{render(t);return[ctx.getImageData(0,0,1080,1920).data.slice(),...layers.map(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.slice())];};
 const first=new Map(times.map(t=>[t,grab(t)]));
 const determinism=[...times].reverse().map(t=>{const a=first.get(t),b=grab(t);let diffs=0;for(let k=0;k<a.length;k++)for(let j=0;j<a[k].length;j++)if(a[k][j]!==b[k][j])diffs++;return{t,diffs,ok:diffs===0};});
 const palette=new Set(info.palette.map(h=>parseInt(h.slice(1),16)));
 const scale_and_palette=times.filter(t=>t<61).map(t=>{
  render(t);let d=ctx.getImageData(0,0,1080,1920).data,non_uniform_blocks=0,off_palette_blocks=0,colors=new Set();
  for(let y=0;y<320;y++)for(let x=0;x<180;x++){
   const i=(y*6*1080+x*6)*4,r=d[i],g=d[i+1],b=d[i+2],v=r*65536+g*256+b;colors.add(v);if(!palette.has(v))off_palette_blocks++;
   let ok=true;for(let yy=0;yy<6;yy++)for(let xx=0;xx<6;xx++){let j=((y*6+yy)*1080+x*6+xx)*4;if(d[j]!==r||d[j+1]!==g||d[j+2]!==b)ok=false;}if(!ok)non_uniform_blocks++;
  }return{t,non_uniform_blocks,off_palette_blocks,colors_used:colors.size};
 });
 return{info,determinism,scale_and_palette};
});
fs.writeFileSync(path.join(P,'validation/page-checks.json'),JSON.stringify(result,null,2));
await browser.close();closeServer();
if(result.determinism.some(x=>!x.ok)||result.scale_and_palette.some(x=>x.non_uniform_blocks||x.off_palette_blocks))process.exit(1);
console.log('Determinismo, paleta e blocos ×6 conferidos em',result.determinism.length,'tempos.');
