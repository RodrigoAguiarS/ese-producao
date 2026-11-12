import {EseOutro} from '/core/branding/ese-outro/ese-outro.js';
import {FB,C,W,H,HEX,T as TRANSPARENT,makeLUTs,present,mosaic,seg,ease,mod} from './shared/px.js';
import {text,wrapPx} from './shared/font.js';
import {REG,report,win,dialog,hudM,DLG} from './shared/ui.js';
import {person,car} from './shared/sprites.js';
import {portrait} from './shared/extra.js';
import {drawRun} from './scenes/alley.js';
import {racks} from './assets.js';
import {hero,bike,train,rails,warehouse,interior,crate,terminal,securityCam,observer} from './world.js';
const ctx=document.querySelector('#game').getContext('2d'),LUT=makeLUTs();
const T=await(await fetch('timeline.json')).json(),O=await(await fetch('outro.json')).json();
const S=Object.fromEntries(T.scenes.map(s=>[s.id,s])),Q=Object.fromEntries(T.cues.map(c=>[c.id,c]));
const outro=await EseOutro.mount({total:T.duration,config:O,voiceEnd:Math.max(...T.cues.map(c=>c.speech_end))});
function label(f,s,x,y,c=C.white,id=s){report(id,s,text(f,s,x,y,c,C.ink));}
function panel(f,lines,y=80,col=C.white){win(f,10,y,150,12+lines.length*10,'night');lines.forEach((s,i)=>label(f,s,18,y+6+i*10,col));}
function arrow(f,x,y,t){let b=Math.floor(t*4)%2;f.tri(x-4,y+b,x+4,y+b,x,y+6+b,C.yellow);}
const SC=t=>T.scenes.find(s=>t>=s.t0&&t<s.t1)||S.s08;
const E=[],ev=(t,type,o={})=>E.push({t:+t.toFixed(3),type,...o});
const action={s01:[[.35,'step'],[.75,'step'],[1.2,'click'],[1.3,'scan']],s02:[[-.2,'drive',{dur:6.2}],[2.2,'honk'],[5.5,'rail',{dur:7.5}]],s03:[[0,'drive',{dur:6.8}],[0,'rail',{dur:6.8}],[4.4,'honk']],s04:[[0,'rail',{dur:7}],[1.2,'jump'],[2.7,'metal'],[3.2,'door'],[4.5,'step'],[4.9,'step'],[5.3,'step']],s05:[[0,'rail',{dur:8}],[.5,'step'],[.9,'step'],[1.3,'step'],[2,'click'],[2.2,'scan']],s06:[[0,'rail',{dur:7}],[.5,'click'],[1.4,'scan'],[3,'click']],s07:[[0,'rail',{dur:7}],[.8,'alert'],[3.1,'heart'],[4,'servo']],s08:[[-.3,'servo'],[1.7,'click']]};
for(const s of T.scenes){for(const[u,ty,o]of action[s.id])ev(s.t0+u,ty,o);if(s.t0>0)ev(s.t0,'whoosh',{mosaic:true});}
for(const c of [Q.s05,Q.s06]){const a=c.speech_end+.03,b=Math.min(c.t1-.03,S[c.scene].t1-.05);if(b-a>=.4)ev(a,'silence',{dur:b-a});}
E.push(...outro.events());
function s1(f,t,u){
 drawRun(f,t,{cam:650,luts:[LUT.noite,LUT.noite,LUT.noite]});bike(f,115,172,t,false,false);
 hero(f,76+8*ease.io(seg(u,.1,1.2)),172,t,u<1.2?'walk':'wave');terminal(f,t,90,137,u>1.2);
 panel(f,['TREM 07','DESTRUIÇÃO PREVISTA:','00:00','FALTAM 23 MINUTOS'],80,C.cyan);
}
function s2(f,t,u){
 const cam=Math.round(690+u*u*22/(u+1));drawRun(f,t,{cam,luts:[LUT.noite,LUT.noite,LUT.noite]});
 for(let i=0;i<3;i++){let x=mod(250+i*110-cam-u*35,380)-60;f.blit(car(i%2?'van':'taxi',{f:Math.floor(t*15)%4}),x,140,true,LUT.lit);}
 bike(f,36+12*ease.o(seg(u,0,1)),173,t);arrow(f,143,100,t);
 if(u>2.5){for(let i=-1;i<11;i++){let x=i*21-mod(cam,21);f.line(x,170,x+8,184,C.steel);}f.hl(0,174,180,C.silver);}
}
function s3(f,t,u){
 const cam=Math.round(1250-u*30);drawRun(f,t,{cam,luts:[LUT.noite,LUT.noite,LUT.noite]});rails(f,t,cam,157);
 const front=50+24*u;for(let i=5;i>=0;i--)train(f,front-i*82,163,t,i,2);
 bike(f,12+15*u,173,t);arrow(f,Math.max(40,Math.min(140,front-2*82+48)),105,t);
}
function s4(f,t,u){
 warehouse(f,t,1440+u*68);train(f,40,172,t,3,3);train(f,166,172,t,2,3);train(f,-86,172,t,4,3);
 // Door and handrail are anchored to the followed wagon at x107.
 f.rect(105,116,22,42,C.ink);f.rect(107,118,18,38,C.night);f.vl(103,116,39,C.yellow);f.hl(102,157,29,C.silver);
 const p=ease.io(seg(u,1.2,2.7)),hx=68+46*p,gy=174-20*p-18*Math.sin(p*Math.PI);
 if(u<1.2)bike(f,38+25*u,174,t);else bike(f,68-125*ease.o(seg(u,1.2,3.8)),174,t,false,u<3.8);
 if(u>=1.2&&u<2.7){hero(f,hx,gy,t,'wave');if(p>.7)f.line(hx+5,gy-26,103,128,C.skin);}
 else if(u>=2.7&&u<3.5){const a=new FB();a.d.fill(TRANSPARENT);hero(a,114+4*seg(u,2.7,3.5),154,t,'walk');for(let y=117;y<157;y++)for(let x=105;x<128;x++){let c=a.get(x,y);if(c!==TRANSPARENT)f.px(x,y,c);}}
 // Aft door slides aside, revealing actual cargo before the next interior shot.
 if(u>=3.5){const open=ease.o(seg(u,3.5,4.2));f.rect(46,109,Math.round(103*open),49,C.night);if(open>.8){crate(f,51,142,22);terminal(f,t,129,129,false);hero(f,111+17*ease.io(seg(u,4.3,5.6)),158,t,u<5.6?'walk':'stand');}}
 arrow(f,116,102,t);
}
function s5(f,t,u){
 const cam=Math.round(27*ease.io(seg(u,0,3)));interior(f,t,cam,true);
 hero(f,47+26*ease.io(seg(u,.2,2)),173,t,u<2?'walk':'wave');terminal(f,t,78,145,u>2);
 panel(f,['PROJETO ORÁCULO','MILHARES DE PERFIS'],80,C.cyan);
}
function s6(f,t,u){
 interior(f,t,24,false);hero(f,59,173,t,'wave');terminal(f,t,78,143,true);
 panel(f,['HUMBERTO ARAGÃO','MALETA 01: REGISTRADA','PONTE 02: REGISTRADA','FAROL: REGISTRADO'],80,C.cyan);
 f.rect(68,142,4,3,C.skin);f.line(64,149,70,143,C.skin);
}
function s7(f,t,u){
 interior(f,t,24,false);const step=8*ease.o(seg(u,2.6,3.5));hero(f,59-step,173,t,u<2.6?'wave':u<3.5?'walk':'stand',u>3.4);terminal(f,t,78,143,true);
 panel(f,['PREVISÃO 003','ALVO SERÁ ELIMINADO','MISSÃO 04','AMANHÃ 00:04'],80,C.cyan);
 securityCam(f,146,138-Math.round(5*ease.o(seg(u,3,5))),t,59-step);
 if(u>3)arrow(f,146,113,t);
}
function s8(f,t,u){observer(f,t,u);}
const F=[null,s1,s2,s3,s4,s5,s6,s7,s8];
const CLOCK=['23:37','23:37','23:37','23:38','23:38','23:38','23:39','23:39'];
const OBJ=['LEIA A PREVISÃO','ALCANCE O TREM','ACHE O ACESSO','ENTRE NO VAGÃO','INVESTIGUE A CARGA','ACESSE O REGISTRO','PREVISÃO 003','VOCÊ ESTÁ SENDO VISTO'];
function compose(t){REG.list=[];const sc=SC(t),i=+sc.id.slice(1),u=t-sc.t0,f=new FB();
 if(new URLSearchParams(location.search).has('sheet')){f.rect(0,0,180,320,C.nslate);for(let k=0;k<4;k++){hero(f,25+k*43,104,k*.1,k===3?'wave':'walk');f.blit(portrait('beto',{talk:k===1,blink:k===2}),8+k*43,122);}bike(f,25,220,t);train(f,85,220,t,0,2);racks(f,t,18,251,true);return f;}
 F[i](f,t,u);
 for(const sc of T.scenes.slice(1))if(Math.abs(t-sc.t0)<.25){const k=1-Math.abs(t-sc.t0)/.25;mosaic(f,[1,2,4,8][Math.min(3,Math.floor(k*4))]);}
 hudM(f,{t,clock:CLOCK[i-1],coins:'0120',obj:OBJ[i-1],objCol:i>=7?C.cyan:C.white});
 const cue=T.cues.find(c=>c.display==='subtitle'&&t>=c.t0&&t<c.t1);if(cue)dialog(f,cue,t,'night');return f;}
window.DUR=64;window.EV=E;window.OUTRO_LAYOUT=outro.layout();
window.render=t=>{present(compose(t),LUT.dia,ctx);outro.render(t);};window.TEXTS=t=>{compose(t);return[...REG.list,...outro.texts(t)];};
window.PAGE_INFO=()=>({outro:outro.info(),native:{w:W,h:H,scale:6},palette:HEX,scenes:T.scenes,subtitles:T.cues.filter(c=>c.display==='subtitle').map(c=>({id:c.id,lines:wrapPx(c.text.toUpperCase(),DLG.w-18).length,x0:60,x1:960,y0:1056,y1:1056+Math.max(36,wrapPx(c.text.toUpperCase(),DLG.w-18).length*10+14)*6,boxShown:true})),motion:{train_14_21:{x0:50,x1:218},bike_14_21:{x0:12,x1:117},boarding:{leave:22.2,grip:23.7,inside:25.2}},clocks:CLOCK,objectives:OBJ});window.READY=true;
