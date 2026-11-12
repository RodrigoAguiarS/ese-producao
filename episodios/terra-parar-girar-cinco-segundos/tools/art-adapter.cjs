// Expose only this episode's drawing functions; never execute its movie timeline.
const fs=require('fs'),path=require('path');
module.exports=ep=>{
 const src=fs.readFileSync(path.join(ep,'film.js'),'utf8');
 let body=src.slice(src.indexOf('function text('),src.indexOf('function subtitle('));
 // The original readout is suppressed so the new title and data each have a clear place.
 const a=body.indexOf('function readout('),b=body.indexOf('function globe(',a);
 body=body.slice(0,a)+'function readout(){}\n'+body.slice(b);
 body=body.replace('scale:86,cx:540,cy:1145','scale:82,cx:540,cy:1160');
 return `const W=1080,H=1920,TAU=Math.PI*2,ice='#8cddf5',hot='#effaff',amber='#edb168';
 const coast=await(await fetch('/episode/coastlines.geojson')).json();
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,x)=>a+(b-a)*x,hash=n=>{let x=Math.sin(n*127.1+17.7)*43758.5453;return x-Math.floor(x)};
 let c,now=37,sc=4,u=5.3,p=.65,cam={yaw:.3,pitch:.4,scale:80,cx:540,cy:1060};
 ${body}
 export function context(ctx){c=ctx;}
 export function coastView(){ocean();}
 export function globeView(){globe(37,-1);}
 export {pad,plate,line,text};`;
};
