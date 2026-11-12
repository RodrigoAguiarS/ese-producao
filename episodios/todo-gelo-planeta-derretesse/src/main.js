import {EseOutro} from '/core/branding/ese-outro/ese-outro.js';
import {Iso} from './engine.js';
import {drawFilm,makeEvents,setBounds,loadMaps,frameTexts,level,W,H,font,INK} from './film.js';
const T=await(await fetch('timeline.json')).json(),cfg=await(await fetch('outro.json')).json(),MAP=await(await fetch('assets/map.json')).json();
await document.fonts.ready;setBounds(T);await loadMaps(MAP);
const C=document.querySelector('#film'),g=C.getContext('2d'),iso=new Iso(g,W,H);
const outro=await EseOutro.mount({total:T.duration,config:cfg,voiceEnd:Math.max(...T.cues.map(c=>c.speech_end))});
const SIZE=38,LH=50,MAXW=790,Y0=1460;
const wrap=txt=>{g.font=font(SIZE,500);const out=[];let l='';for(const w of txt.split(' ')){const q=l?l+' '+w:w;if(g.measureText(q).width>MAXW&&l){out.push(l);l=w;}else l=q;}if(l)out.push(l);return out;};
const metrics=T.cues.filter(c=>c.display!=='question').map(c=>{const lines=wrap(c.text);if(lines.length>3)throw Error('Legenda > 3 linhas: '+c.id);const h=lines.length*LH+40;return{id:c.id,lines,x0:70,x1:960,y0:Y0,y1:Y0+h,size:SIZE};});
function subtitle(t){const c=T.cues.find(x=>t>=x.t0&&t<x.t1&&x.display!=='question');if(!c)return;const m=metrics.find(x=>x.id===c.id),u=t-c.t0,a=Math.min(1,u/.18)*Math.min(1,(c.t1-t)/.15);
 g.save();g.globalAlpha=Math.max(0,a);g.fillStyle='#FBF8EF';g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.roundRect(m.x0,m.y0,m.x1-m.x0,m.y1-m.y0,10);g.fill();g.stroke();
 const cx=m.x0+32,cy=m.y0+40;g.fillStyle='#4F8FC6';g.beginPath();g.moveTo(cx-12,cy-6);g.lineTo(cx,cy);g.lineTo(cx,cy+13);g.lineTo(cx-12,cy+7);g.fill();g.fillStyle='#3A74A8';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+12,cy-6);g.lineTo(cx+12,cy+7);g.lineTo(cx,cy+13);g.fill();g.fillStyle='#6FA9D8';g.beginPath();g.moveTo(cx,cy-12);g.lineTo(cx+12,cy-6);g.lineTo(cx,cy);g.lineTo(cx-12,cy-6);g.fill();
 g.fillStyle=INK;g.font=font(SIZE,500);g.textAlign='left';g.textBaseline='alphabetic';m.lines.forEach((l,i)=>g.fillText(l,m.x0+62,m.y0+52+i*LH));g.restore();}
function draw(t){t=Math.max(0,Math.min(T.duration-.001,t));g.setTransform(1,0,0,1,0,0);drawFilm(g,t,T,iso);subtitle(t);outro.render(t);}
window.DUR=T.duration;window.EV=[...makeEvents(T),...outro.events()].sort((a,b)=>a.t-b.t);
window.MOTION={iceMelt:true,seaLevel:true,tankFill:true,coastFlood:true,boats:true,cityFlood:true,mapFlood:true,routes:true,people:true,rays:true,conveyor:true,floeShrink:true,mangrove:true,saltWave:true,saltWedge:true,craneSink:true,glacierRetreat:true,globeMelt:true};
window.STYLE_TECHNIQUES=['true-isometric','three-tone-faces','floating-board','strata-cross-section','frame-within-frame','focus-context','isotype-number','route-line','two-boards-compared','scale-reveal'];
window.OUTRO_LAYOUT=outro.layout();window.OUTRO_INFO=outro.info();window.render=draw;window.LEVEL=level;
window.TEXTS=t=>{draw(t);return t>=T.outro.t0?outro.texts(t):[...frameTexts(),...outro.texts(t)];};
window.SUBTITLE_METRICS=metrics;draw(0);window.READY=true;
