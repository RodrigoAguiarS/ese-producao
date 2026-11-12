// Thumbnail only. Reuses the delivered episode's geometry and printing engine, read-only.
import {buildGlobe} from '/episode/src/globe.js';
import {buildLand} from '/episode/src/geo.js';
import {makeTextures} from '/episode/src/silk.js';
import {PAPER,FD,ink,inkFinish,paperSheet,textPart,stepRings,circlePath,rectPath,starField,contrast} from '/episode/src/kit.js';
const M=await (await fetch('/work/episode.json')).json();
for(const [family,url,weight] of [['BarlowC','/episode/fonts/BarlowCondensed-SemiBold.ttf','600'],['Josefin','/episode/fonts/JosefinSans.ttf','100 700']]){
 const f=new FontFace(family,`url(${url})`,{weight});await f.load();document.fonts.add(f);
}
const c=document.getElementById('c'),g=c.getContext('2d');
const P={sky:'#0A1130',sea:'#2C84A0',land:'#E5B25C',coral:'#F4623F',ochre:'#F6B24C',shade:'#2B4778'};
// Six inks + bare cream paper. The darkest ink also supplies the unlit globe.
const T=makeTextures(PAPER,7),land=buildLand(await (await fetch('/episode/src/coastlines.geojson')).json());
const gl=buildGlobe({R:208,CX:525,CY:1130,az:160,elev:9,roll:-10,decl:23.44,N:44000,seed:808,lonC:-30,land,sizeK:1,shadowStep:.4});
paperSheet(g,T,0,0,1080,1920);
const print=(path,color,reg=[2,-1])=>ink(g,{path},{color,reg,sheen:.25});
print(rectPath(0,0,1080,1920),P.sky,[0,0]);
print(starField(88,110,[50,700,980,850],.7,2.2),PAPER,[0,0]);
// Same sunrise vector and stepped sun geometry as scene 8, enlarged as a focal silhouette.
const [cr,sr]=gl.cam.rot,Sv=gl.cam.toView(gl.s),sx0=Sv[0]*cr-Sv[1]*sr,sy0=Sv[0]*sr+Sv[1]*cr,l=Math.hypot(sx0,sy0),dist=208*.55;
const sx=525+sx0/l*dist,sy=1130+sy0/l*dist,r=208*.6;
print(stepRings(sx,sy,r*1.05,r*2.05,9,.6),P.coral);
print(stepRings(sx,sy,r,r*1.55,5,.6),P.ochre);
print(circlePath(sx,sy,r),P.ochre);
const rings=pre=>{for(const [suffix,col] of [['Um',P.shade],['IceDim',P.shade],['Ice',PAPER],['Rock',P.coral],['Dust',P.ochre]])print(gl.FP[pre+suffix],col);};
rings('b'); print(gl.disc,P.sky);
g.save();g.clip(gl.disc);g.clip(gl.lit);print(gl.disc,P.sea);print(gl.landP,P.land);print(gl.capN,PAPER);g.restore();
rings('f');
// Full canonical title; only case and line breaks change.
const lines=[['E SE',150,390,P.ochre],['A TERRA TIVESSE',94,495,PAPER],['ANÉIS COMO',130,620,PAPER],['SATURNO?',140,755,PAPER]];
const bounds=[];
for(const [text,size,y,color] of lines){
 g.font=`600 ${size}px ${FD}`;const m=g.measureText(text);
 ink(g,textPart(text,540,y,size,FD,{align:'center',track:2}),{color,reg:[1,1]});
 bounds.push({text,x0:540-m.width/2-text.length,y0:y-m.actualBoundingBoxAscent,x1:540+m.width/2+text.length,y1:y+2,size,contrast:contrast(color,P.sky)});
}
inkFinish(g,T,0,0,1080,1920,.6,.55);
const logo=new Image();logo.src='/logo';await logo.decode();
g.drawImage(logo,788,1229,162,162);
const expected=M.title.toLocaleUpperCase('pt-BR');
if(lines.map(x=>x[0]).join(' ')!==expected)throw Error('Title mismatch');
window.THUMBNAIL={title:M.title,display_text:expected,text_bounds:bounds,logo:{x:788,y:1229,width:162,height:162},subject:{x0:10,y0:800,x1:1045,y1:1340},palette:P,source_scene:8};
window.READY=true;
