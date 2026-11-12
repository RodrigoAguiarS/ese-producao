// Original 9:16 staging. Layers and rigs retain their native pixel geometry.
export function makePortraitRenderer(E){
 const {fb,A,EN,txt,tw,wrap,box,actor,portrait,bar,blitScaled,crop,slash,particles,clip,ease,bayer,hash,T,setUIY,pushText}=E;
 const W=180,H=320;
 function caption(s,y=48,id='heading'){
  const lines=wrap(s,138),h=lines.length*10+8;box(10,y-6,150,h);
  lines.forEach((line,i)=>txt(line,16,y+i*10,14));
  pushText({id,text:s,x0:96,y0:(y-3)*6,x1:948,y1:(y+lines.length*10)*6});
 }
 function terrain(t,kind){
  fb.clear(25);fb.blit(A.sky,-70,0);
  const base=kind==='gate'?8:kind==='forest'?16:17;
  fb.rect(0,154,W,H-154,base);
  // Perspective ground continues into the foreground; no duplicated video bands.
  for(let y=154;y<H;y++){
   const half=Math.round(24+(y-154)*.33),left=90-half,right=90+half;
   fb.hline(left,right,y,kind==='gate'?9:10);
   if(y%8===0){fb.hline(left+2,right-2,y,kind==='gate'?10:9);}
   if(y>240){
    const k=Math.floor(y/7);for(let x=0;x<W;x+=13)if(hash(x,k)>.68){fb.hline(x,x+2,y,base===8?9:18);fb.px(x+1,y-2,base===8?10:19);}
   }
  }
  if(kind==='village'){
   fb.rect(0,245,W,32,25);fb.rect(0,248,W,24,26);
   for(let i=0;i<20;i++){const x=(i*19+Math.floor(t*7))%200-10,y=250+i%6*3;fb.hline(x,x+6,y,27);}
   for(let x=0;x<180;x+=13){fb.rect(x,244,11,3,22);fb.px(x+1,244,24);fb.rect(x,275,11,3,22);}
   fb.rect(71,241,41,39,9);for(let x=74;x<111;x+=5)fb.vline(x,242,278,12);
  }
  // Root/rock clusters frame the unusable bottom UI zone, as part of the world.
  for(const [x,y,r]of[[6,291,18],[172,286,23],[20,319,27],[153,321,31]]){
   fb.disc(x,y,r,kind==='gate'?2:16);fb.disc(x-3,y-4,r-4,kind==='gate'?3:17);
   for(let j=0;j<5;j++)fb.hline(x-r+4+j*4,x-r+9+j*4,y-6-j%3,kind==='gate'?4:18);
  }
 }
 function village(t,cam=110){
  terrain(t,'village');fb.blit(A.hills,-Math.round(cam*.2),22);
  fb.blit(A['village-ground'],-Math.round(cam),34);fb.blit(A['village-objects'],-Math.round(cam),34);
  for(let i=0;i<12;i++){const x=(i*23+Math.floor(t*7))%210-15,y=188+i%4*3;fb.hline(x,x+5,y,27);}
 }
 function forest(t,cam=150){
  terrain(t,'forest');fb.blit(A.hills,-Math.round(cam*.2),26);
  fb.blit(A['forest-far'],-Math.round(cam*.4),24);fb.blit(A['forest-ground'],-Math.round(cam),36);fb.blit(A['forest-mid'],-Math.round(cam*.8),24);
  for(let i=0;i<6;i++){const x=(i*41+Math.floor(t*4))%180,y=96+i*9;if(hash(i,7)>.4)fb.px(x,y,20);}
 }
 function arena(t){
  // Assemble depth layers directly; avoid a straight cropped canopy edge.
  terrain(t,'forest');fb.blit(A['forest-far'],-75,24);fb.blit(A['forest-ground'],-80,39);fb.blit(A['forest-mid'],-120,20);
  for(const [x,y,w,h]of[[144,101,13,46],[158,91,9,55]]){
   fb.rect(x,y,w,h,21);fb.rect(x+2,y+1,w-3,h-1,22);
   for(let yy=y+4;yy<y+h;yy+=7){fb.hline(x+2,x+w-2,yy,23);fb.hline(x+1,x+w-2,yy+1,21);}
  }
 }
 function hud(level,hp,xp,vigor){
  box(10,75,69,43);txt('NILO NV '+level,15,81,14);txt('HP',15,92,24);bar(29,92,32,hp/(level===1?40:50),30);txt(String(hp),64,92,15);
  txt('VG',15,102,24);bar(29,102,43,vigor/30,27);bar(15,112,57,xp/(level===1?30:50),12);
 }
 function battle(kind,u,len,t){
  arena(t);const q=u/len,hits=kind===0?[.32,.65]:[.22,.43,.64],landed=hits.filter(x=>q>=x).length;
  const active=hits.findIndex(x=>q>=x-.13&&q<x+.1),p=active>=0?(q-hits[active]+.13)/.23:0;
  const at=active>=0?Math.round(Math.sin(p*Math.PI)*45):0,ep=(q-.04)/.18,advance=ep>0&&ep<1?Math.round(Math.sin(ep*Math.PI)*45):0;
  const guard=kind===1&&q<.17,hurt=kind===0&&ep>.5&&ep<1;
  actor('nilo',48+at-(hurt?3:0),169,active>=0?'attack':guard?'guard':hurt?'hurt':'idle',active>=0?p*6:t*4);
  const hp=(kind===0?12:18)-landed*6;
  if(hp>0||Math.floor(t*12)%2===0&&q<.9){const f=Math.floor(t*8)%4+(active>=0&&p>.5?4:0);fb.blit(EN[kind*8+f],125-advance-22+(active>=0&&p>.5?3:0),127,true);}
  box(86,75,74,28);txt(kind===0?'TALUDIM':'LASCÁRIO',93,82,14,1,'enemy-name');bar(93,94,60,hp/(kind===0?12:18),30);
  if(active>=0&&p>.45){slash(124,147,p);txt('6',125,129-Math.floor(p*8),14);}
  const done=q>.79;hud(done&&kind===1?2:1,done?(kind===0?36:50):kind===0?(q>.13?36:40):(q>.13?34:36),done?(kind===0?12:0):kind===0?0:12,done?30:30-landed*4-(guard?3:0));
  if(done)txt(kind===0?'+12 XP':'+18 XP',91,118,13);if(guard)txt('GUARDA!',69,130,14);
 }
 return function render(s,u,len,t){
  if(s===0){
   village(t,84+Math.round(ease(u/len)*30));
   if(u<1.25){
    box(21,88,138,62);fb.rect(30,98,120,25,22);fb.rect(37,103,71,15,26);fb.rect(120,104,19,7,8);fb.disc(133,132,3,u>.4?19:16);
    fb.rect(113,141,33,8,9);fb.rect(119+Math.round(ease(u/.5)*7),137,12,8,11);
   }else{
    txt('VARDÉLIA',42,53,14,2,'world-title');caption('O PULSO DA MONTANHA',78,'world-sub');actor('nilo',77,170,'walk',t*8);
    if(u>1.3)caption('HIPÓTESE NÃO OFICIAL',118,'disclaimer');
   }
  }
  if(s===1){
   village(t,95);for(let i=0;i<W*H;i++)if(bayer(i%W,Math.floor(i/W))<.45)fb.d[i]=E.DARK[fb.d[i]];
   setUIY(Math.round(5*(1-ease(u/.3))));caption('ESCOLHA SUA CLASSE',48,'class-title');
   const sel=u<len*.2?0:u<len*.35?1:u<len*.48?2:0,name=['nilo','iara','bren'][sel];
   actor(name,42,159,sel===2?'cast':sel===0?'guard':'idle',t*8,'right',2);
   if(sel===1)fb.blit(crop(A.fio,Math.floor(t*8)%4*32,0,32,32),48,140);
   box(82,74,78,98);
   ['GUERREIRO','CAÇADOR','XAMÃ'].forEach((name,i)=>{
    const yy=83+i*28;if(sel===i)fb.rect(87,yy-3,68,23,26);
    txt(name,94,yy,sel===i?15:24,1,'class-'+i);txt(['Espada/escudo','Arco + animal','Raio + cura'][i],89,yy+11,13,1,'class-desc-'+i);
    if(sel===i)txt('▶',86+(u<len*.48?Math.floor(t*4)%2:0),yy,13);
   });
   if(sel===2){fb.line(61,94,67,107,28);fb.line(67,107,61,121,15);particles(t,Math.floor(t),41,132,19);}
  }
  if(s===2){
   village(t,96+Math.round(ease(u/len)*35));actor('ada',119,165,'idle',t*4,'left');actor('nilo',49+Math.round(ease(u/len)*21),168,u<len*.3||u>len*.75?'walk':'idle',t*8);
   caption('VILA DAS ECLUSAS',48,'village-name');
   if(u>len*.25){box(10,77,150,44);txt('PRIMEIRA MISSÃO',18,85,13,1,'quest-title');txt('Recupere a chave',18,98,15,1,'quest-a');txt('no bosque a leste.',18,109,24,1,'quest-b');}
  }
  if(s===3){
   if(u/len<.27){forest(t,100+Math.round(u*18));actor('nilo',83,168,'walk',t*8);}else battle(0,u-len*.27,len*.73,t);
   caption('BOSQUE DAS NERVURAS',48,'forest-name');
  }
  if(s===4){
   if(u/len<.58)battle(1,u,len*.58,t);
   else{
    arena(t);actor('nilo',43,168,'idle',t*4);setUIY(Math.round(5*(1-ease((u-len*.58)/.3))));caption('NÍVEL 2 / DEF +2',48,'reward');
    box(81,77,79,95);txt('INVENTÁRIO',89,85,14,1,'inventory-title');
    for(let i=0;i<6;i++)box(88+i%3*23,100+Math.floor(i/3)*25,18,21);
    fb.line(93,109,96,106,24);fb.line(96,106,99,109,24);fb.line(99,109,93,109,24);fb.line(96,109,96,117,24);fb.line(96,115,100,115,24);
    fb.disc(119,109,5,12);fb.disc(119,109,2,9);fb.px(117,106,14);
    txt('Braçadeira',89,151,13);txt('de Âmbar',89,161,13);
    pushText({id:'rare-name',text:'Braçadeira de Âmbar',x0:534,y0:888,x1:948,y1:1044});
    particles(t,T.scenes[4].t0+len*.6,43,140,13);fb.rect(56,146,4,4,12);
   }
  }
  if(s===5){
   terrain(t,'gate');const cy=-40+Math.round(ease((u-.5)/(len-.5))*72);fb.blit(A.mountain,-100,cy);
   // The gate on the mountain stays sealed; the final scene is its close-up.
   fb.blit(A['door-left'],151,162+cy);fb.blit(A['door-right'],189,162+cy);
   fb.rect(0,171,180,6,8);for(let x=0;x<180;x+=13)fb.hline(x,x+7,172,10);
   actor('nilo',48,174,u>len*.7?'idle':'walk',t*8,'back');
   if(u>.5)for(let y=30;y<171;y++)for(let x=0;x<180;x++){const i=y*180+x;if(fb.d[i]===29&&bayer(x,y)<(2+Math.floor(u*12)%4)/6)fb.d[i]=30;}
   if(u>.5&&u<.84){const sh=[3,-3,2,-2,1,-1,0,0][Math.floor((u-.5)*24)]??0,src=fb.d.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++)fb.d[y*W+x]=src[y*W+clip(x+sh,0,W-1)];}
  }
  if(s===6){
   forest(t,170);actor('nilo',47,168,'idle',t*4);actor('salvia',120,167,'idle',t*3,'left');caption('SÁLVIA, A GUARDIÃ',48,'salvia-name');
   if(u>len*.53){box(96,79,64,39);txt('GRUPO',105,87,13,1,'group-title');for(let i=0;i<3;i++){box(100+i*18,99,15,14);txt('?',104+i*18,103,24);}}
  }
  if(s===7){
   terrain(t,'gate');fb.blit(A.mountain,-201,-70);const open=ease((u-.5)/5.8),dx=Math.round(open*32);
   fb.clip=[50,92,126,170];fb.blit(A['door-left'],50-dx,92);fb.blit(A['door-right'],88+dx,92);fb.clip=[0,0,W,H];
   for(let y=94;y<170;y++)for(let x=86-dx;x<88+dx;x++)if(x>=50&&x<126&&bayer(x,y)<open*.22)fb.px(x,y,29);
   fb.rect(0,171,180,6,8);actor('nilo',38,175,u<1?'walk':'idle',t*8,'back');
   if(u>1&&t<T.outro.t0)caption('TERCEIRO PULSO',48,'gate-name');
  }
 };
}
