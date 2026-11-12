import {drawSheet,engraveText,writeScript,roundelFrame,wrapLines,leader} from '/styles/engraving/demo/engine/plate.js';
import {EseOutro} from '/core/branding/ese-outro/ese-outro.js';
import {makeDrawings} from './drawings.js';
const T=await(await fetch('timeline.json')).json(),cfg=await(await fetch('outro.json')).json();
await Promise.all([document.fonts.load('500 52px "Bodoni Moda"'),document.fonts.load('italic 500 38px "Bodoni Moda"'),document.fonts.load('400 58px "Pinyon Script"')]);await document.fonts.ready;
const C=document.querySelector('#film'),g=C.getContext('2d');const W=1080,H=1920;
const A=makeDrawings(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,p)=>a+(b-a)*p;
const outro=await EseOutro.mount({total:T.duration,config:cfg,voiceEnd:Math.max(...T.cues.map(c=>c.speech_end))});
const titles=[['O OCEANO','SEM ONDAS'],['A ZONA DE','TRANSIÇÃO'],['ÁGUA NA','ESTRUTURA'],['A PROVA','BRASILEIRA'],['CABERIAM','VÁRIOS OCEANOS'],['QUANDO A','ROCHA MUDA'],['E SE TUDO','SUBISSE?'],['UM MUNDO','NUMA PEDRA']];
const notes=['Um reservatório invisível','410–660 km · esquema','O–H · esquema ampliado','Juína · 2014 · ilustração','Capacidade possível, não medida','Fusão parcial · pode ocorrer','Liberação súbita: ficção',''];
let boxes=[];
function text(id,txt,x,y,{size=42,italic=false,script=false,p=1,halo=false}={}){
 if(!txt||p<=0)return;const font=script?'Pinyon Script':'Bodoni Moda';
 if(halo){g.save();g.font=`${italic?'italic ':''}500 ${size}px "${font}"`;g.textAlign='center';g.lineJoin='round';g.strokeStyle='#f1e8d2';g.lineWidth=8;g.strokeText(txt,x,y);g.restore();}
 (script?writeScript:engraveText)(g,txt,x,y,{size,font,italic,weight:script?400:500,p});
 g.save();g.font=`${italic?'italic ':''}${script?400:500} ${size}px "${font}"`;let w=g.measureText(txt).width;g.restore();
 boxes.push({id,text:txt,x0:x-w/2-3,y0:y-size*1.1,x1:x+w/2+3,y1:y+size*.35});
}
function paint(a,u){a.wash.draw(g,u);a.ink.draw(g,u);}
function camera(i,u,span){let p=ease(u/Math.min(span,4.5)),s=1,x=0,y=0,r=0;
 if(i===0){s=Math.exp(lerp(Math.log(1.62),0,p));x=-25*(1-p);y=50*(1-p);}
 if(i===1){s=1.03;y=lerp(35,-20,p);x=-20;}
 if(i===2){s=lerp(.92,1.04,p);x=lerp(-15,0,p);}
 if(i===3){s=1.01;x=lerp(15,-24,p);}
 if(i===4){s=lerp(1.09,1,p);y=-10*(1-p);}
 if(i===5){s=1.02;r=lerp(-.025,.018,p);y=lerp(15,-12,p);}
 if(i===6){s=1+ease(u/span)*.018;}
 if(i===7){s=lerp(1.18,1,ease(u/7));x=10*(1-ease(u/7));}
 g.translate(540+x,820+y);g.rotate(r);g.scale(s,s);g.translate(-540,-820);
 return {s,x,y,r};}
function scene(i,u,span){drawSheet(g,{W,H,plate:[82,245,998,1655],tone:.22});
 // Rules are part of a pressed plate; labels are placed after the camera so they never drift/crop.
 g.save();g.strokeStyle='#1c1510';g.lineWidth=1.7;g.strokeRect(104,266,872,1365);g.lineWidth=.65;g.strokeRect(113,275,854,1347);g.restore();
 g.save();g.beginPath();g.rect(125,455,830,765);g.clip();camera(i,u,span);
 if(i===2){
  const p=ease(u/1.4),x=lerp(388,540,p),y=lerp(965,825,p),r=Math.exp(lerp(Math.log(95),Math.log(334),p));
  g.save();g.translate(x,y);g.scale(r/334,r/334);g.beginPath();g.arc(0,0,315,0,7);g.clip();g.fillStyle='#f1e8d2';g.fillRect(-350,-350,700,700);g.translate(-540,-825);paint(A[i],u);g.restore();roundelFrame(g,x,y,r,{p:cl(u/.7)});
 }else{paint(A[i],u);}
 if(i===3){const p=ease((u-1.2)/1.5),x=lerp(560,770,p),y=lerp(725,1030,p),r=lerp(35,130,p);leader(g,[575,745],[x-r*.75,y-r*.45],{p:cl((u-1.1)/1),w:1.2});g.save();g.translate(x,y);g.fillStyle='#f1e8d2';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.scale(r/145,r/145);paint(A[i].detail,u-1.2);g.restore();roundelFrame(g,x,y,r,{p:cl((u-.9)/.5)});}
 if(i===5){paint(A[i].melt,u-1.5);}
 if(i===7){let r=180;leader(g,[508,766],[645,730],{p:cl(u/1.2),w:1.3});g.save();g.translate(740,720);g.fillStyle='#f1e8d2';g.beginPath();g.arc(0,0,r,0,7);g.fill();paint(A[i].detail,u);g.restore();roundelFrame(g,740,720,r,{p:cl(u/.8)});}
 g.restore();
 let p=cl((u+.1)/.62);text(`title${i}a`,titles[i][0],540,350,{size:51,p});text(`title${i}b`,titles[i][1],540,413,{size:51,p});
 text(`note${i}`,notes[i],540,1263,{size:41,script:true,p:cl((u-.05)/.6)});
 if(i===1){text('mineral1','Wadsleyita',540,659,{size:38,italic:true,p:cl((u-.4)/.5),halo:true});text('mineral2','Ringwoodita',562,958,{size:38,italic:true,p:cl((u-.6)/.5),halo:true});text('depth1','410',228,640,{size:36,p:cl((u-.2)/.5)});text('depth2','660',228,1027,{size:36,p:cl((u-.2)/.5)});}
 if(i===3)text('local','Evidência local',540,1197,{size:36,italic:true,p:cl((u-.3)/.5)});
 if(i===6)text('surface','Superfície preservada',540,665,{size:32,italic:true,p:cl((u-.3)/.5)});
 // A held paper slip integrates subtitles with the print, up to two lines at a fixed size.
 let cue=T.cues.find(c=>c.display==='subtitle'&&T.scenes[i].t0+u>=c.t0&&T.scenes[i].t0+u<c.t1);
 if(cue){const lines=wrapLines(g,cue.text,864,{size:46,font:'Pinyon Script',weight:400});if(lines.length>2)throw Error('Legenda acima de 2 linhas: '+cue.id);
  let top=1292,bot=1437;g.save();g.shadowColor='rgba(55,35,18,.15)';g.shadowBlur=8;g.fillStyle='#f7f0df';g.beginPath();g.moveTo(120,top);for(let x=120;x<=950;x+=12)g.lineTo(x,top+2.5*Math.sin(x*1.7));g.lineTo(950,bot);for(let x=950;x>=120;x-=12)g.lineTo(x,bot+2*Math.sin(x));g.closePath();g.fill();g.restore();
  lines.forEach((s,k)=>writeScript(g,s,535,lines.length===1?1376:1347+k*61,{size:46,font:'Pinyon Script',p:1,color:'#1c1510'}));
 }
}
const events=[];
T.scenes.forEach((s,i)=>{
 events.push({t:s.t0,type:'press',scene:s.id},{t:s.t0+.1875,type:'burin',dur:2.6,scene:s.id},{t:s.t0+.1875,type:'letters',dur:.6,scene:s.id});
 if(i>0)events.push({t:s.t0-.375,type:'paper',dur:.75,scene:s.id,bridge:'J'});
 if([2,3,4,5,7].includes(i))events.push({t:s.t0+2.625,type:'wet',dur:1.7,scene:s.id});
 if([2,3,7].includes(i))events.push({t:s.t0+1.125,type:'scribe',dur:.75,scene:s.id});
 if([2,4].includes(i))events.push({t:s.t1-.1875,type:'burin-tail',dur:.65,scene:s.id,bridge:'L'});
});
window.DUR=T.duration;window.EV=[...events,...outro.events()].sort((a,b)=>a.t-b.t);window.OUTRO_LAYOUT=outro.layout();window.OUTRO_INFO=outro.info();
window.render=t=>{t=cl(t,0,64-1/300);g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);boxes=[];let i=T.scenes.findIndex(s=>t>=s.t0&&t<s.t1);if(i<0)i=7;let s=T.scenes[i],u=t-s.t0;scene(i,u,s.t1-s.t0);
 // Fresh sheet is physically laid from top right and settles: no opacity dissolve.
 if(i>0&&u<.32){let k=1-ease(u/.32);g.save();g.translate(1080*(1-k),-1920*(1-k));g.rotate(-.018*k);g.fillStyle='#f1e8d2';g.shadowColor='rgba(30,20,10,.25)';g.shadowBlur=25;g.fillRect(0,0,1080,1920);g.restore();}
 outro.render(t);
};
window.TEXTS=t=>{window.render(t);return [...boxes,...outro.texts(t)];};
window.SCIENCE={representation:'schematic illustration',no_free_ocean:true,capacity_not_inventory:true,conditional_release:true};
window.SUBTITLE_METRICS=T.cues.filter(c=>c.display==='subtitle').map(c=>{let lines=wrapLines(g,c.text,864,{size:46,font:'Pinyon Script',weight:400});g.font='400 46px "Pinyon Script"';let w=Math.max(...lines.map(s=>g.measureText(s).width));return {id:c.id,lines,width:w,x0:535-w/2,x1:535+w/2,y0:1296,y1:1425,size:46};});
window.render(0);window.READY=true;
