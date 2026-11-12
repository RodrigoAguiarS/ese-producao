import {context,coastView,globeView,pad,plate,line,text} from '/art.js';
const M=await(await fetch('/work/episode.json')).json(),c=document.getElementById('c'),g=c.getContext('2d');
for(const [family,file] of [['Raj','Rajdhani-SemiBold.ttf'],['RajLight','Rajdhani-Regular.ttf'],['Mono','ShareTechMono-Regular.ttf']]){const f=new FontFace(family,`url(/episode/fonts/${file})`);await f.load();document.fonts.add(f);}
context(g);
// Original near-black stage, cyan dot-grid and true-perspective projector; new static framing.
const grad=g.createRadialGradient(530,1100,80,540,1050,1080);grad.addColorStop(0,'#102d3c');grad.addColorStop(.65,'#04131e');grad.addColorStop(1,'#01070d');g.fillStyle=grad;g.fillRect(0,0,1080,1920);
for(let j=0;j<31;j++)for(let i=0;i<18;i++){g.fillStyle=`rgba(113,199,227,${.06+.06*Math.sin(i*.23+j*.18)**2})`;g.fillRect(44+i*60,130+j*58,1.6,1.6);}
pad(37);g.save();g.translate(125,385);g.scale(.68,.68);coastView();g.restore();
// Context view uses the very same coastline globe, not a new disaster image.
g.save();g.translate(48,615);g.scale(.3,.3);globeView();g.restore();
// Restrained two-pass glow only on the wireframe model, before title and annotation plates.
const glow=document.createElement('canvas');glow.width=270;glow.height=480;glow.getContext('2d').drawImage(c,0,0,270,480);
g.save();g.globalCompositeOperation='screen';for(const [blur,a] of [[4,.20],[16,.10]]){g.filter=`blur(${blur}px)`;g.globalAlpha=a;g.drawImage(glow,0,0,1080,1920);}g.restore();
plate(66,263,948,520);
const lines=[['E SE',134,407],['A TERRA PARASSE',100,520],['POR CINCO',106,631],['SEGUNDOS?',125,759]],bounds=[];
for(const [str,size,y] of lines){text(str,540,y,size,'#effaff','Raj','center');g.font=`${size}px Raj`;const m=g.measureText(str);bounds.push({text:str,x0:540-m.width/2-3,x1:540+m.width/2+3,y0:y-m.actualBoundingBoxAscent-3,y1:y+5,size});}
plate(683,820,330,164);text('5 s',848,921,110,'#edb168','RajLight','center');text('INTERVALO HIPOTÉTICO',848,961,19,'#8cddf5','Mono','center');
plate(72,1370,610,65);text('HIPÓTESE / ILUSTRAÇÃO',377,1412,28,'#8cddf5','Mono','center');
for(let j=0;j<13;j++){const y=870+j*35;line([[65,y],[j%3===0?83:74,y]],'#8cddf5',1,.3);}
const logo=new Image();logo.src='/logo';await logo.decode();g.drawImage(logo,828,1235,162,162);
const display=lines.map(x=>x[0]).join(' ');if(display!==M.title.toUpperCase())throw Error('Title mismatch');
window.THUMBNAIL={title:M.title,display_text:display,text_bounds:bounds,logo:{x:828,y:1235,width:162,height:162},source_scene:5,source_time:37.009,subject:'original continuous wireframe coastal wave and buildings, original globe inset and projector',science_note:'HIPÓTESE / ILUSTRAÇÃO',locked_value:'5 s (hypothetical interval, not a wave prediction)'};window.READY=true;
