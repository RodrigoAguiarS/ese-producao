// Read only: exposes drawing tools from this episode, without executing its movie.
const fs=require('fs'),path=require('path');
module.exports=ep=>{
 const source=fs.readFileSync(path.join(ep,'src/main.js'),'utf8');
 const names=['rect','stroke','ellipse','lamp','C','disc','earthPlate','satellite'];
 function extract(name){
  const start=source.indexOf('function '+name+'(');if(start<0)throw Error(name);
  let k=source.indexOf('{',start),depth=1,j=k+1;
  for(;depth&&j<source.length;j++){if(source[j]==='{')depth++;else if(source[j]==='}')depth--;}
  return source.slice(start,j);
 }
 // rect is an arrow function in the original; all remaining functions are verbatim.
 const rect="const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};";
 return `import {canvas,cel,poly,line} from '/episode/src/cel.js';
 const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
 let g,e;const coast=await(await fetch('/episode/src/coastlines.geojson')).json();
 export function context(a,b){g=a;e=b;}
 ${rect}\n${names.filter(n=>n!=='rect').map(extract).join('\n')}
 export {earthPlate,satellite};`;
};
