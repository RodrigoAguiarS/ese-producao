// Novos recursos originais: Sinaleiro, Ponte do Estaleiro, equipamento e trem.
import { FB,C,sprite,outlined,mod,bayer,applyLUT } from './shared/px.js';

const memo=new Map();
export function truck(f=0,open=0){
 const key=`truck${f&3}-${Math.round(open*26)}`;
 if(memo.has(key))return memo.get(key);
 const s=outlined(sprite(86,49,s=>{
  s.rect(4,5,53,30,C.crimson);s.rect(5,6,51,3,C.red);s.rect(6,9,48,23,C.red);s.rect(6,29,48,4,C.crimson);
  for(let x=10;x<54;x+=8){s.vl(x,10,20,C.crimson);s.hl(x+1,11,5,C.hotred);}
  s.rect(57,17,23,19,C.red);s.rect(58,15,15,3,C.red);s.rect(59,18,12,10,C.sky);s.rect(60,19,9,2,C.white);s.rect(72,23,7,6,C.slate);
  s.rect(76,29,5,3,C.yellow);s.rect(58,30,5,2,C.silver);s.rect(2,34,80,4,C.slate);
  for(const x of [14,34,69]){s.disc(x,39,6,C.ink);s.disc(x,39,3,C.steel);s.px(x+((f&1)?2:-2),39+(f>>1&1),C.white);}
  s.rect(3,8,4,26,C.ink);s.rect(4,9,2,24,C.silver);
  if(open>0){const h=Math.round(open*26);s.rect(3,8,4,26,C.ink);for(let j=0;j<3;j++){s.rect(4,12+j*7,3,4,C.blue);s.px(4,13+j*7,C.yellow);}s.rect(3,8,4,26-h,C.steel);}
 }));memo.set(key,s);return s;
}
export function truckTop(f=0){
 const key='top'+(f&1);if(memo.has(key))return memo.get(key);
 const s=outlined(sprite(25,49,s=>{
  s.rect(3,3,19,40,C.crimson);s.rect(4,4,17,33,C.red);s.rect(5,5,15,2,C.hotred);
  for(let y=10;y<34;y+=5)s.hl(5,y,15,C.crimson);
  s.rect(4,1,17,11,C.red);s.rect(5,3,15,4,C.sky);s.hl(6,3,11,C.white);s.rect(6,10,13,3,C.crimson);
  for(const x of [1,22]){s.rect(x,8,2,7,C.ink);s.rect(x,31,2,8,C.ink);}s.px(5,1,C.yellow);s.px(19,1,C.yellow);
 }));memo.set(key,s);return s;
}
export function bridgeTop(fb,t,cam){
 fb.vgrad(0,0,180,320,[C.night,C.blue,C.teal]);
 for(let i=0;i<38;i++){const y=mod(i*17+Math.floor(t*7)-cam,330),x=mod(i*43,180);fb.hl(x,y,5+(i%4),C.sky);}
 fb.rect(39,0,104,320,C.ink);fb.rect(43,0,96,320,C.steel);fb.rect(48,0,86,320,C.nslate);
 for(let y=0;y<320;y++){const wy=Math.floor(y+cam);if(mod(wy,25)<11)fb.px(91,y,C.yellow);if(mod(wy,42)<3){fb.hl(44,y,94,C.slate);fb.hl(44,y+1,94,C.silver);}}
 for(let wy=Math.floor(cam/80)*80;wy<cam+400;wy+=80){let y=wy-cam;for(const x of [39,135]){fb.rect(x,y,7,34,C.slate);fb.hl(x,y,7,C.white);fb.line(x,y,x===39?6:173,y-66,C.steel);}}
 // Trecho avariado à frente: barreiras e buraco com aço retorcido.
 let by=390-cam;fb.rect(48,by,86,27,C.ink);fb.tri(48,by-1,66,by+4,54,by+11,C.steel);fb.line(119,by,126,by+17,C.silver);
 for(let x=50;x<132;x+=13){fb.rect(x,by+32,10,5,C.yellow);fb.line(x,by+32,x+6,by+36,C.ink);}
}
export function bridgeSide(fb,t,cam,lut){
 fb.vgrad(0,0,180,140,[C.ink,C.night,C.nslate,C.plum]);
 for(let i=0;i<11;i++){let x=mod(i*24-Math.floor(cam*.2),240)-24;fb.rect(x,100-i%3*8,17,40+i%3*8,C.nslate);for(let j=0;j<3;j++)fb.rect(x+3+j*4,113,2,3,C.gold);}
 fb.rect(0,140,180,180,C.blue);for(let i=0;i<30;i++)fb.hl(mod(i*31+t*6-cam*.4,180),154+i*5,6,C.sky);
 fb.rect(0,152,180,22,C.slate);fb.hl(0,152,180,C.silver);fb.rect(0,173,180,6,C.ink);
 for(let i=-1;i<6;i++){const x=i*62-mod(cam,62);fb.rect(x,115,4,40,C.steel);fb.line(x,116,x+62,146,C.slate);fb.line(x,116,x-62,146,C.slate);fb.rect(x-4,145,12,5,C.silver);}
 for(let i=0;i<10;i++)fb.rect(i*24-mod(cam,24),169,12,1,C.silver);
 applyLUT(fb,0,0,180,320,lut);
}
export function racks(fb,t,x=86,y=105,active=false){
 fb.rect(x-3,y-4,66,60,C.ink);fb.rect(x-1,y-2,62,2,C.steel);
 for(let i=0;i<3;i++){
  const xx=x+i*21;fb.rect(xx,y,19,52,C.slate);fb.rect(xx+2,y+2,15,48,C.night);
  for(let j=0;j<5;j++){fb.rect(xx+3,y+5+j*8,13,6,C.nslate);fb.hl(xx+4,y+6+j*8,8,C.steel);fb.px(xx+14,y+7+j*8,active&&mod(Math.floor(t*6)+i+j,4)?C.cyan:C.yellow);}
  fb.line(xx+8,y+51,xx+10,y+58,C.steel);
 }
}
export function trainForecast(fb,t,u){
 fb.rect(0,0,180,320,C.ink);fb.dith(0,0,180,320,C.night,C.ink,4);
 // Diegético: câmera do monitor, trem realmente transladando e rodas alternando.
 fb.rect(17,96,146,78,C.cyan2);fb.rect(20,99,140,72,C.night);
 for(let i=0;i<6;i++){let x=mod(i*37-u*13,160);fb.rect(x,112-i%3*7,23,31+i%3*7,C.nslate);}
 fb.rect(20,151,140,20,C.slate);fb.hl(20,158,140,C.steel);fb.hl(20,166,140,C.steel);
 for(let i=0;i<18;i++)fb.vl(20+i*8,155,14,C.dbrown);
 const move=Math.min(u,3.5)*36;
 for(let i=0;i<4;i++){
  let x=Math.round(-59+move-i*41),y=134;
  fb.rect(x,y,38,19,i?C.rust:C.red);fb.rect(x+2,y+2,34,2,C.orange);fb.rect(x+4,y+6,30,9,i?C.crimson:C.blue);
  if(!i){fb.rect(x+26,y-5,11,9,C.red);fb.rect(x+28,y-3,7,4,C.sky);fb.rect(x+2,y+3,3,5,C.ink);}
  for(const xx of [x+7,x+30]){fb.disc(xx,155,3,C.ink);fb.px(xx+((Math.floor(u*15)&1)?1:-1),155,C.silver);}
 }
 const ex=u-3.5;
 if(ex>0){
  const r=Math.round(26*Math.sin(Math.min(1,ex/1.4)*Math.PI/2));
  fb.disc(84,143,Math.max(2,r),C.crimson);fb.disc(84,141,Math.max(1,Math.round(r*.72)),C.orange);if(ex<.8)fb.disc(84,140,Math.max(1,Math.round(r*.4)),C.yellow);
  for(let i=0;i<15;i++){const a=i*2.4,d=Math.min(ex,2.5),x=84+Math.cos(a)*d*(12+i),y=140+Math.sin(a)*d*18+d*d*8;fb.rect(Math.round(x),Math.round(y),2,2,i%3?C.orange:C.steel);}
  for(let i=0;i<7;i++){let h=mod(ex*.5+i*.13,1);fb.disc(77+i*3+Math.round(h*7),138-Math.round(h*30),2+Math.round(h*5),i%2?C.nslate:C.steel);}
 }
 // Bordas recortam o mundo interno do monitor.
 fb.rect(0,80,17,100,C.ink);fb.rect(163,80,17,100,C.ink);fb.frame(17,96,146,78,C.cyan);
}
