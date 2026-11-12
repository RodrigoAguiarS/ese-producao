import {FB,hash,bayer,ss} from '/styles/pixel-rpg/demo/px.js';
import {text as baseText,glyphW} from '/styles/pixel-rpg/demo/font.js';
import {EseOutro} from '/core/branding/ese-outro/ese-outro.js';
import {makePortraitRenderer} from './portrait.js';

const T=await(await fetch('timeline.json')).json();
const P=await(await fetch('src/palette.json')).json();
const files=['sky','hills','village-ground','village-objects','forest-ground','forest-far','forest-mid','forest-front','clearing','mountain','door-left','door-right','portraits','enemies','fio','actors/nilo','actors/ada','actors/iara','actors/bren','actors/salvia'];
const A={};
await Promise.all(files.map(async name=>{
 const r=await fetch(`assets/v2/${name}.px`);if(!r.ok)throw Error(`Missing ${name}`);
 const b=await r.arrayBuffer(),v=new DataView(b),w=v.getUint16(0,true),h=v.getUint16(2,true);
 A[name]={w,h,d:new Uint8Array(b,4),get(x,y){x|=0;y|=0;return x>=0&&y>=0&&x<w&&y<h?this.d[y*w+x]:255;}};
}));
const colors=P.colors.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
colors.push(colors[0],colors[18],colors[11]);
const pack=c=>(255<<24)|(c[2]<<16)|(c[1]<<8)|c[0];
const LUT=new Uint32Array(256);colors.forEach((c,i)=>LUT[i]=pack(c));
const DARK=Uint8Array.from({length:256},(_,i)=>i),LIGHT=DARK.slice();
for(const ramp of P.light_ramps)ramp.forEach((c,i)=>{DARK[c]=ramp[Math.max(0,i-1)];LIGHT[c]=ramp[Math.min(ramp.length-1,i+1)];});
const canvas=document.querySelector('#game'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
const NW=180,NH=320;
const low=document.createElement('canvas');low.width=NW;low.height=NH;
const lc=low.getContext('2d'),pixels=lc.createImageData(NW,NH),words=new Uint32Array(pixels.data.buffer);
const fb=new FB(NW,NH);let texts=[];let now=0;let uiY=0;
const clip=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease=x=>{x=clip(x,0,1);return x*x*(3-2*x);};
const norm=c=>c.normalize('NFD')[0];
const tw=(s,sc=1)=>Array.from(s).reduce((n,c)=>n+(glyphW(norm(c))+1)*sc,0)-sc;
function txt(s,x,y,c=15,sc=1,id=null){
 x=Math.round(x);y=Math.round(y+uiY);const first=x;
 for(const ch of s){const dec=ch.normalize('NFD'),base=dec[0];baseText(fb,base,x,y,c,1,sc);
  if(dec.length>1){const cx=x+Math.floor(glyphW(base)*sc/2);if(dec[1]=='\u0301')fb.line(cx,y-2,cx+sc,y-3,c);else if(dec[1]=='\u0303'){fb.line(cx-sc,y-2,cx,y-3,c);fb.line(cx,y-3,cx+sc,y-2,c);}else if(dec[1]=='\u0327')fb.px(cx,y+8,c);else fb.line(cx-sc,y-2,cx+sc,y-3,c);}
  x+=(glyphW(base)+1)*sc;
 }
 if(id)texts.push({id,text:s,x0:first*6,y0:(y-3)*6,x1:(x+1)*6,y1:(y+10*sc)*6});
 return x;
}
function wrap(s,width){const result=[];let current='';for(const w of s.split(' ')){const line=current?current+' '+w:w;if(tw(line)>width&&current){result.push(current);current=w;}else current=line;}if(current)result.push(current);return result;}
function box(x,y,w,h){
 y+=uiY;
 fb.rect(x,y,w,h,1);fb.rect(x+1,y+1,w-2,h-2,15);fb.rect(x+2,y+2,w-4,h-4,23);
 fb.dither(x+3,y+3,w-6,h-6,(_,Y)=>clip((Y-y)/h,0,1)*.75,25,21);
 fb.px(x,y,0);fb.px(x+w-1,y,0);fb.px(x,y+h-1,0);fb.px(x+w-1,y+h-1,0);
}
function label(s,x=12,y=10,id='label'){box(x-5,y-6,tw(s)+11,18);txt(s,x,y,14,1,id);}
function crop(src,sx,sy,w,h){return {w,h,d:Uint8Array.from({length:w*h},(_,i)=>src.get(sx+i%w,sy+Math.floor(i/w)))};}
const ACT={};for(const name of ['nilo','ada','iara','bren','salvia']){
 ACT[name]=Array.from({length:32},(_,i)=>crop(A['actors/'+name],i%8*48,Math.floor(i/8)*48,48,48));
}
const EN=Array.from({length:16},(_,i)=>crop(A.enemies,i%8*48,Math.floor(i/8)*48,48,48));
const POR=Array.from({length:20},(_,i)=>crop(A.portraits,i%4*32,Math.floor(i/4)*32,32,32));
function blitScaled(src,x,y,sc=1,flip=false){
 if(sc===1){fb.blit(src,Math.round(x),Math.round(y),flip);return;}
 for(let j=0;j<src.h;j++)for(let i=0;i<src.w;i++){const c=src.d[j*src.w+(flip?src.w-1-i:i)];if(c!==255)fb.rect(Math.round(x)+i*sc,Math.round(y)+j*sc,sc,sc,c);}
}
function shadow(x,y,r=12){for(let yy=-2;yy<=2;yy++)for(let xx=-r;xx<=r;xx++)if(xx*xx/r/r+yy*yy/5<1)fb.px(x+xx,y+yy,16);}
function actor(name,x,feet,pose='idle',f=0,dir='right',sc=1){
 let idx=22+(Math.floor(f)%2);
 if(pose==='walk')idx=({right:0,left:4,front:8,back:12}[dir]??0)+Math.floor(f)%4;
 if(pose==='attack')idx=16+Math.min(5,Math.floor(f));
 if(pose==='guard')idx=24+Math.floor(f)%2;
 if(pose==='hurt')idx=26+Math.floor(f)%2;
 if(pose==='cast')idx=28+Math.floor(f)%2;
 if(pose==='idle'&&dir==='back')idx=12;
 shadow(Math.round(x),Math.round(feet),10*sc);
 blitScaled(ACT[name][idx],x-22*sc,feet-42*sc,sc,pose!=='walk'&&dir==='left');
}
function portrait(name,x,y,expression=0){const row={nilo:0,ada:1,salvia:2,iara:3,bren:4}[name];fb.blit(POR[row*4+expression],x,y);}
function bar(x,y,w,f,c){fb.rect(x,y,w,6,1);fb.rect(x+1,y+1,w-2,4,23);fb.rect(x+2,y+2,w-4,2,21);fb.rect(x+2,y+2,Math.floor((w-4)*clip(f,0,1)),2,c);}
function status(level,hp,xp,vigor=30){box(9,27,87,43);txt('NILO  NV '+level,15,32,14);txt('HP',15,43,24);bar(30,43,48,hp/(level===1?40:50),30);txt(String(hp),81,43,15);txt('VG',15,53,24);bar(30,53,48,vigor/30,27);bar(15,63,74,xp/(level===1?30:50),12);}
function sky(t,cam=0){fb.blit(A.sky,0,0);fb.blit(A.hills,-Math.round(cam*.2)%320,0);}
function village(t,cam){sky(t,cam);fb.blit(A['village-ground'],-Math.round(cam),0);fb.blit(A['village-objects'],-Math.round(cam),0);
 const wx=546-Math.round(cam),wy=151;fb.disc(wx,wy,14,8);for(let i=0;i<8;i++){const a=Math.floor(t*8)/8*.5+i*Math.PI/4;fb.line(wx,wy,wx+Math.round(13*Math.cos(a)),wy+Math.round(13*Math.sin(a)),12);}fb.disc(wx,wy,3,13);
 for(let i=0;i<18;i++){const x=((i*29+Math.floor(t*7))%640)-cam,y=155+(i%4)*3;fb.hline(x,x+4,y,27);}
}
function forest(t,cam,front=true){sky(t,cam);fb.blit(A['forest-far'],-Math.round(cam*.4),-6);fb.blit(A['forest-ground'],-Math.round(cam),0);fb.blit(A['forest-mid'],-Math.round(cam*.8),-10);if(front)fb.blit(A['forest-front'],-Math.round(cam*1.1),0);
 for(let i=0;i<8;i++){const x=((i*71+Math.floor(t*4))%340)-10,y=62+(i*37%63)+Math.round(Math.sin(t+i)*2);if(hash(i,7)>.4){fb.px(x,y,19);fb.px(x+1,y,20);}}
}
function door(t,open=0,camY=59){sky(t);fb.blit(A.mountain,-80,-Math.round(camY));const dx=Math.round(open*32);fb.clip=[171,162-Math.round(camY),247,240-Math.round(camY)];fb.blit(A['door-left'],171-dx,162-Math.round(camY));fb.blit(A['door-right'],209+dx,162-Math.round(camY));fb.clip=[0,0,320,180];
 // Dark interior and warm stepped rim; doorway clips both moving leaves.
 for(let y=105;y<136;y++)for(let x=207-dx;x<209+dx;x++)if(bayer(x,y)<.1+open*.15)fb.px(x,y,29);
}
function particles(t,at,x,y,c=13){const u=t-at;if(u<0||u>1.2)return;for(let i=0;i<10;i++){const a=i*2.399;const rr=2+u*15;fb.rect(Math.round(x+Math.cos(a)*rr),Math.round(y+Math.sin(a)*rr-u*10),2,2,c);}}
function slash(x,y,p){for(let i=0;i<17;i++){let a=(-2+i/16*1.9)+p*.3;fb.line(x+Math.round(Math.cos(a)*13),y+Math.round(Math.sin(a)*13),x+Math.round(Math.cos(a)*16),y+Math.round(Math.sin(a)*16),14);}}
const sceneAt=t=>T.scenes.findIndex(s=>t>=s.t0&&t<s.t1);
function title(s,x,y,sc=2,id='title'){for(const [dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0],[0,-1],[0,1]])txt(s,x+dx,y+dy,1,sc);txt(s,x,y,14,sc,id);}
function renderScene(s,u,len,t){
 if(s===0){
  if(u<1.25){fb.clear(25);box(65,35,190,76);fb.rect(82,48,156,39,22);fb.rect(91,55,95,23,21);fb.rect(99,59,78,14,26);fb.rect(195,59,30,8,8);fb.disc(211,78,3,u>.4?19:16);fb.rect(191,90,44,11,9);fb.rect(199+Math.round(ease(u/.5)*9),86,14,10,11);}
  else{village(t,40+Math.round(ease((u-1.25)/5)*46));actor('nilo',128,124,'walk',t*8);title('VARDELIA',91,40,2,'world-title');label('O PULSO DA MONTANHA',103,65,'world-sub');}
  if(u>1.3){box(71,110,179,18);txt('HIPÓTESE NÃO OFICIAL',82,116,14,1,'disclaimer');}
 }
 if(s===1){
  uiY=Math.round(6*(1-ease(u/.3)));
  village(t,57);for(let i=0;i<57600;i++)if(bayer(i%320,i/320|0)<.45)fb.d[i]=DARK[fb.d[i]];
  const sel=u<len*.20?0:u<len*.35?1:u<len*.48?2:0;
  const name=['nilo','iara','bren'][sel];actor(name,86,124,sel===2?'cast':sel===0?'guard':'idle',t*8,'right',2);
  if(sel===1)fb.blit(crop(A.fio,(Math.floor(t*8)%4)*32,0,32,32),104,94);
  box(151,18,159,108);txt('ESCOLHA SUA CLASSE',162,26,14,1,'class-title');
  ['GUERREIRO','CAÇADOR','XAMÃ'].forEach((n,i)=>{const yy=46+i*25;if(sel===i)fb.rect(159,yy-3+uiY,140,23,26);txt(n,177,yy,sel===i?15:24,1,`class-${i}`);txt(['Armadura e espada','Arco + companheiro','Raio + cura'][i],162,yy+11,13,1,'class-desc-'+i);if(sel===i){const bob=u>len*.48?0:Math.floor(t*4)%2;txt('▶',163+bob,yy,13);}});
  if(sel===2){const a=Math.floor(t*12)%3;fb.line(105,52,111+a,66,28);fb.line(111+a,66,105,78,15);particles(t,Math.floor(t),71,90,19);}
 }
 if(s===2){const cam=85+Math.round(ease(u/len)*75);village(t,cam);actor('ada',207-cam*.35,121,'idle',t*4,'left');const walking=u<len*.3||u>len*.75;actor('nilo',112+Math.round(ease(u/len)*42),126,walking?'walk':'idle',t*8);label('VILA DAS ECLUSAS',12,10,'village-name');if(u>len*.25){box(172,31,137,45);txt('PRIMEIRA MISSÃO',181,39,13,1,'quest-title');txt('Recupere a chave',181,52,15,1,'quest-a');txt('no bosque a leste.',181,63,24,1,'quest-b');} }
 if(s===3){
  const q=u/len;
  if(q<.27){forest(t,105+Math.round(u*18));actor('nilo',143,126,'walk',t*8);label('BOSQUE DAS NERVURAS',12,10,'forest-name');}
  else battle(0,u-len*.27,len*.73,t);
  label('BOSQUE DAS NERVURAS',12,10,'forest-name');
 }
 if(s===4){
  const q=u/len;
  if(q<.58)battle(1,u,len*.58,t);
  else{
   uiY=Math.round(6*(1-ease((u-len*.58)/.3)));
   fb.blit(A.clearing,0,0);actor('nilo',106,125,'idle',t*4);box(157,27,153,99);txt('INVENTÁRIO',170,36,14,1,'inventory-title');
   for(let i=0;i<6;i++){box(169+(i%3)*39,53+Math.floor(i/3)*30,25,24);}
   fb.line(177,61,180,58,24);fb.line(180,58,183,61,24);fb.line(183,61,177,61,24);fb.line(180,61,180,69,24);fb.line(180,67,184,67,24);
   fb.disc(220,63,6,12);fb.disc(220,63,3,9);fb.px(216,59,14);
   txt('BRAÇADEIRA DE ÂMBAR',164,116,13,1,'rare-name');
   label('NÍVEL 2 / DEF +2',20,18,'reward');
   particles(t,T.scenes[4].t0+len*.6,106,99,13);
   fb.rect(119,103,5,4,12);
  }
 }
 if(s===5){
  const cy=88-Math.round(ease((u-.5)/(len-.5))*96);sky(t);fb.blit(A.mountain,-52,-cy);fb.blit(A['door-left'],199,162-cy);fb.blit(A['door-right'],237,162-cy);
  fb.rect(0,124,320,12,8);for(let x=0;x<320;x+=13)fb.line(x,125,x+8,125,10);
  actor('nilo',82,130,u>len*.7?'idle':'walk',t*8,'back');
  if(u>.5){const wave=2+Math.floor(u*12)%4;for(let y=8;y<124;y++)for(let x=0;x<320;x++){let idx=y*320+x,c=fb.d[idx];if(c===29&&bayer(x,y)<wave/6)fb.d[idx]=30;}}
  if(u>.5&&u<.84){const sh=[3,-3,2,-2,1,-1,0,0][Math.floor((u-.5)*24)]??0;const src=fb.d.slice();for(let y=0;y<180;y++)for(let x=0;x<320;x++)fb.d[y*320+x]=src[y*320+clip(x+sh,0,319)];}
 }
 if(s===6){forest(t,223,false);actor('nilo',112,126,'idle',t*4);actor('salvia',216,125,'idle',t*3,'left');label('SÁLVIA, A GUARDIÃ',12,10,'salvia-name');if(u>len*.53){box(196,35,112,40);txt('GRUPO',205,43,13,1,'group-title');for(let i=0;i<3;i++){box(207+i*29,54,20,15);txt('?',213+i*29,58,24);}} }
 if(s===7){const open=ease((u-.5)/5.8);door(t,open,112);fb.rect(0,125,320,11,8);for(let i=0;i<16;i++)fb.line(i*23,128,i*23+9,128,10);actor('nilo',137,130,u<1?'walk':'idle',t*8,'back');if(u>1)label('CÂMARA DO TERCEIRO PULSO',10,12,'gate-name');}
}
function battle(kind,u,len,t){
 fb.blit(A.clearing,0,0);const hits=kind===0?[.32,.65]:[.22,.43,.64];let landed=hits.filter(x=>u/len>=x).length;
 let active=hits.findIndex(x=>u/len>=x-.13&&u/len<x+.1),progress=active>=0?(u/len-hits[active]+.13)/.23:0;
 const at=active>=0?Math.round(Math.sin(progress*Math.PI)*70):0;
 const guarding=kind===1&&u/len<.17;
 const enemyProgress=(u/len-.04)/.18;
 const enemyAttack=enemyProgress>0&&enemyProgress<1;
 const enemyAdvance=enemyAttack?Math.round(Math.sin(enemyProgress*Math.PI)*70):0;
 const hurt=kind===0&&enemyAttack&&enemyProgress>.5;
 actor('nilo',109+at-(hurt?3:0),126,active>=0?'attack':guarding?'guard':hurt?'hurt':'idle',active>=0?progress*6:t*4);
 const hp=(kind===0?12:18)-landed*6;
 if(hp>0||Math.floor(t*12)%2===0&&u/len<.9){const frame=Math.floor(t*8)%4+(active>=0&&progress>.5?4:0);const en=EN[kind*8+frame];fb.blit(en,207-enemyAdvance+(active>=0&&progress>.5?4:0)-22,126-42);}
 box(187,27,121,27);txt(kind===0?'TALUDIM':'LASCÁRIO',196,34,14,1,'enemy-name');bar(196,45,103,hp/(kind===0?12:18),30);
 if(active>=0&&progress>.45){slash(206,105,progress);txt('6',208,85-Math.floor(progress*8),14);}
 const done=u/len>.79;
 status(done&&kind===1?2:1,done?(kind===0?36:50):kind===0?(u/len>.13?36:40):(u/len>.13?34:36),done?(kind===0?12:0):kind===0?0:12,done?30:30-landed*4-(guarding?3:0));
 if(done)txt(kind===0?'+12 XP':'+18 XP',126,61,13);
 if(guarding)txt('GUARDA!',111,76,14);
}
function dialogue(t){
 const cue=T.cues.find(c=>t>=c.t0&&t<c.t1);if(!cue||t>=T.outro.t0+.3)return;
 const who=cue.scene===3?'ada':cue.scene===7?'salvia':'nilo';
 uiY=Math.round(3*(1-ease((t-cue.t0)/.3)));box(10,178,150,61);portrait(who,14,188+uiY,cue.scene===6?3:cue.scene===7?2:1);
 const lines=wrap(cue.text,101);if(lines.length>5)throw Error('Dialogue overflow: '+cue.id);
 const typed=Math.floor((t-cue.t0)*40);let used=0;
 for(let i=0;i<lines.length;i++){txt(lines[i].slice(0,Math.max(0,typed-used)),52,185+i*10,15);used+=lines[i].length+1;}
 texts.push({id:cue.id,text:cue.text,x0:312,y0:1086,x1:936,y1:1422});
 if(typed>=cue.text.length&&Math.floor(t*3)%2)txt('▼',150,227,13);
}

const renderPortrait=makePortraitRenderer({fb,A,EN,txt,tw,wrap,box,actor,portrait,bar,blitScaled,crop,slash,particles,clip,ease,bayer,hash,T,DARK,setUIY:y=>{uiY=y;},pushText:row=>texts.push(row)});
const outro=await EseOutro.mount({total:T.duration,config:await(await fetch('outro.json')).json(),voiceEnd:Math.max(...T.cues.map(c=>c.speech_end))});
const EV=[];const add=(t,type,data={})=>EV.push({t:+t.toFixed(6),type,...data});
T.scenes.forEach((s,i)=>{add(s.t0,'scene',{scene:i+1});if(i===2)for(let j=1;j<(s.t1-s.t0)*3;j++)add(s.t0+j/3,'step',{scene:i+1});if(i===3)for(let j=1;j<(s.t1-s.t0)*.27*3;j++)add(s.t0+j/3,'step',{scene:i+1});});
add(.4,'power');const s2=T.scenes[1];[0,.2,.35,.48].forEach((q,i)=>add(s2.t0+(s2.t1-s2.t0)*q,'select',{choice:i}));
for(const [si,k,startFraction,part]of[[3,0,.27,.73],[4,1,0,.58]]){const s=T.scenes[si],len=(s.narrative_end-s.t0)*part,at=s.t0+(s.narrative_end-s.t0)*startFraction;for(const q of k===0?[.32,.65]:[.22,.43,.64])add(at+len*q,'hit',{enemy:k});add(at+len*.8,'xp',{enemy:k});}
add(T.scenes[4].t0+(T.scenes[4].narrative_end-T.scenes[4].t0)*.6,'level');add(T.scenes[4].t0+(T.scenes[4].narrative_end-T.scenes[4].t0)*.78,'equip');add(T.scenes[5].t0+.5,'quake');add(T.scenes[7].t0+.5,'door');
for(const c of T.cues)for(let z=c.t0;z<Math.min(c.speech_end,c.t0+c.text.length/40);z+=.13)add(z,'text-blip');
window.DUR=T.duration;window.EV=[...EV,...outro.events()].sort((a,b)=>a.t-b.t);
window.OUTRO_LAYOUT=outro.layout();window.SUBS=T.cues;
window.render=t=>{
 now=t;texts=[];uiY=0;fb.clear(25);let s=sceneAt(Math.min(t,T.duration-.00001));if(s<0)s=0;const scene=T.scenes[s],len=scene.narrative_end-scene.t0,u=t-scene.t0;
 renderPortrait(s,u,len,t);
 // Palette steps and mosaic are indexed operations; no scene alpha blending.
 if(s>0&&u<.3){const n=Math.max(1,Math.round((1-u/.3)*10));const src=fb.d.slice();for(let y=0;y<NH;y++)for(let x=0;x<NW;x++)fb.d[y*NW+x]=src[Math.floor(y/n)*n*NW+Math.floor(x/n)*n];}
 uiY=0;dialogue(t);uiY=0;
 for(let i=0;i<57600;i++)words[i]=LUT[fb.d[i]];
 lc.putImageData(pixels,0,0);ctx.drawImage(low,0,0,1080,1920);outro.render(t);
};
window.TEXTS=t=>{window.render(t);return [...texts,...outro.texts(t)];};
window.ART_PROFILE={version:'v3-shorts',art:'v2',native:[180,320],scale:6,fps:24,palette:colors.length,protected:[33,34]};
window.READY=true;
window.render(0);
