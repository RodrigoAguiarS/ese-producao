import {EseOutro} from '/core/branding/ese-outro/ese-outro.js';
import {Iso} from './engine.js';
import {drawFilm,makeEvents,sceneTexts,setDur,LABELS,W,H,font,BG,INK} from './film.js';
const T=await(await fetch('timeline.json')).json(),cfg=await(await fetch('outro.json')).json();
await document.fonts.ready;
const C=document.querySelector('#film'),g=C.getContext('2d'),iso=new Iso(g,W,H);
setDur(T.scenes.map(s=>s.t1-s.t0));
const outro=await EseOutro.mount({total:T.duration,config:cfg,voiceEnd:Math.max(...T.cues.map(c=>c.speech_end))});
const SIZE=37,LH=50,MAXW=800;
const wrap=txt=>{g.font=font(SIZE,500);const out=[];let l='';for(const w of txt.split(' ')){const q=l?l+' '+w:w;if(g.measureText(q).width>MAXW&&l){out.push(l);l=w;}else l=q;}if(l)out.push(l);return out;};
const metrics=T.cues.filter(c=>c.display!=='question').map(c=>{const lines=wrap(c.text);if(lines.length>3)throw Error('Legenda > 3 linhas: '+c.id);const h=lines.length*LH+44;return{id:c.id,lines,x0:70,x1:960,y0:1392,y1:1392+h,size:SIZE};});
function subtitle(t){const c=T.cues.find(x=>t>=x.t0&&t<x.t1&&x.display!=='question');if(!c)return;const m=metrics.find(x=>x.id===c.id),u=t-c.t0,a=Math.min(1,u/.18)*Math.min(1,(c.t1-t)/.15);
 g.save();g.globalAlpha=Math.max(0,a);g.fillStyle='#F6F8F9';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.roundRect(m.x0,m.y0,m.x1-m.x0,m.y1-m.y0,12);g.fill();g.stroke();
 // chip de legenda: cubo isométrico
 const cx=m.x0+32,cy=m.y0+42;g.fillStyle='#2F8FA8';g.beginPath();g.moveTo(cx-13,cy-7);g.lineTo(cx,cy);g.lineTo(cx,cy+15);g.lineTo(cx-13,cy+8);g.fill();g.fillStyle='#1F6C85';g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+13,cy-7);g.lineTo(cx+13,cy+8);g.lineTo(cx,cy+15);g.fill();g.fillStyle='#62BDD0';g.beginPath();g.moveTo(cx,cy-14);g.lineTo(cx+13,cy-7);g.lineTo(cx,cy);g.lineTo(cx-13,cy-7);g.fill();
 g.fillStyle=INK;g.font=font(SIZE,500);g.textAlign='left';g.textBaseline='alphabetic';m.lines.forEach((l,i)=>g.fillText(l,m.x0+62,m.y0+54+i*LH));g.restore();}
function draw(t){t=Math.max(0,Math.min(63.999,t));g.setTransform(1,0,0,1,0,0);drawFilm(g,t,T,iso);subtitle(t);outro.render(t);}
window.DUR=T.duration;window.EV=[...makeEvents(T),...outro.events()].sort((a,b)=>a.t-b.t);
window.MOTION={rain:true,waterLevel:true,river:true,car:true,people:true,manhole:true,saturationFront:true,landslide:true,bridgeFall:true,cropWave:true,truck:true,sparks:true,blackoutWave:true,cutaway:true,contaminantFront:true,route:true,tents:true,tower:true};
window.STYLE_TECHNIQUES=['true-isometric','three-tone-faces','strata-cross-section','cutaway','frame-within-frame','focus-context','isotype-number','tracked-subject','route-line','scale-reveal'];
window.SCENES=LABELS;window.OUTRO_LAYOUT=outro.layout();window.OUTRO_INFO=outro.info();window.render=draw;
window.TEXTS=t=>{draw(t);let i=T.scenes.findIndex(s=>t>=s.t0&&t<s.t1);if(i<0)i=7;if(t>=T.outro.t0)return outro.texts(t);return [...sceneTexts(i,t-T.scenes[i].t0),...outro.texts(t)];};
window.SUBTITLE_METRICS=metrics;draw(0);window.READY=true;
