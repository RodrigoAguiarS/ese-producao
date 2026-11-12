// E se chovesse sem parar durante um ano? — composição autoral (iso-infographic). Tudo é função do tempo.
import {Iso,tri,clamp,lerp,seg,ss,eo,eio,back,hash,mix,hex,person,inset,ring,cutLine,TAU} from './engine.js';
export const W=1080,H=1920,FONT='Bahnschrift,"Segoe UI",sans-serif';
export const BG='#E8EDF0',INK='#20303F';
const WATER=['#62BDD0','#2F8FA8','#1F6C85'],MUD=tri('#A97A3C'),GRASS=['#93C26E','#6EA04E','#527C3A'],FIELD=tri('#8AB45A'),SAND=tri('#E2CFA2'),
 ROCK=tri('#A9A79E'),CONC=tri('#CFC9BD'),ROAD=tri('#79828C'),SOIL=tri('#8A6242'),DEEP=tri('#5C4A44'),CORAL=tri('#E8604C'),YEL=tri('#F2C230'),WHITE=tri('#F4F1EA'),ICE=tri('#DDEBF2'),STEEL=tri('#8B98A5');
const CO='#E8604C',YL='#F2C230',WA='#2F8FA8',AM='#A97A3C';
const kLog=(a,b,t)=>Math.exp(lerp(Math.log(a),Math.log(b),t));
const shim=[];for(let i=0;i<8;i++)shim.push(hex(mix(WATER[0],'#D3F0F5',i/7*.72)));
const wave=(s,t,id)=>shim[Math.floor(clamp((Math.sin(s*.62-t*3.1+id*.16)+1)/2)*7.99)];

// ---------- colunas de terreno + água calculada por célula ----------
class Cells{
 constructor(nx,ny,fn,base=-3){this.nx=nx;this.ny=ny;this.g=[];this.list=[];
  for(let i=0;i<nx;i++){this.g[i]=[];for(let j=0;j<ny;j++){const c=fn(i,j);if(c){Object.assign(c,{x:i,y:j,id:hash(i*31+j)*6});this.g[i][j]=c;this.list.push(c);}}}
  for(const c of this.list){const a=this.g[c.x+1]?.[c.y],b=this.g[c.x]?.[c.y+1];c.a=a;c.b=b;c.zb=a&&b?Math.min(c.h,a.h,b.h):base;c.edge=!a||!b;}
  this.list.sort((p,q)=>p.x+p.y-q.x-q.y);}
 draw(iso,lvl,t,{keep=false,ox=0,oy=0}={}){
  const K=iso.keep;
  for(const c of this.list){
   const x=c.x+ox,y=c.y+oy,sum=x+y+1;
   if(c.edge&&c.h>-2.2){const t0=Math.max(c.zb,c.h-.75);iso.box(x,y,c.zb,1,1,Math.max(.01,t0-c.zb-1.1),DEEP,{bias:-(c.zb+c.h)/2});iso.box(x,y,c.zb+Math.max(.01,t0-c.zb-1.1),1,1,Math.max(.01,t0-(c.zb+Math.max(.01,t0-c.zb-1.1))),SOIL,{bias:-(c.zb+c.h)/2});iso.box(x,y,t0,1,1,c.h-t0,c.top,{bias:-(c.zb+c.h)/2});}
   else iso.box(x,y,c.zb,1,1,c.h-c.zb,c.top,{bias:-(c.zb+c.h)/2});
   const l=lvl(c);if(l>c.h+.015){const skip=[3,4];if(c.a&&lvl(c.a)>=l-.01)skip.push(2);if(c.b&&lvl(c.b)>=l-.01)skip.push(1);
    iso.keep=keep||K;iso.box(x,y,c.h,1,1,l-c.h,WATER,{skip,faceColor:{0:wave(c.x+c.y,t,c.id)},bias:-(c.h+l)/2});iso.keep=K;}
  }
 }
}
const tree=(iso,x,y,z,s=1,t3=GRASS)=>{iso.box(x-.1*s,y-.1*s,z,.2*s,.2*s,.5*s,SOIL,{bias:-.2});iso.cone(x,y,z+.45*s,.62*s,1.5*s,t3,{n:7,bias:.2});};
function bld(iso,x,y,z,w,d,h,t3,lit,top=0){
 if(h<=.05)return;
 iso.box(x,y,z,w,d,h,t3,{bias:-h/2-top,decal:I=>{if(I.cam.k<13)return;const col=l=>l?YL:'#4F5B69';
  for(let f=.25;f<h-.4;f+=1.05){for(let a=.22;a<w-.3;a+=.72){const X=x+a,Z=z+f,L=lit===undefined?0:lit(X,y);I.poly([[X,y+d,Z],[X+.34,y+d,Z],[X+.34,y+d,Z+.6],[X,y+d,Z+.6]].map(p=>I.L(p[0],p[1],p[2])),col(L));}
   for(let a=.22;a<d-.3;a+=.72){const Y=y+a,Z=z+f,L=lit===undefined?0:lit(x,Y);I.poly([[x+w,Y,Z],[x+w,Y+.34,Z],[x+w,Y+.34,Z+.6],[x+w,Y,Z+.6]].map(p=>I.L(p[0],p[1],p[2])),col(L));}}}});
};
function car(iso,x,y,z,rot,c){iso.push(x,y,z,rot);iso.box(-1.1,-.55,0,2.2,1.1,.5,c,{cull:false});iso.box(-.5,-.48,.5,1.1,.96,.42,tri('#CFE0E8'),{cull:false,bias:.3});iso.pop();}

// ---------- o vale vertical ----------
const LV=56,mc=s=>5*Math.sin(s*.16)+2*Math.sin(s*.41+1),f0=s=>13*Math.pow(1-clamp(s/LV),1.7)-.4;
const V=(s,c)=>[s+c/2,s-c/2],R=d=>4.5*(1-Math.exp(-d/120)),gs=s=>ss(seg(s,5,40))*(1-ss(seg(s,46,52)));
const hV=(s,dc,q=.25)=>{const b=(dc>6?.55*Math.sin(s*.7+dc*.3):0);let h=f0(s)+.0068*dc*dc*(1+.6*(1-s/LV))+b;if(dc>=2.2)h+=.22*Math.min(dc-2.2,13);else if(s<50)h-=1;return Math.round(h/q)*q;};
const SPOT=V(43,-15),zP=Math.round(hV(43,Math.abs(-15-mc(43)))*4)/4,PLAZA=tri('#DCD6CA');
const VAL=new Cells(72,72,(i,j)=>{const s=(i+j)/2+.5,c=i-j;if(s>LV||Math.abs(c)>30)return null;const dc=Math.abs(c-mc(s));let h=hV(s,dc),top=GRASS;
 if(s>50&&h<=.1)top=SAND;else if(h>=10)top=ROCK;else if(s>26&&s<36&&dc>6&&dc<23)top=(Math.floor(i/3)+Math.floor(j/3))%2?FIELD:tri('#A3C068');else if(s>37&&s<49&&dc>4.5&&dc<23)top=CONC;
 if(dc>9&&dc<10.2&&s>24&&s<50)top=ROAD;if(Math.max(Math.abs(i+.5-SPOT[0]),Math.abs(j+.5-SPOT[1]))<8){h=zP;top=PLAZA;}return{h,top,s,dc,lv:s>=50?0:f0(s)+.3};},-3);
const lvlV=(c,day)=>c.s>=50?Math.max(0,gs(c.s)*R(day)+f0(c.s)*0+0):c.lv+R(day)*gs(c.s);
// objetos fixos do vale
const CITY=[],TREES=[],HIGH=[];
for(const c of VAL.list){const r=hash(c.x*7+c.y*13);
 if(c.top===CONC&&(c.x+2*c.y)%4===0&&c.x%2===0&&r>.15)CITY.push({x:c.x+.1,y:c.y+.1,w:1.7,d:1.7,h:1.6+hash(c.x+c.y)*5.5,z:c.h,t:hash(c.y)>.55?tri('#C9C3B7'):tri('#B2B7BC')});
 else if(c.top===GRASS&&c.dc>5&&r>.91)TREES.push({x:c.x+.5,y:c.y+.5,z:c.h,s:.9+r*.5});
 if(c.s>7&&c.s<14&&c.dc>9&&c.dc<20&&c.top===GRASS&&c.x%2===0&&c.y%3===0&&r<.62)HIGH.push({x:c.x+.15,y:c.y+.15,z:c.h,h:1.1+r});}
function drawValley(iso,t,day,o={}){
 VAL.draw(iso,c=>lvlV(c,day),t,{keep:o.keep});
 if(iso.cam.k<70)for(const b of CITY){const c=VAL.g[Math.floor(b.x)][Math.floor(b.y)],l=lvlV(c,day),z=Math.max(b.z,l);bld(iso,b.x,b.y,z,b.w,b.d,Math.max(0,b.z+b.h-z),b.t,o.lit);}
 if(iso.cam.k<70)for(const b of HIGH)bld(iso,b.x,b.y,b.z,1.6,1.5,b.h,tri('#E0D6C4'),o.lit);
 if(iso.cam.k>9&&iso.cam.k<70)for(const b of TREES){const c=VAL.g[Math.floor(b.x)][Math.floor(b.y)];if(lvlV(c,day)<b.z+.6)tree(iso,b.x,b.y,b.z,b.s);}
}
function flowArrow(iso,t,a=1,from=8,to=53){const pts=[];for(let s=from;s<=to;s+=1){const[x,y]=V(s,mc(s));pts.push([x,y,f0(s)+1]);}
 iso.line3(pts,INK,4,{dash:[16,16],off:-t*70,a,layer:3,depth:9e3});const e=pts[pts.length-1],p=pts[pts.length-3];iso.bill(e[0],e[1],e[2],(g,I,k)=>{const[a1,b1]=I.P(p[0],p[1],p[2]),[a2,b2]=I.P(e[0],e[1],e[2]),A=Math.atan2(b2-b1,a2-a1);g.scale(1/k,1/k);g.rotate(A);g.fillStyle=INK;g.beginPath();g.moveTo(28,0);g.lineTo(-14,-18);g.lineTo(-14,18);g.fill();},{cull:false,layer:3,bias:9e3});}

// placas de bioma (escala planetária)
const BOARDS=[[230,-720,'desert'],[400,-500,'ice'],[-420,-160,'forest'],[420,-170,'city'],[-400,290,'ocean'],[420,300,'farm'],[-130,640,'mtn'],[300,690,'desert2']];
function boards(iso,t,k0,day){for(const[dx,dy,ty]of BOARDS){const u=dx/(.866*k0),v=dy/k0,cx=36+v+u/2,cy=36+v-u/2,x=cx-12,y=cy-12;
 const base=ty==='ocean'?WATER:ty==='ice'?ICE:ty.startsWith('desert')?SAND:ty==='city'?CONC:ty==='mtn'?ROCK:GRASS;
 iso.box(x,y,-3,24,24,3,SOIL);iso.box(x,y,0,24,24,.5,base,{faceColor:ty==='ocean'?{0:wave(cx+cy,t*.6,1)}:undefined,bias:.4});
 const fl=clamp(day/300);
 if(ty==='forest')for(let a=0;a<4;a++)for(let b=0;b<4;b++)tree(iso,x+3+a*5.5,y+3+b*5.5,.5,2.6);
 if(ty==='city')for(let a=0;a<3;a++)for(let b=0;b<3;b++)iso.box(x+3+a*6.5,y+3+b*6.5,.5,4,4,3+hash(a+b*5)*10,tri('#BDB8AD'));
 if(ty==='ice')for(let a=0;a<3;a++)iso.box(x+3+a*6,y+5+a*4,.5,5,7,2.4+a*.8,tri('#F6FBFD'));
 if(ty.startsWith('desert')){iso.box(x+4,y+4,.5,14,8,1.4,SAND);iso.box(x+6,y+14,.5,10,6,2.4,SAND);}
 if(ty==='mtn'){iso.cone(x+9,y+12,.5,9,13,ROCK,{n:6});iso.cone(x+17,y+9,.5,6,8,ROCK,{n:6});}
 if(ty==='farm')for(let a=0;a<6;a++)iso.box(x+2+a*3.5,y+3,.5,2,18,.9,tri(fl>.6?'#9C7F4A':'#7DA24E'));
}}

// ---------- chuva ----------
export function rain(g,t,n,len=44,al=.55){g.save();g.strokeStyle=`rgba(32,110,140,${al+.1})`;g.lineWidth=2.9;g.lineCap='round';g.beginPath();
 for(let i=0;i<n;i++){const sp=1250+hash(i)*800,y=((hash(i+.7)*2240+t*sp)%2240)-160,x=(hash(i+.3)*(W+120)+t*26)%(W+120)-60,l=len*(.7+hash(i+.9)*.7);g.moveTo(x,y);g.lineTo(x-l*.09,y+l);}g.stroke();g.restore();}
function rings(g,t,n,y0,y1){g.save();g.lineWidth=2;for(let i=0;i<n;i++){const ph=t*1.7+hash(i*3.3),f=ph%1,id=Math.floor(ph)*57+i*91,x=hash(id)*W,y=y0+hash(id+1)*(y1-y0),r=5+f*30;g.strokeStyle=`rgba(255,255,255,${(1-f)*.75})`;g.beginPath();g.ellipse(x,y,r,r*.5,0,0,TAU);g.stroke();}g.restore();}

// ---------- tipografia, chips e rótulos ----------
export function font(size,w=600){return `${w} ${size}px ${FONT}`;}
export function txt(g,s,x,y,{size=34,w=600,track=0,align='left',color=INK,halo=true,a=1,hw=9}={}){g.save();g.globalAlpha=a;g.font=font(size,w);g.textAlign=align;g.textBaseline='alphabetic';g.letterSpacing=track+'px';if(halo){g.lineJoin='round';g.strokeStyle=BG;g.lineWidth=hw;g.strokeText(s,x,y);}g.fillStyle=color;g.fillText(s,x,y);g.restore();}
export const LABELS=['COMEÇA A CHOVER','RUAS E RIOS','O CHÃO CEDE','A ÁGUA DESCE','SEM COLHEITA','APAGÃO E ÁGUA','A CONTRAMÃO','UM ANO DE CHUVA'];
const CLOCK=['DIA 1','DIA 5','SEMANA 3','MÊS 2','MÊS 4','MÊS 6','MÊS 9','DIA 365'],ACUM=['0,07 m','0,36 m','1,5 m','4,3 m','8,6 m','13 m','19,4 m','26,3 m'];
// rótulos por cena: [id, texto, início, fim, x, y, opções]
const SPEC=[
 d=>[['a','3 mm POR HORA',1.0,6.0,70,430,{size:66,w:500}],['b','EM TODO PONTO DA TERRA',1.3,6.0,72,486,{size:36}],['c','CENÁRIO IMPOSSÍVEL',3.2,d,72,538,{size:34,color:CO}],['e','O AR GUARDA 2,5 cm',6.1,d,70,430,{size:50,w:500}],['f','= SÓ 8 HORAS DE CHUVA',6.3,d,72,486,{size:36}]],
 d=>[['a','72 mm POR DIA',.3,4.4,70,430,{size:56,w:500}],['b','O RIO PASSA DA MARGEM',3.1,d,70,488,{size:38}],['c','BUEIRO SATURADO',.6,3.9,660,1250,{size:32,align:'center'}]],
 d=>[['a','SOLO ENCHARCADO',.3,3.2,70,430,{size:52,w:500}],['b','FRENTE DE SATURAÇÃO',.5,3.3,620,860,{size:32}],['c','PERDE FIRMEZA E DESLIZA',3.25,d,70,430,{size:46,w:500}]],
 d=>[['a','O PLANETA NÃO AFUNDA',.2,3.3,70,430,{size:50,w:500}],['b','A ÁGUA VAI PARA O MAR',.4,3.3,70,486,{size:36}],['c','TERRAS ALTAS SECAS',.4,3.3,70,540,{size:34,color:'#527C3A'}],['e','PLANÍCIES ALAGADAS',3.4,d,70,430,{size:50,w:500}],['f','PONTES E ESTRADAS CEDEM',3.6,d,70,486,{size:36,color:CO}]],
 d=>[['a','RAÍZES SEM OXIGÊNIO',.2,3.1,70,430,{size:52,w:500}],['b','MERCADOS SEM ESTOQUE',3.3,d,70,430,{size:50,w:500}]],
 d=>[['a','SUBESTAÇÃO INUNDADA',.25,3.2,70,430,{size:50,w:500}],['b','ESGOTO',3.6,d,690,1120,{size:36,color:AM}],['c','ÁGUA POTÁVEL',3.6,d,690,930,{size:36,color:WA}],['e','CÓLERA PODE SE ESPALHAR',3.3,d,70,430,{size:44,w:500,color:CO}]],
 d=>[['a','46 MILHÕES',.5,d,450,425,{size:62,w:500}],['b','DE DESLOCAMENTOS POR',.7,d,452,475,{size:32}],['c','DESASTRES EM 2024 · IDMC',.7,d,452,516,{size:32}]],
 d=>[['a','26,3 m ACUMULADOS',.4,6.1,70,430,{size:50,w:500}],['b','RECORDE: 26,47 m · 1861',.8,6.1,70,486,{size:34}],['c','ACUMULADO ≠ ENCHENTE',2,6.1,70,540,{size:36,color:CO}]],
];
const DUR=[];export const setDur=a=>a.forEach((v,i)=>DUR[i]=v);
export function sceneTexts(i,u){const g=_g,out=[{id:`t${i}`,text:`0${i+1}  ${LABELS[i]}`,x0:64,y0:182,x1:64+textW(g,`0${i+1}  ${LABELS[i]}`,30,600,3),y1:228},{id:`c${i}`,text:`${CLOCK[i]} · ${ACUM[i]}`,x0:64,y0:240,x1:64+36+textW(g,`${CLOCK[i]} · ${ACUM[i]}`,34,600,2),y1:296}];
 for(const[id,s,a,b,x,y,o]of SPEC[i](DUR[i]))if(u>=a&&u<b){const w=textW(g,s,o.size||34,o.w||600,o.track||0);const x0=o.align==='center'?x-w/2:x;out.push({id:`${i}${id}`,text:s,x0,y0:y-(o.size||34),x1:x0+w,y1:y+10});}return out;}
let _g;function textW(g,s,size,w,t){g.save();g.font=font(size,w);g.letterSpacing=t+'px';const m=g.measureText(s).width;g.restore();return m;}
function hud(g,i,u,d){txt(g,`0${i+1}  ${LABELS[i]}`,64,222,{size:30,track:3,color:INK});
 g.save();g.fillStyle=INK;g.beginPath();g.roundRect(64,240,36+textW(g,`${CLOCK[i]} · ${ACUM[i]}`,34,600,2),56,10);g.fill();g.restore();
 txt(g,`${CLOCK[i]} · ${ACUM[i]}`,82,280,{size:34,track:2,color:'#EAF2F5',halo:false});
 for(const[id,s,a,b,x,y,o]of SPEC[i](d)){if(u<a||u>=b)continue;txt(g,s,x+(1-eo(seg(u,a,a+.3)))*-18,y,{...o,a:ss(seg(u,a,a+.25))*(1-seg(u,b-.15,b))});}}
const leader=(g,ax,ay,bx,by,a=1)=>{if(a<=0)return;g.save();g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(ax,ay);g.lineTo(lerp(ax,bx,a),lerp(ay,by,a));g.stroke();g.beginPath();g.arc(ax,ay,7,0,TAU);g.fillStyle='#FFF';g.fill();g.stroke();g.restore();};

// ---------- fundo ----------
function bg(g){g.fillStyle=BG;g.fillRect(0,0,W,H);g.fillStyle='rgba(32,48,63,.09)';for(let y=0;y<H;y+=44)for(let x=(y/44&1)*38;x<W;x+=76){g.beginPath();g.arc(x,y,2.1,0,TAU);g.fill();}}

// ---------- CENA 1: o primeiro pingo → bacia → placas do planeta ----------
const z0=zP;
function s1(g,iso,t,d){const pull=eio(seg(t,2.2,6.1)),rev=eio(seg(t,6.2,8.7));
 const k=t<6.15?kLog(150,18,pull):kLog(18,5.05,rev),x=lerp(SPOT[0]+.5,lerp(35.5,36,rev),eio(seg(t,2.2,5)));const y=lerp(SPOT[1]+.5,lerp(35.5,36,rev),eio(seg(t,2.2,5)));
 iso.cam={x,y,z:lerp(z0+.05,lerp(2.2,0,rev),eio(seg(t,2.2,5))),k};
 drawValley(iso,t,0);if(k<9.5)boards(iso,t,5.05,0);
 if(k>38){for(let a=-8;a<=8;a+=2){iso.line3([[SPOT[0]+a,SPOT[1]-8,z0+.002],[SPOT[0]+a,SPOT[1]+8,z0+.002]],'#BDB5A7',3,{depth:8e3});iso.line3([[SPOT[0]-8,SPOT[1]+a,z0+.002],[SPOT[0]+8,SPOT[1]+a,z0+.002]],'#BDB5A7',3,{depth:8e3});}}
 if(k>30)for(let i=0;i<34;i++){const tt=dropT(i);if(t<tt)continue;const X=SPOT[0]+.5+(hash(i)-.5)*5.5,Y=SPOT[1]+.5+(hash(i+5)-.5)*5.5,r=.2+hash(i+2)*.2+.12*eo(seg(t,tt,tt+1.4));iso.flat(circ(X,Y,r,r*.82),z0+.002,'#7E96A6',{a:.85,layer:1,depth:9e3});}
 iso.flush();
 if(k>30){for(let i=0;i<14;i++){const tt=dropT(i);const[sx,sy]=iso.P(SPOT[0]+.5+(hash(i)-.5)*5.5,SPOT[1]+.5+(hash(i+5)-.5)*5.5,z0);if(t>=tt-.32&&t<tt){const f=(t-tt+.32)/.32;drop(g,sx,lerp(sy-1000,sy,f*f),k/90);}else if(t>=tt&&t<tt+.5){const f=(t-tt)/.5;g.save();g.strokeStyle=`rgba(47,143,168,${1-f})`;g.lineWidth=5;g.beginPath();g.ellipse(sx,sy,8+f*150*k/150,(8+f*150*k/150)*.5,0,0,TAU);g.stroke();g.restore();}}}
 const den=Math.min(150,lerp(6,150,ss(seg(t,.8,3.6))));if(t>.8)rain(g,t,den|0,k>40?70:42);}
const dropT=i=>.55+(i<5?i*.45:i<12?2.3+(i-5)*.3:4.4+(i-12)*.16);
const circ=(x,y,rx,ry)=>{const p=[];for(let i=0;i<14;i++){const a=i/14*TAU;p.push([x+Math.cos(a)*rx,y+Math.sin(a)*ry]);}return p;};
function drop(g,x,y,s){g.save();g.translate(x,y);g.scale(s*1.3,s*1.3);g.fillStyle=WATER[1];g.beginPath();g.moveTo(0,-34);g.bezierCurveTo(12,-10,16,0,0,10);g.bezierCurveTo(-16,0,-12,-10,0,-34);g.fill();g.fillStyle=WATER[0];g.beginPath();g.ellipse(-4,-4,4,8,.4,0,TAU);g.fill();g.restore();}

// ---------- CENA 2: rua, bueiro e rio ----------
const dip=x=>.2*Math.exp(-Math.pow((x-24)/8,2));
const ST=new Cells(52,26,(i,j)=>{let h,top;if(j<6){h=.7;top=CONC;}else if(j===6){h=.62;top=tri('#DAD4C8');}else if(j<11){h=.3-dip(i);top=ROAD;}else if(j===11){h=.62;top=tri('#DAD4C8');}else if(j<15){h=.78-(j-12)*.08;top=GRASS;}else{h=-.8;top=SAND;}return{h,top};},-3);
const BS=[[2,0,4,5,7],[7,0,5,5,10],[13,1,4,4,6],[18,0,5,5,8.5],[24,1,4,4,5.5],[29,0,5,5,11],[35,0,4,5,6.5],[40,1,5,4,9],[46,0,5,5,7.5]];
function s2(g,iso,t,d){const p=t/d,lvl=lerp(.12,.92,ss(seg(p,.04,.86)));
 const cx=lerp(9,27,eio(seg(t,0,d)));iso.cam={x:cx,y:10.5,z:1.8,k:33};
 ST.draw(iso,c=>{if(c.y>=15)return lvl;if(c.y>=7&&c.y<11&&lvl>c.h+.04)return lerp(c.h,lvl,ss(seg(lvl,c.h,c.h+.5)));if(c.y>=12&&lvl>c.h)return lvl;return -9;},t);
 for(const b of BS)bld(iso,b[0],b[1],.7,b[2],b[3],b[4],b[1]?tri('#C5BFB3'):tri('#ABB2B9'));
 for(let i=2;i<50;i+=4){tree(iso,i+.5,13,.6,1.1);}
 // carro segue a rua, perde tração e flutua
 const cp=eio(seg(t,0,4.6)),cxx=lerp(5,23,cp),stall=seg(lvl,.42,.62),by=Math.sin(t*4)*.05*stall,cz=.3+.02+stall*.24+by;
 car(iso,cxx,8.2,cz,stall*.18,CORAL);
 const ox=lerp(46,29,eio(seg(t,.5,5)));car(iso,ox,9.6,.3+clamp(seg(lvl,.4,.7))*.22,Math.PI+clamp(seg(lvl,.4,.7))*-.2,tri('#4F8FBF'));
 // pessoas saindo da rua
 for(let i=0;i<4;i++){const x=lerp(16+i*2,6+i*2.5,seg(t,.2,d));iso.bill(x,6.3,.62,(ctx)=>person(ctx,{h:1.9,body:i%2?'#E8604C':'#3F6E9B',skin:'#C98B62',bob:Math.floor(t*12+i)%2*.06,arm:.4,face:-1}));}
 // bueiro
 iso.cyl(14.5,8.7,.3,.34,.05,STEEL,{n:10});const spout=.25+.2*(Math.sin(t*16)+1)/2;
 if(lvl<.5){iso.box(14.33,8.53,.34,.34,.34,spout,WATER,{bias:.5});}
 iso.flush();
 rings(g,t,32,1090,1380);rain(g,t,150);
 const[ax,ay]=iso.P(14.5,8.7,.35),a=eo(seg(t,.2,.75));
 inset(iso,ax,ay,690,1050,168,clamp(a*(1-seg(t,3.6,4))),(c,x,y,r)=>{c.fillStyle='#515A63';c.fillRect(x-r,y-r,2*r,2*r);c.save();c.translate(x,y+12);c.strokeStyle='#2F3840';c.lineWidth=11;c.beginPath();for(let k=-3;k<=3;k++){c.moveTo(-r,k*34);c.lineTo(r,k*34);}c.stroke();c.fillStyle=WATER[1];for(let k=0;k<26;k++){const f=(t*1.6+hash(k))%1,xx=(hash(k+1)-.5)*210,yy=-20-110*f*(1.2-f);c.globalAlpha=1-f;c.beginPath();c.arc(xx,yy,7+hash(k+2)*5,0,TAU);c.fill();}c.restore();c.globalAlpha=1;});}

// ---------- CENA 3: corte da encosta, saturação e ruptura ----------
const zf=x=>x<-14?10:x>13?.4:lerp(10,.4,ss((x+14)/27)),T_S=2.6,inS=x=>ss(seg(x,-9,-7))*(1-ss(seg(x,5,7))),bed=x=>zf(x)-T_S*inS(x),Y0=-9,Y1=7,XS=[];for(let x=-20;x<=24;x+=.75)XS.push(x);
function s3(g,iso,t,d){const sat=ss(seg(t,.1,3.05)),go=eio(seg(t,3.3,d-.2)),m=go*go*17,cx=lerp(-5,10,go),cz=lerp(7.2,2,go);iso.cam={x:cx,y:4.5,z:cz-.8,k:36};
 const wet=[hex(mix('#8FB0BE','#8A6242',.1)),hex(mix('#6E8FA0','#8A6242',.2))];
 // superfície estática (rocha exposta onde a placa saiu)
 iso.add(-1e6,()=>{for(let i=0;i<XS.length-1;i++){const a=XS[i],b=XS[i+1],mid=(a+b)/2,ex=inS(mid)>.6&&go>.02;iso.face3([[a,Y0,bed(a)],[b,Y0,bed(b)],[b,Y1,bed(b)],[a,Y1,bed(a)]],ex?ROCK:mid>13?GRASS:GRASS,{out:[0,0,1],both:true});}
  // corte (face +y)
  const up=XS.map(x=>[x,Y1,bed(x)]),down=XS.map(x=>[x,Y1,bed(x)-.05]);
  iso.face3([...XS.map(x=>[x,Y1,Math.min(bed(x),zf(x)-T_S)]),[24,Y1,-3],[-20,Y1,-3]],DEEP,{out:[0,1,0]});
  for(let i=0;i<XS.length-1;i++){const a=XS[i],b=XS[i+1],q=inS((a+b)/2);if(q>=.99)continue;const col=sat>.04?wet[0]:'#8A6242',A=zf(a),B=zf(b);iso.face3([[a,Y1,A-T_S],[b,Y1,B-T_S],[b,Y1,B],[a,Y1,A]],tri('#8A6242'),{out:[0,1,0]});if(sat>.02)iso.face3([[a,Y1,A-sat*T_S],[b,Y1,B-sat*T_S],[b,Y1,B],[a,Y1,A]],tri(wet[1]),{out:[0,1,0]});}
  // planície
  iso.boxNow(13,Y0,-3,18,16,3.4,GRASS);
 },0);
 // placa deslizante: cada coluna acompanha o leito
 iso.add(1e5,()=>{const pts=[];for(let u=-7.5;u<=6.5;u+=.75){const x1=u+m*(.82+.18*(u+7.5)/14),z1=bed(x1),th=T_S*(1-.45*ss(seg(x1,8,18)));pts.push({x:x1,zb:z1,zt:z1+th,u});}
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];iso.face3([[a.x,Y0,a.zt],[b.x,Y0,b.zt],[b.x,Y1,b.zt],[a.x,Y1,a.zt]],go>.05?(a.x>9?MUD:tri('#7C9A55')):GRASS,{out:[0,0,1],both:true});}
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];iso.face3([[a.x,Y1,a.zb],[b.x,Y1,b.zb],[b.x,Y1,b.zt],[a.x,Y1,a.zt]],tri('#8A6242'),{out:[0,1,0]});if(sat>.02)iso.face3([[a.x,Y1,a.zt-sat*(a.zt-a.zb)],[b.x,Y1,b.zt-sat*(b.zt-b.zb)],[b.x,Y1,b.zt],[a.x,Y1,a.zt]],tri(wet[1]),{out:[0,1,0]});}
 },1);
 const onS=(u,y)=>{const x1=u+m*(.82+.18*(u+7.5)/14),z1=bed(x1),th=T_S*(1-.45*ss(seg(x1,8,18)));return[x1,y,z1+th];};
 iso.add(2e5,()=>iso.sub(()=>{for(const[u,y,w]of[[-4,-5,3],[1,-1,3.5],[-1.5,3,2.8],[3.8,-6,3]]){const[x,Y,z]=onS(u,y),tilt=go*.12*(y%3?1:-1);iso.push(x,Y,z,tilt);iso.box(-w/2,-1.2,0,w,2.4,1.5,tri('#EFE6D6'),{cull:false,bias:9e3});iso.roof(-w/2,-1.2,1.5,w,2.4,1.1,CORAL,{bias:9e3});iso.pop();}
  for(const[u,y]of[[-6,3],[-2.5,-2],[.5,4],[2.5,-3],[4.5,3],[-5,-7]]){const[x,Y,z]=onS(u,y);tree(iso,x,Y,z,1.7,go>.4?tri('#7B9A51'):GRASS);}
  // casa fixa no fundo do vale, tomada pela lama
  iso.box(21,-1,.4,4,3,1.8,tri('#E8DFD0'),{cull:false,bias:8e3});iso.roof(21,-1,2.2,4,3,1.1,tri('#3F6E9B'),{bias:8e3});
 }),2);
 iso.flush();
 // infiltração e linha de ruptura
 g.save();g.fillStyle=WATER[1];for(let i=0;i<30&&t<3.6;i++){const x=-7+hash(i)*14,f=(t*.75+hash(i+3))%1,z=zf(x)-sat*T_S*f,[sx,sy]=iso.P(x,Y1,z);g.globalAlpha=(1-f)*.95;g.beginPath();g.arc(sx,sy,6,0,TAU);g.fill();}g.restore();
 const cutA=seg(t,2.45,3.25),line=[];for(let x=-7.5;x<=6.5;x+=.7)line.push(iso.P(x,Y1,bed(x)));cutLine(g,line,cutA*(1-seg(t,3.5,3.8)),{color:CO,lw:4,dash:[14,9]});
 const[lx,ly]=iso.P(-1,Y1,zf(-1)-sat*T_S*.6);if(t>.5&&t<3)leader(g,lx,ly,610,850,eo(seg(t,.5,1)));
 // respingos de lama no contato
 g.save();g.fillStyle=MUD[1];for(let i=0;i<22&&go>.25;i++){const f=(t*2+hash(i+9))%1,x=9+m*.9+hash(i)*4,[sx,sy]=iso.P(x,hash(i+1)*16-9,1.4);g.globalAlpha=1-f;g.beginPath();g.arc(sx,sy-90*f*(1.1-f),5+hash(i+2)*7,0,TAU);g.fill();}g.restore();
 rain(g,t,150);}

// ---------- CENA 4: várzea e ponte, a água desce ao mar ----------
function s4(g,iso,t,d){const day=lerp(55,155,ss(seg(t,0,d))),p=t/d,k=kLog(36,18.8,eio(seg(p,.05,1))),[cx,cy]=V(lerp(43,30,eio(seg(p,.05,1))),0);
 iso.cam={x:cx,y:cy,z:lerp(5,4,p),k};iso.desat=.72*(1-ss(seg(t,3.3,4.0)));
 drawValley(iso,t,day,{keep:true});
 // ponte: corta o vale em x, segmentos centrais caem
 const[bx,by]=V(42,mc(42)),seg0=5.6,N=9,fall=eio(seg(t,4.3,5.6));
 iso.keep=false;for(let i=0;i<N;i++){const X=bx-seg0*2.2+i*1.45,ce=Math.abs(i-(N-1)/2),br=ce<2.6?1:0;const dz=br*fall*(5+ce),dr=br*fall*(i%2?.7:-.5),dX=br*fall*(i-(N-1)/2)*.4;iso.push(X+.7+dX,by,6.3-dz,dr);iso.box(-.75,-.7,0,1.5,1.4,.5,ROAD,{cull:false,bias:30});iso.pop();}
 for(const m of[-9,9]){iso.box(bx+m-.6,by-.4,1,1.2,.8,5.3,CONC,{cull:false,bias:28});}
 flowArrow(iso,t,1-.75*ss(seg(t,3.6,4.4)));iso.flush();iso.desat=0;
 if(t>3.7&&t<5.9){const[sx,sy]=iso.P(bx,by,6.5);ring(g,sx,sy,88,seg(t,3.7,4.1)*(1-seg(t,5.6,5.9)),t,null,{color:CO,lw:5});}rings(g,t,28,700,1320);rain(g,t,150);}

// ---------- CENA 5: lavoura e cadeia de abastecimento ----------
const FH=new Cells(44,32,(i,j)=>{const r=hash(i*.37+j*1.91),road=j>=25&&j<28;const h=road?.45:Math.round(r*2.6)*.08;return{h,top:road?tri('#8E7A5C'):(j%2?tri('#6E5138'):tri('#7E5F42')),road,r};},-3);
const cropC=(wf)=>hex(wf<.5?mix('#6FB04A','#D7C25A',wf*2):mix('#D7C25A','#7A5F3C',(wf-.5)*2));
function s5(g,iso,t,d){const lv=lerp(.02,.46,ss(seg(t,0,d*.8)));iso.cam={x:18.5+t*.08,y:12.5+t*.05,z:-.5,k:29};
 FH.draw(iso,c=>c.road?-9:lv,t);
 for(const c of FH.list){if(c.road||c.y%2)continue;const fr=clamp((t*7-(c.x-c.y*.3+8))/10),hg=(.75+hash(c.x)*.25)*(1-fr*.55);if(iso.vis(c.x+.5,c.y+.5,c.h,2)){const col=cropC(fr);if(hg>.03)iso.box(c.x+.28,c.y+.28,Math.max(c.h,lv),.44,.44,hg,tri(col),{bias:-.2});}}
 // caminhão: acelera, atola, roda gira
 const adv=eio(seg(t,0,3.3)),X=lerp(4,20,adv),sink=seg(t,3.2,4.6)*.3,spin=-t*(t<3.3?14:26);iso.push(X,25.9,.45-sink,0);
 iso.box(-2.6,-.05,.35,3.5,1.9,1.6,tri('#E9B94A'),{cull:false,bias:6});iso.box(.95,-.05,.35,1.5,1.9,1.25,CORAL,{cull:false,bias:6});
 for(const a of[-1.8,1.2])for(const b of[-.2,1.75]){iso.cyl(a,b,.42,.42,.3,STEEL,{axis:'y',spin,n:12,cull:false,bias:7,stripe:i=>i%3?null:'#2E3946'});}iso.pop();
 // armazém ao lado da estrada
 bld(iso,30,20,.3,9,4.5,3.4,tri('#C5BFB3'));iso.roof(30,20,3.7,9,4.5,1.2,tri('#6E7D8B'),{});
 iso.flush();rings(g,t,26,930,1300);rain(g,t,150);
 if(t>.25){const[ax,ay]=iso.P(12,10,.4);inset(iso,ax,ay,735,700,166,eo(seg(t,.25,.9))*(1-seg(t,3.05,3.4)),(c,x,y,r)=>{c.fillStyle='#6B4F35';c.fillRect(x-r,y-r,2*r,2*r);c.fillStyle='#4C8FA5';c.fillRect(x-r,y-r,2*r,r*.5+Math.sin(t*2)*4);c.strokeStyle='#EFE9D8';c.lineCap='round';for(let k=0;k<7;k++){c.lineWidth=12-k;c.beginPath();const px=x+(k-3)*34,w=Math.sin(t*2+k)*6;c.moveTo(x+(k-3)*7,y-r*.6);c.quadraticCurveTo(px+w,y,px*1+(k-3)*5,y+r*.85);c.stroke();}
   const n=Math.max(0,26-t*11)|0;c.fillStyle='#E9F6FB';for(let k=0;k<n;k++){const f=(t*.8+hash(k))%1;c.globalAlpha=(1-f)*.95;c.beginPath();c.arc(x+(hash(k+1)-.5)*250,y+r*.8-260*f,4+hash(k+2)*6,0,TAU);c.fill();}c.globalAlpha=1;});}
 // Isotype: prateleira vai ficando vazia
 if(t>3.2){const c=12,rem=Math.max(1,Math.round(12-(t-3.4)*3.1));for(let i=0;i<c;i++){const x=100+(i%6)*78,y=500+Math.floor(i/6)*78,on=i<rem;g.save();g.translate(x,y);const s=(on?1:.86)*.82;g.scale(s,s);crate(g,on);g.restore();}}}
function crate(g,on){const c=on?['#E9C879','#C99A49','#A1752E']:['#E1E5E8','#D4DADF','#C3CBD2'];g.fillStyle=c[1];g.beginPath();g.moveTo(-34,-6);g.lineTo(0,14);g.lineTo(0,46);g.lineTo(-34,26);g.fill();g.fillStyle=c[2];g.beginPath();g.moveTo(0,14);g.lineTo(34,-6);g.lineTo(34,26);g.lineTo(0,46);g.fill();g.fillStyle=c[0];g.beginPath();g.moveTo(0,-26);g.lineTo(34,-6);g.lineTo(0,14);g.lineTo(-34,-6);g.fill();}

// ---------- CENA 6: subestação, apagão e canos ----------
const CT=new Cells(40,18,(i,j)=>{const h=(j>=10&&j<14)?.1:.34;return{h,top:(j>=10&&j<14)?ROAD:CONC};},-1);
const CB=[[3,0,5,6,9],[9,0,5,6,12],[15,1,6,5,7.5],[22,0,5,6,10],[28,1,5,5,8],[33,0,6,6,11],[1,14.4,5,3,3.5],[8,14.4,5,3,5],[16,14.4,4,3,4]];
function s6(g,iso,t,d){const dive=eio(seg(t,2.95,3.75)),slide=eo(seg(t,3.0,3.45));
 iso.cam={x:lerp(24,20,dive),y:lerp(12,18,dive),z:lerp(2,-1.8,dive),k:lerp(32,47,dive)};
 const lv=.55,dark=x=>t>.95+x*.045+.05;
 CT.draw(iso,c=>lv,t);
 for(const b of CB)bld(iso,b[0],b[1],Math.max(.34,lv),b[2],b[3],b[4]-lv,b[1]>10?tri('#B9BFC6'):tri('#A9AFB6'),x=>dark(x)?0:1);
 // subestação
 iso.box(1,15,lv,0,0,0,STEEL,{cull:false});for(let i=0;i<3;i++)iso.box(23+i*3,14.3,lv,2,2,2.4,STEEL,{bias:.5});iso.box(22.4,16.9,lv,9.5,.2,3.1,tri('#D0D6DB'),{bias:-.5});for(let i=0;i<4;i++)iso.box(23.6+i*2.7,15,lv+2.2,.2,.2,1.6,YEL,{bias:1});
 // pele da rua escorrega (corte)
 const sk=lerp(0,14,slide),al=1-seg(slide,.1,.75);if(al>0){iso.alpha=al;iso.box(0,18+sk,-6,40,.1,6.34,tri('#9A7B5A'),{cull:false,bias:900});iso.alpha=1;}
 iso.flush();
 // faíscas da subestação
 if(t>.5&&t<2.4){g.save();g.strokeStyle=YL;g.lineWidth=3;for(let i=0;i<20;i++){const tt=Math.floor(t*14)+i,a=hash(tt)*TAU,[sx,sy]=iso.P(24+hash(tt+1)*7,16,3.2);g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a)*(18+hash(tt+2)*42),sy+Math.sin(a)*(18+hash(tt+2)*42));g.stroke();}g.restore();}
 // corte: solo com canos, frente de contaminação
 if(slide>.25){const q=seg(slide,.25,1),P=(x,z)=>iso.P(x,18,z),rect=(x0,x1,z0,z1)=>[P(x0,z0),P(x1,z0),P(x1,z1),P(x0,z1)];
  const fp=(pts,c)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=c;g.fill();};
  g.save();g.globalAlpha=q;fp(rect(0,40,-7,.34),'#6E5138');fp(rect(0,40,-7,-4.6),'#5C4A44');
  const zW=-1.2,zS=-3.4,hP=1.25,xc=19;fp(rect(0,40,zW,zW+hP),'#2F8FA8');fp(rect(0,40,zW+hP*.62,zW+hP),'#62BDD0');fp(rect(0,40,zS,zS+hP),'#A97A3C');fp(rect(0,40,zS+hP*.62,zS+hP),'#C99A55');
  // contaminante sobe por uma fissura e corre pelo cano de água
  const crack=ss(seg(t,3.9,4.5)),front=eio(seg(t,4.45,d-.2));g.strokeStyle='#A97A3C';g.lineWidth=7;g.setLineDash([]);g.beginPath();const[a,b]=P(xc,zS+hP),[c,dd]=P(xc+.4,lerp(zS+hP,zW,crack));g.moveTo(a,b);g.lineTo(c,dd);g.stroke();
  const fx=lerp(xc,38,front);if(front>0){fp(rect(xc,fx,zW,zW+hP),'#A97A3C');fp(rect(xc,fx,zW+hP*.62,zW+hP),'#C99A55');}
  for(let i=0;i<20;i++){const f=(t*.5+hash(i))%1,x=f*40,[X,Y]=P(x,zS+hP*(.25+hash(i+2)*.5));g.fillStyle='#E7C98C';g.beginPath();g.arc(X,Y,5,0,TAU);g.fill();const[X2,Y2]=P(x,zW+hP*(.25+hash(i+4)*.5));if(!(x>xc&&x<fx)){g.fillStyle='#CFF0F6';g.beginPath();g.arc(X2,Y2,5,0,TAU);g.fill();}}
  g.restore();
  const[hx,hy]=P(fx,zW+hP/2);if(t>4.3)ring(g,hx,hy,46,seg(t,4.3,4.7),t);
  const[la,lb]=P(30,zW+hP),[la2,lb2]=P(30,zS+hP);if(t>3.6){leader(g,la,lb,800,946,eo(seg(t,3.6,4)));leader(g,la2,lb2,800,1136,eo(seg(t,3.6,4)));}
 }
 if(t>5){const al=eo(seg(t,5,5.4));for(let i=0;i<4;i++){const[X,Y]=iso.P(24+i*2.6-1,17.5,.8);}}
 if(t>.25&&t<3.2){const[ax,ay]=iso.P(26,15.5,3);leader(g,ax,ay,560,470,eo(seg(t,.25,.7))*(1-seg(t,3,3.2)));}
 if(t<3.6)rain(g,t,Math.round(150*(1-seg(t,3,3.6))));else rain(g,t,36,34,.3);}

// ---------- CENA 7: a contramão ----------
const ROUTE=[];for(let s=47;s>=5;s-=1){const c=17+3.2*Math.sin(s*.3),[x,y]=V(s,c),cell=VAL.g[Math.min(71,Math.max(0,Math.floor(x)))]?.[Math.min(71,Math.max(0,Math.floor(y)))];ROUTE.push([x,y,(cell?.h??0)+.5]);}
const routeAt=q=>{const a=clamp(q)*(ROUTE.length-1),i=Math.min(ROUTE.length-2,Math.floor(a)),f=a-i;return[lerp(ROUTE[i][0],ROUTE[i+1][0],f),lerp(ROUTE[i][1],ROUTE[i+1][1],f),lerp(ROUTE[i][2],ROUTE[i+1][2],f)];};
function camp(iso,t,a){const N=Math.round(a*34);for(let i=0;i<N;i++){const[x,y]=V(6+((i*17)%9),15+((i*11)%15)-7),cell=VAL.g[Math.floor(x)]?.[Math.floor(y)];if(!cell)continue;const c=cell.h,pop=back(seg(a*34,i,i+1),2.2);iso.cone(x,y,c,.95*pop,1.5*pop,i%3?tri('#F0E6D2'):CORAL,{n:4,rot:.78,bias:2});}}
function s7(g,iso,t,d){const day=lerp(205,285,ss(seg(t,0,d))),q=seg(t,0,4.3),out=eio(seg(t,4.3,d)),crowd=47-42*clamp(q*.9+.13),sc=lerp(38,crowd,ss(seg(t,0,.8))),[fx,fy]=V(sc,16),k=out>0?kLog(40,5.05,out):40;
 iso.cam={x:lerp(fx,36,out),y:lerp(fy,36,out),z:lerp(lerp(3,8.5,q),0,out),k};
 drawValley(iso,t,day);if(k<9.5)boards(iso,t,5.05,285);camp(iso,t,seg(t,1,4.3));
 const reveal=clamp(q*1.12+.08),rp=[];for(let i=0;i<=Math.floor(reveal*(ROUTE.length-1));i++)rp.push(ROUTE[i]);if(rp.length>1)iso.line3(rp,CO,5,{dash:[20,14],layer:3,depth:9e3});
 for(let i=0;i<46;i++){const pq=(q*.9+i/46*.42-.08);if(pq<0||pq>reveal)continue;const[x,y,z]=routeAt(pq),s=i%5;iso.bill(x+(hash(i)-.5)*2.2,y+(hash(i+9)-.5)*2.2,z,(c)=>person(c,{h:2.1,body:['#E8604C','#3F6E9B','#D9A53A','#6EA04E','#7B5EA7'][s],skin:i%2?'#C98B62':'#8A5A3A',bob:Math.floor(t*12+i)%2*.08,arm:.5,face:i%2?1:-1}),{bias:3});}
 flowArrow(iso,t,.85,12,52);iso.flush();rain(g,t,150);
 // Isotype: 46 ícones, 1 = 1 milhão
 {const a=ss(seg(t,.3,.7));if(a>0){g.save();g.globalAlpha=a*.93;g.fillStyle='#F6F8F9';g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.roundRect(52,328,968,214,14);g.fill();g.stroke();g.restore();}}
 const n=Math.min(46,seg(t,.5,3.1)*46);for(let i=0;i<46;i++){const x=78+(i%10)*33,y=356+Math.floor(i/10)*40,on=i<n,pop=on?back(clamp(n-i),2.3):.0;if(on){g.save();g.translate(x,y);g.scale(pop,pop);person(g,{h:32,body:i<11?CO:'#3F6E9B',skin:'#8F6240',legs:'#38424E',arm:.2});g.restore();}}}

// ---------- CENA 8: o balanço final ----------
const TW=[71,71,0];function s8(g,iso,t,d){const day=lerp(315,365,ss(seg(t,0,6))),k=lerp(19.5,15.5,eio(seg(t,0,8))),[cx,cy]=V(28,7);iso.cam={x:cx,y:cy,z:lerp(4,5,seg(t,0,8)),k};
 drawValley(iso,t,day);flowArrow(iso,t,.8);
 // torre: um andar por batida
 const tx=52,ty=20;iso.box(tx-5,ty-5,-3,10,10,3,SOIL,{bias:0});iso.box(tx-5,ty-5,0,10,10,.45,CONC,{bias:.3});
 const FH_=3.7;for(let i=0;i<8;i++){const a=.45+i*.625,n=seg(t,a,a+.3);if(n<=0)continue;const fall=(1-eo(n))*9,sq=1+.18*Math.sin(n*Math.PI)*(1-n);iso.box(tx-3.6,ty-3.6,.45+i*FH_+fall,7.2,7.2,FH_*sq-.2,i%2?tri('#B7BFC7'):tri('#C8CFD6'),{cull:false,bias:i*2+40});}
 // placa vazia no alto com interrogação
 const[qx,qy]=V(7,18),cc=VAL.g[Math.floor(qx)]?.[Math.floor(qy)],qz=(cc?.h??7);const pa=eo(seg(t,5.2,6.2));iso.box(qx-3,qy-3,qz,6,6,.35,WHITE,{bias:1});iso.keep=false;
 iso.flush();
 if(pa>0){const[sx,sy]=iso.P(qx,qy,qz+.35+pa*4.6);g.save();g.strokeStyle=CO;g.lineWidth=3.5;g.setLineDash([11,8]);const c=[iso.P(qx-3,qy-3,qz+.36),iso.P(qx+3,qy-3,qz+.36),iso.P(qx+3,qy+3,qz+.36),iso.P(qx-3,qy+3,qz+.36)];g.beginPath();c.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.stroke();g.setLineDash([]);g.font=font(112,700);g.textAlign='center';g.fillStyle=CO;g.globalAlpha=pa;g.lineWidth=11;g.strokeStyle=BG;g.strokeText('?',sx,sy);g.fillText('?',sx,sy);g.restore();}
 txt(g,'SEM ESCALA',W-58,H-290,{size:24,align:'right',a:.75,color:'#566675'});
 rain(g,t,Math.round(lerp(150,50,seg(t,6,7))));}

const SCENES=[s1,s2,s3,s4,s5,s6,s7,s8];
function waveFront(g,y,wide=1){const a=64;g.beginPath();g.moveTo(-40,H+60);for(let x=-40,i=0;x<=W+120;x+=112,i++){g.lineTo(x,y+(i%2?a:-a));}g.lineTo(W+80,H+60);g.closePath();}
function scene(g,iso,i,t,T){const s=T.scenes[i];bg(g);iso.desat=0;iso.keep=false;iso.alpha=1;SCENES[i](g,iso,Math.max(0,t-s.t0),s.t1-s.t0);hud(g,i,Math.max(0,t-s.t0),s.t1-s.t0);}
export function drawFilm(g,t,T,iso){_g=g;let i=T.scenes.findIndex(s=>t>=s.t0&&t<s.t1);if(i<0)i=7;
 const c=T.scenes[i],HW=.34,nearEnd=i<7&&t>c.t1-HW,nearStart=i>0&&t<c.t0+HW;
 if(nearEnd||nearStart){const j=nearEnd?i:i-1,b=T.scenes[j+1].t0,f=clamp((t-b+HW)/(2*HW)),e=eio(f),front=lerp(H+140,-160,e);
  scene(g,iso,j,t,T);
  g.save();waveFront(g,front);g.clip();scene(g,iso,j+1,t,T);g.restore();
  g.save();g.lineJoin='round';waveFront(g,front);g.strokeStyle=WATER[2];g.lineWidth=70;g.stroke();waveFront(g,front);g.strokeStyle=WATER[0];g.lineWidth=26;g.stroke();g.restore();
 }else scene(g,iso,i,t,T);}
export function makeEvents(T){const ev=[],S=T.scenes,add=(t,type,o={})=>ev.push({t,type,...o});
 for(let i=0;i<14;i++)add(dropT(i),'drop',{i});
 const a=S[1].t0;add(a+.2,'manhole');add(a+3.3,'river-over');add(a+4.6,'car-stall');
 const b=S[2].t0;add(b+.1,'infiltrate');add(b+3.1,'crack');add(b+3.3,'slide');add(b+6.1,'mud-hit');
 const c=S[3].t0;add(c+.1,'current');add(c+4.3,'bridge');add(c+5.7,'bridge-splash');
 const e=S[4].t0;add(e+.2,'crop');add(e+3.3,'truck-stuck');for(let i=0;i<8;i++)add(e+3.4+i*.33,'crate',{i});
 const f=S[5].t0;add(f+.5,'spark');add(f+.95,'blackout');add(f+3.0,'cut');add(f+3.9,'crack-pipe');
 const g=S[6].t0;for(let i=0;i<9;i++)add(g+i*.5,'steps');
 const h=S[7].t0;for(let i=0;i<8;i++)add(h+.45+i*.625,'floor',{i});add(h+5.3,'question-plate');
 for(let i=0;i<7;i++)add(S[i+1].t0-.34,'tide');
 return ev.sort((p,q)=>p.t-q.t);}
