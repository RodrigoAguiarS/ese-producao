import {makeRPG,hash,bayer} from './core.js';
import {EseOutro} from '/core/branding/ese-outro/ese-outro.js';
const T=await(await fetch('timeline.json')).json(),P=await(await fetch('src/palette.json')).json();
const R=await makeRPG(P),{fb,A,clip,ease,txt,tw,wrap,box,label,crop,actor,portrait,bar}=R;
const BG={};for(const n of ['gallery','cistern','sanctum']){const b=await(await fetch('assets/dungeon/'+n+'.px')).arrayBuffer(),v=new DataView(b);BG[n]={w:v.getUint16(0,true),h:v.getUint16(2,true),d:new Uint8Array(b,4)};}
const FIO=Array.from({length:4},(_,i)=>crop(A.fio,i*32,0,32,32));
const dark=Uint8Array.from({length:256},(_,i)=>i),light=dark.slice();for(const ramp of P.light_ramps)ramp.forEach((c,i)=>{dark[c]=ramp[Math.max(0,i-1)];light[c]=ramp[Math.min(ramp.length-1,i+1)];});
function water(t,off=0){for(let i=0;i<32;i++){let y=(i*13+Math.floor(t*8))%320;for(const x of [3-off,159-off])if(x>=0)fb.line(x+(i%3),y,x+7+(i%3),y,27);}}
function env(name,t,camx=30,camy=0){fb.blit(BG[name],-Math.round(camx),-Math.round(camy));if(name!=='cistern')water(t,camx-30);}
function flame(x,y,t){const k=Math.floor(t*12)%4;fb.rect(x-2,y+1,5,9,8);fb.line(x-2,y+4,x+2,y+4,12);fb.disc(x,y,3,31);fb.line(x-1,y-4-k%2,x,y,13);fb.px(x,y-3,14);}
function flecks(t,at,x,y,col=28){const q=t-at;if(q<0||q>.7)return;for(let i=0;i<12;i++){let dx=(i%4-1.5)*q*16,dy=-q*23+(i%3)*q*4;fb.rect(Math.round(x+dx),Math.round(y+dy),i%2+1,2,col);}}
function fio(x,y,t){fb.blit(FIO[Math.floor(t*8)%4],Math.round(x)-16,Math.round(y)-26);}
function top(s){box(10,44,150,20);txt(s,16,50,14,1,'heading');}
function party(n=3,level=2,hp=50,vg=30,fo=24,ma=40){
 for(let i=0;i<3;i++){let y=70+i*29;box(10,y,63,27);if(i>=n){txt('?',37,y+8,23);continue;}
  portrait(['nilo','iara','bren'][i],13,y+3,1); // cropped portrait inset at half? native portrait remains32; clip deliberately to box
  fb.rect(36,y+2,35,22,1);txt(['NILO','IARA','BREN'][i],39,y+4,14);
  const h=[hp,level===3?46:38,level===3?40:32][i],max=[level===3?60:50,level===3?46:38,level===3?40:32][i];
  bar(39,y+14,29,h/max,30);txt(String(h),39,y+19,15);
 }
}
function compactState(level,hp,vg,fo,ma){
 box(11,76,58,71);txt('NV '+level,17,82,14,1,'party-level');
 txt('NILO',17,95,15,1,'nilo-name');bar(17,104,45,hp/(level===3?60:50),30);
 txt('VG',17,115,28,1,'vigor');bar(31,115,31,vg/30,27);txt('FO',17,125,20,1,'focus');bar(31,125,31,fo/24,19);txt('MA',17,135,28,1,'mana');bar(31,135,31,ma/40,27);
}
function guardian(x,y,t,hp,collapsed=false){
 const step=Math.floor(t*8),bob=collapsed?0:[0,-1,-2,-1][step%4];y+=bob;
 if(!collapsed){fb.disc(x,y,22,1);fb.disc(x,y,17,25);}
 for(let j=0;j<3;j++){
  const yy=collapsed?y+7+j*3:y-18+j*17,rx=collapsed?25-j*4:25-j*3,ry=collapsed?4:9;
  for(let k=0;k<30;k++){const a=k*Math.PI*2/30+(collapsed?0:(step%8)*Math.PI/16*(j%2?1:-1));const xx=Math.round(x+Math.cos(a)*rx),py=Math.round(yy+Math.sin(a)*ry);fb.rect(xx-3,py-3,6,6,k<15?22:21);fb.line(xx-2,py-3,xx+2,py-3,24);if(k%5===0)fb.px(xx,py,12);}
 }
 if(!collapsed){const pulse=Math.floor(t*4)%3;for(let j=0;j<3;j++)fb.rect(x-2+(j-1)*8,y-1,4,4,j===pulse?28:26);}
}
function arrow(x,y,xx,yy){fb.line(x,y,xx,yy,13);fb.line(xx-4,yy-1,xx,yy,15);fb.line(xx-1,yy+3,xx,yy,15);}
function bolt(x,y,xx,yy,t){const n=Math.floor(t*12);let px=x,py=y;for(let i=1;i<=7;i++){const nx=Math.round(x+(xx-x)*i/7)+(i<7?Math.floor(hash(n*29+i*17)*7)-3:0),ny=Math.round(y+(yy-y)*i/7);fb.line(px,py,nx,ny,28);fb.line(px+1,py,nx+1,ny,15);px=nx;py=ny;}}
function sword(x,y,q){for(let j=0;j<8;j++){const a=-1.6+j*.22+q*.4;fb.line(x+Math.round(Math.cos(a)*10),y+Math.round(Math.sin(a)*10),x+Math.round(Math.cos(a)*23),y+Math.round(Math.sin(a)*23),j%2?14:24);}}
const attackF=[.23,.33,.43,.59,.69,.79],damages=[6,8,10,6,8,10];
function battle(t,u,L){
 env('sanctum',t,30,5);top('VIGIA OCO');const q=u/L,landed=attackF.filter(x=>q>=x).length,hp=48-damages.slice(0,landed).reduce((a,b)=>a+b,0);
 const g=q>=.12;let ni=30-(g?3:0)-Math.ceil(landed/3)*4,fo=24-Math.floor((landed+1)/3)*4,ma=32-Math.floor(landed/3)*9;
 compactState(2,g?47:50,ni,fo,ma);bar(84,68,71,hp/48,30);txt('HP MÁX 48',89,77,14,1,'boss-hp-max');
 guardian(119,120,t,hp,hp===0);
 let active=attackF.findIndex(x=>q>=x-.06&&q<x+.045),phase=active<0?0:(q-attackF[active]+.06)/.105;
 const guarding=q>.035&&q<.18,hitGuard=q>.115&&q<.16;
 const attack=active>=0&&active%3===0,advance=attack?Math.round(Math.sin(phase*Math.PI)*20):0;
 actor('nilo',85+advance,173-advance,attack?'attack':guarding?'guard':'idle',attack?phase*6:t*3,'back');
 actor('iara',37,171,active%3===1&&active>=0?'attack':'idle',phase*6,'right');
 actor('bren',143,175,active%3===2&&active>=0?'cast':'idle',t*8,'left');
 if(guarding){fb.disc(89,145,7,22);fb.line(86,139,93,144,24);fb.line(89,141,89,149,12);if(hitGuard)fb.line(109,129,94,143,13);}
 if(active>=0){const kind=active%3;
  if(kind===0)sword(108,127,phase);
  if(kind===1){const z=clip(phase*1.7,0,1);arrow(Math.round(42+68*z),Math.round(149-29*z),Math.round(48+68*z),Math.round(146-29*z));}
  if(kind===2&&phase>.25)bolt(139,144,119,115,t);
  if(q>=attackF[active])flecks(t,T.scenes[4].t0+attackF[active]*L,119,114,kind===2?28:13);
 }
}
function mapStone(x,y,scale=1,lit=0){
 const rect=(a,b,w,h,c)=>fb.rect(x+a*scale,y+b*scale,w*scale,h*scale,c);
 rect(0,0,54,42,8);rect(2,2,50,38,11);rect(4,4,46,34,14);
 for(let j=0;j<3;j++){let dx=12+j*15,dy=10+Math.abs(j-1)*5;fb.disc(x+dx*scale,y+dy*scale,4*scale,9);fb.disc(x+dx*scale,y+dy*scale,2*scale,j===lit?28:12);fb.line(x+dx*scale,y+(dy+5)*scale,x+(dx+(1-j)*4)*scale,y+27*scale,j===lit?27:9);fb.line(x+(dx+(1-j)*4)*scale,y+27*scale,x+27*scale,y+33*scale,9);}
 fb.disc(x+27*scale,y+33*scale,3*scale,31);
}
function wall(t,q,close=false){
 env('sanctum',t,30,close?14:0);const breath=q>.33?Math.sin(clip((q-.33)/.67,0,1)*Math.PI):0,shift=Math.round(breath*3);
 // A massive segmented silhouette behind masonry: no face or full creature.
 for(let j=0;j<3;j++){fb.disc(87+shift,98+j*7,27-j*2,1);fb.line(62+shift,93+j*8,110+shift,97+j*8,2);}
 for(let j=0;j<3;j++){let x=47+j*37,y=j===1?25:43;fb.disc(x,y,10,9);fb.disc(x,y,7,1);fb.disc(x,y,5,Math.floor(q*9)%3===j?27:11);fb.disc(x,y,2,13);}
 for(let y=18;y<133;y++)for(let x=20;x<160;x++)if((x+Math.floor(y/14)*17)%37===0){const i=y*180+x;fb.d[i]=9;}
 flame(15,105,t);flame(162,105,t+.3);
}
function scene(s,u,L,t){
 const q=clip(u/L,0,1);
 if(s===0){
  env('gallery',t,30+Math.round(q*8),-12+Math.round(q*12));
  fb.rect(65,20,51,98,1);fb.rect(68,25,45,90,25);for(let y=25;y<115;y++)for(let x=68;x<113;x++)if(bayer(x,y)<.35)fb.px(x,y,27);fb.line(67,26,67,114,28);fb.line(113,26,113,114,28);
  actor('nilo',88,141+Math.round(ease(q/.8)*31),'walk',t*8,'front');fio(119,168,t);
  top('PARTE 2 / ECOS');if(u<5.5){box(11,71,149,21);txt('FICÇÃO NÃO OFICIAL',17,78,24,1,'fiction');}
 }
 if(s===1){
  env('gallery',t,39+Math.round(q*19),4);flame(145,92,t);actor('nilo',69,170,'idle',t*3,'right');
  const a=clip(q/.45,0,1),ix=182-Math.round(ease(a)*67);actor('iara',ix,164,a<1?'walk':'idle',t*8,'left');
  for(let j=0;j<4;j++){const x=98+j*7,y=161-j*3;fb.rect(x,y,3,2,8);fb.px(x+3,y-2,8);}
  fio(137-Math.round(ease(clip((q-.35)/.4,0,1))*15),174,t);
  if(q>.48){fb.rect(136,142,23,24,1);for(let j=0;j<4;j++)fb.rect(139+j*5,143,2,23,22);}
  top('IARA / CAÇADORA');if(q>.4){box(11,75,56,26);txt('GRUPO 2/3',17,83,20,1,'recruit-iara');}
 }
 if(s===2){
  env('gallery',t,50,0);top('BREN / XAMÃ');const healed=q>=.45,shard=q>=.18&&q<.45;
  actor('nilo',91,171,shard?'hurt':'idle',t*8);actor('iara',139,163,'idle',t*3,'left');actor('bren',47,171,q>.3&&q<.65?'cast':'idle',t*12);
  if(q<.24){const y=111+Math.floor(clip(q/.2,0,1)*38);fb.line(91,y,95,y+5,24);fb.line(95,y+5,89,y+4,21);}
  if(q>.3&&q<.68){for(let i=0;i<8;i++){const x=86+i%3*5,y=163-Math.floor(((q-.3)*90+i*4)%35);fb.line(x,y,x+3,y,20);fb.line(x+1,y-1,x+1,y+2,20);}txt('+4',97,132,20,1,'heal-points');}
  box(10,73,65,28);txt('HP',16,79,15,1,'healing-hp-label');bar(32,79,36,shard?46/50:1,30);txt('MA',16,91,28,1,'healing-mana-label');bar(32,91,36,healed?32/40:1,27);
  if(q>.6){box(79,73,77,25);txt('GRUPO 3/3',87,82,20,1,'party-full');for(let j=0;j<3;j++){box(11+j*37,102,36,36);portrait(['nilo','iara','bren'][j],13+j*37,104,1);}}
 }
 if(s===3){
  env('cistern',t,0,0);top('UM SÓ CONTRAPESO');
  const release=clip((q-.28)/.3,0,1),bridge=ease(release);let by=Math.round(118+bridge*33);
  // Weight descends, planked bridge physically drops into the water gap.
  fb.rect(99,151,34,31,25);for(let x=100;x<133;x+=6){fb.rect(x,by,5,30,10);fb.line(x,by,x,by+29,13);fb.px(x+2,by+4,8);fb.px(x+2,by+24,8);}
  fb.line(151,75,151,106+Math.round(release*28),12);fb.rect(142,101+Math.round(release*28),18,20,21);fb.rect(143,102+Math.round(release*28),16,5,24);
  const cross=clip((q-.66)/.3,0,1);let nx=36+Math.round(cross*96),ny=158;
  actor('nilo',nx,ny,cross>0?'walk':'guard',t*8,'right');actor('iara',147,156,q>.2&&q<.4?'attack':'idle',clip((q-.2)/.2,0,1)*6,'left');actor('bren',67+Math.round(cross*54),178,cross>0?'walk':'idle',t*8,'right');
  if(q>.23&&q<.35){const a=(q-.23)/.12;arrow(Math.round(142-24*a),136-Math.round(a*61),Math.round(137-24*a),133-Math.round(a*61));}
  if(q>.58){box(12,79,103,20);txt('PONTE ALINHADA',18,86,20,1,'bridge-ready');}
 }
 if(s===4)battle(t,u,L);
 if(s===5){
  env('sanctum',t,30,2);top('NÍVEL 3 / FORMAÇÃO');const close=ease(clip((q-.25)/.4,0,1));
  if(q<.3)guardian(117,126,t,0,true);
  mapStone(88-Math.round(close*27),118-Math.round(close*38),1+Math.floor(close+.001),Math.floor(t*2)%3);
  actor('nilo',49,168,'idle',t*3);actor('iara',134,171,'idle',t*3,'left');actor('bren',24,172,'idle',t*3);
  if(q>.22){box(11,74,61,61);txt('+50 XP',17,81,13,1,'xp');txt('N 60 VG36',17,94,14,1,'nilo-restored');txt('I 46 FO28',17,107,20,1,'iara-restored');txt('B 40 MA48',17,120,28,1,'bren-restored');}
  if(q>.6){box(12,149,145,23);txt('MAPA DAS TRÊS VIAS',18,157,14,1,'map-name');}
  flecks(t,T.scenes[5].t0+.18*L,65,125,13);
 }
 if(s===6){
  wall(t,q,true);top('O TERCEIRO RITMO');
  mapStone(21,133,1,Math.floor(q*9)%3);actor('nilo',89,173,'idle',t*3,'back');actor('iara',130,174,'idle',t*3,'back');actor('bren',151,171,'idle',t*3,'back');
  if(q>.52){for(let i=0;i<5;i++){let y=90+i*9,x=88+Math.round(Math.sin(q*6)*2);fb.line(x,y,x+2,y+5,8);}}
 }
 if(s===7){
  wall(t,Math.min(.99,.5+q*.3));top('CONTINUA NA PARTE 3');
  actor('nilo',88,164+Math.round(q*9),'idle',t*3,'back');actor('iara',52,170+Math.round(q*5),'idle',t*3,'back');actor('bren',128,170+Math.round(q*5),'idle',t*8,'back');
  fb.line(84,144,84,163,24);fb.line(82,145,89,145,12);fio(31,175,t);
 }
 // Three stepped pools of light, protected cape/hair indices are never remapped.
 for(let y=0;y<178;y++)for(let x=0;x<180;x++){const i=y*180+x,c=fb.d[i];if(c===33||c===34)continue;if(x<8||x>172)fb.d[i]=dark[c];if(s>=4&&y>115&&y<160&&x>103&&x<135&&bayer(x,y)<[.12,.25,.5][Math.floor(t*4)%3])fb.d[i]=light[c];}
}
function dialogue(t){
 const c=T.cues.find(c=>t>=c.t0&&t<c.t1);if(!c||t>=T.outro.t0+.3)return;
 box(10,178,150,61);const who=c.scene===2?'iara':c.scene===3?'bren':'nilo';portrait(who,14,188,c.scene>=7?2:1);
 const lines=wrap(c.text,101);if(lines.length>5)throw Error('Dialogue overflow '+c.id+' '+lines.length);
 const typed=Math.floor((t-c.t0)*40);let used=0;for(let j=0;j<lines.length;j++){txt(lines[j].slice(0,Math.max(0,typed-used)),52,185+j*10,15);used+=lines[j].length+1;}
 R.pushText({id:c.id,text:c.text,x0:312,y0:1086,x1:936,y1:1422});
 if(typed>=c.text.length&&Math.floor(t*3)%2)txt('▼',150,227,13);
}
const outro=await EseOutro.mount({total:T.duration,config:await(await fetch('outro.json')).json(),voiceEnd:Math.max(...T.cues.map(c=>c.speech_end))});
const EV=[];const add=(t,type,data={})=>EV.push({t:+t.toFixed(6),type,...data});
T.scenes.forEach((s,i)=>{add(s.t0,'scene',{scene:i+1});if([0,1,3].includes(i))for(let j=.3;j<(s.narrative_end-s.t0)*.8;j+=.38)add(s.t0+j,'step');});
const at=(s,f)=>T.scenes[s].t0+(T.scenes[s].narrative_end-T.scenes[s].t0)*f;
add(at(1,.4),'recruit',{name:'iara'});add(at(2,.18),'shard',{hp_delta:-4});add(at(2,.45),'heal',{hp_delta:4,mana_delta:-8});add(at(2,.6),'recruit',{name:'bren'});
add(at(3,.25),'arrow');add(at(3,.28),'rope');add(at(3,.28),'counterweight');add(at(3,.58),'bridge');add(at(4,.06),'rise');add(at(4,.12),'guard',{hp_delta:-3,vigor_delta:-3});
attackF.forEach((f,i)=>add(at(4,f),['sword','arrow','lightning'][i%3],{damage:damages[i],boss_hp:48-damages.slice(0,i+1).reduce((a,b)=>a+b,0),resource_delta:-[4,4,9][i%3]}));
add(at(4,.84),'collapse');add(at(5,.18),'level',{xp:50,level:3,hp:60,vigor:36,party:[{name:'nilo',hp:60,vigor:36},{name:'iara',hp:46,focus:28},{name:'bren',hp:40,mana:48}]});add(at(5,.6),'map');add(at(6,.48),'breath');
for(const c of T.cues)for(let z=c.t0;z<Math.min(c.speech_end,c.t0+c.text.length/40);z+=.13)add(z,'text-blip');
window.DUR=T.duration;window.SUBS=T.cues;window.EV=[...EV,...outro.events()].sort((a,b)=>a.t-b.t);window.OUTRO_LAYOUT=outro.layout();
window.render=t=>{R.begin();fb.clear(1);const si=Math.max(0,T.scenes.findIndex(s=>t>=s.t0&&t<s.t1)),s=T.scenes[si],u=t-s.t0,L=s.narrative_end-s.t0;scene(si,u,L,t);
 // Only the ring-to-map cut uses an indexed mosaic; other transitions retain action/sound.
 if(si===5&&u<.24){const n=Math.max(1,Math.round((1-u/.24)*8)),src=fb.d.slice();for(let y=0;y<320;y++)for(let x=0;x<180;x++)fb.d[y*180+x]=src[Math.floor(y/n)*n*180+Math.floor(x/n)*n];}
 dialogue(t);R.present();outro.render(t);};
window.TEXTS=t=>{window.render(t);return [...R.getTexts(),...outro.texts(t)];};window.ART_PROFILE={version:'parte2-shorts',native:[180,320],scale:6,fps:24,palette:32,protected:[33,34],identity:'v2',environments:'new-dungeon'};window.READY=true;window.render(0);
