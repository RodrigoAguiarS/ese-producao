// Original geology illustrations. Shared line-making engine only; no demo subjects or compositions.
import * as B from '/styles/engraving/demo/engine/burin.js';
import {Wash} from '/styles/engraving/demo/engine/wash.js';
const C=B.clamp;
function plate(seed){return {ink:new B.Ink(),wash:new Wash({scale:1}),seed,parts:0};}
function polygon(A,pts,tone=.5,{color=null,t0=2.3,spacing=4.8}={}){
 const n=A.parts++,sh=B.ring(pts); A.ink.group('o');B.outline(A.ink,pts,{w:2.5,seed:A.seed+n,run:85,pinch:.65});
 const bb=sh.bbox,fn=typeof tone==='function'?tone:(x,y)=>C(tone+.13*(x-bb[0])/(bb[2]-bb[0])+.1*(y-bb[1])/(bb[3]-bb[1]));
 B.engraveTone(A.ink,sh.polys,{g:'h',spacing,tone:fn,wMax:2.1,angle:-.8,bend:.00015,seed:A.seed+n*11,t2:.50,t3:.75,swell:.8});
 if(color)A.wash.add({path:sh.path,polys:sh.polys,color,alpha:.53,origin:[pts[0][0]+20,pts[0][1]+25],t0,dur:1.5,seed:n+A.seed,spill:3});
 return sh;
}
function line(A,pts,w=2.2,group='o'){A.ink.group(group); B.stroke(A.ink,pts,w,{seed:A.seed+7,grain:.09,run:70});}
function oval(A,x,y,rx,ry,tone=.4,opt={}){return polygon(A,B.ellipsePts(x,y,rx,ry,0,72),tone,opt);}
function crystal(A,x,y,s=1,col=false){
 const v=[[-220,-50],[-50,-300],[130,-250],[255,30],[105,290],[-105,245]],p=v.map(([a,b])=>[x+a*s,y+b*s]),a=[x+18*s,y-50*s],b=[x+68*s,y+143*s];
 const f=[[p[0],p[1],a],[p[1],p[2],a],[p[2],p[3],b,a],[a,b,p[4],p[5],p[0]],[p[3],p[4],b],[p[0],p[5],p[4],b,a]];
 // Non-overlapping facets: main front divided about its ridge.
 const faces=[f[0],f[1],f[2],[p[0],a,b,p[5]],[a,b,p[4],p[5]],f[4]];
 faces.forEach((p,i)=>polygon(A,p,[.16,.30,.50,.40,.65,.78][i],{color:col?'#438795':null,t0:2.4+i*.18,spacing:4.4}));
 return {p,a,b};
}
function finish(A){A.ink.schedule('o',-.9,.65,{conc:12});A.ink.schedule('h',.2,1.6,{conc:45});A.ink.schedule('h2',1.25,2.2,{conc:48});A.ink.schedule('h3',2.0,2.65,{conc:36});A.ink.build();return A;}
function lattice(A,cx,cy,scale=1,wet=true){
 const nodes=[];for(let r=0;r<4;r++)for(let c=0;c<4;c++)nodes.push([cx+(c-1.5)*115*scale+(r%2)*24*scale,cy+(r-1.5)*110*scale]);
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){let k=r*4+c,p=nodes[k];if(c<3)line(A,[p,nodes[k+1]],2.0,'o');if(r<3)line(A,[p,nodes[k+4]],2.0,'o');}
 nodes.forEach(([x,y],i)=>{oval(A,x,y,25*scale,25*scale,.42,{spacing:3.5});if(i===5||i===10||i===7){line(A,[[x+23*scale,y],[x+52*scale,y+22*scale]],3);oval(A,x+65*scale,y+28*scale,12*scale,12*scale,.25,{color:wet?'#438795':null,t0:2.5+i*.03,spacing:3.0});}});
}
export function makeDrawings(){const A=[];
 // 1: the question begins inside one faceted mineral, no copper/demo opening.
 let a=plate(17);crystal(a,530,830,1.05);A.push(finish(a));
 // 2: solid stratigraphic section; boundaries are schematic, labels carry depth.
 a=plate(29);const left=330,right=780,top=500,bot=1185;
 let ys=[top,615,785,1005,bot],tones=[.20,.29,.52,.68];
 for(let j=0;j<4;j++)polygon(a,[[left,ys[j]],[right,ys[j]-45],[right+75,ys[j+1]-45],[left+75,ys[j+1]]],tones[j],{spacing:5.0});
 polygon(a,[[right,top-45],[right+115,top+20],[right+190,bot+20],[right+75,bot-45]],.75,{spacing:4.0});
 line(a,[[left-65,615],[left-90,615],[left-90,1005],[left-65,1005]],2.3);A.push(finish(a));
 // 3: topology of OH defects, not an asserted crystallographic unit cell.
 a=plate(43);lattice(a,527,835,1.13,true);A.push(finish(a));
 // 4: irregular natural diamond; hydrous inclusion marked, no borrowed photomicrograph.
 a=plate(57);let v=[[300,630],[425,510],[657,555],[770,755],[700,1040],[467,1115],[270,900]];
 let mid=[490,780];v.forEach((p,i)=>polygon(a,[p,v[(i+1)%v.length],mid],[.22,.18,.42,.72,.6,.48,.26][i],{spacing:5.2}));
 oval(a,560,725,37,27,.65,{color:'#438795',t0:2.6,spacing:3});
 // Loupe drawn large then dynamically brought from source to margin.
 a.detail=plate(59);crystal(a.detail,0,0,.40,true);finish(a.detail);
 A.push(finish(a));
 // 5: capacity illustration: three ocean-equivalent bowls, conditional, never a measured global inventory.
 a=plate(71);crystal(a,525,650,.55,true);
 for(let j=0;j<3;j++){
  let x=285+j*250;const pts=B.ellipsePts(x,998,94,140,0,80,0,Math.PI);
  pts.unshift([x-94,998]);pts.push([x+94,998]);polygon(a,pts,.37,{color:'#438795',t0:2.6+j*.3,spacing:4});
  line(a,[[x-92,998],[x+92,998]],2.4);for(let k=0;k<5;k++)line(a,[[x-70,1020+k*15],[x+70,1020+k*15]],1.2,'h');
 }A.push(finish(a));
 // 6: lenses between changing solid grains. Water remains in a partial melt, no surface pipe.
 a=plate(83);let grains=[[[220,580],[440,535],[520,760],[330,870],[200,770]],[[475,535],[760,580],[850,800],[550,770]],[[340,905],[530,800],[680,1040],[410,1180],[240,1080]],[[560,815],[855,835],[785,1105],[710,1020]]];
 grains.forEach((v,i)=>polygon(a,v,[.2,.45,.40,.7][i],{spacing:4.4}));
 let melt=[[[430,535],[455,540],[550,785],[530,810]],[[345,873],[545,775],[570,802],[355,909]],[[545,798],[590,813],[710,1020],[687,1040]]];
 a.melt=plate(84);melt.forEach((v,i)=>polygon(a.melt,v,.20,{color:'#438795',t0:1.6+i*.26,spacing:4}));finish(a.melt);A.push(finish(a));
 // 7: surface is intact; a discontinuous path terminates in the deep mineral.
 a=plate(97);line(a,[[200,560],[330,520],[420,550],[565,490],[720,535],[860,510]],3.1);for(let k=0;k<15;k++)line(a,[[220+k*42,570],[238+k*42,620]],1.1,'h');
 crystal(a,515,955,.58,true);for(let k=0;k<4;k++)line(a,[[555,720+k*35],[555,731+k*35]],1.5);line(a,[[535,705],[575,745]],3);line(a,[[575,705],[535,745]],3);A.push(finish(a));
 // 8: return to the same object, now a specimen with a visible hidden interior.
 a=plate(113);crystal(a,410,820,.62,true);a.detail=plate(114);lattice(a.detail,0,0,.56,true);finish(a.detail);A.push(finish(a));
 return A;
}
