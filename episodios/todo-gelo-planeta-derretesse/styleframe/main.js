// Quadro de estilo: diorama único em placa flutuante, feito a partir do STYLE.md e da técnica do demo (sem seus adereços, rota ou composição).
import {Iso,tri,clamp,lerp,hash,hex,mix,person,TAU} from '/styles/iso-infographic/demo/engine.js';
const W=1080,H=1920,S=200,FONT='Bahnschrift,"Segoe UI",sans-serif',BG='#EEEDE3',INK='#262A33';
const LAND=tri('#A8BD88'),SAND=tri('#E8DBB6'),WATER=['#6FA9D8','#4F8FC6','#3A74A8'],SOIL=tri('#8C6A4A'),DEEP=tri('#5B4A44'),FOREST=tri('#5F8F57'),FOREST2=tri('#7BA766'),STEEL=tri('#9AA3AD'),CORAL=tri('#E0604B'),WHITE=tri('#F7F3E8');
const CITY=['#E3C9A6','#D8B8A4','#AFC2D6','#CDBFB4','#E9DCC4','#BFA890'].map(c=>tri(c));
const C0=[[0,126],[18,120],[34,104],[52,99],[70,83],[92,78],[112,60],[130,52],[150,35],[172,26],[200,10]];
const C1=[[0,168],[22,158],[46,134],[60,146],[84,118],[106,126],[130,94],[150,100],[170,64],[190,58],[200,46]];
const inP=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
const coast=f=>C0.map((p,i)=>[lerp(p[0],C1[i][0],f),lerp(p[1],C1[i][1],f)]);
const sea=c=>[[0,0],[200,0],...c.slice().reverse()];
const shift=(c,d)=>c.map(p=>[clamp(p[0]+d*.6,0,200),clamp(p[1]+d*.8,0,200)]);
const HILL={x:150,y:158};
const hillH=(x,y)=>Math.max(0,1-Math.hypot(x-HILL.x,y-HILL.y)/46);
const B=[],TR=[];
for(let i=0;i<1500&&B.length<320;i++){const x=6+hash(i)*188,y=6+hash(i+900)*188;if(inP(x,y,sea(C0))||hillH(x,y)>.02)continue;if(inP(x,y,sea(shift(C1,28)))){const s=(x+y)%9<1.4;if(s)continue;B.push({x,y,w:3+hash(i+3)*4.5,d:3+hash(i+5)*4.5,h:2.5+hash(i+7)*hash(i+11)*17,c:CITY[Math.floor(hash(i+13)*CITY.length)],r:hash(i+17)});}}
for(let i=0;i<3200&&TR.length<520;i++){const x=4+hash(i+4000)*192,y=4+hash(i+5000)*192,h=hillH(x,y);if(inP(x,y,sea(C0)))continue;if(h>.02&&hash(i+1)<.92||(h<=.02&&!inP(x,y,sea(shift(C1,30)))&&hash(i+2)<.35))TR.push({x,y,z:h*16,s:1.3+hash(i+6)*1.5,k:hash(i+8)});}
const ROUTE=[[92,120],[108,132],[122,142],[136,150],[148,156]];
const LEVEL=l=>Math.round(l);
function txt(g,s,x,y,{size=30,w=600,track=0,align='left',color=INK}={}){g.save();g.font=`${w} ${size}px ${FONT}`;g.textAlign=align;g.letterSpacing=track+'px';g.lineJoin='round';g.strokeStyle=BG;g.lineWidth=14;g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y);g.restore();}
function pin(g,sx,sy,up,len,title,num,unit,dir=1){g.save();g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,sy-up);g.lineTo(sx+dir*len,sy-up);g.stroke();g.beginPath();g.arc(sx,sy,7.5,0,TAU);g.fillStyle='#FFFDF6';g.fill();g.stroke();g.beginPath();g.arc(sx,sy,3,0,TAU);g.fillStyle=INK;g.fill();g.restore();const x=sx+dir*(len+14),a=dir>0?'left':'right';txt(g,title,x,sy-up-14,{size:27,track:3.4,align:a});if(num){txt(g,num,x,sy-up+50,{size:58,w:300,align:a});if(unit){g.save();g.font=`300 58px ${FONT}`;const m=g.measureText(num).width;g.restore();txt(g,unit,x+(dir>0?m+10:-m-10),sy-up+50,{size:29,w:500,align:a});}}}
function cloud(g,x,y,s){g.fillStyle='rgba(120,110,95,.2)';g.beginPath();g.ellipse(x+6,y+24*s,44*s,9*s,0,0,TAU);g.fill();g.fillStyle='#FBF8F0';[[0,0,30],[-30,8,20],[30,9,21],[12,-11,20]].forEach(([a,b,r])=>{g.beginPath();g.arc(x+a*s,y+b*s,r*s,0,TAU);g.fill();});}
const C=document.querySelector('canvas'),g=C.getContext('2d'),iso=new Iso(g,W,H);
function render(t){const f=clamp(t),L=f*28,cf=f;g.setTransform(1,0,0,1,0,0);g.fillStyle=BG;g.fillRect(0,0,W,H);g.fillStyle='rgba(38,42,51,.08)';for(let y=0;y<H;y+=42)for(let x=(y/42&1)*36;x<W;x+=72){g.beginPath();g.arc(x,y,1.8,0,TAU);g.fill();}
 const k=3.22;iso.cam={x:100,y:100,z:0,k};
 g.save();g.filter='blur(30px)';g.fillStyle='rgba(70,55,45,.32)';const sh=[[0,0],[S,0],[S,S],[0,S]].map(p=>iso.P(p[0],p[1],-26));g.beginPath();sh.forEach((p,i)=>i?g.lineTo(p[0],p[1]+16):g.moveTo(p[0],p[1]+16));g.fill();g.restore();
 iso.box(0,0,-20,S,S,6,DEEP,{bias:-9e3});iso.box(0,0,-14,S,S,7,SOIL,{bias:-8e3});iso.box(0,0,-7,S,S,7,tri('#A98561'),{bias:-7e3});
 iso.box(0,0,-.2,S,S,.2,LAND,{bias:-6e3});iso.flush();
 const c=coast(cf);const SP=sea(c);
 iso.flat(sea(shift(c,5.5)),0,SAND[0],{layer:0,bias:1});iso.flat(SP,0,WATER[0],{layer:0,bias:2});
 iso.flat(sea(shift(c,-3)),0,WATER[1],{layer:0,bias:3});iso.flat(sea(shift(c,-14)),0,hex(mix(WATER[1],WATER[2],.45)),{layer:0,bias:4});
 for(let i=0;i<70;i++){const x=hash(i*3)*200,y=hash(i*7)*200;if(!inP(x,y,SP))continue;iso.line3([[x,y,0],[x+3,y-1.2,0]],'#D8E9F6',1.5,{layer:0,depth:-900,now:false});}
 // ilhota baixa e farol
 const isl=[[58,44],[72,40],[80,50],[70,58],[56,54]];const sk=1-clamp(f*2.4);if(sk>0){iso.flat(isl.map(p=>[65+(p[0]-65)*sk,48+(p[1]-48)*sk]),0,SAND[0],{layer:0,bias:6});}
 iso.cyl(66,48,0,1.9,9,WHITE,{n:12,bias:30});iso.cyl(66,48,3.2,1.95,2.2,CORAL,{n:12,bias:31});iso.cone(66,48,9,2.2,2.2,CORAL,{n:8,bias:32});
 const flooded=(x,y)=>inP(x,y,SP);
 iso.flat(hullPts(HILL.x,HILL.y,47),0,hex(mix(LAND[0],'#7FA35F',.6)),{layer:0,bias:7});
 for(const b of B){const fl=flooded(b.x+b.w/2,b.y+b.d/2);if(fl){const h=Math.max(.5,b.h-L*.42);if(b.h-L*.42<.3)continue;iso.box(b.x,b.y,0,b.w,b.d,h,b.c,{bias:5});iso.flat([[b.x-.7,b.y-.7],[b.x+b.w+.7,b.y-.7],[b.x+b.w+.7,b.y+b.d+.7],[b.x-.7,b.y+b.d+.7]],.02,'#BFDCF0',{layer:0,bias:9,a:.9});}else{iso.box(b.x,b.y,0,b.w,b.d,b.h,b.c,{bias:6});if(b.r>.55)iso.box(b.x+b.w*.3,b.y+b.d*.3,b.h,b.w*.3,b.d*.3,.9,STEEL,{bias:7});}}
 for(const T of TR){if(flooded(T.x,T.y))continue;const t3=T.k>.5?FOREST:FOREST2;if(T.k>.3)iso.cone(T.x,T.y,T.z,T.s,T.s*2.5,t3,{n:6,bias:2});else{iso.box(T.x-.2,T.y-.2,T.z,.4,.4,1,SOIL,{bias:1});iso.sphere(T.x,T.y,T.z+1.7,T.s*.95,t3,{bias:3});}}
 const bt=(x,y,c)=>{iso.box(x,y,0,4,1.4,.8,c,{bias:12});iso.box(x+1,y+.3,.8,1.4,.8,.8,WHITE,{bias:13});};bt(36,22,CORAL);bt(112,16,tri('#E0C46A'));bt(84,30,WHITE);
 iso.flush();
 const line=C0.map(p=>iso.P(p[0],p[1],.1));g.save();g.strokeStyle=INK;g.lineWidth=2.4;g.setLineDash([11,8]);g.beginPath();line.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore();
 if(f>.05){const r=ROUTE.map(p=>iso.P(p[0],p[1],.2));g.save();g.strokeStyle=CORAL[1];g.lineWidth=3;g.setLineDash([10,7]);g.beginPath();r.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore();for(let i=0;i<6;i++){const u=(i+.5)/6*(ROUTE.length-1),s=Math.floor(u),q=u-s,x=lerp(ROUTE[s][0],ROUTE[s+1][0],q),y=lerp(ROUTE[s][1],ROUTE[s+1][1],q),[a,b]=iso.P(x,y,0);g.save();g.translate(a,b);g.scale(13,13);person(g,{body:CORAL[1],h:1.3,skin:'#C98B62'});g.restore();}}
 cloud(g,200,812,.9);cloud(g,860,1052,.75);cloud(g,560,1320,.7);
 const[lx,ly]=iso.P(66,48,11);pin(g,lx,ly,250,70,'FAROL','','',-1);
 const[cx,cy]=iso.P(30,114,.2);pin(g,cx,cy,150,44,'COSTA','HOJE','',-1);
 const[wx,wy]=iso.P(110,62,0);pin(g,wx,wy,300,60,'NÍVEL DO MAR',`+${LEVEL(L)}`,'m',1);
 if(f>.05){const[hx,hy]=iso.P(148,154,14);pin(g,hx,hy,-300,60,'TERRA ALTA','','',1);}
 txt(g,'SEM ESCALA',1016,1858-306,{size:24,track:3,align:'right',w:500});
 txt(g,'E SE TODO O GELO DERRETESSE?',540,330,{size:40,track:4.4,align:'center'});txt(g,'CENÁRIO HIPOTÉTICO · MILHARES DE ANOS',540,384,{size:26,w:500,track:2,align:'center'});}
function hullPts(x,y,r){const a=[];for(let i=0;i<32;i++){const t=i/32*TAU;a.push([x+Math.cos(t)*r*(1+.08*Math.sin(3*t)),y+Math.sin(t)*r*(1+.06*Math.sin(5*t+1))]);}return a;}
window.DUR=2;window.EV=[];window.TEXTS=()=>[];window.render=render;await document.fonts.ready;render(0);window.READY=true;
