import {FB,hash,bayer} from '/styles/pixel-rpg/demo/px.js';
import {text as baseText,glyphW} from '/styles/pixel-rpg/demo/font.js';
export {hash,bayer};
export async function makeRPG(P){
const NW=180,NH=320;const fb=new FB(NW,NH);let texts=[];
const A={};for(const name of ['portraits','fio','actors/nilo','actors/iara','actors/bren','actors/ada']){const b=await(await fetch('assets/identity/'+name+'.px')).arrayBuffer(),v=new DataView(b),w=v.getUint16(0,true),h=v.getUint16(2,true);A[name]={w,h,d:new Uint8Array(b,4),get(x,y){return x>=0&&y>=0&&x<w&&y<h?this.d[(y|0)*w+(x|0)]:255;}};}
const clip=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease=x=>{x=clip(x,0,1);return x*x*(3-2*x);};
const norm=c=>c.normalize('NFD')[0];
const tw=(s,sc=1)=>Array.from(s).reduce((n,c)=>n+(glyphW(norm(c))+1)*sc,0)-sc;
function txt(s,x,y,c=15,sc=1,id=null){
 x=Math.round(x);y=Math.round(y);const first=x;
 for(const ch of s){const dec=ch.normalize('NFD'),base=dec[0];baseText(fb,base,x,y,c,1,sc);
  if(dec.length>1){const cx=x+Math.floor(glyphW(base)*sc/2);if(dec[1]=='\u0301')fb.line(cx,y-2,cx+sc,y-3,c);else if(dec[1]=='\u0303'){fb.line(cx-sc,y-2,cx,y-3,c);fb.line(cx,y-3,cx+sc,y-2,c);}else if(dec[1]=='\u0327')fb.px(cx,y+8,c);else fb.line(cx-sc,y-2,cx+sc,y-3,c);}
  x+=(glyphW(base)+1)*sc;
 }
 if(id)texts.push({id,text:s,x0:first*6,y0:(y-3)*6,x1:(x+1)*6,y1:(y+10*sc)*6});
 return x;
}
function wrap(s,width){const result=[];let current='';for(const w of s.split(' ')){const line=current?current+' '+w:w;if(tw(line)>width&&current){result.push(current);current=w;}else current=line;}if(current)result.push(current);return result;}
function box(x,y,w,h){
 
 fb.rect(x,y,w,h,1);fb.rect(x+1,y+1,w-2,h-2,15);fb.rect(x+2,y+2,w-4,h-4,23);
 fb.dither(x+3,y+3,w-6,h-6,(_,Y)=>clip((Y-y)/h,0,1)*.75,25,21);
 fb.px(x,y,0);fb.px(x+w-1,y,0);fb.px(x,y+h-1,0);fb.px(x+w-1,y+h-1,0);
}
function label(s,x=12,y=10,id='label'){box(x-5,y-6,tw(s)+11,18);txt(s,x,y,14,1,id);}
function crop(src,sx,sy,w,h){return {w,h,d:Uint8Array.from({length:w*h},(_,i)=>src.get(sx+i%w,sy+Math.floor(i/w)))};}
const ACT={};for(const name of ['nilo','iara','bren','ada']){
 ACT[name]=Array.from({length:32},(_,i)=>crop(A['actors/'+name],i%8*48,Math.floor(i/8)*48,48,48));
}
const POR=Array.from({length:20},(_,i)=>crop(A.portraits,i%4*32,Math.floor(i/4)*32,32,32));
function blitScaled(src,x,y,sc=1,flip=false){
 if(sc===1){fb.blit(src,Math.round(x),Math.round(y),flip);return;}
 for(let j=0;j<src.h;j++)for(let i=0;i<src.w;i++){const c=src.d[j*src.w+(flip?src.w-1-i:i)];if(c!==255)fb.rect(Math.round(x)+i*sc,Math.round(y)+j*sc,sc,sc,c);}
}
function shadow(x,y,r=12){for(let yy=-2;yy<=2;yy++)for(let xx=-r;xx<=r;xx++)if(xx*xx/r/r+yy*yy/5<1)fb.px(x+xx,y+yy,16);}
function actor(name,x,feet,pose='idle',f=0,dir='right',sc=1){
 let idx=22+(Math.floor(f)%2);
 if(pose==='walk')idx=({right:0,left:4,front:8,back:12}[dir]??0)+Math.floor(f)%4;
 if(pose==='attack')idx=16+Math.min(5,Math.floor(f));
 if(pose==='guard')idx=24+Math.floor(f)%2;
 if(pose==='hurt')idx=26+Math.floor(f)%2;
 if(pose==='cast')idx=28+Math.floor(f)%2;
 if(pose==='idle'&&dir==='back')idx=12;
 shadow(Math.round(x),Math.round(feet),10*sc);
 blitScaled(ACT[name][idx],x-22*sc,feet-42*sc,sc,pose!=='walk'&&dir==='left');
}
function portrait(name,x,y,expression=0){const row={nilo:0,ada:1,salvia:2,iara:3,bren:4}[name];fb.blit(POR[row*4+expression],x,y);}
function bar(x,y,w,f,c){fb.rect(x,y,w,6,1);fb.rect(x+1,y+1,w-2,4,23);fb.rect(x+2,y+2,w-4,2,21);fb.rect(x+2,y+2,Math.floor((w-4)*clip(f,0,1)),2,c);}

const colors=P.colors.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));colors.push(colors[0],colors[18],colors[11]);const LUT=new Uint32Array(256);colors.forEach((c,i)=>LUT[i]=(255<<24)|(c[2]<<16)|(c[1]<<8)|c[0]);
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;const low=document.createElement('canvas');low.width=NW;low.height=NH;const lc=low.getContext('2d'),pixels=lc.createImageData(NW,NH),words=new Uint32Array(pixels.data.buffer);
return {fb,A,clip,ease,txt,tw,wrap,box,label,crop,actor,portrait,bar,blitScaled,begin(){texts=[];},getTexts(){return texts;},pushText(r){texts.push(r);},present(){for(let i=0;i<57600;i++)words[i]=LUT[fb.d[i]];lc.putImageData(pixels,0,0);ctx.drawImage(low,0,0,1080,1920);}};}
