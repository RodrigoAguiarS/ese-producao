import {FB,C,sprite,outlined,mod,bayer,applyLUT} from './shared/px.js';
const cache=new Map();const memo=(k,fn)=>{if(!cache.has(k))cache.set(k,fn());return cache.get(k);};
export function motoBare(f = 0) {
  return memo('motoBare' + (f & 3), () => outlined(sprite(40, 38, s => {
    const o = 14;
    s.rect(6, o + 10, 26, 3, C.red); s.rect(6, o + 10, 26, 1, C.hotred); s.rect(22, o + 6, 10, 4, C.red); s.rect(24, o + 6, 8, 1, C.white);
    s.rect(10, o + 8, 12, 2, C.ink); s.rect(2, o + 9, 6, 2, C.crimson); s.rect(33, o + 8, 2, 4, C.silver); s.rect(33, o + 4, 5, 1, C.steel); s.px(36, o + 11, C.yellow);
    for (const wx of [8, 30]) { s.disc(wx, o + 17, 5, C.ink); s.disc(wx, o + 17, 3, C.silver); s.px(wx, o + 17, C.slate); s.px(wx + ((f & 1) ? 2 : -2), o + 16 + (f >> 1 & 1) * 2, C.white); }
    s.rect(7, o + 14, 24, 2, C.red);
      })));
}
export function racks(fb,t,x=86,y=105,active=false){
 fb.rect(x-3,y-4,66,60,C.ink);fb.rect(x-1,y-2,62,2,C.steel);
 for(let i=0;i<3;i++){
  const xx=x+i*21;fb.rect(xx,y,19,52,C.slate);fb.rect(xx+2,y+2,15,48,C.night);
  for(let j=0;j<5;j++){fb.rect(xx+3,y+5+j*8,13,6,C.nslate);fb.hl(xx+4,y+6+j*8,8,C.steel);fb.px(xx+14,y+7+j*8,active&&mod(Math.floor(t*6)+i+j,4)?C.cyan:C.yellow);}
  fb.line(xx+8,y+51,xx+10,y+58,C.steel);
 }
}

export function trainCar(fb,x,y,t,i=0){
  fb.rect(x,y,38,19,i?C.rust:C.red);fb.rect(x+2,y+2,34,2,C.orange);fb.rect(x+4,y+6,30,9,i?C.crimson:C.blue);
  if(!i){fb.rect(x+26,y-5,11,9,C.red);fb.rect(x+28,y-3,7,4,C.sky);fb.rect(x+2,y+3,3,5,C.ink);}
  for(const xx of [x+7,x+30]){fb.disc(xx,y+21,3,C.ink);fb.px(xx+((Math.floor(t*15)&1)?1:-1),y+21,C.silver);}
}
