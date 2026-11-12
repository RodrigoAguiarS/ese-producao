// Construção de mundo desta missão. Primitivas e veículos importados, nenhum plano anterior executado.
import {FB,C,T,sprite,makeLUTs,mod,seg,ease,bayer} from './shared/px.js';
import {person} from './shared/sprites.js';
import {motoBare,trainCar,racks} from './assets.js';
const LUT=makeLUTs();
export function scaleBlit(f,s,x,y,k=1,lut=null){for(let yy=0;yy<s.h;yy++)for(let xx=0;xx<s.w;xx++){let c=s.d[yy*s.w+xx];if(c!==T)f.rect(Math.round(x)+xx*k,Math.round(y)+yy*k,k,k,lut?lut[c]:c);}}
export function hero(f,x,ground,t,pose='stand',flip=false){const s=person('beto',{pose,f:Math.floor(t*10)%4,breath:Math.floor(t*1.5)&1});f.blit(s,Math.round(x)-21,Math.round(ground)-44,flip,LUT.lit);}
export function bike(f,x,ground,t,rider=true,moving=true){
 // Beto existente sentado sobre a Gaivota existente: a figura de trânsito foi removida do veículo.
 if(rider){f.blit(person('beto',{pose:'car',breath:Math.floor(t*2)&1}),Math.round(x)-1,Math.round(ground)-57,false,LUT.lit);f.line(x+20,ground-16,x+25,ground-9,C.skin);f.rect(x+24,ground-10,5,2,C.white);}
 f.blit(motoBare(moving?Math.floor(t*15)%4:0),Math.round(x),Math.round(ground)-37,false,LUT.lit);
}
export function train(f,x,ground,t,i=0,k=2){const s=sprite(40,30,s=>trainCar(s,0,5,t,i));scaleBlit(f,s,Math.round(x),Math.round(ground)-29*k,k,LUT.lit);}
export function rails(f,t,cam,y=165){
 f.rect(0,y-9,180,35,C.nslate);
 for(let i=-1;i<24;i++){let x=i*12-mod(cam,12);f.rect(x,y-6,4,17,C.dbrown);f.hl(x,y-6,4,C.tan);}
 f.hl(0,y-3,180,C.silver);f.hl(0,y+5,180,C.steel);f.hl(0,y-2,180,C.ink);
 f.rect(0,y+14,180,140,C.slate);f.dith(0,y+19,180,140,C.nslate,C.slate,5);
 for(let i=0;i<8;i++){let x=mod(i*37-cam*1.3,210)-10;f.line(x,y+42,x+15,y+60,C.night);f.hl(x,y+28,10,C.steel);}
}
export function warehouse(f,t,cam){
 f.vgrad(0,0,180,320,[C.ink,C.night,C.nslate]);
 for(let i=-1;i<8;i++){let x=i*37-mod(cam*.35,37);f.rect(x,90,26,70,C.nslate);f.rect(x+4,105,18,5,C.slate);f.rect(x+4,106,5,3,C.gold);}
 rails(f,t,cam,158);
}
export function interior(f,t,cam,servers=true){
 f.vgrad(0,0,180,320,[C.night,C.nslate,C.slate]);
 const shake=Math.floor(t*12)%5===0?1:0;
 for(let i=-1;i<7;i++){let x=i*36-Math.round(cam);f.rect(x,82+shake,4,83,C.steel);f.rect(x+3,84+shake,2,80,C.ink);}
 // Janelas: postes e armazéns passam do lado de fora, mesmo quando a câmera interna para.
 for(let i=-1;i<5;i++){let x=i*57-Math.round(cam);f.rect(x+8,89+shake,36,23,C.ink);f.rect(x+10,91+shake,32,18,C.night);for(let j=0;j<3;j++){let a=mod(j*17-t*35,32);f.rect(x+10+a,95+shake,2,13,C.slate);}f.hl(x+9,111+shake,34,C.silver);}
 f.rect(0,165,180,155,C.slate);f.hl(0,165,180,C.steel);
 for(let i=-2;i<12;i++){const x=i*20-Math.round(cam);f.line(x,166,x+Math.round((x-90)*.8),320,C.nslate);}
 for(let j=0;j<9;j++)f.hl(0,176+j*17,180,C.nslate);
 if(servers){racks(f,t,98-Math.round(cam),112,true);racks(f,t,192-Math.round(cam),112,true);}
 for(let i=-1;i<4;i++){let x=i*65-Math.round(cam)+15;if(x>73&&x<158&&servers)continue;crate(f,x,150,18);}
 f.line(-cam+12,167,180-cam,169,C.ink);f.line(-cam+23,169,165-cam,171,C.steel);
}
export function crate(f,x,y,w=20){f.rect(x,y,w,15,C.dbrown);f.rect(x+1,y+1,w-2,13,C.clay);f.frame(x+1,y+1,w-2,13,C.tan);f.line(x+2,y+2,x+w-3,y+12,C.brown);f.line(x+w-3,y+2,x+2,y+12,C.brown);}
export function terminal(f,t,x,y,active=true){f.rect(x-2,y-2,22,26,C.ink);f.rect(x,y,18,20,C.steel);f.rect(x+2,y+2,14,12,active?C.cyan2:C.blue);if(active){for(let j=0;j<3;j++)f.hl(x+3,y+4+j*3,6+(Math.floor(t*5+j)%5),C.cyan);}f.rect(x+5,y+20,7,4,C.slate);f.rect(x-4,y+24,27,4,C.ink);f.hl(x-2,y+25,23,C.silver);}
export function securityCam(f,x,y,t,targetX){
 f.rect(x-3,y-11,6,8,C.steel);f.hl(x-9,y-12,18,C.silver);const dx=targetX<x?-3:3;
 f.rect(x-8+dx,y-4,16,8,C.ink);f.rect(x-7+dx,y-3,14,6,C.silver);f.rect(x+dx+(dx>0?5:-7),y-2,3,4,C.ink);f.px(x-4+dx,y-2,C.red);
 if(Math.floor(t*4)%2)f.px(x+4+dx,y-1,C.yellow);
}
export function observer(f,t,u){
 f.vgrad(0,0,180,320,[C.ink,C.night,C.nslate]);
 for(let i=0;i<7;i++){f.vl(i*30,0,320,C.nslate);f.hl(0,29+i*38,180,C.ink);}
 // Tela de circuito fechado contém uma cena móvel, não uma imagem gravada.
 const mon=new FB(116,70);mon.rect(0,0,116,70,C.nslate);mon.rect(0,43,116,27,C.slate);
 for(let i=-1;i<6;i++){let x=i*28-mod(u*13,28);mon.rect(x,5,3,39,C.steel);mon.rect(x+6,9,17,14,C.ink);mon.rect(x+7,10,15,12,C.night);}
 const x=38+20*Math.sin(u*.65);hero(mon,x,48,t,'walk');securityCam(mon,95,9,t,x);
 f.rect(22,83,136,87,C.ink);f.rect(25,86,130,80,C.steel);f.rect(28,89,124,72,C.ink);f.blit(mon,32,90);
 // Observador sem rosto, estatura/identidade indefinidas; ciano só vem do monitor.
 const bx=134,head=143;f.ell(bx,head,12,14,C.ink);f.rect(bx-14,head+10,28,39,C.ink);f.rect(bx-20,head+28,40,7,C.night);
 const move=Math.round(4*ease.io(seg(u,1,2)));f.line(bx-9,head+22,bx-26-move,head+28,C.slate);f.rect(bx-31-move,head+26,7,3,C.steel);
 f.rect(15,173,150,8,C.ink);f.rect(25,170,71,3,C.slate);for(let k=0;k<5;k++)f.rect(29+k*11,171,6,1,k===(Math.floor(u)%5)?C.cyan2:C.steel);
 f.rect(107,184,52,82,C.ink);f.rect(114,266,8,54,C.night);f.rect(145,266,8,54,C.night);
}
