import {EseOutro} from '/core/branding/ese-outro/ese-outro.js';
import {FB,C,W,H,HEX,makeLUTs,present,mosaic,seg,ease,mod} from './shared/px.js';
import {text,measure,wrapPx} from './shared/font.js';
import {REG,report,win,dialog,hudM,DLG} from './shared/ui.js';
import {person,car} from './shared/sprites.js';
import {portrait,carTop,maleta} from './shared/extra.js';
import {drawLot} from './scenes/lot.js';
import {drawOrla} from './scenes/orla.js';
import {drawCity} from './scenes/chase.js';
import {drawRun} from './scenes/alley.js';
import {truck,truckTop,bridgeTop,bridgeSide,racks,trainForecast} from './mission.js';

const ctx=document.querySelector('#game').getContext('2d');
const T=await(await fetch('timeline.json')).json(),OUT=await(await fetch('outro.json')).json();
const LUT=makeLUTs(),S=Object.fromEntries(T.scenes.map(s=>[s.id,s])),Q=Object.fromEntries(T.cues.map(c=>[c.id,c]));
const outro=await EseOutro.mount({total:T.duration,config:OUT,voiceEnd:Math.max(...T.cues.map(c=>c.speech_end))});
const frames=t=>Math.floor(t*10)%4,wheels=t=>Math.floor(t*15)%4;
const SC=t=>T.scenes.find(s=>t>=s.t0&&t<s.t1)||S.s08;
const E=[];const ev=(t,type,o={})=>E.push({t:+t.toFixed(3),type,...o});
const events={s01:[[.3,'ring'],[1.1,'ring'],[1.7,'click'],[1.7,'ui-open']],s02:[[0,'door'],[.5,'drive',{dur:5.4}],[2,'honk']],s03:[[0,'drive',{dur:6.9}],[1.8,'swerve'],[3.8,'swerve'],[4.2,'honk']],s04:[[0,'drive',{dur:6.9}],[1.6,'swerve'],[3.6,'swerve'],[5,'honk']],s05:[[0,'drive',{dur:5.4}],[4.8,'brake',{dur:1.4}],[6.2,'alert']],s06:[[.1,'door'],[.65,'step'],[.95,'step'],[1.25,'step'],[1.55,'step'],[2,'step'],[3.5,'metal'],[5,'breath']],s07:[[1.8,'click'],[2,'scan'],[4.2,'sting']],s08:[[-.2,'rail'],[3.5,'blast']]};
for(const s of T.scenes){for(const [u,type,o]of events[s.id])ev(s.t0+u,type,o);if(s.t0>0)ev(s.t0,'whoosh',{mosaic:true});}
// Silêncios entre fim de fala e próxima ação, sem cortar nenhuma sílaba.
for(const c of [Q.s05,Q.s06]){const start=c.speech_end+.03,end=Math.min(c.t1-.03,S[c.scene].t1-.08);if(end-start>=.4)ev(start,'silence',{dur:end-start});}
E.push(...outro.events());
function label(f,str,x,y,col=C.white,id=str){report(id,str,text(f,str,x,y,col,C.ink));}
function plate(f,lines,y=82,color=C.white){win(f,10,y,150,lines.length*10+12,'night');lines.forEach((s,i)=>label(f,s,18,y+6+i*10,color));}
function arrow(f,x,y,t,col=C.yellow){const b=Math.floor(t*4)%2;f.tri(x-4,y+5+b,x+4,y+5+b,x,y+b,col);f.rect(x-1,y+5+b,3,7,col);}
function beto(f,x,floor,t,pose='stand',flip=false,hop=0){f.blit(person('beto',{pose,f:frames(t),breath:Math.floor(t*1.5)&1}),Math.round(x)-21,Math.round(floor)-44+Math.round(hop),flip,LUT.lit);}
function brisa(f,x,floor,t,driver=true,flip=false){f.blit(car('brisa',{f:driver?wheels(t):0}),Math.round(x),Math.round(floor)-21,flip,LUT.lit);if(driver)f.blit(person('beto',{pose:'car'}),Math.round(x)+1,Math.round(floor)-50,flip,LUT.lit);}
function top(f,kind,x,y,a=0){let s=carTop(kind,a);f.blit(s,Math.round(x)-s.w/2,Math.round(y)-s.h/2,false,LUT.lit);}
function roadHint(f,t,progress){win(f,120,85,40,29,'night');f.rect(130,92,2,15,C.steel);f.hl(130,92,20,C.steel);arrow(f,149,93,t);f.rect(125,109,30,2,C.nslate);f.rect(125,109,Math.round(30*progress),2,C.yellow);}

function scene1(f,t,u){
 drawLot(f,t,{lut:LUT.noite});brisa(f,65,173,t,false);
 const x=154-43*ease.io(seg(u,.1,1.5));beto(f,x,173,t,u<1.5?'walk':u>1.7?'wave':'stand',true);
 // Photo folds into the case, then stays on the rear seat; its cyan is a clue.
 f.blit(maleta(),78,145,false,LUT.lit);if(u<1.35){f.rect(Math.round(x)-9,145,8,6,C.white);f.frame(Math.round(x)-9,145,8,6,C.cyan);}
 if(u>1.7){f.rect(99,139,5,4,C.ink);f.line(100,143,98,153,C.silver);}
 plate(f,['MISSÃO 02','A LIGAÇÃO DO AMANHÃ'],80,C.yellow);
 if(t>=Q.s01v.t0){const p=portrait('voz',{talk:t<Q.s01v.speech_end&&(Math.floor(t*8)&1)});f.blit(p,14,112);label(f,'VOZ',52,115,C.silver);label(f,'DESCONHECIDA',52,125,C.silver);}
}
function scene2(f,t,u){
 const cam=Math.round(66*u*u/(u+1));drawOrla(f,t,{cam,lut:LUT.noite});
 for(let i=0;i<4;i++){let x=mod(190+i*97-cam-(i%2?40:-12)*u,440)-90;f.blit(car(i%2?'taxi':'van',{f:wheels(t)}),x,143,i%2===1,LUT.lit);}
 const hop=-5*Math.sin(seg(u,0,.55)*Math.PI);brisa(f,44,170,t,u>.5);if(u<=.5)beto(f,42+15*seg(u,0,.5),169,t,'walk',false,hop);
 roadHint(f,t,seg(u,0,6));
}
function scene3(f,t,u){
 const wy=510-u*43,cx=192-90,cy=Math.round(wy-125);drawCity(f,t,{cx,cy,lut:LUT.noite});
 // Pátio de serviço pavimentado: a brecha possui piso e ligação à rua.
 f.rect(152-cx,303-cy,43,163,C.nslate);f.vl(153-cx,306-cy,155,C.steel);
 for(let k=0;k<7;k++)f.hl(156-cx,312+k*22-cy,18,C.slate);
 const blockY=365-cy;top(f,'corvo',181-cx,blockY,4);top(f,'corvo',204-cx,blockY+10,4);
 for(let i=0;i<3;i++){let xx=185-cx+i*7;f.tri(xx-2,blockY+26,xx+3,blockY+26,xx,blockY+18,C.orange);f.hl(xx-1,blockY+22,3,C.white);}
 // Courtyard shortcut left of the road block (new trajectory, no old pathAt).
 const s=ease.io(seg(u,1.3,2.6))-ease.io(seg(u,4,5.4));const x=90-30*s;
 top(f,'brisa',x,125,u<2.6&&u>1.3?14:u>4&&u<5.4?2:0);
 top(f,'corvo',90,195+8*Math.sin(u),0);top(f,'taxi',128-cx+u*21,256-cy,4);
 arrow(f,x,103,t);roadHint(f,t,seg(u,0,7));
}
function scene4(f,t,u){
 drawRun(f,t,{cam:Math.round(590+u*92),luts:[LUT.noite,LUT.noite,LUT.noite]});
 const lane=168-11*(ease.io(seg(u,1.5,2.2))-ease.io(seg(u,3.4,4.1)));
 f.blit(car('corvo',{f:wheels(t)}),2+Math.round(13*Math.sin(u*.7)),148,false,LUT.lit);
 f.blit(car('corvo',{f:wheels(t)}),135-Math.round(12*u),137,false,LUT.lit);
 for(let i=0;i<3;i++){const x=288+i*96-u*92;f.rect(x,160,18,8,C.yellow);f.line(x,160,x+8,167,C.ink);f.line(x+8,160,x+16,167,C.ink);}
 brisa(f,63,lane,t);roadHint(f,t,seg(u,0,7));
}
function bridgeMotion(u){const d=Math.min(1.2,Math.max(0,u-5.2));const truckY=900-62*Math.min(u,5.2)-62*(d-d*d/2.4);const e=Math.min(1,Math.max(0,u-5));const by=990-89*Math.min(u,5)-89*(e-e*e/2);return{by,truckY};}
function scene5(f,t,u){
 const {by,truckY}=bridgeMotion(u),cam=Math.round(by-115);bridgeTop(f,t,cam);
 const x=108-34*(ease.io(seg(u,.3,1.1))-ease.io(seg(u,4.65,5.5)));
 let ts=truckTop(wheels(t));f.blit(ts,106-ts.w/2,Math.round(truckY-cam)-ts.h/2,false,LUT.lit);
 if(u>4.9){for(const xx of [x-5,x+5])f.vl(xx,119,Math.round(Math.min(19,(u-4.9)*19)),C.ink);}
 top(f,'brisa',x,115,0);arrow(f,108,Math.max(87,truckY-cam-34),t,C.red);
 if(u>=4.8)plate(f,['FREIE!'],80,C.yellow);
}
function scene6(f,t,u){
 bridgeSide(f,t,Math.round(200-9*ease.o(seg(u,0,2))),LUT.noite);
 const open=ease.io(seg(u,3.4,5));f.blit(truck(0,open),80,125,false,LUT.lit);brisa(f,17,173,t,false);if(u<.45)f.blit(person('beto',{pose:'car'}),18,123,false,LUT.lit);
 if(u>=.45){const x=38+40*ease.io(seg(u,.55,2.5));beto(f,x,173,t,u<2.5?'walk':u>3.1?'wave':'stand',false,-4*Math.sin(seg(u,.45,.75)*Math.PI));}
 if(open>0){
  // Corte lateral da carroceria: porta sobe e revela os racks dentro da carga.
  f.rect(87,134,45,22,C.ink);
  for(let i=0;i<3;i++){let x=89+i*14;f.rect(x,136,11,18,C.nslate);f.hl(x,136,11,C.steel);for(let j=0;j<3;j++){f.hl(x+2,140+j*4,6,C.slate);f.px(x+8,141+j*4,C.yellow);}}
  const h=Math.round((1-open)*22);f.rect(87,134,45,h,C.red);for(let j=3;j<h;j+=5)f.hl(88,134+j,43,C.crimson);
 }
 arrow(f,80,114,t);
}
function scene7(f,t,u){
 f.vgrad(0,0,180,320,[C.ink,C.night,C.slate]);
 // Travelling intérieur de la cargaison: racks/câbles et personnage indépendants.
 const shift=Math.round(5*ease.io(seg(u,0,4)));
 for(let i=0;i<8;i++){f.vl(i*26-shift,70,105,C.nslate);f.hl(0,86+i*11,180,C.nslate);}
 f.rect(0,166,180,154,C.slate);for(let i=0;i<8;i++)f.line(i*28-shift,167,i*37-20,320,C.nslate);
 racks(f,t,83-shift,100,u>1.8);
 beto(f,59-shift,172,t,u<1.4?'walk':u>1.8?'wave':'stand');
 f.rect(69-shift,139,14,19,C.ink);f.rect(71-shift,141,10,10,u>1.8?C.cyan:C.blue);f.hl(72-shift,144,8,C.white);f.line(77-shift,158,107-shift,161,C.steel);
 if(u>1.8){f.rect(66-shift,140,4,3,C.skin);f.line(63-shift,146,68-shift,142,C.skin);}
 if(u>=2)plate(f,['PROJETO ORÁCULO'],80,C.cyan);
}
function scene8(f,t,u){
 trainForecast(f,t,u);
 plate(f,['PREVISÃO','TREM DE CARGA'],77,C.cyan);
 if(u>6.1){ // Beto diante do monitor: a previsão continua visível ao fundo.
  beto(f,54,173,t,'back');f.rect(71,145,8,12,C.ink);f.rect(72,146,6,8,C.cyan);
 }
}
const scenes=[null,scene1,scene2,scene3,scene4,scene5,scene6,scene7,scene8];
const clocks=['23:03','23:03','23:04','23:05','23:06','23:06','23:06','23:06'];
const objectives=['ATENDA A LIGAÇÃO','VÁ ATÉ A PONTE','ROMPA O BLOQUEIO','DESPISTE OS CARROS','PARE O CAMINHÃO','ABRA A CARGA','LEIA O DISPOSITIVO','NOVA PREVISÃO'];
function compose(t){
 REG.list=[];const s=SC(t),i=+s.id.slice(1),u=t-s.t0,f=new FB();
 if(new URLSearchParams(location.search).has('sheet')){
  f.rect(0,0,180,320,C.nslate);for(let k=0;k<4;k++){beto(f,30+k*42,104, k*.1,'walk',k===3);f.blit(portrait(k===3?'voz':'beto',{talk:k===1,blink:k===2}),13+k*42,124);}
  brisa(f,15,216,t);f.blit(truck(wheels(t)),81,175,false,LUT.lit);f.blit(truckTop(),20,248);return f;
 }
 scenes[i](f,t,u);
 for(const sc of T.scenes.slice(1))if(Math.abs(t-sc.t0)<.25){let k=1-Math.abs(t-sc.t0)/.25;mosaic(f,[1,2,4,8][Math.min(3,Math.floor(k*4))]);}
 hudM(f,{t,clock:clocks[i-1],obj:objectives[i-1],objCol:i===8?C.cyan:C.white,coins:'0120'});
 // Deadline is represented by a readable persistent bar, not rapidly changing text.
 if(i>1&&i<6){f.rect(15,75,140,3,C.ink);f.rect(16,76,Math.round(138*Math.max(0,1-(t-8)/28)),1,i===5?C.red:C.yellow);}
 const c=T.cues.find(c=>c.display==='subtitle'&&t>=c.t0&&t<c.t1);
 if(c)dialog(f,c,t,'night');return f;
}
window.DUR=T.duration;window.EV=E;window.OUTRO_LAYOUT=outro.layout();
window.render=t=>{present(compose(t),LUT.dia,ctx);outro.render(t);};
window.TEXTS=t=>{compose(t);return[...REG.list,...outro.texts(t)];};
window.PAGE_INFO=()=>({outro:outro.info(),native:{w:W,h:H,scale:6},palette:HEX,scenes:T.scenes,subtitles:T.cues.filter(c=>c.display==='subtitle').map(c=>({id:c.id,lines:wrapPx(c.text.toUpperCase(),DLG.w-18).length,x0:60,x1:960,y0:1056,y1:1056+Math.max(36,wrapPx(c.text.toUpperCase(),DLG.w-18).length*10+14)*6,boxShown:true})),bridgeMotion:[0,2,4,6,7].map(u=>({u,...bridgeMotion(u)}))});
window.READY=true;
