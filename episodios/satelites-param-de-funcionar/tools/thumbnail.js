import {canvas,vgrad,airbrush,rng} from '/episode/src/cel.js';
import {makePost} from '/episode/src/post.js';
import {context,earthPlate,satellite} from '/art.js';
const M=await(await fetch('/work/episode.json')).json(),W=1080,H=1920;
const f=new FontFace('Barlow','url(/episode/fonts/BarlowCondensed-SemiBold.ttf)',{weight:'600'});await f.load();document.fonts.add(f);
const out=document.getElementById('c'),[scene,g]=canvas(W,H),[em,e]=canvas(W,H),[sub,s]=canvas(W,H);
context(g,e);const earth=earthPlate(),R=rng(6181);
vgrad(g,0,0,W,H,[[0,'#080e26'],[.6,'#10243c'],[1,'#153f57']]);e.fillStyle='#000';e.fillRect(0,0,W,H);
for(let i=0;i<240;i++){let x=R()*W,y=R()*H,r=R()*1.4+.4;g.fillStyle='#b0d2df';g.globalAlpha=.4+R()*.6;g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.globalAlpha=1;
// The opening's intact communication satellite after signal loss, recomposed close to camera.
airbrush(g,535,1480,675,675,'#5bbadb',.25,.6);airbrush(e,535,1480,640,640,'#337d9d',.16,.6);
g.drawImage(earth,-90,855,1250,1250);
satellite(520,1110,1.38,-.12,0,false,4.8);
satellite(195,1290,.32,-.25,1,false,4.8);
satellite(667,1420,.24,.3,2,false,4.8);
// Complete original title, chrome lettering, cream edges and restrained neon emissive plate.
const lines=[['E SE',150,400],['TODOS OS SATÉLITES',100,520],['ARTIFICIAIS DA TERRA',96,630],['PARASSEM DE',112,730],['FUNCIONAR?',130,865]],bounds=[];
for(const [text,size,y] of lines){
 g.save();g.font=`italic 600 ${size}px Barlow`;g.textAlign='center';g.lineJoin='round';g.lineWidth=10;g.strokeStyle='#101c36';
 const m=g.measureText(text),gr=g.createLinearGradient(0,y-size,0,y);for(const [p,col] of [[0,'#91c8de'],[.38,'#f6f2d4'],[.43,'#faf5df'],[.49,'#6c638f'],[.72,'#d49b9e'],[1,'#edcf98']])gr.addColorStop(p,col);
 g.strokeText(text,540,y);g.fillStyle=gr;g.fillText(text,540,y);
 e.save();e.font=g.font;e.textAlign='center';e.fillStyle='#acb6d0';e.globalAlpha=.12;e.fillText(text,540,y);e.restore();
 bounds.push({text,x0:540-m.actualBoundingBoxLeft-6,x1:540+m.actualBoundingBoxRight+6,y0:y-m.actualBoundingBoxAscent-6,y1:y+8,size});g.restore();
}
const logo=new Image();logo.src='/logo';await logo.decode();s.drawImage(logo,788,1229,162,162);
makePost(out).render(scene,em,144,sub,{scan:.11,grille:.025,bleed:2.4,rshift:.65,noiseA:.003,corner:.11,bloom:.55,halo:.13,glow:.13,sk:.035,lift:.01,contrast:.08,expo:1.03,track:0});
const display=lines.map(x=>x[0]).join(' ');if(display!==M.title.toUpperCase())throw Error('Title mismatch');
window.THUMBNAIL={title:M.title,display_text:display,text_bounds:bounds,logo:{x:788,y:1229,width:162,height:162},source_scene:1,signal_on:false,subject:'intact communication satellite; Earth; no beams or explosion',hero:{cx:520,cy:1110,scale:1.38,angle:-.12},post:'original episode src/post.js, identical movie settings, fixed frame 144'};window.READY=true;
